import { Injectable, signal, inject } from '@angular/core';
import { AppwriteService } from './appwrite.service';
import { ToastService } from './toast.service';
import { Product, Category, Order, OrderStatus, Review, WishlistItem } from '../models';
import { Query, ID } from 'appwrite';

@Injectable({ providedIn: 'root' })
export class StoreService {
  private appwrite = inject(AppwriteService);
  private toast = inject(ToastService);

  // State signals
  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  featuredProducts = signal<Product[]>([]);
  
  // New Signals
  wishlist = signal<string[]>([]); // Store Product IDs
  currentProductReviews = signal<Review[]>([]);
  
  loading = signal<boolean>(false);
  error = signal<string | null>(null);

  constructor() {
    this.loadProducts();
    this.loadCategories();
  }

  // ============ PRODUCTS ============
  async loadProducts(limit: number = 100): Promise<void> {
    this.loading.set(true);
    try {
      const response = await this.appwrite.databases.listDocuments(
        this.appwrite.dbId,
        this.appwrite.collections.products,
        [Query.limit(limit), Query.orderDesc('$createdAt')]
      );
      this.products.set(response.documents as unknown as Product[]);
      this.featuredProducts.set((response.documents as unknown as Product[]).filter(p => p.featured));
    } catch (error: any) {
      console.error('Error loading products:', error);
    } finally {
      this.loading.set(false);
    }
  }

  async getProduct(productId: string): Promise<Product | null> {
    try {
      const doc = await this.appwrite.databases.getDocument(
        this.appwrite.dbId,
        this.appwrite.collections.products,
        productId
      );
      return doc as unknown as Product;
    } catch (error) {
      return null;
    }
  }

  // ============ WISHLIST (NEW) ============
  
  async loadWishlist(userId: string): Promise<void> {
    try {
      const response = await this.appwrite.databases.listDocuments(
        this.appwrite.dbId,
        this.appwrite.collections.wishlist,
        [Query.equal('userId', userId)]
      );
      // Extract product IDs
      const productIds = response.documents.map((doc: any) => doc.productId);
      this.wishlist.set(productIds);
    } catch (error) {
      console.error('Error loading wishlist:', error);
    }
  }

  async toggleWishlist(userId: string, productId: string): Promise<void> {
    const isInWishlist = this.wishlist().includes(productId);

    try {
      if (isInWishlist) {
        // Find document ID to delete
        const response = await this.appwrite.databases.listDocuments(
          this.appwrite.dbId,
          this.appwrite.collections.wishlist,
          [Query.equal('userId', userId), Query.equal('productId', productId)]
        );
        
        if (response.documents.length > 0) {
          await this.appwrite.databases.deleteDocument(
            this.appwrite.dbId,
            this.appwrite.collections.wishlist,
            response.documents[0].$id
          );
          this.wishlist.update(ids => ids.filter(id => id !== productId));
          this.toast.info('Removed from wishlist');
        }
      } else {
        // Add to wishlist
        await this.appwrite.databases.createDocument(
          this.appwrite.dbId,
          this.appwrite.collections.wishlist,
          ID.unique(),
          { userId, productId, createdAt: new Date().toISOString() }
        );
        this.wishlist.update(ids => [...ids, productId]);
        this.toast.success('Added to wishlist');
      }
    } catch (error: any) {
      this.toast.error('Error updating wishlist', error.message);
    }
  }

  async getWishlistProducts(): Promise<Product[]> {
    const ids = this.wishlist();
    if (ids.length === 0) return [];
    
    // Client-side filter since we already have all products loaded
    // For large datasets, you would fetch by IDs from Appwrite
    return this.products().filter(p => ids.includes(p.$id!));
  }

  // ============ REVIEWS (NEW) ============

  async loadReviews(productId: string): Promise<void> {
    try {
      const response = await this.appwrite.databases.listDocuments(
        this.appwrite.dbId,
        this.appwrite.collections.reviews,
        [Query.equal('productId', productId), Query.orderDesc('createdAt')]
      );
      this.currentProductReviews.set(response.documents as unknown as Review[]);
    } catch (error) {
      console.error('Error loading reviews', error);
    }
  }

