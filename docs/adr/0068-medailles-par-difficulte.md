# 0068 — Médailles par difficulté (et aide)

Statut : accepté. Complète 0037, 0042, 0044, 0050 et 0058 : la médaille d'une notion ne dépend plus seulement de la
note de la meilleure série, mais du **niveau de difficulté** auquel une série est réussie et de l'aide demandée.

## Règle

Une série est **réussie** quand au moins 80 % de ses questions sont trouvées (même seuil que la répétition espacée,
`SUCCESS_RATE`). Son niveau est celui de la dernière question de la série.

| Notion à 5 niveaux        | Médaille                          |
| ------------------------- | --------------------------------- |
| niveau 2                  | Bronze                            |
| niveau 3                  | Argent                            |
| niveau 4                  | Or                                |
| niveau 5 sans aucune aide | Diamant (niveau 5 avec aide : Or) |

Notions à 3 niveaux (proportionnel : les trois niveaux couvrent Bronze, Argent, Or/Diamant) : niveau 1 Bronze,
niveau 2 Argent, niveau 3 avec aide Or, niveau 3 sans aide Diamant. Au-delà de `MAX_AIDED_QUESTIONS` questions
aidées, la série ne dépasse pas l'Argent (règle d'aide de 0037 conservée). Le Diamant exige toujours le niveau maximal
de la notion et aucune aide.

## Décisions

- **Calcul serveur uniquement.** Le niveau déclaré par l'appareil n'est jamais cru : à la fin de la partie, le serveur
  rejoue les réponses avec les règles d'adaptation du moteur (`startTraining` / `recordAnswer`, niveau de départ tiré de
  l'état de la notion) et borne chaque niveau déclaré à ce que la progression permettait.
- **Rien n'est perdu.** `skill_states.best_series` reste la médaille acquise (même échelle 3 à 6) et prend le maximum
  de l'ancienne valeur et de la nouvelle règle (`applySession`). La migration 0055 n'ajoute que `best_level` (plus haut
  niveau réussi, 0 = inconnu) : aucune médaille n'est recalculée ni abaissée, les récompenses déjà ouvertes ne sont pas
  redonnées (les médailles gagnées sont inscrites une fois, `medal_rewards`). Retour arrière : supprimer la colonne.
- **Une seule fonction.** Titres, coffres de médaille, défis débloqués, Progrès, duel et Campus lisent tous `best` via
  `medal()` / `medalsUpTo()` : aucun n'est modifié. L'ancienne note (`seriesScore`) ne sert plus qu'aux simulations
  d'économie.
- **Niveau de départ.** Pour ne pas faire attendre des jours le niveau supérieur, une notion reprend au plus haut niveau
  déjà réussi (`startLevel`), sauf si elle est à retravailler (erreurs récentes : niveau 1).
- **Lisibilité.** Fiche de notion : « Prochaine médaille : Or. Réussis une série au niveau 4. » avec la jauge de
  difficulté ; légende des médailles (Progrès) réécrite ; annonce « Niveau N débloqué ! » (1,5 s, non bloquante, sans
  animation si « réduire les animations », jamais en descente). Pas d'annonce de médaille visée à l'écran de fin de série
  (choix produit antérieur).

## Conséquences

Une notion neuve ne donne plus le Diamant dès la première série (niveau 1) : les hauts niveaux se gagnent sur plusieurs
séries. Les joueurs existants gardent leurs médailles ; leur niveau réussi s'enregistre dès leur prochaine série réussie.
