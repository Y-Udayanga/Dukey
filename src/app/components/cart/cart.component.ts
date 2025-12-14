import { Component, inject } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink, CurrencyPipe],
  template: `
    <div class="cart-container">
      <h1>Shopping Cart</h1>
      <p class="subtitle">{{ cart.count() }} items in your cart</p>

      @if (cart.items().length === 0) {
        <div class="empty-cart">
          <svg width="64" height="64" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
          </svg>
          <p>Your cart is empty</p>
          <a routerLink="/shop" class="shop-btn">Start Shopping</a>
        </div>
      } @else {
        <div class="cart-grid">
          <div class="cart-items">
            @for (item of cart.items(); track item.product.$id) {
              <div class="cart-item">
                <a [routerLink]="['/product', item.product.$id]" class="item-image">
                  <img [src]="item.product.images[0] || 'https://placehold.co/100'" [alt]="item.product.name">
                </a>
                <div class="item-details">
                  <a [routerLink]="['/product', item.product.$id]"><h3>{{ item.product.name }}</h3></a>
                  <p class="item-category">{{ item.product.category }}</p>
                  <p class="item-price">{{ item.product.price | currency }}</p>
                </div>
                <div class="quantity-controls">
                  <button (click)="cart.updateQuantity(item.product.$id!, -1)">-</button>
                  <span>{{ item.quantity }}</span>
                  <button (click)="cart.updateQuantity(item.product.$id!, 1)">+</button>
                </div>
                <div class="item-total">
                  <p>{{ item.product.price * item.quantity | currency }}</p>
                </div>
                <button (click)="cart.removeFromCart(item.product.$id!)" class="remove-btn" title="Remove">
                  <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                  </svg>
                </button>
              </div>
            }
            <div class="clear-cart">
              <button (click)="cart.clearCart()">Clear Cart</button>
            </div>
          </div>

          <div class="order-summary">
            <h3>Order Summary</h3>
            <div class="summary-row">
              <span>Subtotal ({{ cart.count() }} items)</span>
              <span>{{ cart.total() | currency }}</span>
            </div>
            <div class="summary-row">
              <span>Shipping</span>
              <span class="free">Free</span>
            </div>
            <div class="summary-row">
              <span>Tax</span>
              <span>Calculated at checkout</span>
            </div>
            <div class="summary-divider"></div>
            <div class="summary-total">
              <span>Total</span>
              <span>{{ cart.total() | currency }}</span>
            </div>
            <a routerLink="/checkout" class="checkout-btn">Proceed to Checkout</a>
            <a routerLink="/shop" class="continue-btn">Continue Shopping</a>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .cart-container { max-width: 1100px; margin: 0 auto; padding: 1.5rem; }
    h1 { font-size: 1.875rem; font-weight: bold; color: #1f2937; margin-bottom: 0.25rem; }
    .subtitle { color: #6b7280; margin-bottom: 2rem; }
    .empty-cart { text-align: center; padding: 5rem 2rem; background: white; border-radius: 1rem; border: 2px dashed #d1d5db; }
    .empty-cart svg { color: #d1d5db; margin-bottom: 1rem; }
    .empty-cart p { color: #6b7280; font-size: 1.1rem; margin-bottom: 1.5rem; }
    .shop-btn { display: inline-block; background: #4f46e5; color: white; padding: 0.75rem 1.5rem; border-radius: 0.5rem; font-weight: 600; }
    .cart-grid { display: grid; grid-template-columns: 1fr 350px; gap: 2rem; }
    .cart-items { display: flex; flex-direction: column; gap: 1rem; }
    .cart-item { display: flex; align-items: center; gap: 1rem; background: white; padding: 1rem; border-radius: 0.75rem; border: 1px solid #e5e7eb; }
    .item-image { width: 100px; height: 100px; border-radius: 0.5rem; overflow: hidden; flex-shrink: 0; background: #f3f4f6; }
    .item-image img { width: 100%; height: 100%; object-fit: cover; }
    .item-details { flex: 1; min-width: 0; }
    .item-details h3 { font-weight: 600; color: #1f2937; margin-bottom: 0.25rem; transition: color 0.2s; }
    .item-details h3:hover { color: #4f46e5; }
    .item-category { color: #6b7280; font-size: 0.875rem; }
    .item-price { color: #4f46e5; font-weight: 600; margin-top: 0.25rem; }
    .quantity-controls { display: flex; align-items: center; background: #f3f4f6; border-radius: 0.5rem; overflow: hidden; }
    .quantity-controls button { width: 32px; height: 32px; background: none; border: none; color: #374151; cursor: pointer; }
    .quantity-controls button:hover { background: #e5e7eb; }
    .quantity-controls span { width: 40px; text-align: center; font-weight: 600; }
    .item-total { min-width: 80px; text-align: right; }
    .item-total p { font-weight: bold; color: #1f2937; }
    .remove-btn { background: none; padding: 0.5rem; color: #ef4444; border-radius: 0.5rem; transition: background 0.2s; }
    .remove-btn:hover { background: #fef2f2; }
    .clear-cart { text-align: right; }
    .clear-cart button { background: none; color: #ef4444; font-size: 0.875rem; font-weight: 500; }
    .order-summary { background: white; padding: 1.5rem; border-radius: 1rem; border: 1px solid #e5e7eb; height: fit-content; position: sticky; top: 80px; }
    .order-summary h3 { font-size: 1.125rem; font-weight: bold; color: #1f2937; margin-bottom: 1rem; }
    .summary-row { display: flex; justify-content: space-between; color: #4b5563; margin-bottom: 0.75rem; }
    .summary-row .free { color: #059669; font-weight: 500; }
    .summary-divider { height: 1px; background: #e5e7eb; margin: 1rem 0; }
    .summary-total { display: flex; justify-content: space-between; font-size: 1.25rem; font-weight: bold; color: #1f2937; margin-bottom: 1.5rem; }
    .checkout-btn { display: block; background: #4f46e5; color: white; padding: 0.875rem; border-radius: 0.75rem; font-weight: 600; text-align: center; margin-bottom: 0.75rem; transition: background 0.2s; }
    .checkout-btn:hover { background: #4338ca; }
    .continue-btn { display: block; background: #f3f4f6; color: #374151; padding: 0.875rem; border-radius: 0.75rem; font-weight: 600; text-align: center; transition: background 0.2s; }
    .continue-btn:hover { background: #e5e7eb; }
    @media (max-width: 768px) {
      .cart-grid { grid-template-columns: 1fr; }
      .cart-item { flex-wrap: wrap; }
      .item-total { width: 100%; text-align: left; margin-top: 0.5rem; }
    }
  `]
})
export class CartComponent {
  cart = inject(CartService);
}
