# ADR 0044 — Coffres de médaille et Or honnête

- Statut : Acceptée, coffres de médaille remplacés par 0050 (remplace en partie 0019 et 0042 : tirage de coffre à l'Entraînement, pièces tirées de l'XP,
  XP réduite au rejeu ; complète 0043 : définition d'une question aidée)
- Date : 2026-11-30
- Ticket de pilotage : 150

## Contexte

À l'Entraînement, le coffre était tiré au hasard, les pièces suivaient l'XP, le rejeu était réduit de moitié sans
que l'enfant le voie, et quatre questions rattrapées au 2e essai donnaient l'Or.

## Décision

Le serveur décide ; rien de déjà gagné n'est retiré.

- **Un coffre par médaille et par notion, une seule fois** (`ECONOMY.medalChest`) :

  | Médaille | Valeur | Pièces | Objets au hasard                                   |
  | -------- | ------ | ------ | -------------------------------------------------- |
  | Bronze   | ¼      | 8      | 0                                                  |
  | Argent   | ½      | 16     | 0                                                  |
  | Or       | ¾      | 4      | 1                                                  |
  | Diamant  | 1      | 32     | 0 ; 1 chance sur 4 d'un Acad-Héros manquant, sinon |
  |          |        |        | 8 pièces de plus                                   |

  La valeur compte un objet pour 20 pièces (le prix d'un Indice) ; le coffre de diamant vaut 32. Les
  médailles sautées sont données avec la nouvelle (du bronze à la plus belle) : 68 pièces et 1 objet
  par notion quelle que soit la route (60 pièces si le Diamant donne un héros). Les deux héros
  jouables étant acquis dès la création, le Diamant donne aujourd'hui toujours les 8 pièces. L'objet
  reste rare : l'Indice garde sa valeur.

- Table `medal_rewards` (profil, notion, médaille ; clé primaire) : deux fins de partie simultanées ne paient
  qu'une fois. La migration 0035 y inscrit les médailles déjà obtenues, sans coffre.
- **Tous les modes** : une médaille de notion atteinte à l'Entraînement, à l'Épreuve du chapitre ou en
  défi est récompensée à la fin de la partie, avec le même barème, une seule fois. La règle qui donne la
  médaille ne change pas (série complète sur la notion : 4 ou 5 questions, 10 à l'Épreuve). Les
  coffres de l'Épreuve et du record de défi s'ajoutent ; ils sont rangés par rareté, le plus beau en
  dernier. En défi, seules les notions déjà acquises sont concernées depuis l'ADR 0048.
- **Pièces** : plus de pièces tirées de l'XP à l'Entraînement (Épreuve comprise) ; les défis et l'évaluation sont
  inchangés. Boss rejoué sans meilleure médaille : aucune pièce.
- **XP** : Entraînement, 10 par question trouvée du premier coup (avec ou sans Indice), 5 rattrapée ou question
  similaire, +20 sans-faute ; ni vitesse ni série. La réduction au rejeu (`replayXpFactor`) est supprimée partout.
- **Or honnête** : une question rattrapée au 2e essai est aidée, comme avec un Indice. Or : au plus 1 question
  aidée ; Diamant : tout du premier coup, sans Indice.
- API v1 (ADR 0004) : `chests` ajouté au bilan (`chest` reste le plus beau) et `medal` optionnel sur un coffre.

## Équilibrage

`economy.test.ts` rejoue le même parcours (joueur à 75 % de réussite, 2 séries par jour, 150 jours, une
notion occupant en moyenne **6 séries**) avec les règles précédentes (0042) et les nouvelles, et exige des
gains médians par série à **±25 %**. Les règles précédentes réduisaient l'XP, donc les pièces, au rejeu hors
révision ; les deux cas extrêmes sont vérifiés.

| Réussite, séries par notion | Pièces (nouvelles / précédentes) | Objets |
| --------------------------- | -------------------------------- | ------ |
| 75 %, 6 (référence)         | 0,93 à 1,09                      | 0,82   |
| 75 %, 4                     | 1,06 à 1,18                      | 0,90   |
| 75 %, 8                     | 0,83 à 1,03                      | 0,81   |
| 35 %, 6                     | 0,93 à 1,03                      | 0,69   |
| 90 %, 6                     | 0,93 à 1,17                      | 0,91   |

Limites de cette mesure :

- elle dépend du parcours simulé ; un élève en difficulté reçoit environ 30 % d'objets en moins ;
- elle ne simule que l'Entraînement : les coffres d'Épreuve et de record, inchangés, n'y sont pas, et les
  médailles atteintes dans ces modes ne changent pas le total par notion ;
- les coffres de médaille ne contiennent pas de rubis : hors Épreuve, l'Entraînement n'en donne plus.

## Conséquences

- Les gains de médailles d'un profil sont bornés par le nombre de notions.
- Retour arrière : image précédente ; la table `medal_rewards` est ignorée (`DROP TABLE` pour la retirer).
