# Campus : modèle de contenu

Décision : [ADR 0063](../adr/0063-campus.md). Code : `packages/content/src/campus/`.

## Modèle

```
Branche  { id, nom, matières[], icône, emplacements[], projets[], modules[] }
Projet   { id, nom, problème (1 phrase), niveaux[] }
Niveau   { id, étape, titre du financement, prix, « débloque », changement visible,
           generate(rng | null) → Scénario, notebook(valeurs) → { décision, appui }, notions[], sources[] }
Scénario { cartes[], valeurs du carnet, emplacement du panneau }
Carte    { id, type, introduction, relevé (tableau), question, mots définis, choix[],
           bonne réponse, conséquence de chaque mauvais choix }
```

Types de carte : `tri` (vrai/faux, observé/supposé), `methode` (2 à 3 actions), `comparaison` (A / B / autant),
`calcul` (3 boutons), `recommandation`, `justification`.

- Les cartes d'une campagne sont au plus 6 ; une carte par écran.
- `correct` et `consequences` restent côté serveur : `campusCardView` fabrique la vue envoyée au client.
- `generate(null)` rend le scénario par défaut (1re partie) ; avec un générateur `Rng`, un nouveau tirage sous contraintes.
- Les textes sont des gabarits `{variable}` remplis par `fill` : une variable absente est une erreur (jamais de
  « undefined » à l'écran).
- Les phrases du carnet sont recalculées à l'affichage depuis les valeurs gardées en base (pas de texte libre).

## Ajouter un parcours

1. Écrire la branche, ses projets et niveaux (un fichier par projet, comme `mare.ts`) ; l'ajouter à `CAMPUS_BRANCHES`.
2. Pour chaque niveau : un générateur à contraintes, exposé avec ses paramètres pour pouvoir **énumérer toutes les
   combinaisons** dans un test (une seule bonne réponse par carte, conséquences cohérentes avec les valeurs, aucune
   variable non remplie, mots définis présents).
3. Prix dans `packages/shared/src/campus.ts` (`CAMPUS_PRICES`) ; la simulation d'économie (`economy.test.ts`) vérifie qu'ils
   restent atteignables.
4. Sources : institutionnelles uniquement (`isAllowedUrl`) ; `checked: true` seulement quand le texte officiel a été ouvert et lu.

## Parcours Écologie, « Station de la mare »

Trois niveaux (Observer, Comparer, Vérifier). Contraintes vérifiées par `campus.test.ts` :

- N1 : 128 relevés possibles × 2 ordres de choix ; leurres du calcul distincts et positifs.
- N2 : 10 combinaisons (débit bas, débit haut, durée longue) × 2 sites = 20 scénarios, × bruit de relevé ; le nombre
  brut désigne toujours le mauvais site, le débit à durée égale n'a qu'un gagnant.
- N3 : 10 000 tirages ; jours normaux 3-9, jour de pluie 1-2 (inférieur à tous les autres), au moins 2 jours gagnés,
  au plus 1 inversé, écart d'au moins 5 ; un relevé de 20 minutes dans la moitié des cas.

## Niveau et sources

- Niveau visé : cycle 4 (la classe précise n'est pas affichée).
- Les sources du catalogue gardent `checked: false` : les textes officiels n'ont pas pu être ouverts depuis l'atelier.
  Sources à confirmer sur le BO (maths : BO n° 10 du 05/03/2026 ; sciences, cycle 3 : BO n° 24 du 11/06/2026).
- Compétence travaillée : interpréter des résultats (comparer à durée égale, distinguer observé et supposé).
