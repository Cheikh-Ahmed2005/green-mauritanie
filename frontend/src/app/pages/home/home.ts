import { DatePipe } from '@angular/common';
import { Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, of } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { themeIconPath } from '../../core/icons';
import { LanguageService } from '../../core/language.service';
import { LocPipe } from '../../core/loc.pipe';
import { Speaker } from '../../core/models';
import { SiteService } from '../../core/site.service';
import { CountUp } from '../../shared/count-up';
import { Countdown } from './countdown';

@Component({
  selector: 'app-home',
  imports: [RouterLink, TranslatePipe, LocPipe, DatePipe, Countdown, CountUp],
  templateUrl: './home.html',
  host: { '(document:keydown.escape)': 'selectedSpeaker.set(null)' },
})
export class Home {
  private readonly api = inject(ApiService);
  protected readonly language = inject(LanguageService);

  private readonly content = inject(SiteService).content;
  protected readonly settings = computed(() => this.content()?.settings);

  /** Pas de vidéo pour les visiteurs qui ont demandé à réduire les animations : l'image reste affichée. */
  private readonly reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  protected readonly heroVideo = computed(() => (this.reducedMotion ? null : this.settings()?.heroVideoUrl));
  /** Opacité du voile noir sur la vidéo (réglage « Assombrissement » de /admin, 35 % par défaut). */
  protected readonly overlay = computed(() => Math.min(80, Math.max(0, this.settings()?.heroOverlay ?? 35)) / 100);
  private readonly videoElement = viewChild<ElementRef<HTMLVideoElement>>('heroVideo');
  protected readonly figures = computed(() => this.content()?.figures ?? []);
  protected readonly themes = computed(() => this.content()?.themes ?? []);
  protected readonly benefits = computed(() => this.content()?.benefits ?? []);
  protected readonly options = computed(() => this.content()?.participationOptions ?? []);

  // En cas d'erreur réseau, la section concernée s'affiche simplement vide.
  protected readonly speakers = toSignal(this.api.featuredSpeakers().pipe(catchError(() => of([]))));
  protected readonly partners = toSignal(this.api.partners().pipe(catchError(() => of([]))));
  protected readonly latestArticle = toSignal(this.api.articles(1).pipe(catchError(() => of([]))));

  /** Cartes « à annoncer » affichées tant qu'aucun speaker n'est publié. */
  protected readonly speakerPlaceholders = [1, 2, 3, 4];

  /** Speaker sélectionné pour la modale biographie. */
  protected readonly selectedSpeaker = signal<Speaker | null>(null);

  protected readonly iconPath = themeIconPath;

  constructor() {
    // Les navigateurs n'autorisent la lecture automatique que si la vidéo est muette :
    // on force la propriété (l'attribut seul n'est pas toujours pris en compte) puis on lance la lecture.
    effect(() => {
      const video = this.videoElement()?.nativeElement;
      if (video) {
        video.muted = true;
        video.play().catch(() => {
          // lecture refusée (mode économie d'énergie...) : l'image de fond reste visible
        });
      }
    });
  }

  /** Classes écrites en entier pour que Tailwind les génère. */
  protected readonly optionColumns = ['', 'lg:grid-cols-1', 'lg:grid-cols-2', 'lg:grid-cols-3', 'lg:grid-cols-4', 'lg:grid-cols-5'];
}

