import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, of } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { LinesPipe } from '../../core/lines.pipe';
import { LocPipe } from '../../core/loc.pipe';
import { SiteService } from '../../core/site.service';
import { PageHeader } from '../../layout/page-header';
import { PartnerLogos } from '../../shared/partner-logos';

@Component({
  selector: 'app-partners',
  imports: [PageHeader, PartnerLogos, TranslatePipe, LocPipe, LinesPipe, RouterLink],
  template: `
    <app-page-header [eyebrow]="'partners.eyebrow' | translate" [title]="'partners.title' | translate" [subtitle]="'partners.intro' | translate" />

    <section class="bg-sand py-16">
      <div class="container-page">
        @if (partners(); as list) {
          @if (list.length) {
            <app-partner-logos [partners]="list" />
          } @else {
            <p class="text-center text-ink/60">{{ 'partners.empty' | translate }}</p>
          }
        }
      </div>
    </section>

    @if (packages().length) {
      <section class="py-16 lg:py-24">
        <div class="container-page">
          <div class="text-center">
            <p class="section-eyebrow">{{ 'sponsorship.eyebrow' | translate }}</p>
            <h2 class="section-title">{{ 'sponsorship.title' | translate }}</h2>
            <p class="mx-auto mt-3 max-w-2xl text-ink/70">{{ 'sponsorship.intro' | translate }}</p>
          </div>
          <div class="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            @for (pack of packages(); track pack.id) {
              <article class="flex flex-col rounded-2xl p-8 ring-1"
                       [class]="pack.highlighted ? 'bg-forest text-white ring-forest shadow-xl' : 'bg-white ring-black/10'">
                <h3 class="text-2xl font-extrabold" [class.text-forest]="!pack.highlighted">{{ pack.name }}</h3>
                @if (pack.price) {
                  <p class="mt-1 text-lg font-bold" [class]="pack.highlighted ? 'text-gold' : 'text-leaf'">{{ pack.price }}</p>
                }
                <ul class="mt-6 flex-1 space-y-3">
                  @for (benefit of pack | loc: 'benefits' | lines; track $index) {
                    <li class="flex gap-3 text-sm">
                      <span [class]="pack.highlighted ? 'text-gold' : 'text-leaf'">✔</span>
                      <span [class]="pack.highlighted ? 'text-white/85' : 'text-ink/80'">{{ benefit }}</span>
                    </li>
                  }
                </ul>
                @if (sponsorOpen()) {
                  <a routerLink="/participer" [queryParams]="{ type: 'SPONSOR', package: pack.name }"
                     class="mt-8" [class]="pack.highlighted ? 'btn-gold' : 'btn-leaf'">{{ 'sponsorship.cta' | translate }}</a>
                }
              </article>
            }
          </div>
        </div>
      </section>
    }
  `,
})
export class Partners {
  private readonly site = inject(SiteService);

  protected readonly partners = toSignal(inject(ApiService).partners().pipe(catchError(() => of([]))));
  protected readonly packages = computed(() => this.site.content()?.sponsorPackages ?? []);
  protected readonly sponsorOpen = computed(() =>
    (this.site.content()?.participationOptions ?? []).some((o) => o.type === 'SPONSOR'),
  );
}
