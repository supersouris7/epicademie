# 0072 — Feu de la semaine en « plan de métro », flamme animée en couches, missions en pastilles

- Statut : Acceptée
- Date : 2026-12-10
- Remplace : [0054](0054-serie-de-feu.md) (affichage et étapes ; la table `streak_chests` reste pour l'export)

## Contexte

La Série de feu ([ADR 0054](0054-serie-de-feu.md)) comptait les jours joués d'affilée, par cycles de 7,
avec un coffre au 4e et au 7e jour. Le client revient au feu de la semaine
([ADR 0051](0051-coffre-de-flamme.md), [0052](0052-etapes-du-feu.md)) : la semaine du lundi au dimanche,
présentée comme un plan de métro, avec trois étapes, une flamme animée en couches et des missions épurées
(décision du client, ticket de pilotage 166).

## Décision

- **Feu de la semaine** : jours « famille » joués dans la semaine en cours (lundi → dimanche, fuseau de la
  famille), joués ou non (pas besoin d'être consécutifs). Affichage : une ligne à sept stations (L M M J V S D),
  un jour joué allume sa station, la flamme est posée sur le dernier jour joué. Objectifs sous la ligne :
  **2 jours → 10 pièces**, **4 jours → coffre de flamme**, **7 jours → objet bonus**. Pas de texte
  d'explication.
- **Étapes attribuées par le serveur seul**, une fois chacune par semaine, à la demande
  `daily/fire/catch-up` de l'accueil : les étapes 2 et 7 sont créditées d'office (pièces au profil, objet au
  sac) ; l'étape 4 marque le coffre de flamme gagné, ouvert d'un appui (`daily/fire/chest`, butin crédité une
  seule fois, 409 ensuite). Rattrapage : toutes les semaines passées sont relues, rien n'est jamais perdu ;
  un coffre d'une semaine passée non ouvert s'ouvre d'office et reste à montrer jusqu'à `daily/fire/seen`.
  Tables existantes réutilisées : `fire_steps` (profil + lundi + jours ; `item` = objet bonus) et
  `fire_chests` (profil + lundi ; `unseen_chest`). **Aucune migration** : les tables étaient gardées pour
  l'export et l'effacement (elles sont de nouveau écrites) ; `streak_chests` n'est plus écrite, gardée
  telle quelle pour l'export et l'effacement. Rien avant `FIRE_SINCE` (2026-11-30) : aucune attribution
  rétroactive.
- **Sac plein** à l'étape 7 : l'objet bonus est tiré parmi ceux qui ont une place au sac ; aucune place, la
  ligne reste à attribuer et le sera à la première demande où une place est libre : rien n'est perdu.
- **Flamme animée en quatre couches** : la planche fournie par le client
  (`assets-src/originals/effects/flame/flamme-planche-couches.png` : grande flamme rouge, flamme jaune
  intérieure, volute, étincelles) est découpée par `assets:flame` en quatre images posées dans un même
  repère carré, plus l'image complète (`flamme-complete.png`). Superposées, animées en décalé avec Motion sur
  `transform` et `opacity` seulement (ondulation des deux flammes, volute qui se détache et monte, étincelles
  qui s'élèvent) : fluide sur un téléphone d'entrée de gamme, pas de chute d'images. Taille et vivacité
  suivent les jours joués de la semaine. Animations réduites : l'image complète, figée.
- **Animation d'ouverture** : une fois par jour à la première arrivée sur l'accueil (jour mémorisé localement,
  par profil et par appareil), écran plein au fond des menus où la flamme naît au centre, grandit avec ses
  étincelles puis rejoint sa place sur la ligne affichée en bas (~1,5 s) ; un toucher ou Échap passe, aucun
  message de pression. Absente avec les animations réduites (seuls les coffres rattrapés sont montrés).
- **Missions du jour épurées** : trois pastilles rondes (icône, anneau de progression, mot court), coche quand
  c'est fait, coffre du jour au bout de la rangée ; plus de phrases d'explication ; toucher une pastille mène
  au jeu qui la remplit.
- API : `daily` rend `fire` (semaine, sept jours joués, trois étapes) à la place de `streak` ; les points
  d'accès `daily/streak/*` sont retirés, remplacés par `daily/fire/catch-up`, `daily/fire/chest`,
  `daily/fire/seen`. Écart assumé à l'[ADR 0004](0004-api-versionnee.md) : le web, seul client, est livré
  dans la même image que le serveur.

## Conséquences

- La lecture de `daily` relit les jours joués depuis le lundi de la semaine en cours ; le rattrapage relit
  depuis `FIRE_SINCE` (une requête par type de fait).
- L'Espace parent garde ses jours joués par semaine (`played-days`, inchangé).
- Le HUD, MainNav, la barre du joueur et la barre d'outils du téléphone ne sont pas touchés ; seul l'intérieur
  de l'encadré du jour change sur l'accueil.

## Options écartées

- Compteur de jours en base : une donnée de plus à tenir juste, alors que les faits de jeu suffisent.
- Nouvelle table pour les étapes : `fire_steps`/`fire_chests` existaient déjà, exportées et effacées avec le
  compte ; les réécrire évite une migration.
- Réanimer la série de feu en parallèle : deux feux dans le même encadré, illisible.
