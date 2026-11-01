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
        <div class="relative">
          <input id="password" name="password" [type]="showPassword() ? 'text' : 'password'" class="field pr-12"
                 [(ngModel)]="password" autocomplete="current-password" required />
          <button type="button" (click)="showPassword.set(!showPassword())"
                  class="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-forest/50 hover:text-forest"
                  [attr.aria-label]="showPassword() ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
                  [attr.aria-pressed]="showPassword()">
            @if (showPassword()) {
              <svg xmlns="http://www.w3.org/2000/svg" class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A9.8 9.8 0 0 1 12 5c4.5 0 8.3 2.9 9.5 7a10 10 0 0 1-2.6 4.1M6.6 6.6A10 10 0 0 0 2.5 12c1.2 4.1 5 7 9.5 7a9.8 9.8 0 0 0 5.4-1.6" />
              </svg>
            } @else {
              <svg xmlns="http://www.w3.org/2000/svg" class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M2.5 12C3.7 7.9 7.5 5 12 5s8.3 2.9 9.5 7c-1.2 4.1-5 7-9.5 7s-8.3-2.9-9.5-7z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            }
          </button>
        </div>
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
  protected readonly showPassword = signal(false);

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
