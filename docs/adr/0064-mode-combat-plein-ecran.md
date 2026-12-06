# ADR 0064 — Mode Combat : plein écran, bande dessinée, sprites alignés

- Statut : Acceptée
- Date : 2026-12-06
- Ticket de pilotage : 240

## Contexte

Le combat du Mode Histoire se jouait dans des arènes illustrées (5 décors × 4 cadrages) avec des poses fixes pour les
héros. Les animations d'impact étaient légères et les dialogues d'ouverture, des bulles de texte posées sous la scène.

## Décision

- **Un seul fond**, plein écran : un quadrillage dessiné en code (`BattleBackdrop`). Point d'entrée d'un futur décor
  image : `design/battleBackground.ts` (`BATTLE_BACKGROUND_IMAGE`). Il ne sert que pendant les animations (dialogues, tirs, ripostes, K.O.) : pendant les questions, le fond du jeu (`GameBackdrop`). Aucune ligne de sol, seulement une ombre douce sous les pieds. Les arènes, leur tirage (`randomArena`), leurs
  cadrages (`assets:arenas`) et leurs entrées du catalogue sont supprimés.
- **Sprites de combat en bandes alignées** (`pnpm --filter @epicademie/web assets:combat`, planches dans
  `assets-src/originals/{characters,bosses}/<id>/combat/`) : détection des formes par composantes d'opacité (les débris
  sont ignorés), attribution à la case de la grille par le centre, puis cadre commun à toute l'animation : pieds sur la
  même ligne (bas du corps), corps sur le même axe (centre de gravité), rien de coupé, une seule échelle par
  personnage (taille debout de l'attente). Une planche de contrôle par animation est écrite dans
  `assets-src/controle/combat/` (ligne verte = pieds, trait rose = axe). Les dimensions des bandes sont dans
  `design/combat-sprites.generated.ts`.
- **Personnages** : Alex, Lina et Pixel (héros) et le Sorcier π (boss) ont leurs bandes ; les autres boss et les mobs
  gardent leurs images fixes, animées en code (respiration, recul, clignement blanc). Les bandes sont tournées vers la
  droite : le boss est retourné à l'affichage (jamais d'image miroir stockée). « Touché » d'Alex et du Sorcier π = les
  3 premières images de leur planche K.-O.
- **Pixel** (chat ninja, nom dans `HERO_NAMES`) : 3e héros, débloqué dès la création du profil. La valeur de héros est
  un texte en base (pas d'énumération) : seule la liste partagée `HEROES` change, avec la migration `0051`
  qui l'ajoute à la collection des profils existants (retour arrière écrit dans le fichier).
- **Ouverture** : dialogue en bulles de bande dessinée (`ComicBubble` : elles jaillissent, queue vers le locuteur,
  texte qui s'écrit ; un toucher finit d'écrire puis passe à la suivante ; « Passer » en bas saute tout), gestes des
  personnages pendant qu'ils parlent. Fin du dialogue : le HUD (place réservée) glisse en place, puis « En garde ! ».
- **Impact** (`ImpactFx`, `BattleArena`) : éclair blanc, étincelles, arrêt sur image (100 ms, 170 ms au coup final),
  léger tremblement, recul et clignement blanc du touché ; coup final : « K.O. ! » et ralenti (échelle de temps des
  bandes). Aucun mot de bruitage. Tout est fixe avec « réduire les animations ».

## Conséquences

- Le catalogue d'images ne décrit plus ni les arènes ni les images de Pixel : ses bandes et têtes sont servies
  directement depuis `public/assets/combat/`.
- Les tests d'interface dépendent du déroulé des bulles (`data-tap-zone`, `data-typed`) ; les e2e utilisent
  `revealBubbles`.
