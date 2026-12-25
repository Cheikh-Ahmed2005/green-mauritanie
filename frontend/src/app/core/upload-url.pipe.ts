import { Pipe, PipeTransform } from '@angular/core';
import { environment } from '../../environments/environment';

/** Préfixe les chemins /uploads/… avec l'URL du backend Render. */
@Pipe({ name: 'uploadUrl', standalone: true })
export class UploadUrlPipe implements PipeTransform {
  transform(url: string | undefined | null): string {
    if (!url) return '';
    if (url.startsWith('/uploads/')) return environment.apiUrl + url;
    return url;
  }
}
