import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { SidebarService } from './core/sidebar.service';
import { Footer } from './layout/footer/footer';
import { Header } from './layout/header/header';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer],
  template: `
    @if (isAdmin()) {
      <router-outlet />
    } @else {
      <app-header />
      <div class="transition-all duration-300"
           [class]="sidebar.open() ? 'lg:ltr:pl-64 lg:rtl:pr-64' : ''">
        <main>
          <router-outlet />
        </main>
        <app-footer />
      </div>
    }
  `,
})
export class App {
  private readonly router = inject(Router);
  protected readonly sidebar = inject(SidebarService);

  /** L'administration a sa propre mise en page (sans l'en-tête ni le pied du site). */
  protected readonly isAdmin = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.router.url.startsWith('/admin')),
    ),
    { initialValue: location.pathname.startsWith('/admin') },
  );
}
