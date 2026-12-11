# ADR 0072 — Règle d'aide unique (quota d'indices, coût visible, calcul serveur)

- Statut : Acceptée (remplace en partie [0043](0043-aide-par-objet.md) : l'aide n'est plus réservée à l'objet Indice à l'Entraînement)
- Date : 2026-12-09
- Ticket de pilotage : 252 (décisions client du 09/12, dont #142) ; audit `audits/2026-11-30-modes-de-jeu.md` (problèmes A, B, G)

## Contexte

Audit des modes de jeu (30/11/2026) : les aides pouvaient coûter un objet, mais à l'Entraînement rien ne
pénalisait l'aide et l'objet Indice n'avait plus de valeur face à d'éventuelles aides gratuites. Le client a
tranché le 09/12 : une seule règle d'aide, partout, avec un coût visible et un quota, et c'est le serveur qui
compte.

## Décision

Constantes et messages dans `packages/engine/src/help.ts` ; le serveur fait foi (`sessions.hints`,
`battles` state) et ne croit jamais le client.

- **Entraînement** : 3 indices gratuits par série (`HINTS_PER_SERIES`), 1 seul par question
  (`HINTS_PER_QUESTION`). Chaque indice coûte 50 % de l'XP de la question, arrondi
  (`trainingXp(..., hinted)`) ; pas de combo ni de bonus de vitesse (le combo est remis à zéro). Compteur
  visible « Indices : 3 restants » (`aria-live="polite"`). Le 4e indice et tout second indice sur une même
  question sont refusés (409, message positif « Tu as utilisé tes 3 indices, tu peux y arriver ! »).
  « Explique-moi » n'existe plus avant la réponse (la correction complète et le mémo restent après).
- **Question aidée** (médaille et coffre) : indice demandé avant de répondre. Décision #142 : l'indice
  automatique du 2e essai après une erreur n'est PAS compté comme aidé. Or : au plus 1 question aidée sur
  la série ; Diamant : zéro aide. Le coffre de la série exige au plus 1 aidée et aucune question trouvée au
  2e essai (`seriesChestEligible`) — appliqué au coffre de record de défi, seule récompense de coffre
  directement liée à une série depuis l'ADR 0050 (les coffres de palier passent par la médaille).
- **Bonus « Série autonome »** : +5 XP (`AUTONOMOUS_BONUS_XP`) si la série est terminée sans aucun indice.
- **Mode Histoire** : 3 indices gratuits par combat (`FREE_HINTS_PER_BATTLE`), 1 par question, −30 % d'XP
  chacun (`POST /battles/:id/hint`, `strikeFor(..., 'free')` → 7 dégâts) ; au-delà, 409 et il faut un objet
  Indice équipé, qui donne l'indice renforcé sans perte d'XP (`strikeFor(..., 'item')` → 10). Le 4e indice
  gratuit est refusé (409 + bouton grisé).
- **Défis, Arène d'évaluation, Épreuve du chapitre (mode retiré, ADR 0050)** : aucune aide ; `POST
/sessions/:id/hints` répond 409 hors de l'Entraînement, et il n'existe aucun chemin d'aide dans
  l'évaluation.
- **Tonalité** : toujours positive (jamais « triche », jamais de perte annoncée comme une punition).

## Conséquences

- `sessions.hints` compte désormais les indices de la série (clé question), pas des objets consommés ;
  l'inventaire n'est plus touché à l'Entraînement. `SessionCreated.hints` annonce le quota (3).
- L'état d'un combat versionné passe en v6 (`freeHints`, `hintFree`) : un combat en cours au déploiement est
  clos sans récompense ni pénalité (mécanisme existant, ADR 0009).
- `SessionSummary.autonomous` annonce le bonus « Série autonome » au bilan.

## Options écartées

- Indice payant en objet à l'Entraînement (0043) : le client a préféré un quota gratuit à coût d'XP, l'objet
  restant utile en Mode Histoire au-delà du quota.
- Compter l'indice du 2e essai comme aidé (#142, refusé) : pénaliserait l'erreur volontaire.
