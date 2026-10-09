# Green Mauritania — The Green Transition Platform

Site du Forum Green Mauritania : Angular (site public + `/admin`) servi par une seule application Spring Boot, base SQL Server.

```
backend/    Spring Boot 4 (Java 21, Maven) : API + sert le site compilé
frontend/   Angular 22 + Tailwind CSS + ngx-translate (FR / EN)
```

## Prérequis

- Java 21, Node.js 22+ et SQL Server (Express suffit).
- Une base `green_mauritania_db` et un compte qui en est propriétaire (`gm_app` en local).
- Un fichier `backend/.env.local` (non versionné) :

  ```properties
  DB_PASSWORD=...
  ADMIN_PASSWORD=...        # mot de passe de /admin (« admin » par défaut : à changer)
  # spring.mail.host=...    # optionnel : envoi des emails de confirmation
  ```

Les tables sont créées automatiquement au démarrage.

## Développement

```bash
# Terminal 1 : API sur http://localhost:8080
cd backend && ./mvnw spring-boot:run

# Terminal 2 : site avec rechargement automatique sur http://localhost:4200
cd frontend && npm start
```

## Construire la version à déployer

```bash
cd frontend && npx ng build          # compile le site dans backend/src/main/resources/static
cd ../backend && ./mvnw -DskipTests package
java -jar target/backend-0.0.1-SNAPSHOT.jar
```

Un seul fichier `.jar` contient tout le site.

## Gérer le contenu : `/admin`

Tout le contenu vient de la base et se modifie dans l'administration (`/admin`, compte défini par
`ADMIN_USER` / `ADMIN_PASSWORD`) : paramètres du forum (date, lieu, textes), chiffres clés, thématiques,
« Pourquoi participer », façons de participer (ouvrir / fermer un type), packages sponsor, speakers,
partenaires, actualités, photos, et le suivi des inscriptions et messages de contact.

Au premier démarrage sur une base vide, un contenu de départ est inséré (à relire : date et chiffres clés
sont provisoires). Seuls les libellés d'interface (menus, boutons) sont dans `frontend/public/i18n/*.json`.

Le logo provisoire est dans `frontend/src/app/layout/logo.ts`.

## API

| Public (sans compte) | Administration (`/api/admin/**`, HTTP Basic) |
|---|---|
| `GET /api/public/speakers?year=` | CRUD `speakers`, `partners`, `articles`, `photos` |
| `GET /api/public/partners?year=` | `GET /registrations?type=` · `PATCH /registrations/{id}` (statut, note) |
| `GET /api/public/articles` | `GET /registrations/stats` · `GET /registrations/export` (CSV Excel) |
| `GET /api/public/photos?year=` | `POST /uploads` (images, PDF) |
| `POST /api/public/registrations` | |
