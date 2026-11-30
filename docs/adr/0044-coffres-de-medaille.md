# ADR 0044 — Coffres de médaille et Or honnête

- Statut : Acceptée (remplace en partie 0019 et 0042 : tirage de coffre à l'Entraînement, pièces tirées de l'XP,
  XP réduite au rejeu ; complète 0043 : définition d'une question aidée)
- Date : 2026-11-30
- Ticket de pilotage : 150

## Contexte

À l'Entraînement, le coffre était tiré au hasard, les pièces suivaient l'XP, le rejeu était réduit de moitié sans
que l'enfant le voie, et quatre questions rattrapées au 2e essai donnaient l'Or.

## Décision

Le serveur décide ; rien de déjà gagné n'est retiré.

- **Un coffre par médaille et par notion, une seule fois** (`ECONOMY.medalChest`) :

  | Médaille | Part | Pièces | Objets au hasard                                                        |
  | -------- | ---- | ------ | ----------------------------------------------------------------------- |
  | Bronze   | ¼    | 25     | 0                                                                       |
  | Argent   | ½    | 30     | 1                                                                       |
  | Or       | ¾    | 35     | 2                                                                       |
  | Diamant  | 1    | 60     | 2, et 1 chance sur 4 d'un Acad-Héros manquant (sinon 20 pièces de plus) |

  Les médailles sautées sont données avec la nouvelle (du bronze à la plus belle) : 150 pièces et 5 objets par
  notion quelle que soit la route. Les deux héros jouables étant acquis dès la création, le Diamant donne
  aujourd'hui toujours les 20 pièces.

- Table `medal_rewards` (profil, notion, médaille ; clé primaire) : deux fins de partie simultanées ne paient
  qu'une fois. La migration 0035 y inscrit les médailles déjà obtenues, sans coffre.
- Coffres de médaille à l'**Entraînement seulement** (hors Épreuve), pour les séries complètes sur une notion. Une
  médaille atteinte en défi ou à l'Épreuve n'est payée que lorsqu'une série d'entraînement l'atteint.
- **Pièces** : plus de pièces tirées de l'XP à l'Entraînement (Épreuve comprise) ; les défis et l'évaluation sont
  inchangés. Boss rejoué sans meilleure médaille : aucune pièce.
- **XP** : Entraînement, 10 par question trouvée du premier coup (avec ou sans Indice), 5 rattrapée ou question
  similaire, +20 sans-faute ; ni vitesse ni série. La réduction au rejeu (`replayXpFactor`) est supprimée partout.
- **Or honnête** : une question rattrapée au 2e essai est aidée, comme avec un Indice. Or : au plus 1 question
  aidée ; Diamant : tout du premier coup, sans Indice.
- API v1 (ADR 0004) : `chests` ajouté au bilan (`chest` reste le plus beau) et `medal` optionnel sur un coffre.

## Équilibrage

`economy.test.ts` compare les gains par série à ceux de la simulation précédente (0019 : 27,9 pièces et 0,65 objet,
joueur à 75 % de réussite), avec l'hypothèse qu'une notion occupe en moyenne **6 séries** : environ 0,97 fois les
pièces et 1,23 fois les objets (cible ±25 %).

Limites de cette mesure :

- elle dépend de l'hypothèse : avec 4 séries par notion, environ ×1,4 en pièces et ×1,75 en objets ; avec 8,
  environ ×0,75 et ×0,95 ;
- par rapport aux règles de 0042 appliquées au même parcours (coffre aux seules médailles Or ou Diamant gagnées),
  les gains sont nettement supérieurs (environ ×2,6 en pièces et ×3,8 en objets à 6 séries) ;
- les coffres de médaille ne contiennent pas de rubis : hors Épreuve, l'Entraînement n'en donne plus.

## Conséquences

- Les gains d'Entraînement d'un profil sont bornés par le nombre de notions.
- Retour arrière : image précédente ; la table `medal_rewards` est ignorée (`DROP TABLE` pour la retirer).
