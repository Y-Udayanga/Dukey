import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StoreService } from '../../services/store.service';
import { Order } from '../../models';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe],
  template: `
    <div class="admin-orders">
      <div class="page-header">
        <h1>Orders</h1>
        <div class="filters">
          <select [(ngModel)]="statusFilter" (change)="applyFilter()">
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      @if (loading()) {
        <div class="loading"><div class="spinner"></div></div>
      } @else {
        <div class="orders-table">
          <div class="table-header">
            <span>Order ID</span>
            <span>Date</span>
            <span>Customer</span>
            <span>Items</span>
            <span>Total</span>
            <span>Status</span>
            <span>Actions</span>
          </div>
          @for (order of filteredOrders(); track order.$id) {
            <div class="table-row">
              <span class="order-id">#{{ (order.$id || '').slice(-8).toUpperCase() }}</span>
              <span>{{ order.$createdAt || order.createdAt | date:'shortDate' }}</span>
              <span>{{ order.shippingAddress.firstName || order.shippingAddress.fullName }} {{ order.shippingAddress.lastName || '' }}</span>
              <span>{{ order.items.length }} items</span>
              <span class="total">{{ order.total | currency }}</span>
              <span class="status" [class]="order.status">{{ order.status }}</span>
              <div class="actions">
                <select [(ngModel)]="order.status" (change)="updateStatus(order)">
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <button (click)="viewDetails(order)" class="view-btn">View</button>
              </div>
            </div>
          } @empty {
            <div class="empty">No orders found</div>
          }
        </div>
      }

      @if (selectedOrder()) {
        <div class="modal-overlay" (click)="closeDetails()">
          <div class="modal" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h2>Order #{{ (selectedOrder()!.$id || '').slice(-8).toUpperCase() }}</h2>
              <button (click)="closeDetails()" class="close-btn">×</button>
            </div>
            <div class="modal-body">
              <div class="detail-section">
                <h3>Order Info</h3>
                <p><strong>Status:</strong> <span class="status" [class]="selectedOrder()!.status">{{ selectedOrder()!.status }}</span></p>
                <p><strong>Date:</strong> {{ selectedOrder()!.$createdAt || selectedOrder()!.createdAt | date:'medium' }}</p>
                <p><strong>Payment:</strong> {{ selectedOrder()!.paymentMethod }}</p>
              </div>
              <div class="detail-section">
                <h3>Shipping Address</h3>
                <p>{{ selectedOrder()!.shippingAddress.firstName || selectedOrder()!.shippingAddress.fullName }} {{ selectedOrder()!.shippingAddress.lastName || '' }}</p>
                <p>{{ selectedOrder()!.shippingAddress.address || selectedOrder()!.shippingAddress.street }}</p>
                <p>{{ selectedOrder()!.shippingAddress.city }}, {{ selectedOrder()!.shippingAddress.postalCode || selectedOrder()!.shippingAddress.zipCode }}</p>
                <p>{{ selectedOrder()!.shippingAddress.country }}</p>
              </div>
              <div class="detail-section">
                <h3>Items</h3>
                @for (item of selectedOrder()!.items; track item.productId) {
                  <div class="order-item">
                    <img [src]="item.image || 'https://placehold.co/50'" [alt]="item.productName || item.name">
                    <div class="item-info">
                      <h4>{{ item.productName || item.name }}</h4>
                      <p>{{ item.quantity }} × {{ item.price | currency }}</p>
                    </div>
                    <span>{{ item.price * item.quantity | currency }}</span>
                  </div>
                }
              </div>
              <div class="detail-section total-section">
                <div class="total-row">
                  <span>Total</span>
                  <span class="total-amount">{{ selectedOrder()!.total | currency }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .admin-orders { padding: 2rem; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    .page-header h1 { font-size: 1.875rem; font-weight: bold; color: #1f2937; }
    .filters select { padding: 0.5rem 1rem; border: 1px solid #e5e7eb; border-radius: 0.5rem; background: white; }
    .loading { display: flex; justify-content: center; padding: 5rem; }
    .orders-table { background: white; border-radius: 1rem; border: 1px solid #e5e7eb; overflow: hidden; }
    .table-header { display: grid; grid-template-columns: 1fr 1fr 1.5fr 0.75fr 1fr 1fr 1.5fr; gap: 1rem; padding: 1rem 1.5rem; background: #f9fafb; font-weight: 600; color: #374151; font-size: 0.875rem; }
    .table-row { display: grid; grid-template-columns: 1fr 1fr 1.5fr 0.75fr 1fr 1fr 1.5fr; gap: 1rem; padding: 1rem 1.5rem; align-items: center; border-bottom: 1px solid #f3f4f6; }
    .order-id { font-weight: 600; color: #1f2937; }
    .total { font-weight: 600; color: #1f2937; }
    .status { padding: 0.25rem 0.5rem; border-radius: 0.25rem; font-size: 0.75rem; font-weight: 600; text-transform: capitalize; }
    .status.pending { background: #fef3c7; color: #92400e; }
    .status.processing { background: #dbeafe; color: #1e40af; }
    .status.shipped { background: #e0e7ff; color: #4338ca; }
    .status.delivered { background: #d1fae5; color: #065f46; }
    .status.cancelled { background: #fef2f2; color: #dc2626; }
    .actions { display: flex; gap: 0.5rem; align-items: center; }
    .actions select { padding: 0.25rem 0.5rem; border: 1px solid #e5e7eb; border-radius: 0.25rem; font-size: 0.75rem; }
    .view-btn { background: #f3f4f6; color: #374151; padding: 0.25rem 0.75rem; border-radius: 0.25rem; font-size: 0.75rem; font-weight: 500; }
    .empty { padding: 3rem; text-align: center; color: #6b7280; }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { background: white; border-radius: 1rem; width: 100%; max-width: 600px; max-height: 90vh; overflow-y: auto; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.5rem; border-bottom: 1px solid #e5e7eb; }
    .modal-header h2 { font-size: 1.25rem; font-weight: bold; color: #1f2937; }
    .close-btn { background: none; font-size: 1.5rem; color: #6b7280; width: 32px; height: 32px; }
    .modal-body { padding: 1.5rem; }
    .detail-section { margin-bottom: 1.5rem; }
    .detail-section h3 { font-weight: 600; color: #374151; margin-bottom: 0.75rem; font-size: 0.875rem; text-transform: uppercase; }
    .detail-section p { color: #4b5563; margin-bottom: 0.25rem; }
    .order-item { display: flex; align-items: center; gap: 1rem; padding: 0.75rem 0; border-bottom: 1px solid #f3f4f6; }
    .order-item:last-child { border-bottom: none; }
    .order-item img { width: 50px; height: 50px; border-radius: 0.5rem; object-fit: cover; }
    .item-info { flex: 1; }
    .item-info h4 { font-weight: 500; color: #1f2937; }
    .item-info p { color: #6b7280; font-size: 0.875rem; }
    .total-section { border-top: 2px solid #e5e7eb; padding-top: 1rem; }
    .total-row { display: flex; justify-content: space-between; }
    .total-amount { font-size: 1.5rem; font-weight: bold; color: #1f2937; }
  `]
})
export class AdminOrdersComponent implements OnInit {
  store = inject(StoreService);
  
  orders = signal<Order[]>([]);
  filteredOrders = signal<Order[]>([]);
  selectedOrder = signal<Order | null>(null);
  loading = signal(true);
  statusFilter = '';

  async ngOnInit() {
    const allOrders = await this.store.getAllOrders();
    this.orders.set(allOrders);
    this.filteredOrders.set(allOrders);
    this.loading.set(false);
  }

  applyFilter() {
    if (this.statusFilter) {
      this.filteredOrders.set(this.orders().filter(o => o.status === this.statusFilter));
    } else {
      this.filteredOrders.set(this.orders());
    }
  }

  viewDetails(order: Order) {
    this.selectedOrder.set(order);
  }

  closeDetails() {
    this.selectedOrder.set(null);
  }

  async updateStatus(order: Order) {
    await this.store.updateOrderStatus(order.$id!, order.status);
  }
}
