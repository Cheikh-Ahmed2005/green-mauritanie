import { Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { catchError, of, switchMap } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { LanguageService } from '../../core/language.service';
import { SiteService } from '../../core/site.service';
import { PageHeader } from '../../layout/page-header';
import { SpeakerGrid } from '../../shared/speaker-grid';

@Component({
  selector: 'app-programme',
  imports: [PageHeader, SpeakerGrid, TranslatePipe, RouterLink],
  styles: [`
    @keyframes floatOrb {
      0%,100% { transform: translateY(0) scale(1); }
      50%      { transform: translateY(-28px) scale(1.06); }
    }
    .orb-float   { animation: floatOrb 9s ease-in-out infinite; }
    .orb-float-r { animation: floatOrb 13s ease-in-out infinite reverse; }

    @keyframes shimmerText {
      0%   { background-position: -200% center; }
      100% { background-position: 200% center; }
    }
    .title-shimmer { background-size: 200% auto; animation: shimmerText 4s linear infinite; }

    @keyframes lineGrow {
      from { transform: scaleX(0); opacity: 0; }
      to   { transform: scaleX(1); opacity: 1; }
    }
    .stat-line { animation: lineGrow 1s cubic-bezier(0.22,1,0.36,1) both; transform-origin: left; }

    @keyframes cursorBlink {
      0%,100% { opacity: 1; }
      50%     { opacity: 0; }
    }
    .tw-cursor { animation: cursorBlink 0.7s ease-in-out infinite; margin-left: 1px; }
    .tw-cursor.hidden { display: none; }

    @keyframes skeletonPulse {
      0%,100% { opacity: 0.4; }
      50%     { opacity: 0.8; }
    }
    .skeleton { animation: skeletonPulse 1.6s ease-in-out infinite; }

    .wave-divider svg { display: block; }

    .section-number {
      font-size: 8rem; font-weight: 900; line-height: 1;
      letter-spacing: -0.05em;
      position: absolute; right: -1rem; top: 50%;
      transform: translateY(-50%);
      opacity: 0.04; pointer-events: none; user-select: none;
    }
  `],
  template: `
    <app-page-header
      [eyebrow]="twEyebrow()"
      [title]="twTitle()"
      bgImage="/programme-hero-bg.jpeg">
      <div class="mt-5 flex flex-wrap items-center gap-3">
        @if (twDates()) {
          <span class="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-white animate-fade-in-up"
                style="background: rgba(255,255,255,0.12); backdrop-filter:blur(8px); border:1px solid rgba(255,255,255,0.2);">
            <svg class="size-4 text-gold shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5"/>
            </svg>
            {{ twDates() }}<span class="tw-cursor" [class.hidden]="twDatesEnd()">|</span>
          </span>
        }
        @if (twVenue()) {
          <span class="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-white animate-fade-in-up"
                style="background: rgba(255,255,255,0.12); backdrop-filter:blur(8px); border:1px solid rgba(255,255,255,0.2);">
            <svg class="size-4 text-gold shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/>
              <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z"/>
            </svg>
            {{ twVenue() }}<span class="tw-cursor" [class.hidden]="twVenueEnd()">|</span>
          </span>
        }
      </div>
    </app-page-header>

    <!-- ════════════════════════════════════════════════════
         § 1  SPEAKERS — blanc/vert lumineux
    ════════════════════════════════════════════════════ -->
    <section class="relative overflow-hidden min-h-[500px]"
             style="background: linear-gradient(160deg, #ffffff 0%, #f0faf5 35%, #dcfce7 65%, #ffffff 100%);">

      <!-- Vague de transition depuis le header vert -->
      <div class="wave-divider absolute top-0 inset-x-0" style="height:90px; margin-top:-1px;">
        <svg viewBox="0 0 1440 90" preserveAspectRatio="none" style="width:100%; height:100%;" fill="#0e4d38">
          <path d="M0,45 C240,90 480,0 720,45 C960,90 1200,0 1440,45 L1440,0 L0,0 Z"/>
        </svg>
      </div>

      <!-- Orbes vert/or sur fond blanc -->
      <div aria-hidden="true" class="orb-float pointer-events-none absolute -top-40 -left-40 size-[45rem] rounded-full blur-3xl"
           style="background: radial-gradient(circle, rgba(18,183,106,0.18) 0%, transparent 65%);"></div>
      <div aria-hidden="true" class="orb-float-r pointer-events-none absolute -bottom-40 -right-40 size-[40rem] rounded-full blur-3xl"
           style="background: radial-gradient(circle, rgba(245,166,35,0.12) 0%, transparent 65%);"></div>
      <div aria-hidden="true" class="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[60rem] rounded-full blur-3xl"
           style="background: radial-gradient(circle, rgba(14,77,56,0.05) 0%, transparent 55%);"></div>

      <!-- Grille de points verts -->
      <div class="pointer-events-none absolute inset-0 opacity-[0.06]"
           style="background-image: radial-gradient(circle, #0e4d38 1px, transparent 1px); background-size: 32px 32px;"
           aria-hidden="true"></div>

      <!-- Cercles rotatifs -->
      <div aria-hidden="true" class="pointer-events-none absolute top-10 right-10 hidden sm:block">
        <div class="animate-spin-slow size-64 rounded-full border-[3px] border-dashed border-leaf/50"></div>
      </div>
      <div aria-hidden="true" class="pointer-events-none absolute top-10 right-10 hidden sm:block" style="padding:28px;">
        <div class="animate-spin-slow size-40 rounded-full border-2 border-gold/55" style="animation-direction:reverse; animation-duration:15s;"></div>
      </div>
      <div aria-hidden="true" class="pointer-events-none absolute bottom-14 left-14 hidden sm:block">
        <div class="animate-spin-slow size-48 rounded-full border-2 border-dashed border-forest/25" style="animation-duration:28s;"></div>
      </div>

      <!-- Grilles de points -->
      <div aria-hidden="true" class="pointer-events-none absolute top-20 right-1/4 hidden lg:grid grid-cols-5 gap-3.5">
        @for (n of [1,2,3,4,5,6,7,8,9,10]; track n) {
          <div class="size-1.5 rounded-full bg-leaf/25"></div>
        }
      </div>
      <div aria-hidden="true" class="pointer-events-none absolute bottom-20 left-1/4 hidden lg:grid grid-cols-4 gap-3">
        @for (n of [1,2,3,4,5,6,7,8]; track n) {
          <div class="size-2 rounded-full bg-gold/30"></div>
        }
      </div>

      <!-- Lignes premium haut/bas -->
      <div class="absolute top-0 inset-x-0 h-[2px]"
           style="background: linear-gradient(90deg, transparent, rgba(14,77,56,0.4) 30%, rgba(18,183,106,0.5) 70%, transparent);"></div>
      <div class="absolute bottom-0 inset-x-0 h-[2px]"
           style="background: linear-gradient(90deg, transparent, rgba(245,166,35,0.5) 30%, rgba(14,77,56,0.4) 70%, transparent);"></div>

      <span class="section-number text-forest" aria-hidden="true">01</span>

      <div class="relative container-page pt-28 pb-24">

        <!-- En-tête -->
        <div class="mb-12">
          <div class="animate-fade-in-up inline-flex items-center gap-2.5 rounded-full px-5 py-2.5 mb-5"
               style="background: rgba(18,183,106,0.1); border: 1px solid rgba(18,183,106,0.3);">
            <span class="relative flex size-2.5">
              <span class="absolute inline-flex size-full animate-ping rounded-full bg-leaf/60 opacity-75"></span>
              <span class="relative inline-flex size-2.5 rounded-full bg-leaf"></span>
            </span>
            <svg class="size-4 text-leaf" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 0 0-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 0 1 5.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 0 1 9.288 0"/>
            </svg>
            <span class="text-xs font-extrabold tracking-[0.28em] text-leaf uppercase">
              {{ 'programme.eyebrow' | translate: { year: site.settings()?.editionYear } }}
            </span>
          </div>

          <h2 class="animate-fade-in-up text-5xl font-black sm:text-6xl lg:text-[5rem] leading-[0.9]" style="animation-delay:80ms">
            <span class="title-shimmer"
                  style="background: linear-gradient(135deg, #0e4d38 0%, #1a6b50 35%, #12b76a 65%, #0e4d38 100%);
                         -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
              {{ 'speakers.title' | translate }}
            </span>
          </h2>
          <div class="stat-line mt-5 h-1.5 w-48 rounded-full"
               style="background: linear-gradient(90deg, #f5a623, #12b76a); animation-delay:250ms;"></div>
          <p class="animate-fade-in-up mt-5 max-w-2xl text-ink/60 text-lg" style="animation-delay:300ms;">
            {{ 'programme.speakersHint' | translate }}
          </p>
        </div>

        <!-- Contenu -->
        @if (speakers(); as list) {
          @if (list.length) {

            <!-- Compteur -->
            <div class="animate-fade-in-up mb-10 flex items-center gap-5" style="animation-delay:320ms;">
              <div class="inline-flex items-center gap-3 rounded-2xl px-6 py-3 shadow-md"
                   style="background: linear-gradient(135deg, #0e4d38, #1a6b50);">
                <span class="text-3xl font-black text-gold">{{ list.length }}</span>
                <div class="h-8 w-px bg-white/20"></div>
                <span class="text-xs font-bold tracking-[0.2em] text-white/80 uppercase">
                  Intervenant{{ list.length > 1 ? 's' : '' }}
                </span>
              </div>
              <div class="h-px flex-1" style="background: linear-gradient(90deg, rgba(14,77,56,0.2), transparent);"></div>
            </div>

            <app-speaker-grid [speakers]="list" />

          } @else {
            <!-- État vide -->
            <div class="flex flex-col items-center gap-6 py-24 text-center">
              <div class="relative flex size-24 items-center justify-center rounded-3xl"
                   style="background: rgba(14,77,56,0.08); border: 1px solid rgba(14,77,56,0.15);">
                <svg class="size-12 text-forest/30" fill="currentColor" viewBox="0 0 24 24">
                  <circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0Z"/>
                </svg>
              </div>
              <p class="text-xl font-semibold text-ink/50">{{ 'programme.empty' | translate }}</p>
              <a routerLink="/participer" [queryParams]="{ type: 'SPEAKER' }"
                 class="inline-flex items-center gap-2 rounded-2xl px-8 py-3.5 text-sm font-extrabold uppercase tracking-wider text-forest
                        shadow-xl transition-all duration-200 hover:-translate-y-0.5"
                 style="background: linear-gradient(135deg, #f5a623, #d48c0f); box-shadow: 0 8px 24px rgba(245,166,35,0.35);">
                {{ 'programme.applySpeaker' | translate }}
                <svg class="size-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6"/>
                </svg>
              </a>
            </div>
          }
        } @else {
          <!-- Skeleton loading -->
          <div class="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            @for (n of [1,2,3,4,5,6,7,8]; track n) {
              <div class="skeleton">
                <div class="aspect-square rounded-2xl bg-forest/8 rounded-2xl"></div>
                <div class="mt-4 h-5 w-3/4 rounded-lg bg-forest/6"></div>
                <div class="mt-2 h-4 w-1/2 rounded-lg bg-forest/5"></div>
              </div>
            }
          </div>
        }
      </div>
    </section>
  `,
})
export class Programme {
  private readonly api        = inject(ApiService);
  protected readonly site     = inject(SiteService);
  private readonly translate  = inject(TranslateService);
  private readonly language   = inject(LanguageService);
  private readonly destroyRef = inject(DestroyRef);

  private timers: ReturnType<typeof setTimeout>[] = [];

  // ── Signaux typewriter ──────────────────────────────────────────────────
  protected readonly twEyebrow  = signal('');
  protected readonly twTitle    = signal('');
  protected readonly twDates    = signal('');
  protected readonly twDatesEnd = signal(false);
  protected readonly twVenue    = signal('');
  protected readonly twVenueEnd = signal(false);

  protected readonly speakers = toSignal(
    this.site.content$.pipe(
      switchMap((c) => (c ? this.api.speakers(c.settings.editionYear) : of([]))),
      catchError(() => of([])),
    ),
  );

  constructor() {
    afterNextRender(() => {
      const s            = this.site.settings();
      const eyebrowText  = this.translate.instant('programme.eyebrow', { year: s?.editionYear ?? '' });
      const titleText    = this.translate.instant('programme.title');
      const datesText    = this.locField('dates');
      const venueText    = this.locField('venue');

      // Chaîne : eyebrow → titre → dates → lieu
      this.typeText(eyebrowText, 40, (v) => this.twEyebrow.set(v), () =>
        this.typeText(titleText, 52, (v) => this.twTitle.set(v), () =>
          this.typeText(datesText, 46, (v) => this.twDates.set(v), () => {
            this.twDatesEnd.set(true);
            this.typeText(venueText, 46, (v) => this.twVenue.set(v), () =>
              this.twVenueEnd.set(true)
            );
          })
        )
      );
    });

    this.destroyRef.onDestroy(() => {
      this.timers.forEach(t => clearTimeout(t));
    });
  }

  private locField(field: string): string {
    const s = this.site.settings() as Record<string, unknown> | undefined;
    if (!s) return '';
    const lang = this.language.current();
    const fr = (s[field + 'Fr'] as string) ?? '';
    const en = (s[field + 'En'] as string) ?? '';
    const ar = (s[field + 'Ar'] as string) ?? '';
    if (lang === 'ar' && ar?.trim()) return ar;
    if (lang === 'en' && en?.trim()) return en;
    return fr;
  }

  private typeText(
    text: string,
    speed: number,
    set: (v: string) => void,
    onComplete?: () => void,
  ): void {
    set('');
    let i = 0;
    const tick = () => {
      i++;
      set(text.slice(0, i));
      if (i < text.length) {
        this.timers.push(setTimeout(tick, speed));
      } else {
        onComplete?.();
      }
    };
    this.timers.push(setTimeout(tick, speed));
  }
}
