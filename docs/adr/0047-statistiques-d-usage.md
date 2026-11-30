# 0046 — Statistiques d'usage : catégorie d'appareil et agrégats

- Statut : Acceptée
- Date : 2026-11-30

## Contexte

Les parties disent déjà le mode, la matière, la durée et les réponses ; la classe vient du profil.
Il manquait l'appareil pour savoir quels écrans soigner, sans suivre des enfants.

## Décision

- À l'ouverture d'une partie (`sessions`), le serveur déduit de l'en-tête User-Agent un type
  (téléphone, tablette, ordinateur, télévision, inconnu) et un système ; le navigateur ajoute
  l'en-tête `x-application-installee: 1` quand le jeu est installé. L'en-tête brut n'est ni stocké
  ni journalisé. Analyse maison (`modules/usage/device.ts`), sans dépendance.
- Console d'administration, rubrique « Usages » (permission `stats:lire`) : agrégats calculés par la
  base sur 7, 30 ou 90 jours. Le serveur masque tout chiffre portant sur moins de 5 parties.
- La famille peut s'opposer (Espace parent, accepté par défaut) : plus de catégorie enregistrée,
  catégories déjà notées effacées, parties exclues des statistiques.
- Catégorie effacée sur les parties de plus de 13 mois (tâche quotidienne et au démarrage).
- Durées : parties terminées seulement, comptées une heure au plus.

## Conséquences

- Un iPad qui demande la version « ordinateur » des sites se présente comme un Mac et compte comme
  tel : les tablettes sont sous-estimées.
- Pas de suppression complémentaire : une valeur masquée peut parfois se déduire en recoupant les
  tableaux. Acceptable pour des totaux réservés à l'équipe ; à revoir si les chiffres sortent.
- Les duels en direct ne créent pas de partie en base : ils ne sont pas comptés.
- La classe est celle du profil au moment de la consultation.

## Options écartées

- Bibliothèque d'analyse du User-Agent : lourde pour cinq catégories.
- Traceur, cookie ou empreinte d'appareil : contraire à la minimisation.
