// src/app/app.routes.ts (or wherever your routes live)
import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home';
import { LoginComponent } from './pages/login/login';
import { RegisterComponent } from './pages/register/register';
import { CartComponent } from './components/cart/cart';
import { Dashboard } from './admin/dashboard/dashboard';
import { AdminAuthGuard } from './guards/auth.guard-guard';
import { AdminLoginComponent } from './admin/adminlogin/adminlogin';
import { AdminUsersComponent } from './admin/users/admin-users.component/admin-users.component';
import { AdminLayoutComponent } from './admin/admin-layout.component/admin-layout.component';
import { ProductListComponent } from './components/product-list/product-list';
import { WishlistComponent } from './pages/wishlist/wishlist.component/wishlist.component';
import { AdminProductsComponent } from './admin/products/admin-products.component/admin-products.component';
import { AdminReportsComponent } from './admin/admin-reports.component/admin-reports.component';
import { AdminCouponsComponent } from './admin/coupons/admin-coupons.component/admin-coupons.component';
//import { MyCouponsComponent } from './user/my-coupons.component/my-coupons.component';

// FIXED import paths for order/checkout and admin stock
import { OrderConfirmationComponent } from './pages/order-confirmation/order-confirmation.component.ts/order-confirmation.component.ts';
import { CheckoutComponent } from './pages/checkout/checkout.component/checkout.component';
import { AdminStockComponent } from './admin/admin-stock/admin-stock.component/admin-stock.component';

export const routes: Routes = [
  // Public pages
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'cart', component: CartComponent },
  //{ path: 'my-coupons', component: MyCouponsComponent },
  { path: 'wishlist', component: WishlistComponent },
  { path: 'products', component: ProductListComponent },
  { path: 'products/category/:id', component: ProductListComponent },

  // Checkout & order flow
  { path: 'checkout', component: CheckoutComponent },
  { path: 'order-confirmation/:id', component: OrderConfirmationComponent },

  // Admin login page
  {
    path: 'admin/login',
    component: AdminLoginComponent,
    data: { adminLogin: true, returnUrl: '/admin' }
  },

  //  Admin area with fixed sidebar
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [AdminAuthGuard],
    data: { role: 'Admin' },
    children: [
      { path: 'users', component: AdminUsersComponent },
      { path: 'products', component: AdminProductsComponent },
      { path: 'stock', component: AdminStockComponent },       // <-- stock page added
      { path: 'reports', component: AdminReportsComponent },
      { path: 'coupons', component: AdminCouponsComponent },
    ]
  },

  // Fallback
  { path: '**', redirectTo: '', pathMatch: 'full' }
];
