# 0060 — Duel : parties ouvertes, salon, discussion prédéfinie, question commune

- Statut : Acceptée
- Date : 2026-12-05
- Remplace, pour le Duel, l'invitation directe et les files de questions séparées de [0040](0040-duel-et-quiz-tv.md) ;
  garde l'équité par matières communes de [0048](0048-defis-verrouilles.md)

## Contexte

Le Duel 1 contre 1 se lançait par une invitation à un joueur choisi, et chacun répondait à ses propres
questions (niveau de sa médaille). Décision du client : une liste de parties en attente, un salon avec « Prêt »,
une discussion sûre pour des enfants, et la même question pour les deux joueurs.

## Décision

- **Partie ouverte** : `duel:create` (la matière choisie à l'écran du Duel, étape « 1. La matière » — mêmes tuiles
  que les autres modes, puis classe et chapitres affichés ; une seule matière par partie) ouvre une partie, en mémoire,
  qui expire après 5 minutes ou à la coupure de son auteur. Une par joueur (la nouvelle remplace l'ancienne), délai de
  5 s entre deux ouvertures.
  Le serveur renvoie à chaque joueur la liste complète (`duel:games`) des parties de ceux qu'il voit : mêmes règles
  que la présence (même famille, ou ami actif) ; un changement n'est diffusé qu'à l'hôte, aux joueurs qui lui sont liés et à ceux qui voyaient la partie. Les matières de l'hôte ne sont jamais envoyées.
- **Rejoindre** : `duel:join {duelId}` seulement : aucune matière n'est fournie par le client, le serveur prend celles
  enregistrées avec le profil de celui qui rejoint (toutes, à défaut), pour qu'on ne puisse pas sonder les matières de
  l'hôte par essais successifs ; délai de 5 s entre deux tentatives d'un même joueur. Les deux doivent être libres et liés, avec au
  moins une matière commune (débloquée pour chacun) ; sinon refus neutre `duel:locked`, la partie reste ouverte.
  Le salon s'ouvre alors pour les deux (vue `lobby`, avec `ready` et `host`). Fermé après 5 minutes sans départ.
  Le créateur annule (le salon se ferme) ; l'autre quitte (la partie du créateur est de nouveau ouverte). Coupure :
  place gardée 30 s comme en partie.
- **Prêt** : `duel:ready {ready}` ; la partie démarre quand les deux le sont. Les matières communes et les droits des
  familles sont revérifiés à ce moment (refus aux deux si plus rien en commun).
- **Discussion** : `duel:chat {message}` où `message` est un identifiant d'une **liste fermée** (`DUEL_CHAT_MESSAGES` :
  4 phrases et 5 émojis), validée par le schéma Zod ; aucun texte libre n'existe dans le contrat. Salon seulement ;
  débit limité par joueur (700 ms entre deux, 6 par 10 s, le surplus est ignoré) ; refusée pendant la préparation de la partie. Le message est transmis aux deux
  joueurs puis oublié : rien n'est stocké, ni dans la vue, ni rejoué à la reconnexion. Aucune donnée personnelle
  supplémentaire n'est envoyée.
- **Question commune** : une seule question à la fois, même notion et même graine pour les deux, même échéance
  (30 s). Notions : réunion des notions médaillées des deux joueurs dans les matières communes, sans les notions
  désactivées par un parent de l'un ou l'autre et sans les chapitres qu'une des deux familles ne peut pas jouer.
  Niveau : celui du **plus faible des deux** pour la notion (bronze 1, argent 2, or et diamant 3 ; une notion non
  médaillée par l'un compte pour bronze), borné par la notion ; les 4 premières questions restent au niveau 1.
- **Règle de tir** (moteur inchangé, `shoot`) : la première bonne réponse reçue par le serveur tire, puis la question
  suivante est posée aux deux immédiatement ; une réponse arrivée ensuite sur l'ancienne question est ignorée (numéro
  de question). Une mauvaise réponse (ou « Je ne sais pas ») dévie le tir de son auteur, remet sa série à zéro, et lui
  interdit de répondre de nouveau à cette question ; l'autre peut encore répondre jusqu'à la fin du temps. Quand les
  deux ont raté, ou que le temps est écoulé, courte pause (2,5 s) puis question suivante.
- **Conservé** : bouclier, vies, manches, minuteur de manche, reconnexion 30 s, bilan, revanche (mêmes matières), aucune
  écriture en base ni récompense.

## Conséquences

- Contrat : `duel:challenge`, `duel:respond` et `duel:invite` disparaissent ; arrivent `duel:create`, `duel:join`,
  `duel:ready`, `duel:chat` (entrants) et `duel:games`, `duel:chat` (sortants) ; la vue gagne `answered`, `ready`, `host`.
- Une réponse rapide est départagée par l'ordre de réception du serveur : un joueur à la latence plus élevée a un léger
  désavantage, accepté (la latence d'un réseau domestique reste très inférieure au temps de réflexion).
- Les notions jouées peuvent être peu familières à l'un des deux : d'où le niveau du plus faible.

## Options écartées

- Intersection des notions médaillées : souvent vide entre deux joueurs de classes différentes.
- Texte libre modéré : coût de modération et risque pour des enfants ; liste fermée sans stockage.
- Départager par la rapidité mesurée de chacun : exige de faire confiance à une horloge client ou d'attendre les deux
  réponses, ce qui ralentit le jeu.
