import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Article, Partner, Photo, RegistrationRequest, Speaker } from './models';

/** Accès à l'API publique. */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  featuredSpeakers(): Observable<Speaker[]> {
    return this.http.get<Speaker[]>('/api/public/speakers');
  }

  speakers(year: number): Observable<Speaker[]> {
    return this.http.get<Speaker[]>('/api/public/speakers', { params: { year } });
  }

  /** Sans année : les partenaires de l'édition en cours. */
  partners(year?: number): Observable<Partner[]> {
    return this.http.get<Partner[]>('/api/public/partners', { params: year ? { year } : {} });
  }

  articles(limit = 12): Observable<Article[]> {
    return this.http.get<Article[]>('/api/public/articles', { params: { limit } });
  }

  article(id: number | string): Observable<Article> {
    return this.http.get<Article>(`/api/public/articles/${id}`);
  }

  photos(year: number): Observable<Photo[]> {
    return this.http.get<Photo[]>('/api/public/photos', { params: { year } });
  }

  register(request: RegistrationRequest): Observable<{ id: number }> {
    return this.http.post<{ id: number }>('/api/public/registrations', request);
  }
}
