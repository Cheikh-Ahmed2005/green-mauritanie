import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, effect, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AdminRegistrationType, RegistrationStatus, STATUS_CLASSES, STATUS_LABELS, TYPE_LABELS } from './labels';
import { Toast } from './toast';

interface Registration {
  id: number;
  type: AdminRegistrationType;
  status: RegistrationStatus;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  organization?: string;
  jobTitle?: string;
  country: string;
  language?: string;
  sector?: string;
  topic?: string;
  sponsorPackage?: string;
  message?: string;
  adminNote?: string;
  editionYear: number;
  createdAt: string;
}

@Component({
  selector: 'app-registrations',
  imports: [DatePipe, FormsModule, RouterLink],
  template: `
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-extrabold text-forest">Inscriptions & messages</h1>
        <p class="mt-1 text-sm text-ink/60">Cliquez sur une ligne pour voir le détail, accepter ou refuser la demande.</p>
      </div>
      <button type="button" class="btn-gold" (click)="exportCsv()">Exporter (Excel)</button>
    </div>

    <nav class="mt-6 flex flex-wrap gap-2">
      <a routerLink="/admin/inscriptions" class="rounded-full px-4 py-1.5 text-sm font-semibold ring-1"
         [class]="!type() ? 'bg-forest text-white ring-forest' : 'bg-white ring-black/10 hover:ring-leaf'">Toutes</a>
      @for (t of types; track t) {
        <a routerLink="/admin/inscriptions" [queryParams]="{ type: t }" class="rounded-full px-4 py-1.5 text-sm font-semibold ring-1"
           [class]="type() === t ? 'bg-forest text-white ring-forest' : 'bg-white ring-black/10 hover:ring-leaf'">{{ typeLabels[t] }}</a>
      }
    </nav>

    <div class="mt-4 overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
      <table class="w-full text-left text-sm">
        <thead class="border-b border-gray-200 bg-gray-50 text-xs font-bold tracking-wider text-ink/60 uppercase">
          <tr>
            <th class="px-4 py-3">Date</th>
            <th class="px-4 py-3">Nom</th>
            <th class="px-4 py-3">Type</th>
            <th class="px-4 py-3">Organisation</th>
            <th class="px-4 py-3">Pays</th>
            <th class="px-4 py-3">Statut</th>
          </tr>
        </thead>
        <tbody>
          @for (r of rows(); track r.id) {
            <tr class="cursor-pointer border-b border-gray-100 hover:bg-gray-50" (click)="toggle(r)">
              <td class="px-4 py-3 whitespace-nowrap">{{ r.createdAt | date: 'dd/MM/yyyy HH:mm' }}</td>
              <td class="px-4 py-3 font-semibold text-forest">{{ r.firstName }} {{ r.lastName }}</td>
              <td class="px-4 py-3">{{ typeLabels[r.type] }}</td>
              <td class="px-4 py-3">{{ r.organization }}</td>
              <td class="px-4 py-3">{{ r.country }}</td>
              <td class="px-4 py-3">
                <span class="rounded-full px-2.5 py-1 text-xs font-bold" [class]="statusClasses[r.status]">{{ statusLabels[r.status] }}</span>
              </td>
            </tr>
            @if (openId() === r.id) {
              <tr class="border-b border-gray-100 bg-sand/60">
                <td colspan="6" class="px-4 py-5">
                  <dl class="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                    <div><dt class="font-semibold text-ink/60">Email</dt><dd><a class="text-leaf hover:underline" [href]="'mailto:' + r.email">{{ r.email }}</a></dd></div>
                    <div><dt class="font-semibold text-ink/60">Téléphone</dt><dd>{{ r.phone || '—' }}</dd></div>
                    <div><dt class="font-semibold text-ink/60">Fonction</dt><dd>{{ r.jobTitle || '—' }}</dd></div>
                    @if (r.sector) { <div><dt class="font-semibold text-ink/60">Secteur / expertise</dt><dd>{{ r.sector }}</dd></div> }
                    @if (r.topic) { <div><dt class="font-semibold text-ink/60">Sujet / projet</dt><dd>{{ r.topic }}</dd></div> }
                    @if (r.sponsorPackage) { <div><dt class="font-semibold text-ink/60">Package</dt><dd>{{ r.sponsorPackage }}</dd></div> }
                    <div><dt class="font-semibold text-ink/60">Langue</dt><dd>{{ r.language?.toUpperCase() }}</dd></div>
                    <div><dt class="font-semibold text-ink/60">Édition</dt><dd>{{ r.editionYear }}</dd></div>
                  </dl>
                  @if (r.message) {
                    <p class="mt-4 text-sm font-semibold text-ink/60">Message</p>
                    <p class="mt-1 rounded-lg bg-white p-3 text-sm whitespace-pre-line ring-1 ring-black/5">{{ r.message }}</p>
                  }
                  <label class="mt-4 block text-sm font-semibold text-ink/60" [for]="'note-' + r.id">Note interne</label>
                  <textarea class="field mt-1" rows="2" [id]="'note-' + r.id" [(ngModel)]="noteDraft"></textarea>
                  <div class="mt-4 flex flex-wrap gap-2">
                    <button type="button" class="btn-leaf !py-2" (click)="update(r, 'ACCEPTED')">Accepter</button>
                    <button type="button" class="btn !py-2 bg-flag-red text-white hover:opacity-90" (click)="update(r, 'REJECTED')">Refuser</button>
                    <button type="button" class="btn !py-2 border border-gray-300 bg-white" (click)="update(r, r.status)">Enregistrer la note</button>
                    @if (r.status !== 'NEW') {
                      <button type="button" class="btn !py-2 border border-gray-300 bg-white" (click)="update(r, 'NEW')">Remettre en « Nouveau »</button>
                    }
                    <button type="button" class="ml-auto text-sm font-semibold text-flag-red hover:underline" (click)="remove(r)">Supprimer</button>
                  </div>
                </td>
              </tr>
            }
          } @empty {
            <tr><td colspan="6" class="px-4 py-8 text-center text-ink/50">{{ loading() ? 'Chargement…' : 'Aucune demande.' }}</td></tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class Registrations {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(Toast);

  /** Filtre ?type=SPEAKER */
  readonly type = input<AdminRegistrationType>();

  protected readonly types = Object.keys(TYPE_LABELS) as AdminRegistrationType[];
  protected readonly typeLabels = TYPE_LABELS;
  protected readonly statusLabels = STATUS_LABELS;
  protected readonly statusClasses = STATUS_CLASSES;

  protected readonly rows = signal<Registration[]>([]);
  protected readonly loading = signal(true);
  protected readonly openId = signal<number | null>(null);
  protected noteDraft = '';

  constructor() {
    effect(() => this.load(this.type()));
  }

  private load(type: AdminRegistrationType | undefined): void {
    this.loading.set(true);
    this.http.get<Registration[]>('/api/admin/registrations', { params: type ? { type } : {} }).subscribe({
      next: (rows) => {
        this.rows.set(rows);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  protected toggle(r: Registration): void {
    this.openId.set(this.openId() === r.id ? null : r.id);
    this.noteDraft = r.adminNote ?? '';
  }

  protected update(r: Registration, status: RegistrationStatus): void {
    this.http
      .patch<Registration>(`/api/admin/registrations/${r.id}`, { status, adminNote: this.noteDraft })
      .subscribe({
        next: (saved) => {
          this.rows.update((rows) => rows.map((x) => (x.id === saved.id ? saved : x)));
          this.toast.success(status === r.status ? 'Note enregistrée' : 'Demande : ' + STATUS_LABELS[status]);
        },
        error: () => this.toast.error('La mise à jour a échoué.'),
      });
  }

  protected remove(r: Registration): void {
    if (!confirm(`Supprimer définitivement la demande de ${r.firstName} ${r.lastName} ?`)) {
      return;
    }
    this.http.delete(`/api/admin/registrations/${r.id}`).subscribe(() => {
      this.rows.update((rows) => rows.filter((x) => x.id !== r.id));
      this.openId.set(null);
      this.toast.success('Demande supprimée');
    });
  }

  protected exportCsv(): void {
    const type = this.type();
    this.http
      .get('/api/admin/registrations/export', { params: type ? { type } : {}, responseType: 'blob' })
      .subscribe((blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `inscriptions${type ? '-' + type.toLowerCase() : ''}.csv`;
        link.click();
        URL.revokeObjectURL(url);
      });
  }
}
