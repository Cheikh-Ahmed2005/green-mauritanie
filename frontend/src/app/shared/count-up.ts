import { Component, ElementRef, NgZone, OnDestroy, OnInit, inject, input, signal } from '@angular/core';

/**
 * Affiche une valeur (ex. "500+", "3 jours", "25") avec une animation
 * de comptage qui se déclenche quand l'élément entre dans le viewport.
 */
@Component({
  selector: 'app-count-up',
  template: `{{ displayed() }}`,
})
export class CountUp implements OnInit, OnDestroy {
  readonly value = input.required<string>();

  readonly displayed = signal('');

  private readonly el = inject(ElementRef);
  private readonly zone = inject(NgZone);
  private observer?: IntersectionObserver;
  private animated = false;

  ngOnInit(): void {
    this.displayed.set(this.value());
    this.observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !this.animated) {
          this.animated = true;
          this.zone.run(() => this.animate());
        }
      },
      { threshold: 0.4 },
    );
    this.observer.observe(this.el.nativeElement);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  private animate(): void {
    const raw = this.value();
    // Extrait le premier nombre dans la chaîne (ex. "500+" → 500, "3 jours" → 3)
    const match = raw.match(/^(.*?)(\d+)(.*?)$/);
    if (!match) return;

    const [, prefix, numStr, suffix] = match;
    const target = parseInt(numStr, 10);
    const duration = 2000;
    const startTime = performance.now();
    const easeOut = (t: number): number => 1 - Math.pow(1 - t, 3);

    const tick = (now: number): void => {
      const t = Math.min((now - startTime) / duration, 1);
      const current = Math.round(easeOut(t) * target);
      this.displayed.set(`${prefix}${current}${suffix}`);
      if (t < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }
}