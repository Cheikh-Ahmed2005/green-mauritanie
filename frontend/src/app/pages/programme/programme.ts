import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, of, switchMap } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { LocPipe } from '../../core/loc.pipe';
import { SiteService } from '../../core/site.service';
import { PageHeader } from '../../layout/page-header';
import { SpeakerGrid } from '../../shared/speaker-grid';

@Component({
  selector: 'app-programme',
  imports: [PageHeader, SpeakerGrid, TranslatePipe, LocPipe, RouterLink],
  template: `
    <app-page-header [eyebrow]="'programme.eyebrow' | translate: { year: site.settings()?.editionYear }" [title]="'programme.title' | translate">
      <p class="mt-4 font-semibold text-white/90">{{ site.settings() | loc: 'dates' }} · {{ site.settings() | loc: 'venue' }}</p>
    </app-page-header>

    <section class="relative py-16">
      <div class="absolute inset-0 bg-cover bg-center bg-no-repeat" style="background-image: url('/programme-bg.png'); opacity: 0.9;"></div>

      <div class="relative container-page">
      <h2 class="animate-fade-in-up section-title">{{ 'speakers.title' | translate }}</h2>
      <div class="animate-expand-width mt-3 h-0.5 rounded-full bg-gradient-to-r from-leaf to-transparent"></div>
      <p class="animate-fade-in-up mt-3 text-ink/60" style="animation-delay:150ms">{{ 'programme.speakersHint' | translate }}</p>
      <div class="animate-fade-in-up mt-10" style="animation-delay:250ms">
        @if (speakers(); as list) {
          @if (list.length) {
            <app-speaker-grid [speakers]="list" />
          } @else {
            <div class="text-center">
              <p class="text-lg text-ink/70">{{ 'programme.empty' | translate }}</p>
              <a routerLink="/participer" [queryParams]="{ type: 'SPEAKER' }" class="btn-leaf mt-6">{{ 'programme.applySpeaker' | translate }}</a>
            </div>
          }
        } @else {
          <p class="text-ink/50">{{ 'common.loading' | translate }}</p>
        }
      </div>
      </div>
    </section>
  `,
})
export class Programme {
  private readonly api = inject(ApiService);
  protected readonly site = inject(SiteService);

  protected readonly speakers = toSignal(
    this.site.content$.pipe(
      switchMap((c) => (c ? this.api.speakers(c.settings.editionYear) : of([]))),
      catchError(() => of([])),
    ),
  );
}
