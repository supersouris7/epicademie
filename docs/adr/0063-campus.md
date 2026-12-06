# 0063 — Campus : projets financés et campagnes de recherche, validés par le serveur

- Statut : Acceptée
- Date : 2026-12-06

## Contexte

Un mode facultatif où l'élève dépense des pièces pour faire avancer son campus, puis mène de courtes recherches dont
la décision se voit sur le campus et s'écrit dans un carnet. Il doit rester étanche au reste du jeu (aucun gain,
aucun effet sur les boss, coupes, titres ni missions) et porter les contenus de plusieurs matières dans les versions
suivantes.

## Décision

- **Serveur seul maître** : prix, prérequis et bonnes réponses ne quittent jamais le serveur. Le client envoie un
  niveau (`fund`), un choix (`answer`) ; il ne reçoit que ce qui s'affiche (vue de carte sans solution, conséquence
  d'une erreur au moment de l'erreur).
- **Financement atomique** : une transaction verrouille le profil (`FOR UPDATE`), vérifie le prérequis (le niveau
  précédent est terminé) et l'absence de financement antérieur, débite par `spend` conditionnel (solde suffisant) puis
  insère la ligne `campus_nodes` dont la clé primaire (profil, niveau) garantit un seul financement. Toute erreur annule
  l'ensemble : jamais de débit sans financement. Deux demandes simultanées : un seul débit (409 pour l'autre).
- **Campagne** : `campus_runs` (au plus une par profil) garde la graine du scénario, la carte courante et les choix déjà
  essayés. Le scénario est régénéré de la graine à chaque réponse (générateurs purs et déterministes) ; la 1re partie d'un
  niveau utilise le scénario par défaut (graine nulle), les rejeux un nouveau tirage. Une erreur grise le choix essayé, sans
  pénalité ; la dernière bonne réponse termine le niveau (une seule fois : la ligne de réponse est verrouillée) ; le carnet ne garde que la 1re décision de chaque niveau.
- **Données minimales par profil** : `campus_nodes` (financé / terminé, emplacement du panneau), `campus_notebook`
  (niveau + valeurs, jamais de texte libre ; 50 entrées au plus), `campus_runs`. Suppression en cascade avec le profil ;
  l'export et l'effacement du compte famille les couvrent. Aucune donnée personnelle nouvelle.
- **Indépendance** : le module n'importe que les profils (lecture du solde, débit) ; il ne crédite ni XP, ni pièces, ni
  diamants, ni coffre, et n'écrit dans aucune table des autres modes (test serveur). Le Campus s'ouvre après la première
  partie terminée du profil (séance ou duel récompensé).
- **Modèle de contenu réutilisable** (`packages/content/src/campus/`, voir `docs/contenus/campus.md`) : branche → projets →
  niveaux → campagne (cartes). Un niveau porte son prix, son changement visible, son générateur de scénario et son gabarit de
  carnet. Les générateurs tirent des paramètres sous contraintes (une seule bonne réponse par carte) ; les tests
  parcourent toutes les combinaisons (ou 10 000 tirages) pour le vérifier. Le prix d'un niveau vit dans `packages/shared`
  (`CAMPUS_PRICES`), seul endroit, relu par le serveur et par la simulation d'économie.
- **Visuels provisoires** : plan en SVG construit avec les variables du design system ; les images définitives les
  remplaceront sans toucher à la logique.

## Conséquences

- Un nouveau parcours est un jeu de données (branche, projets, niveaux, cartes) plus ses tests de contraintes : pas de
  nouvelle route ni de nouvelle table.
- Une seule campagne en cours par profil : lancer une recherche en abandonne une autre (elle reprend au début).
- Tant que les sources officielles du contenu ne sont pas toutes ouvertes et relues, `checked: false` les signale dans le
  catalogue.

## Options écartées

- Faire confiance au client pour le prix ou les réponses : contraire à l'anti-triche.
- Stocker les scénarios entiers en base : la graine suffit et évite d'écrire des solutions dans des lignes exportables.
- Récompenser les recherches (pièces, XP) : ouvrirait une boucle d'exploitation ; le Campus ne fait que dépenser.
