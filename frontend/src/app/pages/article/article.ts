import { DatePipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, of, switchMap } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { LanguageService } from '../../core/language.service';
import { LocPipe } from '../../core/loc.pipe';
import { UploadUrlPipe } from '../../core/upload-url.pipe';

@Component({
  selector: 'app-article',
  imports: [RouterLink, DatePipe, LocPipe, TranslatePipe, UploadUrlPipe],
  template: `
    @if (article(); as a) {
      <article>
        <header class="bg-forest py-14 text-white">
          <div class="container-page max-w-3xl">
            <a routerLink="/medias" class="animate-fade-in-up inline-flex items-center gap-1 text-sm font-semibold text-gold transition duration-200 hover:gap-2 hover:underline">
              <span class="rtl:rotate-180 inline-block transition-transform duration-200">←</span>
              {{ 'media.back' | translate }}
            </a>
            <p class="animate-fade-in-up mt-6 text-xs font-bold tracking-wider text-gold uppercase" style="animation-delay:100ms">
              {{ a.category }}@if (a.category && a.publishedAt) { · }{{ a.publishedAt | date: 'longDate' : undefined : language.current() }}
            </p>
            <h1 class="animate-fade-in-up mt-2 text-3xl font-extrabold sm:text-4xl" style="animation-delay:200ms">{{ a | loc: 'title' }}</h1>
            <div class="animate-expand-width mt-4 h-px bg-gradient-to-r from-gold/60 to-transparent rtl:bg-gradient-to-l" style="animation-delay:300ms"></div>
            @if (a | loc: 'summary'; as summary) {
              <p class="animate-fade-in-up mt-4 text-lg text-white/80" style="animation-delay:350ms">{{ summary }}</p>
            }
          </div>
        </header>
        <div class="container-page max-w-3xl py-12">
          @if (a.imageUrl) {
            <img [src]="a.imageUrl | uploadUrl" alt="" class="animate-fade-in-up mb-10 w-full rounded-2xl shadow-lg" />
          }
          <div class="animate-fade-in-up text-lg leading-relaxed whitespace-pre-line text-ink/85" style="animation-delay:150ms">{{ a | loc: 'content' }}</div>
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
