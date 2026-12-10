# 0071 — Téléphone : barre d'outils en bas, énoncé au maximum, réponse saisie repliée au repos

- Statut : Acceptée
- Date : 2026-12-10
- Ticket de pilotage : 154

## Contexte

Sur téléphone tenu droit, la zone d'outils (`PlayDock`) était en bas mais la réponse à saisir (pavé
ou champ de texte) s'ouvrait d'emblée, sauf si l'énoncé débordait (repli mesuré une fois après
l'affichage, `useFoldToFit`). L'énoncé n'avait donc pas le maximum de place au repos, et l'élève
perdait la vue de sa saisie quand un outil était ouvert.

## Décision

Sur téléphone tenu droit uniquement (tablette et ordinateur inchangés), dans tous les modes avec
questions (entraînement, combat, duel, défis, évaluation) :

- Au repos, aucun outil n'est ouvert : le HUD est fixe en haut, l'énoncé et sa figure ont le maximum
  de place (`data-dock='rest'`, figure jusqu'à 34 dvh), et une barre fine (icônes de 44 px) est en
  bas avec les outils prévus (Calculatrice, Brouillon, Conversion si prévue, Équipement) plus
  « Réponse » pour une réponse à saisir (pavé numérique ou clavier de l'appareil).
- Une réponse à saisir est repliée au repos : seul un champ fin (bouton « Ta réponse », ≥ 44 px,
  valeur saisie visible) et la touche OK restent au-dessus de la barre. Toucher ce champ ou
  l'icône « Réponse » ouvre la saisie. La saisie reste montée quand elle est repliée : rien
  n'est perdu, et « OK » sans réponse (coup de pouce) reste possible au repos.
- Les réponses données en touchant (QCM, zone, point, ordre, paires, texte à trous) restent toujours
  affichées ; elles n'ont pas d'icône « Réponse » et n'ont pas de barre quand aucun outil ne les
  accompagne.
- Un seul outil ouvert à la fois : toucher l'icône d'un outil l'ouvre (il prend la place nécessaire,
  l'énoncé se réduit sans jamais être masqué), la retoucher le referme ; envoyer un résultat dans la
  réponse referme l'outil et ouvre la réponse avec la valeur (un toucher sur OK).
- La mesure automatique du repli (`useFoldToFit`) est supprimée : le repli au repos ne dépend plus
  de la hauteur de l'énoncé.

## Conséquences

- `QuestionTools.tsx` : état `tab` sans valeur par défaut ouverte sur téléphone, champ replié
  (`foldedField`) remontant la valeur saisie via `onTextChange` d'`AnswerInput` ; quand la réponse
  est repliée, `AnswerInput` ne rend plus que sa touche de validation (`collapsed`, `CollapsedSubmit`)
  à côté du champ, pour garder « OK » actif au repos. `answerClass` et
  `useDockTabs` simplifiés. `e2e/answer.ts` (`openAnswer`) ouvre la réponse par l'onglet « Répondre ».
- Cibles tactiles ≥ 44 px vérifiées en e2e smartphone (`telephone.spec.ts`), captures de recette dans
  `e2e/captures-154.spec.ts` (`CAPTURES_154`).
