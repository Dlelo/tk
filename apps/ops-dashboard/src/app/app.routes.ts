import { Route } from '@angular/router';
import { authGuard } from './auth/auth.guard';

export const appRoutes: Route[] = [
  {
    path: 'login',
    loadComponent: () => import('./auth/login.page').then((m) => m.LoginPage),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('@ops/feature-dashboard').then((m) => m.DashboardPage),
  },
  {
    path: 'shipments',
    canActivate: [authGuard],
    loadComponent: () =>
      import('@ops/feature-shipments').then((m) => m.ShipmentListPage),
  },
  {
    path: 'shipments/:id',
    loadComponent: () =>
      import('@ops/feature-shipments').then((m) => m.ShipmentDetailPage),
  },
  {
    path: 'shipments/:id/edit',
    canActivate: [authGuard],
    loadComponent: () =>
      import('@ops/feature-shipments').then((m) => m.ShipmentEditPage),
  },
  {
    path: 'settings',
    loadComponent: () =>
      import('@ops/feature-settings').then((m) => m.SettingsPage),
  },
  { path: '**', redirectTo: '' },
];
