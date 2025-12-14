import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast" [class]="toast.type">
          <div class="toast-icon">
            @if (toast.type === 'success') { ✅ }
            @else if (toast.type === 'error') { ❌ }
            @else { ℹ️ }
          </div>
          <div class="toast-content">
            <h4>{{ toast.title }}</h4>
            @if (toast.message) {
              <p>{{ toast.message }}</p>
            }
          </div>
          <button (click)="toastService.remove(toast.id)" class="close-btn">×</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .close-btn {
      margin-left: auto;
      background: none;
      font-size: 1.25rem;
      color: #9ca3af;
      padding: 0.25rem;
    }
    .close-btn:hover { color: #4b5563; }
  `]
})
export class ToastComponent {
  toastService = inject(ToastService);
}