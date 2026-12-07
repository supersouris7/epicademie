# ADR 0064 — Mode Combat : plein écran, bande dessinée, poses fixes animées en code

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
- **Poses fixes animées en code** (décision du 06/12/2026, qui remplace les bandes image par image jugées trop lourdes à
  produire) : chaque combattant n'a que des images fixes (attente, attaque, touché, bouclier, victoire, K.-O. et huit
  gestes de dialogue), toutes dans le même cadre (même échelle, pieds au bas, corps sur l'axe), tournées vers la droite ;
  l'adversaire est retourné à l'affichage. Le mouvement est fait par `PoseFigure` (motion) : respiration à l'attente,
  élan à l'attaque, recul et tremblement quand il est touché, halo du bouclier, saut de victoire, chute au K.-O. ; le
  clignement blanc et le recul à l'impact sont ajoutés par `BattleArena`. Pose fixe avec « réduire les animations ».
- **Import** (`pnpm --filter @epicademie/web assets:poses`, format décrit dans `docs/ASSETS-CHATGPT.md`, « Poses de
  combat ») : un dossier de PNG transparents par personnage dans `assets-src/poses/<id>/` ; le script détecte les
  formes (composantes d'opacité, débris ignorés), aligne pieds (bas du corps) et axe (centre de gravité), pose toutes
  les images dans un cadre commun sans rien couper, ramène la taille debout à 360 px et écrit les `.webp`, les tailles
  (`design/combat-poses.generated.ts`) et une planche de contrôle (`assets-src/controle/combat/`). Les poses d'Alex,
  Lina, Pixel et du Sorcier π ont été extraites une fois des planches fournies par le client (une image représentative
  par animation, ramenée à l'échelle de l'attente).
- **Personnages** : Alex, Lina, Pixel et le Sorcier π ont leurs poses ; les autres boss et les mobs gardent leurs images
  fixes, animées en code (respiration, recul, clignement blanc).
- **Pixel** (chat ninja, nom dans `HERO_NAMES`) : 3e héros, débloqué dès la création du profil. La valeur de héros est
  un texte en base (pas d'énumération) : seule la liste partagée `HEROES` change, avec la migration `0051`
  qui l'ajoute à la collection des profils existants (retour arrière écrit dans le fichier).
- **Ouverture** : dialogue en bulles de bande dessinée (`ComicBubble` : simples et nettes, au-dessus du personnage qui parle, sans queue ni nom ni tête ; elles jaillissent,
  texte qui s'écrit ; un toucher finit d'écrire puis passe à la suivante ; « Passer » en bas saute tout), gestes des
  personnages pendant qu'ils parlent. Fin du dialogue : le HUD (place réservée) glisse en place après l’invocation du premier mob (cercle runique, le mob se matérialise, le boss s’efface).
- **Impact** (`ImpactFx`, `BattleArena`) : éclair blanc, étincelles, arrêt sur image (100 ms, 170 ms au coup final),
  léger tremblement, recul et clignement blanc du touché ; coup final : « K.O. ! » et ralenti (échelle de temps des
  mouvements). Aucun mot de bruitage. Tout est fixe avec « réduire les animations ».

## Conséquences

- Le catalogue d'images ne décrit plus ni les arènes ni les images de Pixel : ses poses et têtes sont servies
  directement depuis `public/assets/combat/`.
- Les tests d'interface dépendent du déroulé des bulles (`data-tap-zone`, `data-typed`) ; les e2e utilisent
  `revealBubbles`.
