import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { StoreService } from '../../services/store.service';
import { AuthService } from '../../services/auth.service';
import { Order } from '../../models';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterLink, CurrencyPipe, DatePipe],
  template: `
    <div class="orders-container">
      <h1>My Orders</h1>
      
      @if (loading()) {
        <div class="loading"><div class="spinner"></div></div>
      } @else if (orders().length === 0) {
        <div class="empty-state">
          <svg width="64" height="64" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
          </svg>
          <p>No orders yet</p>
          <a routerLink="/shop" class="shop-btn">Start Shopping</a>
        </div>
      } @else {
        <div class="orders-list">
          @for (order of orders(); track order.$id) {
            <div class="order-card">
              <div class="order-header">
                <div>
                  <span class="order-id">Order #{{ (order.$id || '').slice(-8).toUpperCase() }}</span>
                  <span class="order-date">{{ order.$createdAt || order.createdAt | date:'mediumDate' }}</span>
                </div>
                <span class="status" [class]="order.status">{{ order.status }}</span>
              </div>
              
              <div class="order-items">
                @for (item of order.items.slice(0, 3); track item.productId) {
                  <div class="order-item">
                    <img [src]="item.image || 'https://placehold.co/60'" [alt]="item.productName || item.name">
                    <div class="item-info">
                      <h4>{{ item.productName || item.name }}</h4>
                      <p>Qty: {{ item.quantity }} × {{ item.price | currency }}</p>
                    </div>
                  </div>
                }
                @if (order.items.length > 3) {
                  <p class="more-items">+{{ order.items.length - 3 }} more items</p>
                }
              </div>

              <div class="order-footer">
                <span class="total">Total: <strong>{{ order.total | currency }}</strong></span>
                <button class="details-btn">View Details</button>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .orders-container { max-width: 900px; margin: 0 auto; padding: 1.5rem; }
    h1 { font-size: 1.875rem; font-weight: bold; color: #1f2937; margin-bottom: 2rem; }
    .loading { display: flex; justify-content: center; padding: 5rem; }
    .empty-state { text-align: center; padding: 5rem 2rem; background: white; border-radius: 1rem; border: 1px solid #e5e7eb; }
    .empty-state svg { color: #d1d5db; margin-bottom: 1rem; }
    .empty-state p { color: #6b7280; font-size: 1.1rem; margin-bottom: 1.5rem; }
    .shop-btn { display: inline-block; background: #4f46e5; color: white; padding: 0.75rem 1.5rem; border-radius: 0.5rem; font-weight: 600; }
    .orders-list { display: flex; flex-direction: column; gap: 1rem; }
    .order-card { background: white; border-radius: 1rem; border: 1px solid #e5e7eb; overflow: hidden; }
    .order-header { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.5rem; background: #f9fafb; border-bottom: 1px solid #e5e7eb; }
    .order-id { font-weight: 600; color: #1f2937; margin-right: 1rem; }
    .order-date { color: #6b7280; font-size: 0.875rem; }
    .status { padding: 0.25rem 0.75rem; border-radius: 1rem; font-size: 0.75rem; font-weight: 600; text-transform: capitalize; }
    .status.pending { background: #fef3c7; color: #92400e; }
    .status.processing { background: #dbeafe; color: #1e40af; }
    .status.shipped { background: #e0e7ff; color: #4338ca; }
    .status.delivered { background: #d1fae5; color: #065f46; }
    .status.cancelled { background: #fef2f2; color: #dc2626; }
    .order-items { padding: 1rem 1.5rem; display: flex; flex-direction: column; gap: 0.75rem; }
    .order-item { display: flex; align-items: center; gap: 1rem; }
    .order-item img { width: 50px; height: 50px; border-radius: 0.5rem; object-fit: cover; }
    .item-info h4 { font-weight: 500; color: #1f2937; font-size: 0.875rem; }
    .item-info p { color: #6b7280; font-size: 0.75rem; }
    .more-items { color: #6b7280; font-size: 0.875rem; font-style: italic; }
    .order-footer { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.5rem; border-top: 1px solid #e5e7eb; }
    .total { color: #4b5563; }
    .total strong { color: #1f2937; font-size: 1.125rem; }
    .details-btn { background: none; color: #4f46e5; font-weight: 600; padding: 0.5rem 1rem; border-radius: 0.5rem; transition: background 0.2s; }
    .details-btn:hover { background: #f5f3ff; }
  `]
})
export class OrdersComponent implements OnInit {
  store = inject(StoreService);
  auth = inject(AuthService);
  
  orders = signal<Order[]>([]);
  loading = signal(true);

  async ngOnInit() {
    const userId = this.auth.currentUser()?.$id;
    if (userId) {
      const userOrders = await this.store.getUserOrders(userId);
      this.orders.set(userOrders);
    }
    this.loading.set(false);
  }
}
