import { Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ApiService } from '../../core/api.service';
import { LanguageService } from '../../core/language.service';
import { LocPipe } from '../../core/loc.pipe';
import { SiteService } from '../../core/site.service';

@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule, TranslatePipe, LocPipe],
  styles: [`
    .glass-card {
      background: rgba(255,255,255,0.07);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(255,255,255,0.13);
    }
    .glass-card:hover {
      background: rgba(255,255,255,0.11);
    }
    .contact-field {
      display: block; width: 100%;
      border-radius: 0.75rem;
      border: 1px solid rgba(14,77,56,0.18);
      background: rgba(255,255,255,0.85);
      padding: 1rem 1.25rem;
      font-size: 1rem;
      color: #182420;
      outline: none;
      transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
    }
    .contact-field::placeholder { color: rgba(24,36,32,0.35); }
    .contact-field:focus {
      border-color: rgba(245,166,35,0.7);
      box-shadow: 0 0 0 3px rgba(245,166,35,0.15);
      background: #fff;
    }
    .contact-field:hover:not(:focus) {
      border-color: rgba(14,77,56,0.35);
      background: #fff;
    }
    .contact-label {
      display: block;
      margin-bottom: 0.5rem;
      font-size: 0.875rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      color: rgba(255,255,255,0.75);
      text-transform: uppercase;
    }
    .info-row {
      display: flex; align-items: center; gap: 0.75rem;
      border-radius: 1rem;
      padding: 0.875rem 1rem;
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.08);
      transition: background 0.3s, border-color 0.3s, transform 0.3s;
      cursor: pointer;
    }
    .info-row:hover {
      background: rgba(255,255,255,0.10);
      border-color: rgba(245,166,35,0.3);
      transform: translateX(4px);
    }
    .info-icon {
      width: 2.25rem; height: 2.25rem; flex-shrink: 0;
      border-radius: 0.625rem;
      background: rgba(14,77,56,0.6);
      border: 1px solid rgba(255,255,255,0.1);
      display: flex; align-items: center; justify-content: center;
      transition: background 0.3s;
    }
    .info-row:hover .info-icon { background: rgba(245,166,35,0.2); }
    @keyframes cursorBlink {
      0%,100% { opacity: 1; }
      50%     { opacity: 0; }
    }
    .tw-cursor { animation: cursorBlink 0.7s ease-in-out infinite; margin-left: 1px; }
    .tw-cursor.done { display: none; }

    @keyframes pulseRing {
      0%   { transform: scale(1); opacity: 0.6; }
      100% { transform: scale(1.6); opacity: 0; }
    }
    .pulse-ring::before {
      content: '';
      position: absolute; inset: 0;
      border-radius: 50%;
      border: 2px solid rgba(18,183,106,0.5);
      animation: pulseRing 2s ease-out infinite;
    }
    @keyframes shimmerBg {
      0%   { background-position: -200% center; }
      100% { background-position: 200% center; }
    }
    .btn-submit {
      width: 100%; display: flex; align-items: center; justify-content: center; gap: 0.5rem;
      border-radius: 1rem;
      padding: 1rem 2rem;
      font-size: 1rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase;
      background: linear-gradient(135deg, #f5a623 0%, #d48c0f 50%, #f5a623 100%);
      background-size: 200% 100%;
      color: #072d1e;
      border: none;
      box-shadow: 0 8px 32px rgba(245,166,35,0.3), 0 2px 8px rgba(0,0,0,0.2);
      transition: box-shadow 0.3s, transform 0.2s;
      cursor: pointer;
    }
    .btn-submit:hover:not(:disabled) {
      animation: shimmerBg 0.8s ease forwards;
      box-shadow: 0 12px 40px rgba(245,166,35,0.45), 0 4px 12px rgba(0,0,0,0.25);
      transform: translateY(-2px);
    }
    .btn-submit:active:not(:disabled) { transform: translateY(0); }
    .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
    @keyframes spinAnim { to { transform: rotate(360deg); } }
    .spin { animation: spinAnim 0.8s linear infinite; }
    @keyframes successBounce {
      0%   { transform: scale(0.3); opacity: 0; }
      60%  { transform: scale(1.15); opacity: 1; }
      80%  { transform: scale(0.93); }
      100% { transform: scale(1); opacity: 1; }
    }
    .success-icon { animation: successBounce 0.7s cubic-bezier(0.34,1.56,0.64,1) both; }
    @keyframes decorFloat1 {
      0%,100% { transform: translateY(0) rotate(0deg); }
      33%     { transform: translateY(-18px) rotate(3deg); }
      66%     { transform: translateY(-8px) rotate(-2deg); }
    }
    @keyframes decorFloat2 {
      0%,100% { transform: translateY(0) rotate(0deg) scale(1); }
      50%     { transform: translateY(-30px) rotate(-4deg) scale(1.05); }
    }
    .decor-1 { animation: decorFloat1 7s ease-in-out infinite; }
    .decor-2 { animation: decorFloat2 11s ease-in-out infinite; }
    .decor-3 { animation: decorFloat1 9s ease-in-out infinite reverse; }
  `],
  template: `
    <!-- ══════════════════════════════════════════════════════
         SECTION CONTACT — Design immersif glassmorphisme
    ══════════════════════════════════════════════════════ -->
    <section class="relative min-h-screen overflow-hidden">

      <!-- ── Fond avec image et overlay dégradé ── -->
      <div class="absolute inset-0 bg-cover bg-center bg-fixed bg-no-repeat"
           style="background-image: url('/contact-bg.png');"></div>
      <div class="absolute inset-0"
           style="background: linear-gradient(135deg, rgba(7,45,30,0.38) 0%, rgba(14,77,56,0.28) 45%, rgba(7,45,30,0.42) 100%);"></div>

      <!-- ── Blobs décoratifs flottants ── -->
      <div class="decor-1 pointer-events-none absolute -top-24 -left-24 size-[500px] rounded-full opacity-20"
           style="background: radial-gradient(circle, #f5a623 0%, transparent 70%);" aria-hidden="true"></div>
      <div class="decor-2 pointer-events-none absolute -bottom-32 -right-32 size-[600px] rounded-full opacity-15"
           style="background: radial-gradient(circle, #12b76a 0%, transparent 70%);" aria-hidden="true"></div>
      <div class="decor-3 pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[800px] rounded-full opacity-10"
           style="background: radial-gradient(circle, #1a6b50 0%, transparent 60%);" aria-hidden="true"></div>

      <!-- ── Anneaux décoratifs rotatifs ── -->
      <div class="pointer-events-none absolute -top-40 -right-40 size-[500px] rounded-full border border-gold/8 animate-spin-slow"
           aria-hidden="true"></div>
      <div class="pointer-events-none absolute -bottom-28 -left-28 size-80 rounded-full border border-leaf/8 animate-spin-slow"
           style="animation-direction:reverse; animation-duration:22s;" aria-hidden="true"></div>
      <div class="pointer-events-none absolute top-1/4 right-1/4 size-40 rounded-full border border-white/5 animate-spin-slow"
           style="animation-duration:30s;" aria-hidden="true"></div>

      <!-- ── Contenu ── -->
      <div class="relative container-page py-20 lg:py-28">

        <!-- En-tête de section -->
        <div class="mb-20 text-center animate-fade-in-up">
          <p class="section-eyebrow !text-gold !tracking-[0.45em] !text-sm min-h-[1em]">
            {{ twEyebrow() }}<span class="tw-cursor text-gold" [class.done]="twEyebrowEnd()">|</span>
          </p>
          <h1 class="mt-4 text-6xl font-extrabold text-white sm:text-7xl lg:text-8xl animate-hero-glow leading-tight min-h-[1.2em]">
            {{ twTitle() }}<span class="tw-cursor text-white" [class.done]="twTitleEnd()">|</span>
          </h1>
          <div class="mx-auto mt-6 h-[2px] w-56"
               style="background: linear-gradient(90deg, transparent, #f5a623 35%, #f5a623 65%, transparent);
                      animation: expandWidth 1s cubic-bezier(0.22,1,0.36,1) both; animation-delay:200ms;"></div>
          <p class="mt-6 text-white/75 text-xl sm:text-2xl max-w-3xl mx-auto leading-relaxed font-medium min-h-[1.5em]">
            {{ twIntro() }}<span class="tw-cursor text-white/60" [class.done]="twIntroEnd()">|</span>
          </p>
        </div>

        <div class="grid grid-cols-1 gap-8 lg:gap-10 lg:grid-cols-[1fr_2fr] items-start">

          <!-- ══════════════════════════════════
               CARTE INFOS — glassmorphisme
          ══════════════════════════════════ -->
          <aside class="animate-slide-in-left min-w-0 self-start rounded-3xl p-6 text-white shadow-2xl sm:p-8
                        transition-all duration-500 space-y-5"
                 style="background: linear-gradient(145deg, #0e4d38 0%, #1a6b50 50%, #072d1e 100%);
                        border: 1px solid rgba(245,166,35,0.25);
                        box-shadow: 0 24px 64px rgba(7,45,30,0.5), inset 0 1px 0 rgba(255,255,255,0.08);">

            <!-- Badge décoratif -->
            <div class="flex items-center gap-3 mb-1">
              <div class="relative size-13 rounded-2xl flex items-center justify-center pulse-ring"
                   style="background: rgba(245,166,35,0.15); border: 1px solid rgba(245,166,35,0.3);">
                <svg class="size-6 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round"
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 0 1-2.827 0l-4.244-4.243a8 8 0 1 1 11.314 0z"/>
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"/>
                </svg>
              </div>
              <div>
                <p class="text-sm font-extrabold tracking-[0.3em] text-gold uppercase">
                  {{ 'contact.venue' | translate }}
                </p>
              </div>
            </div>

            @if (site.settings(); as s) {
              <div class="rounded-2xl p-5" style="background: rgba(245,166,35,0.08); border: 1px solid rgba(245,166,35,0.15);">
                <p class="text-lg font-bold text-white">{{ s | loc: 'venue' }}</p>
                <p class="mt-1 text-base text-white/60">{{ s | loc: 'dates' }}</p>
              </div>

              <!-- Séparateur doré -->
              <div class="h-px" style="background: linear-gradient(90deg, rgba(245,166,35,0.4), rgba(245,166,35,0.1), transparent);"></div>

              @if (s.contactEmail) {
                <a [href]="'mailto:' + s.contactEmail" class="info-row block no-underline">
                  <div class="info-icon" style="width:2.75rem; height:2.75rem;">
                    <svg class="size-5 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round"
                            d="M3 8l7.89 5.26a2 2 0 0 0 2.22 0L21 8M5 19h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2z"/>
                    </svg>
                  </div>
                  <div>
                    <p class="text-xs font-bold tracking-widest text-gold/70 uppercase">Email</p>
                    <p class="text-base font-semibold text-white mt-0.5 break-all">{{ s.contactEmail }}</p>
                  </div>
                </a>
              }

              @if (s.contactPhone) {
                <a [href]="'tel:' + s.contactPhone" class="info-row block no-underline">
                  <div class="info-icon" style="width:2.75rem; height:2.75rem;">
                    <svg class="size-5 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round"
                            d="M3 5a2 2 0 0 1 2-2h3.28a1 1 0 0 1 .948.684l1.498 4.493a1 1 0 0 1-.502 1.21l-2.257 1.13a11.042 11.042 0 0 0 5.516 5.516l1.13-2.257a1 1 0 0 1 1.21-.502l4.493 1.498a1 1 0 0 1 .684.949V19a2 2 0 0 1-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                    </svg>
                  </div>
                  <div>
                    <p class="text-xs font-bold tracking-widest text-gold/70 uppercase">{{ 'form.phone' | translate }}</p>
                    <p class="text-base font-semibold text-white mt-0.5">{{ s.contactPhone }}</p>
                  </div>
                </a>
              }

              <!-- WhatsApp -->
              <a href="https://wa.me/22220359104" target="_blank" rel="noopener noreferrer"
                 class="info-row block no-underline"
                 style="background: #25D366; border-color: #1ebe5d;">
                <div class="info-icon" style="width:2.75rem; height:2.75rem; background: rgba(255,255,255,0.2); border-color: rgba(255,255,255,0.3);">
                  <svg xmlns="http://www.w3.org/2000/svg" class="size-5" fill="white" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
                  </svg>
                </div>
                <div>
                  <p class="text-xs font-bold tracking-widest uppercase text-white/80">WhatsApp</p>
                  <p class="text-base font-bold mt-0.5 text-white">+222 20 35 91 04</p>
                </div>
              </a>
            }

            <!-- Note d'invitation -->
            <div class="rounded-2xl p-5 text-center mt-2"
                 style="background: linear-gradient(135deg, rgba(245,166,35,0.08), rgba(14,77,56,0.15));
                        border: 1px solid rgba(245,166,35,0.12);">
              <svg class="mx-auto mb-2 size-6 text-gold/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round"
                      d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z"/>
              </svg>
              <p class="text-sm text-white/60 leading-relaxed italic">
                {{ 'contact.intro' | translate }}
              </p>
            </div>
          </aside>

          <!-- ══════════════════════════════════
               FORMULAIRE — glassmorphisme
          ══════════════════════════════════ -->
          <div class="animate-slide-in-right min-w-0 rounded-3xl p-6 shadow-2xl sm:p-10 transition-all duration-500"
               style="animation-delay:150ms; background: rgba(255,255,255,0.92); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); border: 1px solid rgba(255,255,255,0.8);">

            @if (status() === 'done') {
              <!-- ── État succès ── -->
              <div class="py-16 text-center">
                <div class="success-icon mx-auto mb-6 relative size-24 rounded-full flex items-center justify-center"
                     style="background: rgba(18,183,106,0.15); border: 2px solid rgba(18,183,106,0.35);">
                  <svg class="size-12 text-leaf" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
                  </svg>
                </div>
                <h2 class="text-3xl font-extrabold text-white animate-fade-in-up">
                  {{ 'form.successTitle' | translate }}
                </h2>
                <div class="mx-auto mt-4 h-px w-24"
                     style="background: linear-gradient(90deg, transparent, #f5a623, transparent);"></div>
                <p class="mt-4 text-white/60 max-w-sm mx-auto animate-fade-in-up" style="animation-delay:100ms;">
                  {{ 'contact.success' | translate }}
                </p>
                <button type="button"
                        class="mt-10 inline-flex items-center gap-2 rounded-full px-8 py-3 text-sm font-bold uppercase tracking-wider
                               bg-leaf text-white shadow-lg shadow-leaf/25 hover:bg-leaf-dark hover:-translate-y-px transition-all duration-200"
                        (click)="reset()">
                  <svg class="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/>
                  </svg>
                  {{ 'contact.another' | translate }}
                </button>
              </div>

            } @else {
              <!-- ── En-tête formulaire ── -->
              <div class="mb-8 flex items-center gap-4 animate-fade-in-up">
                <div class="h-px flex-1" style="background: linear-gradient(90deg, rgba(245,166,35,0.6), transparent);"></div>
                <div class="flex items-center gap-2 px-3 py-1.5 rounded-full"
                     style="background: rgba(245,166,35,0.12); border: 1px solid rgba(245,166,35,0.3);">
                  <svg class="size-3.5 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round"
                          d="M16.862 4.487l1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931z"/>
                  </svg>
                  <span class="text-xs font-extrabold tracking-[0.3em] text-gold uppercase">Message</span>
                </div>
                <div class="h-px flex-1" style="background: linear-gradient(270deg, rgba(245,166,35,0.6), transparent);"></div>
              </div>

              <!-- ── Formulaire ── -->
              <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="grid gap-5 sm:grid-cols-2">

                <div class="animate-fade-in-up" style="animation-delay:180ms;">
                  <label class="contact-label !text-forest" for="firstName">{{ 'form.firstName' | translate }} *</label>
                  <input id="firstName" class="contact-field" formControlName="firstName" autocomplete="given-name" />
                  @if (invalid('firstName')) {
                    <p class="mt-1.5 text-xs font-semibold" style="color: rgba(255,100,100,0.9);">{{ 'form.required' | translate }}</p>
                  }
                </div>

                <div class="animate-fade-in-up" style="animation-delay:230ms;">
                  <label class="contact-label !text-forest" for="lastName">{{ 'form.lastName' | translate }} *</label>
                  <input id="lastName" class="contact-field" formControlName="lastName" autocomplete="family-name" />
                  @if (invalid('lastName')) {
                    <p class="mt-1.5 text-xs font-semibold" style="color: rgba(255,100,100,0.9);">{{ 'form.required' | translate }}</p>
                  }
                </div>

                <div class="animate-fade-in-up" style="animation-delay:280ms;">
                  <label class="contact-label !text-forest" for="email">{{ 'form.email' | translate }} *</label>
                  <input id="email" type="email" class="contact-field" formControlName="email" autocomplete="email" />
                  @if (invalid('email')) {
                    <p class="mt-1.5 text-xs font-semibold" style="color: rgba(255,100,100,0.9);">{{ 'form.invalidEmail' | translate }}</p>
                  }
                </div>

                <div class="animate-fade-in-up" style="animation-delay:330ms;">
                  <label class="contact-label !text-forest" for="organization">{{ 'form.organization' | translate }}</label>
                  <input id="organization" class="contact-field" formControlName="organization" autocomplete="organization" />
                </div>

                <div class="sm:col-span-2 animate-fade-in-up" style="animation-delay:380ms;">
                  <label class="contact-label !text-forest" for="message">{{ 'contact.message' | translate }} *</label>
                  <textarea id="message" rows="6" class="contact-field" style="resize:none;"
                            formControlName="message"></textarea>
                  @if (invalid('message')) {
                    <p class="mt-1.5 text-xs font-semibold" style="color: rgba(255,100,100,0.9);">{{ 'form.required' | translate }}</p>
                  }
                </div>

                <label class="flex items-start gap-3 sm:col-span-2 animate-fade-in-up cursor-pointer group"
                       style="animation-delay:430ms;">
                  <div class="relative mt-0.5 flex-shrink-0">
                    <input type="checkbox" formControlName="consent"
                           class="size-5 rounded accent-gold cursor-pointer" />
                  </div>
                  <span class="text-sm leading-relaxed text-ink/60 group-hover:text-ink transition-colors duration-200">
                    {{ 'form.consent' | translate }} *
                  </span>
                </label>

                @if (status() === 'error') {
                  <div class="sm:col-span-2 rounded-2xl px-5 py-4 flex items-center gap-3 animate-fade-in-up"
                       style="background: rgba(200,16,46,0.12); border: 1px solid rgba(200,16,46,0.25);">
                    <svg class="size-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="rgba(255,100,100,0.9)" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0zm-9 3.75h.008v.008H12v-.008z"/>
                    </svg>
                    <p class="text-sm font-semibold" style="color: rgba(255,120,120,0.95);">{{ 'form.error' | translate }}</p>
                  </div>
                }

                <div class="sm:col-span-2 animate-fade-in-up" style="animation-delay:480ms;">
                  <button type="submit" class="btn-submit" [disabled]="status() === 'sending'">
                    @if (status() === 'sending') {
                      <svg class="spin size-5" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z"></path>
                      </svg>
                    } @else {
                      <svg class="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12zm0 0h7.5"/>
                      </svg>
                    }
                    {{ (status() === 'sending' ? 'form.sending' : 'contact.send') | translate }}
                  </button>
                </div>
              </form>
            }
          </div>

        </div>
      </div>
    </section>
  `,
})
export class Contact {
  private readonly api        = inject(ApiService);
  private readonly language   = inject(LanguageService);
  private readonly translate  = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly site     = inject(SiteService);
  protected readonly status   = signal<'idle' | 'sending' | 'done' | 'error'>('idle');

