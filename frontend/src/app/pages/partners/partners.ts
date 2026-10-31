import { Component, DestroyRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { catchError, of } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { LinesPipe } from '../../core/lines.pipe';
import { LocPipe } from '../../core/loc.pipe';
import { SiteService } from '../../core/site.service';
import { PartnerLogos } from '../../shared/partner-logos';

@Component({
  selector: 'app-partners',
  imports: [PartnerLogos, TranslatePipe, LocPipe, LinesPipe, RouterLink],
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

    .pack-card {
      transition: transform 0.35s cubic-bezier(0.22,1,0.36,1), box-shadow 0.35s ease;
    }
    .pack-card:hover { transform: translateY(-6px); }

    .section-number {
      font-size: 8rem; font-weight: 900; line-height: 1;
      letter-spacing: -0.05em;
      position: absolute; right: -1rem; top: 50%;
      transform: translateY(-50%);
      opacity: 0.04; pointer-events: none; user-select: none;
    }
  `],
  template: `

    <!-- ════════════════════════════════════════════════════
         HEADER — photo + cercles + overlay léger
    ════════════════════════════════════════════════════ -->
    <section class="relative overflow-hidden bg-forest py-24 text-white sm:py-32 lg:py-40">
      <div class="absolute inset-0 bg-cover bg-center bg-no-repeat" style="background-image: url('/partenaires-bg.jpeg')"></div>
      <div class="absolute inset-0" style="background: linear-gradient(135deg, rgba(7,45,30,0.60) 0%, rgba(14,77,56,0.45) 50%, rgba(7,45,30,0.65) 100%);"></div>

      <!-- Orbes flottants -->
      <div class="orb-float pointer-events-none absolute -top-20 -right-20 size-[30rem] rounded-full blur-3xl"
           style="background: radial-gradient(circle, rgba(245,166,35,0.18) 0%, transparent 70%);" aria-hidden="true"></div>
      <div class="orb-float-r pointer-events-none absolute -bottom-20 -left-20 size-[28rem] rounded-full blur-3xl"
           style="background: radial-gradient(circle, rgba(18,183,106,0.15) 0%, transparent 70%);" aria-hidden="true"></div>

      <!-- Cercles rotatifs visibles -->
      <div class="pointer-events-none absolute top-10 right-10 hidden sm:block" aria-hidden="true">
        <div class="animate-spin-slow size-56 rounded-full border-[3px] border-dashed border-gold/50"></div>
      </div>
      <div class="pointer-events-none absolute top-10 right-10 hidden sm:block" style="padding:24px;" aria-hidden="true">
        <div class="animate-spin-slow size-32 rounded-full border-2 border-leaf/55" style="animation-direction:reverse; animation-duration:15s;"></div>
      </div>
      <div class="pointer-events-none absolute bottom-12 left-12 hidden sm:block" aria-hidden="true">
        <div class="animate-spin-slow size-44 rounded-full border-2 border-dashed border-white/30" style="animation-duration:25s;"></div>
      </div>

      <!-- Lignes premium -->
      <div class="absolute top-0 inset-x-0 h-[2px]" style="background: linear-gradient(90deg, transparent, rgba(245,166,35,0.5) 30%, rgba(18,183,106,0.5) 70%, transparent);"></div>
      <div class="absolute bottom-0 inset-x-0 h-[2px]" style="background: linear-gradient(90deg, transparent, rgba(18,183,106,0.4) 30%, rgba(245,166,35,0.4) 70%, transparent);"></div>

      <!-- Grille de points -->
      <div class="pointer-events-none absolute top-20 left-1/4 hidden lg:grid grid-cols-4 gap-3" aria-hidden="true">
        @for (n of [1,2,3,4,5,6,7,8]; track n) {
          <div class="size-1.5 rounded-full bg-white/15"></div>
        }
      </div>

      <div class="container-page relative">
        <!-- Icône -->
        <div class="animate-fade-in-up mb-8 inline-flex size-16 items-center justify-center rounded-2xl animate-soft-pulse sm:size-20"
             style="background: rgba(245,166,35,0.15); border: 1px solid rgba(245,166,35,0.3);">
          <svg class="size-8 text-gold sm:size-10" fill="none" stroke="currentColor" stroke-width="1.8"
               stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
            <path d="m11 17 2 2a1 1 0 1 0 3-3"/>
            <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/>
            <path d="m21 3 1 11h-1"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>
          </svg>
        </div>

        <p class="text-xs font-extrabold tracking-[0.35em] text-gold uppercase min-h-[1em]">
          {{ twEyebrow() }}<span class="tw-cursor text-gold" [class.hidden]="twEyebrowEnd()">|</span>
        </p>
        <h1 class="mt-4 text-5xl font-black leading-tight sm:text-6xl lg:text-7xl min-h-[1.2em]">
          <span class="title-shimmer"
                style="background: linear-gradient(135deg, #fff 0%, #d1fae5 40%, #f5a623 70%, #fff 100%);
                       -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
            {{ twTitle() }}
          </span><span class="tw-cursor text-white" [class.hidden]="twTitleEnd()">|</span>
        </h1>
        <div class="stat-line mt-5 h-1.5 w-40 rounded-full sm:w-56"
             style="background: linear-gradient(90deg, #f5a623, #12b76a); animation-delay:350ms;"></div>
        <p class="mt-6 max-w-3xl text-lg leading-relaxed text-white/80 sm:text-xl min-h-[1.5em]">
          {{ twIntro() }}<span class="tw-cursor text-white/60" [class.hidden]="twIntroEnd()">|</span>
        </p>
      </div>
    </section>

    <!-- ════════════════════════════════════════════════════
         § 1  LOGOS — fond blanc luxueux
    ════════════════════════════════════════════════════ -->
    <section class="relative overflow-hidden"
             style="background: linear-gradient(170deg, #ffffff 0%, #fefdf8 35%, #f0faf5 70%, #fafaf9 100%);">

      <!-- Transition depuis header -->
      <div class="absolute top-0 inset-x-0" style="height:80px; margin-top:-1px;">
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" style="width:100%; height:100%; display:block;" fill="#072d1e">
          <path d="M0,40 C480,80 960,0 1440,40 L1440,0 L0,0 Z"/>
        </svg>
      </div>

      <!-- Bordure dorée -->
      <div class="absolute top-0 inset-x-0 h-[3px]" style="background: linear-gradient(90deg, transparent, #f5a623 25%, #12b76a 75%, transparent);"></div>

      <!-- Orbes -->
      <div class="orb-float pointer-events-none absolute -top-24 -right-24 size-[32rem] rounded-full blur-3xl"
           style="background: radial-gradient(circle, rgba(245,166,35,0.10) 0%, transparent 70%);" aria-hidden="true"></div>
      <div class="orb-float-r pointer-events-none absolute -bottom-24 -left-24 size-[28rem] rounded-full blur-3xl"
           style="background: radial-gradient(circle, rgba(18,183,106,0.08) 0%, transparent 70%);" aria-hidden="true"></div>

      <!-- Cercles rotatifs -->
      <div class="pointer-events-none absolute top-16 left-8 hidden sm:block" aria-hidden="true">
        <div class="animate-spin-slow size-52 rounded-full border-[3px] border-dashed border-leaf/50"></div>
      </div>
      <div class="pointer-events-none absolute bottom-16 right-8 hidden sm:block" aria-hidden="true">
        <div class="animate-spin-slow size-36 rounded-full border-2 border-gold/55" style="animation-direction:reverse; animation-duration:20s;"></div>
      </div>

      <!-- Motifs hexagonaux -->
      <div class="pointer-events-none absolute top-12 right-12 hidden lg:block" style="opacity:0.15;" aria-hidden="true">
        <svg width="140" height="140" viewBox="0 0 140 140" fill="none">
          <polygon points="70,7 129,40 129,100 70,133 11,100 11,40" stroke="#f5a623" stroke-width="2" fill="none"/>
          <polygon points="70,25 111,48 111,92 70,115 29,92 29,48" stroke="#12b76a" stroke-width="1.5" fill="none"/>
        </svg>
      </div>
      <div class="pointer-events-none absolute bottom-12 left-12 hidden lg:block" style="opacity:0.12;" aria-hidden="true">
        <svg width="100" height="100" viewBox="0 0 100 100" fill="none">
          <polygon points="50,5 92,27 92,73 50,95 8,73 8,27" stroke="#0e4d38" stroke-width="2" fill="none"/>
        </svg>
      </div>

      <!-- Grille de points -->
      <div class="pointer-events-none absolute top-28 left-1/4 hidden lg:grid grid-cols-5 gap-3" aria-hidden="true">
        @for (n of [1,2,3,4,5,6,7,8,9,10]; track n) {
          <div class="size-1.5 rounded-full bg-forest/10"></div>
        }
      </div>

      <span class="section-number text-forest" aria-hidden="true">01</span>

      <div class="relative container-page pt-28 pb-24">

        <!-- En-tête -->
        <div class="mb-14 text-center">
          <div class="animate-fade-in-up inline-flex items-center gap-2.5 rounded-full px-5 py-2.5 mb-5"
               style="background: rgba(245,166,35,0.08); border: 1px solid rgba(245,166,35,0.3);">
            <span class="relative flex size-2.5">
              <span class="absolute inline-flex size-full animate-ping rounded-full bg-gold/60 opacity-75"></span>
              <span class="relative inline-flex size-2.5 rounded-full bg-gold"></span>
            </span>
            <span class="text-xs font-extrabold tracking-[0.28em] text-forest uppercase">{{ 'partners.title' | translate }}</span>
          </div>
          <h2 class="animate-fade-in-up text-4xl font-black sm:text-5xl lg:text-6xl leading-none" style="animation-delay:80ms">
            <span style="background: linear-gradient(135deg, #f5a623 0%, #0e4d38 40%, #12b76a 80%);
                         -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
              Ils nous font confiance
            </span>
          </h2>
          <div class="mx-auto mt-4 h-1.5 w-40 rounded-full stat-line"
               style="background: linear-gradient(90deg, transparent, #f5a623 40%, #12b76a 60%, transparent); transform-origin: center; animation-delay:200ms;"></div>
        </div>

        @if (partners(); as list) {
          @if (list.length) {
            <!-- Cadre avec coins dorés premium -->
            <div class="relative rounded-3xl p-6 sm:p-10 lg:p-14"
                 style="background: rgba(255,255,255,0.8); backdrop-filter: blur(12px);
                        border: 1px solid rgba(245,166,35,0.2);
                        box-shadow: 0 8px 48px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.9);">
              <!-- Coins dorés -->
              <span class="pointer-events-none absolute top-0 left-0 block size-8 border-t-2 border-l-2 border-gold/60 rounded-tl-3xl -translate-x-px -translate-y-px" aria-hidden="true"></span>
              <span class="pointer-events-none absolute top-0 right-0 block size-8 border-t-2 border-r-2 border-gold/60 rounded-tr-3xl translate-x-px -translate-y-px" aria-hidden="true"></span>
              <span class="pointer-events-none absolute bottom-0 left-0 block size-8 border-b-2 border-l-2 border-gold/60 rounded-bl-3xl -translate-x-px translate-y-px" aria-hidden="true"></span>
              <span class="pointer-events-none absolute bottom-0 right-0 block size-8 border-b-2 border-r-2 border-gold/60 rounded-br-3xl translate-x-px translate-y-px" aria-hidden="true"></span>
              <app-partner-logos [partners]="list" />
            </div>
          } @else {
            <p class="text-center text-ink/50 py-16 text-lg">{{ 'partners.empty' | translate }}</p>
          }
        }
      </div>
    </section>

    <!-- ════════════════════════════════════════════════════
         § 2  PACKAGES — forêt sombre premium
    ════════════════════════════════════════════════════ -->
    @if (packages().length) {
      <section class="relative overflow-hidden"
               style="background: linear-gradient(160deg, #072d1e 0%, #0e4d38 45%, #1a6b50 70%, #072d1e 100%);">

        <!-- Orbes -->
        <div class="orb-float pointer-events-none absolute -top-40 -left-40 size-[45rem] rounded-full blur-3xl"
             style="background: radial-gradient(circle, rgba(18,183,106,0.18) 0%, transparent 65%);" aria-hidden="true"></div>
        <div class="orb-float-r pointer-events-none absolute -bottom-40 -right-40 size-[40rem] rounded-full blur-3xl"
             style="background: radial-gradient(circle, rgba(245,166,35,0.13) 0%, transparent 65%);" aria-hidden="true"></div>

        <!-- Cercles rotatifs -->
        <div class="pointer-events-none absolute top-10 right-10 hidden sm:block" aria-hidden="true">
          <div class="animate-spin-slow size-64 rounded-full border-[3px] border-dashed border-leaf/50"></div>
        </div>
        <div class="pointer-events-none absolute top-10 right-10 hidden sm:block" style="padding:28px;" aria-hidden="true">
          <div class="animate-spin-slow size-40 rounded-full border-2 border-gold/55" style="animation-direction:reverse; animation-duration:15s;"></div>
        </div>
        <div class="pointer-events-none absolute bottom-12 left-12 hidden sm:block" aria-hidden="true">
          <div class="animate-spin-slow size-48 rounded-full border-2 border-dashed border-white/30" style="animation-duration:28s;"></div>
        </div>

        <!-- Grille de points -->
        <div class="pointer-events-none absolute top-20 right-1/4 hidden lg:grid grid-cols-5 gap-3.5" aria-hidden="true">
          @for (n of [1,2,3,4,5,6,7,8,9,10]; track n) {
            <div class="size-1.5 rounded-full bg-white/10"></div>
          }
        </div>

        <!-- Lignes premium -->
        <div class="absolute top-0 inset-x-0 h-[2px]" style="background: linear-gradient(90deg, transparent, rgba(245,166,35,0.5) 25%, rgba(18,183,106,0.5) 75%, transparent);"></div>
        <div class="absolute bottom-0 inset-x-0 h-[2px]" style="background: linear-gradient(90deg, transparent, rgba(18,183,106,0.4) 25%, rgba(245,166,35,0.4) 75%, transparent);"></div>

        <span class="section-number text-white" aria-hidden="true">02</span>

        <div class="relative container-page py-24 lg:py-32">

          <!-- En-tête -->
          <div class="mb-14 text-center">
            <div class="animate-fade-in-up inline-flex items-center gap-3 rounded-full px-5 py-2.5 mb-5"
                 style="background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.13);">
              <span class="relative flex size-2.5">
                <span class="absolute inline-flex size-full animate-ping rounded-full bg-gold/70 opacity-75"></span>
                <span class="relative inline-flex size-2.5 rounded-full bg-gold"></span>
              </span>
              <span class="text-xs font-extrabold tracking-[0.28em] text-gold uppercase">{{ 'sponsorship.eyebrow' | translate }}</span>
            </div>
            <h2 class="animate-fade-in-up text-4xl font-black sm:text-5xl lg:text-6xl leading-none" style="animation-delay:80ms">
              <span style="background: linear-gradient(135deg, #fff 0%, #d1fae5 40%, #f5a623 80%);
                           -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
                {{ 'sponsorship.title' | translate }}
              </span>
            </h2>
            <div class="mx-auto mt-4 h-1.5 w-40 rounded-full stat-line"
                 style="background: linear-gradient(90deg, transparent, #f5a623 40%, #12b76a 60%, transparent); transform-origin: center; animation-delay:200ms;"></div>
            <p class="animate-fade-in-up mt-5 max-w-xl mx-auto text-white/60 text-base" style="animation-delay:280ms">
              {{ 'sponsorship.intro' | translate }}
            </p>
          </div>

          <!-- Grille packages -->
          <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            @for (pack of packages(); track pack.id; let i = $index) {
              <article class="pack-card animate-fade-in-up flex flex-col rounded-3xl overflow-hidden"
                       [style.animation-delay]="i * 100 + 'ms'"
                       [style]="pack.highlighted
                         ? 'background: linear-gradient(145deg, #f5a623, #d48c0f); box-shadow: 0 16px 48px rgba(245,166,35,0.35);'
                         : 'background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.12); box-shadow: 0 8px 32px rgba(0,0,0,0.2);'">

                <!-- Bande colorée en haut -->
                <div class="h-1.5 w-full"
                     [style]="pack.highlighted
                       ? 'background: linear-gradient(90deg, #fff, rgba(255,255,255,0.5));'
                       : 'background: linear-gradient(90deg, #12b76a, #f5a623);'"></div>

                <div class="flex flex-col flex-1 p-7 sm:p-8">
                  @if (pack.highlighted) {
                    <span class="mb-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 text-xs font-bold text-white">
                      <svg class="size-3.5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                      </svg>
                      Recommandé
                    </span>
                  }
                  <h3 class="text-2xl font-extrabold"
                      [style]="pack.highlighted ? 'color:#072d1e;' : 'color:#fff;'">
                    {{ pack.name }}
                  </h3>
                  @if (pack.price) {
                    <p class="mt-1 text-lg font-black"
                       [style]="pack.highlighted ? 'color:rgba(7,45,30,0.8);' : 'color:#f5a623;'">
                      {{ pack.price }}
                    </p>
                  }

                  <div class="my-5 h-px"
                       [style]="pack.highlighted ? 'background:rgba(7,45,30,0.2);' : 'background:rgba(255,255,255,0.1);'"></div>

                  <ul class="flex-1 space-y-3">
                    @for (benefit of pack | loc: 'benefits' | lines; track $index) {
                      <li class="flex gap-3 text-sm">
                        <svg class="mt-0.5 size-4 shrink-0 flex-shrink-0"
                             [style]="pack.highlighted ? 'color:rgba(7,45,30,0.7);' : 'color:#12b76a;'"
                             fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="m5 13 4 4L19 7"/>
                        </svg>
                        <span [style]="pack.highlighted ? 'color:rgba(7,45,30,0.85);' : 'color:rgba(255,255,255,0.75);'">
                          {{ benefit }}
                        </span>
                      </li>
                    }
                  </ul>

                  @if (sponsorOpen()) {
                    <a routerLink="/participer" [queryParams]="{ type: 'SPONSOR', package: pack.name }"
                       class="mt-8 inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-extrabold uppercase tracking-wider transition-all duration-200 hover:-translate-y-0.5"
                       [style]="pack.highlighted
                         ? 'background:rgba(7,45,30,0.85); color:#f5a623; box-shadow:0 4px 16px rgba(0,0,0,0.2);'
                         : 'background:linear-gradient(135deg,#f5a623,#d48c0f); color:#072d1e; box-shadow:0 4px 20px rgba(245,166,35,0.35);'">
                      {{ 'sponsorship.cta' | translate }}
                      <svg class="size-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6"/>
                      </svg>
                    </a>
                  }
                </div>
              </article>
            }
          </div>
        </div>
      </section>
    }
  `,
})
export class Partners {
  private readonly site       = inject(SiteService);
  private readonly translate  = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);

  private timers: ReturnType<typeof setTimeout>[] = [];

  // ── Signaux typewriter header ──────────────────────────────────────────
  protected readonly twEyebrow   = signal('');
  protected readonly twEyebrowEnd = signal(false);
  protected readonly twTitle     = signal('');
  protected readonly twTitleEnd  = signal(false);
  protected readonly twIntro     = signal('');
  protected readonly twIntroEnd  = signal(false);

  protected readonly partners    = toSignal(inject(ApiService).partners().pipe(catchError(() => of([]))));
  protected readonly packages    = computed(() => this.site.content()?.sponsorPackages ?? []);
  protected readonly sponsorOpen = computed(() =>
    (this.site.content()?.participationOptions ?? []).some((o) => o.type === 'SPONSOR'),
  );

  constructor() {
    afterNextRender(() => {
      const eyebrowText = this.translate.instant('partners.eyebrow');
      const titleText   = this.translate.instant('partners.title');
      const introText   = this.translate.instant('partners.intro');

      // Chaîne : eyebrow → titre → intro
      this.typeText(eyebrowText, 38, (v) => this.twEyebrow.set(v), () => {
        this.twEyebrowEnd.set(true);
        this.typeText(titleText, 50, (v) => this.twTitle.set(v), () => {
          this.twTitleEnd.set(true);
          this.typeText(introText, 14, (v) => this.twIntro.set(v), () =>
            this.twIntroEnd.set(true)
          );
        });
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
