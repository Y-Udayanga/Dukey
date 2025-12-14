import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <h1>Create Account</h1>
          <p>Join Dukey and start shopping</p>
        </div>

        @if (auth.error()) {
          <div class="error-message">{{ auth.error() }}</div>
        }

        <form (ngSubmit)="handleRegister()">
          <div class="form-group">
            <label>Full Name</label>
            <input type="text" [(ngModel)]="name" name="name" required placeholder="John Doe">
          </div>

          <div class="form-group">
            <label>Email Address</label>
            <input type="email" [(ngModel)]="email" name="email" required placeholder="you@example.com">
          </div>
          
          <div class="form-group">
            <label>Password</label>
            <input type="password" [(ngModel)]="password" name="password" required placeholder="••••••••" minlength="8">
            <span class="hint">Must be at least 8 characters</span>
          </div>

          <div class="form-group">
            <label>Confirm Password</label>
            <input type="password" [(ngModel)]="confirmPassword" name="confirmPassword" required placeholder="••••••••">
          </div>

          @if (passwordError) {
            <div class="error-message">{{ passwordError }}</div>
          }

          <div class="form-options">
            <label class="checkbox-label">
              <input type="checkbox" [(ngModel)]="agreeTerms" name="terms" required>
              <span>I agree to the <a href="#">Terms of Service</a></span>
            </label>
          </div>

          <button type="submit" [disabled]="auth.loading() || !agreeTerms" class="submit-btn">
            {{ auth.loading() ? 'Creating Account...' : 'Create Account' }}
          </button>
        </form>

        <div class="auth-footer">
          <p>Already have an account? <a routerLink="/login">Sign in</a></p>
        </div>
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
    .form-group { margin-bottom: 1rem; }
    .form-group label { display: block; font-weight: 500; font-size: 0.875rem; color: #374151; margin-bottom: 0.5rem; }
    .form-group input { width: 100%; padding: 0.75rem 1rem; border: 1px solid #e5e7eb; border-radius: 0.5rem; font-size: 1rem; transition: all 0.2s; }
    .form-group input:focus { outline: none; border-color: #4f46e5; box-shadow: 0 0 0 3px rgba(79,70,229,0.1); }
    .hint { display: block; font-size: 0.75rem; color: #9ca3af; margin-top: 0.25rem; }
    .form-options { margin-bottom: 1.5rem; }
    .checkbox-label { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; color: #4b5563; font-size: 0.875rem; }
    .checkbox-label input { width: auto; }
    .checkbox-label a { color: #4f46e5; }
    .submit-btn { width: 100%; padding: 0.875rem; background: #4f46e5; color: white; border: none; border-radius: 0.5rem; font-weight: 600; font-size: 1rem; cursor: pointer; transition: background 0.2s; }
    .submit-btn:hover:not(:disabled) { background: #4338ca; }
    .submit-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .auth-footer { margin-top: 1.5rem; text-align: center; color: #6b7280; }
    .auth-footer a { color: #4f46e5; font-weight: 600; }
  `]
})
export class RegisterComponent {
  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  agreeTerms = false;
  passwordError = '';
  
  auth = inject(AuthService);
  router = inject(Router);

  async handleRegister() {
    this.passwordError = '';
    if (this.password !== this.confirmPassword) {
      this.passwordError = 'Passwords do not match';
      return;
    }
    if (this.password.length < 8) {
      this.passwordError = 'Password must be at least 8 characters';
      return;
    }
    const success = await this.auth.register(this.email, this.password, this.name);
    if (success) {
      this.router.navigate(['/']);
    }
  }
}
