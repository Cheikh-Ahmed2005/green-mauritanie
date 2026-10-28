import { Component, input } from '@angular/core';

/** Bandeau vert en haut des pages intérieures. */
@Component({
  selector: 'app-page-header',
  template: `
    <section class="relative overflow-hidden bg-forest py-16 text-white sm:py-20">
      <!-- Blobs décoratifs -->
      <div class="pointer-events-none absolute -top-24 -right-20 size-96 rounded-full bg-gold/15 blur-3xl" aria-hidden="true"></div>
      <div class="pointer-events-none absolute -bottom-24 -left-20 size-96 rounded-full bg-leaf/20 blur-3xl" aria-hidden="true"></div>
      <div class="container-page relative">
        @if (eyebrow()) {
          <p class="animate-fade-in-up section-eyebrow !text-gold">{{ eyebrow() }}</p>
        }
        <h1 class="animate-fade-in-up mt-2 text-3xl font-extrabold sm:text-5xl" style="animation-delay:120ms">{{ title() }}</h1>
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
}
