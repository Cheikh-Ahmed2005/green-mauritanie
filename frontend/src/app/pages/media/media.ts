import { Component, DestroyRef, afterNextRender, computed, inject, signal, untracked } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { catchError, filter, of, switchMap } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { LocPipe } from '../../core/loc.pipe';
import { SiteService } from '../../core/site.service';
import { UploadUrlPipe } from '../../core/upload-url.pipe';
import { PageHeader } from '../../layout/page-header';
import { PhotoGallery } from '../../shared/photo-gallery';

@Component({
  selector: 'app-media',
  imports: [PageHeader, PhotoGallery, TranslatePipe, RouterLink, LocPipe, UploadUrlPipe],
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
      from { transform: scaleX(0); opacity:0; }
      to   { transform: scaleX(1); opacity:1; }
    }
    .stat-line { animation: lineGrow 1s cubic-bezier(0.22,1,0.36,1) both; transform-origin: left; }

    @keyframes cursorBlink {
      0%,100% { opacity: 1; }
      50%     { opacity: 0; }
    }
    .tw-cursor { animation: cursorBlink 0.7s ease-in-out infinite; }
    .tw-cursor.done { display: none; }

    .article-card {
      transition: transform 0.4s cubic-bezier(0.22,1,0.36,1), box-shadow 0.4s ease;
    }
    .article-card:hover { transform: translateY(-6px); }

    .section-number {
      font-size: 8rem; font-weight: 900; line-height: 1;
      letter-spacing: -0.05em;
      position: absolute; right: -1rem; top: 50%;
      transform: translateY(-50%);
      opacity: 0.04; pointer-events: none; user-select: none;
    }
  `],
  template: `
    <app-page-header [title]="twTitle()" bgImage="/media-bg.png">
      <span class="tw-cursor text-white text-5xl font-black" [class.done]="twTitleEnd()">|</span>
    </app-page-header>

    <!-- ════════════════════════════════════════════════════
         § 1  ACTUALITÉS — sable lumineux + accents verts
    ════════════════════════════════════════════════════ -->
    <section class="relative overflow-hidden min-h-[500px]"
             style="background: linear-gradient(170deg, #f3f0e8 0%, #ffffff 35%, #edfaf3 75%, #f9f9f7 100%);">

      <!-- Transition depuis header vert -->
      <div class="absolute top-0 inset-x-0" style="height:90px; margin-top:-1px;">
        <svg viewBox="0 0 1440 90" preserveAspectRatio="none" style="width:100%; height:100%; display:block;" fill="#0e4d38">
          <path d="M0,45 C240,90 480,0 720,45 C960,90 1200,0 1440,45 L1440,0 L0,0 Z"/>
        </svg>
      </div>

      <!-- Orbes flottants -->
      <div aria-hidden="true" class="orb-float pointer-events-none absolute -top-20 -left-20 size-[34rem] rounded-full blur-3xl"
           style="background: radial-gradient(circle, rgba(18,183,106,0.13) 0%, transparent 70%);"></div>
      <div aria-hidden="true" class="orb-float-r pointer-events-none absolute -bottom-20 -right-20 size-[30rem] rounded-full blur-3xl"
           style="background: radial-gradient(circle, rgba(245,166,35,0.10) 0%, transparent 70%);"></div>
      <div aria-hidden="true" class="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[55rem] rounded-full blur-3xl"
           style="background: radial-gradient(circle, rgba(14,77,56,0.04) 0%, transparent 60%);"></div>

      <!-- Cercles rotatifs visibles -->
      <div aria-hidden="true" class="pointer-events-none absolute top-20 right-10 hidden lg:block">
        <div class="animate-spin-slow size-56 rounded-full border-[3px] border-dashed border-leaf/55"></div>
      </div>
      <div aria-hidden="true" class="pointer-events-none absolute bottom-20 left-10 hidden lg:block">
        <div class="animate-spin-slow size-36 rounded-full border-2 border-gold/55" style="animation-direction:reverse; animation-duration:22s;"></div>
      </div>
      <div aria-hidden="true" class="pointer-events-none absolute top-1/2 right-1/4 hidden lg:block">
        <div class="animate-spin-slow size-20 rounded-full border border-dashed border-forest/30" style="animation-duration:30s;"></div>
      </div>

      <!-- Grille de points -->
      <div aria-hidden="true" class="pointer-events-none absolute top-28 left-1/4 hidden lg:grid grid-cols-4 gap-3">
        @for (n of [1,2,3,4,5,6,7,8]; track n) {
          <div class="size-1.5 rounded-full bg-leaf/25"></div>
        }
      </div>

      <!-- Numéro filigrane -->
      <span class="section-number text-leaf" aria-hidden="true">01</span>

      <div class="relative container-page pt-28 pb-24 lg:pt-32 lg:pb-32">

        <!-- En-tête avec compteur -->
        <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-14">
          <div>
            <div class="animate-fade-in-up inline-flex items-center gap-2.5 rounded-full px-5 py-2.5 mb-5"
                 style="background: rgba(18,183,106,0.1); border: 1px solid rgba(18,183,106,0.3);">
              <span class="relative flex size-2.5">
                <span class="absolute inline-flex size-full animate-ping rounded-full bg-leaf/60 opacity-75"></span>
                <span class="relative inline-flex size-2.5 rounded-full bg-leaf"></span>
              </span>
              <svg class="size-4 text-leaf" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 0 1-2.25 2.25M16.5 7.5V18a2.25 2.25 0 0 0 2.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 0 0 2.25 2.25h13.5M6 7.5h3v3H6v-3Z"/>
              </svg>
              <span class="text-xs font-extrabold tracking-[0.28em] text-leaf uppercase">{{ 'media.eyebrow' | translate }}</span>
            </div>
            <h2 class="animate-fade-in-up text-5xl font-black sm:text-6xl lg:text-[5rem] leading-[0.9]" style="animation-delay:80ms">
              <span class="title-shimmer"
                    style="background: linear-gradient(135deg, #0e4d38 0%, #1a6b50 30%, #12b76a 60%, #0e4d38 100%);
                           -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
                {{ 'news.title' | translate }}
              </span>
            </h2>
            <div class="stat-line mt-5 h-1.5 w-48 rounded-full"
                 style="background: linear-gradient(90deg, #f5a623 0%, #12b76a 50%, #0e4d38 100%); animation-delay:250ms;"></div>
          </div>
          <!-- Compteur articles -->
          @if (articles()?.length) {
            <div class="animate-fade-in-up flex-shrink-0 rounded-2xl px-6 py-4 text-right shadow-lg"
                 style="background: linear-gradient(135deg, #0e4d38, #1a6b50); animation-delay:200ms;">
              <p class="text-4xl font-black text-white">{{ articles()!.length }}</p>
              <p class="text-xs font-bold tracking-[0.2em] text-leaf uppercase mt-0.5">Articles</p>
            </div>
          }
        </div>

        <!-- Liste articles -->
        <div class="flex flex-col gap-10">
          @for (article of articles(); track article.id; let i = $index) {
            <a [routerLink]="['/medias', article.id]"
               class="article-card group overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-black/5
                      hover:shadow-2xl hover:shadow-forest/12 hover:ring-leaf/30 lg:grid lg:grid-cols-2"
               [style.animation]="(i % 2 === 0 ? 'slideInLeft' : 'slideInRight') + ' 0.8s cubic-bezier(0.22,1,0.36,1) ' + (i * 130) + 'ms both'">

              <!-- Photo -->
              <div class="animate-shimmer relative aspect-[4/3] overflow-hidden bg-sand lg:aspect-auto"
                   [class.lg:order-last]="i % 2 !== 0">
                @if (article.imageUrl) {
                  <img [src]="article.imageUrl | uploadUrl" alt=""
                       class="size-full object-cover transition duration-700 group-hover:scale-110" />
                  <div class="absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100"
                       style="background: linear-gradient(to top, rgba(7,45,30,0.7), transparent);"></div>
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
                <!-- Barre de progression hover -->
                <div class="absolute bottom-0 inset-x-0 h-1 origin-left scale-x-0 transition duration-500 group-hover:scale-x-100"
                     style="background: linear-gradient(90deg, #12b76a, #0d9355, #f5a623);"></div>
                <!-- Numéro article -->
                <div class="absolute top-4 left-4 size-9 rounded-full flex items-center justify-center text-xs font-black text-white shadow-lg"
                     style="background: rgba(7,45,30,0.75); backdrop-filter: blur(8px);">
                  {{ i + 1 }}
                </div>
              </div>

              <!-- Contenu texte -->
              <div class="flex flex-col justify-center p-10 lg:p-14" style="background: #fff;">
                @if (article.category) {
                  <span class="inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold tracking-widest uppercase mb-1"
                        style="background: rgba(18,183,106,0.1); color: #0d9355; border: 1px solid rgba(18,183,106,0.2);">
                    <span class="size-1.5 rounded-full bg-leaf inline-block"></span>
                    {{ article.category }}
                  </span>
                }
                <h3 class="mt-4 text-2xl font-extrabold leading-snug text-forest transition duration-300 group-hover:text-leaf lg:text-3xl">
                  {{ article | loc:'title' }}
                </h3>
                <div class="mt-4 h-0.5 w-12 rounded-full bg-gold transition-all duration-500 group-hover:w-28"></div>
                <p class="mt-5 text-base leading-relaxed text-ink/60">{{ article | loc:'summary' }}</p>
                <span class="mt-8 inline-flex w-fit items-center gap-2 rounded-full px-7 py-3 text-sm font-bold text-white
                             shadow-md transition-all duration-300 group-hover:gap-4 group-hover:shadow-xl"
                      style="background: linear-gradient(135deg, #0e4d38, #1a6b50); transition: background 0.3s;">
                  {{ 'news.readMore' | translate }}
                  <svg class="size-4 transition-all duration-300" fill="none" stroke="currentColor"
                       stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                    <path d="M5 12h14M13 6l6 6-6 6"/>
                  </svg>
                </span>
              </div>
            </a>
          } @empty {
            <p class="animate-fade-in-up text-ink/50 text-lg">{{ 'news.empty' | translate }}</p>
          }
        </div>
      </div>

      <!-- Vague de sortie vers section sombre -->
      <div class="absolute bottom-0 inset-x-0" style="height:75px; margin-bottom:-1px;">
        <svg viewBox="0 0 1440 75" preserveAspectRatio="none" style="width:100%; height:100%; display:block;" fill="#072d1e">
          <path d="M0,38 C360,0 1080,75 1440,38 L1440,75 L0,75 Z"/>
        </svg>
      </div>
    </section>

    <!-- ════════════════════════════════════════════════════
         § 2  GALERIE — forêt nocturne ultra-premium
    ════════════════════════════════════════════════════ -->
    <section id="media-gallery-section" class="relative overflow-hidden"
             style="background: linear-gradient(160deg, #072d1e 0%, #0e4d38 40%, #1a6b50 70%, #072d1e 100%);">

      <!-- Orbes lumineux -->
      <div aria-hidden="true" class="orb-float pointer-events-none absolute -top-40 -right-40 size-[45rem] rounded-full blur-3xl"
           style="background: radial-gradient(circle, rgba(18,183,106,0.18) 0%, transparent 65%);"></div>
      <div aria-hidden="true" class="orb-float-r pointer-events-none absolute -bottom-40 -left-40 size-[40rem] rounded-full blur-3xl"
           style="background: radial-gradient(circle, rgba(245,166,35,0.13) 0%, transparent 65%);"></div>

      <!-- Grille de points blancs -->
      <div class="pointer-events-none absolute inset-0 opacity-[0.05]"
           style="background-image: radial-gradient(circle, #fff 1px, transparent 1px); background-size: 32px 32px;"
           aria-hidden="true"></div>

      <!-- Cercles rotatifs visibles -->
      <div aria-hidden="true" class="pointer-events-none absolute top-10 right-10 hidden lg:block">
        <div class="animate-spin-slow size-64 rounded-full border-[3px] border-dashed border-leaf/50"></div>
      </div>
      <div aria-hidden="true" class="pointer-events-none absolute top-10 right-10 hidden lg:block" style="padding:28px;">
        <div class="animate-spin-slow size-40 rounded-full border-2 border-gold/55" style="animation-direction:reverse; animation-duration:15s;"></div>
      </div>
      <div aria-hidden="true" class="pointer-events-none absolute bottom-14 left-14 hidden lg:block">
        <div class="animate-spin-slow size-48 rounded-full border-2 border-dashed border-white/30" style="animation-duration:28s;"></div>
      </div>

      <!-- Lignes premium haut/bas -->
      <div class="absolute top-0 inset-x-0 h-[2px]"
           style="background: linear-gradient(90deg, transparent, rgba(245,166,35,0.5) 25%, rgba(18,183,106,0.5) 75%, transparent);"></div>
      <div class="absolute bottom-0 inset-x-0 h-[2px]"
           style="background: linear-gradient(90deg, transparent, rgba(18,183,106,0.4) 25%, rgba(245,166,35,0.4) 75%, transparent);"></div>

      <!-- Grille de points -->
      <div aria-hidden="true" class="pointer-events-none absolute top-20 left-1/4 hidden lg:grid grid-cols-5 gap-3.5">
        @for (n of [1,2,3,4,5,6,7,8,9,10]; track n) {
          <div class="size-1.5 rounded-full bg-white/10"></div>
        }
      </div>
      <div aria-hidden="true" class="pointer-events-none absolute bottom-20 right-1/4 hidden lg:grid grid-cols-4 gap-3">
        @for (n of [1,2,3,4,5,6,7,8]; track n) {
          <div class="size-2 rounded-full bg-gold/15"></div>
        }
      </div>

      <!-- Numéro filigrane -->
      <span class="section-number text-white" aria-hidden="true">02</span>

      <div class="relative container-page py-28 lg:py-36">

        <!-- En-tête + sélecteur année -->
        <div class="flex flex-wrap items-end justify-between gap-8 mb-14">
          <div>
            <div class="animate-fade-in-up inline-flex items-center gap-3 rounded-full px-5 py-2.5 mb-5"
                 style="background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.13);">
              <span class="relative flex size-2.5">
                <span class="absolute inline-flex size-full animate-ping rounded-full bg-gold/70 opacity-75"></span>
                <span class="relative inline-flex size-2.5 rounded-full bg-gold"></span>
              </span>
              <svg class="size-4 text-gold" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"/>
              </svg>
              <span class="text-xs font-extrabold tracking-[0.28em] text-gold uppercase">
                {{ twGalleryTitle() }}<span class="tw-cursor text-gold" [class.done]="twGalleryTitleEnd()">|</span>
              </span>
            </div>
            <h2 class="text-5xl font-black sm:text-6xl lg:text-[5rem] leading-[0.9]">
              <span class="title-shimmer"
                    style="background: linear-gradient(135deg, #fff 0%, #d1fae5 35%, #f5a623 65%, #fff 100%);
                           -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
                {{ twGalleryTitle() }}
              </span><span class="tw-cursor text-white" [class.done]="twGalleryTitleEnd()">|</span>
            </h2>
            <div class="stat-line mt-5 h-1.5 w-48 rounded-full"
                 style="background: linear-gradient(90deg, #f5a623, #12b76a); animation-delay:250ms;"></div>
          </div>

          <!-- Sélecteur d'année stylisé -->
          <div class="animate-fade-in-up flex gap-3" style="animation-delay:200ms;">
            @for (y of years(); track y; let yi = $index) {
              <button type="button" (click)="year.set(y)"
                      class="relative rounded-2xl px-7 py-3.5 text-sm font-extrabold tracking-wider uppercase
                             transition-all duration-300 hover:scale-105 overflow-hidden"
                      [style]="selectedYear() === y
                        ? 'background: linear-gradient(135deg,#f5a623,#d48c0f); color:#072d1e; box-shadow: 0 8px 24px rgba(245,166,35,0.35);'
                        : 'background: rgba(255,255,255,0.07); color: rgba(255,255,255,0.65); border: 1px solid rgba(255,255,255,0.15);'"
                      [style.animation-delay]="(yi * 80 + 300) + 'ms'">
                {{ y }}
              </button>
            }
          </div>
        </div>

        <!-- Galerie -->
        <div class="mt-4">
          @if (photos()?.length) {
            <div class="animate-fade-in-up" style="animation-delay:350ms">
              <app-photo-gallery [photos]="photos()!" />
            </div>
          } @else {
            <div class="py-16 text-center">
              <svg class="mx-auto mb-4 size-12 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Z"/>
              </svg>
              <p class="text-white/40 font-medium">{{ 'media.noPhotos' | translate }}</p>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class Media {
  private readonly api        = inject(ApiService);
  private readonly site       = inject(SiteService);
  private readonly translate  = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);

  private timers: ReturnType<typeof setTimeout>[] = [];

  // ── Signaux typewriter ─────────────────────────────────────────────────
  protected readonly twTitle        = signal('');
  protected readonly twTitleEnd     = signal(false);
  protected readonly twGalleryTitle    = signal('');
  protected readonly twGalleryTitleEnd = signal(false);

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

  constructor() {
    afterNextRender(() => {
      // Typewriter header
      const titleText = this.translate.instant('media.title');
      this.typeText(titleText, 55, (v) => this.twTitle.set(v), () =>
        this.twTitleEnd.set(true)
      );

      // Typewriter §02 Galerie (scroll-triggered)
      untracked(() => {
        setTimeout(() => {
          const el = document.getElementById('media-gallery-section');
          if (!el) return;
          const io = new IntersectionObserver((entries) => {
            if (!entries[0].isIntersecting) return;
            io.disconnect();

            const galleryText = this.translate.instant('media.gallery');
            this.typeText(galleryText, 50, (v) => this.twGalleryTitle.set(v), () =>
              this.twGalleryTitleEnd.set(true)
            );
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
