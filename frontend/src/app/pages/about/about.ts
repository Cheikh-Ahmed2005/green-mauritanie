import { Component, DestroyRef, afterNextRender, computed, effect, inject, signal } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { LinesPipe } from '../../core/lines.pipe';
import { LanguageService } from '../../core/language.service';
import { LocPipe } from '../../core/loc.pipe';
import { SiteService } from '../../core/site.service';

@Component({
  selector: 'app-about',
  imports: [TranslatePipe, LocPipe, LinesPipe],
  template: `
    <section class="relative overflow-hidden bg-forest py-20 text-white">
      <div class="absolute inset-0 bg-cover bg-center bg-no-repeat" style="background-image: url('/about-hero-bg.jpeg')"></div>
      <div class="absolute inset-0 bg-forest-dark/50"></div>
      <div class="pointer-events-none absolute -top-24 -right-20 size-96 rounded-full bg-gold/15 blur-3xl" aria-hidden="true"></div>
      <div class="pointer-events-none absolute -bottom-24 -left-20 size-96 rounded-full bg-leaf/20 blur-3xl" aria-hidden="true"></div>
      <div class="container-page relative">

        <!-- Eyebrow : lettre par lettre -->
        <p class="section-eyebrow !text-gold !text-lg !tracking-[0.3em]">
          {{ twEyebrow() }}<span
            class="inline-block w-[2px] align-middle rounded-full bg-gold/70 ml-0.5 transition-opacity duration-500 delay-500"
            style="height:0.75em"
            [class.animate-blink-cursor]="!twEyebrowDone()"
            [class.opacity-0]="twEyebrowDone()"></span>
        </p>

        <!-- Titre : lettre par lettre -->
        <h1 class="mt-3 text-5xl font-extrabold sm:text-6xl lg:text-7xl">
          {{ twTitle() }}<span
            class="inline-block w-[3px] align-middle rounded-full bg-gold/80 ml-1 transition-opacity duration-700 delay-[800ms]"
            style="height:0.85em"
            [class.animate-blink-cursor]="!twTitleDone()"
            [class.opacity-0]="twTitleDone()"></span>
        </h1>

        <div class="animate-expand-width mt-4 h-px bg-gradient-to-r from-gold/60 to-transparent" style="animation-delay:200ms"></div>

        <!-- Description : lettre par lettre -->
        <p class="mt-6 max-w-4xl text-2xl leading-relaxed whitespace-pre-line text-white/80 sm:text-3xl">
          {{ twDesc() }}<span
            class="inline-block w-[2px] align-middle rounded-full bg-white/50 ml-0.5 transition-opacity duration-500 delay-300"
            style="height:0.75em"
            [class.animate-blink-cursor]="!twDescDone()"
            [class.opacity-0]="twDescDone()"></span>
        </p>

      </div>
    </section>

    <section class="relative py-16">
      <div class="absolute inset-0 bg-cover bg-center bg-no-repeat" style="background-image: url('/about-bg.png'); opacity: 0.65;"></div>
      <div class="absolute inset-0 bg-white/30"></div>
      <div class="relative">
        <div id="about-cards" class="container-page grid gap-8 md:grid-cols-2">
          <div id="vision-card" class="float-card slide-reveal-left rounded-2xl bg-sand p-8 ring-1 ring-black/5 transition-shadow duration-300 hover:shadow-lg" style="--float-delay:0s">
            <div class="mb-4 flex size-12 items-center justify-center rounded-xl bg-leaf text-white">
              <svg class="size-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/></svg>
            </div>
            <h2 class="text-3xl font-extrabold text-forest">{{ 'about.visionTitle' | translate }}</h2>
            <div class="mt-2 h-0.5 w-10 rounded-full bg-leaf"></div>
            <p class="mt-3 text-xl leading-relaxed whitespace-pre-line text-ink/80">{{ settings() | loc: 'vision' }}</p>
          </div>
          <div id="mission-card" class="float-card slide-reveal-right rounded-2xl bg-sand p-8 ring-1 ring-black/5 transition-shadow duration-300 hover:shadow-lg" style="--float-delay:0.7s">
            <div class="mb-4 flex size-12 items-center justify-center rounded-xl bg-gold text-forest-dark">
              <svg class="size-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"/></svg>
            </div>
            <h2 class="text-3xl font-extrabold text-forest">{{ 'about.missionTitle' | translate }}</h2>
            <div class="mt-2 h-0.5 w-10 rounded-full bg-gold"></div>
            <p class="mt-3 text-xl leading-relaxed whitespace-pre-line text-ink/80">{{ settings() | loc: 'mission' }}</p>
          </div>
        </div>

        @let steps = settings() | loc: 'journey' | lines;
        @if (steps.length) {
          <div class="container-page mt-16">
            <h2 class="animate-fade-in-up section-title">{{ 'about.journeyTitle' | translate }}</h2>
            <div class="animate-expand-width mt-3 h-0.5 rounded-full bg-gradient-to-r from-leaf to-transparent"></div>
            <ol class="mt-8 grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
              @for (step of steps; track $index; let i = $index) {
                <li class="float-card animate-fade-in-up rounded-xl border-t-4 bg-white p-5 shadow-sm ring-1 ring-black/5
                           transition-shadow duration-300 hover:shadow-lg"
                    [class]="i < 2 ? 'border-leaf' : 'border-gold'"
                    [style]="'animation-delay:' + (i * 80) + 'ms; --float-delay:' + (i * 0.5) + 's'">
                  <span class="text-base font-extrabold" [class]="i < 2 ? 'text-leaf' : 'text-gold'">0{{ i + 1 }}</span>
                  <p class="mt-2 text-lg font-bold text-forest">{{ step }}</p>
                </li>
              }
            </ol>
          </div>
        }
      </div>
    </section>
  `,
})
export class About {
  private readonly content    = inject(SiteService).content;
  private readonly translate  = inject(TranslateService);
  private readonly language   = inject(LanguageService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly settings = computed(() => this.content()?.settings);

  protected readonly twEyebrow   = signal('');
  protected readonly twEyebrowDone = signal(false);
  protected readonly twTitle     = signal('');
  protected readonly twTitleDone = signal(false);
  protected readonly twDesc      = signal('');
  protected readonly twDescDone  = signal(false);

  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    effect(() => {
      this.language.current(); // réagit au changement de langue

      // annule les timers en cours
      this.timers.forEach(t => clearTimeout(t));
      this.timers = [];

      this.timers.push(setTimeout(() => {
        const eyebrow = this.translate.instant('about.eyebrow');
        const title   = this.translate.instant('about.title');
        const desc    = this.translate.instant('about.description');

        this.typeText(eyebrow, 40,
          (v) => this.twEyebrow.set(v),
          (v) => this.twEyebrowDone.set(v),
          () => this.typeText(title, 55,
            (v) => this.twTitle.set(v),
            (v) => this.twTitleDone.set(v),
            () => this.typeText(desc, 18,
              (v) => this.twDesc.set(v),
              (v) => this.twDescDone.set(v)
            )
          )
        );
      }, 350));
    });

    this.destroyRef.onDestroy(() => this.timers.forEach(t => clearTimeout(t)));

    afterNextRender(() => {
      const observer = new IntersectionObserver(
        (entries) => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in-view'); observer.unobserve(e.target); } }),
        { threshold: 0.15 }
      );
      document.querySelectorAll('.slide-reveal-left, .slide-reveal-right')
        .forEach(el => observer.observe(el));
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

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
        this.timers.push(setTimeout(tick, speed));
      } else {
        setDone(true);
        onComplete?.();
      }
    };
    this.timers.push(setTimeout(tick, speed));
  }
}