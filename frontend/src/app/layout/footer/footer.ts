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
        </div>
      </div>
      <div class="border-t border-white/10">
        <p class="container-page py-5 text-xs text-white/50">© {{ year }} Green Mauritania. {{ 'footer.rights' | translate }}</p>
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
