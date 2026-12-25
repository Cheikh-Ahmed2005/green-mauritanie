import { DatePipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { LanguageService } from '../core/language.service';
import { LocPipe } from '../core/loc.pipe';
import { Article } from '../core/models';
import { UploadUrlPipe } from '../core/upload-url.pipe';

@Component({
  selector: 'app-article-card',
  imports: [RouterLink, DatePipe, LocPipe, TranslatePipe, UploadUrlPipe],
  template: `
    @let a = article();
    <a [routerLink]="['/medias', a.id]"
       class="group relative block h-full overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5
              transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-leaf/20">

      <!-- Barre verte en haut qui s'étire au hover -->
      <span class="absolute top-0 inset-x-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-leaf to-forest
                   transition duration-300 group-hover:scale-x-100" aria-hidden="true"></span>

      <!-- Image -->
      <div class="relative aspect-[16/10] overflow-hidden bg-sand">
        @if (a.imageUrl) {
          <img [src]="a.imageUrl | uploadUrl" alt="" class="size-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
        }
        <!-- Overlay dégradé au hover -->
        <div class="absolute inset-0 bg-gradient-to-t from-forest/40 to-transparent
                    opacity-0 transition duration-300 group-hover:opacity-100"></div>
      </div>

      <div class="p-6">
        <p class="text-xs font-bold tracking-wider text-leaf uppercase">
          {{ a.category }}@if (a.category && a.publishedAt) { · }{{ a.publishedAt | date: 'longDate' : undefined : language.current() }}
        </p>
        <h3 class="mt-2 text-lg font-bold text-forest transition duration-200 group-hover:text-leaf">{{ a | loc: 'title' }}</h3>
        <p class="mt-2 line-clamp-3 text-sm text-ink/70">{{ a | loc: 'summary' }}</p>
        <!-- Flèche animée -->
        <span class="mt-4 inline-flex items-center gap-1 text-sm font-bold text-leaf">
          {{ 'news.readMore' | translate }}
          <svg class="size-4 transition duration-200 group-hover:translate-x-1" fill="none" stroke="currentColor"
               stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
            <path d="M5 12h14M13 6l6 6-6 6"/>
          </svg>
        </span>
      </div>
    </a>
  `,
})
export class ArticleCard {
  readonly article = input.required<Article>();
  protected readonly language = inject(LanguageService);
}
