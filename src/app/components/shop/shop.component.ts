import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { StoreService } from '../../services/store.service';
import { CartService } from '../../services/cart.service';
import { Product } from '../../models';

@Component({
  selector: 'app-shop',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, CurrencyPipe],
  template: `
    <div class="shop-container">
      <div class="shop-header">
        <div>
          <h1>Shop</h1>
          <p>Discover our amazing products</p>
        </div>
        <div class="filters">
          <div class="search-box">
            <input type="text" [(ngModel)]="searchQuery" (input)="applyFilters()" placeholder="Search products...">
            <svg class="search-icon" width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </div>
          <select [(ngModel)]="selectedCategory" (change)="applyFilters()">
            <option value="">All Categories</option>
            @for (cat of store.categories(); track cat.$id) {
              <option [value]="cat.name">{{ cat.name }}</option>
            }
          </select>
        </div>
      </div>

      @if (store.loading()) {
        <div class="loading"><div class="spinner"></div></div>
      } @else if (filteredProducts().length > 0) {
        <div class="products-grid">
          @for (product of filteredProducts(); track product.$id) {
            <div class="product-card">
              <a [routerLink]="['/product', product.$id]" class="product-image">
                <img [src]="product.images[0] || 'https://placehold.co/400'" [alt]="product.name">
                @if (product.featured) {
                  <span class="badge featured">Featured</span>
                }
                <span class="badge category">{{ product.category }}</span>
              </a>
              <div class="product-info">
                <a [routerLink]="['/product', product.$id]"><h3>{{ product.name }}</h3></a>
                <p class="description">{{ product.description }}</p>
                <div class="product-footer">
                  <span class="price">{{ product.price | currency }}</span>
                  @if (product.stock > 0) {
                    <button (click)="addToCart(product)" class="add-btn">Add to Cart</button>
                  } @else {
                    <span class="out-of-stock">Out of Stock</span>
                  }
                </div>
              </div>
            </div>
          }
        </div>
      } @else {
        <div class="empty-state">
          <svg width="64" height="64" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"/>
          </svg>
          <p>No products found</p>
          <span>Try adjusting your search or filter</span>
        </div>
      }
    </div>
  `,
  styles: [`
    .shop-container { max-width: 1280px; margin: 0 auto; padding: 1.5rem; }
    .shop-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; margin-bottom: 2rem; flex-wrap: wrap; }
    .shop-header h1 { font-size: 1.875rem; font-weight: bold; color: #1f2937; }
    .shop-header > div:first-child p { color: #6b7280; }
    .filters { display: flex; gap: 0.75rem; flex-wrap: wrap; }
    .search-box { position: relative; }
    .search-box input { padding: 0.5rem 0.75rem 0.5rem 2.5rem; border: 1px solid #e5e7eb; border-radius: 0.5rem; width: 250px; }
    .search-box input:focus { outline: none; border-color: #4f46e5; box-shadow: 0 0 0 3px rgba(79,70,229,0.1); }
    .search-icon { position: absolute; left: 0.75rem; top: 50%; transform: translateY(-50%); color: #9ca3af; }
    select { padding: 0.5rem 0.75rem; border: 1px solid #e5e7eb; border-radius: 0.5rem; background: white; cursor: pointer; }
    .loading { display: flex; justify-content: center; padding: 5rem; }
    .products-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5rem; }
    .product-card { background: white; border-radius: 1rem; overflow: hidden; border: 1px solid #e5e7eb; display: flex; flex-direction: column; transition: box-shadow 0.3s; }
    .product-card:hover { box-shadow: 0 10px 25px rgba(0,0,0,0.1); }
    .product-image { display: block; height: 200px; background: #f3f4f6; position: relative; overflow: hidden; }
    .product-image img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.3s; }
    .product-card:hover .product-image img { transform: scale(1.1); }
    .badge { position: absolute; padding: 0.25rem 0.5rem; border-radius: 0.25rem; font-size: 0.7rem; font-weight: bold; }
    .badge.featured { top: 0.5rem; left: 0.5rem; background: #4f46e5; color: white; }
    .badge.category { top: 0.5rem; right: 0.5rem; background: rgba(255,255,255,0.9); color: #374151; }
    .product-info { padding: 1.25rem; flex: 1; display: flex; flex-direction: column; }
    .product-info h3 { font-weight: bold; color: #1f2937; font-size: 1.1rem; margin-bottom: 0.25rem; transition: color 0.2s; }
    .product-info h3:hover { color: #4f46e5; }
    .description { color: #6b7280; font-size: 0.875rem; margin-bottom: 1rem; flex: 1; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .product-footer { display: flex; justify-content: space-between; align-items: center; margin-top: auto; }
    .price { font-size: 1.25rem; font-weight: bold; color: #4f46e5; }
    .add-btn { background: #1f2937; color: white; padding: 0.5rem 1rem; border-radius: 0.5rem; font-weight: 500; transition: background 0.2s; }
    .add-btn:hover { background: #4f46e5; }
    .out-of-stock { color: #ef4444; font-size: 0.875rem; font-weight: 500; }
    .empty-state { text-align: center; padding: 5rem 2rem; background: white; border-radius: 1rem; border: 1px solid #e5e7eb; }
    .empty-state svg { color: #d1d5db; margin-bottom: 1rem; }
    .empty-state p { color: #6b7280; font-size: 1.1rem; margin-bottom: 0.25rem; }
    .empty-state span { color: #9ca3af; font-size: 0.875rem; }
    @media (max-width: 1024px) { .products-grid { grid-template-columns: repeat(3, 1fr); } }
    @media (max-width: 768px) { .products-grid { grid-template-columns: repeat(2, 1fr); } .search-box input { width: 100%; } }
    @media (max-width: 480px) { .products-grid { grid-template-columns: 1fr; } }
  `]
})
export class ShopComponent implements OnInit {
  store = inject(StoreService);
  cart = inject(CartService);
  
  searchQuery = '';
  selectedCategory = '';
  filteredProducts = signal<Product[]>([]);

  ngOnInit() {
    this.filteredProducts.set(this.store.products());
  }

  applyFilters() {
    let products = this.store.products();
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      products = products.filter(p => 
        p.name.toLowerCase().includes(query) || p.description.toLowerCase().includes(query)
      );
    }
    if (this.selectedCategory) {
      products = products.filter(p => p.category === this.selectedCategory);
    }
    this.filteredProducts.set(products);
  }

  addToCart(product: Product) {
    this.cart.addToCart(product);
  }
}
