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

    <section class="container-page py-16">
      <h2 class="animate-fade-in-up section-title">{{ 'news.title' | translate }}</h2>

      <!-- Ligne décorative qui s'étire sous le titre -->
      <div class="animate-expand-width mt-3 h-0.5 rounded-full bg-gradient-to-r from-leaf to-transparent"></div>

      <div class="mt-12 flex flex-col gap-12">
        @for (article of articles(); track article.id; let i = $index) {
          <a [routerLink]="['/medias', article.id]"
             class="group overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-black/5
                    transition duration-500 hover:-translate-y-1 hover:shadow-2xl hover:ring-leaf/20 lg:grid lg:grid-cols-2"
             [style.animation]="(i % 2 === 0 ? 'slideInLeft' : 'slideInRight') + ' 0.8s cubic-bezier(0.22,1,0.36,1) ' + (i * 130) + 'ms both'">

            <!-- Grande photo : ordre alterné (pair=gauche, impair=droite) -->
            <div class="animate-shimmer relative aspect-[4/3] overflow-hidden bg-sand lg:aspect-auto"
                 [class.lg:order-last]="i % 2 !== 0">
              @if (article.imageUrl) {
                <img [src]="article.imageUrl" alt=""
                     class="size-full object-cover transition duration-700 group-hover:scale-110" />
                <!-- Dégradé hover -->
                <div class="absolute inset-0 bg-gradient-to-t from-forest/60 to-transparent
                            opacity-0 transition duration-500 group-hover:opacity-100"></div>
                <!-- Badge "Lire" au hover -->
                <div class="absolute inset-0 flex items-center justify-center opacity-0 transition duration-500 group-hover:opacity-100">
                  <span class="rounded-full bg-white/90 px-6 py-2.5 text-sm font-bold text-forest shadow-lg backdrop-blur-sm">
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
              <!-- Barre verte en bas qui s'allonge au hover -->
              <div class="absolute bottom-0 inset-x-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-leaf to-gold
                          transition duration-500 group-hover:scale-x-100"></div>
            </div>

            <!-- Description -->
            <div class="flex flex-col justify-center p-10 lg:p-14">
              @if (article.category) {
                <p class="text-xs font-bold tracking-widest text-leaf uppercase">{{ article.category }}</p>
              }
              <h3 class="mt-4 text-2xl font-extrabold leading-snug text-forest
                         transition duration-300 group-hover:text-leaf lg:text-3xl">
                {{ article | loc:'title' }}
              </h3>
              <!-- Trait décoratif sous le titre -->
              <div class="mt-4 h-0.5 w-12 rounded-full bg-gold transition-all duration-500 group-hover:w-24"></div>
              <p class="mt-5 text-base leading-relaxed text-ink/70">{{ article | loc:'summary' }}</p>
              <span class="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-forest px-7 py-3
                           text-sm font-bold text-white transition duration-300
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
    </section>

    <section class="bg-sand py-16">
      <div class="container-page">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 class="animate-fade-in-up section-title">{{ 'media.gallery' | translate }}</h2>
            <div class="animate-expand-width mt-3 h-0.5 rounded-full bg-gradient-to-r from-leaf to-transparent"></div>
          </div>
          <div class="flex gap-2">
            @for (y of years(); track y; let yi = $index) {
              <button type="button" (click)="year.set(y)"
                      class="animate-fade-in-up rounded-full px-5 py-2 text-sm font-bold ring-1
                             transition duration-300 hover:scale-105 hover:shadow-md"
                      [class]="selectedYear() === y ? 'bg-forest text-white ring-forest shadow-md' : 'bg-white ring-black/10 hover:ring-leaf hover:text-leaf'"
                      [style.animation-delay]="(yi * 80 + 200) + 'ms'">{{ y }}</button>
            }
          </div>
        </div>
        <div class="mt-8">
          @if (photos()?.length) {
            <div class="animate-fade-in-up" style="animation-delay:300ms">
              <app-photo-gallery [photos]="photos()!" />
            </div>
          } @else {
            <p class="animate-fade-in-up text-ink/60" style="animation-delay:300ms">{{ 'media.noPhotos' | translate }}</p>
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
