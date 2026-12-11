# 0071 — Feu de la semaine : la barre compte les jours joués cette semaine

- Statut : Acceptée
- Date : 2026-12-10
- Complète le point « Affichage » de [0070](0070-barre-de-la-serie-refaite.md) (décision client du 01/12, ticket #173)

## Contexte

[0070] remplissait les sept pastilles selon la position de la série d'affilée dans son cycle, avec les
lettres des jours (L M M J V S D) dessous sur tablette et PC : les pastilles semblaient indexées sur les
jours de la semaine, alors qu'une semaine avec lundi + jeudi joués (série interrompue) n'allumait qu'une
pastille.

## Décision

- La barre est remplie selon le **nombre de jours joués dans la semaine en cours** (0 à 7), et non plus
  selon le rang dans le cycle de la série : pastilles 1 à N jaunes, flamme plate centrée sur la pastille N.
- Les **lettres des jours sont retirées** (tablette et PC compris) : les pastilles ne correspondent plus
  aux jours de la semaine. Sous la barre, en petit sur tablette et PC : « N jours cette semaine »
  (aucun texte sur téléphone tenu droit, comme avant).
- Les récompenses restent alignées sur les pastilles 2, 4 et 7 : pièces du 2e jour gagnées dès 2 jours
  joués cette semaine ; coffres du 4e et 7e jour selon ce que le serveur a attribué (règles inchangées).
- Le nombre de jours joués cette semaine est lu côté client dans le calendrier des activités
  (`playedMonth`, un à deux mois puisque la semaine peut chevaucher deux mois ; `useWeekPlayed` dans
  `features/daily/api.ts`, `weekOf` du moteur). Aucun changement serveur ni de règles : la série
  d'affilée (`streak.days`) continue d'attribuer les coffres et d'annoncer l'ouverture du jour.

## Conséquences

- `StreakBar.tsx` reçoit `weekDays` (jours joués cette semaine) au lieu de la série ; `StreakRow.tsx` le
  calcule via `useWeekPlayed(profileId, day)`. Tests unitaires (`DailyCard.test.tsx`) et e2e
  (`journeys.spec.ts`) adaptés : captures smartphone / tablette / PC avec lundi + jeudi joués →
  2 pastilles, flamme sur la 2e, pièces gagnées.

## Options écartées

- Ajouter les jours joués de la semaine à la réponse `daily` : rejeté, le serveur et les règles sont hors
  périmètre du ticket ; le calendrier des activités suffit.
