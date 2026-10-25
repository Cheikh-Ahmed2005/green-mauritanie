import { Component, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, forkJoin, of, switchMap } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { PageHeader } from '../../layout/page-header';
import { PartnerLogos } from '../../shared/partner-logos';
import { PhotoGallery } from '../../shared/photo-gallery';
import { SpeakerGrid } from '../../shared/speaker-grid';

/** Archive d'une édition : speakers, partenaires et photos de l'année. */
@Component({
  selector: 'app-edition',
  imports: [PageHeader, SpeakerGrid, PartnerLogos, PhotoGallery, TranslatePipe],
  template: `
    <app-page-header [eyebrow]="'edition.eyebrow' | translate" [title]="'edition.title' | translate: { year: year() }" />

    @if (data(); as d) {
      @if (!d.speakers.length && !d.partners.length && !d.photos.length) {
        <p class="container-page py-20 text-center text-lg text-ink/60">{{ 'edition.empty' | translate }}</p>
      }
      @if (d.photos.length) {
        <section class="container-page py-16">
          <h2 class="animate-fade-in-up section-title">{{ 'media.gallery' | translate }}</h2>
          <div class="animate-expand-width mt-3 h-0.5 rounded-full bg-gradient-to-r from-leaf to-transparent"></div>
          <div class="animate-fade-in-up mt-8" style="animation-delay:200ms"><app-photo-gallery [photos]="d.photos" /></div>
        </section>
      }
      @if (d.speakers.length) {
        <section class="bg-sand py-16">
          <div class="container-page">
            <h2 class="animate-fade-in-up section-title">{{ 'speakers.title' | translate }}</h2>
            <div class="animate-expand-width mt-3 h-0.5 rounded-full bg-gradient-to-r from-leaf to-transparent"></div>
            <div class="animate-fade-in-up mt-8" style="animation-delay:200ms"><app-speaker-grid [speakers]="d.speakers" /></div>
          </div>
        </section>
      }
      @if (d.partners.length) {
        <section class="container-page py-16">
          <h2 class="animate-fade-in-up section-title mb-3 text-center">{{ 'partners.title' | translate }}</h2>
          <div class="animate-expand-width mx-auto mb-10 h-0.5 rounded-full bg-gradient-to-r from-transparent via-leaf to-transparent"></div>
          <div class="animate-fade-in-up" style="animation-delay:150ms"><app-partner-logos [partners]="d.partners" /></div>
        </section>
      }
    }
  `,
})
export class Edition {
  private readonly api = inject(ApiService);

  /** Paramètre de route :year */
  readonly year = input.required<string>();

  protected readonly data = toSignal(
    toObservable(this.year).pipe(
      switchMap((y) =>
        forkJoin({
          speakers: this.api.speakers(+y).pipe(catchError(() => of([]))),
          partners: this.api.partners(+y).pipe(catchError(() => of([]))),
          photos: this.api.photos(+y).pipe(catchError(() => of([]))),
        }),
      ),
    ),
  );
}
