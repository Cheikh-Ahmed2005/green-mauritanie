import { Component, computed, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LinesPipe } from '../../core/lines.pipe';
import { LocPipe } from '../../core/loc.pipe';
import { SiteService } from '../../core/site.service';

@Component({
  selector: 'app-about',
  imports: [TranslatePipe, LocPipe, LinesPipe],
  template: `
    <section class="relative overflow-hidden bg-forest py-20 text-white">
      <!-- Blobs décoratifs -->
      <div class="pointer-events-none absolute -top-24 -right-20 size-96 rounded-full bg-gold/15 blur-3xl" aria-hidden="true"></div>
      <div class="pointer-events-none absolute -bottom-24 -left-20 size-96 rounded-full bg-leaf/20 blur-3xl" aria-hidden="true"></div>
      <div class="container-page relative">
        <p class="animate-fade-in-up section-eyebrow !text-gold">{{ 'about.eyebrow' | translate }}</p>
        <h1 class="animate-fade-in-up mt-2 text-4xl font-extrabold sm:text-5xl" style="animation-delay:120ms">{{ 'about.title' | translate }}</h1>
        <div class="animate-expand-width mt-4 h-px bg-gradient-to-r from-gold/60 to-transparent" style="animation-delay:200ms"></div>
        <p class="animate-fade-in-up mt-6 max-w-3xl text-lg leading-relaxed whitespace-pre-line text-white/80" style="animation-delay:280ms">{{ settings() | loc: 'aboutIntro' }}</p>
      </div>
    </section>

    <section class="relative py-16">
      <div class="absolute inset-0 bg-cover bg-center bg-no-repeat" style="background-image: url('/about-bg.png'); opacity: 0.65;"></div>
      <div class="absolute inset-0 bg-white/30"></div>
      <div class="relative">
      <div class="container-page grid gap-8 md:grid-cols-2">
        <div class="animate-slide-in-left rounded-2xl bg-sand p-8 ring-1 ring-black/5 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
          <div class="mb-4 flex size-12 items-center justify-center rounded-xl bg-leaf text-white">
            <svg class="size-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/></svg>
          </div>
          <h2 class="text-2xl font-extrabold text-forest">{{ 'about.visionTitle' | translate }}</h2>
          <div class="mt-2 h-0.5 w-10 rounded-full bg-leaf"></div>
          <p class="mt-3 text-lg whitespace-pre-line text-ink/80">{{ settings() | loc: 'vision' }}</p>
        </div>
        <div class="animate-slide-in-right rounded-2xl bg-sand p-8 ring-1 ring-black/5 transition duration-300 hover:-translate-y-1 hover:shadow-lg" style="animation-delay:100ms">
          <div class="mb-4 flex size-12 items-center justify-center rounded-xl bg-gold text-forest-dark">
            <svg class="size-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"/></svg>
          </div>
          <h2 class="text-2xl font-extrabold text-forest">{{ 'about.missionTitle' | translate }}</h2>
          <div class="mt-2 h-0.5 w-10 rounded-full bg-gold"></div>
          <p class="mt-3 text-lg whitespace-pre-line text-ink/80">{{ settings() | loc: 'mission' }}</p>
        </div>
      </div>

      @let steps = settings() | loc: 'journey' | lines;
      @if (steps.length) {
      <div class="container-page mt-16">
        <h2 class="animate-fade-in-up section-title">{{ 'about.journeyTitle' | translate }}</h2>
        <div class="animate-expand-width mt-3 h-0.5 rounded-full bg-gradient-to-r from-leaf to-transparent"></div>
        <ol class="mt-8 grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
          @for (step of steps; track $index; let i = $index) {
            <li class="animate-fade-in-up rounded-xl border-t-4 bg-white p-5 shadow-sm ring-1 ring-black/5
                       transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                [class]="i < 2 ? 'border-leaf' : 'border-gold'"
                [style.animation-delay]="i * 80 + 'ms'">
              <span class="text-sm font-bold" [class]="i < 2 ? 'text-leaf' : 'text-gold'">0{{ i + 1 }}</span>
              <p class="mt-1 font-bold text-forest">{{ step }}</p>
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
  private readonly content = inject(SiteService).content;
  protected readonly settings = computed(() => this.content()?.settings);
}
