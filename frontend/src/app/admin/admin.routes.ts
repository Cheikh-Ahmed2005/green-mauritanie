import { Routes } from '@angular/router';
import { adminGuard } from './auth';

export const ADMIN_ROUTES: Routes = [
  { path: 'login', loadComponent: () => import('./login').then((m) => m.AdminLogin) },
  {
    path: '',
    canActivate: [adminGuard],
    loadComponent: () => import('./admin-layout').then((m) => m.AdminLayout),
    children: [
      { path: '', loadComponent: () => import('./dashboard').then((m) => m.Dashboard) },
      { path: 'inscriptions', loadComponent: () => import('./registrations').then((m) => m.Registrations) },
      { path: 'parametres', loadComponent: () => import('./settings-page').then((m) => m.SettingsPage) },
      { path: 'administrateurs', loadComponent: () => import('./admin-users').then((m) => m.AdminUsers) },
      ...[
        ['chiffres-cles', 'keyFigures'],
        ['thematiques', 'themes'],
        ['pourquoi-participer', 'benefits'],
        ['facons-de-participer', 'participationOptions'],
        ['packages-sponsor', 'sponsorPackages'],
        ['speakers', 'speakers'],
        ['partenaires', 'partners'],
        ['actualites', 'articles'],
        ['photos', 'photos'],
      ].map(([path, entity]) => ({
        path,
        loadComponent: () => import('./crud-page').then((m) => m.CrudPage),
        data: { entity },
      })),
    ],
  },
];
