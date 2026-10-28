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

    <section class="relative py-14">
      <div class="absolute inset-0 bg-cover bg-center bg-no-repeat" style="background-image: url('/contact-bg.png');"></div>
      <div class="absolute inset-0 bg-forest-dark/55"></div>
      <div class="relative container-page grid gap-8 lg:grid-cols-[1fr_2fr]">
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
            <!-- WhatsApp -->
            <div>
              <p class="text-xs font-bold tracking-widest text-gold uppercase">WhatsApp</p>
              <a href="https://wa.me/22220359104" target="_blank" rel="noopener noreferrer"
                 class="mt-2 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm font-bold text-white transition duration-200 hover:bg-[#1ebe5d]">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
                </svg>
                +222 20 35 91 04
              </a>
            </div>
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
