# Note Conceptuelle — Plateforme Green Mauritania

## 1. Présentation générale

**Green Mauritania** est une plateforme numérique dédiée à l'organisation et à la communication autour du **Forum Green Mauritania**, un événement annuel centré sur la transition écologique et le développement durable en Mauritanie et dans la région.

La plateforme remplit deux fonctions complémentaires :

- **Un site public** à destination des participants, partenaires, médias et grand public.
- **Un back-office d'administration** permettant à l'équipe organisatrice de gérer intégralement le contenu sans intervention technique.

---

## 2. Objectifs de la plateforme

1. **Informer** — Présenter le forum, son programme, ses intervenants, ses thématiques et son historique par édition.
2. **Mobiliser** — Permettre à tout acteur intéressé (délégué, speaker, sponsor, partenaire, exposant) de soumettre sa candidature de participation directement en ligne.
3. **Valoriser** — Mettre en avant les partenaires institutionnels, médias et sponsors, ainsi que la galerie photo et les articles de presse.
4. **Gérer** — Offrir à l'organisateur un outil de pilotage complet : suivi des inscriptions, gestion du contenu, paramétrage de chaque édition.

---

## 3. Architecture technique

| Couche | Technologie |
|---|---|
| Frontend (site public + back-office) | Angular 22 — application unique, Tailwind CSS |
| Internationalisation | ngx-translate (Français / Anglais / Arabe) |
| Backend / API | Spring Boot 4, Java 21, Maven |
| Base de données | SQL Server (Express en développement) |
| Déploiement | Un seul fichier `.jar` (Spring Boot sert les assets Angular compilés) |

L'architecture est **monolithique et autonome** : un seul artefact déployable contient l'intégralité du site, de l'API et du back-office.

---

## 4. Structure du site public

### Pages accessibles

| Route | Contenu |
|---|---|
| `/` (Accueil) | Hero vidéo/image, chiffres clés, thématiques, intervenants vedettes, façons de participer, partenaires, dernière actualité |
| `/a-propos` | Vision, mission, parcours du forum (étapes chronologiques) |
| `/programme` | Programme détaillé de l'édition en cours |
| `/participer` | Formulaire unique d'inscription (type : délégué, speaker, partenaire, sponsor, exposant) |
| `/partenaires` | Logos et fiches des partenaires, institutionnels, médias et sponsors |
| `/medias` | Liste des articles ; détail d'article (`/medias/:id`) |
| `/editions/:year` | Rétrospective d'une édition passée (speakers, photos) |
| `/contact` | Formulaire de contact |

### Composants clés

- **Hero dynamique** : vidéo en lecture automatique silencieuse avec image de repli, titre et sous-titre configurables, voile d'assombrissement réglable.
- **Countdown** : décompte en temps réel jusqu'à la date d'ouverture du forum.
- **Count-up** : animation des chiffres clés au défilement.
- **Galerie photo** : organisée par édition.
- **Grille speakers** : intervenants avec photo, biographie et organisation, filtrables par édition.
- **Logos partenaires** : classés par type (institutionnel, partenaire, sponsor, média) et par tier.

---

## 5. Gestion de la participation

Le formulaire `/participer` est **adaptatif** : les champs affichés varient selon le type de participation sélectionné.

| Type | Profil cible | Champs spécifiques |
|---|---|---|
| DELEGATE | Participant standard | Secteur d'activité |
| SPEAKER | Intervenant / conférencier | Sujet de l'intervention |
| PARTNER | Partenaire institutionnel ou associatif | Organisation, poste |
| SPONSOR | Sponsor financier | Package sponsor choisi |
| EXHIBITOR | Exposant | Organisation, pays |

L'administrateur peut **ouvrir ou fermer** chaque type de participation depuis le back-office, ce qui fait apparaître ou disparaître les options côté public en temps réel.

---

## 6. Back-office d'administration (`/admin`)

L'accès est protégé par authentification HTTP Basic (identifiants configurés via variables d'environnement).

### Modules de gestion

| Module | Fonctionnalités |
|---|---|
| Tableau de bord | Vue synthétique des inscriptions et statistiques |
| Paramètres du forum | Dates, lieu, textes hero, intro, vision/mission, réseaux sociaux, image/vidéo |
| Chiffres clés | CRUD des indicateurs chiffrés affichés en accueil |
| Thématiques | CRUD des axes thématiques du forum avec icône et image |
| Pourquoi participer | CRUD des arguments/bénéfices mis en avant |
| Façons de participer | Ouverture/fermeture et libellés des types d'inscription |
| Packages sponsor | CRUD des offres de sponsoring avec prix et avantages |
| Speakers | CRUD des intervenants par édition (photo, biographie, pays, mise en avant) |
| Partenaires | CRUD des partenaires par type et par édition |
| Actualités | CRUD des articles de presse avec publication/dépublication |
| Photos | CRUD de la galerie par édition |
| Inscriptions | Consultation, filtrage par type, mise à jour du statut, note interne, export CSV |
| Médias/uploads | Téléversement d'images et de fichiers PDF |

### Contenu multilingue

Tous les champs éditoriaux existent en **trois langues** (Français, Anglais, Arabe). L'affichage public sélectionne automatiquement la version correspondant à la langue choisie par le visiteur.

---

## 7. API publique

L'API REST expose des endpoints sans authentification pour alimenter le site :

| Endpoint | Description |
|---|---|
| `GET /api/public/site-content` | Paramètres, chiffres clés, thématiques, options de participation, packages sponsor |
| `GET /api/public/speakers?year=` | Intervenants d'une édition |
| `GET /api/public/partners?year=` | Partenaires d'une édition |
| `GET /api/public/articles` | Articles publiés |
| `GET /api/public/photos?year=` | Photos d'une édition |
| `POST /api/public/registrations` | Soumission d'une inscription ou d'un message de contact |

---

## 8. Internationalisation

La plateforme est **trilingue** (FR / EN / AR) avec :

- Les libellés d'interface (menus, boutons, messages) gérés via des fichiers JSON (`/public/i18n/`).
- Les contenus éditoriaux (titres, textes, biographies) saisis en trois langues dans le back-office.
- Un **pipe `LocPipe`** qui sélectionne automatiquement le champ linguistique correspondant à la langue active.
- Prise en charge de l'arabe avec affichage RTL.

---

## 9. Modèle de contenu — synthèse

```
Forum (édition annuelle)
├── Paramètres (dates, lieu, textes, hero, réseaux sociaux)
├── Chiffres clés
├── Thématiques
├── Bénéfices / Arguments de participation
├── Options de participation (ouvert/fermé)
├── Packages sponsor
├── Speakers (par édition)
├── Partenaires (par édition, par type)
├── Articles (actualités)
├── Photos (par édition)
└── Inscriptions / Messages de contact
```

---

## 10. Points forts de la plateforme

- **Autonomie totale** : tout le contenu est modifiable depuis le back-office sans toucher au code.
- **Edition-par-edition** : l'historique de chaque forum est conservé et accessible via `/editions/:year`.
- **Déploiement simplifié** : un seul `.jar` suffit à faire tourner l'ensemble du système.
- **Accessibilité** : respect de la préférence système `prefers-reduced-motion` (pas de vidéo automatique pour les utilisateurs sensibles aux animations).
- **Export des inscriptions** : CSV compatible Excel pour le suivi opérationnel hors plateforme.