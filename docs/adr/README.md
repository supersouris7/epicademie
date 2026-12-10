# Décisions d'architecture (ADR)

> **Renommage (novembre 2026)** : le produit, appelé « Academy Fighters » (nom de code « questeo ») au moment de ces
> décisions, s'appelle désormais **Épicadémie** (identifiant technique `epicademie`). Les ADR ont été mises à jour pour
> les noms de paquets et d'identifiants ; le sens des décisions n'a pas changé. Conservés volontairement : base,
> utilisateur et volume PostgreSQL `questeo`, cookie de session `af_session`.

Chaque décision structurante est consignée ici, avec son contexte, la décision, ses conséquences
et les options écartées. Une ADR acceptée ne se modifie pas : une nouvelle ADR la remplace
(statut « Remplacée par NNNN »).

| N°                                                     | Décision                                                                                                | Statut                                                                                            |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| [0001](0001-monorepo-modulaire.md)                     | Monorepo pnpm, paquets purs et applications par modules                                                 | Acceptée                                                                                          |
| [0002](0002-postgresql.md)                             | PostgreSQL, PGlite embarqué en développement et en tests                                                | Acceptée                                                                                          |
| [0003](0003-migrations.md)                             | Migrations par une commande dédiée avant le démarrage                                                   | Acceptée                                                                                          |
| [0004](0004-api-versionnee.md)                         | Contrat d'API unique, versionné, validé et documenté                                                    | Acceptée                                                                                          |
| [0005](0005-observabilite.md)                          | Journaux structurés, sondes, métriques, suivi d'erreurs                                                 | Acceptée                                                                                          |
| [0006](0006-temps-reel.md)                             | Temps réel socket.io en mémoire d'une instance                                                          | Acceptée                                                                                          |
| [0007](0007-qualite.md)                                | Qualité vérifiée en CI : couverture, règles de modules                                                  | Remplacée par 0010                                                                                |
| [0008](0008-front-par-fonctionnalites.md)              | Front organisé par fonctionnalités                                                                      | Acceptée                                                                                          |
| [0009](0009-etat-des-combats.md)                       | État des combats stocké versionné et validé                                                             | Acceptée                                                                                          |
| [0010](0010-qualite-renforcee.md)                      | Qualité en CI : couverture complète, complexité, code mort                                              | Acceptée                                                                                          |
| [0011](0011-chaine-d-approvisionnement.md)             | Chaîne d'approvisionnement : épinglage, mises à jour, analyse                                           | Acceptée                                                                                          |
| [0012](0012-comptes-familiaux.md)                      | Comptes familiaux, sessions par cookie, verrou parent                                                   | Acceptée                                                                                          |
| [0013](0013-suivi-des-apprentissages.md)               | Suivi des apprentissages : réponses détaillées, maîtrise sans aide, données minimales                   | Acceptée                                                                                          |
| [0014](0014-fiabilite-pedagogique.md)                  | Fiabilité pédagogique : validation automatique, signalements, désactivation                             | Acceptée                                                                                          |
| [0015](0015-economie-sure.md)                          | Économie sûre : gains calculés par le serveur, opérations atomiques et idempotentes                     | Acceptée                                                                                          |
| [0016](0016-multijoueur-fiable.md)                     | Multijoueur fiable : reconnexion, changement d'appareil, expiration                                     | Acceptée                                                                                          |
| [0017](0017-moteur-adaptatif.md)                       | Moteur adaptatif et révisions espacées, déterministes et sans IA                                        | Acceptée                                                                                          |
| [0018](0018-badges.md)                                 | Badges calculés à partir des événements, conditions centralisées                                        | Acceptée                                                                                          |
| [0019](0019-economie.md)                               | Équilibrage de l'économie : paramètres réunis, simulation, Acad-Héros en coffres                        | Acceptée                                                                                          |
| [0020](0020-abonnement.md)                             | Version gratuite, abonnement familial annuel, Stripe et simulateur                                      | Acceptée                                                                                          |
| [0021](0021-qg-et-cosmetiques.md)                      | QG, salle des trophées et cosmétiques                                                                   | Abandonnée                                                                                        |
| [0022](0022-pilotage.md)                               | Pilotage : statistiques agrégées, anomalies de récompenses, erreurs récentes                            | Acceptée                                                                                          |
| [0023](0023-raid-et-tv.md)                             | Raid (retiré) et mode TV                                                                                | Acceptée                                                                                          |
| [0024](0024-contenus-hors-maths.md)                    | Contenus hors maths et parcours Adulte                                                                  | Acceptée (en cours)                                                                               |
| [0025](0025-vocabulaire-et-schemas.md)                 | Vocabulaire expliqué et schémas dans les explications                                                   | Acceptée                                                                                          |
| [0026](0026-eleve-autonome.md)                         | Élève de moins de 15 ans : compte autonome sans donnée personnelle                                      | Acceptée                                                                                          |
| [0027](0027-signalements-et-export.md)                 | Signalements généraux, erreurs agrégées, anonymisation et export                                        | Acceptée                                                                                          |
| [0028](0028-recommandation-parent.md)                  | Recommandation de travail d'un parent à son enfant (une notion + un mot)                                | Remplacée (#94)                                                                                   |
| [0029](0029-epreuve-du-chapitre.md)                    | Épreuve du chapitre : validation à 80 %, coffre « chapitre » et trophée (récompense unique)             | Remplacée par 0050                                                                                |
| [0030](0030-arene-evaluation.md)                       | Arène d'évaluation : compétence = chapitre, moteur déterministe, bilans figés                           | Proposée                                                                                          |
| [0031](0031-matiere-sciences.md)                       | Matière unique « Sciences » : trois domaines, libellé selon la classe                                   | Acceptée                                                                                          |
| [0032](0032-ouverture-de-compte-email-google.md)       | Ouverture de compte : e-mail validé par lien ou Google                                                  | Proposée                                                                                          |
| [0034](0034-contenus-toutes-matieres.md)               | Contenus de toutes les matières : 5 niveaux, nouveaux types de questions, sources, relectures           | Acceptée                                                                                          |
| [0035](0035-chargement-a-la-demande.md)                | Écrans et contenus chargés à la demande                                                                 | Acceptée                                                                                          |
| [0036](0036-roles-d-administration-oidc.md)            | Rôles d'administration et connexion de l'équipe (OpenID Connect)                                        | Acceptée                                                                                          |
| [0037](0037-aide-sans-penalite.md)                     | Aide sans pénalité, médaille de diamant, aucune comparaison entre enfants                               | Acceptée                                                                                          |
| [0038](0038-progres-personnel-et-sens.md)              | Progrès personnel, sens des matières, ressenti de fin de séance                                         | Acceptée                                                                                          |
| [0039](0039-espace-parent-effort.md)                   | Espace parent : la semaine d’abord, ressenti agrégé, conseil par règles                                 | Acceptée                                                                                          |
| [0040](0040-duel-et-quiz-tv.md)                        | Duel à distance et Quiz TV : salles temps réel, invités sans compte                                     | Proposée                                                                                          |
| [0041](0041-indices-avec-cout.md)                      | Indices avec coût, comptés par le serveur                                                               | Acceptée                                                                                          |
| [0042](0042-economie-medailles.md)                     | Récompenser la progression : coffres aux nouvelles médailles et aux records                             | Acceptée                                                                                          |
| [0043](0043-aide-par-objet.md)                         | L’aide passe par l’objet Indice                                                                         | Acceptée                                                                                          |
| [0044](0044-coffres-de-medaille.md)                    | Coffres de médaille et Or honnête                                                                       | Acceptée                                                                                          |
| [0045](0045-clavier-de-l-appareil.md)                  | Réponses écrites : clavier de l’appareil et pavé numérique                                              | Essai                                                                                             |
| [0046](0046-sensation-de-combat.md)                    | Sensation de combat : dégâts, critiques, combo                                                          | Acceptée                                                                                          |
| [0047](0047-statistiques-d-usage.md)                   | Statistiques d’usage : catégorie d’appareil et agrégats                                                 | Acceptée                                                                                          |
| [0048](0048-defis-verrouilles.md)                      | Défis débloqués par matière                                                                             | Acceptée                                                                                          |
| [0049](0049-rendez-vous-du-jour.md)                    | Rendez-vous du jour : quêtes, coffre du jour, feu de la semaine                                         | Acceptée                                                                                          |
| [0050](0050-coffres-de-chapitre.md)                    | Coffres, coupes et titres de maîtrise ; fin de l’Épreuve du chapitre                                    | Acceptée                                                                                          |
| [0051](0051-coffre-de-flamme.md)                       | Coffre de flamme : un coffre par semaine au feu complet                                                 | Remplacée par 0054                                                                                |
| [0052](0052-etapes-du-feu.md)                          | Feu de la semaine : ligne à sept stations, étapes et flamme animée                                      | Remplacée par 0054                                                                                |
| [0053](0053-recompenses-de-classe.md)                  | Récompenses de classe (méga coffre, titre) et parcours des matières                                     | Acceptée                                                                                          |
| [0054](0054-serie-de-feu.md)                           | Série de feu : jours d’affilée, un coffre au 4e et au 7e jour                                           | Acceptée                                                                                          |
| [0055](0055-titres-portes.md)                          | Titres portés : ceinture (classe) et insigne (matière) choisis par profil                               | Remplacée                                                                                         |
| [0056](0056-contour-d-avatar.md)                       | Contour d’avatar : le meilleur titre de classe, sans choix                                              | Acceptée                                                                                          |
| [0057](0057-coffres-matiere.md)                        | Coffres : une seule échelle, celle des matières (nom, image, contenu, montée à l’ouverture)             | Acceptée                                                                                          |
| [0058](0058-titres-de-classe-par-part-de-notions.md)   | Titres de classe : part des notions de la classe médaillées (20/40/70/100 %)                            | Acceptée                                                                                          |
| [0059](0059-coefficient-de-variete-defis.md)           | Défis : coefficient de variété (points selon le nombre de notions en jeu)                               | Acceptée                                                                                          |
| [0060](0060-duel-salon.md)                             | Duel : parties ouvertes, salon avec « Prêt », discussion prédéfinie, question commune                   | Acceptée                                                                                          |
| [0061](0061-sans-synthese-vocale.md)                   | Sans synthèse vocale : questions avec audio jamais posées                                               | Acceptée                                                                                          |
| [0062](0062-contenu-par-matiere-et-budget-de-poids.md) | Contenu par matière à la demande, index du catalogue, fichiers précompressés, budget de poids           | Acceptée                                                                                          |
| [0063](0063-campus.md)                                 | Campus : projets financés et campagnes de recherche, validés par le serveur                             | Acceptée                                                                                          |
| [0064](0064-mode-combat-plein-ecran.md)                | Mode Combat : plein écran, bulles de bande dessinée, poses fixes animées en code, Pixel                 | Acceptée                                                                                          |
| [0065](0065-campus-v3.md)                              | Campus v3 : quartiers, cartes de décision, étoiles, projets et événements, validés par le serveur       | Remplacée par 0066                                                                                |
| [0066](0066-campus-v4.md)                              | Campus v4 : cinq arbres à choix, chantiers de trois questions, collection, validés par le serveur       | Acceptée                                                                                          |
| [0067](0067-quiz-tv.md)                                | Quiz TV : niveaux à tour de rôle, pseudo libre filtré, équipes équitables (remplace 0040)               | Acceptée                                                                                          |
| [0068](0068-outils-de-reponse.md)                      | Outils de réponse : une politique explicite par notion (poser, calculatrice, aucune)                    | Acceptée                                                                                          |
| [0069](0069-medailles-par-difficulte.md)               | Médailles par difficulté réussie (bronze niv. 2 … diamant niv. 5 sans aide), médailles acquises gardées | Acceptée                                                                                          |
| [0070](0070-flamme-en-sprites.md)                      | Flamme en sprites (bande de 8 images) : pastilles de la série de feu et ouverture du jour               | Acceptée                                                                                          |
| [0070](0070-barre-de-la-serie-refaite.md)              | Barre de la série refaite : style XP à pastilles, flamme plate centrée                                  | Remplacée par [0054](0054-serie-de-feu.md) (barre épaisse à feu contenu, ticket de pilotage #187) |

## Modèle

```markdown
# NNNN — Titre

- Statut : Proposée | Acceptée | Remplacée par NNNN
- Date : AAAA-MM-JJ

## Contexte

## Décision

## Conséquences

## Options écartées
```
