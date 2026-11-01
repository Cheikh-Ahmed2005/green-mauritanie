import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Logo } from '../layout/logo';
import { AdminAuth } from './auth';

@Component({
  selector: 'app-admin-login',
  imports: [FormsModule, Logo],
  template: `
    <div class="flex min-h-screen items-center justify-center bg-forest-dark px-4">
      <form (ngSubmit)="submit()" class="w-full max-w-sm rounded-2xl bg-white p-8 shadow-xl">
        <div class="mb-8 flex justify-center rounded-xl bg-forest p-4 text-white"><app-logo /></div>
        <h1 class="text-xl font-extrabold text-forest">Administration</h1>
        <label class="field-label mt-6" for="username">Identifiant</label>
        <input id="username" name="username" class="field" [(ngModel)]="username" autocomplete="username" required />
        <label class="field-label mt-4" for="password">Mot de passe</label>
        <input id="password" name="password" type="password" class="field" [(ngModel)]="password" autocomplete="current-password" required />
        @if (error(); as message) {
          <p class="mt-4 rounded-lg bg-flag-red/10 px-3 py-2 text-sm font-semibold text-flag-red">{{ message }}</p>
        }
        <button type="submit" class="btn-leaf mt-6 w-full" [disabled]="loading()">
          {{ loading() ? 'Connexion…' : 'Se connecter' }}
        </button>
      </form>
    </div>
  `,
})
export class AdminLogin {
  private readonly auth = inject(AdminAuth);
  private readonly router = inject(Router);

  protected username = '';
  protected password = '';
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected submit(): void {
    this.loading.set(true);
    this.error.set(null);
    this.auth.login(this.username, this.password).subscribe((error) => {
      this.loading.set(false);
      if (error) {
        this.error.set(error);
      } else {
        this.router.navigateByUrl('/admin');
      }
    });
  }
}
