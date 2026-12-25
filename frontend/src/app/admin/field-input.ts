import { HttpClient, HttpErrorResponse, HttpEventType } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { ControlContainer, FormsModule } from '@angular/forms';
import { UploadUrlPipe } from '../core/upload-url.pipe';
import { FieldDef } from './fields';

/** Affiche et édite un champ d'une fiche (le modèle est modifié directement). */
@Component({
  selector: 'app-field-input',
  imports: [FormsModule, UploadUrlPipe],
  host: { '[class.sm:col-span-2]': 'field().wide' },
  // Rattache les champs au formulaire parent (validation des champs obligatoires).
  viewProviders: [{ provide: ControlContainer, useFactory: () => inject(ControlContainer, { skipSelf: true }) }],
  template: `
    @let f = field();
    @let m = model();
    @switch (f.type) {
      @case ('checkbox') {
        <label class="flex items-center gap-3 pt-6 text-sm font-semibold text-forest">
          <input type="checkbox" class="size-4 accent-leaf" [name]="f.key" [(ngModel)]="m[f.key]" />
          {{ f.label }}
        </label>
      }
      @case ('textarea') {
        <label class="field-label" [for]="f.key">{{ f.label }}@if (f.required) { * }</label>
        <textarea class="field" rows="5" [id]="f.key" [name]="f.key" [(ngModel)]="m[f.key]" [required]="!!f.required"></textarea>
      }
      @case ('select') {
        <label class="field-label" [for]="f.key">{{ f.label }}@if (f.required) { * }</label>
        <select class="field" [id]="f.key" [name]="f.key" [(ngModel)]="m[f.key]" [required]="!!f.required">
          @if (!f.required) { <option [ngValue]="null"></option> }
          @for (o of f.options; track o.value) {
            <option [ngValue]="o.value">{{ o.label }}</option>
          }
        </select>
      }
      @case ('datetime') {
        <label class="field-label" [for]="f.key">{{ f.label }}</label>
        <input type="datetime-local" class="field" [id]="f.key" [name]="f.key"
               [ngModel]="toLocalInput(m[f.key])" (ngModelChange)="m[f.key] = fromLocalInput($event)" />
      }
      <!-- Même bloc pour les images et les vidéos -->
      @case (f.type === 'image' || f.type === 'video' ? f.type : '') {
        <span class="field-label">{{ f.label }}@if (f.required) { * }</span>
        <div class="flex flex-wrap items-center gap-4">
          @if (m[f.key]) {
            @if (f.type === 'video') {
              <video [src]="m[f.key] | uploadUrl" [muted]="true" loop autoplay playsinline class="h-24 w-40 rounded-lg bg-gray-100 object-cover ring-1 ring-black/10"></video>
            } @else {
              <img [src]="m[f.key] | uploadUrl" alt="" class="h-20 w-20 rounded-lg bg-gray-100 object-contain ring-1 ring-black/10" />
            }
          }
          <label class="btn cursor-pointer border border-gray-300 bg-white !normal-case text-forest hover:bg-gray-50">
            {{ uploading() ? 'Envoi… ' + progress() + ' %' : m[f.key] ? 'Remplacer' : 'Choisir un fichier' }}
            <input type="file" class="sr-only" [disabled]="uploading()"
                   [accept]="f.type === 'video' ? 'video/mp4,video/webm' : 'image/png,image/jpeg,image/webp'" (change)="upload($event)" />
          </label>
          @if (m[f.key]) {
            <button type="button" class="text-sm font-semibold text-flag-red" (click)="m[f.key] = null">Retirer</button>
          }
        </div>
        @if (uploadError()) { <p class="mt-1 text-sm text-flag-red">{{ uploadError() }}</p> }
      }
      @default {
        <label class="field-label" [for]="f.key">{{ f.label }}@if (f.required) { * }</label>
        <input class="field" [type]="f.type" [id]="f.key" [name]="f.key" [(ngModel)]="m[f.key]" [required]="!!f.required" />
      }
    }
    @if (f.hint) { <p class="mt-1 text-xs text-ink/50">{{ f.hint }}</p> }
  `,
})
export class FieldInput {
  private readonly http = inject(HttpClient);

  readonly field = input.required<FieldDef>();
  readonly model = input.required<Record<string, any>>();

  protected readonly uploading = signal(false);
  protected readonly uploadError = signal('');
  protected readonly progress = signal(0);

  /** "2026-12-08T09:00:00Z" → "2026-12-08T09:00" (heure de Nouakchott = UTC). */
  protected toLocalInput(value: unknown): string {
    return typeof value === 'string' ? value.slice(0, 16) : '';
  }

  protected fromLocalInput(value: string): string | null {
    return value ? value + ':00Z' : null;
  }

  protected upload(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) {
      return;
    }
    const video = this.field().type === 'video';
    const maxMb = video ? 100 : 10;
    if (file.size > maxMb * 1024 * 1024) {
      this.uploadError.set(`Fichier trop lourd : ${maxMb} Mo maximum.`);
      return;
    }
    const data = new FormData();
    data.append('file', file);
    this.uploading.set(true);
    this.progress.set(0);
    this.uploadError.set('');
    this.http.post<{ url: string }>('/api/admin/uploads', data, { reportProgress: true, observe: 'events' }).subscribe({
      next: (event) => {
        if (event.type === HttpEventType.UploadProgress && event.total) {
          this.progress.set(Math.round((event.loaded / event.total) * 100));
        } else if (event.type === HttpEventType.Response && event.body) {
          this.model()[this.field().key] = event.body.url;
          this.uploading.set(false);
        }
      },
      error: (error: HttpErrorResponse) => {
        const formats = video ? 'MP4 ou WebM' : 'JPG, PNG ou WebP';
        this.uploadError.set(
          error.status === 413
            ? `Fichier trop lourd pour le serveur (${maxMb} Mo maximum).`
            : error.status === 400
              ? `Format refusé par le serveur : utilisez ${formats}.`
              : error.status === 0
                ? 'Serveur injoignable : vérifiez que le backend est démarré.'
                : `Échec de l'envoi (erreur ${error.status}). Formats acceptés : ${formats}, ${maxMb} Mo maximum.`,
        );
        this.uploading.set(false);
      },
    });
  }
}