  private timers: ReturnType<typeof setTimeout>[] = [];

  // ── Signaux typewriter header ──────────────────────────────────────────
  protected readonly twEyebrow  = signal('');
  protected readonly twEyebrowEnd = signal(false);
  protected readonly twTitle    = signal('');
  protected readonly twTitleEnd = signal(false);
  protected readonly twIntro    = signal('');
  protected readonly twIntroEnd = signal(false);

  constructor() {
    afterNextRender(() => {
      const eyebrowText = this.translate.instant('nav.contact');
      const titleText   = this.translate.instant('contact.title');
      const introText   = this.translate.instant('contact.intro');

      // Chaîne : eyebrow → titre → intro
      this.typeText(eyebrowText, 38, (v) => this.twEyebrow.set(v), () => {
        this.twEyebrowEnd.set(true);
        this.typeText(titleText, 52, (v) => this.twTitle.set(v), () => {
          this.twTitleEnd.set(true);
          this.typeText(introText, 14, (v) => this.twIntro.set(v), () =>
            this.twIntroEnd.set(true)
          );
        });
      });
    });

    this.destroyRef.onDestroy(() => {
      this.timers.forEach(t => clearTimeout(t));
    });
  }

  private typeText(
    text: string,
    speed: number,
    set: (v: string) => void,
    onComplete?: () => void,
  ): void {
    set('');
    let i = 0;
    const tick = () => {
      i++;
      set(text.slice(0, i));
      if (i < text.length) {
        this.timers.push(setTimeout(tick, speed));
      } else {
        onComplete?.();
      }
    };
    this.timers.push(setTimeout(tick, speed));
  }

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
