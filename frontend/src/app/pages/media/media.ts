import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, filter, of, switchMap } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { SiteService } from '../../core/site.service';
import { PageHeader } from '../../layout/page-header';
import { ArticleCard } from '../../shared/article-card';
import { PhotoGallery } from '../../shared/photo-gallery';

@Component({
  selector: 'app-media',
  imports: [PageHeader, ArticleCard, PhotoGallery, TranslatePipe],
  template: `
    <app-page-header [eyebrow]="'media.eyebrow' | translate" [title]="'media.title' | translate" />

    <section class="container-page py-16">
      <h2 class="section-title">{{ 'news.title' | translate }}</h2>
      <div class="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        @for (article of articles(); track article.id) {
          <app-article-card [article]="article" />
        } @empty {
          <p class="text-ink/60">{{ 'news.empty' | translate }}</p>
        }
      </div>
    </section>

    <section class="bg-sand py-16">
      <div class="container-page">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <h2 class="section-title">{{ 'media.gallery' | translate }}</h2>
          <div class="flex gap-2">
            @for (y of years(); track y) {
              <button type="button" (click)="year.set(y)" class="rounded-full px-4 py-1.5 text-sm font-bold ring-1"
                      [class]="selectedYear() === y ? 'bg-forest text-white ring-forest' : 'bg-white ring-black/10 hover:ring-leaf'">{{ y }}</button>
            }
          </div>
        </div>
        <div class="mt-8">
          @if (photos()?.length) {
            <app-photo-gallery [photos]="photos()!" />
          } @else {
            <p class="text-ink/60">{{ 'media.noPhotos' | translate }}</p>
          }
        </div>
      </div>
    </section>
  `,
})
export class Media {
  private readonly api = inject(ApiService);
  private readonly site = inject(SiteService);

  protected readonly articles = toSignal(this.api.articles(50).pipe(catchError(() => of([]))));

  protected readonly years = computed(() => {
    const s = this.site.settings();
    return s ? [s.editionYear, s.previousEditionYear].filter((y) => !!y) : [];
  });
  protected readonly year = signal<number | null>(null);
  protected readonly selectedYear = computed(() => this.year() ?? this.years()[0] ?? null);

  protected readonly photos = toSignal(
    toObservable(this.selectedYear).pipe(
      filter((y): y is number => y !== null),
      switchMap((y) => this.api.photos(y).pipe(catchError(() => of([])))),
    ),
  );
}
