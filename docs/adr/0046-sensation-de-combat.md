# ADR 0046 — Sensation de combat : dégâts, critiques, combo

- Statut : Acceptée (remplace en partie 0043 : XP d'un combat de boss)
- Date : 2026-11-30
- Ticket de pilotage : 152

## Contexte

Les combats ne montraient ni la force d'un coup ni les enchaînements, et chaque bonne réponse valait la même chose.

## Décision

Le serveur décide ; l'écran n'affiche que le coup qu'il renvoie.

- **Mode Histoire** (`strikeFor`) : une bonne réponse inflige 10 ; 15 si elle est critique (aucun objet Indice sur la
  question ; Bouclier et Soin ne comptent pas) ; +5 à partir de la 3e bonne réponse d'affilée. Un Indice conserve la
  série, une erreur (même arrêtée par le bouclier) l'éteint.
- **XP = dégâts**, sans bonus de victoire (l'ancien +50 est supprimé) ni de vitesse. Le bonus de victoire gardé
  avec ce barème ferait monter une victoire sans faute de 120 à 180 XP (+50 %).
- **Défis** : points et XP inchangés (rapidité comprise) ; flamme dès 2 d'affilée. « CRITIQUE ! » est réservé aux
  bonnes réponses rapides (ADR 0048).
- **Duels** : critique si la réponse est juste et donnée dans la durée de référence de la question
  (`referenceSecondsOf`, mesurée par le serveur) ; purement visuel : cœurs et XP inchangés.
- Combo affiché à partir de 2 (`COMBO_SHOWN_FROM`). Critique : étoile et mot, pas la couleur seule — badge doré
  « ★ CRITIQUE ! » sur le coup en Mode Histoire et sur le dernier tir en Duels. Les animations
  suivent « réduire les animations » ; les sons suivent le réglage « Effets sonores » (critique ou combo visible :
  son « combo », comme en Défis).
- **Bilan de combat** (Mode Histoire) : « Dégâts · ★ Critiques · 🔥 Combo max ».

## Équilibrage (`combat.test.ts`)

Comparé à l'ancien barème (10 par bonne réponse, +50 à la victoire), sur 4 000 combats simulés :

- à 75 % de réussite et plus, avec ou sans Indice : XP moyenne à ±15 % ;
- toute victoire sans Indice : entre 105 et 130 XP (120 avant).

Limite : sous 70 % de réussite, où les défaites dominent, un combat rapporte plus qu'avant (environ +20 % à 65 %,
+40 % à 50 %), car chaque coup porté vaut davantage et le bonus perdu ne concernait que les victoires.

## Conséquences

- État de combat en version 5 (ADR 0009 : les combats en cours sont clos).
- API v1 (ADR 0004), ajouts seulement : `combo` (vue du combat), `strike` (réponse), `damage`, `criticals` et
  `maxCombo` (bilan) ; arène : `critical` (dernier tour) et `combo` (joueur).
- Aucune migration. Retour arrière : image précédente (les combats en cours sont clos).
