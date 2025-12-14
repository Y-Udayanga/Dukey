import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { StoreService } from '../../services/store.service';

@Component({
  selector: 'app-admin-home',
  standalone: true,
  imports: [CommonModule, RouterLink, CurrencyPipe],
  template: `
    <div class="admin-home">
      <h1>Dashboard</h1>
      
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon blue">📦</div>
          <div class="stat-info">
            <span class="stat-value">{{ store.products().length }}</span>
            <span class="stat-label">Total Products</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon green">🛒</div>
          <div class="stat-info">
            <span class="stat-value">{{ totalOrders() }}</span>
            <span class="stat-label">Total Orders</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon yellow">💰</div>
          <div class="stat-info">
            <span class="stat-value">{{ totalRevenue() | currency }}</span>
            <span class="stat-label">Total Revenue</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon purple">👥</div>
          <div class="stat-info">
            <span class="stat-value">{{ store.categories().length }}</span>
            <span class="stat-label">Categories</span>
          </div>
        </div>
      </div>

      <div class="content-grid">
        <section class="section">
          <div class="section-header">
            <h2>Recent Orders</h2>
            <a routerLink="/admin/orders" class="view-all">View All</a>
          </div>
          <div class="orders-table">
            @if (recentOrders().length === 0) {
              <p class="empty">No orders yet</p>
            } @else {
              @for (order of recentOrders().slice(0, 5); track order.$id) {
                <div class="order-row">
                  <span class="order-id">#{{ order.$id?.slice(-6).toUpperCase() }}</span>
                  <span class="order-items">{{ order.items.length }} items</span>
                  <span class="order-total">{{ order.total | currency }}</span>
                  <span class="status" [class]="order.status">{{ order.status }}</span>
                </div>
              }
            }
          </div>
        </section>

        <section class="section">
          <div class="section-header">
            <h2>Top Products</h2>
            <a routerLink="/admin/products" class="view-all">View All</a>
          </div>
          <div class="products-list">
            @for (product of store.products().slice(0, 5); track product.$id) {
              <div class="product-row">
                <img [src]="product.images[0] || 'https://placehold.co/50'" [alt]="product.name">
                <div class="product-info">
                  <h4>{{ product.name }}</h4>
                  <p>{{ product.category }}</p>
                </div>
                <span class="product-price">{{ product.price | currency }}</span>
              </div>
            }
          </div>
        </section>
      </div>
    </div>
  `,
  styles: [`
    .admin-home { padding: 2rem; }
    h1 { font-size: 1.875rem; font-weight: bold; color: #1f2937; margin-bottom: 2rem; }
    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5rem; margin-bottom: 2rem; }
    .stat-card { background: white; padding: 1.5rem; border-radius: 1rem; border: 1px solid #e5e7eb; display: flex; align-items: center; gap: 1rem; }
    .stat-icon { width: 50px; height: 50px; border-radius: 0.75rem; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; }
    .stat-icon.blue { background: #dbeafe; }
    .stat-icon.green { background: #d1fae5; }
    .stat-icon.yellow { background: #fef3c7; }
    .stat-icon.purple { background: #ede9fe; }
    .stat-info { display: flex; flex-direction: column; }
    .stat-value { font-size: 1.5rem; font-weight: bold; color: #1f2937; }
    .stat-label { font-size: 0.875rem; color: #6b7280; }
    .content-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
    .section { background: white; border-radius: 1rem; border: 1px solid #e5e7eb; overflow: hidden; }
    .section-header { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.5rem; border-bottom: 1px solid #e5e7eb; }
    .section-header h2 { font-weight: 600; color: #1f2937; }
    .view-all { color: #4f46e5; font-size: 0.875rem; font-weight: 500; }
    .orders-table, .products-list { padding: 0.5rem 0; }
    .order-row { display: flex; align-items: center; gap: 1rem; padding: 0.75rem 1.5rem; border-bottom: 1px solid #f3f4f6; }
    .order-row:last-child { border-bottom: none; }
    .order-id { font-weight: 600; color: #1f2937; min-width: 80px; }
    .order-items { color: #6b7280; flex: 1; }
    .order-total { font-weight: 600; color: #1f2937; }
    .status { padding: 0.25rem 0.5rem; border-radius: 0.25rem; font-size: 0.7rem; font-weight: 600; text-transform: capitalize; }
    .status.pending { background: #fef3c7; color: #92400e; }
    .status.processing { background: #dbeafe; color: #1e40af; }
    .status.shipped { background: #e0e7ff; color: #4338ca; }
    .status.delivered { background: #d1fae5; color: #065f46; }
    .product-row { display: flex; align-items: center; gap: 1rem; padding: 0.75rem 1.5rem; border-bottom: 1px solid #f3f4f6; }
    .product-row:last-child { border-bottom: none; }
    .product-row img { width: 40px; height: 40px; border-radius: 0.5rem; object-fit: cover; }
    .product-info { flex: 1; }
    .product-info h4 { font-weight: 500; color: #1f2937; font-size: 0.875rem; }
    .product-info p { color: #6b7280; font-size: 0.75rem; }
    .product-price { font-weight: 600; color: #4f46e5; }
    .empty { padding: 2rem; text-align: center; color: #6b7280; }
    @media (max-width: 1024px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } .content-grid { grid-template-columns: 1fr; } }
    @media (max-width: 640px) { .stats-grid { grid-template-columns: 1fr; } }
  `]
})
export class AdminHomeComponent implements OnInit {
  store = inject(StoreService);
  recentOrders = signal<any[]>([]);
  totalOrders = signal(0);
  totalRevenue = signal(0);

  async ngOnInit() {
    const orders = await this.store.getAllOrders();
    this.recentOrders.set(orders);
    this.totalOrders.set(orders.length);
    this.totalRevenue.set(orders.reduce((sum, o) => sum + o.total, 0));
  }
}
