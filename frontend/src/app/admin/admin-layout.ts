import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, startWith, switchMap } from 'rxjs';
import { Logo } from '../layout/logo';
import { AdminAuth } from './auth';
import { ToastOutlet } from './toast';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Logo, ToastOutlet],
  template: `
    <div class="min-h-screen bg-gray-50 lg:flex">
      <aside class="bg-forest-dark text-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0">
        <div class="flex items-center justify-between p-5">
          <a routerLink="/admin"><app-logo /></a>
          <button type="button" class="rounded p-2 hover:bg-white/10 lg:hidden" (click)="open.set(!open())" aria-label="Menu">
            <svg class="size-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
        </div>
        <nav class="flex-col gap-1 px-3 pb-5 lg:flex" [class.hidden]="!open()" [class.flex]="open()">
          @for (group of menu; track group.title) {
            <p class="mt-4 px-3 text-[11px] font-bold tracking-widest text-white/40 uppercase">{{ group.title }}</p>
            @for (item of group.items; track item.path) {
              <a [routerLink]="item.path" routerLinkActive="bg-white/10 !text-gold" [routerLinkActiveOptions]="{ exact: item.path === '/admin' }"
                 (click)="open.set(false)"
                 class="rounded-lg px-3 py-2 text-sm font-semibold text-white/80 hover:bg-white/5 hover:text-white">
                <span class="flex items-center justify-between gap-2">
                  {{ item.label }}
                  @if (item.path === '/admin/inscriptions' && newCount()?.newCount) {
                    <span class="rounded-full bg-gold px-2 py-0.5 text-xs font-extrabold text-forest-dark" title="Demandes à traiter">{{ newCount()?.newCount }}</span>
                  }
                </span>
              </a>
            }
          }
          <div class="mt-6 border-t border-white/10 pt-4">
            <a href="/" target="_blank" class="block rounded-lg px-3 py-2 text-sm text-white/70 hover:text-white">Voir le site ↗</a>
            <button type="button" (click)="logout()" class="w-full rounded-lg px-3 py-2 text-left text-sm text-white/70 hover:text-white">Se déconnecter</button>
          </div>
        </nav>
      </aside>
      <main class="min-w-0 flex-1 p-4 sm:p-8">
        <router-outlet />
      </main>
      <app-toast />
    </div>
  `,
})
export class AdminLayout {
  protected readonly auth = inject(AdminAuth);
  protected readonly open = signal(false);

  /** Nombre de demandes « Nouveau », rafraîchi à chaque changement de page. */
  private readonly http = inject(HttpClient);
  protected readonly newCount = toSignal(
    inject(Router).events.pipe(
      filter((e) => e instanceof NavigationEnd),
      startWith(null),
      switchMap(() => this.http.get<{ newCount: number }>('/api/admin/registrations/stats')),
    ),
    { initialValue: null },
  );

  protected readonly menu = [
    {
      title: 'Suivi',
      items: [
        { path: '/admin', label: 'Tableau de bord' },
        { path: '/admin/inscriptions', label: 'Inscriptions' },
        { path: '/admin/administrateurs', label: 'Administrateurs' },
      ],
    },
    {
      title: 'Site',
      items: [
        { path: '/admin/parametres', label: 'Paramètres du forum' },
        { path: '/admin/chiffres-cles', label: 'Chiffres clés' },
        { path: '/admin/thematiques', label: 'Thématiques' },
        { path: '/admin/pourquoi-participer', label: 'Pourquoi participer' },
        { path: '/admin/facons-de-participer', label: 'Façons de participer' },
        { path: '/admin/packages-sponsor', label: 'Packages sponsor' },
      ],
    },
    {
      title: 'Contenus',
      items: [
        { path: '/admin/speakers', label: 'Speakers' },
        { path: '/admin/partenaires', label: 'Partenaires & sponsors' },
        { path: '/admin/actualites', label: 'Actualités' },
        { path: '/admin/photos', label: 'Photos' },
      ],
    },
  ];

  protected logout(): void {
    if (confirm("Se déconnecter de l'administration ?")) {
      this.auth.logout();
    }
  }
}
