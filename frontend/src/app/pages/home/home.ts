import { DatePipe } from '@angular/common';
import { Component, DestroyRef, ElementRef, afterNextRender, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { catchError, of } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { themeIconPath } from '../../core/icons';
import { LanguageService } from '../../core/language.service';
import { LocPipe } from '../../core/loc.pipe';
import { Speaker } from '../../core/models';
import { SiteService } from '../../core/site.service';
import { CountUp } from '../../shared/count-up';
import { Countdown } from './countdown';
import { UploadUrlPipe } from '../../core/upload-url.pipe';

@Component({
  selector: 'app-home',
  imports: [RouterLink, TranslatePipe, LocPipe, DatePipe, Countdown, CountUp, UploadUrlPipe],
  templateUrl: './home.html',
  host: { '(document:keydown.escape)': 'selectedSpeaker.set(null)' },
})
export class Home {
  private readonly api = inject(ApiService);
  protected readonly language = inject(LanguageService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);

  private readonly content = inject(SiteService).content;
  protected readonly settings = computed(() => this.content()?.settings);

  /** Pas de vidéo pour les visiteurs qui ont demandé à réduire les animations : l'image reste affichée. */
  private readonly reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  protected readonly heroVideo = computed(() => (this.reducedMotion ? null : this.settings()?.heroVideoUrl));
  /** Opacité du voile noir sur la vidéo (réglage « Assombrissement » de /admin, 35 % par défaut). */
  protected readonly overlay = computed(() => Math.min(80, Math.max(0, this.settings()?.heroOverlay ?? 35)) / 100);
  private readonly videoElement = viewChild<ElementRef<HTMLVideoElement>>('heroVideo');

  /** Récupère un champ localisé depuis settings (même logique que LocPipe) */
  private locField(field: string): string {
    const s = this.settings() as Record<string, unknown> | undefined;
    if (!s) return '';
    const lang = this.language.current();
    const fr = (s[field + 'Fr'] as string) ?? '';
    const en = (s[field + 'En'] as string) ?? '';
    const ar = (s[field + 'Ar'] as string) ?? '';
    if (lang === 'ar' && ar?.trim()) return ar;
    if (lang === 'en' && en?.trim()) return en;
    return fr;
  }

  private readonly heroTitle = computed(() => this.locField('heroTitle'));
  private readonly heroDates = computed(() => this.locField('dates'));

  // ── Signaux typewriter (un par élément animé) ──────────────────────────
  protected readonly typewriterEyebrow      = signal('');
  protected readonly typewriterEyebrowDone  = signal(false);
  protected readonly typewriterTitle        = signal('');
  protected readonly typewriterDone         = signal(false);
  protected readonly typewriterDates        = signal('');
  protected readonly typewriterDatesDone    = signal(false);

  // ── Typewriters section Intro (scroll-triggered) ──────────────────────
  protected readonly typewriterIntroEyebrow     = signal('');
  protected readonly typewriterIntroEyebrowDone = signal(false);
  protected readonly typewriterIntroTitle       = signal('');
  protected readonly typewriterIntroTitleDone   = signal(false);
  protected readonly typewriterIntroText        = signal('');
  protected readonly typewriterIntroTextDone    = signal(false);
  protected readonly typewriterIntroCta         = signal('');
  protected readonly typewriterIntroCtaDone     = signal(false);

  // ── Typewriters section Thématiques (scroll-triggered) ────────────────
  protected readonly typewriterSectorsEyebrow     = signal('');
  protected readonly typewriterSectorsEyebrowDone = signal(false);
  protected readonly typewriterSectorsTitle       = signal('');
  protected readonly typewriterSectorsTitleDone   = signal(false);

  /** Tous les minuteurs actifs — vidés en bloc à chaque reset ou à la destruction. */
  private timers: ReturnType<typeof setTimeout>[] = [];
  private readonly figureOrder: Record<string, number> = {
    participants: 0, partenaires: 1, speakers: 2,
  };
  protected readonly figures = computed(() => {
    const order = this.figureOrder;
    return (this.content()?.figures ?? [])
      .filter(f => f.labelFr?.toLowerCase() !== 'pays')
      .sort((a, b) => {
        const ka = order[a.labelFr?.toLowerCase() ?? ''] ?? 99;
        const kb = order[b.labelFr?.toLowerCase() ?? ''] ?? 99;
        return ka - kb;
      });
  });
  protected readonly themes = computed(() => this.content()?.themes ?? []);
  protected readonly benefits = computed(() => this.content()?.benefits ?? []);
  protected readonly options = computed(() => this.content()?.participationOptions ?? []);

  // En cas d'erreur réseau, la section concernée s'affiche simplement vide.
  protected readonly speakers = toSignal(this.api.featuredSpeakers().pipe(catchError(() => of([]))));
  protected readonly partners = toSignal(this.api.partners().pipe(catchError(() => of([]))));
  protected readonly latestArticle = toSignal(this.api.articles(1).pipe(catchError(() => of([]))));

  /** Cartes « à annoncer » affichées tant qu'aucun speaker n'est publié. */
  protected readonly speakerPlaceholders = [1, 2, 3, 4];

  /** Speaker sélectionné pour la modale biographie. */
  protected readonly selectedSpeaker = signal<Speaker | null>(null);

  protected readonly iconPath = themeIconPath;

  constructor() {
    // Les navigateurs n'autorisent la lecture automatique que si la vidéo est muette.
    effect(() => {
      const video = this.videoElement()?.nativeElement;
      if (video) { video.muted = true; video.play().catch(() => {}); }
    });

    // Effet typewriter : enchaîne eyebrow → titre → date lettre par lettre.
    effect(() => {
      const eyebrowText = this.translate.instant('hero.eyebrow', { year: this.settings()?.editionYear ?? '' });
      const titleText   = this.heroTitle();
      const datesText   = this.heroDates();

      untracked(() => {
        this.clearTimers();

        // Mode réduit : affiche tout immédiatement
        if (this.reducedMotion) {
          this.typewriterEyebrow.set(eyebrowText);   this.typewriterEyebrowDone.set(true);
          this.typewriterTitle.set(titleText);        this.typewriterDone.set(true);
          this.typewriterDates.set(datesText);        this.typewriterDatesDone.set(true);
          return;
        }

        // Réinitialise l'affichage
        this.typewriterEyebrow.set('');  this.typewriterEyebrowDone.set(false);
        this.typewriterTitle.set('');    this.typewriterDone.set(false);
        this.typewriterDates.set('');    this.typewriterDatesDone.set(false);

        if (!eyebrowText && !titleText) return;

        // Séquence : on attend la fin de l'animation CSS d'entrée (~400 ms)
        // puis on tape l'eyebrow, puis le titre, puis la date.
        this.addTimer(setTimeout(() => {
          this.typeText(eyebrowText, 38,
            (v) => this.typewriterEyebrow.set(v),
            (v) => this.typewriterEyebrowDone.set(v),
            () => this.typeText(titleText, 58,
              (v) => this.typewriterTitle.set(v),
              (v) => this.typewriterDone.set(v),
              () => this.typeText(datesText, 52,
                (v) => this.typewriterDates.set(v),
                (v) => this.typewriterDatesDone.set(v)
              )
            )
          );
        }, 400));
      });
    });

    this.destroyRef.onDestroy(() => this.clearTimers());

    // ── IntersectionObservers scroll-triggered ─────────────────────────
    afterNextRender(() => {

      // 1. Section Intro : chaîne eyebrow → titre → texte → CTA
      const introEl = document.getElementById('intro-section');
      if (introEl) {
        const introObs = new IntersectionObserver((entries) => {
          if (!entries[0].isIntersecting) return;
          introObs.disconnect();

          const eyebrow = this.translate.instant('intro.eyebrow');
          const title   = this.locField('introTitle');
          const body    = this.locField('introText');
          const cta     = this.translate.instant('intro.cta');

          this.typeText(eyebrow, 38,
            (v) => this.typewriterIntroEyebrow.set(v),
            (v) => this.typewriterIntroEyebrowDone.set(v),
            () => this.typeText(title, 48,
              (v) => this.typewriterIntroTitle.set(v),
              (v) => this.typewriterIntroTitleDone.set(v),
              () => this.typeText(body, 12,
                (v) => this.typewriterIntroText.set(v),
                (v) => this.typewriterIntroTextDone.set(v),
                () => this.typeText(cta, 40,
                  (v) => this.typewriterIntroCta.set(v),
                  (v) => this.typewriterIntroCtaDone.set(v)
                )
              )
            )
          );
        }, { threshold: 0.05 });

        introObs.observe(introEl);
        this.destroyRef.onDestroy(() => introObs.disconnect());
      }

      // 2. Section Thématiques : chaîne eyebrow → titre → cartes
      const themesEl = document.getElementById('themes-section');
      if (themesEl) {
        const themesObs = new IntersectionObserver((entries) => {
          if (!entries[0].isIntersecting) return;
          themesObs.disconnect();

          const sEyebrow = this.translate.instant('sectors.eyebrow');
          const sTitle   = this.translate.instant('sectors.title');

          this.typeText(sEyebrow, 38,
            (v) => this.typewriterSectorsEyebrow.set(v),
            (v) => this.typewriterSectorsEyebrowDone.set(v),
            () => this.typeText(sTitle, 48,
              (v) => this.typewriterSectorsTitle.set(v),
              (v) => this.typewriterSectorsTitleDone.set(v),
              () => {
                themesEl.querySelectorAll('.theme-card').forEach((card, i) => {
                  setTimeout(() => card.classList.add('in-view'), i * 400);
                });
              }
            )
          );
        }, { threshold: 0.05 });

        themesObs.observe(themesEl);
        this.destroyRef.onDestroy(() => themesObs.disconnect());
      }
    });
  }

  /** Annule et supprime tous les minuteurs actifs. */
  private clearTimers(): void {
    this.timers.forEach(t => clearTimeout(t));
    this.timers = [];
  }

  /** Enregistre un minuteur pour pouvoir le supprimer plus tard. */
  private addTimer(t: ReturnType<typeof setTimeout>): void {
    this.timers.push(t);
  }

  /**
   * Tape `text` caractère par caractère à `speed` ms/lettre.
   * Appelle `set` à chaque étape, `setDone(true)` et `onComplete` à la fin.
   */
  private typeText(
    text: string,
    speed: number,
    set: (v: string) => void,
    setDone: (v: boolean) => void,
    onComplete?: () => void
  ): void {
    set('');
    setDone(false);
    let i = 0;
    const tick = () => {
      i++;
      set(text.slice(0, i));
      if (i < text.length) {
        this.addTimer(setTimeout(tick, speed));
      } else {
        setDone(true);
        onComplete?.();
      }
    };
    this.addTimer(setTimeout(tick, speed));
  }

  /** Classes écrites en entier pour que Tailwind les génère. */
  protected readonly optionColumns = ['', 'lg:grid-cols-1', 'lg:grid-cols-2', 'lg:grid-cols-3', 'lg:grid-cols-4', 'lg:grid-cols-5'];
}

