import { Routes } from '@angular/router';
import { Home } from './pages/home/home';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'a-propos', loadComponent: () => import('./pages/about/about').then((m) => m.About) },
  { path: 'participer', loadComponent: () => import('./pages/participate/participate').then((m) => m.Participate) },
  { path: 'programme', loadComponent: () => import('./pages/programme/programme').then((m) => m.Programme) },
  { path: 'partenaires', loadComponent: () => import('./pages/partners/partners').then((m) => m.Partners) },
  { path: 'medias', loadComponent: () => import('./pages/media/media').then((m) => m.Media) },
  { path: 'medias/:id', loadComponent: () => import('./pages/article/article').then((m) => m.ArticlePage) },
  { path: 'editions/:year', loadComponent: () => import('./pages/edition/edition').then((m) => m.Edition) },
  { path: 'contact', loadComponent: () => import('./pages/contact/contact').then((m) => m.Contact) },
  { path: 'admin', loadChildren: () => import('./admin/admin.routes').then((m) => m.ADMIN_ROUTES) },
  { path: '**', redirectTo: '' },
];
