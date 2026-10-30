import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../environments/environment';

/** Préfixe les appels /api avec l'adresse du backend (/greenbe en production). */
export const apiUrlInterceptor: HttpInterceptorFn = (req, next) =>
  environment.apiUrl && req.url.startsWith('/api/')
    ? next(req.clone({ url: environment.apiUrl + req.url }))
    : next(req);
