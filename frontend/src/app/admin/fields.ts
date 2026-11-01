import { THEME_ICONS } from '../core/icons';

/** Description d'un champ éditable dans l'administration. */
export interface FieldDef {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'checkbox' | 'select' | 'image' | 'video' | 'date' | 'datetime' | 'email';
  required?: boolean;
  /** Occupe toute la largeur du formulaire. */
  wide?: boolean;
  options?: { value: string; label: string }[];
  hint?: string;
  /** Langue du champ. Absent = champ neutre (toujours affiché). */
  lang?: 'fr' | 'en' | 'ar';
}

/** Une rubrique gérée par la page CRUD générique. */
export interface EntityConfig {
  title: string;
  /** Explication affichée sous le titre. */
  help: string;
  /** Libellé du bouton d'ajout, ex. « Ajouter un speaker ». */
  addLabel?: string;
  endpoint: string;
  /** Colonnes affichées dans la liste. */
  columns: { key: string; label: string; image?: boolean; labels?: Record<string, string> }[];
  fields: FieldDef[];
  /** Valeurs d'un nouvel élément (edition = année de l'édition en cours). */
  defaults?: (edition: number) => Record<string, unknown>;
  /** Ordre réglable par glisser-déposer. */
  sortable?: boolean;
  /** Filtre par édition au-dessus de la liste. */
  byEdition?: boolean;
  /** Faux pour les éléments fixes (ni ajout ni suppression). */
  canCreate?: boolean;
  canDelete?: boolean;
}

/** Triplet de champs FR / EN / AR (l'anglais et l'arabe sont facultatifs : le français s'affiche à défaut). */
const fr = (key: string, label: string, type: FieldDef['type'] = 'text', extra: Partial<FieldDef> = {}): FieldDef[] => [
  { key: key + 'Fr', label: label, type, ...extra, lang: 'fr' },
  { key: key + 'En', label: label, type, ...extra, required: false, hint: undefined, lang: 'en' },
  { key: key + 'Ar', label: label, type, ...extra, required: false, hint: undefined, lang: 'ar' },
];

const PARTNER_TYPES: Record<string, string> = {
  ORGANISATION:   'Organisation',
  HIGH_PATRONAGE: 'Sous le haut patronage de',
  SPONSOR:        'Sponsor Officiel',
  MEDIA_PARTNER:  'Partenaire média',
  EXHIBITOR:      'Exposant',
  // Types historiques (affichage liste uniquement)
  PARTNER: 'Partenaire',
  MEDIA:   'Média',
};

const editionField: FieldDef = {
  key: 'editionYear',
  label: 'Édition',
  type: 'number',
  required: true,
  hint: "Préremplie avec l'édition en cours",
};

