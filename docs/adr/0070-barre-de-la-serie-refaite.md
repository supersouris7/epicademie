# 0070 — Barre de la série refaite : style XP à pastilles, flamme plate centrée

- Statut : Remplacée par [0054](0054-serie-de-feu.md)
- Date : 2026-12-10
- Remplace : le point « Affichage » de [0054](0054-serie-de-feu.md) (retour client du 01/12 : « la barre flamme est très moche ») ; elle-même remplacée le même jour par la barre épaisse à feu contenu (ticket de pilotage #187)

## Contexte

La barre de la série ([0054](0054-serie-de-feu.md)) affichait un feu continu en canvas par-dessus la
partie parcourue, avec de grands coffres posés sur les pastilles 4 et 7.

## Décision

- Barre de progression façon XP, sur toute la largeur de l'encadré : trait fin, sept pastilles
  (lundi → dimanche), grises vides, remplies en jaune (`--gold`) jusqu'au dernier jour joué ; le trait
  est parfaitement centré verticalement sur les pastilles (mi-hauteur de la rangée).
- Flamme plate (image fournie, `assets-src/originals/effects/flame/flamme-plate.png`, servie en
  `public/assets/effects/flame/plate.webp` par `assets:flame`), centrée sur la pastille du dernier
  jour joué ; petite oscillation / pulsation en `transform` seul, figée avec « réduire les animations ».
  Le feu continu en canvas est retiré de la barre (l'animation d'ouverture garde le sien).
- Récompenses centrées au-dessus de leurs pastilles (2e jour : pièces « 10 » ; 4e et 7e : coffre),
  icônes très petites ; tablette et PC ajoutent les lettres des jours sous les pastilles, la valeur
  de la récompense et une coche quand elle est gagnée ; téléphone tenu droit : aucune lettre ni texte.
- Les coffres de la barre restent non cliquables : on les ouvre depuis la tuile sous la barre.

## Conséquences

- `StreakBar.tsx` affiche la barre, la flamme plate (`streak-flame`) et les récompenses
  (`streak-prize`) ; `FireTrail.tsx` et le dessin de barre associé (`drawBarFire`, `TRAIL`,
  `trailHeight`) sont supprimés. Centrage (trait, flamme, icônes) vérifié en e2e (`journeys.spec.ts`).

## Options écartées

- Garder le feu continu en canvas sous la flamme plate : deux feux superposés, lisibilité nulle.
