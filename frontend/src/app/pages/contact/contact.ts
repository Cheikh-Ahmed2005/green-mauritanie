import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { ApiService } from '../../core/api.service';
import { LanguageService } from '../../core/language.service';
import { LocPipe } from '../../core/loc.pipe';
import { SiteService } from '../../core/site.service';
import { PageHeader } from '../../layout/page-header';

@Component({
  selector: 'app-contact',
  imports: [PageHeader, ReactiveFormsModule, TranslatePipe, LocPipe],
  template: `
    <app-page-header [eyebrow]="'nav.contact' | translate" [title]="'contact.title' | translate" [subtitle]="'contact.intro' | translate" />

    <section class="bg-sand py-14">
      <div class="container-page grid gap-8 lg:grid-cols-[1fr_2fr]">
        <aside class="animate-slide-in-left space-y-5 self-start rounded-2xl bg-forest p-8 text-white shadow-lg">
          @if (site.settings(); as s) {
            <div>
              <p class="text-xs font-bold tracking-widest text-gold uppercase">{{ 'contact.venue' | translate }}</p>
              <p class="mt-1 font-semibold">{{ s | loc: 'venue' }}</p>
              <p class="text-white/70">{{ s | loc: 'dates' }}</p>
            </div>
            @if (s.contactEmail) {
              <div>
                <p class="text-xs font-bold tracking-widest text-gold uppercase">Email</p>
                <a [href]="'mailto:' + s.contactEmail" class="mt-1 block font-semibold hover:text-gold transition duration-200">{{ s.contactEmail }}</a>
              </div>
            }
            @if (s.contactPhone) {
              <div>
                <p class="text-xs font-bold tracking-widest text-gold uppercase">{{ 'form.phone' | translate }}</p>
                <a [href]="'tel:' + s.contactPhone" class="mt-1 block font-semibold hover:text-gold transition duration-200">{{ s.contactPhone }}</a>
              </div>
            }
          }
        </aside>

        <div class="animate-slide-in-right rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-10" style="animation-delay:100ms">
          @if (status() === 'done') {
            <div class="py-10 text-center">
              <h2 class="text-2xl font-extrabold text-forest">{{ 'form.successTitle' | translate }}</h2>
              <p class="mt-2 text-ink/70">{{ 'contact.success' | translate }}</p>
              <button type="button" class="btn-leaf mt-8" (click)="reset()">{{ 'contact.another' | translate }}</button>
            </div>
          } @else {
            <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="grid gap-5 sm:grid-cols-2">
              <div>
                <label class="field-label" for="firstName">{{ 'form.firstName' | translate }} *</label>
                <input id="firstName" class="field" formControlName="firstName" autocomplete="given-name" />
                @if (invalid('firstName')) { <p class="mt-1 text-sm text-flag-red">{{ 'form.required' | translate }}</p> }
              </div>
              <div>
                <label class="field-label" for="lastName">{{ 'form.lastName' | translate }} *</label>
                <input id="lastName" class="field" formControlName="lastName" autocomplete="family-name" />
                @if (invalid('lastName')) { <p class="mt-1 text-sm text-flag-red">{{ 'form.required' | translate }}</p> }
              </div>
              <div>
                <label class="field-label" for="email">{{ 'form.email' | translate }} *</label>
                <input id="email" type="email" class="field" formControlName="email" autocomplete="email" />
                @if (invalid('email')) { <p class="mt-1 text-sm text-flag-red">{{ 'form.invalidEmail' | translate }}</p> }
              </div>
              <div>
                <label class="field-label" for="organization">{{ 'form.organization' | translate }}</label>
                <input id="organization" class="field" formControlName="organization" autocomplete="organization" />
              </div>
              <div class="sm:col-span-2">
                <label class="field-label" for="message">{{ 'contact.message' | translate }} *</label>
                <textarea id="message" rows="6" class="field" formControlName="message"></textarea>
                @if (invalid('message')) { <p class="mt-1 text-sm text-flag-red">{{ 'form.required' | translate }}</p> }
              </div>
              <label class="flex items-start gap-3 text-sm text-ink/80 sm:col-span-2">
                <input type="checkbox" formControlName="consent" class="mt-0.5 size-4 accent-leaf" />
                <span>{{ 'form.consent' | translate }} *</span>
              </label>
              @if (status() === 'error') {
                <p class="rounded-lg bg-flag-red/10 px-4 py-3 text-sm font-semibold text-flag-red sm:col-span-2">{{ 'form.error' | translate }}</p>
              }
              <div class="sm:col-span-2">
                <button type="submit" class="btn-gold" [disabled]="status() === 'sending'">
                  {{ (status() === 'sending' ? 'form.sending' : 'contact.send') | translate }}
                </button>
              </div>
            </form>
          }
        </div>
      </div>
    </section>
  `,
})
export class Contact {
  private readonly api = inject(ApiService);
  private readonly language = inject(LanguageService);
  protected readonly site = inject(SiteService);
  protected readonly status = signal<'idle' | 'sending' | 'done' | 'error'>('idle');

  protected readonly form = inject(NonNullableFormBuilder).group({
    firstName: ['', [Validators.required, Validators.maxLength(100)]],
    lastName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(200)]],
    organization: ['', Validators.maxLength(200)],
    message: ['', [Validators.required, Validators.maxLength(5000)]],
    consent: [false, Validators.requiredTrue],
  });

  protected invalid(name: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || this.form.touched);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.status.set('sending');
    this.api.register({ ...this.form.getRawValue(), type: 'CONTACT', language: this.language.current() }).subscribe({
      next: () => this.status.set('done'),
      error: () => this.status.set('error'),
    });
  }

  protected reset(): void {
    this.form.reset();
    this.status.set('idle');
  }
}
