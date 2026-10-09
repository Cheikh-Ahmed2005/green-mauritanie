import { Pipe, PipeTransform, inject } from '@angular/core';
import { LanguageService } from './language.service';

/**
 * Lit la version traduite d'un champ venant de l'API.
 * Exemple : {{ speaker | loc: 'jobTitle' }} lit jobTitleEn en anglais, jobTitleFr sinon
 * (et retombe sur le français si la traduction anglaise est vide).
 */
@Pipe({ name: 'loc', pure: false })
export class LocPipe implements PipeTransform {
  private readonly language = inject(LanguageService);

  transform(item: object | null | undefined, field: string): string {
    if (!item) {
      return '';
    }
    const values = item as Record<string, unknown>;
    const fr = values[field + 'Fr'] as string | undefined;
    const en = values[field + 'En'] as string | undefined;
    return (this.language.current() === 'en' && en ? en : fr) ?? '';
  }
}
