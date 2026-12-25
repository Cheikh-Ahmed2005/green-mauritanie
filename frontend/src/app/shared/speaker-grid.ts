import { AfterViewInit, Component, ElementRef, OnDestroy, inject, input, signal, viewChild } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LocPipe } from '../core/loc.pipe';
import { Speaker } from '../core/models';
import { UploadUrlPipe } from '../core/upload-url.pipe';

/** Grille de speakers ; un clic ouvre la biographie. */
@Component({
  selector: 'app-speaker-grid',
  imports: [LocPipe, TranslatePipe, UploadUrlPipe],
  styles: [`
    @keyframes speakerIn {
      from { opacity: 0; transform: translateY(36px) scale(0.93); }
      to   { opacity: 1; transform: translateY(0) scale(1); }
    }
    .speaker-card {
      opacity: 0;
    }
    .speaker-card.visible {
      animation: speakerIn 0.65s cubic-bezier(0.34, 1.3, 0.64, 1) both;
    }
    .speaker-photo::after {
      content: '';
      position: absolute; inset: 0;
      background: linear-gradient(to top, rgba(7,45,30,0.75) 0%, transparent 55%);
      opacity: 0;
      transition: opacity 0.4s ease;
    }
    .speaker-card:hover .speaker-photo::after { opacity: 1; }

    .speaker-overlay {
      position: absolute; bottom: 0; inset-x: 0;
      padding: 0.75rem 1rem;
      opacity: 0;
      transform: translateY(8px);
      transition: opacity 0.35s ease, transform 0.35s ease;
    }
    .speaker-card:hover .speaker-overlay { opacity: 1; transform: translateY(0); }

    @keyframes dialogSlideIn {
      from { opacity: 0; transform: scale(0.9) translateY(24px); }
      to   { opacity: 1; transform: scale(1) translateY(0); }
    }
    dialog[open] { animation: dialogSlideIn 0.4s cubic-bezier(0.34,1.2,0.64,1) both; }
  `],
  template: `
    <div class="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
      @for (speaker of speakers(); track speaker.id; let i = $index) {
        <button type="button"
                class="speaker-card group self-start text-left"
                (click)="open(speaker)"
                [style.animation-delay]="(i * 90) + 'ms'">

          <!-- Photo -->
          <div class="speaker-photo relative aspect-square overflow-hidden rounded-2xl bg-sand shadow-md
                      ring-1 ring-black/5 transition-all duration-400
                      group-hover:shadow-2xl group-hover:ring-leaf/40 group-hover:-translate-y-1">
            @if (speaker.photoUrl) {
              <img [src]="speaker.photoUrl | uploadUrl" [alt]="speaker.fullName"
                   class="size-full object-cover transition duration-600 group-hover:scale-110"
                   loading="lazy" />
            } @else {
              <div class="flex size-full items-center justify-center"
                   style="background: linear-gradient(135deg, rgba(14,77,56,0.08), rgba(18,183,106,0.12));">
                <svg class="size-16 text-forest/25" fill="currentColor" viewBox="0 0 24 24">
                  <circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0Z"/>
                </svg>
              </div>
            }
            <!-- Overlay hover avec "Voir profil" -->
            <div class="speaker-overlay">
              <span class="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-white"
                    style="background: rgba(18,183,106,0.85); backdrop-filter: blur(6px);">
                <svg class="size-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.964-7.178z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"/>
                </svg>
                Voir profil
              </span>
            </div>
            <!-- Barre verte bas -->
            <div class="absolute bottom-0 inset-x-0 h-0.5 origin-left scale-x-0 transition-transform duration-400 group-hover:scale-x-100"
                 style="background: linear-gradient(90deg, #12b76a, #f5a623);"></div>
          </div>

          <!-- Infos -->
          <div class="mt-3.5 px-0.5">
            <h3 class="font-extrabold text-forest leading-snug transition duration-200 group-hover:text-leaf">
              {{ speaker.fullName }}
            </h3>
            <p class="mt-0.5 text-xs text-ink/60 leading-snug">{{ speaker | loc: 'jobTitle' }}</p>
            @if (speaker.organization) {
              <p class="mt-1 inline-flex items-center gap-1 text-xs font-bold text-leaf">
                <span class="size-1.5 rounded-full bg-leaf inline-block flex-shrink-0"></span>
                {{ speaker.organization }}
              </p>
            }
          </div>
        </button>
      }
    </div>

    <!-- ── Dialog biographie ── -->
    <dialog #dialog
            class="m-auto w-full max-w-md overflow-hidden rounded-3xl border-0 bg-white p-0 shadow-2xl
                   backdrop:bg-black/60 backdrop:backdrop-blur-sm"
            (click)="onBackdropClick($event)"
            (close)="selected.set(null)">

      @if (selected(); as s) {

        <!-- Photo header -->
        <div class="relative w-full overflow-hidden" style="height:320px;
             background: linear-gradient(145deg, #072d1e, #0e4d38, #1a6b50);">
          @if (s.photoUrl) {
            <img [src]="s.photoUrl | uploadUrl" [alt]="s.fullName"
                 class="size-full object-cover object-top" />
          } @else {
            <div class="flex size-full items-center justify-center">
              <span class="text-9xl font-black select-none"
                    style="color: rgba(255,255,255,0.12);">{{ s.fullName.charAt(0) }}</span>
            </div>
          }
          <div class="absolute inset-0" style="background: linear-gradient(to top, rgba(7,45,30,0.92) 0%, rgba(7,45,30,0.2) 55%, transparent 100%);"></div>

          <!-- Fermer -->
          <button type="button" (click)="close()"
                  class="absolute top-4 right-4 flex size-9 items-center justify-center rounded-full
                         text-white transition hover:bg-white/25"
                  style="background: rgba(255,255,255,0.12); backdrop-filter: blur(8px); border: 1px solid rgba(255,255,255,0.2);">
            <svg class="size-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12"/>
            </svg>
          </button>

          <!-- Nom overlay -->
          <div class="absolute bottom-0 inset-x-0 p-6">
            <h2 class="text-2xl font-black text-white leading-tight">{{ s.fullName }}</h2>
            @if (s | loc: 'jobTitle'; as job) {
              <p class="mt-1 text-xs font-semibold uppercase tracking-widest text-gold/90">{{ job }}</p>
            }
          </div>
        </div>

        <!-- Corps -->
        <div class="p-6">
          <!-- Tags organisation & pays -->
          <div class="flex flex-wrap gap-2 mb-5">
            @if (s.organization) {
              <span class="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-leaf"
                    style="background: rgba(18,183,106,0.1); border: 1px solid rgba(18,183,106,0.25);">
                <span class="size-1.5 rounded-full bg-leaf"></span>
                {{ s.organization }}
              </span>
            }
            @if (s.country) {
              <span class="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs text-ink/60"
                    style="background: #f3f0e8; border: 1px solid rgba(0,0,0,0.08);">
                📍 {{ s.country }}
              </span>
            }
          </div>

          <!-- Séparateur doré -->
          <div class="h-px w-full mb-5" style="background: linear-gradient(90deg, #f5a623, rgba(245,166,35,0.2), transparent);"></div>

          <!-- Biographie -->
          @if (s | loc: 'bio'; as bio) {
            <div>
              <p class="text-[10px] font-extrabold tracking-[0.25em] text-gold uppercase mb-3">Biographie</p>
              <p class="text-sm leading-relaxed text-ink/65 whitespace-pre-line line-clamp-6">{{ bio }}</p>
            </div>
          }

          <!-- Bouton fermer -->
          <button type="button"
                  class="mt-6 w-full rounded-2xl py-3.5 text-sm font-extrabold uppercase tracking-wider text-white
                         shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"
                  style="background: linear-gradient(135deg, #0e4d38, #1a6b50);"
                  (click)="close()">
            {{ 'common.close' | translate }}
          </button>
        </div>
      }
    </dialog>
  `,
  host: { '(document:keydown.escape)': 'close()' },
})
export class SpeakerGrid implements AfterViewInit, OnDestroy {
  readonly speakers = input.required<Speaker[]>();
  protected readonly selected = signal<Speaker | null>(null);
  private readonly dialogRef = viewChild<ElementRef<HTMLDialogElement>>('dialog');
  private readonly el = inject(ElementRef);
  private observer: IntersectionObserver | null = null;

  ngAfterViewInit(): void {
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).classList.add('visible');
            this.observer?.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    const cards = this.el.nativeElement.querySelectorAll('.speaker-card');
    cards.forEach((card: Element) => this.observer!.observe(card));
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  protected open(speaker: Speaker): void {
    this.selected.set(speaker);
    this.dialogRef()?.nativeElement.showModal();
  }

  protected close(): void {
    this.selected.set(null);
    this.dialogRef()?.nativeElement.close();
  }

  protected onBackdropClick(event: MouseEvent): void {
    const dialog = this.dialogRef()?.nativeElement;
    if (dialog && event.target === dialog) {
      this.close();
    }
  }
}