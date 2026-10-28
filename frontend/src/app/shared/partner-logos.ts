import { AfterViewInit, Component, computed, ElementRef, input, OnDestroy } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Partner, PartnerType } from '../core/models';

const GROUP_ORDER: PartnerType[] = ['INSTITUTIONAL', 'SPONSOR', 'PARTNER', 'MEDIA'];

const TIER_COLORS: Record<string, string> = {
  platinum: 'bg-slate-100 text-slate-600 ring-slate-300',
  gold:     'bg-amber-50  text-amber-700  ring-amber-300',
  silver:   'bg-gray-100  text-gray-500   ring-gray-300',
  bronze:   'bg-orange-50 text-orange-600 ring-orange-300',
};

function tierColor(tier: string): string {
  const key = tier.toLowerCase();
  return TIER_COLORS[key] ?? 'bg-leaf/10 text-leaf ring-leaf/30';
}

/** Logos des partenaires, regroupés par type avec hiérarchie visuelle. */
@Component({
  selector: 'app-partner-logos',
  imports: [TranslatePipe],
  template: `
    @for (group of groups(); track group.type) {

      <!-- En-tête de groupe -->
      <div class="mt-16 first:mt-0">
        <div class="flex items-center gap-4">
          <div class="h-px flex-1 bg-leaf/20"></div>
          <h3 class="px-4 text-base font-extrabold tracking-widest text-leaf uppercase">
            {{ 'partnerTypes.' + group.type | translate }}
          </h3>
          <div class="h-px flex-1 bg-leaf/20"></div>
        </div>

        <!-- Institutionnels : grandes cartes centrées -->
        @if (group.type === 'INSTITUTIONAL') {
          <div class="mt-8 flex flex-wrap justify-center gap-5">
            @for (partner of group.partners; track partner.id; let i = $index) {
              <a [href]="partner.website || null" [attr.target]="partner.website ? '_blank' : null" rel="noopener"
                 class="animate-logo-in group relative flex h-36 w-44 shrink-0 flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/8 transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:ring-leaf/40"
                 [style.animation-delay]="i * 150 + 'ms'">
                @if (partner.logoUrl) {
                  <img [src]="partner.logoUrl" [alt]="partner.name"
                       class="max-h-16 w-auto max-w-full object-contain transition duration-300 group-hover:scale-105"
                       loading="lazy" />
                } @else {
                  <span class="text-center text-base font-extrabold text-forest">{{ partner.name }}</span>
                }
                @if (partner.tier) {
                  <span class="rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-widest uppercase ring-1 {{ tierColor(partner.tier) }}">
                    {{ partner.tier }}
                  </span>
                }
              </a>
            }
          </div>
        }

        <!-- Sponsors : cartes moyennes centrées -->
        @if (group.type === 'SPONSOR') {
          <div class="mt-8 flex flex-wrap justify-center gap-4">
            @for (partner of group.partners; track partner.id; let i = $index) {
              <a [href]="partner.website || null" [attr.target]="partner.website ? '_blank' : null" rel="noopener"
                 class="animate-logo-in group relative flex h-32 w-40 shrink-0 flex-col items-center justify-center gap-2 overflow-hidden rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/8 transition duration-200 hover:-translate-y-1 hover:shadow-md hover:ring-gold/50"
                 [style.animation-delay]="i * 150 + 'ms'">
                @if (partner.tier) {
                  <span class="absolute top-2 right-2 rounded-full px-2 py-0.5 text-[9px] font-extrabold tracking-widest uppercase ring-1 {{ tierColor(partner.tier) }}">
                    {{ partner.tier }}
                  </span>
                }
                @if (partner.logoUrl) {
                  <img [src]="partner.logoUrl" [alt]="partner.name"
                       class="max-h-14 w-auto max-w-full object-contain transition duration-300 group-hover:scale-105"
                       loading="lazy" />
                } @else {
                  <span class="text-center text-sm font-bold text-forest">{{ partner.name }}</span>
                }
              </a>
            }
          </div>
        }

        <!-- Partenaires & Médias : petites cartes centrées -->
        @if (group.type === 'PARTNER' || group.type === 'MEDIA') {
          <div class="mt-8 flex flex-wrap justify-center gap-3">
            @for (partner of group.partners; track partner.id; let i = $index) {
              <a [href]="partner.website || null" [attr.target]="partner.website ? '_blank' : null" rel="noopener"
                 class="animate-logo-in group flex h-24 w-32 shrink-0 flex-col items-center justify-center gap-1.5 rounded-xl bg-white p-3 shadow-sm ring-1 ring-black/8 transition duration-200 hover:-translate-y-0.5 hover:shadow-md hover:ring-leaf/30"
                 [style.animation-delay]="i * 120 + 'ms'">
                @if (partner.logoUrl) {
                  <img [src]="partner.logoUrl" [alt]="partner.name"
                       class="max-h-10 w-auto max-w-full object-contain transition duration-300 group-hover:scale-105"
                       loading="lazy" />
                } @else {
                  <span class="text-center text-xs font-bold text-forest leading-tight">{{ partner.name }}</span>
                }
              </a>
            }
          </div>
        }

      </div>
    }
  `,
})
export class PartnerLogos implements AfterViewInit, OnDestroy {
  readonly partners = input.required<Partner[]>();

  protected readonly tierColor = tierColor;

  protected readonly groups = computed(() =>
    GROUP_ORDER.map((type) => ({ type, partners: this.partners().filter((p) => p.type === type) })).filter(
      (g) => g.partners.length,
    ),
  );

  private observer?: IntersectionObserver;

  constructor(private el: ElementRef) {}

  ngAfterViewInit(): void {
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            this.observer?.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 },
    );

    const cards = this.el.nativeElement.querySelectorAll('.animate-logo-in');
    cards.forEach((card: Element) => this.observer!.observe(card));
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
