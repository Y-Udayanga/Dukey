import { Component, inject, signal } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StoreService } from '../../services/store.service';
import { Product } from '../../models';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe],
  template: `
    <div class="admin-products">
      <div class="page-header">
        <h1>Products</h1>
        <button (click)="openModal()" class="add-btn">+ Add Product</button>
      </div>

      <div class="products-table">
        <div class="table-header">
          <span>Product</span>
          <span>Category</span>
          <span>Price</span>
          <span>Stock</span>
          <span>Actions</span>
        </div>
        @for (product of store.products(); track product.$id) {
          <div class="table-row">
            <div class="product-cell">
              <img [src]="product.images[0] || 'https://placehold.co/50'" [alt]="product.name">
              <div>
                <h4>{{ product.name }}</h4>
                <p>{{ product.description | slice:0:50 }}...</p>
              </div>
            </div>
            <span>{{ product.category }}</span>
            <span class="price">{{ product.price | currency }}</span>
            <span [class.low-stock]="product.stock < 10">{{ product.stock }}</span>
            <div class="actions">
              <button (click)="editProduct(product)" class="edit-btn">Edit</button>
              <button (click)="deleteProduct(product.$id!)" class="delete-btn">Delete</button>
            </div>
          </div>
        } @empty {
          <div class="empty">No products found. Add your first product!</div>
        }
      </div>

      @if (showModal()) {
        <div class="modal-overlay" (click)="closeModal()">
          <div class="modal" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h2>{{ editingProduct() ? 'Edit Product' : 'Add Product' }}</h2>
              <button (click)="closeModal()" class="close-btn">×</button>
            </div>
            <form (ngSubmit)="saveProduct()">
              <div class="form-group">
                <label>Product Name</label>
                <input type="text" [(ngModel)]="form.name" name="name" required>
              </div>
              <div class="form-group">
                <label>Description</label>
                <textarea [(ngModel)]="form.description" name="description" rows="3" required></textarea>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label>Price</label>
                  <input type="number" [(ngModel)]="form.price" name="price" step="0.01" required>
                </div>
                <div class="form-group">
                  <label>Stock</label>
                  <input type="number" [(ngModel)]="form.stock" name="stock" required>
                </div>
              </div>
              <div class="form-group">
                <label>Category</label>
                <select [(ngModel)]="form.category" name="category" required>
                  <option value="">Select Category</option>
                  @for (cat of store.categories(); track cat.$id) {
                    <option [value]="cat.name">{{ cat.name }}</option>
                  }
                </select>
              </div>
              <div class="form-group">
                <label>Image URL</label>
                <input type="text" [(ngModel)]="form.imageUrl" name="imageUrl">
              </div>
              <div class="form-group checkbox">
                <label>
                  <input type="checkbox" [(ngModel)]="form.featured" name="featured">
                  <span>Featured Product</span>
                </label>
              </div>
              <div class="modal-actions">
                <button type="button" (click)="closeModal()" class="cancel-btn">Cancel</button>
                <button type="submit" class="save-btn">{{ editingProduct() ? 'Update' : 'Create' }}</button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .admin-products { padding: 2rem; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    .page-header h1 { font-size: 1.875rem; font-weight: bold; color: #1f2937; }
    .add-btn { background: #4f46e5; color: white; padding: 0.75rem 1.5rem; border-radius: 0.5rem; font-weight: 600; transition: background 0.2s; }
    .add-btn:hover { background: #4338ca; }
    .products-table { background: white; border-radius: 1rem; border: 1px solid #e5e7eb; overflow: hidden; }
    .table-header { display: grid; grid-template-columns: 2fr 1fr 1fr 0.5fr 1fr; gap: 1rem; padding: 1rem 1.5rem; background: #f9fafb; font-weight: 600; color: #374151; font-size: 0.875rem; }
    .table-row { display: grid; grid-template-columns: 2fr 1fr 1fr 0.5fr 1fr; gap: 1rem; padding: 1rem 1.5rem; align-items: center; border-bottom: 1px solid #f3f4f6; }
    .table-row:last-child { border-bottom: none; }
    .product-cell { display: flex; align-items: center; gap: 1rem; }
    .product-cell img { width: 50px; height: 50px; border-radius: 0.5rem; object-fit: cover; }
    .product-cell h4 { font-weight: 600; color: #1f2937; }
    .product-cell p { color: #6b7280; font-size: 0.75rem; }
    .price { font-weight: 600; color: #4f46e5; }
    .low-stock { color: #dc2626; font-weight: 600; }
    .actions { display: flex; gap: 0.5rem; }
    .edit-btn { background: #e0e7ff; color: #4338ca; padding: 0.5rem 0.75rem; border-radius: 0.25rem; font-size: 0.875rem; font-weight: 500; }
    .delete-btn { background: #fef2f2; color: #dc2626; padding: 0.5rem 0.75rem; border-radius: 0.25rem; font-size: 0.875rem; font-weight: 500; }
    .empty { padding: 3rem; text-align: center; color: #6b7280; }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { background: white; border-radius: 1rem; width: 100%; max-width: 500px; max-height: 90vh; overflow-y: auto; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.5rem; border-bottom: 1px solid #e5e7eb; }
    .modal-header h2 { font-size: 1.25rem; font-weight: bold; color: #1f2937; }
    .close-btn { background: none; font-size: 1.5rem; color: #6b7280; width: 32px; height: 32px; border-radius: 0.25rem; }
    .close-btn:hover { background: #f3f4f6; }
    form { padding: 1.5rem; }
    .form-group { margin-bottom: 1rem; }
    .form-group label { display: block; font-weight: 500; font-size: 0.875rem; color: #374151; margin-bottom: 0.5rem; }
    .form-group input, .form-group select, .form-group textarea { width: 100%; padding: 0.75rem; border: 1px solid #e5e7eb; border-radius: 0.5rem; font-size: 1rem; }
    .form-group input:focus, .form-group select:focus, .form-group textarea:focus { outline: none; border-color: #4f46e5; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .checkbox label { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; }
    .checkbox input { width: auto; }
    .modal-actions { display: flex; gap: 0.75rem; justify-content: flex-end; margin-top: 1.5rem; }
    .cancel-btn { background: #f3f4f6; color: #374151; padding: 0.75rem 1.5rem; border-radius: 0.5rem; font-weight: 600; }
    .save-btn { background: #4f46e5; color: white; padding: 0.75rem 1.5rem; border-radius: 0.5rem; font-weight: 600; }
  `]
})
export class AdminProductsComponent {
  store = inject(StoreService);
  showModal = signal(false);
  editingProduct = signal<Product | null>(null);

  form = {
    name: '',
    description: '',
    price: 0,
    stock: 0,
    category: '',
    imageUrl: '',
    featured: false
  };

  openModal() {
    this.editingProduct.set(null);
    this.form = { name: '', description: '', price: 0, stock: 0, category: '', imageUrl: '', featured: false };
    this.showModal.set(true);
  }

  editProduct(product: Product) {
    this.editingProduct.set(product);
    this.form = {
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      category: product.category,
      imageUrl: product.images[0] || '',
      featured: product.featured
    };
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
  }

  async saveProduct() {
    const productData = {
      name: this.form.name,
      description: this.form.description,
      price: this.form.price,
      stock: this.form.stock,
      category: this.form.category,
      images: this.form.imageUrl ? [this.form.imageUrl] : [],
      featured: this.form.featured
    };

    if (this.editingProduct()) {
      await this.store.updateProduct(this.editingProduct()!.$id!, productData);
    } else {
      await this.store.addProduct(productData);
    }
    this.closeModal();
  }

  async deleteProduct(id: string) {
    if (confirm('Are you sure you want to delete this product?')) {
      await this.store.deleteProduct(id);
    }
  }
}
