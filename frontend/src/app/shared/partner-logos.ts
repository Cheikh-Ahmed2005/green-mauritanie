import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Partner, PartnerType } from '../core/models';

const GROUP_ORDER: PartnerType[] = ['INSTITUTIONAL', 'SPONSOR', 'PARTNER', 'MEDIA'];

/** Logos des partenaires, regroupés par type (institutionnels, sponsors, partenaires, médias). */
@Component({
  selector: 'app-partner-logos',
  imports: [TranslatePipe],
  template: `
    @for (group of groups(); track group.type) {
      <div class="mt-12 first:mt-0">
        <h3 class="text-center text-sm font-bold tracking-[0.2em] text-ink/50 uppercase">{{ 'partnerTypes.' + group.type | translate }}</h3>
        <div class="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          @for (partner of group.partners; track partner.id) {
            <a [href]="partner.website || null" target="_blank" rel="noopener"
               class="flex h-28 flex-col items-center justify-center gap-2 rounded-xl bg-white p-4 ring-1 ring-black/5 transition hover:shadow-md">
              @if (partner.logoUrl) {
                <img [src]="partner.logoUrl" [alt]="partner.name" class="max-h-14 w-auto max-w-full object-contain" loading="lazy" />
              } @else {
                <span class="text-center font-bold text-forest">{{ partner.name }}</span>
              }
              @if (partner.tier) {
                <span class="text-[11px] font-bold tracking-wider text-gold-dark uppercase">{{ partner.tier }}</span>
              }
            </a>
          }
        </div>
      </div>
    }
  `,
})
export class PartnerLogos {
  readonly partners = input.required<Partner[]>();

  protected readonly groups = computed(() =>
    GROUP_ORDER.map((type) => ({ type, partners: this.partners().filter((p) => p.type === type) })).filter(
      (g) => g.partners.length,
    ),
  );
}
