# 0063 — Campus « Université » : équipements à construire et campagnes, validés par le serveur

- Statut : Acceptée (v2 : refonte de la v1 sur la maquette du client)
- Date : 2026-12-06

## Contexte

Un mode facultatif où l'élève construit et améliore des équipements de recherche avec ses pièces, puis mène de courtes
campagnes dont le score va dans un carnet. Il doit rester étanche au reste du jeu (aucun gain, aucun effet sur les boss,
coupes, titres ni missions). La v1 (parcours « Station de la mare » en 3 niveaux, cartes à choix) a été jugée peu lisible en
recette : la v2 reprend la maquette du client (vue du campus, arbre de recherche, détail, carnet).

## Décision

- **Serveur seul maître** : prix, prérequis et réponses ne quittent jamais le serveur. Le client envoie un équipement
  (`fund`), une réponse vrai/faux (`answer`) ; il reçoit un état déjà calculé (niveaux, prix, bouton possible ou non, règle à
  afficher) et l'explication d'une réponse au moment de la réponse. Les règles sont des fonctions pures
  (`packages/content/src/campus/rules.ts`) : le serveur les applique, la simulation des tests aussi.
- **Règles** : le Jardin est la racine, gratuit (niveau 1 d'office). Un équipement s'ouvre quand une campagne a été terminée
  avec son parent (ou que le parent a été amélioré) ; construire coûte son prix, améliorer coûte 65 + 35 × niveau et exige une
  campagne terminée au niveau actuel (3 niveaux au plus) ; la 1re campagne d'un niveau est gratuite, rejouer coûte une somme
  fixe, débitée à l'enregistrement ; un module permanent (capteur de pH, en diamants) ajoute une question aux campagnes de la
  Station.
- **Achat atomique** : une transaction verrouille le profil (`FOR UPDATE`), vérifie l'accès (une première partie terminée),
  le prérequis et la campagne, débite par `spend` conditionnel, puis change le niveau par une mise à jour conditionnelle
  (niveau attendu, campagne terminée) ; toute erreur annule l'ensemble. Deux demandes simultanées : un seul débit.
- **Campagne** : `campus_runs` (une par profil) garde la graine, la rotation, le capteur au lancement, la question courante et
  le score. Les questions sont régénérées à chaque réponse (fonctions pures) ; la Station reprend le parcours « mare »
  (observé ou supposé, comparer à durée égale, vérifier sur plusieurs jours) comme questions de ses 3 niveaux. Une campagne dont
  l'équipement ou le niveau a disparu ou changé est abandonnée proprement (409).
- **Données minimales par profil** : `campus_equipment` (niveau, campagne terminée, capteur), `campus_notebook` (thème, niveau,
  score ; 50 entrées au plus), `campus_runs`. Cascade avec le profil ; export et effacement du compte les couvrent. Migration
  0052 réversible ; les données de test du Campus v1 sont abandonnées.
- **Indépendance** : le module n'importe que les profils (lecture du solde, débit de pièces et de diamants) ; il ne crédite ni
  XP, ni pièces, ni diamants, ni coffre (test serveur).
- **Interface** : composants et style du jeu (cartes cartoon, `GameButton`, police d'affichage) sur la mise en page de la
  maquette ; l'arbre et le détail s'empilent sous 740 px, deux colonnes au-delà.

## Conséquences

- Un nouvel équipement ou une nouvelle branche est une entrée de données (`EQUIPMENT`) et ses questions, avec leurs tests ; pas
  de nouvelle route ni de nouvelle table.
- Les tests d'interface et de bout en bout simulent le serveur avec les mêmes règles (`createCampusSim`) : un profil de test n'a
  pas de pièces.

## Options écartées

- Faire confiance au client pour les prix, les prérequis ou les réponses.
- Récompenser les campagnes (pièces, XP) : ouvrirait une boucle d'exploitation ; le Campus ne fait que dépenser.
- Débiter une campagne rejouée au lancement : abandonner en cours de route coûterait des pièces sans rien rapporter.
