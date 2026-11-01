/** Modèles renvoyés par l'API Spring Boot. Les champs *Fr / *En sont les versions traduites. */

export interface Speaker {
  id: number;
  fullName: string;
  jobTitleFr?: string;
  jobTitleEn?: string;
  jobTitleAr?: string;
  organization?: string;
  bioFr?: string;
  bioEn?: string;
  bioAr?: string;
  photoUrl?: string;
  country?: string;
  editionYear: number;
  featured: boolean;
  displayOrder: number;
}

export type PartnerType =
  | 'ORGANISATION'
  | 'HIGH_PATRONAGE'
  | 'SPONSOR'
  | 'MEDIA_PARTNER'
  | 'EXHIBITOR'
  | 'PARTNER'
  | 'MEDIA';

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
  titleAr?: string;
  summaryFr?: string;
  summaryEn?: string;
  summaryAr?: string;
  contentFr?: string;
  contentEn?: string;
  contentAr?: string;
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
  captionAr?: string;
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
  datesAr?: string;
  venueFr?: string;
  venueEn?: string;
  venueAr?: string;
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
  heroTitleAr?: string;
  heroSubtitleFr?: string;
  heroSubtitleEn?: string;
  heroSubtitleAr?: string;
  introTitleFr?: string;
  introTitleEn?: string;
  introTitleAr?: string;
  introTextFr?: string;
  introTextEn?: string;
  introTextAr?: string;
  aboutIntroFr?: string;
  aboutIntroEn?: string;
  aboutIntroAr?: string;
  visionFr?: string;
  visionEn?: string;
  visionAr?: string;
  missionFr?: string;
  missionEn?: string;
  missionAr?: string;
  /** Une étape par ligne. */
  journeyFr?: string;
  journeyEn?: string;
  journeyAr?: string;
}

export interface KeyFigure {
  id: number;
  figure: string;
  labelFr: string;
  labelEn?: string;
  labelAr?: string;
}

export interface Theme {
  id: number;
  titleFr: string;
  titleEn?: string;
  titleAr?: string;
  textFr?: string;
  textEn?: string;
  textAr?: string;
  icon?: string;
  imageUrl?: string;
}

export interface Benefit {
  id: number;
  titleFr: string;
  titleEn?: string;
  titleAr?: string;
  textFr?: string;
  textEn?: string;
  textAr?: string;
}

export interface ParticipationOption {
  id: number;
  type: RegistrationType;
  titleFr: string;
  titleEn?: string;
  titleAr?: string;
  textFr?: string;
  textEn?: string;
  textAr?: string;
  ctaFr?: string;
  ctaEn?: string;
  ctaAr?: string;
}

export interface SponsorPackage {
  id: number;
  name: string;
  price?: string;
  logoUrl?: string;
  /** Un avantage par ligne. */
  benefitsFr?: string;
  benefitsEn?: string;
  benefitsAr?: string;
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
