import { Component, inject } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { StoreService } from '../../services/store.service';
import { CartService } from '../../services/cart.service';
import { Product } from '../../models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, CurrencyPipe],
  template: `
    <section class="hero">
      <div class="hero-content">
        <h1>Welcome to <span>Dukey</span></h1>
        <p>Discover amazing products at unbeatable prices. Shop the latest trends in electronics, fashion, home & more.</p>
        <div class="hero-buttons">
          <a routerLink="/shop" class="btn-primary">Shop Now</a>
          <a routerLink="/register" class="btn-outline">Join Free</a>
        </div>
      </div>
    </section>

    <section class="features">
      <div class="container">
        <div class="features-grid">
          <div class="feature">
            <div class="feature-icon blue">📦</div>
            <h3>Free Shipping</h3>
            <p>On orders over $50</p>
          </div>
          <div class="feature">
            <div class="feature-icon green">🔒</div>
            <h3>Secure Payment</h3>
            <p>100% secure checkout</p>
          </div>
          <div class="feature">
            <div class="feature-icon yellow">↩️</div>
            <h3>Easy Returns</h3>
            <p>30-day return policy</p>
          </div>
          <div class="feature">
            <div class="feature-icon purple">💬</div>
            <h3>24/7 Support</h3>
            <p>Dedicated support team</p>
          </div>
        </div>
      </div>
    </section>

    <section class="products-section">
      <div class="container">
        <div class="section-header">
          <div>
            <h2>Featured Products</h2>
            <p>Handpicked just for you</p>
          </div>
          <a routerLink="/shop" class="view-all">View All →</a>
        </div>
        @if (store.loading()) {
          <div class="loading"><div class="spinner"></div></div>
        } @else {
          <div class="products-grid">
            @for (product of store.featuredProducts().slice(0, 8); track product.$id) {
              <div class="product-card">
                <a [routerLink]="['/product', product.$id]" class="product-image">
                  <img [src]="product.images[0] || 'https://placehold.co/400'" [alt]="product.name">
                  <span class="badge">Featured</span>
                </a>
                <div class="product-info">
                  <a [routerLink]="['/product', product.$id]">
                    <h3>{{ product.name }}</h3>
                  </a>
                  <p class="description">{{ product.description }}</p>
                  <div class="product-footer">
                    <span class="price">{{ product.price | currency }}</span>
                    <button (click)="addToCart(product)" class="add-btn">Add</button>
                  </div>
                </div>
              </div>
            } @empty {
              <div class="empty">No featured products yet</div>
            }
          </div>
        }
      </div>
    </section>

    <section class="categories-section">
      <div class="container">
        <div class="section-header center">
          <h2>Shop by Category</h2>
          <p>Browse our collection by category</p>
        </div>
        <div class="categories-grid">
          @for (category of categories; track category.name) {
            <a [routerLink]="['/shop']" [queryParams]="{category: category.name}" class="category-card">
              <img [src]="category.image" [alt]="category.name">
              <div class="category-overlay">
                <h3>{{ category.name }}</h3>
              </div>
            </a>
          }
        </div>
      </div>
    </section>

    <section class="cta">
      <div class="container">
        <h2>Ready to Start Shopping?</h2>
        <p>Join thousands of happy customers and discover the best deals today.</p>
        <a routerLink="/register" class="btn-cta">Create Your Account</a>
      </div>
    </section>
  `,
  styles: [`
    .hero { background: linear-gradient(135deg, #4f46e5, #7c3aed, #ec4899); color: white; padding: 6rem 1.5rem; text-align: center; position: relative; }
    .hero::before { content: ''; position: absolute; inset: 0; background: rgba(0,0,0,0.2); }
    .hero-content { position: relative; max-width: 700px; margin: 0 auto; }
    .hero h1 { font-size: 3rem; font-weight: bold; margin-bottom: 1rem; }
    .hero h1 span { color: #fcd34d; }
    .hero p { font-size: 1.25rem; opacity: 0.9; margin-bottom: 2rem; }
    .hero-buttons { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; }
    .btn-primary { background: white; color: #4f46e5; padding: 1rem 2rem; border-radius: 0.75rem; font-weight: bold; font-size: 1.1rem; transition: all 0.2s; }
    .btn-primary:hover { background: #fcd34d; color: #1f2937; }
    .btn-outline { border: 2px solid white; color: white; padding: 1rem 2rem; border-radius: 0.75rem; font-weight: bold; font-size: 1.1rem; transition: all 0.2s; }
    .btn-outline:hover { background: white; color: #4f46e5; }
    .container { max-width: 1280px; margin: 0 auto; padding: 0 1.5rem; }
    .features { background: white; padding: 4rem 0; }
    .features-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2rem; }
    .feature { text-align: center; }
    .feature-icon { width: 64px; height: 64px; border-radius: 1rem; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; font-size: 1.5rem; }
    .feature-icon.blue { background: #e0e7ff; }
    .feature-icon.green { background: #d1fae5; }
    .feature-icon.yellow { background: #fef3c7; }
    .feature-icon.purple { background: #ede9fe; }
    .feature h3 { font-weight: bold; color: #1f2937; margin-bottom: 0.25rem; }
    .feature p { color: #6b7280; font-size: 0.875rem; }
    .products-section { background: #f9fafb; padding: 4rem 0; }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    .section-header.center { flex-direction: column; text-align: center; }
    .section-header h2 { font-size: 1.875rem; font-weight: bold; color: #1f2937; }
    .section-header p { color: #6b7280; margin-top: 0.25rem; }
    .view-all { color: #4f46e5; font-weight: 600; }
    .view-all:hover { text-decoration: underline; }
    .loading { display: flex; justify-content: center; padding: 3rem; }
    .products-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5rem; }
    .product-card { background: white; border-radius: 1rem; overflow: hidden; border: 1px solid #e5e7eb; transition: box-shadow 0.3s; }
    .product-card:hover { box-shadow: 0 10px 25px rgba(0,0,0,0.1); }
    .product-image { display: block; height: 200px; background: #f3f4f6; position: relative; overflow: hidden; }
    .product-image img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.3s; }
    .product-card:hover .product-image img { transform: scale(1.1); }
    .badge { position: absolute; top: 0.5rem; right: 0.5rem; background: #4f46e5; color: white; padding: 0.25rem 0.5rem; border-radius: 0.25rem; font-size: 0.75rem; font-weight: bold; }
    .product-info { padding: 1.25rem; }
    .product-info h3 { font-weight: bold; color: #1f2937; margin-bottom: 0.25rem; transition: color 0.2s; }
    .product-info h3:hover { color: #4f46e5; }
    .description { color: #6b7280; font-size: 0.875rem; margin-bottom: 1rem; display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }
    .product-footer { display: flex; justify-content: space-between; align-items: center; }
    .price { font-size: 1.25rem; font-weight: bold; color: #4f46e5; }
    .add-btn { background: #1f2937; color: white; padding: 0.5rem 1rem; border-radius: 0.5rem; font-weight: 500; transition: background 0.2s; }
    .add-btn:hover { background: #4f46e5; }
    .empty { grid-column: 1 / -1; text-align: center; padding: 3rem; color: #6b7280; }
    .categories-section { background: white; padding: 4rem 0; }
    .categories-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5rem; margin-top: 2rem; }
    .category-card { display: block; height: 200px; border-radius: 1rem; overflow: hidden; position: relative; }
    .category-card img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.3s; }
    .category-card:hover img { transform: scale(1.1); }
    .category-overlay { position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,0.7), transparent); display: flex; align-items: flex-end; padding: 1rem; }
    .category-overlay h3 { color: white; font-weight: bold; font-size: 1.125rem; }
    .cta { background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; padding: 5rem 1.5rem; text-align: center; }
    .cta h2 { font-size: 2.5rem; font-weight: bold; margin-bottom: 1rem; }
    .cta p { font-size: 1.25rem; opacity: 0.9; margin-bottom: 2rem; }
    .btn-cta { display: inline-block; background: white; color: #4f46e5; padding: 1rem 2rem; border-radius: 0.75rem; font-weight: bold; font-size: 1.1rem; transition: all 0.2s; }
    .btn-cta:hover { background: #fcd34d; color: #1f2937; }
    @media (max-width: 1024px) { .products-grid, .categories-grid { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 768px) { 
      .features-grid { grid-template-columns: repeat(2, 1fr); } 
      .hero h1 { font-size: 2rem; }
    }
    @media (max-width: 480px) { 
      .products-grid, .categories-grid, .features-grid { grid-template-columns: 1fr; } 
    }
  `]
})
export class HomeComponent {
  store = inject(StoreService);
  cart = inject(CartService);

  categories = [
    { name: 'Electronics', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400' },
    { name: 'Fashion', image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400' },
    { name: 'Home & Living', image: 'https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=400' },
    { name: 'Sports', image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=400' }
  ];

  addToCart(product: Product) {
    this.cart.addToCart(product);
  }
}
