# 0059 — Défis : coefficient de variété

- Statut : Acceptée
- Date : 2026-12-05
- Complète : [0042](0042-economie-medailles.md) (barème), [0048](0048-defis-verrouilles.md) (déblocage)

## Contexte

Avec peu de notions débloquées, les questions d'un défi sont faciles et reviennent souvent : les premiers scores sont
élevés, puis le record devient impossible à battre quand le joueur progresse (plus de notions, donc des questions plus
variées et plus dures).

## Décision

- Les points de chaque bonne réponse sont multipliés par un **coefficient de variété** qui dépend du nombre de notions
  en jeu (le pool de la partie) : `min(1, 0,4 + 0,06 × notions)`. Environ ×0,5 avec 2 notions, ×0,7 avec 5, ×1 dès 10.
- Formule complète d'une bonne réponse : `arrondi((base + rapidité) × série × coefficient)`, au moins 1 point.
  Règle pure dans le moteur (`varietyOf`, `pointsFor`, `defiScore`, `packages/engine/src/defi.ts`) ; l'écran l'applique
  pour l'affichage en direct, le serveur recalcule le score à la fin de la partie.
- Pool côté serveur : notions de la matière médaillées par le joueur et non désactivées (`defiAccess`), plus toute
  notion réellement répondue. Les droits d'abonnement des chapitres ne sont pas relus (surestimation possible pour un
  abonnement résilié, sans enjeu : le score ne sert qu'au record personnel). Côté écran, le pool est celui du tirage.
- Écran d'avant-défi : une seule mention, « Plus de notions = plus de points ! », hors des pastilles de règles.

## Records existants

Conservés tels quels, sans recalcul ni effacement (le détail des parties passées n'est pas gardé). Un ancien record
obtenu avec peu de notions peut donc rester supérieur aux scores actuels de ce joueur ; il garde sa valeur historique
et se dépasse en jouant avec plus de notions. Aucune migration.

## Conséquences

- Élargir sa maîtrise rapporte davantage de points : le record suit la progression au lieu de la bloquer.
- Au-delà de 10 notions, le barème est inchangé.
- Le seuil `0,4 + 0,06 × n` est réglable en un seul endroit (`varietyOf`).