export const ENTITIES: Record<string, EntityConfig> = {
  keyFigures: {
    title: 'Chiffres clés',
    help: "Les chiffres affichés sous le bandeau de l'accueil. Glissez les lignes pour changer l'ordre.",
    addLabel: 'Ajouter un chiffre',
    endpoint: '/api/admin/key-figures',
    sortable: true,
    columns: [
      { key: 'figure', label: 'Chiffre' },
      { key: 'labelFr', label: 'Libellé' },
    ],
    fields: [
      { key: 'figure', label: 'Chiffre affiché', type: 'text', required: true, hint: 'ex. 500+, 25, 3 jours' },
      ...fr('label', 'Libellé', 'text', { required: true }),
    ],
  },
  themes: {
    title: 'Thématiques',
    help: "Les cartes « Les opportunités vertes » de l'accueil. Glissez les lignes pour changer l'ordre.",
    addLabel: 'Ajouter une thématique',
    endpoint: '/api/admin/themes',
    sortable: true,
    columns: [{ key: 'titleFr', label: 'Titre' }],
    fields: [
      ...fr('title', 'Titre', 'text', { required: true }),
      ...fr('text', 'Description', 'textarea'),
      {
        key: 'icon',
        label: 'Pictogramme',
        type: 'select',
        options: Object.entries(THEME_ICONS).map(([value, icon]) => ({ value, label: icon.label })),
      },
      { key: 'imageUrl', label: 'Photo illustrative (optionnelle)', type: 'image', wide: true },
    ],
    defaults: () => ({ icon: 'leaf' }),
  },
  benefits: {
    title: 'Pourquoi participer',
    help: "Les arguments affichés dans la section verte « Pourquoi participer » de l'accueil.",
    addLabel: 'Ajouter un argument',
    endpoint: '/api/admin/benefits',
    sortable: true,
    columns: [{ key: 'titleFr', label: 'Titre' }],
    fields: [...fr('title', 'Titre', 'text', { required: true }), ...fr('text', 'Texte', 'textarea')],
  },
  participationOptions: {
    title: 'Façons de participer',
    help: 'Les 5 cartes « Participer » et les choix du formulaire. Décochez « Ouvert » pour fermer un type (ex. fin des candidatures speakers).',
    endpoint: '/api/admin/participation-options',
    sortable: true,
    canCreate: false,
    canDelete: false,
    columns: [
      { key: 'titleFr', label: 'Titre' },
      { key: 'available', label: 'Ouvert' },
    ],
    fields: [
      ...fr('title', 'Titre', 'text', { required: true }),
      ...fr('text', 'Description', 'textarea'),
      ...fr('cta', 'Texte du lien', 'text', { hint: "ex. S'inscrire" }),
      { key: 'available', label: 'Ouvert : visible sur le site et accepté dans le formulaire', type: 'checkbox', wide: true },
    ],
  },
  sponsorPackages: {
    title: 'Packages sponsor',
    help: 'Les offres présentées sur la page Partenaires et proposées dans le formulaire sponsor.',
    addLabel: 'Ajouter un package',
    endpoint: '/api/admin/sponsor-packages',
    sortable: true,
    columns: [
      { key: 'logoUrl', label: '', image: true },
      { key: 'name', label: 'Nom' },
      { key: 'price', label: 'Montant' },
      { key: 'highlighted', label: 'Mis en avant' },
    ],
    fields: [
      { key: 'name', label: 'Nom', type: 'text', required: true, hint: 'ex. Platinum' },
      { key: 'price', label: 'Montant affiché', type: 'text', hint: 'ex. 50 000 € ou « Sur demande »' },
      { key: 'logoUrl', label: 'Logo du sponsor', type: 'image', wide: true },
      ...fr('benefits', 'Avantages', 'textarea', { hint: 'Un avantage par ligne' }),
      { key: 'highlighted', label: 'Mettre en avant (carte verte)', type: 'checkbox', wide: true },
    ],
  },
  speakers: {
    title: 'Speakers',
    help: "Les intervenants de chaque édition. Cochez « Afficher sur l'accueil » pour les mettre en avant.",
    addLabel: 'Ajouter un speaker',
    endpoint: '/api/admin/speakers',
    sortable: true,
    byEdition: true,
    columns: [
      { key: 'photoUrl', label: '', image: true },
      { key: 'fullName', label: 'Nom' },
      { key: 'organization', label: 'Organisation' },
      { key: 'featured', label: 'Accueil' },
    ],
    fields: [
      { key: 'fullName', label: 'Nom complet', type: 'text', required: true },
      { key: 'organization', label: 'Organisation', type: 'text' },
      ...fr('jobTitle', 'Fonction'),
      editionField,
      { key: 'photoUrl', label: 'Photo (carrée de préférence)', type: 'image', wide: true },
      ...fr('bio', 'Biographie', 'textarea'),
      { key: 'featured', label: "Afficher sur la page d'accueil", type: 'checkbox', wide: true },
    ],
    defaults: (edition) => ({ editionYear: edition, featured: false }),
  },
  partners: {
    title: 'Partenaires & sponsors',
    help: `Les logos affichés sur l'accueil et la page Partenaires, regroupés par type.`,
    addLabel: 'Ajouter un partenaire',
    endpoint: '/api/admin/partners',
    sortable: true,
    byEdition: true,
    columns: [
      { key: 'logoUrl', label: '', image: true },
      { key: 'name', label: 'Nom' },
      { key: 'type', label: 'Type', labels: PARTNER_TYPES },
      { key: 'tier', label: 'Niveau' },
    ],
    fields: [
      { key: 'name', label: 'Nom', type: 'text', required: true },
      {
        key: 'type',
        label: 'Type',
        type: 'select',
        required: true,
        options: [
          { value: 'ORGANISATION',   label: 'Organisation' },
          { value: 'HIGH_PATRONAGE', label: 'Sous le haut patronage de' },
          { value: 'SPONSOR',        label: 'Sponsor Officiel' },
          { value: 'MEDIA_PARTNER',  label: 'Partenaire média' },
          { value: 'EXHIBITOR',      label: 'Exposant' },
        ],
      },
      {
        key: 'tier',
        label: 'Niveau (Sponsor Officiel uniquement)',
        type: 'select',
        options: [
          { value: 'Platinum', label: 'Platinum' },
          { value: 'Gold',     label: 'Gold' },
          { value: 'Silver',   label: 'Silver' },
        ],
        hint: 'Laisser vide pour les autres types',
      },
      { key: 'website', label: 'Site web', type: 'text', hint: 'https://…' },
      editionField,
      { key: 'logoUrl', label: 'Logo (PNG transparent de préférence)', type: 'image', wide: true },
    ],
    defaults: (edition) => ({ type: 'SPONSOR', editionYear: edition }),
  },
  articles: {
    title: 'Actualités',
    help: 'Les articles de la page Médias. Seules les actualités cochées « Publiée » sont visibles sur le site.',
    addLabel: 'Écrire une actualité',
    endpoint: '/api/admin/articles',
    columns: [
      { key: 'imageUrl', label: '', image: true },
      { key: 'titleFr', label: 'Titre' },
      { key: 'publishedAt', label: 'Date' },
      { key: 'published', label: 'Publiée' },
    ],
    fields: [
      ...fr('title', 'Titre', 'text', { required: true, wide: true }),
      { key: 'category', label: 'Catégorie', type: 'text', hint: 'Actualité, Communiqué, Interview…' },
      { key: 'publishedAt', label: 'Date de publication', type: 'date' },
      { key: 'imageUrl', label: 'Image', type: 'image', wide: true },
      ...fr('summary', 'Résumé (affiché sur les cartes)', 'textarea', { wide: true }),
      ...fr('content', 'Texte complet', 'textarea', { wide: true }),
      { key: 'published', label: 'Publiée sur le site', type: 'checkbox', wide: true },
    ],
    defaults: () => ({ published: true, publishedAt: new Date().toISOString().slice(0, 10) }),
  },
  photos: {
    title: 'Photos',
    help: `La galerie de la page Médias et des pages d'édition. Glissez les lignes pour changer l'ordre.`,
    addLabel: 'Ajouter une photo',
    endpoint: '/api/admin/photos',
    sortable: true,
    byEdition: true,
    columns: [
      { key: 'url', label: '', image: true },
      { key: 'captionFr', label: 'Légende' },
    ],
    fields: [
      { key: 'url', label: 'Photo', type: 'image', required: true, wide: true },
      ...fr('caption', 'Légende'),
      editionField,
    ],
    defaults: (edition) => ({ editionYear: edition }),
  },
};