  async addReview(review: Omit<Review, '$id'>): Promise<boolean> {
    try {
      const doc = await this.appwrite.databases.createDocument(
        this.appwrite.dbId,
        this.appwrite.collections.reviews,
        ID.unique(),
        { ...review, createdAt: new Date().toISOString() }
      );
      const newReview = doc as unknown as Review;
      this.currentProductReviews.update(r => [newReview, ...r]);
      this.toast.success('Review posted successfully');
      return true;
    } catch (error: any) {
      this.toast.error('Failed to post review', error.message);
      return false;
    }
  }

  // ============ CATEGORIES & ORDERS (Keep Existing) ============

  async loadCategories(): Promise<void> {
    try {
      const response = await this.appwrite.databases.listDocuments(
        this.appwrite.dbId,
        this.appwrite.collections.categories
      );
      this.categories.set(response.documents as unknown as Category[]);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  }

  async createOrder(order: any): Promise<Order | null> {
    try {
      const doc = await this.appwrite.databases.createDocument(
        this.appwrite.dbId,
        this.appwrite.collections.orders,
        ID.unique(),
        {
          ...order,
          items: JSON.stringify(order.items),
          shippingAddress: JSON.stringify(order.shippingAddress),
          createdAt: new Date().toISOString()
        }
      );
      return this.parseOrder(doc);
    } catch (error: any) {
      this.toast.error('Order failed', error.message);
      return null;
    }
  }

  async getUserOrders(userId: string): Promise<Order[]> {
    try {
      const response = await this.appwrite.databases.listDocuments(
        this.appwrite.dbId,
        this.appwrite.collections.orders,
        [Query.equal('userId', userId), Query.orderDesc('$createdAt')]
      );
      return response.documents.map(this.parseOrder);
    } catch (error) {
      return [];
    }
  }

  async getAllOrders(): Promise<Order[]> {
    try {
      const response = await this.appwrite.databases.listDocuments(
        this.appwrite.dbId,
        this.appwrite.collections.orders,
        [Query.orderDesc('$createdAt'), Query.limit(100)]
      );
      return response.documents.map(this.parseOrder);
    } catch (error) {
      return [];
    }
  }

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<boolean> {
    try {
      await this.appwrite.databases.updateDocument(
        this.appwrite.dbId,
        this.appwrite.collections.orders,
        orderId,
        { status }
      );
      this.toast.success('Order status updated');
      return true;
    } catch (error: any) {
      this.toast.error('Failed to update status', error.message);
      return false;
    }
  }

  // Helper
  private parseOrder(doc: any): Order {
    return {
      ...doc,
      items: typeof doc.items === 'string' ? JSON.parse(doc.items) : doc.items,
      shippingAddress: typeof doc.shippingAddress === 'string' 
        ? JSON.parse(doc.shippingAddress) 
        : doc.shippingAddress
    } as Order;
  }
  
  // Admin Product Management
  async addProduct(product: any): Promise<Product | null> {
    try {
      const doc = await this.appwrite.databases.createDocument(
        this.appwrite.dbId,
        this.appwrite.collections.products,
        ID.unique(),
        { ...product, createdAt: new Date().toISOString() }
      );
      this.products.update(p => [doc as unknown as Product, ...p]);
      this.toast.success('Product created successfully');
      return doc as unknown as Product;
    } catch (error: any) {
      this.toast.error('Error creating product', error.message);
      return null;
    }
  }

  async updateProduct(id: string, data: any): Promise<boolean> {
    try {
      await this.appwrite.databases.updateDocument(
        this.appwrite.dbId,
        this.appwrite.collections.products,
        id,
        data
      );
      this.products.update(products => products.map(p => p.$id === id ? { ...p, ...data } : p));
      this.toast.success('Product updated');
      return true;
    } catch (error: any) {
      this.toast.error('Update failed', error.message);
      return false;
    }
  }

  async deleteProduct(id: string): Promise<boolean> {
    try {
      await this.appwrite.databases.deleteDocument(
        this.appwrite.dbId,
        this.appwrite.collections.products,
        id
      );
      this.products.update(products => products.filter(p => p.$id !== id));
      this.toast.success('Product deleted');
      return true;
    } catch (error: any) {
      this.toast.error('Delete failed', error.message);
      return false;
    }
  }
}