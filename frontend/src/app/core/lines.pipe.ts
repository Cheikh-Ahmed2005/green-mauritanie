import { Pipe, PipeTransform } from '@angular/core';

/** Découpe un texte saisi « un élément par ligne » en liste (lignes vides ignorées). */
@Pipe({ name: 'lines' })
export class LinesPipe implements PipeTransform {
  transform(value: string | null | undefined): string[] {
    return (value ?? '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  }
}
