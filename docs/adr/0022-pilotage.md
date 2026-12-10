# 0022 — Pilotage : statistiques agrégées, anomalies de récompenses, erreurs récentes

- Statut : Acceptée
- Date : 2026-11-20

## Décision

- **Console d'administration** (rôle administrateur, vérifié par le contrat) : trois nouvelles
  rubriques s'ajoutent aux signalements et aux notions.
  - **Statistiques** : uniquement des agrégats (familles, profils, joueurs actifs sur 7 jours,
    séries, réponses, réussite sans aide, réponses par matière, boss vaincus, familles
    abonnées, paiements par issue, signalements ouverts). Aucune donnée personnelle (ni nom, ni
    e-mail, ni date de naissance).
  - **Courbes** (`GET /admin/trends`, mêmes contrôles d'accès) : comptes créés par jour et
    abonnements actifs par jour sur 30 jours, abonnements actifs par formule, revenus du mode
    test. Comptes agrégés seulement. Affichées en SVG inline avec leurs valeurs en tableau ;
    la console `/admin` reprend le thème de la page de pilotage (classe `admin-dark`,
    dans `admin.css`).
  - **Anomalies de récompenses**, avec des seuils larges (`ANOMALY_THRESHOLDS`) : on signale
    l'impossible, pas l'excellent. Quatre règles :
    - gain de plus de 300 pièces en une partie (maximum théorique ≈ 110) ;
    - plus de 40 séries en un jour ;
    - au moins 60 % des réponses en moins de 1,5 s (sur au moins 20 réponses en 7 jours) ;
    - solde hors norme (plus de 50 000 pièces ou plus de 200 rubis).

    Les profils apparaissent par identifiant seulement. Une anomalie se vérifie, elle ne
    sanctionne pas automatiquement.

  - **Erreurs récentes** : journal en mémoire (`withErrorJournal`) placé devant le suivi
    d'erreurs, regroupé par source et message, avec leur nombre (50 groupes au plus). Les
    paramètres des requêtes SQL échouées sont retirés du message (ils pourraient contenir des
    données). Les journaux structurés restent la source complète et durable.
- **Métriques Prometheus ajoutées** :
  - `epicademie_errors_total{source}` ;
  - `epicademie_rewards_total{currency}` (pièces et rubis distribués : dérive de l'économie) ;
  - `epicademie_payments_total{status}`.

## Précisions (26/11/2026)

- `GET /admin/stats` donne aussi le nombre de signalements par état (`reportCounts`) et
  `GET /admin/trends` les prestataires des paiements encaissés (`paymentProviders`).
- Sous 700 px, les listes de la console sont des cartes. Le texte des graphiques est en HTML,
  hors de l'échelle du dessin SVG.

## Précisions (10/12/2026) — tableau de bord commercial (ticket pilotage #35)

- **Rubrique « Commerce »** de la console (`GET /admin/business`, permission `stats:lire`) :
  inscriptions (comptes créés : total, 7 j, 30 j), **activation** (première partie dans les 48 h
  suivant la création du compte ; cohorte = comptes créés il y a au moins 48 h), **rétention à
  7 jours** (une partie entre le 2e et le 7e jour ; cohorte = comptes créés il y a au moins
  7 jours), **conversion** gratuit → payant (familles avec un abonnement actif), encaissements
  (total, mois courant, remboursés), coûts saisis et marge. Agrégats uniquement : aucun nom,
  aucun e-mail, aucun identifiant de compte dans la réponse. Les montants et la conversion
  (`revenueCents`, `revenueMonthCents`, `refundedCents`, `costs*`, `marginCents`,
  `conversion.paying/rate`) sont `null` sans la permission `finances:lire`.
- **Coûts d'exploitation** : saisis à la main (hébergement, outils…) dans la table
  `operating_costs` (migration 0059 ; un montant par mois comptable `AAAA-MM` et par poste,
  index unique : la saisie est idempotente). `GET /admin/costs` (`finances:lire`) les liste ;
  `POST /admin/costs` (`finances:modifier`, propriétaire seul) enregistre ou met à jour un
  montant. Aucune donnée personnelle.
- Ces indicateurs alimentent `KPI.md` (pilotage) : activation ≥ 70 %, rétention à 7 jours
  ≥ 40 %, conversion ≥ 5 %, revenus et coûts mensuels d'exploitation.

## Conséquences

- Les tableaux de bord externes (Grafana…) et les alertes se branchent sur `/api/metrics`
  (docs/operations/observabilite.md).
- Les anomalies sont calculées à la demande (pas de tâche planifiée). Elles sont bornées à
  100 lignes par règle.
