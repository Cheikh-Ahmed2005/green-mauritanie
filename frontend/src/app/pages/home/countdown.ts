import { Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/** Compte à rebours jusqu'à l'ouverture du Forum. */
@Component({
  selector: 'app-countdown',
  imports: [TranslatePipe],
  template: `
    <p class="text-xs font-bold tracking-[0.2em] text-gold uppercase">{{ 'countdown.title' | translate }}</p>
    @if (remaining(); as r) {
      <div class="mt-3 grid grid-cols-4 gap-2 sm:gap-3">
        @for (unit of r; track unit.key) {
          <div class="rounded-xl bg-white/10 px-2 py-3 text-center ring-1 ring-white/15">
            <div class="text-3xl font-extrabold tabular-nums sm:text-4xl">{{ unit.value }}</div>
            <div class="mt-1 text-[11px] font-semibold tracking-wider text-white/70 uppercase">{{ unit.key | translate }}</div>
          </div>
        }
      </div>
    } @else {
      <p class="mt-3 text-2xl font-extrabold">{{ 'countdown.started' | translate }}</p>
    }
  `,
})
export class Countdown {
  readonly target = input.required<string>();

  private readonly now = signal(Date.now());

  protected readonly remaining = computed(() => {
    const diff = new Date(this.target()).getTime() - this.now();
    if (diff <= 0) {
      return null;
    }
    const s = Math.floor(diff / 1000);
    const pad = (n: number) => String(n).padStart(2, '0');
    return [
      { key: 'countdown.days', value: String(Math.floor(s / 86400)) },
      { key: 'countdown.hours', value: pad(Math.floor((s % 86400) / 3600)) },
      { key: 'countdown.minutes', value: pad(Math.floor((s % 3600) / 60)) },
      { key: 'countdown.seconds', value: pad(s % 60) },
    ];
  });

  constructor() {
    const timer = setInterval(() => this.now.set(Date.now()), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
