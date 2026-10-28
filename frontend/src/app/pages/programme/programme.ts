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
    <app-page-header [eyebrow]="'programme.eyebrow' | translate: { year: site.settings()?.editionYear }" [title]="'programme.title' | translate">
      <p class="mt-4 font-semibold text-white/90">{{ site.settings() | loc: 'dates' }} · {{ site.settings() | loc: 'venue' }}</p>
    </app-page-header>

    <section class="relative overflow-hidden py-24 lg:py-36 min-h-[500px] bg-sand">

      <!-- Blobs décoratifs flottants -->
      <div aria-hidden="true" class="pointer-events-none absolute inset-0 overflow-hidden">
        <div class="animate-float-blob absolute -top-32 -left-32 size-[28rem] rounded-full bg-gold/8 blur-3xl"></div>
        <div class="animate-float-blob-slow absolute -bottom-32 -right-32 size-[32rem] rounded-full bg-gold/6 blur-3xl"></div>
      </div>

      <!-- Cercle décoratif tournant -->
      <div aria-hidden="true" class="pointer-events-none absolute top-12 right-12 hidden lg:block">
        <div class="animate-spin-slow size-40 rounded-full border border-dashed border-leaf/20"></div>
      </div>
      <div aria-hidden="true" class="pointer-events-none absolute bottom-16 left-16 hidden lg:block">
        <div class="animate-spin-slow size-24 rounded-full border border-dashed border-gold/20" style="animation-direction:reverse"></div>
      </div>

      <!-- Points décoratifs -->
      <div aria-hidden="true" class="pointer-events-none absolute top-24 right-1/4 hidden lg:grid grid-cols-3 gap-3">
        @for (n of [1,2,3,4,5,6,7,8,9]; track n) {
          <div class="size-1.5 rounded-full bg-forest/15"></div>
        }
      </div>

      <div class="relative container-page">

        <!-- Badge eyebrow animé -->
        <div class="animate-fade-in-up inline-flex items-center gap-3 rounded-full border border-gold/30 bg-white/80 px-5 py-2 shadow-sm backdrop-blur-sm">
          <span class="relative flex size-2">
            <span class="absolute inline-flex size-full animate-ping rounded-full bg-gold/60 opacity-75"></span>
            <span class="relative inline-flex size-2 rounded-full bg-gold"></span>
          </span>
          <svg class="size-4 text-gold" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 0 0-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 0 1 5.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 0 1 9.288 0"/>
          </svg>
          <span class="text-xs font-extrabold tracking-[0.2em] text-forest/80 uppercase">
            {{ 'programme.eyebrow' | translate: { year: site.settings()?.editionYear } }}
          </span>
        </div>

        <!-- Titre avec dégradé -->
        <h2 class="animate-fade-in-up mt-5 text-4xl font-black sm:text-5xl lg:text-6xl" style="animation-delay:100ms">
          <span class="bg-gradient-to-r from-forest via-forest-mid to-leaf bg-clip-text text-transparent">
            {{ 'speakers.title' | translate }}
          </span>
        </h2>

        <!-- Ligne animée -->
        <div class="animate-expand-width mt-4 h-1 rounded-full bg-gradient-to-r from-gold via-leaf to-forest" style="animation-delay:200ms"></div>

        <p class="animate-fade-in-up mt-5 max-w-xl text-lg text-ink/65" style="animation-delay:250ms">
          {{ 'programme.speakersHint' | translate }}
        </p>

        <!-- Grille speakers -->
        <div class="animate-fade-in-up mt-12" style="animation-delay:350ms">
          @if (speakers(); as list) {
            @if (list.length) {
              <!-- Compteur de speakers -->
              <div class="mb-8 flex items-center gap-3">
                <span class="rounded-full bg-forest px-4 py-1.5 text-sm font-extrabold text-white shadow-sm">
                  {{ list.length }} speaker{{ list.length > 1 ? 's' : '' }}
                </span>
                <div class="h-px flex-1 bg-gradient-to-r from-forest/20 to-transparent"></div>
              </div>
              <app-speaker-grid [speakers]="list" />
            } @else {
              <div class="flex flex-col items-center gap-4 py-20 text-center">
                <div class="flex size-20 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-black/5">
                  <svg class="size-10 text-forest/30" fill="currentColor" viewBox="0 0 24 24">
                    <circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0Z"/>
                  </svg>
                </div>
                <p class="text-lg font-semibold text-ink/60">{{ 'programme.empty' | translate }}</p>
                <a routerLink="/participer" [queryParams]="{ type: 'SPEAKER' }" class="btn-leaf mt-2">
                  {{ 'programme.applySpeaker' | translate }}
                </a>
              </div>
            }
          } @else {
            <!-- Skeleton de chargement -->
            <div class="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
              @for (n of [1,2,3,4,5,6,7,8]; track n) {
                <div class="animate-pulse">
                  <div class="aspect-square rounded-2xl bg-forest/8"></div>
                  <div class="mt-4 h-4 w-3/4 rounded bg-forest/8"></div>
                  <div class="mt-2 h-3 w-1/2 rounded bg-forest/5"></div>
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
