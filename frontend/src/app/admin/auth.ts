import { HttpClient, HttpErrorResponse, HttpHeaders, HttpInterceptorFn } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Observable, catchError, map, of, tap, throwError } from 'rxjs';

const STORAGE_KEY = 'gm-admin-auth';

function readToken(): string | null {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Connexion à l'administration (HTTP Basic, conservée le temps de la session du navigateur). */
@Injectable({ providedIn: 'root' })
export class AdminAuth {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly token = signal<string | null>(readToken());

  login(username: string, password: string): Observable<boolean> {
    const token = btoa(unescape(encodeURIComponent(`${username}:${password}`)));
    const headers = new HttpHeaders({ Authorization: `Basic ${token}`, 'X-Requested-With': 'XMLHttpRequest' });
    return this.http.get('/api/admin/settings', { headers }).pipe(
      tap(() => {
        this.token.set(token);
        try {
          sessionStorage.setItem(STORAGE_KEY, token);
        } catch {
          // la connexion fonctionne quand même pour cet onglet
        }
      }),
      map(() => true),
      catchError(() => of(false)),
    );
  }

  logout(): void {
    this.token.set(null);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // rien à nettoyer
    }
    this.router.navigateByUrl('/admin/login');
  }

  /** Met à jour le token après un changement de mot de passe. */
  updateToken(username: string, newPassword: string): void {
    const token = btoa(unescape(encodeURIComponent(`${username}:${newPassword}`)));
    this.token.set(token);
    try {
      sessionStorage.setItem(STORAGE_KEY, token);
    } catch {
      // ignore
    }
  }

  /** Nom d'utilisateur extrait du token courant. */
  get currentUsername(): string {
    try {
      return decodeURIComponent(escape(atob(this.token() ?? ''))).split(':')[0];
    } catch {
      return '';
    }
  }
}

/** Ajoute l'authentification aux appels /api/admin et renvoie vers la connexion si elle expire. */
export const adminAuthInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/admin') || req.headers.has('Authorization')) {
    return next(req);
  }
  const auth = inject(AdminAuth);
  const token = auth.token();
  const authorized = req.clone({
    setHeaders: {
      ...(token ? { Authorization: `Basic ${token}` } : {}),
      // Évite la fenêtre de connexion native du navigateur sur une erreur 401.
      'X-Requested-With': 'XMLHttpRequest',
    },
  });
  return next(authorized).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        auth.logout();
      }
      return throwError(() => error);
    }),
  );
};

export const adminGuard: CanActivateFn = () =>
  inject(AdminAuth).token() ? true : inject(Router).parseUrl('/admin/login');
