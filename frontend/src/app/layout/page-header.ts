import { Component, input } from '@angular/core';

/** Bandeau vert en haut des pages intérieures. */
@Component({
  selector: 'app-page-header',
  template: `
    <section class="relative overflow-hidden bg-forest py-24 text-white sm:py-32 lg:py-40">
      @if (bgImage()) {
        <div class="absolute inset-0 bg-cover bg-center bg-no-repeat" [style.background-image]="'url(' + bgImage() + ')'"></div>
        <div class="absolute inset-0 bg-forest-dark/28"></div>
      }
      <!-- Blobs décoratifs -->
      <div class="pointer-events-none absolute -top-24 -right-20 size-96 rounded-full bg-gold/15 blur-3xl" aria-hidden="true"></div>
      <div class="pointer-events-none absolute -bottom-24 -left-20 size-96 rounded-full bg-leaf/20 blur-3xl" aria-hidden="true"></div>
      <div class="container-page relative">
        @if (eyebrow()) {
          <p class="animate-fade-in-up section-eyebrow !text-gold !text-2xl !tracking-[0.25em]">{{ eyebrow() }}</p>
        }
        <h1 class="animate-fade-in-up text-5xl font-extrabold sm:text-6xl lg:text-7xl"
            [class]="eyebrow() ? 'mt-3' : 'mt-8'"
            style="animation-delay:120ms">{{ title() }}</h1>
        <div class="animate-expand-width mt-4 h-px bg-gradient-to-r from-gold/60 to-transparent" style="animation-delay:200ms"></div>
        @if (subtitle()) {
          <p class="animate-fade-in-up mt-5 max-w-3xl text-lg leading-relaxed whitespace-pre-line text-white/80" style="animation-delay:240ms">{{ subtitle() }}</p>
        }
        <ng-content />
      </div>
    </section>
  `,
})
export class PageHeader {
  readonly eyebrow = input<string>();
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
  readonly bgImage = input<string>();
}
