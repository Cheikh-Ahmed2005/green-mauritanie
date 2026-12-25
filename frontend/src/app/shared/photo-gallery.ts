import { Component, input, signal } from '@angular/core';
import { LocPipe } from '../core/loc.pipe';
import { Photo } from '../core/models';
import { UploadUrlPipe } from '../core/upload-url.pipe';

/** Galerie de photos ; un clic agrandit la photo (flèches du clavier pour naviguer). */
@Component({
  selector: 'app-photo-gallery',
  imports: [LocPipe, UploadUrlPipe],
  styles: [`
    @keyframes photoIn {
      from { opacity: 0; transform: translateY(32px) scale(0.94); }
      to   { opacity: 1; transform: translateY(0) scale(1); }
    }
    .photo-item {
      animation: photoIn 0.6s cubic-bezier(0.34, 1.3, 0.64, 1) both;
    }
  `],
  template: `
    <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      @for (photo of photos(); track photo.id; let i = $index) {
        <button type="button"
                class="photo-item group aspect-[4/3] overflow-hidden rounded-xl bg-sand shadow-sm hover:shadow-xl transition-shadow duration-300"
                [style.animation-delay]="(i * 80) + 'ms'"
                (click)="index.set(i)">
          <img [src]="photo.url | uploadUrl" [alt]="photo | loc: 'caption'"
               class="size-full object-cover transition duration-500 group-hover:scale-110"
               loading="lazy" />
        </button>
      }
    </div>

    @if (index() !== null) {
      @let photo = photos()[index()!];
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black" (click)="index.set(null)" role="dialog" aria-modal="true">

        <!-- Photo plein écran -->
        <img [src]="photo.url | uploadUrl" [alt]="photo | loc: 'caption'"
             class="h-screen w-screen object-contain"
             (click)="$event.stopPropagation()" />

        <!-- Légende -->
        @if (photo | loc: 'caption'; as caption) {
          <figcaption class="absolute bottom-6 left-0 right-0 text-center text-lg text-white/80 drop-shadow">{{ caption }}</figcaption>
        }

        <!-- Bouton fermer -->
        <button type="button"
                class="absolute top-4 right-4 flex size-12 items-center justify-center rounded-full bg-white/15 text-xl text-white backdrop-blur hover:bg-white/30 transition"
                (click)="index.set(null)" aria-label="Fermer">✕</button>

        <!-- Compteur -->
        <span class="absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-black/40 px-4 py-1.5 text-sm text-white/80 backdrop-blur">
          {{ (index() ?? 0) + 1 }} / {{ photos().length }}
        </span>

        <!-- Navigation -->
        @if (photos().length > 1) {
          <button type="button"
                  class="absolute left-4 top-1/2 -translate-y-1/2 flex size-14 items-center justify-center rounded-full bg-white/15 text-3xl text-white backdrop-blur hover:bg-white/30 transition"
                  (click)="move(-1); $event.stopPropagation()" aria-label="Précédente">‹</button>
          <button type="button"
                  class="absolute right-4 top-1/2 -translate-y-1/2 flex size-14 items-center justify-center rounded-full bg-white/15 text-3xl text-white backdrop-blur hover:bg-white/30 transition"
                  (click)="move(1); $event.stopPropagation()" aria-label="Suivante">›</button>
        }
      </div>
    }
  `,
  host: {
    '(document:keydown.escape)': 'index.set(null)',
    '(document:keydown.arrowleft)': 'index() !== null && move(-1)',
    '(document:keydown.arrowright)': 'index() !== null && move(1)',
  },
})
export class PhotoGallery {
  readonly photos = input.required<Photo[]>();
  protected readonly index = signal<number | null>(null);

  protected move(step: number): void {
    const count = this.photos().length;
    this.index.update((i) => ((i ?? 0) + step + count) % count);
  }
}
