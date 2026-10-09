import { computed, inject } from '@angular/core';
import { SiteService } from '../core/site.service';

export interface NavLink {
  path: string;
  /** Clé de traduction */
  label: string;
  params?: Record<string, unknown>;
}

/** Liens du menu principal ; « Édition N » suit l'année de l'édition précédente saisie dans /admin. */
export function navLinks() {
  const site = inject(SiteService);
  return computed<NavLink[]>(() => {
    const previous = site.settings()?.previousEditionYear;
    return [
      { path: '/a-propos', label: 'nav.about' },
      { path: '/programme', label: 'nav.programme' },
      { path: '/partenaires', label: 'nav.partners' },
      { path: '/medias', label: 'nav.media' },
      ...(previous ? [{ path: `/editions/${previous}`, label: 'nav.edition', params: { year: previous } }] : []),
      { path: '/contact', label: 'nav.contact' },
    ];
  });
}
