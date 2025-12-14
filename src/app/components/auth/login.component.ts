import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <h1>Welcome to Dukey</h1>
          <p>Sign in to your account</p>
        </div>

        @if (auth.error()) {
          <div class="error-message">{{ auth.error() }}</div>
        }

        <form (ngSubmit)="handleLogin()">
          <div class="form-group">
            <label>Email Address</label>
            <input type="email" [(ngModel)]="email" name="email" required placeholder="you@example.com">
          </div>
          
          <div class="form-group">
            <label>Password</label>
            <input type="password" [(ngModel)]="password" name="password" required placeholder="••••••••">
          </div>

          <div class="form-options">
            <label class="checkbox-label">
              <input type="checkbox" [(ngModel)]="rememberMe" name="remember">
              <span>Remember me</span>
            </label>
            <a routerLink="/forgot-password">Forgot password?</a>
          </div>

          <button type="submit" [disabled]="auth.loading()" class="submit-btn">
            {{ auth.loading() ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>

        <div class="auth-footer">
          <p>Don't have an account? <a routerLink="/register">Sign up</a></p>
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
    .form-options { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; font-size: 0.875rem; }
    .checkbox-label { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; color: #4b5563; }
    .checkbox-label input { width: auto; }
    .form-options a { color: #4f46e5; }
    .form-options a:hover { text-decoration: underline; }
    .submit-btn { width: 100%; padding: 0.875rem; background: #4f46e5; color: white; border: none; border-radius: 0.5rem; font-weight: 600; font-size: 1rem; cursor: pointer; transition: background 0.2s; }
    .submit-btn:hover:not(:disabled) { background: #4338ca; }
    .submit-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .auth-footer { margin-top: 1.5rem; text-align: center; color: #6b7280; }
    .auth-footer a { color: #4f46e5; font-weight: 600; }
    .auth-footer a:hover { text-decoration: underline; }
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  rememberMe = false;
  
  auth = inject(AuthService);
  router = inject(Router);

  async handleLogin() {
    if (!this.email || !this.password) return;
    const success = await this.auth.login(this.email, this.password);
    if (success) {
      this.router.navigate([this.auth.isAdmin() ? '/admin' : '/']);
    }
  }
}
