import { Component, inject, signal } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { StoreService } from '../../services/store.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, CurrencyPipe],
  template: `
    <div class="checkout-container">
      <h1>Checkout</h1>
      
      @if (cart.items().length === 0) {
        <div class="empty-cart">
          <p>Your cart is empty</p>
          <a routerLink="/shop" class="shop-btn">Continue Shopping</a>
        </div>
      } @else {
        <div class="checkout-grid">
          <div class="checkout-form">
            <section class="form-section">
              <h2>Shipping Information</h2>
              <div class="form-row">
                <div class="form-group">
                  <label>First Name</label>
                  <input type="text" [(ngModel)]="shipping.firstName" required>
                </div>
                <div class="form-group">
                  <label>Last Name</label>
                  <input type="text" [(ngModel)]="shipping.lastName" required>
                </div>
              </div>
              <div class="form-group">
                <label>Email</label>
                <input type="email" [(ngModel)]="shipping.email" required>
              </div>
              <div class="form-group">
                <label>Phone</label>
                <input type="tel" [(ngModel)]="shipping.phone" required>
              </div>
              <div class="form-group">
                <label>Address</label>
                <input type="text" [(ngModel)]="shipping.address" required>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label>City</label>
                  <input type="text" [(ngModel)]="shipping.city" required>
                </div>
                <div class="form-group">
                  <label>Postal Code</label>
                  <input type="text" [(ngModel)]="shipping.postalCode" required>
                </div>
              </div>
              <div class="form-group">
                <label>Country</label>
                <select [(ngModel)]="shipping.country" required>
                  <option value="">Select Country</option>
                  <option value="US">United States</option>
                  <option value="CA">Canada</option>
                  <option value="UK">United Kingdom</option>
                  <option value="AU">Australia</option>
                </select>
              </div>
            </section>

            <section class="form-section">
              <h2>Payment Method</h2>
              <div class="payment-options">
                <label class="payment-option" [class.selected]="paymentMethod === 'card'">
                  <input type="radio" name="payment" value="card" [(ngModel)]="paymentMethod">
                  <span>💳 Credit/Debit Card</span>
                </label>
                <label class="payment-option" [class.selected]="paymentMethod === 'paypal'">
                  <input type="radio" name="payment" value="paypal" [(ngModel)]="paymentMethod">
                  <span>🅿️ PayPal</span>
                </label>
                <label class="payment-option" [class.selected]="paymentMethod === 'cod'">
                  <input type="radio" name="payment" value="cod" [(ngModel)]="paymentMethod">
                  <span>💵 Cash on Delivery</span>
                </label>
              </div>

              @if (paymentMethod === 'card') {
                <div class="card-form">
                  <div class="form-group">
                    <label>Card Number</label>
                    <input type="text" placeholder="1234 5678 9012 3456" maxlength="19">
                  </div>
                  <div class="form-row">
                    <div class="form-group">
                      <label>Expiry Date</label>
                      <input type="text" placeholder="MM/YY" maxlength="5">
                    </div>
                    <div class="form-group">
                      <label>CVV</label>
                      <input type="text" placeholder="123" maxlength="4">
                    </div>
                  </div>
                </div>
              }
            </section>
          </div>

          <div class="order-summary">
            <h2>Order Summary</h2>
            <div class="order-items">
              @for (item of cart.items(); track item.product.$id) {
                <div class="order-item">
                  <img [src]="item.product.images[0] || 'https://placehold.co/60'" [alt]="item.product.name">
                  <div class="item-info">
                    <h4>{{ item.product.name }}</h4>
                    <p>Qty: {{ item.quantity }}</p>
                  </div>
                  <span class="item-price">{{ item.product.price * item.quantity | currency }}</span>
                </div>
              }
            </div>
            
            <div class="summary-totals">
              <div class="summary-row">
                <span>Subtotal</span>
                <span>{{ cart.total() | currency }}</span>
              </div>
              <div class="summary-row">
                <span>Shipping</span>
                <span class="free">Free</span>
              </div>
              <div class="summary-row">
                <span>Tax (10%)</span>
                <span>{{ cart.total() * 0.1 | currency }}</span>
              </div>
              <div class="summary-divider"></div>
              <div class="summary-total">
                <span>Total</span>
                <span>{{ cart.total() * 1.1 | currency }}</span>
              </div>
            </div>

            <button (click)="placeOrder()" [disabled]="processing()" class="place-order-btn">
              {{ processing() ? 'Processing...' : 'Place Order' }}
            </button>
            
            <p class="secure-note">🔒 Your payment information is secure</p>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .checkout-container { max-width: 1200px; margin: 0 auto; padding: 1.5rem; }
    h1 { font-size: 1.875rem; font-weight: bold; color: #1f2937; margin-bottom: 2rem; }
    .empty-cart { text-align: center; padding: 4rem; background: white; border-radius: 1rem; }
    .empty-cart p { color: #6b7280; margin-bottom: 1rem; }
    .shop-btn { display: inline-block; background: #4f46e5; color: white; padding: 0.75rem 1.5rem; border-radius: 0.5rem; font-weight: 600; }
    .checkout-grid { display: grid; grid-template-columns: 1fr 400px; gap: 2rem; }
    .checkout-form { display: flex; flex-direction: column; gap: 1.5rem; }
    .form-section { background: white; padding: 1.5rem; border-radius: 1rem; border: 1px solid #e5e7eb; }
    .form-section h2 { font-size: 1.25rem; font-weight: bold; color: #1f2937; margin-bottom: 1.5rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .form-group { margin-bottom: 1rem; }
    .form-group label { display: block; font-weight: 500; font-size: 0.875rem; color: #374151; margin-bottom: 0.5rem; }
    .form-group input, .form-group select { width: 100%; padding: 0.75rem; border: 1px solid #e5e7eb; border-radius: 0.5rem; font-size: 1rem; }
    .form-group input:focus, .form-group select:focus { outline: none; border-color: #4f46e5; }
    .payment-options { display: flex; flex-direction: column; gap: 0.75rem; margin-bottom: 1rem; }
    .payment-option { display: flex; align-items: center; gap: 0.75rem; padding: 1rem; border: 2px solid #e5e7eb; border-radius: 0.5rem; cursor: pointer; transition: all 0.2s; }
    .payment-option.selected { border-color: #4f46e5; background: #f5f3ff; }
    .payment-option input { display: none; }
    .card-form { margin-top: 1rem; padding-top: 1rem; border-top: 1px solid #e5e7eb; }
    .order-summary { background: white; padding: 1.5rem; border-radius: 1rem; border: 1px solid #e5e7eb; height: fit-content; position: sticky; top: 80px; }
    .order-summary h2 { font-size: 1.25rem; font-weight: bold; color: #1f2937; margin-bottom: 1rem; }
    .order-items { max-height: 300px; overflow-y: auto; margin-bottom: 1rem; }
    .order-item { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 0; border-bottom: 1px solid #f3f4f6; }
    .order-item img { width: 50px; height: 50px; border-radius: 0.5rem; object-fit: cover; }
    .item-info { flex: 1; }
    .item-info h4 { font-weight: 500; color: #1f2937; font-size: 0.875rem; }
    .item-info p { color: #6b7280; font-size: 0.75rem; }
    .item-price { font-weight: 600; color: #1f2937; }
    .summary-totals { padding-top: 1rem; }
    .summary-row { display: flex; justify-content: space-between; color: #4b5563; margin-bottom: 0.5rem; }
    .summary-row .free { color: #059669; font-weight: 500; }
    .summary-divider { height: 1px; background: #e5e7eb; margin: 1rem 0; }
    .summary-total { display: flex; justify-content: space-between; font-size: 1.25rem; font-weight: bold; color: #1f2937; margin-bottom: 1.5rem; }
    .place-order-btn { width: 100%; padding: 1rem; background: #4f46e5; color: white; border: none; border-radius: 0.75rem; font-weight: 600; font-size: 1rem; cursor: pointer; transition: background 0.2s; }
    .place-order-btn:hover:not(:disabled) { background: #4338ca; }
    .place-order-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .secure-note { text-align: center; color: #6b7280; font-size: 0.875rem; margin-top: 1rem; }
    @media (max-width: 768px) {
      .checkout-grid { grid-template-columns: 1fr; }
      .form-row { grid-template-columns: 1fr; }
    }
  `]
})
export class CheckoutComponent {
  cart = inject(CartService);
  store = inject(StoreService);
  auth = inject(AuthService);
  router = inject(Router);

  processing = signal(false);
  paymentMethod = 'card';

  shipping = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    country: ''
  };

  async placeOrder() {
    this.processing.set(true);
    try {
      const order = await this.store.createOrder({
        userId: this.auth.currentUser()?.$id || 'guest',
        items: this.cart.items().map(item => ({
          productId: item.product.$id!,
          productName: item.product.name,
          name: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
          image: item.product.images[0] || ''
        })),
        total: this.cart.total() * 1.1,
        status: 'pending',
        shippingAddress: {
          firstName: this.shipping.firstName,
          lastName: this.shipping.lastName,
          email: this.shipping.email,
          phone: this.shipping.phone,
          address: this.shipping.address,
          street: this.shipping.address,
          city: this.shipping.city,
          postalCode: this.shipping.postalCode,
          zipCode: this.shipping.postalCode,
          country: this.shipping.country,
          fullName: `${this.shipping.firstName} ${this.shipping.lastName}`
        },
        paymentMethod: this.paymentMethod
      });
      this.cart.clearCart();
      this.router.navigate(['/order-success'], { queryParams: { orderId: order?.$id || 'demo' } });
    } catch (error) {
      console.error('Order failed:', error);
    } finally {
      this.processing.set(false);
    }
  }
}
