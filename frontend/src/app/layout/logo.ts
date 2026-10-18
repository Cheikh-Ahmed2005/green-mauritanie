import { Component } from '@angular/core';

/**
 * ─── POUR UTILISER VOTRE PROPRE LOGO ───────────────────────────────────────
 * 1. Copiez votre fichier image dans :  frontend/public/logo.png  (ou .svg / .webp)
 * 2. Remplacez tout le contenu du <template> par :
 *
 *   <img src="/logo.png" alt="Green Mauritania" class="h-12 w-auto object-contain" />
 *
 * C'est tout ! L'image apparaîtra dans la sidebar et sur mobile.
 * ────────────────────────────────────────────────────────────────────────────
 */
@Component({
  selector: 'app-logo',
  template: `
    <span class="flex items-center gap-3">

      <!-- Image logo (remplacez /logo.png par votre fichier dans public/) -->
      <img src="/logo.png" alt="" class="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-gold/60"
           onerror="this.style.display='none'" />

      <!-- Texte -->
      <span class="leading-none">
        <span class="block text-xl font-extrabold tracking-tight">
          <span class="text-white">Green </span><span class="text-gold">Mauritania</span>
        </span>
        <span class="block mt-0.5 text-[9px] font-semibold tracking-[0.3em] text-white/50 uppercase">
          Forum &amp; Plateforme
        </span>
      </span>

    </span>
  `,
})
export class Logo {}
