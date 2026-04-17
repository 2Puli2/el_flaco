import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'menu',
    loadComponent: () => import('./features/menu/menu.component').then((m) => m.MenuComponent),
  },
  {
    path: 'carrito',
    loadComponent: () => import('./features/cart/cart.component').then((m) => m.CartComponent),
  },
  {
    path: 'checkout',
    loadComponent: () =>
      import('./features/checkout/checkout.component').then((m) => m.CheckoutComponent),
  },
  {
    path: 'pedido-confirmado',
    loadComponent: () =>
      import('./features/order-confirmation/order-confirmation.component').then(
        (m) => m.OrderConfirmationComponent,
      ),
  },
  // ─── Admin ────────────────────────────────────────────────────────────────
  {
    path: 'admin/login',
    loadComponent: () =>
      import('./features/admin/login/admin-login.component').then((m) => m.AdminLoginComponent),
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./features/admin/dashboard/admin-dashboard.component').then(
        (m) => m.AdminDashboardComponent,
      ),
  },
  {
    path: 'admin/pedidos',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./features/admin/orders/admin-orders.component').then(
        (m) => m.AdminOrdersComponent,
      ),
  },
  {
    path: 'admin/configuracion',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./features/admin/settings/admin-settings.component').then(
        (m) => m.AdminSettingsComponent,
      ),
  },
  { path: '**', redirectTo: '' },
];
