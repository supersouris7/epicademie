# 0051 — Coffre de flamme : un coffre par semaine au feu complet

- Statut : Remplacée par [0070](0070-feu-de-la-semaine-metro.md)
- Date : 2026-12-01

## Contexte

Le feu de la semaine ([ADR 0049](0049-rendez-vous-du-jour.md)) ne rapportait rien. Il donne
désormais un coffre, plus beau que le coffre du jour, sans message de perte.

## Décision

- Feu complet (4 jours joués sur 7) : un coffre par profil et par semaine du lundi au dimanche,
  dans le fuseau de la famille (`ECONOMY.fireChest` : épique, 40 pièces, 1 Indice garanti et
  2 objets au hasard). Il ne peut pas tirer moins que le coffre du jour (rareté supérieure, 2× ses
  pièces, 1 objet de plus) ; le plafond de stock du sac s'applique ensuite, comme à tout coffre.
- Table `fire_chests` (clé profil + lundi) : une ligne = coffre ouvert. La clé primaire, le profil
  verrouillé et l'insertion conditionnelle excluent la double attribution.
- Semaine en cours : ouvert à la demande de l'enfant (`daily/fire-chest`).
- Rattrapage : à l'affichage de l'accueil, `daily/fire-chest/catch-up` ouvre d'office les coffres des
  semaines passées au feu complet et les renvoie pour les montrer. Leur contenu reste dans
  `unseen_chest` jusqu'à ce que l'écran les signale vus (`daily/fire-chest/seen`) : une réponse
  perdue les fait revoir à l'ouverture suivante, sans rien redonner. Les semaines gagnées se
  recalculent sur les jours joués, depuis `FIRE_CHEST_SINCE` (aucune attribution rétroactive).

## Conséquences

- Rien n'est stocké tant qu'un coffre n'est pas ouvert ; aucune tâche planifiée.
- « Vu » veut dire affiché : un écran quitté avant l'ouverture du coffre ne le remontre pas (le
  contenu est déjà au profil).

## Options écartées

- Attribution à la fin de la partie du 4e jour : chaque module de jeu devrait la connaître.
- Rattrapage dans la lecture `daily` : une relecture de l'écran effacerait les coffres à montrer.
