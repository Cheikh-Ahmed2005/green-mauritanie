import { RegistrationType } from '../core/models';

export type AdminRegistrationType = RegistrationType | 'CONTACT';

export const TYPE_LABELS: Record<AdminRegistrationType, string> = {
  DELEGATE: 'Délégué',
  SPEAKER: 'Speaker',
  PARTNER: 'Partenaire',
  SPONSOR: 'Sponsor',
  EXHIBITOR: 'Exposant',
  CONTACT: 'Message (contact)',
};

export type RegistrationStatus = 'NEW' | 'ACCEPTED' | 'REJECTED';

export const STATUS_LABELS: Record<RegistrationStatus, string> = {
  NEW: 'Nouveau',
  ACCEPTED: 'Accepté',
  REJECTED: 'Refusé',
};

export const STATUS_CLASSES: Record<RegistrationStatus, string> = {
  NEW: 'bg-gold/20 text-gold-dark',
  ACCEPTED: 'bg-leaf/15 text-leaf-dark',
  REJECTED: 'bg-flag-red/10 text-flag-red',
};
