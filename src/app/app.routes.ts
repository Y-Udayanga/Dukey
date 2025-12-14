import { Routes } from '@angular/router';
import { authGuard, adminGuard, guestGuard } from './guards/auth.guard';

export const routes: Routes = [
  // Layout with header/footer
  {
    path: '',
    loadComponent: () => import('./components/layout/layout.component').then(m => m.LayoutComponent),
    children: [
      // Public routes
      {
        path: '',
        loadComponent: () => import('./components/home/home.component').then(m => m.HomeComponent)
      },
      {
        path: 'shop',
        loadComponent: () => import('./components/shop/shop.component').then(m => m.ShopComponent)
      },
      {
        path: 'product/:id',
        loadComponent: () => import('./components/shop/product-detail.component').then(m => m.ProductDetailComponent)
      },
      {
        path: 'cart',
        loadComponent: () => import('./components/cart/cart.component').then(m => m.CartComponent)
      },
      
      // Auth routes (redirect if logged in)
      {
        path: 'login',
        loadComponent: () => import('./components/auth/login.component').then(m => m.LoginComponent),
        canActivate: [guestGuard]
      },
      {
        path: 'register',
        loadComponent: () => import('./components/auth/register.component').then(m => m.RegisterComponent),
        canActivate: [guestGuard]
      },
      {
        path: 'forgot-password',
        loadComponent: () => import('./components/auth/forgot-password.component').then(m => m.ForgotPasswordComponent),
        canActivate: [guestGuard]
      },
      
      // Protected routes (require login)
      {
        path: 'checkout',
        loadComponent: () => import('./components/checkout/checkout.component').then(m => m.CheckoutComponent),
        canActivate: [authGuard]
      },
      {
        path: 'order-success/:id',
        loadComponent: () => import('./components/checkout/order-success.component').then(m => m.OrderSuccessComponent),
        canActivate: [authGuard]
      },
      {
        path: 'profile',
        loadComponent: () => import('./components/user/profile.component').then(m => m.ProfileComponent),
        canActivate: [authGuard]
      },
      {
        path: 'orders',
        loadComponent: () => import('./components/user/orders.component').then(m => m.OrdersComponent),
        canActivate: [authGuard]
      },
      {
        path: 'wishlist',
        loadComponent: () => import('./components/user/wishlist.component').then(m => m.WishlistComponent),
        canActivate: [authGuard]
      }
    ]
  },
  
  // Admin routes (separate layout)
  {
    path: 'admin',
    loadComponent: () => import('./components/admin/admin-dashboard.component').then(m => m.AdminDashboardComponent),
    canActivate: [authGuard, adminGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./components/admin/admin-home.component').then(m => m.AdminHomeComponent)
      },
      {
        path: 'products',
        loadComponent: () => import('./components/admin/admin-products.component').then(m => m.AdminProductsComponent)
      },
      {
        path: 'orders',
        loadComponent: () => import('./components/admin/admin-orders.component').then(m => m.AdminOrdersComponent)
      }
    ]
  },
  
  // Fallback redirect
  {
    path: '**',
    redirectTo: ''
  }
];