import { Injectable, signal, computed, effect } from '@angular/core';
import { Product, CartItem } from '../models';

@Injectable({ providedIn: 'root' })
export class CartService {
  // Cart items stored in signal
  items = signal<CartItem[]>([]);

  // Computed values
  total = computed(() => 
    this.items().reduce((sum, item) => sum + (item.product.price * item.quantity), 0)
  );
  
  count = computed(() => 
    this.items().reduce((sum, item) => sum + item.quantity, 0)
  );

  constructor() {
    // Load cart from localStorage on init
    this.loadCart();

    // Save cart to localStorage whenever it changes
    effect(() => {
      this.saveCart();
    });
  }

  // Load cart from localStorage
  private loadCart(): void {
    try {
      const saved = localStorage.getItem('dukey_cart');
      if (saved) {
        this.items.set(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading cart:', error);
    }
  }

  // Save cart to localStorage
  private saveCart(): void {
    try {
      localStorage.setItem('dukey_cart', JSON.stringify(this.items()));
    } catch (error) {
      console.error('Error saving cart:', error);
    }
  }

  // Add product to cart
  addToCart(product: Product, quantity: number = 1): void {
    this.items.update(currentItems => {
      const existingItem = currentItems.find(item => item.product.$id === product.$id);
      
      if (existingItem) {
        // Update quantity if product already in cart
        return currentItems.map(item => 
          item.product.$id === product.$id 
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      
      // Add new item to cart
      return [...currentItems, { product, quantity }];
    });
  }

  // Remove product from cart
  removeFromCart(productId: string): void {
    this.items.update(currentItems => 
      currentItems.filter(item => item.product.$id !== productId)
    );
  }

  // Update quantity
  updateQuantity(productId: string, change: number): void {
    this.items.update(currentItems => {
      return currentItems
        .map(item => {
          if (item.product.$id === productId) {
            const newQuantity = item.quantity + change;
            return { ...item, quantity: Math.max(0, newQuantity) };
          }
          return item;
        })
        .filter(item => item.quantity > 0); // Remove items with 0 quantity
    });
  }

  // Set specific quantity
  setQuantity(productId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }

    this.items.update(currentItems => 
      currentItems.map(item => 
        item.product.$id === productId 
          ? { ...item, quantity }
          : item
      )
    );
  }

  // Clear entire cart
  clearCart(): void {
    this.items.set([]);
    localStorage.removeItem('dukey_cart');
  }

  // Check if product is in cart
  isInCart(productId: string): boolean {
    return this.items().some(item => item.product.$id === productId);
  }

  // Get quantity of specific product
  getQuantity(productId: string): number {
    const item = this.items().find(item => item.product.$id === productId);
    return item?.quantity || 0;
  }
}