/** Fiche « Paramètres du forum ». */
export const SETTINGS_FIELDS: { section: string; fields: FieldDef[] }[] = [
  {
    section: 'Édition',
    fields: [
      { key: 'editionYear', label: `Année de l'édition en cours`, type: 'number', required: true },
      { key: 'previousEditionYear', label: `Année de l'édition précédente`, type: 'number', hint: 'Crée le lien « Édition N » du menu' },
      { key: 'startDate', label: 'Ouverture (compte à rebours, heure de Nouakchott)', type: 'datetime', wide: true },
      ...fr('dates', 'Dates affichées', 'text', { hint: 'ex. 8 – 9 décembre 2026' }),
      ...fr('venue', 'Lieu'),
    ],
  },
  {
    section: 'Contact',
    fields: [
      { key: 'contactEmail', label: 'Email', type: 'email' },
      { key: 'contactPhone', label: 'Téléphone', type: 'text' },
      { key: 'facebookUrl', label: 'Facebook (URL)', type: 'text', hint: 'https://facebook.com/…', wide: true },
      { key: 'linkedinUrl', label: 'LinkedIn (URL)', type: 'text', hint: 'https://linkedin.com/…', wide: true },
      { key: 'sbgazUrl', label: 'Site SBGAZ (URL)', type: 'text', hint: 'https://…', wide: true },
    ],
  },
  {
    section: 'Accueil',
    fields: [
      {
        key: 'heroVideoUrl',
        label: 'Vidéo de fond du bandeau',
        type: 'video',
        wide: true,
        hint: 'MP4 ou WebM, 15 à 40 secondes, sans son (elle est lue en sourdine et en boucle). 100 Mo maximum, idéalement moins de 20 Mo.',
      },
      {
        key: 'heroImageUrl',
        label: 'Image du bandeau',
        type: 'image',
        wide: true,
        hint: "Affichée pendant le chargement de la vidéo, ou seule s'il n'y a pas de vidéo.",
      },
      {
        key: 'heroOverlay',
        label: 'Assombrissement de la vidéo (%)',
        type: 'number',
        hint: 'De 0 (vidéo intacte) à 80 (très sombre). Augmentez si le texte est difficile à lire. Par défaut : 35.',
      },
      ...fr('heroTitle', 'Titre principal', 'text', { wide: true }),
      ...fr('heroSubtitle', 'Sous-titre', 'textarea', { wide: true }),
      ...fr('introTitle', 'Titre de présentation', 'text', { wide: true }),
      ...fr('introText', 'Texte de présentation', 'textarea', { wide: true }),
    ],
  },
  {
    section: 'Page À propos',
    fields: [
      ...fr('aboutIntro', 'Introduction', 'textarea', { wide: true }),
      ...fr('vision', 'Vision', 'textarea', { wide: true }),
      ...fr('mission', 'Mission', 'textarea', { wide: true }),
      ...fr('journey', 'Trajectoire', 'textarea', { hint: 'Une étape par ligne' }),
    ],
  },
];