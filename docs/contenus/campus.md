# Campus « L'université qui grandit » : contenu et règles

Décision : [ADR 0065](../adr/0065-campus-v3.md) (principes : [ADR 0063](../adr/0063-campus.md)). Code : `packages/content/src/campus/`.

## Modèle

```
Quartier   { id, nom, couleur, référent, problème, 3 bâtiments, monument }       catalog.ts
Bâtiment   { id, quartier, rang 1-3, icône, 3 niveaux, notions }                 catalog.ts
Carte      { type, texte, tableau ou visuel, choix, bonne réponse, conséquences } model.ts
Campagne   { cartes (4 à 6), phrase du carnet }                                  un générateur par bâtiment et niveau
Projet / Événement / Défi : campagnes mixtes (cartes tirées de plusieurs générateurs)  campaigns.ts
```

- Générateurs : `eco.ts`, `tech.ts`, `info.ts`, `maths.ts` ; outils de cartes dans `cards.ts` (`choose`, `num`, `sort`, `order`).
  Chaque générateur reçoit un générateur aléatoire (`null` : scénario par défaut) et réessaie si des leurres se confondent.
- Règles pures dans `rules.ts` (financement, ouverture, étoiles, événements, titres, objectif de Questy) ; `sim.ts` les rejoue
  en mémoire pour les tests d'interface et de bout en bout.
- Station de la mare : parcours `mare.ts` (observer, comparer à durée égale, vérifier sur plusieurs jours), inchangé.

## Tests de garde

Pour 2 000 graines par bâtiment et par niveau : 4 à 6 cartes, une seule bonne réponse, une conséquence par mauvais choix, aucun
gabarit non rempli ; des recalculs indépendants (moyenne, médiane, plus court trajet, aire, trajectoire du robot…) vérifient
que les valeurs affichées et les conséquences sont cohérentes.

## Niveau et sources

Niveau visé : cycle 4 (jamais une classe affichée). **Toutes les sources sont à vérifier** sur les textes officiels (BO n° 31 du
30/07/2020 ; mathématiques BO n° 10 du 05/03/2026 ; agrandissement et pourcentages : niveau à confirmer). Relecture Pédagogie requise.

## Ajouter un bâtiment ou un quartier

1. Entrée dans `EQUIPMENT` (ou `QUARTERS`), identifiant dans `packages/shared/src/campus.ts`, générateur par niveau avec ses
   notions ; ajouter son test de valeurs si le calcul est nouveau.
2. Prix : rang du bâtiment dans le quartier (`nextCost`). Aucune nouvelle route ni table.
