import { AfterViewInit, Component, computed, ElementRef, input, OnDestroy } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Partner, PartnerType } from '../core/models';

const GROUP_ORDER: PartnerType[] = [
  'ORGANISATION',
  'HIGH_PATRONAGE',
  'SPONSOR',
  'MEDIA_PARTNER',
  'EXHIBITOR',
  // Types historiques (affichés en dernier si des données existent)
  'PARTNER',
  'MEDIA',
];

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
  styles: [`
    @keyframes partnerIn {
      from { opacity: 0; transform: translateY(32px) scale(0.92); }
      to   { opacity: 1; transform: translateY(0) scale(1); }
    }
    .partner-card {
      opacity: 0;
    }
    .partner-card.in-view {
      animation: partnerIn 0.6s cubic-bezier(0.34, 1.3, 0.64, 1) both;
    }
    .partner-card::after {
      content: '';
      position: absolute; inset: 0;
      background: linear-gradient(135deg, rgba(18,183,106,0.06), transparent 60%);
      opacity: 0;
      transition: opacity 0.3s;
      pointer-events: none;
    }
    .partner-card:hover::after { opacity: 1; }

    .group-header-line {
      height: 1px;
      flex: 1;
      background: linear-gradient(90deg, transparent, rgba(245,166,35,0.4), transparent);
    }
  `],
  template: `
    @for (group of groups(); track group.type) {
      <div class="mt-16 first:mt-0">

        <!-- En-tête de groupe premium -->
        <div class="flex items-center gap-4 mb-10">
          <div class="group-header-line"></div>
          <div class="flex items-center gap-2.5 rounded-full px-5 py-2"
               style="background: rgba(245,166,35,0.08); border: 1px solid rgba(245,166,35,0.25);">
            <span class="relative flex size-2">
              <span class="absolute inline-flex size-full animate-ping rounded-full bg-gold/60 opacity-75"></span>
              <span class="relative inline-flex size-2 rounded-full bg-gold"></span>
            </span>
            <h3 class="text-xs font-extrabold tracking-[0.3em] uppercase"
                style="color: #d48c0f;">
              {{ 'partnerTypes.' + group.type | translate }}
            </h3>
          </div>
          <div class="group-header-line"></div>
        </div>

        <!-- Organisation : très grandes cartes (niveau 1) -->
        @if (group.type === 'ORGANISATION') {
          <div class="flex flex-wrap justify-center gap-8">
            @for (partner of group.partners; track partner.id; let i = $index) {
              <a [href]="partner.website || null" [attr.target]="partner.website ? '_blank' : null" rel="noopener"
                 class="partner-card group relative flex h-64 w-full max-w-[38rem] shrink-0 items-center sm:h-96 sm:w-[38rem] justify-center
                        overflow-hidden rounded-3xl bg-white
                        transition-all duration-400 hover:-translate-y-2 hover:shadow-2xl"
                 style="box-shadow: 0 6px 32px rgba(0,0,0,0.10); border: 1px solid rgba(0,0,0,0.06);"
                 [style.animation-delay]="i * 120 + 'ms'">
                @if (partner.logoUrl) {
                  <img [src]="partner.logoUrl" [alt]="partner.name"
                       class="h-full w-full object-contain p-8 transition duration-500 group-hover:scale-105"
                       loading="lazy" />
                } @else {
                  <span class="text-center text-xl font-extrabold text-forest px-6">{{ partner.name }}</span>
                }
                <div class="absolute bottom-0 inset-x-0 h-[3px] origin-left scale-x-0 transition-transform duration-400 group-hover:scale-x-100"
                     style="background: linear-gradient(90deg, #12b76a, #f5a623);"></div>
              </a>
            }
          </div>
        }

        <!-- Sous le haut patronage de : grandes cartes (niveau 2) -->
        @if (group.type === 'HIGH_PATRONAGE') {
          <div class="flex flex-wrap justify-center gap-6">
            @for (partner of group.partners; track partner.id; let i = $index) {
              <a [href]="partner.website || null" [attr.target]="partner.website ? '_blank' : null" rel="noopener"
                 class="partner-card group relative flex h-52 w-full max-w-[30rem] shrink-0 items-center sm:h-72 sm:w-[30rem] justify-center
                        overflow-hidden rounded-3xl bg-white
                        transition-all duration-400 hover:-translate-y-2 hover:shadow-2xl"
                 style="box-shadow: 0 4px 24px rgba(0,0,0,0.08); border: 1px solid rgba(0,0,0,0.06);"
                 [style.animation-delay]="i * 120 + 'ms'">
                @if (partner.logoUrl) {
                  <img [src]="partner.logoUrl" [alt]="partner.name"
                       class="h-full w-full object-contain p-6 transition duration-500 group-hover:scale-105"
                       loading="lazy" />
                } @else {
                  <span class="text-center text-base font-extrabold text-forest px-4">{{ partner.name }}</span>
                }
                <div class="absolute bottom-0 inset-x-0 h-[3px] origin-left scale-x-0 transition-transform duration-400 group-hover:scale-x-100"
                     style="background: linear-gradient(90deg, #12b76a, #f5a623);"></div>
              </a>
            }
          </div>
        }

        <!-- Sponsors : cartes moyennes -->
        @if (group.type === 'SPONSOR') {
          <div class="flex flex-wrap justify-center gap-5">
            @for (partner of group.partners; track partner.id; let i = $index) {
              <a [href]="partner.website || null" [attr.target]="partner.website ? '_blank' : null" rel="noopener"
                 class="partner-card group relative flex h-40 w-[calc(50%-0.625rem)] shrink-0 items-center sm:h-56 sm:w-64 justify-center
                        overflow-hidden rounded-2xl bg-white
                        transition-all duration-400 hover:-translate-y-2 hover:shadow-xl"
                 style="box-shadow: 0 3px 16px rgba(0,0,0,0.07); border: 1px solid rgba(245,166,35,0.15);"
                 [style.animation-delay]="i * 110 + 'ms'">
                @if (partner.tier) {
                  <span class="absolute top-2.5 right-2.5 z-10 rounded-full px-2 py-0.5 text-[9px] font-extrabold tracking-widest uppercase ring-1 {{ tierColor(partner.tier) }}">
                    {{ partner.tier }}
                  </span>
                }
                @if (partner.logoUrl) {
                  <img [src]="partner.logoUrl" [alt]="partner.name"
                       class="h-full w-full object-contain p-5 transition duration-500 group-hover:scale-105"
                       loading="lazy" />
                } @else {
                  <span class="text-center text-sm font-bold text-forest px-3">{{ partner.name }}</span>
                }
                <div class="absolute bottom-0 inset-x-0 h-[2px] origin-left scale-x-0 transition-transform duration-400 group-hover:scale-x-100"
                     style="background: linear-gradient(90deg, #f5a623, #12b76a);"></div>
              </a>
            }
          </div>
        }

        <!-- Partenaires médias / Exposants / types historiques : petites cartes -->
        @if (group.type === 'MEDIA_PARTNER' || group.type === 'EXHIBITOR' || group.type === 'PARTNER' || group.type === 'MEDIA') {
          <div class="flex flex-wrap justify-center gap-4">
            @for (partner of group.partners; track partner.id; let i = $index) {
              <a [href]="partner.website || null" [attr.target]="partner.website ? '_blank' : null" rel="noopener"
                 class="partner-card group relative flex h-36 w-[calc(50%-0.5rem)] shrink-0 items-center sm:h-44 sm:w-52 justify-center
                        overflow-hidden rounded-2xl bg-white
                        transition-all duration-400 hover:-translate-y-1.5 hover:shadow-lg"
                 style="box-shadow: 0 2px 12px rgba(0,0,0,0.06); border: 1px solid rgba(0,0,0,0.06);"
                 [style.animation-delay]="i * 90 + 'ms'">
                @if (partner.logoUrl) {
                  <img [src]="partner.logoUrl" [alt]="partner.name"
                       class="h-full w-full object-contain p-4 transition duration-500 group-hover:scale-108"
                       loading="lazy" />
                } @else {
                  <span class="text-center text-xs font-bold text-forest leading-tight px-3">{{ partner.name }}</span>
                }
                <div class="absolute bottom-0 inset-x-0 h-[2px] origin-left scale-x-0 transition-transform duration-400 group-hover:scale-x-100"
                     style="background: linear-gradient(90deg, #12b76a, #f5a623);"></div>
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

    const cards = this.el.nativeElement.querySelectorAll('.partner-card');
    cards.forEach((card: Element) => this.observer!.observe(card));
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
