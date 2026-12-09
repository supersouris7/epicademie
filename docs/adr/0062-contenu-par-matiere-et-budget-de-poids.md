# 0062 — Contenu par matière à la demande, fichiers précompressés, budget de poids

- Statut : Acceptée
- Date : 2026-12-06

## Contexte

Le contenu pédagogique (leçons et générateurs de questions de toutes les matières) tenait dans un seul morceau de
8,7 Mo (2,5 Mo gzip), téléchargé et analysé dès le premier menu qui touche au catalogue, puis préchargé en
arrière-plan : sur smartphone en 4G avec processeur ralenti, ouvrir le menu Entraînement ou le Mode Histoire
prenait 4 à 8 secondes. Le serveur n'envoyait aucun fichier compressé. L'ADR 0035 avait écarté le chargement par
matière parce que les menus lisent le catalogue de façon synchrone (progression par matière, titres, boss).

## Décision

- **Index du catalogue** (`packages/content/src/catalog-index.generated.ts`, généré par `pnpm catalog:index`) :
  identifiants, titres, niveaux, outils et boss de chaque chapitre et notion. Au démarrage, le catalogue est fait
  d'« ébauches » tirées de l'index : tous les menus, la progression et les titres fonctionnent sans changement.
  `catalog-index.test.ts` échoue si l'index n'est plus à jour.
- **Contenu par matière** : `catalog-lazy.ts` charge à la demande un morceau de code par matière (`loadContent`) et
  remplace sur place les ébauches (`installContent`, même ordre de `CHAPTERS`). Le serveur et les tests gardent
  `catalog.ts`, qui installe tout à l'import (comportement inchangé). Le web prend la version à la demande par un
  alias de `vite.config.ts` (désactivé sous vitest : les tests web gardent le catalogue complet).
- **Écrans** : ceux qui lisent une leçon ou génèrent une question appellent `useContent(matière)`
  (`apps/web/src/shared/lib/content.ts`) : leur silhouette reste affichée le temps du téléchargement. Matière
  connue par l'adresse (`:subject`) ou par le chapitre (`getChapter(id).subject`) ; `'all'` pour les modes
  mélangeant les matières (duel, Mode TV, épreuve d'évaluation). Les menus d'une matière préparent son contenu dès
  leur affichage (`usePreloadContent`), et le préchargement d'arrière-plan prend la dernière matière jouée (les
  maths au début) après les écrans voisins. Utiliser le contenu d'une notion non chargée lève une erreur explicite.
- **Fichiers précompressés** : le build écrit `.br` et `.gz` à côté de chaque fichier texte ; le serveur les envoie
  tels quels (`preCompressed` de `@fastify/static`), sans compression à la volée ni dépendance à un proxy.
- **Budget de poids** : `pnpm budget` (`apps/web/scripts/budget.mjs`, étape de la CI sur build de production) échoue
  si le JavaScript de démarrage du jeu ou de la console, le plus gros morceau ou le total dépassent leur plafond
  (tailles brotli).

## Conséquences

- Le premier affichage et les menus ne téléchargent plus que l'index (30 Ko brotli) ; une matière pèse de 21 Ko (espagnol) à 458 Ko (français ; maths 154 Ko, sciences 389 Ko)
  brotli, téléchargée une fois.
- Tout nouveau chapitre ou toute nouvelle notion exige de relancer `pnpm catalog:index` (le test de l'index le rappelle).
- Un nouvel écran qui lit une leçon ou génère une question doit appeler `useContent` ; l'oublier se voit
  immédiatement (erreur « Contenu de la matière … non chargé »).
- Reste possible : index des textes « À quoi ça sert » pour éviter le chargement de la matière sur la liste des notions.

## Options écartées

- Rendre le catalogue asynchrone partout : changerait le comportement de dizaines d'écrans.
- `sideEffects` ciblé sur `catalog.ts` : non honoré de façon fiable par esbuild (serveur) ; le serveur se retrouvait
  avec le catalogue vide. Les exports de `catalog.ts` sont donc des constantes de ce module.
