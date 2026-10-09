import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable, catchError, of, shareReplay } from 'rxjs';
import { SiteContent } from './models';

/** Contenu éditorial commun (paramètres, chiffres clés, thématiques...), chargé une fois depuis l'API. */
@Injectable({ providedIn: 'root' })
export class SiteService {
  /** Émet une seule fois ; null si l'API est injoignable. */
  readonly content$: Observable<SiteContent | null> = inject(HttpClient)
    .get<SiteContent>('/api/public/site')
    .pipe(
      catchError(() => of(null)),
      shareReplay(1),
    );

  /** undefined tant que le chargement n'est pas terminé. */
  readonly content = toSignal(this.content$);
  readonly settings = computed(() => this.content()?.settings);
}
