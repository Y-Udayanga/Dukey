import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { StoreService } from '../../services/store.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { Product } from '../../models';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, CurrencyPipe, DatePipe, FormsModule],
  template: `
    <div class="product-detail-container animate-fade-in">
      @if (loading()) {
        <div class="loading"><div class="spinner"></div></div>
      } @else if (product()) {
        <div class="breadcrumb">
          <a routerLink="/">Home</a> / <a routerLink="/shop">Shop</a> / <span>{{ product()!.name }}</span>
        </div>
        
        <div class="product-grid">
          <!-- Images Section -->
          <div class="product-images animate-slide-up">
            <div class="main-image">
              <img [src]="selectedImage() || product()!.images[0] || 'https://placehold.co/600'" [alt]="product()!.name">
            </div>
            @if (product()!.images.length > 1) {
              <div class="thumbnails">
                @for (img of product()!.images; track img) {
                  <button (click)="selectedImage.set(img)" [class.active]="selectedImage() === img">
                    <img [src]="img" alt="Thumbnail">
                  </button>
                }
              </div>
            }
          </div>

          <!-- Info Section -->
          <div class="product-info animate-slide-up stagger-1">
            <div class="header-row">
              <span class="category">{{ product()!.category }}</span>
              <button (click)="toggleWishlist()" class="wishlist-btn" [class.active]="isInWishlist()" title="Add to Wishlist">
                <svg width="24" height="24" [attr.fill]="isInWishlist() ? 'currentColor' : 'none'" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
                </svg>
              </button>
            </div>

            <h1>{{ product()!.name }}</h1>
            <p class="price">{{ product()!.price | currency }}</p>
            <p class="description">{{ product()!.description }}</p>
            
            <div class="stock-info">
              @if (product()!.stock > 0) {
                <span class="in-stock">✓ In Stock ({{ product()!.stock }} available)</span>
              } @else {
                <span class="out-stock">✗ Out of Stock</span>
              }
            </div>

            <div class="quantity-section">
              <label>Quantity:</label>
              <div class="quantity-controls">
                <button (click)="decreaseQty()">-</button>
                <span>{{ quantity() }}</span>
                <button (click)="increaseQty()">+</button>
              </div>
            </div>

            <div class="actions">
              <button (click)="addToCart()" class="add-to-cart-btn" [disabled]="product()!.stock === 0">
                {{ product()!.stock === 0 ? 'Out of Stock' : 'Add to Cart' }}
              </button>
            </div>

            <div class="features">
              <div class="feature"><span>🚚</span> Free shipping on orders over $50</div>
              <div class="feature"><span>↩️</span> 30-day return policy</div>
              <div class="feature"><span>🔒</span> Secure checkout</div>
            </div>
          </div>
        </div>

        <!-- Reviews Section -->
        <div class="reviews-section animate-slide-up stagger-2">
          <h3>Customer Reviews</h3>
          
          @if (auth.isLoggedIn()) {
            <form (ngSubmit)="submitReview()" class="review-form">
              <h4>Write a Review</h4>
              <div class="rating-select">
                <label>Rating:</label>
                <select [(ngModel)]="newReview.rating" name="rating" required>
                  <option [value]="5">⭐⭐⭐⭐⭐ (5/5)</option>
                  <option [value]="4">⭐⭐⭐⭐ (4/5)</option>
                  <option [value]="3">⭐⭐⭐ (3/5)</option>
                  <option [value]="2">⭐⭐ (2/5)</option>
                  <option [value]="1">⭐ (1/5)</option>
                </select>
              </div>
              <textarea [(ngModel)]="newReview.comment" name="comment" rows="3" placeholder="Share your thoughts..." required></textarea>
              <button type="submit" [disabled]="submittingReview()" class="submit-review-btn">Post Review</button>
            </form>
          } @else {
            <div class="login-prompt">
              <a routerLink="/login">Log in</a> to write a review.
            </div>
          }

          <div class="reviews-list">
            @for (review of store.currentProductReviews(); track review.$id) {
              <div class="review-card">
                <div class="review-header">
                  <span class="reviewer-name">{{ review.userName }}</span>
                  <span class="review-date">{{ review.createdAt | date:'mediumDate' }}</span>
                </div>
                <div class="review-rating">
                  @for (star of [1,2,3,4,5]; track star) {
                    <span [class.filled]="star <= review.rating">★</span>
                  }
                </div>
                <p class="review-comment">{{ review.comment }}</p>
              </div>
            } @empty {
              <p class="no-reviews">No reviews yet. Be the first!</p>
            }
          </div>
        </div>
      } @else {
        <div class="not-found">
          <h2>Product not found</h2>
          <a routerLink="/shop" class="back-btn">Back to Shop</a>
        </div>
      }
    </div>
  `,
  styles: [`
    .product-detail-container { max-width: 1280px; margin: 0 auto; padding: 2rem 1.5rem; }
    .loading { display: flex; justify-content: center; padding: 5rem; }
    .breadcrumb { margin-bottom: 2rem; color: #6b7280; font-size: 0.875rem; }
    .breadcrumb a:hover { color: #4f46e5; text-decoration: underline; }
    
    .product-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3rem; margin-bottom: 4rem; }
    
    .main-image { background: white; border-radius: 1rem; overflow: hidden; aspect-ratio: 1; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
    .main-image img { width: 100%; height: 100%; object-fit: cover; }
    
    .thumbnails { display: flex; gap: 0.75rem; margin-top: 1rem; }
    .thumbnails button { width: 80px; height: 80px; border: 2px solid transparent; border-radius: 0.5rem; overflow: hidden; cursor: pointer; padding: 0; transition: all 0.2s; }
    .thumbnails button.active { border-color: #4f46e5; transform: translateY(-2px); }
    .thumbnails button img { width: 100%; height: 100%; object-fit: cover; }
    
    .header-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; }
    .category { background: #e0e7ff; color: #4338ca; padding: 0.25rem 0.75rem; border-radius: 1rem; font-size: 0.875rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
    
    .wishlist-btn { background: none; color: #ef4444; padding: 0.5rem; border-radius: 50%; transition: background 0.2s; }
    .wishlist-btn:hover { background: #fef2f2; }
    .wishlist-btn.active svg { fill: currentColor; }

    .product-info h1 { font-size: 2.5rem; font-weight: 800; color: #1f2937; margin-bottom: 0.5rem; line-height: 1.2; }
    .price { font-size: 2rem; font-weight: 700; color: #4f46e5; margin-bottom: 1.5rem; }
    .description { color: #4b5563; line-height: 1.8; margin-bottom: 2rem; font-size: 1.1rem; }
    
    .stock-info { margin-bottom: 1.5rem; font-weight: 500; }
    .in-stock { color: #059669; }
    .out-stock { color: #dc2626; }
    
    .quantity-section { margin-bottom: 2rem; }
    .quantity-section label { display: block; font-weight: 600; color: #374151; margin-bottom: 0.5rem; }
    .quantity-controls { display: inline-flex; align-items: center; background: #f3f4f6; border-radius: 0.5rem; padding: 0.25rem; }
    .quantity-controls button { width: 40px; height: 40px; background: white; border-radius: 0.25rem; font-size: 1.25rem; color: #374151; box-shadow: 0 1px 2px rgba(0,0,0,0.05); transition: all 0.1s; }
    .quantity-controls button:active { transform: scale(0.95); }
    .quantity-controls span { width: 50px; text-align: center; font-weight: 700; font-size: 1.1rem; }
    
    .add-to-cart-btn { width: 100%; background: #1f2937; color: white; padding: 1.25rem; border-radius: 0.75rem; font-weight: 600; font-size: 1.1rem; transition: all 0.2s; margin-bottom: 2rem; }
    .add-to-cart-btn:hover:not(:disabled) { background: #4f46e5; transform: translateY(-2px); box-shadow: 0 10px 15px -3px rgba(79, 70, 229, 0.3); }
    .add-to-cart-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    
    .features { background: #f9fafb; border-radius: 1rem; padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem; }
    .feature { display: flex; align-items: center; gap: 1rem; color: #4b5563; font-weight: 500; }
    .feature span { font-size: 1.5rem; }
    
    /* Reviews */
    .reviews-section { border-top: 1px solid #e5e7eb; padding-top: 3rem; }
    .reviews-section h3 { font-size: 1.5rem; font-weight: bold; margin-bottom: 1.5rem; }
    
    .review-form { background: #f9fafb; padding: 1.5rem; border-radius: 1rem; margin-bottom: 2rem; }
    .review-form h4 { font-weight: 600; margin-bottom: 1rem; }
    .rating-select { margin-bottom: 1rem; }
    .rating-select select { padding: 0.5rem; border-radius: 0.5rem; border: 1px solid #d1d5db; }
    .review-form textarea { width: 100%; padding: 0.75rem; border: 1px solid #d1d5db; border-radius: 0.5rem; margin-bottom: 1rem; resize: vertical; }
    .submit-review-btn { background: #4f46e5; color: white; padding: 0.75rem 1.5rem; border-radius: 0.5rem; font-weight: 600; }
    .login-prompt { background: #f3f4f6; padding: 1rem; border-radius: 0.5rem; text-align: center; margin-bottom: 2rem; }
    .login-prompt a { color: #4f46e5; font-weight: 600; text-decoration: underline; }
    
    .reviews-list { display: flex; flex-direction: column; gap: 1rem; }
    .review-card { background: white; padding: 1.5rem; border-radius: 0.75rem; border: 1px solid #e5e7eb; }
    .review-header { display: flex; justify-content: space-between; margin-bottom: 0.5rem; }
    .reviewer-name { font-weight: 600; color: #1f2937; }
    .review-date { color: #6b7280; font-size: 0.875rem; }
    .review-rating { color: #fbbf24; margin-bottom: 0.5rem; font-size: 1.1rem; }
    .review-rating span:not(.filled) { color: #e5e7eb; }
    .review-comment { color: #4b5563; line-height: 1.6; }
    .no-reviews { color: #6b7280; font-style: italic; }

    @media (max-width: 768px) {
      .product-grid { grid-template-columns: 1fr; gap: 2rem; }
    }
  `]
})
export class ProductDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  store = inject(StoreService);
  cart = inject(CartService);
  auth = inject(AuthService);
  private toast = inject(ToastService);

  product = signal<Product | null>(null);
  loading = signal(true);
  selectedImage = signal<string | null>(null);
  quantity = signal(1);
  submittingReview = signal(false);

  newReview = {
    rating: 5,
    comment: ''
  };

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      const p = await this.store.getProduct(id);
      this.product.set(p);
      await this.store.loadReviews(id);
      
      // Load wishlist if logged in
      const userId = this.auth.currentUser()?.$id;
      if (userId) {
        await this.store.loadWishlist(userId);
      }
    }
    this.loading.set(false);
  }

  increaseQty() {
    if (this.product() && this.quantity() < this.product()!.stock) {
      this.quantity.update(q => q + 1);
    }
  }

  decreaseQty() {
    if (this.quantity() > 1) {
      this.quantity.update(q => q - 1);
    }
  }

  addToCart() {
    if (this.product()) {
      this.cart.addToCart(this.product()!, this.quantity());
      this.toast.success('Added to Cart', `${this.quantity()}x ${this.product()!.name}`);
      this.quantity.set(1);
    }
  }

  isInWishlist(): boolean {
    const id = this.product()?.$id;
    return id ? this.store.wishlist().includes(id) : false;
  }

  async toggleWishlist() {
    if (!this.auth.isLoggedIn()) {
      this.toast.info('Login Required', 'Please login to use wishlist');
      this.router.navigate(['/login']);
      return;
    }
    
    if (this.product()) {
      await this.store.toggleWishlist(this.auth.currentUser()!.$id!, this.product()!.$id!);
    }
  }

  async submitReview() {
    if (!this.product() || !this.auth.currentUser()) return;
    
    this.submittingReview.set(true);
    const success = await this.store.addReview({
      productId: this.product()!.$id!,
      userId: this.auth.currentUser()!.$id!,
      userName: this.auth.currentUser()!.name,
      rating: Number(this.newReview.rating),
      comment: this.newReview.comment
    });

    if (success) {
      this.newReview = { rating: 5, comment: '' };
    }
    this.submittingReview.set(false);
  }
}