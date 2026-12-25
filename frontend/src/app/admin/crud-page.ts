import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { HttpClient } from '@angular/common/http';
import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SiteService } from '../core/site.service';
import { UploadUrlPipe } from '../core/upload-url.pipe';
import { FieldInput } from './field-input';
import { ENTITIES } from './fields';
import { Toast } from './toast';

type Row = Record<string, any>;
type FormLang = 'fr' | 'en' | 'ar';

/** Liste + formulaire d'édition générique, piloté par la configuration de ENTITIES. */
@Component({
  selector: 'app-crud-page',
  imports: [FormsModule, FieldInput, CdkDropList, CdkDrag, CdkDragHandle, UploadUrlPipe],
  template: `
    @let c = config();
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-2xl font-extrabold text-forest">{{ c.title }}</h1>
        <p class="mt-1 max-w-2xl text-sm text-ink/60">{{ c.help }}</p>
      </div>
      @if (!editing() && c.canCreate !== false) {
        <button type="button" class="btn-leaf" (click)="create()">+ {{ c.addLabel }}</button>
      }
    </div>

    @if (editing(); as item) {
      <form #f="ngForm" (ngSubmit)="f.valid ? save(item) : null" class="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <h2 class="text-lg font-bold text-forest">{{ item['id'] ? 'Modifier' : c.addLabel }}</h2>
          @if (hasLangFields()) {
            <div class="flex overflow-hidden rounded-full border border-gray-200 text-xs font-bold">
              @for (l of formLangs; track l.value) {
                <button type="button" (click)="formLang.set(l.value)"
                        class="px-4 py-1.5 transition"
                        [class]="formLang() === l.value ? 'bg-forest text-white' : 'text-ink/60 hover:text-forest'">
                  {{ l.label }}
                </button>
              }
            </div>
          }
        </div>
        <div class="mt-5 grid gap-5 sm:grid-cols-2">
          @for (field of c.fields; track field.key) {
            @if (!field.lang || field.lang === formLang()) {
              <app-field-input [field]="field" [model]="item" />
            }
          }
        </div>
        @if (f.submitted && f.invalid) {
          <p class="mt-4 text-sm font-semibold text-flag-red">Remplissez les champs obligatoires (*).</p>
        }
        <div class="mt-6 flex gap-3">
          <button type="submit" class="btn-leaf" [disabled]="saving()">{{ saving() ? 'Enregistrement…' : 'Enregistrer' }}</button>
          <button type="button" class="btn border border-gray-300 text-ink hover:bg-gray-50" (click)="editing.set(null)">Annuler</button>
        </div>
      </form>
    } @else {
      @if (c.byEdition && years().length > 1) {
        <div class="mt-6 flex flex-wrap items-center gap-2">
          <span class="text-sm font-semibold text-ink/60">Édition :</span>
          @for (y of years(); track y) {
            <button type="button" (click)="year.set(y)" class="rounded-full px-4 py-1.5 text-sm font-semibold ring-1"
                    [class]="selectedYear() === y ? 'bg-forest text-white ring-forest' : 'bg-white ring-black/10 hover:ring-leaf'">{{ y }}</button>
          }
        </div>
      }

      <div class="mt-4 overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
        <table class="w-full text-left text-sm">
          <thead class="border-b border-gray-200 bg-gray-50 text-xs font-bold tracking-wider text-ink/60 uppercase">
            <tr>
              @if (c.sortable) { <th class="w-10 px-2 py-3"></th> }
              @for (col of c.columns; track col.key) { <th class="px-4 py-3">{{ col.label }}</th> }
              <th class="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody cdkDropList [cdkDropListDisabled]="!c.sortable" (cdkDropListDropped)="drop($event)">
            @for (row of visibleRows(); track row['id']) {
              <tr cdkDrag cdkDragLockAxis="y" class="border-b border-gray-100 bg-white last:border-0 hover:bg-gray-50">
                @if (c.sortable) {
                  <td class="px-2 py-3">
                    <span cdkDragHandle class="cursor-grab px-2 text-lg text-ink/30 hover:text-forest" title="Glisser pour réordonner">⠿</span>
                  </td>
                }
                @for (col of c.columns; track col.key) {
                  <td class="cursor-pointer px-4 py-3" (click)="edit(row)">
                    @if (col.image) {
                      @if (row[col.key]) { <img [src]="row[col.key] | uploadUrl" alt="" class="size-10 rounded object-contain" /> }
                      @else { <span class="block size-10 rounded bg-gray-100"></span> }
                    } @else if (row[col.key] === true) {
                      <span class="font-bold text-leaf">Oui</span>
                    } @else if (row[col.key] === false) {
                      <span class="text-ink/40">Non</span>
                    } @else {
                      {{ col.labels?.[row[col.key]] ?? row[col.key] }}
                    }
                  </td>
                }
                <td class="px-4 py-3 text-right whitespace-nowrap">
                  <button type="button" class="font-semibold text-leaf hover:underline" (click)="edit(row)">Modifier</button>
                  @if (c.canDelete !== false) {
                    <button type="button" class="ml-4 font-semibold text-flag-red hover:underline" (click)="remove(row)">Supprimer</button>
                  }
                </td>
              </tr>
            } @empty {
              <tr>
                <td class="px-4 py-10 text-center text-ink/50" [attr.colspan]="c.columns.length + 2">
                  @if (loading()) { Chargement… } @else {
                    Aucun élément pour le moment.
                    @if (c.canCreate !== false) {
                      <button type="button" class="ml-1 font-semibold text-leaf hover:underline" (click)="create()">{{ c.addLabel }}</button>
                    }
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
})
export class CrudPage {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(Toast);
  private readonly site = inject(SiteService);

  /** Clé dans ENTITIES, fournie par la route (data.entity). */
  readonly entity = input.required<string>();
  protected readonly config = computed(() => ENTITIES[this.entity()]);

  protected readonly rows = signal<Row[]>([]);
  protected readonly loading = signal(true);
  protected readonly editing = signal<Row | null>(null);
  protected readonly saving = signal(false);

  /** Langue active dans le formulaire d'édition. */
  protected readonly formLang = signal<FormLang>('fr');
  protected readonly formLangs: { value: FormLang; label: string }[] = [
    { value: 'fr', label: 'FR' },
    { value: 'en', label: 'EN' },
    { value: 'ar', label: 'ARB' },
  ];

  /** Vrai si la config courante contient au moins un champ localisé. */
  protected readonly hasLangFields = computed(() =>
    this.config().fields.some((f) => f.lang != null),
  );

  private readonly currentEdition = computed(() => this.site.settings()?.editionYear ?? new Date().getFullYear());

  protected readonly years = computed(() =>
    [...new Set([this.currentEdition(), ...this.rows().map((r) => r['editionYear'] as number)])]
      .filter(Boolean)
      .sort((a, b) => b - a),
  );
  protected readonly year = signal<number | null>(null);
  protected readonly selectedYear = computed(() => this.year() ?? this.currentEdition());

  protected readonly visibleRows = computed(() =>
    this.config().byEdition ? this.rows().filter((r) => r['editionYear'] === this.selectedYear()) : this.rows(),
  );

  constructor() {
    effect(() => {
      const endpoint = this.config().endpoint;
      untracked(() => {
        this.editing.set(null);
        this.year.set(null);
        this.formLang.set('fr');
        this.load(endpoint);
      });
    });
  }

  private load(endpoint = this.config().endpoint): void {
    this.loading.set(true);
    this.http.get<Row[]>(endpoint).subscribe({
      next: (rows) => {
        this.rows.set(rows);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  protected create(): void {
    const edition = this.config().byEdition ? this.selectedYear() : this.currentEdition();
    this.editing.set(this.config().defaults?.(edition) ?? {});
  }

  protected edit(row: Row): void {
    this.editing.set({ ...row });
  }

  protected save(item: Row): void {
    const { endpoint } = this.config();
    this.saving.set(true);
    const request = item['id'] ? this.http.put(`${endpoint}/${item['id']}`, item) : this.http.post(endpoint, item);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.editing.set(null);
        this.toast.success('Enregistré');
        this.load();
      },
      error: () => {
        this.saving.set(false);
        this.toast.error("L'enregistrement a échoué. Vérifiez les champs et réessayez.");
      },
    });
  }

  protected remove(row: Row): void {
    if (!confirm('Supprimer définitivement cet élément ?')) {
      return;
    }
    this.http.delete(`${this.config().endpoint}/${row['id']}`).subscribe({
      next: () => {
        this.toast.success('Supprimé');
        this.load();
      },
      error: () => this.toast.error('La suppression a échoué.'),
    });
  }

  protected drop(event: CdkDragDrop<Row[]>): void {
    if (event.previousIndex === event.currentIndex) {
      return;
    }
    const ordered = [...this.visibleRows()];
    moveItemInArray(ordered, event.previousIndex, event.currentIndex);
    const others = this.rows().filter((r) => !ordered.includes(r));
    this.rows.set([...ordered, ...others]);
    this.http.put(`${this.config().endpoint}/order`, ordered.map((r) => r['id'])).subscribe({
      next: () => this.toast.success('Nouvel ordre enregistré'),
      error: () => {
        this.toast.error("L'ordre n'a pas pu être enregistré.");
        this.load();
      },
    });
  }
}