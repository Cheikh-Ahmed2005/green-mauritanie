import { Component, input, signal } from '@angular/core';
import { LocPipe } from '../core/loc.pipe';
import { Photo } from '../core/models';

/** Galerie de photos ; un clic agrandit la photo (flèches du clavier pour naviguer). */
@Component({
  selector: 'app-photo-gallery',
  imports: [LocPipe],
  template: `
    <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      @for (photo of photos(); track photo.id; let i = $index) {
        <button type="button" class="group aspect-[4/3] overflow-hidden rounded-xl bg-sand" (click)="index.set(i)">
          <img [src]="photo.url" [alt]="photo | loc: 'caption'" class="size-full object-cover transition group-hover:scale-105" loading="lazy" />
        </button>
      }
    </div>

    @if (index() !== null) {
      @let photo = photos()[index()!];
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" (click)="index.set(null)" role="dialog" aria-modal="true">
        <figure class="max-w-5xl" (click)="$event.stopPropagation()">
          <img [src]="photo.url" [alt]="photo | loc: 'caption'" class="max-h-[80vh] w-auto rounded-lg" />
          @if (photo | loc: 'caption'; as caption) {
            <figcaption class="mt-3 text-center text-white/80">{{ caption }}</figcaption>
          }
        </figure>
        <button type="button" class="absolute top-4 right-4 rounded-full bg-white/10 p-3 text-white hover:bg-white/20" (click)="index.set(null)" aria-label="Fermer">✕</button>
        @if (photos().length > 1) {
          <button type="button" class="absolute left-4 rounded-full bg-white/10 p-3 text-2xl text-white hover:bg-white/20" (click)="move(-1); $event.stopPropagation()" aria-label="Précédente">‹</button>
          <button type="button" class="absolute right-4 rounded-full bg-white/10 p-3 text-2xl text-white hover:bg-white/20" (click)="move(1); $event.stopPropagation()" aria-label="Suivante">›</button>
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
