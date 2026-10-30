import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, of, switchMap } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { LocPipe } from '../../core/loc.pipe';
import { SiteService } from '../../core/site.service';
import { PageHeader } from '../../layout/page-header';
import { SpeakerGrid } from '../../shared/speaker-grid';

@Component({
  selector: 'app-programme',
  imports: [PageHeader, SpeakerGrid, TranslatePipe, LocPipe, RouterLink],
  template: `
    <app-page-header [eyebrow]="'programme.eyebrow' | translate: { year: site.settings()?.editionYear }" [title]="'programme.title' | translate" bgImage="/programme-hero-bg.jpeg">
      <p class="mt-4 font-semibold text-white/90">{{ site.settings() | loc: 'dates' }} · {{ site.settings() | loc: 'venue' }}</p>
    </app-page-header>

    <section class="relative overflow-hidden py-24 lg:py-36 min-h-[500px] bg-gradient-to-br from-forest/8 via-white to-leaf/8">

      <!-- Orbes décoratifs -->
      <div aria-hidden="true" class="pointer-events-none absolute -top-40 -left-40 size-[35rem] rounded-full bg-leaf/15 blur-3xl"></div>
      <div aria-hidden="true" class="pointer-events-none absolute -bottom-40 -right-40 size-[35rem] rounded-full bg-gold/10 blur-3xl"></div>
      <div aria-hidden="true" class="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[50rem] rounded-full bg-forest/5 blur-3xl"></div>

      <!-- Cercles décoratifs tournants -->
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

        <!-- Badge eyebrow -->
        <div class="animate-fade-in-up inline-flex items-center gap-3 rounded-full border border-leaf/30 bg-white px-6 py-3 shadow-md">
          <span class="relative flex size-3">
            <span class="absolute inline-flex size-full animate-ping rounded-full bg-gold/60 opacity-75"></span>
            <span class="relative inline-flex size-3 rounded-full bg-gold"></span>
          </span>
          <svg class="size-5 text-forest" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 0 0-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 0 1 5.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 0 1 9.288 0"/>
          </svg>
          <span class="text-sm font-extrabold tracking-[0.2em] text-forest uppercase">
            {{ 'programme.eyebrow' | translate: { year: site.settings()?.editionYear } }}
          </span>
        </div>

        <!-- Titre -->
        <h2 class="animate-fade-in-up mt-6 text-5xl font-black sm:text-6xl lg:text-7xl" style="animation-delay:100ms">
          <span class="bg-gradient-to-r from-forest via-forest-mid to-leaf bg-clip-text text-transparent">
            {{ 'speakers.title' | translate }}
          </span>
        </h2>

        <!-- Ligne animée -->
        <div class="animate-expand-width mt-5 h-1.5 w-40 rounded-full bg-gradient-to-r from-gold via-leaf to-forest" style="animation-delay:200ms"></div>

        <p class="animate-fade-in-up mt-6 max-w-2xl text-xl text-ink/70" style="animation-delay:250ms">
          {{ 'programme.speakersHint' | translate }}
        </p>

        <!-- Grille speakers -->
        <div class="animate-fade-in-up mt-14" style="animation-delay:350ms">
          @if (speakers(); as list) {
            @if (list.length) {
              <div class="mb-10 flex items-center gap-4">
                <span class="rounded-full bg-forest px-5 py-2 text-base font-extrabold text-white shadow-md">
                  {{ list.length }} speaker{{ list.length > 1 ? 's' : '' }}
                </span>
                <div class="h-px flex-1 bg-gradient-to-r from-forest/30 to-transparent"></div>
              </div>
              <app-speaker-grid [speakers]="list" />
            } @else {
              <div class="flex flex-col items-center gap-6 py-24 text-center">
                <div class="flex size-24 items-center justify-center rounded-full bg-white shadow-lg ring-2 ring-leaf/20">
                  <svg class="size-12 text-forest/40" fill="currentColor" viewBox="0 0 24 24">
                    <circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0Z"/>
                  </svg>
                </div>
                <p class="text-xl font-semibold text-ink/60">{{ 'programme.empty' | translate }}</p>
                <a routerLink="/participer" [queryParams]="{ type: 'SPEAKER' }" class="btn-leaf mt-2">
                  {{ 'programme.applySpeaker' | translate }}
                </a>
              </div>
            }
          } @else {
            <div class="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
              @for (n of [1,2,3,4,5,6,7,8]; track n) {
                <div class="animate-pulse">
                  <div class="aspect-square rounded-2xl bg-forest/10"></div>
                  <div class="mt-4 h-5 w-3/4 rounded-lg bg-forest/10"></div>
                  <div class="mt-2 h-4 w-1/2 rounded-lg bg-forest/6"></div>
                </div>
              }
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class Programme {
  private readonly api = inject(ApiService);
  protected readonly site = inject(SiteService);

  protected readonly speakers = toSignal(
    this.site.content$.pipe(
      switchMap((c) => (c ? this.api.speakers(c.settings.editionYear) : of([]))),
      catchError(() => of([])),
    ),
  );
}
