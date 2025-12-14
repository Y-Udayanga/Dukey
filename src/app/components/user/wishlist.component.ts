import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { StoreService } from '../../services/store.service';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { Product } from '../../models';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, RouterLink, CurrencyPipe],
  template: `
    <div class="wishlist-container animate-fade-in">
      <h1>My Wishlist</h1>

      @if (loading()) {
        <div class="loading"><div class="spinner"></div></div>
      } @else if (products().length === 0) {
        <div class="empty-state animate-slide-up">
          <svg width="64" height="64" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
          </svg>
          <p>Your wishlist is empty</p>
          <a routerLink="/shop" class="shop-btn">Go Shopping</a>
        </div>
      } @else {
        <div class="products-grid">
          @for (product of products(); track product.$id) {
            <div class="product-card animate-scale-in">
              <a [routerLink]="['/product', product.$id]" class="product-image">
                <img [src]="product.images[0] || 'https://placehold.co/400'" [alt]="product.name">
              </a>
              <div class="product-info">
                <a [routerLink]="['/product', product.$id]"><h3>{{ product.name }}</h3></a>
                <p class="price">{{ product.price | currency }}</p>
                <div class="actions">
                  <button (click)="addToCart(product)" class="add-btn">Add to Cart</button>
                  <button (click)="removeFromWishlist(product.$id!)" class="remove-btn" title="Remove">
                    <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .wishlist-container { max-width: 1280px; margin: 0 auto; padding: 2rem 1.5rem; }
    h1 { font-size: 1.875rem; font-weight: bold; color: #1f2937; margin-bottom: 2rem; }
    .loading { display: flex; justify-content: center; padding: 5rem; }
    .products-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5rem; }
    .product-card { background: white; border-radius: 1rem; overflow: hidden; border: 1px solid #e5e7eb; transition: box-shadow 0.3s; }
    .product-card:hover { box-shadow: 0 10px 25px rgba(0,0,0,0.1); }
    .product-image { display: block; height: 200px; background: #f3f4f6; overflow: hidden; }
    .product-image img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.3s; }
    .product-card:hover img { transform: scale(1.05); }
    .product-info { padding: 1.25rem; }
    .product-info h3 { font-weight: 600; color: #1f2937; margin-bottom: 0.25rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .price { color: #4f46e5; font-weight: 700; font-size: 1.1rem; margin-bottom: 1rem; }
    .actions { display: flex; gap: 0.5rem; }
    .add-btn { flex: 1; background: #1f2937; color: white; padding: 0.5rem; border-radius: 0.5rem; font-weight: 500; font-size: 0.875rem; transition: background 0.2s; }
    .add-btn:hover { background: #4f46e5; }
    .remove-btn { width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; background: #fef2f2; color: #ef4444; border-radius: 0.5rem; transition: all 0.2s; }
    .remove-btn:hover { background: #fee2e2; }
    .empty-state { text-align: center; padding: 5rem 2rem; background: white; border-radius: 1rem; border: 1px solid #e5e7eb; }
    .empty-state svg { color: #d1d5db; margin-bottom: 1rem; }
    .empty-state p { color: #6b7280; font-size: 1.1rem; margin-bottom: 1.5rem; }
    .shop-btn { display: inline-block; background: #4f46e5; color: white; padding: 0.75rem 1.5rem; border-radius: 0.5rem; font-weight: 600; }
    
    @media (max-width: 1024px) { .products-grid { grid-template-columns: repeat(3, 1fr); } }
    @media (max-width: 768px) { .products-grid { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 480px) { .products-grid { grid-template-columns: 1fr; } }
  `]
})
export class WishlistComponent implements OnInit {
  store = inject(StoreService);
  auth = inject(AuthService);
  cart = inject(CartService);
  
  products = signal<Product[]>([]);
  loading = signal(true);

  async ngOnInit() {
    // Ensure wishlist IDs are loaded
    const userId = this.auth.currentUser()?.$id;
    if (userId) {
      await this.store.loadWishlist(userId);
      this.products.set(await this.store.getWishlistProducts());
    }
    this.loading.set(false);
  }

  addToCart(product: Product) {
    this.cart.addToCart(product);
  }

  async removeFromWishlist(productId: string) {
    const userId = this.auth.currentUser()?.$id;
    if (userId) {
      await this.store.toggleWishlist(userId, productId);
      // Refresh list
      this.products.set(await this.store.getWishlistProducts());
    }
  }
}