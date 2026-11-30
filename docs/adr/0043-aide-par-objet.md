# ADR 0043 — L'aide passe par l'objet Indice

- Statut : Acceptée (remplace en partie 0041 : quotas d'indices gratuits, coût en XP, attaque moins forte)
- Date : 2026-11-30
- Ticket de pilotage : 149

## Décision

- Plus d'indice gratuit avant de répondre. Un indice consomme un objet Indice : pris dans le sac à
  l'Entraînement (`POST /sessions/:id/hints`), équipé au Mode Histoire (`POST /battles/:id/items`).
- Le serveur retire l'objet dans la même transaction que l'indice et refuse sans stock (409).
- Deux rangs par question : l'indice, puis l'indice renforcé (`strongHint`). À l'Entraînement la demande porte le
  rang : un rang déjà pris est rendu sans rien consommer. `sessions.hints` contient une entrée par objet consommé.
- Aucune XP retirée : une réponse aidée rapporte l'XP normale. La médaille (au plus 1 question aidée pour l'Or,
  aucune pour le Diamant) ne change pas.
- À l'écran : l'objet Indice (et sa quantité) est dans les équipements du HUD, sans confirmation (Mode Histoire :
  emplacement équipé, qui reste à toucher pour relire l'indice) ; bulle de Questy sur la zone de réponse, jamais dans
  le bloc de l'énoncé, rouvrable sans frais. Le « ? » du bouton OK ne donne pas d'indice (ticket de pilotage 154).
  La correction d'une 1re erreur (ce qui cloche, indice, 2e essai) reste gratuite et s'affiche dans la même bulle.
- Kit de départ de 5 Indices : à la création d'un profil, et par la migration 0034 pour les profils existants
  (ajout au stock, plafonné à 9).
- Épreuve du chapitre, défis, duels, évaluation : aucune aide.

## Conséquences

- État de combat en version 4 (ADR 0009 : les combats en cours sont clos).
- API v1 (ADR 0004) : `rank` optionnel en entrée ; `hints` (partie créée) et `level` (indice) ajoutés en sortie ;
  `remaining` désigne désormais le stock du sac. `hintsAsked` et `weakAttack` restent, constants ;
  `POST /battles/:id/hint` répond toujours 409.
- Les indices étant générés côté client, un client modifié pourrait en afficher sans en consommer (inchangé).
- Retour arrière : image précédente ; les objets offerts par la migration restent (restaurer la sauvegarde pour les
  retirer).
