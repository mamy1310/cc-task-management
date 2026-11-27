# Problèmes constatés

Test réalisé dans le navigateur le 27 novembre 2026, sur `http://localhost:3000` (frontend) et `http://localhost:5000` (backend). Seuls les problèmes illustrés par une capture d’écran sont conservés ici. Les captures sont dans le dossier `~/Downloads`.

Au départ, MongoDB n’écoutait pas sur le port 27017 et le backend s’arrêtait (`ECONNREFUSED`). Le service a été démarré pour pouvoir exécuter les scénarios.

Ce document ne couvre que la section E27 du README.

---

## E27 – Détection des bugs et mesures correctives

### Formulaires vides

**Identifiants inconnus.** Username `utilisateur-inexistant`, mot de passe incorrect, puis Login. On reste sur `/login`, sans texte d’erreur. La console reçoit un 400.

Capture : `E27-1-login-mauvais-identifiants-sans-message.png`

**Titre composé d’espaces.** Sur `/tasks`, la valeur `   ` est acceptée comme titre. Après rechargement, une ligne apparaît sans texte, avec seulement le bouton Supprimer.

Capture : `E27-3-titre-espaces-ligne-vide.png`

### Mise à jour de l’interface

**Ajout invisible jusqu’au rechargement.** Après connexion, saisie de « Acheter du pain », puis Ajouter Tâche. Le champ se vide, ce qui montre que l’envoi a abouti, mais la liste reste vide. La tâche est bien en base. Elle n’apparaît qu’après rechargement de `/tasks`.

Capture : `E27-2-ajout-tache-non-affiche.png`

**Déconnexion sans quitter la page.** Depuis `/tasks`, Déconnexion change le menu (Connexion à la place de Déconnexion) mais l’URL reste `/tasks`. Le formulaire et les tâches déjà affichées restent à l’écran. Supprimer dans cet état ne retire pas la ligne et ne supprime pas la tâche en base. Aucun message d’erreur. Un rechargement de `/tasks` sans jeton renvoie bien vers `/login`.

Capture : `E27-4-deconnexion-reste-sur-tasks.png`

### Ce qui fonctionne

- La racine `/` redirige vers `/login`.
- Un compte peut être créé, puis une connexion valide mène à `/tasks` et affiche Déconnexion.
- Un rechargement de `/tasks` sans jeton renvoie vers `/login`.
- Une suppression faite pendant que la session est active met la liste à jour immédiatement.
