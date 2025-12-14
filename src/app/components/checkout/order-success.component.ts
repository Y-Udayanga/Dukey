import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-order-success',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="success-container">
      <div class="success-card">
        <div class="success-icon">✓</div>
        <h1>Order Placed Successfully!</h1>
        <p class="order-id">Order ID: <strong>#{{ orderId() }}</strong></p>
        <p class="message">Thank you for your purchase. We've sent a confirmation email with your order details.</p>
        
        <div class="next-steps">
          <h3>What's Next?</h3>
          <div class="step">
            <span class="step-icon">📧</span>
            <div>
              <h4>Check your email</h4>
              <p>You'll receive an order confirmation shortly</p>
            </div>
          </div>
          <div class="step">
            <span class="step-icon">📦</span>
            <div>
              <h4>Preparing your order</h4>
              <p>We're getting your items ready for shipment</p>
            </div>
          </div>
          <div class="step">
            <span class="step-icon">🚚</span>
            <div>
              <h4>Shipping updates</h4>
              <p>Track your package with the link in your email</p>
            </div>
          </div>
        </div>

        <div class="actions">
          <a routerLink="/orders" class="view-orders-btn">View My Orders</a>
          <a routerLink="/shop" class="continue-btn">Continue Shopping</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .success-container { min-height: 80vh; display: flex; align-items: center; justify-content: center; padding: 1.5rem; background: #f9fafb; }
    .success-card { background: white; padding: 3rem; border-radius: 1.5rem; box-shadow: 0 10px 25px rgba(0,0,0,0.1); max-width: 550px; width: 100%; text-align: center; }
    .success-icon { width: 80px; height: 80px; background: linear-gradient(135deg, #10b981, #059669); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2.5rem; margin: 0 auto 1.5rem; }
    h1 { font-size: 1.75rem; font-weight: bold; color: #1f2937; margin-bottom: 0.5rem; }
    .order-id { color: #6b7280; margin-bottom: 0.5rem; }
    .message { color: #6b7280; margin-bottom: 2rem; }
    .next-steps { background: #f9fafb; border-radius: 1rem; padding: 1.5rem; margin-bottom: 2rem; text-align: left; }
    .next-steps h3 { font-weight: 600; color: #1f2937; margin-bottom: 1rem; text-align: center; }
    .step { display: flex; align-items: flex-start; gap: 1rem; margin-bottom: 1rem; }
    .step:last-child { margin-bottom: 0; }
    .step-icon { font-size: 1.5rem; }
    .step h4 { font-weight: 600; color: #1f2937; margin-bottom: 0.25rem; }
    .step p { color: #6b7280; font-size: 0.875rem; }
    .actions { display: flex; flex-direction: column; gap: 0.75rem; }
    .view-orders-btn { display: block; background: #4f46e5; color: white; padding: 1rem; border-radius: 0.75rem; font-weight: 600; transition: background 0.2s; }
    .view-orders-btn:hover { background: #4338ca; }
    .continue-btn { display: block; background: #f3f4f6; color: #374151; padding: 1rem; border-radius: 0.75rem; font-weight: 600; transition: background 0.2s; }
    .continue-btn:hover { background: #e5e7eb; }
  `]
})
export class OrderSuccessComponent implements OnInit {
  private route = inject(ActivatedRoute);
  orderId = signal('');

  ngOnInit() {
    const id = this.route.snapshot.queryParamMap.get('orderId');
    this.orderId.set(id || 'ORD-' + Date.now());
  }
}
