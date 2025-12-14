import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet, RouterLinkActive],
  template: `
    <header class="header">
      <div class="header-container">
        <a routerLink="/" class="logo">Dukey</a>
        <nav class="nav">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Home</a>
          <a routerLink="/shop" routerLinkActive="active">Shop</a>
          @if (auth.isLoggedIn()) {
            <a routerLink="/orders" routerLinkActive="active">Orders</a>
          }
        </nav>
        <div class="header-actions">
          <a routerLink="/cart" class="cart-icon">
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
            @if (cart.count() > 0) {
              <span class="cart-badge animate-scale-in">{{ cart.count() }}</span>
            }
          </a>
          @if (auth.isLoggedIn()) {
            <div class="user-menu">
              <button class="user-btn">
                <div class="user-avatar">{{ auth.currentUser()?.name?.charAt(0)?.toUpperCase() }}</div>
                <span class="user-name">{{ auth.currentUser()?.name }}</span>
              </button>
              <div class="dropdown">
                <a routerLink="/profile">My Profile</a>
                <a routerLink="/orders">My Orders</a>
                <a routerLink="/wishlist">My Wishlist</a>
                @if (auth.isAdmin()) {
                  <a routerLink="/admin">Admin Dashboard</a>
                }
                <hr>
                <button (click)="auth.logout()" class="logout-btn">Logout</button>
              </div>
            </div>
          } @else {
            <a routerLink="/login" class="login-link">Login</a>
            <a routerLink="/register" class="signup-btn">Sign Up</a>
          }
        </div>
      </div>
    </header>
    <main class="main-content">
      <router-outlet></router-outlet>
    </main>
    <footer class="footer">
      <div class="footer-container">
        <div class="footer-grid">
          <div class="footer-brand">
            <h3>Dukey</h3>
            <p>Your one-stop shop for everything you need.</p>
          </div>
          <div class="footer-links">
            <h4>Quick Links</h4>
            <ul>
              <li><a routerLink="/">Home</a></li>
              <li><a routerLink="/shop">Shop</a></li>
              <li><a routerLink="/cart">Cart</a></li>
              <li><a routerLink="/wishlist">Wishlist</a></li>
            </ul>
          </div>
          <div class="footer-links">
            <h4>Support</h4>
            <ul>
              <li><a href="#">Contact</a></li>
              <li><a href="#">FAQs</a></li>
              <li><a href="#">Shipping</a></li>
            </ul>
          </div>
          <div class="footer-newsletter">
            <h4>Newsletter</h4>
            <p>Subscribe for updates</p>
            <div class="newsletter-form">
              <input type="email" placeholder="Email">
              <button>Subscribe</button>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <p>&copy; 2024 Dukey. All rights reserved.</p>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .header { background: white; box-shadow: 0 1px 3px rgba(0,0,0,0.1); position: sticky; top: 0; z-index: 100; transition: all 0.2s; }
    .header-container { max-width: 1280px; margin: 0 auto; padding: 0 1.5rem; height: 64px; display: flex; align-items: center; justify-content: space-between; }
    .logo { font-size: 1.5rem; font-weight: 800; color: #4f46e5; letter-spacing: -0.025em; }
    .nav { display: flex; gap: 2rem; }
    .nav a { color: #4b5563; font-weight: 500; transition: color 0.2s; position: relative; }
    .nav a:hover, .nav a.active { color: #4f46e5; }
    .nav a.active::after { content: ''; position: absolute; bottom: -4px; left: 0; width: 100%; height: 2px; background: #4f46e5; border-radius: 2px; }
    
    .header-actions { display: flex; align-items: center; gap: 1rem; }
    .cart-icon { position: relative; padding: 0.5rem; color: #4b5563; transition: color 0.2s; }
    .cart-icon:hover { color: #4f46e5; }
    .cart-badge { position: absolute; top: -4px; right: -4px; background: #ef4444; color: white; font-size: 0.7rem; font-weight: bold; width: 18px; height: 18px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 4px rgba(239, 68, 68, 0.3); }
    
    .user-menu { position: relative; }
    .user-btn { display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem; background: none; border-radius: 0.5rem; transition: background 0.2s; }
    .user-btn:hover { background: #f3f4f6; }
    .user-avatar { width: 32px; height: 32px; background: linear-gradient(135deg, #4f46e5, #818cf8); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 0.875rem; }
    .user-name { color: #374151; font-weight: 500; font-size: 0.9rem; }
    
    .dropdown { position: absolute; top: 100%; right: 0; margin-top: 0.5rem; background: white; border-radius: 0.75rem; box-shadow: 0 10px 25px rgba(0,0,0,0.15); border: 1px solid #e5e7eb; padding: 0.5rem 0; min-width: 200px; opacity: 0; visibility: hidden; transform: translateY(-10px); transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1); }
    .user-menu:hover .dropdown { opacity: 1; visibility: visible; transform: translateY(0); }
    .dropdown a, .dropdown button { display: block; width: 100%; padding: 0.6rem 1.25rem; text-align: left; color: #374151; background: none; font-size: 0.9rem; transition: background 0.1s; }
    .dropdown a:hover, .dropdown button:hover { background: #f3f4f6; color: #111827; }
    .dropdown hr { margin: 0.5rem 0; border: none; border-top: 1px solid #e5e7eb; }
    .logout-btn { color: #ef4444 !important; }
    .logout-btn:hover { background: #fef2f2 !important; }
    
    .login-link { color: #4b5563; font-weight: 600; padding: 0.5rem 1rem; border-radius: 0.5rem; transition: background 0.2s; }
    .login-link:hover { background: #f3f4f6; color: #111827; }
    .signup-btn { background: #4f46e5; color: white; padding: 0.5rem 1.25rem; border-radius: 0.5rem; font-weight: 600; transition: background 0.2s; box-shadow: 0 2px 4px rgba(79, 70, 229, 0.2); }
    .signup-btn:hover { background: #4338ca; transform: translateY(-1px); }
    
    .main-content { min-height: calc(100vh - 64px); background: #f9fafb; display: flex; flex-direction: column; }
    
    .footer { background: #111827; color: #9ca3af; padding: 4rem 0 2rem; margin-top: auto; }
    .footer-container { max-width: 1280px; margin: 0 auto; padding: 0 1.5rem; }
    .footer-grid { display: grid; grid-template-columns: 2fr 1fr 1fr 2fr; gap: 3rem; margin-bottom: 3rem; }
    .footer-brand h3 { font-size: 1.75rem; color: white; margin-bottom: 1rem; font-weight: 800; }
    .footer-brand p { font-size: 0.95rem; line-height: 1.6; }
    .footer-links h4, .footer-newsletter h4 { color: white; margin-bottom: 1.25rem; font-weight: 600; text-transform: uppercase; font-size: 0.85rem; letter-spacing: 0.05em; }
    .footer-links ul { display: flex; flex-direction: column; gap: 0.75rem; }
    .footer-links a { transition: color 0.2s; }
    .footer-links a:hover { color: white; }
    .newsletter-form { display: flex; gap: 0.5rem; margin-top: 1rem; }
    .newsletter-form input { flex: 1; padding: 0.75rem; border: 1px solid #374151; border-radius: 0.5rem; background: #1f2937; color: white; transition: border-color 0.2s; }
    .newsletter-form input:focus { outline: none; border-color: #4f46e5; }
    .newsletter-form button { padding: 0.75rem 1.25rem; background: #4f46e5; color: white; border-radius: 0.5rem; font-weight: 600; transition: background 0.2s; }
    .newsletter-form button:hover { background: #4338ca; }
    .footer-bottom { border-top: 1px solid #374151; padding-top: 2rem; text-align: center; font-size: 0.875rem; }
    
    @media (max-width: 1024px) { .footer-grid { grid-template-columns: 1fr 1fr; } }
    @media (max-width: 768px) {
      .nav, .user-name { display: none; }
      .footer-grid { grid-template-columns: 1fr; gap: 2rem; }
    }
  `]
})
export class LayoutComponent {
  auth = inject(AuthService);
  cart = inject(CartService);
}