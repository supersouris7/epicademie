# 0047 — Statistiques d'usage : catégorie d'appareil et agrégats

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
  base sur 7, 30 ou 90 jours. Le serveur ne publie un chiffre que s'il porte sur au moins 5 parties
  et 3 profils distincts. Les durées et le taux d'abandon portent sur les parties terminées et sont
  masqués ensemble ; la réussite porte sur les parties avec une première réponse individuelle.
- Contre la déduction par soustraction, appliquée par le serveur (`modules/usage/masking.ts`) :
  - les lignes masquées d'un tableau sont regroupées dans une ligne « Autres » ; tant que ce
    regroupement reste sous le seuil, la plus petite ligne affichée le rejoint ;
  - les durées masquées d'un tableau doivent, ensemble, atteindre le seuil (sinon la plus petite
    durée affichée est masquée aussi) ;
  - le croisement appareil × mode reprend les mêmes regroupements, ne publie que les combinaisons
    affichables et masque d'autres combinaisons tant qu'une somme déductible de ses totaux de lignes
    et de colonnes reste sous le seuil.
- La famille peut s'opposer (Espace parent, accepté par défaut) : plus de catégorie enregistrée,
  catégories déjà notées effacées, parties exclues des statistiques.
- Catégorie effacée sur les parties de plus de 13 mois (tâche quotidienne et au démarrage).
- Durées : parties terminées seulement, comptées une heure au plus.

## Conséquences

- Un iPad qui demande la version « ordinateur » des sites se présente comme un Mac et compte comme
  tel : les tablettes sont sous-estimées.
- Le masquage complémentaire fait perdre du détail quand les volumes sont faibles.
- La comparaison de deux périodes ou de consultations successives n'est pas couverte, ni les
  recoupements entre critères différents : acceptable pour des totaux réservés à l'équipe, à revoir
  si les chiffres sortent.
- Le nombre de profils d'un regroupement de durées est minoré par celui de sa plus grande ligne
  (masquage au pire un peu plus large que nécessaire).
- Les duels en direct ne créent pas de partie en base : ils ne sont pas comptés.
- La classe est celle du profil au moment de la consultation.

## Options écartées

- Bibliothèque d'analyse du User-Agent : lourde pour cinq catégories.
- Traceur, cookie ou empreinte d'appareil : contraire à la minimisation.
