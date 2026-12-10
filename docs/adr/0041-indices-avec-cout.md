# ADR 0041 — Indices avec coût, comptés par le serveur

- Statut : Remplacée en partie par [0043](0043-aide-par-objet.md) (quotas, coût en XP, attaque moins forte) ; (remplace en partie 0037 : aides gratuites, `AnswerSubmit.helped`, indice à l'Épreuve)
- Date : 2026-11-30
- Ticket de pilotage : 138

## Contexte

Les indices et l'explication avant réponse étaient gratuits et illimités : ni l'XP, ni le coffre, ni la médaille
d'or n'en tenaient compte, y compris à l'Épreuve du chapitre.

## Décision

Constantes et messages dans `packages/engine/src/help.ts`.

- Entraînement : 3 indices par série (`POST /sessions/:id/hints`, colonne `sessions.hints`, migration 0031). Le serveur
  seul décide si une réponse est aidée ; `AnswerSubmit.helped` est supprimé (ignoré s'il est encore envoyé). Une
  réponse avec indice rapporte la moitié de l'XP de base, sans combo ni bonus de vitesse, et coupe la série en cours.
- Question aidée : trouvée avec un indice demandé avant de répondre. Coffre et médaille d'or : au plus 1 question
  aidée par série (sinon argent au mieux) ; diamant : aucune aide, ni second essai (inchangé).
- Le second essai après une erreur (indice offert, sans XP) ne change pas.
- L'explication complète ne s'affiche qu'après la réponse.
- Épreuve du chapitre : ni indice ni second essai (refusés par le serveur), aucune correction entre les questions ;
  correction pas à pas au bilan.
- Mode Histoire : 3 indices gratuits par combat (tir moins fort) ; l'objet Indice donne un indice renforcé
  (`strongHint` : début de la méthode, ou un seul élément d'une réponse composée), même après un indice gratuit. État de combat en version 3 (ADR 0009 : les
  combats en cours sont clos).

## Conséquences

Les énoncés et indices étant générés côté client, un client modifié pourrait afficher un indice sans le demander :
le serveur garantit les règles pour tout indice demandé par le jeu. Un ancien client encore en cache voit ses
indices non comptés jusqu'à sa mise à jour. Retour arrière : `ALTER TABLE sessions DROP COLUMN hints`.

## Options écartées

- Se fier à la déclaration du client (`helped`) : le quota ne serait pas garanti.
- Compter le second essai comme question aidée : la simulation d'économie montre qu'un élève en difficulté
  perdrait la plupart de ses coffres.
