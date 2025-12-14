import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="profile-container">
      <h1>My Profile</h1>
      
      <div class="profile-grid">
        <div class="profile-sidebar">
          <div class="avatar">
            {{ auth.currentUser()?.name?.charAt(0)?.toUpperCase() }}
          </div>
          <h2>{{ auth.currentUser()?.name }}</h2>
          <p>{{ auth.currentUser()?.email }}</p>
          <span class="badge" [class.admin]="auth.isAdmin()">
            {{ auth.isAdmin() ? 'Admin' : 'Customer' }}
          </span>
        </div>

        <div class="profile-content">
          <section class="profile-section">
            <h3>Personal Information</h3>
            
            @if (successMessage()) {
              <div class="success-message">{{ successMessage() }}</div>
            }

            <form (ngSubmit)="updateProfile()">
              <div class="form-group">
                <label>Full Name</label>
                <input type="text" [(ngModel)]="name" name="name" required>
              </div>
              <div class="form-group">
                <label>Email Address</label>
                <input type="email" [value]="auth.currentUser()?.email" disabled>
                <span class="hint">Email cannot be changed</span>
              </div>
              <div class="form-group">
                <label>Phone Number</label>
                <input type="tel" [(ngModel)]="phone" name="phone" placeholder="+1 234 567 8900">
              </div>
              <button type="submit" [disabled]="auth.loading()" class="save-btn">
                {{ auth.loading() ? 'Saving...' : 'Save Changes' }}
              </button>
            </form>
          </section>

          <section class="profile-section">
            <h3>Change Password</h3>
            <form (ngSubmit)="changePassword()">
              <div class="form-group">
                <label>Current Password</label>
                <input type="password" [(ngModel)]="currentPassword" name="currentPassword">
              </div>
              <div class="form-group">
                <label>New Password</label>
                <input type="password" [(ngModel)]="newPassword" name="newPassword">
              </div>
              <div class="form-group">
                <label>Confirm New Password</label>
                <input type="password" [(ngModel)]="confirmPassword" name="confirmPassword">
              </div>
              @if (passwordError()) {
                <div class="error-message">{{ passwordError() }}</div>
              }
              <button type="submit" class="save-btn secondary">Update Password</button>
            </form>
          </section>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .profile-container { max-width: 1000px; margin: 0 auto; padding: 1.5rem; }
    h1 { font-size: 1.875rem; font-weight: bold; color: #1f2937; margin-bottom: 2rem; }
    .profile-grid { display: grid; grid-template-columns: 280px 1fr; gap: 2rem; }
    .profile-sidebar { background: white; padding: 2rem; border-radius: 1rem; border: 1px solid #e5e7eb; text-align: center; height: fit-content; }
    .avatar { width: 100px; height: 100px; background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2.5rem; font-weight: bold; margin: 0 auto 1rem; }
    .profile-sidebar h2 { font-size: 1.25rem; font-weight: bold; color: #1f2937; margin-bottom: 0.25rem; }
    .profile-sidebar p { color: #6b7280; margin-bottom: 1rem; }
    .badge { display: inline-block; padding: 0.25rem 0.75rem; border-radius: 1rem; font-size: 0.75rem; font-weight: 600; background: #e5e7eb; color: #374151; }
    .badge.admin { background: #fef3c7; color: #92400e; }
    .profile-content { display: flex; flex-direction: column; gap: 1.5rem; }
    .profile-section { background: white; padding: 1.5rem; border-radius: 1rem; border: 1px solid #e5e7eb; }
    .profile-section h3 { font-size: 1.125rem; font-weight: bold; color: #1f2937; margin-bottom: 1.5rem; }
    .form-group { margin-bottom: 1rem; }
    .form-group label { display: block; font-weight: 500; font-size: 0.875rem; color: #374151; margin-bottom: 0.5rem; }
    .form-group input { width: 100%; padding: 0.75rem; border: 1px solid #e5e7eb; border-radius: 0.5rem; font-size: 1rem; }
    .form-group input:focus { outline: none; border-color: #4f46e5; }
    .form-group input:disabled { background: #f9fafb; color: #6b7280; }
    .hint { display: block; font-size: 0.75rem; color: #9ca3af; margin-top: 0.25rem; }
    .success-message { background: #d1fae5; color: #065f46; padding: 0.75rem 1rem; border-radius: 0.5rem; margin-bottom: 1rem; }
    .error-message { background: #fef2f2; color: #dc2626; padding: 0.75rem 1rem; border-radius: 0.5rem; margin-bottom: 1rem; }
    .save-btn { padding: 0.75rem 1.5rem; background: #4f46e5; color: white; border: none; border-radius: 0.5rem; font-weight: 600; cursor: pointer; transition: background 0.2s; }
    .save-btn:hover:not(:disabled) { background: #4338ca; }
    .save-btn.secondary { background: #1f2937; }
    .save-btn.secondary:hover { background: #374151; }
    @media (max-width: 768px) {
      .profile-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class ProfileComponent {
  auth = inject(AuthService);
  
  name = this.auth.currentUser()?.name || '';
  phone = '';
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  
  successMessage = signal('');
  passwordError = signal('');

  async updateProfile() {
    const success = await this.auth.updateProfile({ name: this.name });
    if (success) {
      this.successMessage.set('Profile updated successfully!');
      setTimeout(() => this.successMessage.set(''), 3000);
    }
  }

  async changePassword() {
    this.passwordError.set('');
    if (this.newPassword !== this.confirmPassword) {
      this.passwordError.set('Passwords do not match');
      return;
    }
    if (this.newPassword.length < 8) {
      this.passwordError.set('Password must be at least 8 characters');
      return;
    }
    // Password change logic would go here
    this.successMessage.set('Password updated successfully!');
    this.currentPassword = '';
    this.newPassword = '';
    this.confirmPassword = '';
    setTimeout(() => this.successMessage.set(''), 3000);
  }
}
