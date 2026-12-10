# Campus v4 « Mon campus qui grandit » : contenu et règles

Décision : [ADR 0066](../adr/0066-campus-v4.md). Code : `packages/content/src/campus/`.

## Modèle

```
Bâtiment   { id, thème, nom, couleur, étape commune, 2 voies, notions, source }            tree.ts
Voie       { id, nom, couleur, toit, ce qu'on apprend, badge, 2 étapes }                    tree.ts
Étape      { id, nom, description, pictogramme }  → une banque de questions                 tree.ts, bank/
Question   { énoncé, bonne réponse, 2 leurres, explication }                                bank/<bâtiment>.ts
```

- 5 bâtiments, 25 étapes (5 communes + 20 de voie), 10 variantes de collection (`<bâtiment>-<voie>`).
- Banque : **au moins 12 questions par étape**, 3 tirées au hasard à chaque chantier (graine gardée par le serveur). Réponses en
  QCM à 3 choix, affichées dans un ordre mélangé par la graine ; la bonne réponse est toujours écrite en premier dans la banque.
- Règles pures dans `rules.ts` (prix, ordre des étapes, choix de la voie, étoiles, remboursement) ; `sim.ts` les rejoue en
  mémoire pour les tests d'interface et de bout en bout.

## Tests de garde (`campus.test.ts`)

25 étapes sans doublon, au moins 12 questions chacune, énoncés uniques, 3 réponses différentes et non vides, explication non vide,
aucun texte provisoire, tirage stable pour une graine, ordre des réponses mélangé.

## Niveau et sources

Niveau visé : cycle 4 (jamais une classe affichée). **Toutes les sources sont à vérifier** (`source.checked = false`) sur les
textes officiels : BO n° 31 du 30/07/2020 (cycle 4), niveau A2 du CECRL pour les langues. Relecture Pédagogie requise avant publication.

## Ajouter ou modifier une étape

1. Étape dans `tree.ts` (identifiant `<bâtiment>-racine`, `-a2`, `-a3`, `-b2`, `-b3`) et au moins 12 questions dans `bank/`.
2. Un fait par question, vocabulaire simple, explication d'une phrase ; la bonne réponse en premier, deux leurres plausibles.
3. Le test de contenu vérifie le reste. Aucune nouvelle route ni table.
