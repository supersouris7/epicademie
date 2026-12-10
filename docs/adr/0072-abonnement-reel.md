# 0072 — Abonnement réel : facturation (TVA, factures), remboursement, CGV, mesure de la conversion

- Statut : Proposée
- Date : 2026-12-10
- Ticket : supersouris7/academy-fighters-pilotage#34

## Contexte

L'ADR 0020 pose le paiement unique Stripe (mode test) et reporte à un humain l'ouverture du compte
marchand, les mentions légales et la facturation. Le ticket #34 (validé) demande l'abonnement réel :
Stripe en production, CGV et factures avec TVA, parcours gratuit → payant mesuré, procédure de
remboursement et support.

## Décision

- **Mode de la clé Stripe contrôlé par l'environnement** : en production, `BILLING_PROVIDER=stripe`
  exige une clé réelle (`sk_live_…`) et l'identité légale de l'éditeur (`SELLER_NAME`, `SELLER_ADDRESS`,
  `SELLER_SIRET`) ; hors production, seules les clés de test (`sk_test_…`) sont acceptées. Aucun débit
  réel hors production, aucune vente « réelle » sans identité légale. Aucune clé n'est dans le dépôt ;
  le passage en clés réelles reste un déploiement avec accord explicite du client (ticket #33).
- **Prix TTC et TVA** : le prix configuré (`PREMIUM_PRICE_CENTS`) est TTC ; le taux de TVA est
  `PREMIUM_VAT_BPS` (points de base, défaut 2000 = 20 %). `splitVat` (`@epicademie/shared`) décompose
  HT + TVA = TTC exactement (arrondi au centime sur le HT). L'Espace parent affiche la décomposition.
- **Factures** : chaque paiement clos « payé » reçoit un numéro séquentiel par année de paiement
  (`FAC-AAAA-NNNN`, table `invoice_counters`, migration 0059), stocké sur la ligne. L'endpoint
  `GET /billing/invoices/:id` (parent) renvoie la facture : éditeur légal, acheteur (e-mail du compte
  parent), date, montant HT, TVA, TTC. La page `/parent/abonnement/facture/:id` l'affiche (imprimable).
- **Remboursement** : fenêtre de `PREMIUM_REFUND_WINDOW_DAYS` jours (défaut 14) après le paiement.
  `POST /billing/payments/:id/refund` (parent) rembourse intégralement via Stripe
  (`POST /v1/refunds`, clé d'idempotence sur le PaymentIntent, métadonnée `subscription_id` propagée
  au PaymentIntent à la création de la session) puis passe le statut à « remboursé » : l'accès premium
  est révoqué (seuls les paiements « payé » comptent), la facture reste disponible, un second
  remboursement est refusé (409). Un remboursement fait depuis le tableau de bord Stripe
  (`charge.refunded`, retrouvé par son PaymentIntent) produit le même effet. Hors fenêtre : 403 avec
  le contact du support. Le simulateur applique la même règle sans appel réseau.
- **CGV et support** : endpoint public `GET /legal` (éditeur, version des CGV, e-mail de support
  `SUPPORT_EMAIL`) et page publique `/cgv` (prix TTC, paiement unique, exécution immédiate du contenu
  numérique avec renonciation au droit de rétractation — art. L. 221-28, 13° —, remboursement dans la
  fenêtre, données, droit français). Liens depuis l'abonnement et « À propos ». **Le texte des CGV est
  un brouillon : relecture juridique professionnelle requise avant la vente réelle (#58).**
- **Mesure de la conversion** (parcours gratuit → payant) : métriques Prometheus
  `epicademie_billing_checkouts_total` (paiements commencés), `epicademie_premium_blocks_total`
  (chapitres payants refusés) et `epicademie_payments_total{status=…}` (paiements clos, dont
  `remboursee`) ; le taux de conversion est `payee / checkouts`.

## Conséquences

- Migration 0059 réversible (colonnes nullable + table compteur ; retour arrière écrit dans le fichier).
- Le prix affiché est désormais compris comme TTC partout (facture, page abonnement) : changer
  `PREMIUM_PRICE_CENTS` change le TTC, le HT se recalcule.
- Un remboursement révoque l'accès premium mais conserve progrès, facture et historique.

## Options écartées

- Génération de PDF côté serveur : aucun nouveau paquet ; la facture est une page imprimable
  (bouton « Imprimer » → PDF du navigateur).
- Remboursement partiel ou au-delà de la fenêtre en self-service : refusé (409/403) ; le support
  traite au cas par cas, et `charge.refunded` couvre les remboursements faits côté Stripe.

## À faire par un humain avant la vente réelle

- Ouvrir le compte marchand Stripe, valider le parcours en clés de test, puis déployer en production
  avec les clés `sk_live_…` et l'identité légale (`SELLER_*`) — tickets #33 et accord explicite.
- Relecture juridique des CGV et mentions légales (#58) ; renseigner `SELLER_VAT_NUMBER` si assujetti.
