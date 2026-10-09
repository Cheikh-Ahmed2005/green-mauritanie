import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { LocPipe } from '../../core/loc.pipe';
import { ApiService } from '../../core/api.service';
import { LanguageService } from '../../core/language.service';
import { RegistrationType } from '../../core/models';
import { SiteService } from '../../core/site.service';

/** Formulaire unique « Participer » : les champs s'adaptent au type choisi (types ouverts dans /admin). */
@Component({
  selector: 'app-participate',
  imports: [ReactiveFormsModule, TranslatePipe, LocPipe],
  templateUrl: './participate.html',
})
export class Participate {
  private readonly api = inject(ApiService);
  private readonly language = inject(LanguageService);

  /** Type présélectionné via ?type=SPEAKER (liens de l'accueil). */
  readonly type = input<string>();
  /** Package présélectionné via ?package=Gold (page Partenaires). */
  readonly package = input<string>();

  protected readonly content = inject(SiteService).content;
  protected readonly year = computed(() => this.content()?.settings.editionYear ?? '');
  protected readonly options = computed(() => this.content()?.participationOptions ?? []);
  protected readonly packages = computed(() => this.content()?.sponsorPackages ?? []);
  protected readonly status = signal<'idle' | 'sending' | 'done' | 'error'>('idle');

  protected readonly form = inject(NonNullableFormBuilder).group({
    type: ['' as RegistrationType, Validators.required],
    firstName: ['', [Validators.required, Validators.maxLength(100)]],
    lastName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(200)]],
    phone: ['', Validators.maxLength(50)],
    organization: ['', Validators.maxLength(200)],
    jobTitle: ['', Validators.maxLength(200)],
    country: ['', [Validators.required, Validators.maxLength(100)]],
    sector: ['', Validators.maxLength(200)],
    topic: ['', Validators.maxLength(300)],
    sponsorPackage: [''],
    message: ['', Validators.maxLength(5000)],
    consent: [false, Validators.requiredTrue],
  });

  constructor() {
    // Présélection : le type demandé s'il est ouvert, sinon le premier type ouvert.
    effect(() => {
      const open = this.options().map((o) => o.type);
      const requested = this.type()?.toUpperCase() as RegistrationType;
      const current = this.form.controls.type.value;
      if (open.includes(requested)) {
        this.form.controls.type.setValue(requested);
      } else if (!open.includes(current) && open.length) {
        this.form.controls.type.setValue(open[0]);
      }
    });
    effect(() => {
      if (this.package()) {
        this.form.controls.sponsorPackage.setValue(this.package()!);
      }
    });
  }

  protected get selectedType(): RegistrationType {
    return this.form.controls.type.value;
  }

  protected selectedOption() {
    return this.options().find((o) => o.type === this.selectedType);
  }

  protected showError(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || this.form.touched);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.status.set('sending');
    this.api.register({ ...this.form.getRawValue(), language: this.language.current() }).subscribe({
      next: () => this.status.set('done'),
      error: () => this.status.set('error'),
    });
  }

  protected reset(): void {
    const type = this.selectedType;
    this.form.reset();
    this.form.controls.type.setValue(type);
    this.status.set('idle');
  }
}
