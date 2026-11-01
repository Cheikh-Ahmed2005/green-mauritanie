import { Component, DestroyRef, afterNextRender, effect, inject, input, signal, untracked } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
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
  styles: [`
    @keyframes floatOrb {
      0%,100% { transform: translateY(0) scale(1); }
      50%      { transform: translateY(-28px) scale(1.06); }
    }
    .orb-float   { animation: floatOrb 9s ease-in-out infinite; }
    .orb-float-r { animation: floatOrb 13s ease-in-out infinite reverse; }

    @keyframes lineGrow {
      from { transform: scaleX(0); opacity: 0; }
      to   { transform: scaleX(1); opacity: 1; }
    }
    .stat-line { animation: lineGrow 1s cubic-bezier(0.22,1,0.36,1) both; transform-origin: left; }

    .stat-card {
      position: relative;
      border-radius: 1.5rem;
      padding: 1.5rem 2rem;
      overflow: hidden;
      transition: transform 0.3s, box-shadow 0.3s;
    }
    .stat-card::before {
      content: '';
      position: absolute; inset: 0;
      border-radius: inherit;
      background: linear-gradient(135deg, rgba(255,255,255,0.12), rgba(255,255,255,0.03));
      pointer-events: none;
    }
    .stat-card:hover { transform: translateY(-4px); box-shadow: 0 20px 60px rgba(0,0,0,0.2); }

    @keyframes cursorBlink {
      0%,100% { opacity: 1; }
      50%     { opacity: 0; }
    }
    .tw-cursor { animation: cursorBlink 0.7s ease-in-out infinite; }
    .tw-cursor.done { display: none; }

    .wave-divider svg { display: block; }

    @keyframes shimmerText {
      0%   { background-position: -200% center; }
      100% { background-position: 200% center; }
    }
    .title-shimmer {
      background-size: 200% auto;
      animation: shimmerText 4s linear infinite;
    }

    .section-number {
      font-size: 8rem;
      font-weight: 900;
      line-height: 1;
      letter-spacing: -0.05em;
      position: absolute;
      right: -1rem;
      top: 50%;
      transform: translateY(-50%);
      opacity: 0.04;
      pointer-events: none;
      user-select: none;
    }
  `],
  template: `
    <app-page-header
      [eyebrow]="twEyebrow()"
      [title]="twTitle()"
      [bgImage]="year() === '2025' ? '/edition2025-bg.jpeg' : undefined">
      <span class="tw-cursor text-white text-5xl font-black" [class.done]="twTitleEnd()">|</span>
    </app-page-header>

    @if (data(); as d) {
      @if (!d.speakers.length && !d.partners.length && !d.photos.length) {
        <div class="container-page py-28 text-center">
          <div class="mx-auto size-16 rounded-2xl flex items-center justify-center mb-6"
               style="background: rgba(14,77,56,0.08); border: 1px solid rgba(14,77,56,0.15);">
            <svg class="size-8 text-forest/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"/>
            </svg>
          </div>
          <p class="text-xl text-ink/50 font-medium">{{ 'edition.empty' | translate }}</p>
        </div>
      }

      <!-- ════════════════════════════════════════════════════
           § 1  GALERIE — sable lumineux + accents émeraude
      ════════════════════════════════════════════════════ -->
      @if (d.photos.length) {
        <section id="edition-gallery-section" class="relative overflow-hidden"
                 style="background: linear-gradient(170deg, #f3f0e8 0%, #ffffff 35%, #edfaf3 75%, #f9f9f7 100%);">

          <!-- Transition depuis le header vert -->
          <div class="wave-divider absolute top-0 inset-x-0" style="height:90px; margin-top:-1px;">
            <svg viewBox="0 0 1440 90" preserveAspectRatio="none" style="width:100%; height:100%;" fill="#0e4d38">
              <path d="M0,45 C240,90 480,0 720,45 C960,90 1200,0 1440,45 L1440,0 L0,0 Z"/>
            </svg>
          </div>

          <!-- Orbes flottants -->
          <div aria-hidden="true" class="orb-float pointer-events-none absolute -top-20 -right-20 size-[32rem] rounded-full blur-3xl"
               style="background: radial-gradient(circle, rgba(18,183,106,0.14) 0%, transparent 70%);"></div>
          <div aria-hidden="true" class="orb-float-r pointer-events-none absolute -bottom-20 -left-20 size-[28rem] rounded-full blur-3xl"
               style="background: radial-gradient(circle, rgba(245,166,35,0.10) 0%, transparent 70%);"></div>

          <!-- Déco géométrique -->
          <div aria-hidden="true" class="pointer-events-none absolute top-24 left-8 hidden lg:block">
            <div class="animate-spin-slow size-52 rounded-full border-[3px] border-dashed border-leaf/60"></div>
          </div>
          <div aria-hidden="true" class="pointer-events-none absolute bottom-20 right-10 hidden lg:block">
            <div class="animate-spin-slow size-32 rounded-full border-2 border-gold/55" style="animation-direction:reverse; animation-duration:22s;"></div>
          </div>
          <!-- Grille de points -->
          <div aria-hidden="true" class="pointer-events-none absolute top-28 right-1/4 hidden lg:grid grid-cols-5 gap-3">
            @for (n of [1,2,3,4,5,6,7,8,9,10]; track n) {
              <div class="size-1.5 rounded-full bg-leaf/20"></div>
            }
          </div>
          <!-- Numéro décoratif -->
          <span class="section-number text-leaf/5" aria-hidden="true">01</span>

          <div class="relative container-page pt-28 pb-24">

            <!-- En-tête avec compteur -->
            <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-14">
              <div>
                <div class="animate-fade-in-up inline-flex items-center gap-2.5 rounded-full px-5 py-2.5 mb-5"
                     style="background: rgba(18,183,106,0.1); border: 1px solid rgba(18,183,106,0.3);">
                  <span class="relative flex size-2.5">
                    <span class="absolute inline-flex size-full animate-ping rounded-full bg-leaf/60 opacity-75"></span>
                    <span class="relative inline-flex size-2.5 rounded-full bg-leaf"></span>
                  </span>
                  <svg class="size-4 text-leaf" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"/>
                  </svg>
                  <span class="text-xs font-extrabold tracking-[0.28em] text-leaf uppercase">
                    {{ twGalleryTitle() }}<span class="tw-cursor text-leaf" [class.done]="twGalleryTitleEnd()">|</span>
                  </span>
                </div>
                <h2 class="text-5xl font-black sm:text-6xl lg:text-[5rem] leading-[0.9]">
                  <span class="title-shimmer"
                        style="background: linear-gradient(135deg, #0e4d38 0%, #1a6b50 30%, #12b76a 60%, #0e4d38 100%);
                               -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
                    {{ twGalleryTitle() }}
                  </span><span class="tw-cursor text-forest" [class.done]="twGalleryTitleEnd()">|</span>
                </h2>
                <div class="stat-line mt-5 h-1.5 w-48 rounded-full"
                     style="background: linear-gradient(90deg, #f5a623 0%, #12b76a 50%, #0e4d38 100%); animation-delay:250ms;"></div>
              </div>
              <!-- Compteur photos -->
              <div class="animate-fade-in-up flex-shrink-0 rounded-2xl px-6 py-4 text-right shadow-lg"
                   style="background: linear-gradient(135deg, #0e4d38, #1a6b50); animation-delay:200ms;">
                <p class="text-4xl font-black text-white">{{ d.photos.length }}</p>
                <p class="text-xs font-bold tracking-[0.2em] text-leaf uppercase mt-0.5">Photos</p>
              </div>
            </div>

            <div class="animate-fade-in-up" style="animation-delay:350ms">
              <app-photo-gallery [photos]="d.photos" />
            </div>
          </div>

          <!-- Vague de sortie -->
          <div class="wave-divider absolute bottom-0 inset-x-0" style="height:70px; margin-bottom:-1px;">
            <svg viewBox="0 0 1440 70" preserveAspectRatio="none" style="width:100%; height:100%;"
                 style="background:linear-gradient(145deg,#072d1e,#0e4d38);" fill="#072d1e">
              <path d="M0,35 C360,0 1080,70 1440,35 L1440,70 L0,70 Z"/>
            </svg>
          </div>
        </section>
      }

      <!-- ════════════════════════════════════════════════════
           § 2  SPEAKERS — forêt nocturne ultra-premium
      ════════════════════════════════════════════════════ -->
      @if (d.speakers.length) {
        <section id="edition-speakers-section" class="relative overflow-hidden"
                 style="background: linear-gradient(160deg, #072d1e 0%, #0e4d38 40%, #1a6b50 70%, #072d1e 100%);">

          <!-- Orbes lumineux profonds -->
          <div aria-hidden="true" class="orb-float pointer-events-none absolute -top-48 -left-48 size-[50rem] rounded-full blur-3xl"
               style="background: radial-gradient(circle, rgba(18,183,106,0.20) 0%, transparent 65%);"></div>
          <div aria-hidden="true" class="orb-float-r pointer-events-none absolute -bottom-48 -right-48 size-[50rem] rounded-full blur-3xl"
               style="background: radial-gradient(circle, rgba(245,166,35,0.15) 0%, transparent 65%);"></div>
          <div aria-hidden="true" class="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[60rem] rounded-full blur-3xl"
               style="background: radial-gradient(circle, rgba(26,107,80,0.12) 0%, transparent 55%);"></div>

          <!-- Anneaux concentriques -->
          <div aria-hidden="true" class="pointer-events-none absolute top-8 right-8 hidden lg:block">
            <div class="animate-spin-slow size-64 rounded-full border-[3px] border-dashed border-leaf/50"></div>
          </div>
          <div aria-hidden="true" class="pointer-events-none absolute top-8 right-8 hidden lg:block" style="padding:24px;">
            <div class="animate-spin-slow size-40 rounded-full border-2 border-gold/55" style="animation-direction:reverse; animation-duration:15s;"></div>
          </div>
          <div aria-hidden="true" class="pointer-events-none absolute bottom-12 left-12 hidden lg:block">
            <div class="animate-spin-slow size-48 rounded-full border-2 border-dashed border-white/35" style="animation-duration:28s;"></div>
          </div>

          <!-- Grilles de points -->
          <div aria-hidden="true" class="pointer-events-none absolute top-16 right-1/3 hidden lg:grid grid-cols-5 gap-3.5">
            @for (n of [1,2,3,4,5,6,7,8,9,10]; track n) {
              <div class="size-1.5 rounded-full bg-white/8"></div>
            }
          </div>
          <div aria-hidden="true" class="pointer-events-none absolute bottom-20 left-1/3 hidden lg:grid grid-cols-4 gap-3">
            @for (n of [1,2,3,4,5,6,7,8]; track n) {
              <div class="size-2 rounded-full bg-gold/12"></div>
            }
          </div>

          <!-- Lignes horizontales premium -->
          <div class="absolute top-0 inset-x-0 h-[2px]"
               style="background: linear-gradient(90deg, transparent 0%, rgba(245,166,35,0.5) 25%, rgba(18,183,106,0.5) 75%, transparent 100%);"></div>
          <div class="absolute bottom-0 inset-x-0 h-[2px]"
               style="background: linear-gradient(90deg, transparent 0%, rgba(18,183,106,0.4) 25%, rgba(245,166,35,0.4) 75%, transparent 100%);"></div>

          <!-- Numéro décoratif -->
          <span class="section-number text-white" aria-hidden="true">02</span>

          <div class="relative container-page py-28 lg:py-36">

            <!-- Bande stats en haut -->
            <div class="animate-fade-in-up mb-16 grid grid-cols-2 gap-4 sm:gap-6 max-w-sm">
              <div class="stat-card text-center" style="background: rgba(18,183,106,0.08); border: 1px solid rgba(18,183,106,0.2);">
                <p class="text-4xl font-black text-leaf">{{ year() }}</p>
                <p class="mt-1 text-xs font-bold tracking-[0.2em] text-white/50 uppercase">Édition</p>
              </div>
              <div class="stat-card text-center" style="background: rgba(245,166,35,0.06); border: 1px solid rgba(245,166,35,0.18);">
                <p class="text-4xl font-black text-gold">2j</p>
                <p class="mt-1 text-xs font-bold tracking-[0.2em] text-white/50 uppercase">Forum</p>
              </div>
            </div>

            <!-- En-tête -->
            <div class="mb-14">
              <div class="animate-fade-in-up inline-flex items-center gap-3 rounded-full px-5 py-2.5 mb-5"
                   style="background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.13);">
                <span class="relative flex size-2.5">
                  <span class="absolute inline-flex size-full animate-ping rounded-full bg-gold/70 opacity-75"></span>
                  <span class="relative inline-flex size-2.5 rounded-full bg-gold"></span>
                </span>
                <svg class="size-4 text-gold" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 0 0-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 0 1 5.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 0 1 9.288 0"/>
                </svg>
                <span class="text-xs font-extrabold tracking-[0.28em] text-gold uppercase">
                  {{ twSpeakersTitle() }}<span class="tw-cursor text-gold" [class.done]="twSpeakersTitleEnd()">|</span>
                </span>
              </div>
              <h2 class="text-5xl font-black sm:text-6xl lg:text-[5rem] leading-[0.9]">
                <span class="title-shimmer"
                      style="background: linear-gradient(135deg, #ffffff 0%, #d1fae5 35%, #f5a623 65%, #ffffff 100%);
                             -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
                  {{ twSpeakersTitle() }}
                </span><span class="tw-cursor text-white" [class.done]="twSpeakersTitleEnd()">|</span>
              </h2>
              <div class="stat-line mt-5 h-1.5 w-48 rounded-full"
                   style="background: linear-gradient(90deg, #f5a623, #12b76a); animation-delay:250ms;"></div>
            </div>

            <div class="animate-fade-in-up" style="animation-delay:350ms">
              <app-speaker-grid [speakers]="d.speakers" />
            </div>
          </div>
        </section>
      }

      <!-- ════════════════════════════════════════════════════
           § 3  PARTENAIRES — blanc luxe & or
      ════════════════════════════════════════════════════ -->
      @if (d.partners.length) {
        <section id="edition-partners-section" class="relative overflow-hidden"
                 style="background: linear-gradient(170deg, #ffffff 0%, #fefdf8 30%, #f0faf5 65%, #fafaf9 100%);">

          <!-- Transition depuis la section sombre -->
          <div class="wave-divider absolute top-0 inset-x-0" style="height:80px; margin-top:-1px;">
            <svg viewBox="0 0 1440 80" preserveAspectRatio="none" style="width:100%; height:100%;" fill="#072d1e">
              <path d="M0,40 C480,80 960,0 1440,40 L1440,0 L0,0 Z"/>
            </svg>
          </div>

          <!-- Bordure dorée en haut -->
          <div class="absolute top-0 inset-x-0 h-[3px]"
               style="background: linear-gradient(90deg, transparent 0%, #f5a623 25%, #12b76a 75%, transparent 100%);"></div>

          <!-- Orbes -->
          <div aria-hidden="true" class="orb-float pointer-events-none absolute -top-28 -right-28 size-[35rem] rounded-full blur-3xl"
               style="background: radial-gradient(circle, rgba(245,166,35,0.12) 0%, transparent 70%);"></div>
          <div aria-hidden="true" class="orb-float-r pointer-events-none absolute -bottom-28 -left-28 size-[32rem] rounded-full blur-3xl"
               style="background: radial-gradient(circle, rgba(18,183,106,0.09) 0%, transparent 70%);"></div>

          <!-- Motifs géométriques SVG -->
          <div aria-hidden="true" class="pointer-events-none absolute top-14 left-10 hidden lg:block" style="opacity:0.18;">
            <svg width="160" height="160" viewBox="0 0 160 160" fill="none">
              <polygon points="80,8 148,44 148,116 80,152 12,116 12,44" stroke="#f5a623" stroke-width="2" fill="none"/>
              <polygon points="80,28 128,56 128,104 80,132 32,104 32,56" stroke="#12b76a" stroke-width="1.5" fill="none"/>
              <polygon points="80,48 108,68 108,92 80,112 52,92 52,68" stroke="#0e4d38" stroke-width="1" fill="none"/>
            </svg>
          </div>
          <div aria-hidden="true" class="pointer-events-none absolute bottom-14 right-10 hidden lg:block" style="opacity:0.12;">
            <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
              <polygon points="60,6 110,33 110,87 60,114 10,87 10,33" stroke="#0e4d38" stroke-width="2" fill="none"/>
              <polygon points="60,22 94,42 94,78 60,98 26,78 26,42" stroke="#f5a623" stroke-width="1.5" fill="none"/>
            </svg>
          </div>

          <!-- Anneau rotatif -->
          <div aria-hidden="true" class="pointer-events-none absolute bottom-10 right-10 hidden lg:block">
            <div class="animate-spin-slow size-56 rounded-full border-[3px] border-dashed border-gold/55" style="animation-direction:reverse; animation-duration:28s;"></div>
          </div>
          <div aria-hidden="true" class="pointer-events-none absolute top-24 left-1/4 hidden lg:grid grid-cols-5 gap-3">
            @for (n of [1,2,3,4,5,6,7,8,9,10]; track n) {
              <div class="size-1.5 rounded-full bg-forest/10"></div>
            }
          </div>

          <!-- Numéro décoratif -->
          <span class="section-number text-forest" aria-hidden="true">03</span>

          <div class="relative container-page pt-28 pb-24">

            <!-- En-tête centré luxueux -->
            <div class="mb-16 text-center">
              <div class="animate-fade-in-up inline-flex items-center gap-3 rounded-full px-5 py-2.5 mb-5 shadow-md"
                   style="background: rgba(245,166,35,0.08); border: 1px solid rgba(245,166,35,0.35);">
                <span class="relative flex size-2.5">
                  <span class="absolute inline-flex size-full animate-ping rounded-full bg-gold/60 opacity-75"></span>
                  <span class="relative inline-flex size-2.5 rounded-full bg-gold"></span>
                </span>
                <svg class="size-4 text-forest" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="m11 17 2 2a1 1 0 1 0 3-3M14 14l2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3M3 4h8"/>
                </svg>
                <span class="text-xs font-extrabold tracking-[0.28em] text-forest uppercase">
                  {{ twPartnersTitle() }}<span class="tw-cursor text-forest" [class.done]="twPartnersTitleEnd()">|</span>
                </span>
              </div>

              <h2 class="text-5xl font-black sm:text-6xl lg:text-[5rem] leading-[0.9]">
                <span class="title-shimmer"
                      style="background: linear-gradient(135deg, #f5a623 0%, #0e4d38 35%, #12b76a 65%, #f5a623 100%);
                             -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
                  {{ twPartnersTitle() }}
                </span>
              </h2>

              <div class="stat-line mx-auto mt-5 h-1.5 w-48 rounded-full"
                   style="background: linear-gradient(90deg, transparent, #f5a623 40%, #12b76a 60%, transparent); animation-delay:250ms; transform-origin: center;"></div>

              <!-- Sous-titre -->
              <p class="mt-5 text-ink/45 text-base font-medium max-w-lg mx-auto min-h-[1.5em]">
                {{ twPartnersSubtitle() }}<span class="tw-cursor text-ink/45" [class.done]="twPartnersSubtitleEnd()">|</span>
              </p>

              <!-- Compteur partenaires -->
              <div class="animate-fade-in-up inline-flex items-center gap-4 mt-6 rounded-2xl px-8 py-4 shadow-xl"
                   style="background: linear-gradient(135deg, #0e4d38, #1a6b50); animation-delay:380ms;">
                <span class="text-4xl font-black text-gold">{{ d.partners.length }}</span>
                <div class="h-8 w-px bg-white/20"></div>
                <span class="text-sm font-bold tracking-[0.15em] text-white/80 uppercase">{{ twPartnersLabel() }}<span class="tw-cursor text-white/60" [class.done]="twPartnersSubtitleEnd()">|</span></span>
              </div>
            </div>

            <div class="animate-fade-in-up" style="animation-delay:400ms">
              <app-partner-logos [partners]="d.partners" />
            </div>
          </div>

          <!-- Bas de page décoratif -->
          <div class="absolute bottom-0 inset-x-0 h-[2px]"
               style="background: linear-gradient(90deg, transparent, rgba(14,77,56,0.3) 30%, rgba(245,166,35,0.3) 70%, transparent);"></div>
        </section>
      }
    }
  `,
})
export class Edition {
  private readonly api        = inject(ApiService);
  private readonly translate  = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);

  /** Paramètre de route :year */
  readonly year = input.required<string>();

  private timers: ReturnType<typeof setTimeout>[] = [];

  // ── Signaux typewriter header ──────────────────────────────────────────
  protected readonly twEyebrow  = signal('');
  protected readonly twEyebrowEnd = signal(false);
  protected readonly twTitle    = signal('');
  protected readonly twTitleEnd = signal(false);

  // ── Signaux typewriter §01 Galerie ───────────────────────────────────
  protected readonly twGalleryTitle    = signal('');
  protected readonly twGalleryTitleEnd = signal(false);

  private galleryObsSetup = false;

  // ── Signaux typewriter §02 Speakers ──────────────────────────────────
  protected readonly twSpeakersTitle    = signal('');
  protected readonly twSpeakersTitleEnd = signal(false);

  private speakersObsSetup = false;

  // ── Signaux typewriter §03 Partenaires ────────────────────────────────
  protected readonly twPartnersTitle       = signal('');
  protected readonly twPartnersTitleEnd    = signal(false);
  protected readonly twPartnersSubtitle    = signal('');
  protected readonly twPartnersSubtitleEnd = signal(false);
  protected readonly twPartnersLabel       = signal('');

  private partnersObsSetup = false;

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

  constructor() {
    // ── Typewriter header (eyebrow → titre) ───────────────────────────
    afterNextRender(() => {
      const eyebrowText = this.translate.instant('edition.eyebrow');
      const titleText   = this.translate.instant('edition.title', { year: this.year() });

      this.typeText(eyebrowText, 40, (v) => this.twEyebrow.set(v), () => {
        this.twEyebrowEnd.set(true);
        this.typeText(titleText, 52, (v) => this.twTitle.set(v), () =>
          this.twTitleEnd.set(true)
        );
      });
    });

    // ── Typewriter §01 Galerie (scroll-triggered) ─────────────────────
    effect(() => {
      const d = this.data();
      if (!d?.photos.length || this.galleryObsSetup) return;
      this.galleryObsSetup = true;

      untracked(() => {
        setTimeout(() => {
          const el = document.getElementById('edition-gallery-section');
          if (!el) return;
          const io = new IntersectionObserver((entries) => {
            if (!entries[0].isIntersecting) return;
            io.disconnect();

            const titleText = this.translate.instant('media.gallery');
            this.typeText(titleText, 50, (v) => this.twGalleryTitle.set(v), () =>
              this.twGalleryTitleEnd.set(true)
            );
          }, { threshold: 0.08 });

          io.observe(el);
          this.destroyRef.onDestroy(() => io.disconnect());
        }, 0);
      });
    });

    // ── Typewriter §02 Speakers (scroll-triggered) ────────────────────
    effect(() => {
      const d = this.data();
      if (!d?.speakers.length || this.speakersObsSetup) return;
      this.speakersObsSetup = true;

      untracked(() => {
        setTimeout(() => {
          const el = document.getElementById('edition-speakers-section');
          if (!el) return;
          const io = new IntersectionObserver((entries) => {
            if (!entries[0].isIntersecting) return;
            io.disconnect();

            const titleText = this.translate.instant('speakers.title');
            this.typeText(titleText, 48, (v) => this.twSpeakersTitle.set(v), () =>
              this.twSpeakersTitleEnd.set(true)
            );
          }, { threshold: 0.08 });

          io.observe(el);
          this.destroyRef.onDestroy(() => io.disconnect());
        }, 0);
      });
    });

    // ── Typewriter §03 Partenaires (scroll-triggered) ─────────────────
    effect(() => {
      const d = this.data();
      if (!d?.partners.length || this.partnersObsSetup) return;
      this.partnersObsSetup = true;

      untracked(() => {
        setTimeout(() => {
          const el = document.getElementById('edition-partners-section');
          if (!el) return;
          const io = new IntersectionObserver((entries) => {
            if (!entries[0].isIntersecting) return;
            io.disconnect();

            const titleText    = this.translate.instant('partners.title');
            const subtitleText = `Ils font confiance à Green Mauritania ${this.year()}`;
            const labelText    = 'Partenaires';

            this.typeText(titleText, 45, (v) => this.twPartnersTitle.set(v), () => {
              this.twPartnersTitleEnd.set(true);
              this.typeText(subtitleText, 18, (v) => this.twPartnersSubtitle.set(v), () => {
                this.twPartnersSubtitleEnd.set(true);
                this.typeText(labelText, 55, (v) => this.twPartnersLabel.set(v));
              });
            });
          }, { threshold: 0.08 });

          io.observe(el);
          this.destroyRef.onDestroy(() => io.disconnect());
        }, 0);
      });
    });

    this.destroyRef.onDestroy(() => {
      this.timers.forEach(t => clearTimeout(t));
    });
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
