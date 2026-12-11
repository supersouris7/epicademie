# 0061 — Suppression de la synthèse vocale

- Statut : Acceptée
- Date : 2026-12-06
- Remplace le point « Audio par synthèse vocale de l'appareil » de [0034](0034-contenus-toutes-matieres.md)

## Contexte

La lecture à voix haute (Web Speech API : bouton « Écouter », énoncés lus au CM1 et CM2, questions d'écoute en langues)
dépendait des voix installées sur l'appareil, donc d'une expérience inégale. Décision du client (06/12/2026) : supprimer
toute la synthèse vocale.

## Décision

- Web : plus de bouton « Écouter », plus de lecture des énoncés, plus d'appel à `speechSynthesis`.
- Contenu : le champ `Question.audio` reste dans le type et le validateur (pour d'éventuels fichiers audio enregistrés
  plus tard) mais **n'est plus jamais posé**. Le filtre est central : `generate()` (`packages/content/src/catalog.ts`)
  retire une autre graine, de façon déterministe, tant que la question tirée a un `audio`. Web, boss, défis, duel, arène,
  quêtes du jour et évaluation passent tous par `generate()` : le serveur et le web régénèrent la même question à partir
  de la graine demandée (conservée dans `Question.seed`).
- Notions d'écoute : aucune n'est entièrement audio, chacune garde ses variantes « Lis le texte » ; aucun chapitre ni
  aucune notion n'est donc retiré, et les totaux, déblocages, médailles et titres de classe ne changent pas.
  `sans-audio.test.ts` garde la règle et tient la liste explicite des notions entièrement audio (vide) : une telle notion
  devra être retirée des chapitres (les progrès déjà enregistrés restent en base).

## Conséquences

- Les chapitres « Écouter et comprendre » ne proposent que leurs variantes écrites en attendant des enregistrements.
- Le retour de l'audio passera par des fichiers enregistrés : il suffira alors de retirer le filtre de `generate()`.
