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
      <!-- Liseré aux couleurs du drapeau mauritanien -->
      <div class="flex h-1">
        <div class="flex-1 bg-flag-red"></div>
        <div class="flex-[4] bg-gradient-to-r from-leaf via-leaf-dark to-leaf"></div>
        <div class="flex-1 bg-gold"></div>
      </div>
      <!-- Ligne décorative subtile -->
      <div class="h-px bg-gradient-to-r from-transparent via-white/8 to-transparent"></div>
      <div class="container-page grid gap-10 py-14 md:grid-cols-3 lg:grid-cols-4">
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
              <!-- WhatsApp -->
              <a href="https://wa.me/22220359104" target="_blank" rel="noopener noreferrer"
                 class="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white/80 transition hover:bg-[#25D366] hover:text-white"
                 aria-label="WhatsApp">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
                </svg>
              </a>
            </div>
        </div>
        <!-- QR code vers https://greenmauritania.mr : fond blanc pour rester lisible par les téléphones -->
        <figure class="flex flex-col items-center md:items-start">
          <img src="/qrcode.png" alt="https://greenmauritania.mr" width="180" height="196"
               class="w-44 rounded-xl bg-white p-1.5 shadow-lg" />
          <figcaption class="mt-2 text-xs text-white/70">{{ 'hero.qr' | translate }}</figcaption>
        </figure>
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
