# 0054 — Série de feu : jours joués d’affilée, un coffre au 4e et au 7e jour

- Statut : Remplacée par [0070](0070-feu-de-la-semaine-metro.md)
- Date : 2026-12-01
- Remplace : [0051](0051-coffre-de-flamme.md), [0052](0052-etapes-du-feu.md)

## Contexte

Le feu de la semaine repartait chaque lundi, avec trois récompenses. Il est remplacé par la Série de
feu : les jours joués consécutifs, sans lien avec les jours de la semaine.

## Décision

- Série : jours « famille » joués d’affilée (réponse, partie terminée avec une réponse, ou duel),
  jusqu’à aujourd’hui, ou jusqu’à hier tant qu’aujourd’hui n’est pas joué ; 0 sinon. Rien n’est
  annoncé comme perdu. Les jours antérieurs à `STREAK_SINCE` ne comptent pas.
- Cycles de 7 jours : coffre de départ argent au 4e jour, or au 7e, avec un Indice en plus ; apparence,
  contenu et montée : [0057](0057-coffres-matiere.md) (`ECONOMY.streakChests`).
- Attribution par le serveur seul, à la demande `daily/streak/catch-up` de l’accueil : toutes les
  séries passées sont relues, un coffre gagné n’est jamais perdu. Table `streak_chests` (clé profil +
  premier jour du cycle + rang) ; profil verrouillé et insertion conditionnelle. Le contenu reste
  dans `unseen_chest` jusqu’à `daily/streak/seen`.
- Mise à jour : le coffre est gagné sans butin (`opened_at` nul) et s’ouvre d’un appui sur la barre
  (`daily/streak/open`, butin crédité une seule fois, 409 ensuite). Un coffre d’un cycle terminé non ouvert
  est ouvert d’office par `catch-up` (jamais perdu). Les coffres antérieurs à la migration 0048 sont ouverts.
- Rien n’est stocké de la série : elle se recalcule sur les faits de jeu.
- Ancien système : `fire_chests` et `fire_steps` ne sont plus écrites ; leurs lignes (et les gains
  déjà crédités) sont gardées, exportées et effacées avec le compte.
- API : `daily` rend `streak` à la place de `fire`, `fireChest`, `fireSteps` et `week` ; les points
  d’accès `daily/fire-chest*` sont retirés. Écart assumé à l’[ADR 0004](0004-api-versionnee.md) : le
  web, seul client, est livré dans la même image que le serveur ; un onglet resté ouvert pendant la
  mise à jour doit être rechargé.
- Affichage : barre à sept pastilles ; les coffres et la flamme prennent la place de leur pastille. Barre « plus épaisse » (bordure 20, gris 12, pastilles 30/22, repère 360) avec le feu continu découpé dans le gris parcouru, cendres seules au-dessus (ticket de pilotage #187).

## Conséquences

- La lecture de `daily` relit les jours joués depuis `STREAK_SINCE` (une requête par type de fait).
- L’Espace parent garde ses jours joués par semaine (`played-days`, inchangé).

## Options écartées

- Compteur de série en base : une donnée de plus à tenir juste, alors que les faits suffisent.
- Réutiliser `fire_chests` : sa clé (un coffre par lundi) ne décrit pas un cycle à deux coffres.
