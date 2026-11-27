# Journal des évolutions

Toutes les modifications notables de ce projet sont consignées ici.
Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), numérotation [SemVer](https://semver.org/lang/fr/).
Les identifiants E27-x / E28-x renvoient au document de rendu de la session 2.

## [1.2.0] - 2026-11-27

### Ajouté (E24 – conteneurisation et CI/CD)

- `Dockerfile` du backend (`node:22-alpine`, dépendances de production seulement, utilisateur non-root `node`) et du frontend (build multi-étapes, servi par `nginx:alpine` sur `${PORT}`, routes React renvoyées vers `index.html`). (`backend/Dockerfile`, `frontend/Dockerfile`, `frontend/nginx.conf.template`, `.dockerignore`)
- `docker-compose.yml` : MongoDB 7 (volume nommé), backend et frontend. `JWT_SECRET` lu depuis le `.env` de la racine (modèle : `.env.example`).
- Tests d'API avec `node:test` et `fetch`, sans nouvelle dépendance : santé, inscription puis connexion, titre vide refusé (400), IDOR (404). Lancement : `cd backend && npm test`. `server.js` exporte `app` et n'écoute que s'il est lancé directement. (`backend/test/api.test.js`, `server.js`)
- Pipeline GitHub Actions `CI/CD` sur `main` et `develop` : lint, `npm audit --audit-level=critical`, tests sur un service MongoDB, build du frontend ; sur push, images publiées sur `ghcr.io` (tag `preprod` ou `prod`, plus le SHA du commit), puis appel des deploy hooks Render. (`.github/workflows/ci-cd.yml`)

### Ajouté (E25 – journalisation)

- Logger winston : JSON horodaté ; console seule en production (`NODE_ENV=production`, fixé dans l'image Docker), console + `logs/error.log` + `logs/combined.log` en local. Tous les `console.log` / `console.error` du backend sont remplacés, `logs/` est exclu de Git. (`backend/logger.js`, `config/db.js`, `.gitignore`)
- Une ligne par requête : méthode, chemin, statut, durée en ms. Ni le corps ni les en-têtes. (`server.js`)
- Audit : inscription, connexion réussie ou échouée (nom d'utilisateur, IP), accès refusé (401), tentative sur une tâche introuvable ou appartenant à un autre utilisateur (404 sur `PUT` / `DELETE`). Aucun mot de passe ni jeton n'est journalisé. `trust proxy` activé pour obtenir l'IP réelle du client derrière le proxy de Render. (`server.js`, `routes/auth.js`, `routes/tasks.js`, `middleware/auth.js`)

### Ajouté (E26 – supervision)

- Route `GET /api/health`, sans authentification : 200 `{"status":"ok","db":"up"}` si MongoDB est connecté, 503 `{"status":"error","db":"down"}` sinon. (`server.js`)

### Modifié

- `frontend/package-lock.json` complété (paquet `yaml` manquant pour npm 10) : `npm ci` échouait avec Node 22.
- Version du backend : 1.2.0.

## [1.1.0] - 2026-11-27

### Corrigé (E27 – bugs)

- **E27-1** Connexion et inscription : un échec n'affichait rien à l'écran. Le message de l'API (« Nom d'utilisateur ou mot de passe incorrect », etc.) s'affiche maintenant sous le formulaire, et « Serveur injoignable » si l'API ne répond pas. (`Login.js`, `Register.js`, `api.js`)
- **E27-2** Une tâche ajoutée n'apparaissait qu'après rechargement de la page : `addTask` était vide. Elle est maintenant ajoutée en tête de liste dès la réponse de l'API. (`Tasks.js`)
- **E27-3** Formulaires vides : un titre vide renvoyait une erreur 500, un titre fait d'espaces créait une ligne vide. Les champs sont obligatoires côté navigateur, le titre est nettoyé et vérifié côté client et côté API (400 + message). (`TaskForm.js`, `routes/tasks.js`)
- **E27-4** La déconnexion laissait l'utilisateur sur `/tasks` avec ses tâches affichées. La route `/tasks` est maintenant protégée : sans session, redirection vers `/login`. (`App.js`)
- **E27-5** Impossible de modifier une tâche depuis l'interface alors que la route `PUT` existait. Ajout d'une case à cocher « terminée ». (`Tasks.js`, `App.css`)
- **E27-6** Jeton invalide ou expiré : l'API répondait `418 I'm a teapot` et la page restait vide (promesse rejetée non gérée). L'API répond `401`, et le frontend renvoie vers `/login`. (`middleware/auth.js`, `Tasks.js`)
- **E27-7** Mise en page : deux `<header>` imbriqués, `width: 100vw` qui créait une barre de défilement horizontale, en-tête qui recouvrait le contenu, pas de lien vers l'inscription, interface mélangeant anglais et français, année du pied de page figée. (`App.js`, `Header.js`, `App.css`, `Footer.js`, `index.html`)

### Sécurité (E28 – failles)

- **E28-1** XSS : testé avec `<script>alert('test')</script>` comme titre de tâche, non exploitable (React échappe l'affichage). Titre et description désormais limités en type et en longueur côté API. (`routes/tasks.js`)
- **E28-2** IDOR : n'importe quel utilisateur connecté pouvait modifier ou supprimer la tâche d'un autre en connaissant son identifiant. Les routes `PUT` et `DELETE` filtrent maintenant sur `{ _id, user: req.user.id }` et répondent 404 sinon. (`routes/tasks.js`)
- **E28-3** Secrets : `JWT_SECRET` de 12 caractères, `.env` non protégé. Le serveur refuse de démarrer avec un secret de moins de 32 caractères, `.env` est exclu de Git, `.env.example` documente les variables. (`server.js`, `.gitignore`, `.env.example`)
- **E28-4** Dépendances : backend 8 vulnérabilités (dont 2 critiques) → 0 ; frontend 67 (dont 3 critiques) → 33, toutes dans la chaîne de build `react-scripts`. (`package.json`, `package-lock.json`)
- **E28-5** CORS ouvert à toutes les origines (`*`). Seules les origines listées dans `CORS_ORIGIN` sont acceptées. En-tête `X-Powered-By` supprimé. (`server.js`)
- **E28-6** Validation des entrées : mots de passe d'un caractère et noms faits d'espaces acceptés, objets MongoDB (`{"$ne": null}`) acceptés comme identifiants (injection NoSQL → erreur 500). Contrôle du type et du format de chaque champ, liste blanche des champs modifiables, corps JSON limité à 10 ko. (`routes/auth.js`, `routes/tasks.js`, `server.js`)

### Modifié

- URL de l'API configurable par environnement via `REACT_APP_API_URL`. (`api.js`)
- Le jeton est ajouté à chaque requête par un intercepteur axios au lieu d'être répété dans chaque composant. (`api.js`)
- Après inscription, l'utilisateur est connecté directement. (`Register.js`, `App.js`)
- Mises à jour : `express` 4.22.3, `mongoose` 7.8.14, `jsonwebtoken` 9.0.3, `cors` 2.8.6, `axios` 1.21.1, `react-router-dom` 7.18.7.

### Ajouté (E29 – documentation)

- Commentaires JSDoc sur les routes de l'API, le middleware d'authentification et les composants React.
- Génération de la documentation HTML : `cd backend && npm run docs` (sortie dans `backend/docs/`).
- **E27-8** ESLint (backend : ESLint 9 et `@eslint/js` ; frontend : configuration `react-app`) et Prettier (`.prettierrc` commun). Scripts `npm run lint` et `npm run format` dans les deux projets. Les 2 erreurs signalées dans le backend (variables inutilisées) sont corrigées et tout le code est reformaté.
- Ce fichier `CHANGELOG.md`.

### Risques connus, non corrigés

- Le jeton est stocké dans `localStorage`, lisible par un script en cas de faille XSS. Passage à un cookie `HttpOnly; Secure; SameSite=Strict` recommandé (nécessite `cookie-parser`, CORS avec `credentials` et une protection CSRF).
- `react-scripts` (Create React App) n'est plus maintenu : 33 vulnérabilités restantes dans les outils de build. Migration vers Vite recommandée.

## [1.0.0] - 2025-10-24

- Version fournie pour l'évaluation (commit `3f89e75`).
