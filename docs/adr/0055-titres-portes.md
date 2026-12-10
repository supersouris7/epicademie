# 0055 — Titres portés : ceinture et insigne

**Statut** : remplacée par l’ADR [0056](0056-contour-d-avatar.md).

## Contexte

Les titres de classe et de matière (ADR [0050](0050-coffres-de-chapitre.md) et
[0053](0053-recompenses-de-classe.md)) étaient tous affichés. L'enfant choisit désormais ceux qu'il porte :
une ceinture (titre de classe) et, dans son emplacement rond, un insigne (titre de matière).

## Décision

- Table `title_choices`, une ligne par profil : cible et palier de la ceinture, cible et palier de
  l'insigne (nuls : ceinture de base, emplacement vide). Sans ligne : les deux nuls.
- `GET` et `PUT /profiles/:id/title-choice` (famille). Le serveur n'enregistre que des titres présents
  dans les paliers gagnés du profil, de la bonne sorte ; sinon 409. Un palier gagné le restant, le
  choix n'est pas revérifié à la lecture.
- Exportée avec la famille, effacée avec le profil (cascade). Retour arrière : le code précédent
  ignore la table.
- Images dans `public/assets/rewards/titles/`, découpées par `pnpm --filter @epicademie/web
assets:titles` à partir des planches de `assets-src/originals/rewards/titles/`.
