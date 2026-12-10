# 0070 — Flamme en sprites : la série de feu et l'ouverture du jour

Statut : accepté. Complète [0054](0054-serie-de-feu.md) pour le rendu de la flamme (décision client du 01/12,
planche de 8 images fournie).

## Décision

- **Une seule ressource** : la planche 4 × 2 fournie par le client (fond transparent, original conservé dans
  `apps/web/assets-src/originals/effects/flame/flamme-sprites-4x2.png`) est découpée par `assets:flame` en une
  **bande de 8 images carrées** (`public/assets/effects/flame/strip.webp`, 3072 × 384, ~150 Ko, alpha) : ordre de
  lecture ligne 1 de gauche à droite, puis ligne 2 ; images recalées sur leur base pour ne pas trembler.
- **Icône de la barre** (`StreakBar.tsx`) : la flamme animée remplace la pastille de chaque jour atteint (sauf
  sous un coffre) et la couvre entièrement (2,1 rem pour une pastille de 1,875 rem, barre « plus épaisse »). Boucle des 8 images à
  **8 images/s** (`steps(8)` sur `transform: translateX` seul, composé par la carte graphique).
- **Ouverture du jour** (`OpeningFlame.tsx`) : la même flamme en grand (taille selon les jours, `flameScale`),
  animée par les 8 images, naît au centre puis rejoint sa pastille — posée en haut de l'écran à la taille de la
  pastille (mouvement en `transform` seul).
- **« Réduire les animations »** : première image figée (pas de classe d'animation), partout.
- Les flammes précédentes sont retirées : couches dessinées sur canvas de l'ouverture et feu continu de la
  barre (`FireTrail.tsx`, `OpeningFire.tsx`, et les exports canvas réservés à la série dans
  `shared/ui/game/fire/fire.ts`). Le feu des barres du HUD (`BarFire.tsx`) est inchangé. Originaux conservés.

## Conséquences

- La bande pèse ~150 Ko (budget < 200 Ko) ; testée (`flameAsset.test.ts`) : 8 images carrées, alpha, poids.
- Le défilement en `steps` ne passe que par `transform` : fluide sur un petit téléphone (contrôlé en e2e,
  processeur ralenti ×4).

## Options écartées

- Garder le feu canvas de la barre et n'animer que l'ouverture : deux systèmes de flamme à maintenir pour un
  rendu moins fidèle à la planche fournie.
- Animer la bande en JS (`requestAnimationFrame`) : inutile, le CSS `steps` fait le même travail sur le
  compositeur graphique.
