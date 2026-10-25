import { Component, input, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LocPipe } from '../core/loc.pipe';
import { Speaker } from '../core/models';

/** Grille de speakers ; un clic ouvre la biographie. */
@Component({
  selector: 'app-speaker-grid',
  imports: [LocPipe, TranslatePipe],
  template: `
    <div class="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
      @for (speaker of speakers(); track speaker.id; let i = $index) {
        <button type="button" class="animate-fade-in-up group text-left"
                (click)="selected.set(speaker)"
                [style.animation-delay]="i * 70 + 'ms'">
          <div class="aspect-square overflow-hidden rounded-2xl bg-sand ring-1 ring-black/5
                      transition duration-300 group-hover:shadow-xl group-hover:ring-leaf/30">
            @if (speaker.photoUrl) {
              <img [src]="speaker.photoUrl" [alt]="speaker.fullName"
                   class="size-full object-cover transition duration-500 group-hover:scale-110" loading="lazy" />
            } @else {
              <div class="flex size-full items-center justify-center">
                <svg class="size-16 text-forest/20" fill="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0Z" /></svg>
              </div>
            }
          </div>
          <h3 class="mt-4 font-bold text-forest transition duration-200 group-hover:text-leaf">{{ speaker.fullName }}</h3>
          <p class="text-sm text-ink/70">{{ speaker | loc: 'jobTitle' }}</p>
          <p class="text-sm font-semibold text-leaf">{{ speaker.organization }}</p>
        </button>
      }
    </div>

    @if (selected(); as s) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" (click)="selected.set(null)">
        <div class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 sm:p-8" (click)="$event.stopPropagation()"
             role="dialog" aria-modal="true" [attr.aria-label]="s.fullName">
          <div class="flex gap-5">
            @if (s.photoUrl) {
              <img [src]="s.photoUrl" alt="" class="size-24 shrink-0 rounded-xl object-cover sm:size-32" />
            }
            <div>
              <h2 class="text-2xl font-extrabold text-forest">{{ s.fullName }}</h2>
              <p class="mt-1 text-ink/70">{{ s | loc: 'jobTitle' }}</p>
              <p class="font-semibold text-leaf">{{ s.organization }}@if (s.country) { · {{ s.country }} }</p>
            </div>
          </div>
          @if (s | loc: 'bio'; as bio) {
            <p class="mt-6 leading-relaxed whitespace-pre-line text-ink/80">{{ bio }}</p>
          }
          <button type="button" class="btn-leaf mt-8" (click)="selected.set(null)">{{ 'common.close' | translate }}</button>
        </div>
      </div>
    }
  `,
  host: { '(document:keydown.escape)': 'selected.set(null)' },
})
export class SpeakerGrid {
  readonly speakers = input.required<Speaker[]>();
  protected readonly selected = signal<Speaker | null>(null);
}
