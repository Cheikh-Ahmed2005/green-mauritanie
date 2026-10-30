import { Component, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, forkJoin, of, switchMap } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { PageHeader } from '../../layout/page-header';
import { PartnerLogos } from '../../shared/partner-logos';
import { PhotoGallery } from '../../shared/photo-gallery';
import { SpeakerGrid } from '../../shared/speaker-grid';

/** Archive d'une édition : speakers, partenaires et photos de l'année. */
@Component({
  selector: 'app-edition',
  imports: [PageHeader, SpeakerGrid, PartnerLogos, PhotoGallery, TranslatePipe],
  template: `
    <app-page-header
      [eyebrow]="'edition.eyebrow' | translate"
      [title]="'edition.title' | translate: { year: year() }"
      [bgImage]="year() === '2025' ? '/edition2025-bg.png' : undefined" />

    @if (data(); as d) {
      @if (!d.speakers.length && !d.partners.length && !d.photos.length) {
        <p class="container-page py-20 text-center text-lg text-ink/60">{{ 'edition.empty' | translate }}</p>
      }
      @if (d.photos.length) {
        <section class="relative overflow-hidden py-24 bg-gradient-to-br from-leaf/8 via-white to-gold/8">
          <!-- Orbes -->
          <div aria-hidden="true" class="pointer-events-none absolute -top-40 -right-40 size-[30rem] rounded-full bg-leaf/15 blur-3xl"></div>
          <div aria-hidden="true" class="pointer-events-none absolute -bottom-40 -left-40 size-[30rem] rounded-full bg-gold/10 blur-3xl"></div>
          <!-- Cercle tournant -->
          <div aria-hidden="true" class="pointer-events-none absolute top-10 left-10 hidden lg:block">
            <div class="animate-spin-slow size-40 rounded-full border-2 border-dashed border-leaf/20"></div>
          </div>
          <div class="relative container-page">
            <!-- Badge -->
            <div class="animate-fade-in-up inline-flex items-center gap-3 rounded-full border border-leaf/30 bg-white px-6 py-3 shadow-md">
              <span class="relative flex size-3">
                <span class="absolute inline-flex size-full animate-ping rounded-full bg-leaf/60 opacity-75"></span>
                <span class="relative inline-flex size-3 rounded-full bg-leaf"></span>
              </span>
              <svg class="size-5 text-forest" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"/>
              </svg>
              <span class="text-sm font-extrabold tracking-[0.2em] text-forest uppercase">{{ 'media.gallery' | translate }}</span>
            </div>
            <h2 class="animate-fade-in-up mt-6 text-5xl font-black sm:text-6xl lg:text-7xl" style="animation-delay:100ms">
              <span class="bg-gradient-to-r from-forest via-forest-mid to-leaf bg-clip-text text-transparent">{{ 'media.gallery' | translate }}</span>
            </h2>
            <div class="animate-expand-width mt-5 h-1.5 w-40 rounded-full bg-gradient-to-r from-gold via-leaf to-forest" style="animation-delay:200ms"></div>
            <div class="animate-fade-in-up mt-10" style="animation-delay:300ms"><app-photo-gallery [photos]="d.photos" /></div>
          </div>
        </section>
      }
      @if (d.speakers.length) {
        <section class="relative overflow-hidden py-24 lg:py-36 bg-gradient-to-br from-forest/8 via-white to-leaf/8">
          <!-- Orbes décoratifs -->
          <div aria-hidden="true" class="pointer-events-none absolute -top-40 -left-40 size-[35rem] rounded-full bg-leaf/15 blur-3xl"></div>
          <div aria-hidden="true" class="pointer-events-none absolute -bottom-40 -right-40 size-[35rem] rounded-full bg-gold/10 blur-3xl"></div>
          <div aria-hidden="true" class="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[50rem] rounded-full bg-forest/5 blur-3xl"></div>
          <!-- Cercles tournants -->
          <div aria-hidden="true" class="pointer-events-none absolute top-12 right-12 hidden lg:block">
            <div class="animate-spin-slow size-48 rounded-full border-2 border-dashed border-leaf/20"></div>
          </div>
          <div aria-hidden="true" class="pointer-events-none absolute bottom-16 left-16 hidden lg:block">
            <div class="animate-spin-slow size-32 rounded-full border-2 border-dashed border-gold/20" style="animation-direction:reverse"></div>
          </div>
          <!-- Points décoratifs -->
          <div aria-hidden="true" class="pointer-events-none absolute top-24 right-1/4 hidden lg:grid grid-cols-3 gap-3">
            @for (n of [1,2,3,4,5,6,7,8,9]; track n) {
              <div class="size-2 rounded-full bg-forest/20"></div>
            }
          </div>
          <div class="relative container-page">
            <!-- Badge -->
            <div class="animate-fade-in-up inline-flex items-center gap-3 rounded-full border border-leaf/30 bg-white px-6 py-3 shadow-md">
              <span class="relative flex size-3">
                <span class="absolute inline-flex size-full animate-ping rounded-full bg-gold/60 opacity-75"></span>
                <span class="relative inline-flex size-3 rounded-full bg-gold"></span>
              </span>
              <svg class="size-5 text-forest" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 0 0-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 0 1 5.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 0 1 9.288 0"/>
              </svg>
              <span class="text-sm font-extrabold tracking-[0.2em] text-forest uppercase">{{ 'speakers.title' | translate }}</span>
            </div>
            <h2 class="animate-fade-in-up mt-6 text-5xl font-black sm:text-6xl lg:text-7xl" style="animation-delay:100ms">
              <span class="bg-gradient-to-r from-forest via-forest-mid to-leaf bg-clip-text text-transparent">{{ 'speakers.title' | translate }}</span>
            </h2>
            <div class="animate-expand-width mt-5 h-1.5 w-40 rounded-full bg-gradient-to-r from-gold via-leaf to-forest" style="animation-delay:200ms"></div>
            <div class="animate-fade-in-up mt-10" style="animation-delay:300ms"><app-speaker-grid [speakers]="d.speakers" /></div>
          </div>
        </section>
      }
      @if (d.partners.length) {
        <section class="relative overflow-hidden py-24 bg-gradient-to-br from-gold/8 via-white to-leaf/8">
          <!-- Orbes -->
          <div aria-hidden="true" class="pointer-events-none absolute -top-40 -right-40 size-[30rem] rounded-full bg-gold/15 blur-3xl"></div>
          <div aria-hidden="true" class="pointer-events-none absolute -bottom-40 -left-40 size-[30rem] rounded-full bg-leaf/10 blur-3xl"></div>
          <!-- Cercle tournant -->
          <div aria-hidden="true" class="pointer-events-none absolute bottom-10 right-10 hidden lg:block">
            <div class="animate-spin-slow size-40 rounded-full border-2 border-dashed border-gold/20" style="animation-direction:reverse"></div>
          </div>
          <div class="relative container-page">
            <!-- Badge -->
            <div class="animate-fade-in-up inline-flex items-center gap-3 rounded-full border border-gold/30 bg-white px-6 py-3 shadow-md">
              <span class="relative flex size-3">
                <span class="absolute inline-flex size-full animate-ping rounded-full bg-gold/60 opacity-75"></span>
                <span class="relative inline-flex size-3 rounded-full bg-gold"></span>
              </span>
              <svg class="size-5 text-forest" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="m11 17 2 2a1 1 0 1 0 3-3M14 14l2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3M3 4h8"/>
              </svg>
              <span class="text-sm font-extrabold tracking-[0.2em] text-forest uppercase">{{ 'partners.title' | translate }}</span>
            </div>
            <h2 class="animate-fade-in-up mt-6 text-5xl font-black sm:text-6xl lg:text-7xl text-center" style="animation-delay:100ms">
              <span class="bg-gradient-to-r from-gold via-forest to-leaf bg-clip-text text-transparent">{{ 'partners.title' | translate }}</span>
            </h2>
            <div class="animate-expand-width mx-auto mt-5 h-1.5 w-40 rounded-full bg-gradient-to-r from-transparent via-gold to-transparent" style="animation-delay:200ms"></div>
            <div class="animate-fade-in-up mt-10" style="animation-delay:300ms"><app-partner-logos [partners]="d.partners" /></div>
          </div>
        </section>
      }
    }
  `,
})
export class Edition {
  private readonly api = inject(ApiService);

  /** Paramètre de route :year */
  readonly year = input.required<string>();

  protected readonly data = toSignal(
    toObservable(this.year).pipe(
      switchMap((y) =>
        forkJoin({
          speakers: this.api.speakers(+y).pipe(catchError(() => of([]))),
          partners: this.api.partners(+y).pipe(catchError(() => of([]))),
          photos: this.api.photos(+y).pipe(catchError(() => of([]))),
        }),
      ),
    ),
  );
}
