/** Pictogrammes des thématiques (tracés SVG 24×24), choisis dans /admin. */
export const THEME_ICONS: Record<string, { label: string; path: string }> = {
  sun: {
    label: 'Soleil',
    path: 'M12 3v2m0 14v2m9-9h-2M5 12H3m15.4-6.4-1.4 1.4M7 17l-1.4 1.4m12.8 0L17 17M7 7 5.6 5.6M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  },
  wind: {
    label: 'Éolien',
    path: 'M12 12v9m0-9-6.5-3.5M12 12l6.5-3.5M12 12V4m-3 17h6',
  },
  hydrogen: {
    label: 'Goutte H₂',
    path: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Zm-2 11h4m-2-2v4',
  },
  water: {
    label: 'Eau',
    path: 'M3 15c2 0 2-1.5 4.5-1.5S9.5 15 12 15s2-1.5 4.5-1.5S18.5 15 21 15M3 19c2 0 2-1.5 4.5-1.5S9.5 19 12 19s2-1.5 4.5-1.5S18.5 19 21 19M12 3s4 4.3 4 7a4 4 0 0 1-8 0c0-2.7 4-7 4-7Z',
  },
  leaf: {
    label: 'Feuille',
    path: 'M12 21V10m0 0c0-4 3-6 7-6 0 4-3 6-7 6Zm0 4c0-3-2.5-5-6-5 0 3 2.5 5 6 5Z',
  },
  recycle: {
    label: 'Recyclage',
    path: 'M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4',
  },
  mobility: {
    label: 'Mobilité',
    path: 'M5 17h14M6 17l1.5-6h9L18 17M8 17v2m8-2v2M9 7h6l1.5 4h-9L9 7Z',
  },
  building: {
    label: 'Bâtiment',
    path: 'M4 21h16M6 21V5l6-2 6 2v16M10 9h4m-4 4h4m-4 4h4',
  },
  money: {
    label: 'Finance',
    path: 'M3 7h18v10H3zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM6 7v10m12-10v10',
  },
  people: {
    label: 'Communauté',
    path: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8 0a2.5 2.5 0 1 0 0-5M3 20a6 6 0 0 1 12 0m2-6a5 5 0 0 1 4 5',
  },
};

export function themeIconPath(icon: string | undefined): string {
  return THEME_ICONS[icon ?? '']?.path ?? THEME_ICONS['leaf'].path;
}
