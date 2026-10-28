import { Component, ElementRef, input, signal, viewChild } from '@angular/core';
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
                (click)="open(speaker)"
                [style.animation-delay]="i * 70 + 'ms'">
          <div class="aspect-square overflow-hidden rounded-2xl bg-sand ring-1 ring-black/5
                      transition duration-300 group-hover:shadow-xl group-hover:ring-leaf/30">
            @if (speaker.photoUrl) {
              <img [src]="speaker.photoUrl" [alt]="speaker.fullName"
                   class="size-full object-cover transition duration-500 group-hover:scale-110" loading="lazy" />
            } @else {
              <div class="flex size-full items-center justify-center bg-gradient-to-br from-forest/5 to-leaf/10">
                <svg class="size-16 text-forest/20" fill="currentColor" viewBox="0 0 24 24">
                  <circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0Z" />
                </svg>
              </div>
            }
          </div>
          <h3 class="mt-4 font-bold text-forest transition duration-200 group-hover:text-leaf">{{ speaker.fullName }}</h3>
          <p class="text-sm text-ink/70">{{ speaker | loc: 'jobTitle' }}</p>
          <p class="text-sm font-semibold text-leaf">{{ speaker.organization }}</p>
        </button>
      }
    </div>

    <dialog #dialog
            class="m-auto w-full max-w-md overflow-hidden rounded-3xl border-0 bg-white p-0 shadow-2xl
                   backdrop:bg-black/55"
            (click)="onBackdropClick($event)"
            (close)="selected.set(null)">

      @if (selected(); as s) {

        <!-- Photo carrée en haut -->
        <div class="relative w-full overflow-hidden bg-gradient-to-br from-forest to-forest-mid"
             style="height: 300px;">
          @if (s.photoUrl) {
            <img [src]="s.photoUrl" [alt]="s.fullName"
                 class="size-full object-cover object-top" />
          } @else {
            <div class="flex size-full items-center justify-center">
              <span class="text-8xl font-black text-white/20 select-none">{{ s.fullName.charAt(0) }}</span>
            </div>
          }

          <!-- Dégradé bas pour lisibilité du texte -->
          <div class="absolute inset-0 bg-gradient-to-t from-forest-dark/90 via-forest-dark/20 to-transparent"></div>

          <!-- Bouton fermer -->
          <button type="button" (click)="close()"
                  class="absolute top-4 right-4 flex size-8 items-center justify-center
                         rounded-full bg-white/15 text-white backdrop-blur-sm ring-1 ring-white/20
                         transition hover:bg-white/30">
            <svg class="size-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12"/>
            </svg>
          </button>

          <!-- Nom + poste en overlay -->
          <div class="absolute bottom-0 inset-x-0 p-5">
            <h2 class="text-xl font-black text-white leading-snug">{{ s.fullName }}</h2>
            @if (s | loc: 'jobTitle'; as job) {
              <p class="mt-0.5 text-xs font-medium text-white/75 uppercase tracking-wide">{{ job }}</p>
            }
          </div>
        </div>

        <!-- Corps -->
        <div class="p-5">

          <!-- Organisation & pays -->
          <div class="flex flex-wrap gap-2">
            @if (s.organization) {
              <span class="rounded-full bg-leaf/10 px-3 py-1 text-xs font-bold text-leaf ring-1 ring-leaf/20">
                {{ s.organization }}
              </span>
            }
            @if (s.country) {
              <span class="rounded-full bg-sand px-3 py-1 text-xs text-ink/55 ring-1 ring-black/8">
                📍 {{ s.country }}
              </span>
            }
          </div>

          <!-- Biographie -->
          @if (s | loc: 'bio'; as bio) {
            <div class="mt-4 border-t border-gray-100 pt-4">
              <p class="text-[10px] font-extrabold tracking-[0.2em] text-gold/80 uppercase mb-2">Biographie</p>
              <p class="text-sm leading-relaxed text-ink/70 whitespace-pre-line line-clamp-6">{{ bio }}</p>
            </div>
          }

          <!-- Bouton fermer -->
          <button type="button" class="btn-leaf mt-5 w-full" (click)="close()">
            {{ 'common.close' | translate }}
          </button>
        </div>
      }
    </dialog>
  `,
  host: { '(document:keydown.escape)': 'close()' },
})
export class SpeakerGrid {
  readonly speakers = input.required<Speaker[]>();
  protected readonly selected = signal<Speaker | null>(null);
  private readonly dialogRef = viewChild<ElementRef<HTMLDialogElement>>('dialog');

  protected open(speaker: Speaker): void {
    this.selected.set(speaker);
    this.dialogRef()?.nativeElement.showModal();
  }

  protected close(): void {
    this.selected.set(null);
    this.dialogRef()?.nativeElement.close();
  }

  protected onBackdropClick(event: MouseEvent): void {
    const dialog = this.dialogRef()?.nativeElement;
    if (dialog && event.target === dialog) {
      this.close();
    }
  }
}