# 0056 — Contour d'avatar : le meilleur titre de classe

**Statut** : acceptée. Remplace l'ADR [0055](0055-titres-portes.md).

## Contexte

La ceinture et l'insigne à choisir (ADR 0055) sont retirés. Le titre de classe se voit autour de
l'avatar, sans choix à faire.

## Décision

- Le contour est celui du plus haut palier de classe gagné (`class_rewards`) ; contour de base sans
  titre. Rien de plus n'est enregistré.
- Le serveur ajoute le seul palier (`classTier`, optionnel) au profil, au joueur connecté et à l'ami
  actif (jamais à une amitié en attente). Un joueur connecté garde le contour lu à sa connexion.
- Points d'accès `title-choice` retirés (le client web, livré avec le serveur, en est le seul
  utilisateur) et table `title_choices` supprimée (migration 0045, retour arrière dans le fichier).
- `CharacterAvatar` prend un contour en option ; sans elle, rendu inchangé.
- La coupe d'un palier n'apparaît qu'au bout du chemin des chapitres, après le grand coffre : c'est le
  titre de la matière.
- Images dans `public/assets/rewards/frames/`, découpées par `pnpm --filter @epicademie/web
assets:frames` à partir de la planche de `assets-src/originals/rewards/frames/`.
