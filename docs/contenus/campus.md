# Campus « Université » : contenu et règles

Décision : [ADR 0063](../adr/0063-campus.md). Code : `packages/content/src/campus/`.

## Modèle

```
Équipement { id, nom, icône, parent, 3 niveaux (ce que permet chacun), thème du carnet, questions }
Question   { texte, vrai/faux, explication, relevé (tableau, facultatif) }
Progression par profil { niveau (0 à 3), campagne terminée au niveau actuel, capteur de pH }
```

- Équipements : Jardin expérimental (racine, gratuit), Station de la mare, Observatoire (enfants du Jardin), Serre écologique
  (enfant de la Station). `EQUIPMENT` dans `rules.ts` ; prix dans `packages/shared/src/campus.ts` (`CAMPUS_PRICES`).
- Règles pures dans `rules.ts` (`isUnlocked`, `nextCost`, `campaignFee`, `equipmentView`, `campusState`) ; `sim.ts` les rejoue
  en mémoire pour les tests de l'interface et de bout en bout.
- Chaque campagne pose 3 à 5 questions vrai/faux ; après chaque réponse, la bonne réponse et son explication sont montrées ;
  le score va au carnet. Les questions d'un équipement tournent d'une campagne à l'autre (rotation).
- **Station de la mare** : `station.ts` tire les questions des scénarios du parcours `mare.ts` (générateurs à contraintes testés
  sur toutes les combinaisons) : niveau 1 observé ou supposé ; niveau 2 comparer à durée égale ; niveau 3 vérifier sur plusieurs
  jours (jour de pluie, relevé de 20 minutes, emplacement du panneau). La 1re campagne d'un niveau utilise le scénario par
  défaut, les suivantes un nouveau tirage.
- Capteur de pH (3 diamants, Station) : ajoute une question sur le pH.

## Ajouter un équipement ou une branche

1. Ajouter l'entrée à `EQUIPMENT` (parent, 3 niveaux, thème, questions) et son prix à `CAMPUS_PRICES` ; élargir
   `CAMPUS_EQUIPMENT_IDS`.
2. Des questions courtes, exactes, au ton de coach, chacune avec son explication ; un test vérifie qu'aucune n'est vide.
3. Sources : institutionnelles uniquement.

## Niveau et sources

- Niveau visé : cycle 4 (la classe précise n'est pas affichée).
- Sources à confirmer sur le BO (maths : BO n° 10 du 05/03/2026 ; sciences, cycle 3 : BO n° 24 du 11/06/2026) : les textes
  officiels n'ont pas pu être ouverts depuis l'atelier. Les questions de Jardin, Observatoire et Serre sont celles de la maquette
  (faits simples) et restent à relire par la Pédagogie.
- Compétence travaillée : interpréter des résultats (comparer à durée égale, distinguer observé et supposé).
