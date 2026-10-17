import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

export type Lang = 'fr' | 'en' | 'ar';

const STORAGE_KEY = 'gm-lang';

/** Langue courante du site (FR / EN / AR). */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly translate = inject(TranslateService);
  private readonly document = inject(DOCUMENT);

  readonly current = signal<Lang>('fr');

  init(): void {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      // stockage indisponible (navigation privée) : on garde le français
    }
    const browserLang = navigator.language ?? '';
    const browser: Lang = browserLang.startsWith('en') ? 'en' : browserLang.startsWith('ar') ? 'ar' : 'fr';
    this.use(saved === 'en' || saved === 'fr' || saved === 'ar' ? (saved as Lang) : browser);
  }

  use(lang: Lang): void {
    this.current.set(lang);
    this.translate.use(lang);
    this.document.documentElement.lang = lang;
    this.document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // sans conséquence
    }
  }
}
