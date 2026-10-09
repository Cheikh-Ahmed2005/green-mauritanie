import { HttpClient } from '@angular/common/http';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AdminRegistrationType, TYPE_LABELS } from './labels';

interface Stats {
  total: number;
  newCount: number;
  byType: Partial<Record<AdminRegistrationType, number>>;
  byCountry: Record<string, number>;
}

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  template: `
    <h1 class="text-2xl font-extrabold text-forest">Tableau de bord</h1>

    @if (stats(); as s) {
      <div class="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-7">
        <a routerLink="/admin/inscriptions" class="rounded-2xl bg-forest p-5 text-white shadow-sm">
          <div class="text-3xl font-extrabold">{{ s.total }}</div>
          <div class="mt-1 text-sm text-white/70">Demandes au total</div>
          @if (s.newCount) {
            <div class="mt-3 inline-block rounded-full bg-gold px-2.5 py-0.5 text-xs font-extrabold text-forest-dark">{{ s.newCount }} à traiter</div>
          }
        </a>
        @for (type of types; track type) {
          <a routerLink="/admin/inscriptions" [queryParams]="{ type }" class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 hover:ring-leaf">
            <div class="text-3xl font-extrabold text-forest">{{ s.byType[type] ?? 0 }}</div>
            <div class="mt-1 text-sm text-ink/60">{{ typeLabels[type] }}</div>
          </a>
        }
      </div>

      <div class="mt-8 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
        <h2 class="text-lg font-bold text-forest">Pays représentés ({{ countries().length }})</h2>
        @for (c of countries(); track c.name) {
          <div class="mt-3 flex items-center gap-3 text-sm">
            <span class="w-40 shrink-0 truncate font-semibold">{{ c.name }}</span>
            <div class="h-2.5 flex-1 rounded-full bg-gray-100">
              <div class="h-full rounded-full bg-leaf" [style.width.%]="(c.count / maxCount()) * 100"></div>
            </div>
            <span class="w-8 text-right tabular-nums">{{ c.count }}</span>
          </div>
        } @empty {
          <p class="mt-3 text-sm text-ink/50">Aucune inscription pour le moment.</p>
        }
      </div>
    } @else {
      <p class="mt-6 text-ink/50">Chargement…</p>
    }
  `,
})
export class Dashboard {
  protected readonly stats = toSignal(inject(HttpClient).get<Stats>('/api/admin/registrations/stats'));
  protected readonly types = Object.keys(TYPE_LABELS) as AdminRegistrationType[];
  protected readonly typeLabels = TYPE_LABELS;

  protected readonly countries = computed(() =>
    Object.entries(this.stats()?.byCountry ?? {}).map(([name, count]) => ({ name, count })),
  );
  protected readonly maxCount = computed(() => Math.max(1, ...this.countries().map((c) => c.count)));
}
