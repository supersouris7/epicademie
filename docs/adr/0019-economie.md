# 0019 — Équilibrage de l'économie : paramètres réunis, simulation, Acad-Héros en coffres

- Statut : Acceptée
- Date : 2026-11-20
- Note : le « rubis » de cet ADR s'appelle désormais « diamant » (#192).

## Décision

- **Paramètres réunis** dans `packages/engine/src/economy.ts` (`ECONOMY`) : contenu des coffres par
  rareté, seuils de rareté, effet du sans-faute, chance de trouver un Acad-Héros, conversion des
  doublons. Les prix de la boutique (`ITEM_PRICES`, `RUBY_PRICE` = 2 000 pièces, inchangés) et le
  barème d'XP (`xp.ts`) restent dans leurs modules.
- **Acad-Héros** : uniquement dans les coffres (décision produit du 20/11/2026). Chaque joueur
  garde son héros actuel comme héros de départ (migration 0005, aucune perte) ; un nouveau profil
  a pour héros de départ celui de sa création. Un coffre rare (4 %) ou épique (25 %) peut contenir
  un héros manquant ; s'ils sont tous trouvés, le doublon devient 60 pièces. Un héros non trouvé
  ne peut pas être porté (refus côté serveur). Aucun avantage de jeu : liste plate, purement
  cosmétique, jamais à vendre.
- **Simulation** (`economy.test.ts`, bloquante en CI) : 300 joueurs fictifs × 150 jours de classe,
  plusieurs profils (régulier 75 % de réussite et 2 séries/jour ; en difficulté 35 % et 1 série ;
  intensif 90 % et 4 séries). Résultats médians :

  | Profil        | Pièces par série | Rubis par mois | Collection complète |
  | ------------- | ---------------- | -------------- | ------------------- |
  | Régulier      | ≈ 29             | ≈ 6            | ≈ 3 semaines        |
  | En difficulté | ≈ 25             | ≈ 3            | ≈ 7 semaines        |
  | Intensif      | ≈ 31             | ≈ 13           | ≈ 12 jours          |

  Contrôles : pas d'inflation (10 à 60 pièces par série), un objet vaut moins de 5 séries, un rubis
  acheté demande plus de 30 séries, pas de blocage pour un élève en difficulté, jouer plus rapporte
  plus mais pas plus par série (rapport < 2), aucun héros à vendre.

- **Duels** (30/11/2026, `ECONOMY.duel`) : chaque participant (au moins une réponse, sans abandon)
  reçoit la même XP fixe, gagnant ou non, et un coffre commun au premier duel du jour (table
  `duel_daily_rewards`). Au-delà de 5 duels récompensés par jour et par profil
  (`ECONOMY.duel.rewardedPerDay`), le duel reste jouable, sans XP. Le serveur seul calcule et
  crédite. Aucun classement.
- **Défis** (09/12/2026, ticket de pilotage 255) :
  - **XP plafonnée par partie** : `ECONOMY.defiXpCap` = 100 XP au plus (bonus de fin compris), et
    combo d'XP limité à ×1,5 (`DEFI_XP_COMBO_CAP`, `defiXpForAnswer` dans `xp.ts`) ; le combo de
    **points** du score reste à ×5. Le score et le record motivent le défi, pas l'XP.
  - **Un seul coffre complet par notion et par jour** : au-delà, la partie ne donne que les pièces
    du coffre (`defiChestOfDay`, `loot.ts`) ; le serveur lit les parties terminées du jour
    (`chest` renseigné) pour le décider, profil verrouillé. Le **premier coffre du jour** joué sur
    une notion **à revoir** monte d'un cran de rareté (`ECONOMY.defiDailyChest.reviewRise`).
    Message neutre à l'écran, sans culpabilisation ni compteur de pression.
  - **Les erreurs en défi ne dégradent pas une notion acquise** : réponses enregistrées (suivi
    parent) mais palier et échéance de révision inchangés (`protectAcquired`, `srs.ts`) ; une
    série réussie peut au contraire la renforcer.
  - Contrôle par la simulation (`economy.test.ts`) : rapport XP/min Défi ≤ 2 × Entraînement
    (Contre-la-montre et Survie, profils 50/75/90 % de réussite) ; 5 parties sur la même notion le
    même jour = 1 coffre complet au plus.

## Conséquences

- Toute modification d'un paramètre est vérifiée par la simulation avant fusion.
- Les skins et éléments cosmétiques (QG, P2) suivront le même principe : gagnés ou achetés en
  pièces, jamais d'avantage de jeu.
