import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, of } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { LinesPipe } from '../../core/lines.pipe';
import { LocPipe } from '../../core/loc.pipe';
import { SiteService } from '../../core/site.service';
import { PartnerLogos } from '../../shared/partner-logos';

@Component({
  selector: 'app-partners',
  imports: [PartnerLogos, TranslatePipe, LocPipe, LinesPipe, RouterLink],
  template: `

    <!-- ── Header personnalisé avec icône poignée de main ── -->
    <section class="relative overflow-hidden bg-forest py-24 text-white sm:py-32">
      <div class="absolute inset-0 bg-cover bg-center bg-no-repeat" style="background-image: url('/partners-bg.jpeg')"></div>
      <div class="absolute inset-0 bg-forest-dark/50"></div>
      <div class="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-leaf/15 blur-3xl" aria-hidden="true"></div>
      <div class="pointer-events-none absolute -bottom-24 -left-24 size-80 rounded-full bg-gold/10 blur-3xl" aria-hidden="true"></div>

      <div class="container-page relative">
        <!-- Icône poignée de main avec halo -->
        <div class="animate-fade-in-up mb-8 flex size-20 items-center justify-center rounded-2xl bg-gold/15 ring-1 ring-gold/30 animate-soft-pulse">
          <svg class="size-10 text-gold" fill="none" stroke="currentColor" stroke-width="1.8"
               stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
            <path d="m11 17 2 2a1 1 0 1 0 3-3"/>
            <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/>
            <path d="m21 3 1 11h-1"/>
            <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/>
            <path d="M3 4h8"/>
          </svg>
        </div>

        <p class="animate-fade-in-up section-eyebrow !text-gold !text-2xl !tracking-[0.3em]" style="animation-delay:100ms">
          {{ 'partners.eyebrow' | translate }}
        </p>
        <h1 class="animate-fade-in-up mt-3 text-5xl font-black sm:text-6xl lg:text-7xl" style="animation-delay:220ms">
          {{ 'partners.title' | translate }}
        </h1>
        <p class="animate-fade-in-up mt-6 max-w-4xl text-xl leading-relaxed whitespace-pre-line text-white/85 sm:text-2xl" style="animation-delay:340ms">
          {{ 'partners.intro' | translate }}
        </p>

        <!-- Ligne dorée animée -->
        <div class="animate-expand-width mt-8 h-1 rounded-full bg-gradient-to-r from-transparent via-gold/60 to-transparent"
             style="animation-delay:480ms"></div>
      </div>
    </section>

    <!-- ── Section logos ── -->
    <section class="relative overflow-hidden bg-sand py-20">
      <div class="pointer-events-none absolute top-0 right-0 size-96 rounded-full bg-leaf/5 blur-3xl" aria-hidden="true"></div>

      <div class="container-page relative">
        @if (partners(); as list) {
          @if (list.length) {
            <!-- Cadre décoratif avec coins dorés -->
            <div class="relative rounded-3xl border border-gray-300 bg-gray-300 p-8 shadow-sm sm:p-12">
              <span class="pointer-events-none absolute top-0 left-0 block size-10 rounded-tl-3xl border-t-2 border-l-2 border-leaf/50 -translate-x-px -translate-y-px" aria-hidden="true"></span>
              <span class="pointer-events-none absolute top-0 right-0 block size-10 rounded-tr-3xl border-t-2 border-r-2 border-leaf/50 translate-x-px -translate-y-px" aria-hidden="true"></span>
              <span class="pointer-events-none absolute bottom-0 left-0 block size-10 rounded-bl-3xl border-b-2 border-l-2 border-leaf/50 -translate-x-px translate-y-px" aria-hidden="true"></span>
              <span class="pointer-events-none absolute bottom-0 right-0 block size-10 rounded-br-3xl border-b-2 border-r-2 border-leaf/50 translate-x-px translate-y-px" aria-hidden="true"></span>

              <app-partner-logos [partners]="list" />
            </div>
          } @else {
            <p class="text-center text-ink/60">{{ 'partners.empty' | translate }}</p>
          }
        }
      </div>
    </section>

    <!-- ── Packages sponsor ── -->
    @if (packages().length) {
      <section class="py-16 lg:py-24">
        <div class="container-page">
          <div class="text-center">
            <p class="animate-fade-in-up section-eyebrow">{{ 'sponsorship.eyebrow' | translate }}</p>
            <h2 class="animate-fade-in-up section-title" style="animation-delay:150ms">{{ 'sponsorship.title' | translate }}</h2>
            <p class="animate-fade-in-up mx-auto mt-3 max-w-2xl text-ink/70" style="animation-delay:280ms">{{ 'sponsorship.intro' | translate }}</p>
          </div>
          <div class="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            @for (pack of packages(); track pack.id; let i = $index) {
              <article class="animate-fade-in-up flex flex-col rounded-2xl p-8 ring-1 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                       [style.animation-delay]="i * 100 + 'ms'"
                       [class]="pack.highlighted ? 'bg-forest text-white ring-forest shadow-lg' : 'bg-white ring-black/10'">
                <!-- Badge mis en avant -->
                @if (pack.highlighted) {
                  <span class="mb-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-gold/20 px-3 py-1 text-xs font-bold text-gold ring-1 ring-gold/30">
                    <svg class="size-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                    Recommandé
                  </span>
                }
                <h3 class="text-2xl font-extrabold" [class.text-forest]="!pack.highlighted">{{ pack.name }}</h3>
                @if (pack.price) {
                  <p class="mt-1 text-lg font-bold" [class]="pack.highlighted ? 'text-gold' : 'text-leaf'">{{ pack.price }}</p>
                }
                <ul class="mt-6 flex-1 space-y-3">
                  @for (benefit of pack | loc: 'benefits' | lines; track $index) {
                    <li class="flex gap-3 text-sm">
                      <svg class="mt-0.5 size-4 shrink-0" [class]="pack.highlighted ? 'text-gold' : 'text-leaf'"
                           fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="m5 13 4 4L19 7"/>
                      </svg>
                      <span [class]="pack.highlighted ? 'text-white/85' : 'text-ink/80'">{{ benefit }}</span>
                    </li>
                  }
                </ul>
                @if (sponsorOpen()) {
                  <a routerLink="/participer" [queryParams]="{ type: 'SPONSOR', package: pack.name }"
                     class="mt-8" [class]="pack.highlighted ? 'btn-gold' : 'btn-leaf'">{{ 'sponsorship.cta' | translate }}</a>
                }
              </article>
            }
          </div>
        </div>
      </section>
    }
  `,
})
export class Partners {
  private readonly site = inject(SiteService);

  protected readonly partners = toSignal(inject(ApiService).partners().pipe(catchError(() => of([]))));
  protected readonly packages = computed(() => this.site.content()?.sponsorPackages ?? []);
  protected readonly sponsorOpen = computed(() =>
    (this.site.content()?.participationOptions ?? []).some((o) => o.type === 'SPONSOR'),
  );
}
