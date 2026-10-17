import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FieldInput } from './field-input';
import { SETTINGS_FIELDS } from './fields';
import { Toast } from './toast';

type FormLang = 'fr' | 'en' | 'ar';

/** Fiche unique « Paramètres du forum » (date, lieu, textes de l'accueil et d'À propos). */
@Component({
  selector: 'app-settings-page',
  imports: [FormsModule, FieldInput],
  template: `
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-2xl font-extrabold text-forest">Paramètres du forum</h1>
        <p class="mt-1 text-sm text-ink/60">Ces informations alimentent l'accueil, la page À propos et le pied de page.</p>
      </div>
      <div class="flex overflow-hidden rounded-full border border-gray-200 text-xs font-bold">
        @for (l of formLangs; track l.value) {
          <button type="button" (click)="formLang.set(l.value)"
                  class="px-4 py-1.5 transition"
                  [class]="formLang() === l.value ? 'bg-forest text-white' : 'text-ink/60 hover:text-forest'">
            {{ l.label }}
          </button>
        }
      </div>
    </div>

    @if (model(); as m) {
      <form #f="ngForm" (ngSubmit)="f.valid ? save(m) : null" class="mt-6 space-y-6">
        @for (section of sections; track section.section) {
          <fieldset class="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
            <legend class="sr-only">{{ section.section }}</legend>
            <h2 class="text-lg font-bold text-forest">{{ section.section }}</h2>
            <div class="mt-5 grid gap-5 sm:grid-cols-2">
              @for (field of section.fields; track field.key) {
                @if (!field.lang || field.lang === formLang()) {
                  <app-field-input [field]="field" [model]="m" />
                }
              }
            </div>
          </fieldset>
        }
        <div class="sticky bottom-0 flex items-center gap-4 rounded-2xl bg-white/95 p-4 shadow-lg ring-1 ring-black/5 backdrop-blur">
          <button type="submit" class="btn-leaf" [disabled]="saving()">{{ saving() ? 'Enregistrement…' : 'Enregistrer' }}</button>
          @if (f.submitted && f.invalid) {
            <span class="text-sm font-semibold text-flag-red">Remplissez les champs obligatoires (*).</span>
          }
        </div>
      </form>
    } @else {
      <p class="mt-6 text-ink/50">Chargement…</p>
    }
  `,
})
export class SettingsPage {
  private readonly http = inject(HttpClient);

  protected readonly sections = SETTINGS_FIELDS;
  protected readonly model = signal<Record<string, any> | null>(null);
  protected readonly saving = signal(false);
  private readonly toast = inject(Toast);

  protected readonly formLang = signal<FormLang>('fr');
  protected readonly formLangs: { value: FormLang; label: string }[] = [
    { value: 'fr', label: 'FR' },
    { value: 'en', label: 'EN' },
    { value: 'ar', label: 'ARB' },
  ];

  constructor() {
    this.http.get<Record<string, any>>('/api/admin/settings').subscribe((settings) => this.model.set(settings));
  }

  protected save(settings: Record<string, any>): void {
    this.saving.set(true);
    this.http.put<Record<string, any>>('/api/admin/settings', settings).subscribe({
      next: (saved) => {
        this.model.set(saved);
        this.saving.set(false);
        this.toast.success('Paramètres enregistrés');
      },
      error: () => {
        this.saving.set(false);
        this.toast.error("L'enregistrement a échoué.");
      },
    });
  }
}