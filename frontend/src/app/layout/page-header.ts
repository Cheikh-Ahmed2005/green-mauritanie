import { Component, input } from '@angular/core';

/** Bandeau vert en haut des pages intérieures. */
@Component({
  selector: 'app-page-header',
  template: `
    <section class="bg-forest py-14 text-white sm:py-16">
      <div class="container-page">
        @if (eyebrow()) {
          <p class="animate-fade-in-up section-eyebrow !text-gold">{{ eyebrow() }}</p>
        }
        <h1 class="animate-fade-in-up mt-2 text-3xl font-extrabold sm:text-4xl" style="animation-delay:120ms">{{ title() }}</h1>
        @if (subtitle()) {
          <p class="animate-fade-in-up mt-4 max-w-3xl text-lg whitespace-pre-line text-white/80" style="animation-delay:240ms">{{ subtitle() }}</p>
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
