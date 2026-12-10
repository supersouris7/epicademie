# 0050 — Coffres, coupes et titres de maîtrise ; fin de l'Épreuve du chapitre

- Statut : Acceptée (remplace 0029 ; remplace dans 0044 les coffres de médaille ; complète 0042 et 0043)
- Date : 2026-11-30
- Ticket de pilotage : 162

## Contexte

Un coffre par médaille de notion multipliait les ouvertures sans montrer de but, et l'Épreuve du chapitre
faisait doublon avec le combat de boss.

## Décision

Le serveur est le seul à attribuer. Règles pures dans le moteur (`mastery.ts`).

- **Une série ne rapporte que de l'XP** (les défis gardent leurs pièces et leur coffre de record). Les
  médailles gagnées restent inscrites dans `medal_rewards`, sans coffre : le rendez-vous du jour (ADR 0049) s'en
  sert. Les défis suivent 0048-defis-verrouilles pour les médailles.
- **Chapitre** : quand toutes ses notions ont au moins la médaille d'un palier (bronze, argent, or, diamant),
  son coffre est donné, une seule fois. Plusieurs paliers d'un coup : tous les coffres. La **coupe** est le plus
  haut palier gagné.
- **Matière d'une classe** : quand tous ses chapitres ont au moins la coupe d'un palier : grand coffre,
  trophée et titre (`subjectTitle`). Le parcours Adulte ne compte que pour les profils adultes.
- Un palier gagné le reste ; une notion ajoutée compte pour les paliers suivants. Une notion en maintenance
  ne compte pas.
- Table `mastery_rewards` (profil, sorte, cible, palier ; clé primaire) avec le coffre remis et la date à
  laquelle il a été montré. Attribution sous verrou du profil.
- **Quand** : à la fin d'une partie d'entraînement ou d'un défi, et en rattrapage à la lecture de la progression
  (`GET /profiles/:id/skills`, faite à chaque connexion). Les coffres pas encore montrés sont rendus une seule
  fois, par le bilan ou par `POST /profiles/:id/mastery-rewards/claim` (écrans de l'Entraînement et Mes progrès).
- **Épreuve du chapitre retirée** : `epreuve: true` est refusé (400), l'ancienne adresse renvoie au chapitre. Les
  champs d'API et la table `chapter_rewards` restent (ADR 0004) ; les trophées déjà gagnés
  s'affichent dans « Anciennes épreuves réussies ».

## Équilibrage

`ECONOMY.masteryChest` (coffres au tirage d'objets ; un Acad-Héros possible au Diamant) :

| Palier  | Chapitre : pièces, objets, rubis | Matière : pièces, objets, rubis |
| ------- | -------------------------------- | ------------------------------- |
| Bronze  | 40, 1, 0                         | 150, 2, 1                       |
| Argent  | 60, 1, 0                         | 200, 3, 2                       |
| Or      | 70, 1, 1                         | 300, 3, 3                       |
| Diamant | 90, 2, 1                         | 400, 4, 4                       |

`economy.test.ts` exige, pour un joueur à 75 % de réussite et un chapitre de 4 notions (moyenne du catalogue,
6 séries par notion), des gains médians par série à ±25 % des règles antérieures à 0044. Limites : les coffres
de matière ne sont pas simulés ; les gains arrivent plus tard (la notion la plus faible commande le chapitre) et
un élève qui change de chapitre sans le terminer gagne moins.

## Conséquences

- Au premier passage après la mise à jour, les paliers déjà mérités sont tous donnés d'un coup (pièces et objets,
  stock plafonné).
- Retour arrière : image précédente ; la table `mastery_rewards` est ignorée (`DROP TABLE` pour la retirer).

## Options écartées

- Attribuer depuis le client à la connexion : le serveur reste seul juge, sans dépendre d'un écran.
