import { DatePipe } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Subject, switchMap } from 'rxjs';
import { AdminAuth } from './auth';
import { Toast } from './toast';

interface AdminUserView {
  id: number;
  username: string;
  createdAt: string;
}

@Component({
  selector: 'app-admin-users',
  imports: [DatePipe, FormsModule],
  template: `
    <h1 class="text-2xl font-extrabold text-forest">Comptes administrateurs</h1>

    <!-- Changer mon mot de passe -->
    <div class="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
      <h2 class="text-lg font-bold text-forest">Changer mon mot de passe</h2>
      <p class="mt-1 text-sm text-ink/60">Connecté en tant que <strong>{{ auth.currentUsername }}</strong></p>
      <form class="mt-4 grid gap-4 sm:grid-cols-3" (ngSubmit)="changePassword()">
        <div>
          <label class="field-label">Mot de passe actuel</label>
          <input class="field" type="password" [(ngModel)]="pwForm.currentPassword" name="currentPassword"
                 placeholder="••••••••" required autocomplete="current-password" />
        </div>
        <div>
          <label class="field-label">Nouveau mot de passe</label>
          <input class="field" type="password" [(ngModel)]="pwForm.newPassword" name="newPassword"
                 placeholder="8 caractères minimum" required autocomplete="new-password" />
        </div>
        <div class="flex items-end">
          <button type="submit" class="btn-leaf w-full" [disabled]="changingPw()">
            {{ changingPw() ? 'Mise à jour…' : 'Changer le mot de passe' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Créer un nouveau compte -->
    <div class="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
      <h2 class="text-lg font-bold text-forest">Créer un nouveau compte</h2>
      <form class="mt-4 grid gap-4 sm:grid-cols-3" (ngSubmit)="submit()">
        <div>
          <label class="field-label">Nom d'utilisateur</label>
          <input class="field" type="text" [(ngModel)]="form.username" name="username"
                 placeholder="ex : moderateur" required autocomplete="off" />
        </div>
        <div>
          <label class="field-label">Mot de passe</label>
          <input class="field" type="password" [(ngModel)]="form.password" name="password"
                 placeholder="8 caractères minimum" required autocomplete="new-password" />
        </div>
        <div class="flex items-end">
          <button type="submit" class="btn-leaf w-full" [disabled]="saving()">
            {{ saving() ? 'Création…' : 'Créer le compte' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Liste des comptes existants -->
    <div class="mt-6 rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
      <div class="border-b border-gray-100 px-6 py-4">
        <h2 class="text-lg font-bold text-forest">Comptes créés via le back-office</h2>
      </div>

      @if (users(); as list) {
        @if (list.length === 0) {
          <p class="px-6 py-8 text-center text-sm text-ink/50">Aucun compte supplémentaire pour le moment.</p>
        } @else {
          <ul class="divide-y divide-gray-100">
            @for (user of list; track user.id) {
              <li class="flex items-center justify-between gap-4 px-6 py-4">
                <div>
                  <p class="font-semibold text-forest">{{ user.username }}</p>
                  <p class="text-xs text-ink/50">Créé le {{ user.createdAt | date: 'dd/MM/yyyy à HH:mm' }}</p>
                </div>
                <button type="button"
                        class="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-50"
                        [disabled]="deleting() === user.id"
                        (click)="confirmDelete(user)">
                  {{ deleting() === user.id ? 'Suppression…' : 'Supprimer' }}
                </button>
              </li>
            }
          </ul>
        }
      } @else {
        <p class="px-6 py-8 text-center text-sm text-ink/50">Chargement…</p>
      }
    </div>
  `,
})
export class AdminUsers {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(Toast);
  protected readonly auth = inject(AdminAuth);

  private readonly refresh$ = new Subject<void>();

  protected readonly users = toSignal(
    this.refresh$.pipe(switchMap(() => this.http.get<AdminUserView[]>('/api/admin/admin-users'))),
    { initialValue: null },
  );

  // Formulaire création
  protected form = { username: '', password: '' };
  protected readonly saving = signal(false);

  // Formulaire changement de mot de passe
  protected pwForm = { currentPassword: '', newPassword: '' };
  protected readonly changingPw = signal(false);
  protected readonly deleting = signal<number | null>(null);

  constructor() {
    this.refresh$.next();
  }

  protected changePassword(): void {
    if (!this.pwForm.currentPassword || !this.pwForm.newPassword) return;
    this.changingPw.set(true);
    this.http.put('/api/admin/admin-users/change-password', this.pwForm).subscribe({
      next: () => {
        this.toast.success('Mot de passe mis à jour');
        // Mettre à jour le token HTTP Basic pour rester connecté
        this.auth.updateToken(this.auth.currentUsername, this.pwForm.newPassword);
        this.pwForm = { currentPassword: '', newPassword: '' };
        this.changingPw.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.toast.error(err.error?.message ?? err.error ?? 'Erreur lors du changement de mot de passe');
        this.changingPw.set(false);
      },
    });
  }

  protected submit(): void {
    if (!this.form.username.trim() || !this.form.password) return;
    this.saving.set(true);
    this.http.post<AdminUserView>('/api/admin/admin-users', this.form).subscribe({
      next: () => {
        this.toast.success('Compte créé avec succès');
        this.form = { username: '', password: '' };
        this.saving.set(false);
        this.refresh$.next();
      },
      error: (err: HttpErrorResponse) => {
        this.toast.error(err.error?.message ?? err.error ?? 'Erreur lors de la création');
        this.saving.set(false);
      },
    });
  }

  protected confirmDelete(user: AdminUserView): void {
    if (!confirm(`Supprimer le compte « ${user.username} » ? Cette action est irréversible.`)) return;
    this.deleting.set(user.id);
    this.http.delete(`/api/admin/admin-users/${user.id}`).subscribe({
      next: () => {
        this.toast.success('Compte supprimé');
        this.deleting.set(null);
        this.refresh$.next();
      },
      error: (err: HttpErrorResponse) => {
        this.toast.error(err.error?.message ?? 'Erreur lors de la suppression');
        this.deleting.set(null);
      },
    });
  }
}