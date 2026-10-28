import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, filter, of, switchMap } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { LocPipe } from '../../core/loc.pipe';
import { SiteService } from '../../core/site.service';
import { PageHeader } from '../../layout/page-header';
import { PhotoGallery } from '../../shared/photo-gallery';

@Component({
  selector: 'app-media',
  imports: [PageHeader, PhotoGallery, TranslatePipe, RouterLink, LocPipe],
  template: `
    <app-page-header [eyebrow]="'media.eyebrow' | translate" [title]="'media.title' | translate" />

    <!-- ── Section Actualités : fond blanc avec décoration subtile ───── -->
    <section class="relative overflow-hidden bg-white py-20">
      <!-- Blobs décoratifs très discrets -->
      <div class="pointer-events-none absolute -top-32 -right-32 size-[30rem] rounded-full bg-leaf/5 blur-3xl" aria-hidden="true"></div>
      <div class="pointer-events-none absolute -bottom-32 -left-32 size-[30rem] rounded-full bg-forest/4 blur-3xl" aria-hidden="true"></div>
      <!-- Ligne dégradée en bas de section -->
      <div class="pointer-events-none absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-leaf/20 to-transparent" aria-hidden="true"></div>

      <div class="container-page relative">
        <p class="animate-fade-in-up section-eyebrow">{{ 'media.eyebrow' | translate }}</p>
        <h2 class="animate-fade-in-up section-title !text-leaf" style="animation-delay:100ms">{{ 'news.title' | translate }}</h2>
        <div class="animate-expand-width mt-3 h-0.5 rounded-full bg-gradient-to-r from-leaf to-transparent" style="animation-delay:200ms"></div>

        <div class="mt-14 flex flex-col gap-10">
          @for (article of articles(); track article.id; let i = $index) {
            <a [routerLink]="['/medias', article.id]"
               class="group overflow-hidden rounded-3xl bg-white shadow-md ring-1 ring-black/6
                      transition duration-500 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-forest/10 hover:ring-leaf/25
                      lg:grid lg:grid-cols-2"
               [style.animation]="(i % 2 === 0 ? 'slideInLeft' : 'slideInRight') + ' 0.8s cubic-bezier(0.22,1,0.36,1) ' + (i * 130) + 'ms both'">

              <!-- Grande photo : ordre alterné -->
              <div class="animate-shimmer relative aspect-[4/3] overflow-hidden bg-sand lg:aspect-auto"
                   [class.lg:order-last]="i % 2 !== 0">
                @if (article.imageUrl) {
                  <img [src]="article.imageUrl" alt=""
                       class="size-full object-cover transition duration-700 group-hover:scale-110" />
                  <div class="absolute inset-0 bg-gradient-to-t from-forest/65 to-transparent
                              opacity-0 transition duration-500 group-hover:opacity-100"></div>
                  <div class="absolute inset-0 flex items-center justify-center opacity-0 transition duration-500 group-hover:opacity-100">
                    <span class="rounded-full bg-white/92 px-6 py-2.5 text-sm font-bold text-forest shadow-xl backdrop-blur-sm">
                      {{ 'news.readMore' | translate }} →
                    </span>
                  </div>
                } @else {
                  <div class="flex size-full items-center justify-center bg-sand">
                    <svg class="size-24 text-forest/20" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3 3.5-4.5 4.5 6H5l3.5-4.5z"/>
                    </svg>
                  </div>
                }
                <div class="absolute bottom-0 inset-x-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-leaf via-leaf-dark to-gold
                            transition duration-500 group-hover:scale-x-100"></div>
              </div>

              <!-- Description -->
              <div class="flex flex-col justify-center bg-white p-10 lg:p-14">
                @if (article.category) {
                  <span class="inline-flex w-fit rounded-full bg-leaf-muted px-3 py-1 text-xs font-extrabold tracking-widest text-leaf uppercase">
                    {{ article.category }}
                  </span>
                }
                <h3 class="mt-4 text-2xl font-extrabold leading-snug text-forest
                           transition duration-300 group-hover:text-leaf lg:text-3xl">
                  {{ article | loc:'title' }}
                </h3>
                <div class="mt-4 h-0.5 w-12 rounded-full bg-gold transition-all duration-500 group-hover:w-24"></div>
                <p class="mt-5 text-base leading-relaxed text-ink/65">{{ article | loc:'summary' }}</p>
                <span class="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-forest px-7 py-3
                             text-sm font-bold text-white transition-all duration-300
                             group-hover:bg-leaf group-hover:gap-4 group-hover:shadow-lg group-hover:shadow-leaf/30">
                  {{ 'news.readMore' | translate }}
                  <svg class="size-4 transition-all duration-300" fill="none" stroke="currentColor"
                       stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                    <path d="M5 12h14M13 6l6 6-6 6"/>
                  </svg>
                </span>
              </div>
            </a>
          } @empty {
            <p class="animate-fade-in-up text-ink/60">{{ 'news.empty' | translate }}</p>
          }
        </div>
      </div>
    </section>

    <!-- ── Section Galerie : fond sombre premium ─────────────────────── -->
    <section class="relative overflow-hidden py-20">
      <!-- Fond dégradé forêt -->
      <div class="absolute inset-0 bg-gradient-to-br from-forest-dark via-forest to-[#0a3d2c]"></div>
      <!-- Grille de points décoratifs -->
      <div class="pointer-events-none absolute inset-0 opacity-[0.06]"
           style="background-image: radial-gradient(circle, #fff 1px, transparent 1px); background-size: 28px 28px;"
           aria-hidden="true"></div>
      <!-- Blobs lumineux -->
      <div class="pointer-events-none absolute -top-24 -right-24 size-[22rem] rounded-full bg-leaf/15 blur-3xl" aria-hidden="true"></div>
      <div class="pointer-events-none absolute -bottom-24 -left-24 size-[22rem] rounded-full bg-gold/10 blur-3xl" aria-hidden="true"></div>

      <div class="container-page relative">
        <!-- En-tête de section -->
        <div class="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p class="animate-fade-in-up section-eyebrow !text-gold">{{ 'media.eyebrow' | translate }}</p>
            <h2 class="animate-fade-in-up section-title !text-white" style="animation-delay:100ms">{{ 'media.gallery' | translate }}</h2>
            <div class="animate-expand-width mt-3 h-0.5 bg-gradient-to-r from-gold/70 to-transparent" style="animation-delay:200ms"></div>
          </div>
          <!-- Sélecteur d'année -->
          <div class="flex gap-2">
            @for (y of years(); track y; let yi = $index) {
              <button type="button" (click)="year.set(y)"
                      class="animate-fade-in-up rounded-full px-5 py-2 text-sm font-bold
                             transition-all duration-300 hover:scale-105"
                      [class]="selectedYear() === y
                        ? 'bg-gold text-forest-dark shadow-md shadow-gold/30'
                        : 'bg-white/10 text-white/70 ring-1 ring-white/20 hover:bg-white/20 hover:text-white'"
                      [style.animation-delay]="(yi * 80 + 250) + 'ms'">{{ y }}</button>
            }
          </div>
        </div>

        <!-- Galerie photos -->
        <div class="mt-10">
          @if (photos()?.length) {
            <div class="animate-fade-in-up" style="animation-delay:350ms">
              <app-photo-gallery [photos]="photos()!" />
            </div>
          } @else {
            <p class="animate-fade-in-up text-white/50" style="animation-delay:350ms">{{ 'media.noPhotos' | translate }}</p>
          }
        </div>
      </div>
    </section>
  `,
})
export class Media {
  private readonly api = inject(ApiService);
  private readonly site = inject(SiteService);

  protected readonly articles = toSignal(this.api.articles(50).pipe(catchError(() => of([]))));

  protected readonly years = computed(() => {
    const s = this.site.settings();
    return s ? [s.editionYear, s.previousEditionYear].filter((y) => !!y) : [];
  });
  protected readonly year = signal<number | null>(null);
  protected readonly selectedYear = computed(() => this.year() ?? this.years()[0] ?? null);

  protected readonly photos = toSignal(
    toObservable(this.selectedYear).pipe(
      filter((y): y is number => y !== null),
      switchMap((y) => this.api.photos(y).pipe(catchError(() => of([])))),
    ),
  );
}
