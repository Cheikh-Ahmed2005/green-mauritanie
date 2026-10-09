import { Component, computed, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LinesPipe } from '../../core/lines.pipe';
import { LocPipe } from '../../core/loc.pipe';
import { SiteService } from '../../core/site.service';

@Component({
  selector: 'app-about',
  imports: [TranslatePipe, LocPipe, LinesPipe],
  template: `
    <section class="bg-forest py-16 text-white">
      <div class="container-page">
        <p class="section-eyebrow !text-gold">{{ 'about.eyebrow' | translate }}</p>
        <h1 class="mt-2 text-4xl font-extrabold">{{ 'about.title' | translate }}</h1>
        <p class="mt-4 max-w-3xl text-lg whitespace-pre-line text-white/80">{{ settings() | loc: 'aboutIntro' }}</p>
      </div>
    </section>

    <section class="py-16">
      <div class="container-page grid gap-8 md:grid-cols-2">
        <div class="rounded-2xl bg-sand p-8">
          <h2 class="text-2xl font-extrabold text-forest">{{ 'about.visionTitle' | translate }}</h2>
          <p class="mt-3 text-lg whitespace-pre-line text-ink/80">{{ settings() | loc: 'vision' }}</p>
        </div>
        <div class="rounded-2xl bg-sand p-8">
          <h2 class="text-2xl font-extrabold text-forest">{{ 'about.missionTitle' | translate }}</h2>
          <p class="mt-3 text-lg whitespace-pre-line text-ink/80">{{ settings() | loc: 'mission' }}</p>
        </div>
      </div>

      @let steps = settings() | loc: 'journey' | lines;
      @if (steps.length) {
      <div class="container-page mt-16">
        <h2 class="section-title">{{ 'about.journeyTitle' | translate }}</h2>
        <ol class="mt-8 grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
          @for (step of steps; track $index; let i = $index) {
            <li class="rounded-xl border-t-4 bg-white p-5 shadow-sm ring-1 ring-black/5"
                [class]="i < 2 ? 'border-leaf' : 'border-gold'">
              <span class="text-sm font-bold text-ink/50">0{{ i + 1 }}</span>
              <p class="mt-1 font-bold text-forest">{{ step }}</p>
            </li>
          }
        </ol>
      </div>
      }
    </section>
  `,
})
export class About {
  private readonly content = inject(SiteService).content;
  protected readonly settings = computed(() => this.content()?.settings);
}
