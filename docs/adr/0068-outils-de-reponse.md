# 0068 — Outils de réponse : une politique explicite par notion

- Statut : Acceptée
- Date : 2026-12-08

## Contexte

La calculatrice et l'outil « Poser une opération » apparaissaient dès qu'une notion de maths n'était pas
marquée « calcul mental » et que l'énoncé contenait un nombre : une substitution ou une puissance
proposait l'opération posée, et les petites puissances une calculatrice.

## Décision

Chaque notion de maths et de physique-chimie (boss compris) porte une politique d'outils explicite dans
`packages/content/src/toolPolicy.ts`, déduite de son objectif :

- `poser` : l'objectif est la technique opératoire écrite (addition, multiplication, division posées). Seules
  notions concernées : `mcm1/mcm2-addition-posee`, `-multiplication-posee`, `-division`, `m6-add-decimaux`,
  `m6-division-euclidienne`, `m6-division-decimale`. Jamais de calculatrice avec.
- `aucune` : calculer est l'objectif (calcul mental, priorités, substitution, opérations) ou il n'y a rien à
  calculer (réponse à toucher).
- `calculatrice` : le calcul est accessoire (problèmes, mesures, proportionnalité).
- `calculatriceDepuis: N` : notion de principe (puissances) : petits nombres sans calculatrice aux niveaux
  bas, calculatrice à partir du niveau N.

Les autres matières n'ont aucun outil de calcul. Le brouillon et le tableau de conversion restent
indépendants. `toolPolicy.test.ts` échoue si une notion n'a pas de politique, si « poser » sort de sa liste
fermée, ou si la calculatrice apparaît pour une notion de calcul.

## Conséquences

Toute nouvelle notion de maths ou de sciences doit être ajoutée à une liste de `toolPolicy.ts`. La politique
est dérivée de l'objectif, pas d'une heuristique sur l'énoncé.
