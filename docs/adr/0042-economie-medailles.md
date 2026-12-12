# 0042 — Récompenser la progression : coffres aux nouvelles médailles et aux records

- Statut : Acceptée
- Date : 2026-11-30

## Contexte

Rejouer sans fin du contenu déjà acquis rapportait autant (voire plus, aux défis) qu'apprendre.

## Décision

Le serveur décide ; rien de déjà gagné n'est retiré (aucune rétroactivité).

- **Coffre** seulement pour une progression :
  - entraînement : médaille de notion nouvelle ou meilleure, en plus des règles d'aides
    (ADR 0041 : toute la série trouvée, 1 question aidée au maximum). Une série mélangeant des
    notions (révisions) ne fait pas progresser de médaille : pas de coffre ;
  - boss : 1re victoire et chaque médaille améliorée (référence : `boss_records.best_medal`) ;
  - défis : nouveau record personnel, de la rareté du score (minimum inchangé) ;
  - Épreuve du chapitre (une fois par chapitre) et Arène d'évaluation : inchangées.
- **XP réduite** (`ECONOMY.replayXpFactor`, 50 %, donc moins de pièces) quand on rejoue sans mieux
  faire : notion déjà acquise (Or ou Diamant) sans nouvelle médaille ni révision à échéance ; boss
  déjà vaincu sans meilleure médaille. Une révision arrivée à échéance reste pleinement
  récompensée : c'est une progression de la répétition espacée (jugée sur sa date, pour qu'un échec
  suivi d'une réussite le même jour ne rende pas toute l'XP).
- **Défis** : XP plafonnée par partie (`ECONOMY.defiXpCap`, 100, bonus compris) ; une erreur ne
  fait jamais redescendre une notion acquise (palier et date de révision inchangés).
- **Record des défis** : table `defi_records` (profil, mode, matière, classe), en points recomptés
  par le serveur sur les réponses enregistrées (barème partagé `packages/engine/src/defi.ts`).
  L'ancien record gardé sur l'appareil est envoyé une fois au lancement d'un défi (`localBest`) :
  il ne peut que relever le record (donc sans intérêt à tricher), puis il est effacé.
- Les messages restent positifs (« Déjà maîtrisé ! Essaie une nouvelle notion… »).

## Conséquences

- Le nombre de coffres par profil devient borné par les médailles et les records à conquérir : les
  objets et rubis arrivent moins vite qu'avec la simulation de l'ADR 0019, qui ne porte que sur le
  contenu et la rareté des coffres.
- La durée de réponse reste déclarée par l'écran : elle ne joue que sur le bonus de rapidité.
- Retour arrière : image précédente, puis `DROP TABLE "defi_records"` (migration 0033).
