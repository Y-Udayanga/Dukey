// User Types
export type UserRole = 'admin' | 'customer';

export interface User {
  $id?: string;
  userId: string;
  email: string;
  name: string;
  phone?: string;
  role: UserRole;
  avatar?: string;
  createdAt?: string;
}

export interface AuthUser {
  $id: string;
  email: string;
  name: string;
}

// Product Types
export interface Product {
  $id?: string;
  name: string;
  price: number;
  description: string;
  category: string;
  images: string[];
  stock: number;
  featured: boolean;
  createdAt?: string;
}

// Category Types
export interface Category {
  $id?: string;
  name: string;
  description?: string;
  image?: string;
}

// Cart Types
export interface CartItem {
  product: Product;
  quantity: number;
}

// Address Types
export interface Address {
  $id?: string;
  userId?: string;
  fullName?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  street?: string;
  address?: string;
  city: string;
  state?: string;
  zipCode?: string;
  postalCode?: string;
  country: string;
  isDefault?: boolean;
}

// Order Types
export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  productId: string;
  productName: string;
  name?: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface Order {
  $id?: string;
  $createdAt?: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  shippingAddress: Address;
  paymentMethod: string;
  paymentStatus?: 'pending' | 'paid' | 'failed';
  notes?: string;
  createdAt?: string;
}

// Review Types
export interface Review {
  $id?: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt?: string;
}

// Wishlist Types
export interface WishlistItem {
  $id?: string;
  userId: string;
  productId: string;
  createdAt?: string;
}

// API Response Types
export interface PaginatedResponse<T> {
  documents: T[];
  total: number;
}
