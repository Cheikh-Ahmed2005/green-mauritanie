import { DatePipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, of, switchMap } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { LanguageService } from '../../core/language.service';
import { LocPipe } from '../../core/loc.pipe';

@Component({
  selector: 'app-article',
  imports: [RouterLink, DatePipe, LocPipe, TranslatePipe],
  template: `
    @if (article(); as a) {
      <article>
        <header class="bg-forest py-14 text-white">
          <div class="container-page max-w-3xl">
            <a routerLink="/medias" class="text-sm font-semibold text-gold hover:underline">← {{ 'media.back' | translate }}</a>
            <p class="mt-6 text-xs font-bold tracking-wider text-gold uppercase">
              {{ a.category }}@if (a.category && a.publishedAt) { · }{{ a.publishedAt | date: 'longDate' : undefined : language.current() }}
            </p>
            <h1 class="mt-2 text-3xl font-extrabold sm:text-4xl">{{ a | loc: 'title' }}</h1>
            @if (a | loc: 'summary'; as summary) {
              <p class="mt-4 text-lg text-white/80">{{ summary }}</p>
            }
          </div>
        </header>
        <div class="container-page max-w-3xl py-12">
          @if (a.imageUrl) {
            <img [src]="a.imageUrl" alt="" class="mb-10 w-full rounded-2xl" />
          }
          <div class="text-lg leading-relaxed whitespace-pre-line text-ink/85">{{ a | loc: 'content' }}</div>
        </div>
      </article>
    } @else if (article() === null) {
      <section class="container-page py-24 text-center">
        <p class="text-lg text-ink/70">{{ 'media.notFound' | translate }}</p>
        <a routerLink="/medias" class="btn-leaf mt-8">{{ 'media.back' | translate }}</a>
      </section>
    }
  `,
})
export class ArticlePage {
  private readonly api = inject(ApiService);
  protected readonly language = inject(LanguageService);

  /** Paramètre de route :id */
  readonly id = input.required<string>();

  protected readonly article = toSignal(
    toObservable(this.id).pipe(switchMap((id) => this.api.article(id).pipe(catchError(() => of(null))))),
  );
}
