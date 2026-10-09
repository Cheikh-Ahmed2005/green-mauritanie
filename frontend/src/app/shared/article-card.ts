import { DatePipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { LanguageService } from '../core/language.service';
import { LocPipe } from '../core/loc.pipe';
import { Article } from '../core/models';

@Component({
  selector: 'app-article-card',
  imports: [RouterLink, DatePipe, LocPipe, TranslatePipe],
  template: `
    @let a = article();
    <a [routerLink]="['/medias', a.id]" class="group block h-full overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 transition hover:shadow-lg">
      <div class="aspect-[16/10] overflow-hidden bg-sand">
        @if (a.imageUrl) {
          <img [src]="a.imageUrl" alt="" class="size-full object-cover transition group-hover:scale-105" loading="lazy" />
        }
      </div>
      <div class="p-6">
        <p class="text-xs font-bold tracking-wider text-leaf uppercase">
          {{ a.category }}@if (a.category && a.publishedAt) { · }{{ a.publishedAt | date: 'longDate' : undefined : language.current() }}
        </p>
        <h3 class="mt-2 text-lg font-bold text-forest group-hover:text-leaf">{{ a | loc: 'title' }}</h3>
        <p class="mt-2 line-clamp-3 text-sm text-ink/70">{{ a | loc: 'summary' }}</p>
        <span class="mt-4 inline-block text-sm font-bold text-leaf">{{ 'news.readMore' | translate }} →</span>
      </div>
    </a>
  `,
})
export class ArticleCard {
  readonly article = input.required<Article>();
  protected readonly language = inject(LanguageService);
}
