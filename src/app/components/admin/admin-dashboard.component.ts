import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet, RouterLinkActive],
  template: `
    <div class="admin-layout">
      <aside class="sidebar">
        <div class="sidebar-header">
          <h2>Admin Panel</h2>
        </div>
        <nav class="sidebar-nav">
          <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
            <span>📊</span> Dashboard
          </a>
          <a routerLink="/admin/products" routerLinkActive="active">
            <span>📦</span> Products
          </a>
          <a routerLink="/admin/orders" routerLinkActive="active">
            <span>🛒</span> Orders
          </a>
        </nav>
        <div class="sidebar-footer">
          <a routerLink="/">
            <span>🏠</span> Back to Store
          </a>
          <button (click)="auth.logout()">
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>
      <main class="admin-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .admin-layout { display: flex; min-height: 100vh; }
    .sidebar { width: 250px; background: #1f2937; color: white; display: flex; flex-direction: column; }
    .sidebar-header { padding: 1.5rem; border-bottom: 1px solid #374151; }
    .sidebar-header h2 { font-size: 1.25rem; font-weight: bold; }
    .sidebar-nav { flex: 1; padding: 1rem 0; }
    .sidebar-nav a { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1.5rem; color: #9ca3af; transition: all 0.2s; }
    .sidebar-nav a:hover { background: #374151; color: white; }
    .sidebar-nav a.active { background: #4f46e5; color: white; }
    .sidebar-nav a span { font-size: 1.25rem; }
    .sidebar-footer { padding: 1rem; border-top: 1px solid #374151; }
    .sidebar-footer a, .sidebar-footer button { display: flex; align-items: center; gap: 0.75rem; width: 100%; padding: 0.75rem; color: #9ca3af; background: none; border: none; text-align: left; cursor: pointer; border-radius: 0.5rem; transition: all 0.2s; }
    .sidebar-footer a:hover, .sidebar-footer button:hover { background: #374151; color: white; }
    .admin-content { flex: 1; background: #f9fafb; overflow-y: auto; }
  `]
})
export class AdminDashboardComponent {
  auth = inject(AuthService);
}
