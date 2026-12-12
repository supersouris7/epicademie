# 0052 — Feu de la semaine : ligne à sept stations, étapes et flamme animée

- Statut : Remplacée par [0070](0070-feu-de-la-semaine-metro.md)
- Date : 2026-12-01

## Contexte

Le feu de la semaine ([ADR 0049](0049-rendez-vous-du-jour.md)) n'avait qu'une récompense, le coffre
de flamme ([ADR 0051](0051-coffre-de-flamme.md)). L'encadré du jour devient une ligne de sept
stations avec deux étapes de plus, sans texte d'explication.

## Décision

- Étapes : 2 jours joués → 10 pièces ; 4 → coffre de flamme (inchangé) ; 7 → un objet bonus
  (`ECONOMY.fireSteps`). Une fois chacune par semaine du lundi au dimanche (fuseau de la famille).
- Table `fire_steps` (clé profil + lundi + jours) : une ligne = étape attribuée.
- Les étapes des 2 et 7 jours sont attribuées d'office, dès qu'elles sont atteintes, par la demande
  `daily/fire-chest/catch-up` de l'accueil (profil verrouillé, insertion conditionnelle) ; la même
  demande rattrape les semaines passées. La réponse ajoute `steps` (attribuées à cette demande) et la
  lecture `daily` ajoute `fireSteps` (état de la semaine) : ajouts compatibles ([ADR 0004](0004-api-versionnee.md)).
- Objet bonus tiré parmi ceux qui ont une place au sac ; sac plein, l'étape reste à attribuer et
  l'est à la première demande où une place est libre : rien n'est perdu.
- Aucune attribution avant `FIRE_CHEST_SINCE`.
- Flamme : quatre couches fournies, découpées par `assets:flame`, animées avec Motion sur `transform`
  et `opacity` seulement ; image complète figée si les animations sont réduites.
- Animation d'ouverture : première arrivée du jour sur l'accueil, par profil et par appareil
  (jour mémorisé localement), 1,5 s, passable d'un toucher ou d'Échap ; absente si les animations sont
  réduites.

## Conséquences

- Aucune tâche planifiée ; un joueur qui ne revient pas reçoit ses étapes à sa prochaine visite.
- Les pièces et l'objet des étapes ne passent pas par l'écran d'ouverture d'un coffre : la station
  récompense est cochée et le solde mis à jour.

## Options écartées

- Attribution pendant la lecture `daily` : une lecture n'attribue rien d'autre que le tirage du jour.
- Mémoriser l'animation d'ouverture en base : une donnée de plus sur l'enfant pour un effet visuel.
