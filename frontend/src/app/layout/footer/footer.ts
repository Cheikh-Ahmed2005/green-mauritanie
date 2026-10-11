import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { LocPipe } from '../../core/loc.pipe';
import { SiteService } from '../../core/site.service';
import { Logo } from '../logo';
import { navLinks } from '../nav-links';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, TranslatePipe, LocPipe, Logo],
  template: `
    <footer class="bg-forest-dark text-white">
      <!-- Liseré aux couleurs du drapeau -->
      <div class="flex h-1.5">
        <div class="flex-1 bg-flag-red"></div>
        <div class="flex-[4] bg-leaf"></div>
        <div class="flex-1 bg-gold"></div>
      </div>
      <div class="container-page grid gap-10 py-14 md:grid-cols-3">
        <div>
          <app-logo />
          <p class="mt-5 max-w-xs text-sm leading-relaxed text-white/70">{{ 'footer.tagline' | translate }}</p>
        </div>
        <div>
          <h3 class="text-sm font-bold tracking-widest text-gold uppercase">{{ 'footer.explore' | translate }}</h3>
          <ul class="mt-4 grid grid-cols-2 gap-2 text-sm text-white/80">
            <li><a routerLink="/participer" class="hover:text-gold">{{ 'nav.participer' | translate }}</a></li>
            @for (link of links(); track link.path) {
              <li><a [routerLink]="link.path" class="hover:text-gold">{{ link.label | translate: link.params }}</a></li>
            }
            <li><a routerLink="/admin" class="text-white/40 hover:text-gold">{{ 'footer.admin' | translate }}</a></li>
          </ul>
        </div>
        <div>
          <h3 class="text-sm font-bold tracking-widest text-gold uppercase">{{ 'footer.contact' | translate }}</h3>
          <p class="mt-4 text-sm text-white/80">{{ settings() | loc: 'venue' }}</p>
          @if (settings()?.contactEmail; as email) {
            <a [href]="'mailto:' + email" class="mt-1 block text-sm text-white/80 hover:text-gold">{{ email }}</a>
          }
          @if (settings()?.contactPhone; as phone) {
            <a [href]="'tel:' + phone" class="mt-1 block text-sm text-white/80 hover:text-gold">{{ phone }}</a>
          }
          @if (settings()?.facebookUrl || settings()?.linkedinUrl) {
            <div class="mt-5 flex gap-4">
              @if (settings()?.facebookUrl; as fb) {
                <a [href]="fb" target="_blank" rel="noopener noreferrer"
                   class="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white/80 transition hover:bg-gold hover:text-white"
                   aria-label="Facebook">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987H7.898V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"/>
                  </svg>
                </a>
              }
              @if (settings()?.linkedinUrl; as li) {
                <a [href]="li" target="_blank" rel="noopener noreferrer"
                   class="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white/80 transition hover:bg-gold hover:text-white"
                   aria-label="LinkedIn">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                </a>
              }
            </div>
          }
        </div>
      </div>
      <div class="border-t border-white/10">
        <div class="container-page flex flex-wrap items-center justify-between gap-3 py-5">
          <p class="text-xs text-white/50">© {{ year }} Green Mauritania. {{ 'footer.rights' | translate }}</p>
          @if (settings()?.sbgazUrl; as sbgaz) {
            <a [href]="sbgaz" target="_blank" rel="noopener noreferrer"
               class="rounded-full border border-white/20 px-4 py-1.5 text-sm font-semibold text-white/70 transition hover:border-gold hover:text-gold">
              SBGAZ ↗
            </a>
          }
        </div>
      </div>
    </footer>
  `,
})
export class Footer {
  private readonly content = inject(SiteService).content;
  protected readonly settings = computed(() => this.content()?.settings);
  protected readonly year = new Date().getFullYear();
  protected readonly links = navLinks();
}
