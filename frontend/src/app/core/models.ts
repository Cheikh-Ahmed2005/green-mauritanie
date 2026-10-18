/** Modèles renvoyés par l'API Spring Boot. Les champs *Fr / *En sont les versions traduites. */

export interface Speaker {
  id: number;
  fullName: string;
  jobTitleFr?: string;
  jobTitleEn?: string;
  organization?: string;
  bioFr?: string;
  bioEn?: string;
  photoUrl?: string;
  country?: string;
  editionYear: number;
  featured: boolean;
  displayOrder: number;
}

export type PartnerType = 'INSTITUTIONAL' | 'PARTNER' | 'SPONSOR' | 'MEDIA';

export interface Partner {
  id: number;
  name: string;
  type: PartnerType;
  tier?: string;
  logoUrl?: string;
  website?: string;
  editionYear: number;
  displayOrder: number;
}

export interface Article {
  id: number;
  titleFr: string;
  titleEn?: string;
  summaryFr?: string;
  summaryEn?: string;
  contentFr?: string;
  contentEn?: string;
  imageUrl?: string;
  category?: string;
  publishedAt?: string;
  published: boolean;
}

export interface Photo {
  id: number;
  url: string;
  captionFr?: string;
  captionEn?: string;
  editionYear: number;
}

/** Les 5 façons de participer au Forum. */
export type RegistrationType = 'DELEGATE' | 'SPEAKER' | 'PARTNER' | 'SPONSOR' | 'EXHIBITOR';

export interface RegistrationRequest {
  /** CONTACT : message envoyé depuis la page Contact. */
  type: RegistrationType | 'CONTACT';
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  organization?: string;
  jobTitle?: string;
  country?: string;
  language: string;
  sector?: string;
  topic?: string;
  sponsorPackage?: string;
  message?: string;
  consent: boolean;
}

export interface ForumSettings {
  editionYear: number;
  previousEditionYear: number;
  /** ISO, ex. 2026-12-08T09:00:00Z */
  startDate?: string;
  datesFr?: string;
  datesEn?: string;
  venueFr?: string;
  venueEn?: string;
  contactEmail?: string;
  contactPhone?: string;
  facebookUrl?: string;
  linkedinUrl?: string;
  sbgazUrl?: string;
  heroVideoUrl?: string;
  heroImageUrl?: string;
  /** 0 à 80 (%) */
  heroOverlay?: number;
  heroTitleFr?: string;
  heroTitleEn?: string;
  heroSubtitleFr?: string;
  heroSubtitleEn?: string;
  introTitleFr?: string;
  introTitleEn?: string;
  introTextFr?: string;
  introTextEn?: string;
  aboutIntroFr?: string;
  aboutIntroEn?: string;
  visionFr?: string;
  visionEn?: string;
  missionFr?: string;
  missionEn?: string;
  /** Une étape par ligne. */
  journeyFr?: string;
  journeyEn?: string;
}

export interface KeyFigure {
  id: number;
  figure: string;
  labelFr: string;
  labelEn?: string;
}

export interface Theme {
  id: number;
  titleFr: string;
  titleEn?: string;
  textFr?: string;
  textEn?: string;
  icon?: string;
  imageUrl?: string;
}

export interface Benefit {
  id: number;
  titleFr: string;
  titleEn?: string;
  textFr?: string;
  textEn?: string;
}

export interface ParticipationOption {
  id: number;
  type: RegistrationType;
  titleFr: string;
  titleEn?: string;
  textFr?: string;
  textEn?: string;
  ctaFr?: string;
  ctaEn?: string;
}

export interface SponsorPackage {
  id: number;
  name: string;
  price?: string;
  /** Un avantage par ligne. */
  benefitsFr?: string;
  benefitsEn?: string;
  highlighted: boolean;
}

export interface SiteContent {
  settings: ForumSettings;
  figures: KeyFigure[];
  themes: Theme[];
  benefits: Benefit[];
  /** Uniquement les types ouverts. */
  participationOptions: ParticipationOption[];
  sponsorPackages: SponsorPackage[];
}
