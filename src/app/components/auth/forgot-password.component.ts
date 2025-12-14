import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        @if (!emailSent()) {
          <div class="auth-header">
            <h1>Reset Password</h1>
            <p>Enter your email to receive a reset link</p>
          </div>

          @if (auth.error()) {
            <div class="error-message">{{ auth.error() }}</div>
          }

          <form (ngSubmit)="handleSubmit()">
            <div class="form-group">
              <label>Email Address</label>
              <input type="email" [(ngModel)]="email" name="email" required placeholder="you@example.com">
            </div>

            <button type="submit" [disabled]="auth.loading()" class="submit-btn">
              {{ auth.loading() ? 'Sending...' : 'Send Reset Link' }}
            </button>
          </form>

          <div class="auth-footer">
            <p><a routerLink="/login">← Back to Login</a></p>
          </div>
        } @else {
          <div class="success-state">
            <div class="success-icon">✓</div>
            <h2>Check your email</h2>
            <p>We've sent a password reset link to <strong>{{ email }}</strong></p>
            <a routerLink="/login" class="back-btn">Back to Login</a>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .auth-container { min-height: 80vh; display: flex; align-items: center; justify-content: center; padding: 1.5rem; background: #f9fafb; }
    .auth-card { background: white; padding: 2.5rem; border-radius: 1rem; box-shadow: 0 10px 25px rgba(0,0,0,0.1); width: 100%; max-width: 420px; border: 1px solid #e5e7eb; }
    .auth-header { text-align: center; margin-bottom: 2rem; }
    .auth-header h1 { font-size: 1.75rem; font-weight: bold; color: #4f46e5; margin-bottom: 0.5rem; }
    .auth-header p { color: #6b7280; }
    .error-message { background: #fef2f2; color: #dc2626; padding: 0.75rem 1rem; border-radius: 0.5rem; font-size: 0.875rem; margin-bottom: 1rem; }
    .form-group { margin-bottom: 1.5rem; }
    .form-group label { display: block; font-weight: 500; font-size: 0.875rem; color: #374151; margin-bottom: 0.5rem; }
    .form-group input { width: 100%; padding: 0.75rem 1rem; border: 1px solid #e5e7eb; border-radius: 0.5rem; font-size: 1rem; transition: all 0.2s; }
    .form-group input:focus { outline: none; border-color: #4f46e5; box-shadow: 0 0 0 3px rgba(79,70,229,0.1); }
    .submit-btn { width: 100%; padding: 0.875rem; background: #4f46e5; color: white; border: none; border-radius: 0.5rem; font-weight: 600; font-size: 1rem; cursor: pointer; transition: background 0.2s; }
    .submit-btn:hover:not(:disabled) { background: #4338ca; }
    .submit-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .auth-footer { margin-top: 1.5rem; text-align: center; }
    .auth-footer a { color: #4f46e5; font-weight: 500; }
    .success-state { text-align: center; }
    .success-icon { width: 64px; height: 64px; background: #d1fae5; color: #059669; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2rem; margin: 0 auto 1.5rem; }
    .success-state h2 { font-size: 1.5rem; font-weight: bold; color: #1f2937; margin-bottom: 0.5rem; }
    .success-state p { color: #6b7280; margin-bottom: 1.5rem; }
    .back-btn { display: inline-block; background: #4f46e5; color: white; padding: 0.75rem 1.5rem; border-radius: 0.5rem; font-weight: 600; }
  `]
})
export class ForgotPasswordComponent {
  email = '';
  emailSent = signal(false);
  auth = inject(AuthService);

  async handleSubmit() {
    if (!this.email) return;
    const success = await this.auth.requestPasswordReset(this.email);
    if (success) {
      this.emailSent.set(true);
    }
  }
}
