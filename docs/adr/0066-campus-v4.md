# 0066 — Campus v4 « Mon campus qui grandit » : cinq arbres à choix, chantiers de trois questions, collection

- Statut : Acceptée (remplace la v3 de l'ADR 0065 ; les principes de l'ADR 0063 restent : facultatif, ouvert après la 1re partie, jamais de gain d'XP ni de coffre)
- Date : 2026-12-08

## Contexte

La v3 (quartiers, cartes de décision, projets, événements, décors) a été jugée « beaucoup trop compliquée » par le client.
La v4c, validée sur maquette, tient en une boucle : gagner des pièces en jouant, débloquer l'étape suivante d'un arbre,
réussir le chantier (3 questions), voir son bâtiment grandir.

## Décision

- **Cinq bâtiments** (Serre, Centrale, Labo, Observatoire, Maison du monde). Chaque arbre : une étape commune, puis **deux voies
  de deux étapes**. La voie se choisit à l'étape 2 et le choix est **définitif** ; le seul moyen de changer est « Recommencer
  l'arbre » (retour à l'étape 1 construite, moitié des pièces payées pour la voie rendue, étoiles de l'étape 1, badges et
  collection gardés). Catalogue dans `packages/content/src/campus/tree.ts`.
- **Chantier** : 3 questions tirées d'une banque d'au moins 12 par étape (25 étapes, `bank/`), une brique par bonne réponse,
  explication et nouvel essai sans coût après une erreur, étoiles 3/2/1, meilleur score gardé, rejeu gratuit. La graine du
  chantier est gardée par le serveur ; l'ordre des réponses en dépend (lettres a, b, c : l'identifiant ne dit rien de la
  bonne réponse). Ni la bonne réponse ni l'explication ne quittent le serveur avant la réponse.
- **Économie** : étapes à 30, 80 et 150 pièces (la toute première étape du joueur est offerte). Barème dans `CAMPUS_STEP_PRICES`.
  Aucun gain d'XP, de diamants ou de coffre ; **seules pièces créditées** : le remboursement de « Recommencer » et celui de la
  migration depuis la v3.
- **Règles pures** (`rules.ts`) partagées par le serveur et par la simulation des tests (`sim.ts`) : ordre des étapes, choix de la
  voie, étoiles, remboursement. Le serveur lit les données du profil, applique la règle et enregistre le résultat dans la même
  transaction, **profil verrouillé** (`FOR UPDATE`) : double clic = un seul débit ou crédit, une réponse en double est refusée
  (409). Entrées validées par des énumérations fermées (zod).
- **Données** : `campus_buildings` (niveau, voie, étoiles, pièces payées pour la voie), `campus_sites` (un chantier par bâtiment :
  graine, briques, erreurs, payé), `campus_collection` (10 variantes, meilleur total d'étoiles), `campus_migration` (trace de la
  migration), `campus_v3_archive` (purgée en 0057, table vide gardée). Toutes liées au profil (suppression en cascade),
  présentes dans l'export RGPD.
- **Migration 0054** (aucune production à ce jour : données de recette) : niveau = meilleur niveau du quartier v3, voie = celle de
  l'équipement le plus avancé, étoiles du même équipement, variante de collection si l'étape 3 avait une campagne réussie ; pièces
  dépensées en v3 (recalculées depuis le barème v3) moins la valeur des étapes accordées rendues (jamais négatif), diamants du
  capteur rendus, une trace par profil. Les six tables v3 sont **archivées** (une ligne JSON par profil) puis supprimées ; le retour
  arrière recrée les tables depuis l'archive et reprend les pièces rendues. L'archive a été **purgée** (migration 0057,
  2026-12-10, après accord du client, ticket #249) : ce retour arrière ne restaure plus les données v3.
- **Interface** : un bâtiment par page (glisser, flèches ◀ ▶, pastilles, touches ← →) ; 2 bâtiments en tablette portrait, 3 en paysage,
  ordinateur et TV. Maisons dessinées en CSS (`House.tsx`), bouton principal unique en bas d'écran. Les pictogrammes d'étapes sont
  des caractères Unicode décoratifs, provisoires (l'ADR 0065 les interdisait ; la maquette validée les utilise) : les images du lot
  Campus les remplaceront. Les badges gagnés sont aussi affichés sur l'écran Progrès (rangée « Mes badges »).

## Conséquences

- La simulation de l'économie (`economy.test.ts`) vérifie : une voie par bâtiment = 1 270 pièces, toutes les variantes = 1 845.
- Notions du cycle 4, sources **à vérifier** (`checked: false`) : relecture Pédagogie avant publication ; affichage « cycle 4 » seulement.
- Plus de carnet, d'album, de projets, d'événements, de décors ni de module en diamants ; ils ne reviendront qu'avec une nouvelle décision.

## Options écartées

- Une 2e bifurcation à l'étape 3 : quatre feuilles par arbre, illisible pour un enfant de 11 ans.
- Un bonus de jeu (XP, pièces, aide en combat) pour une voie : il créerait une « bonne » voie et un avantage à acheter avec du temps.
- Supprimer les tables v3 sans archive : irréversible ; l'archive JSON garde un retour arrière complet.
