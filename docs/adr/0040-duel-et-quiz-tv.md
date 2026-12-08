# 0040 — Duel à distance et Quiz TV : salles temps réel, invités sans compte

- Statut : Proposée ; le Quiz TV est remplacé par [0066](0066-quiz-tv.md) (écarts listés dans 0066)
- Date : 2026-11-27
- Duel : invitation et files de questions remplacées par [0060](0060-duel-salon.md)
- Complète [0006](0006-temps-reel.md), [0016](0016-multijoueur-fiable.md), [0023](0023-raid-et-tv.md) ; respecte [0013](0013-suivi-des-apprentissages.md)

## Contexte

Deux modes s'ajoutent à l'arène tour par tour :

- **Duel à distance** : deux joueurs inscrits et liés (famille ou amis validés par les parents),
  chacun sur son appareil, répondent en même temps ; une bonne réponse tire sur l'adversaire.
- **Quiz TV** : un écran partagé ouvert par une famille inscrite affiche un QR code et un code de
  salle ; des téléphones servent de manettes, y compris pour des **invités sans compte**.

Contraintes : chacun reçoit des questions **à sa portée** ; reconnexion de 30 s ; aucune
discussion libre ; aucune donnée d'invité conservée ; une seule instance serveur (ADR 0006).

## Décision

### Socle commun

- **Temps réel** : le socket.io existant (`modules/realtime`). Deux orchestrateurs en mémoire,
  sur le modèle de `arena.ts` : `duel.ts` et `quiz.ts`, et un registre de salles `rooms.ts`
  (codes, invités, expiration). Règles pures et déterministes dans `@epicademie/engine`
  (`shootout.ts` pour le Duel, `quiz.ts` pour le Quiz), testées sans minuteur ni réseau.
- **État côté serveur uniquement** : questions tirées (graine), corrections (`check`), vies,
  boucliers, points et minuteurs sont calculés par le serveur ; le client n'envoie que sa réponse.
  Le temps de réponse est mesuré par le serveur (émission de la question → réception), jamais
  fourni par le client.
- **Contrat** : types et schémas Zod dans `@epicademie/shared` (`duel.ts`, `party.ts`) ; chaque
  message entrant est validé et limité en débit (`tokenBucket`), comme aujourd'hui. Aucun
  événement de discussion n'est ouvert dans ces modes ; les invités n'ont accès à aucun
  gestionnaire existant (`chat`, `arena:*`).
- **Équité du Duel** (remplace « questions de sa classe » pour le Duel, règle des
  [Défis verrouillés](0048-defis-verrouilles.md)) : le duel est **1 contre 1** et porte sur les
  **matières communes** : pour chaque joueur, matières débloquées (`defiAccess` : 5 notions médaillées,
  bronze ou mieux, toutes classes, chapitres jouables par sa famille, hors notions désactivées)
  ∩ matières qu'il a cochées dans ses paramètres (absent : toutes). `duel:challenge` et
  `duel:respond` portent `subjects` (les cochées de chaque joueur). Au défi, il faut au moins une
  matière commune (cochées et débloquées du joueur qui défie, débloquées de l'invité) ; à
  l'acceptation et à la revanche, l'intersection est recalculée avec les cochées de l'invité. Vide : refus
  `duel:locked` (« Pas de matière en commun avec ce joueur pour l'instant. »), au seul joueur qui défie
  puis aux deux à l'acceptation. Chacun tire ses questions parmi **ses** notions médaillées des matières
  communes, au niveau de sa médaille (bronze 1, argent 2, or et diamant 3, borné par la notion ; les
  premières questions restent au niveau 1). Un joueur n'apprend jamais les matières de l'autre : ni
  l'invitation, ni le refus, ni la vue du duel (matières communes seulement) ne les révèlent. Aucune
  médaille n'est gagnée en Duel.
- **Équité « questions de sa classe »** (Quiz TV) : l'hôte choisit une **matière** (parmi celles proposées à
  toutes les classes présentes). Chaque joueur tire dans les chapitres de cette matière à
  `playedGrade(sa classe)`, limités aux chapitres que la **famille qui paie** peut jouer
  (`canPlayChapter`) : sa propre famille pour un joueur inscrit, la famille hôte pour un invité.
  Le chapitre gratuit garantit une réserve non vide. Fonction pure
  (`classPool(subject, grade, allowed)`), puis tirage par graine (`drawFromPool`, aussi utilisé
  par le Duel). Pas de handicap d'âge (`duelHandicaps`)
  dans ces modes.
- **Reconnexion (ADR 0016)** : `MATCH_GRACE_MS = 30 000`. Le joueur garde sa place, marqué
  « Déconnecté… » ; le temps continue de s'écouler (aucun avantage à couper le réseau). Au-delà :
  Duel = fin propre ; Quiz = la place est libérée, le score reste affiché jusqu'à la fin.
  (Constat : `ARENA_GRACE_MS` de l'arène vaut 60 s, écart à l'ADR 0016 hors de ce périmètre.)
- **Aucune récompense ni maîtrise enregistrée** : ni pièces, ni XP, ni réponse comptée dans le
  suivi (ADR 0013, ADR 0016). Bilans et scores n'existent qu'en mémoire, pour la session.
- **Plusieurs instances** : non gérées, comme l'arène (ADR 0006) ; un redémarrage ferme les parties.

### Duel à distance

- Défi uniquement vers un joueur **lié** (`presence.linked` : famille, ou ami accepté avec accord
  parental), en ligne et libre ; invitation, acceptation, refus, comme l'arène. Pas de code de salle.
  5 s minimum entre deux invitations d'un même joueur. Le lien est revérifié à chaque événement
  (réponse, revanche, reconnexion, retrait) : s'il n'existe plus, le duel est effacé, bilan compris.
- Une invitation (Duel en direct ou Arène) ne couvre **jamais** une partie en cours : l'appareil de
  l'invité la garde en attente et l'affiche à la fin si elle est encore valable ; expirée, elle
  suit le refus neutre habituel, sans rien dire de son activité. « En partie » : signal de
  `useBackGuard`, sinon adresse `/partie/…`, ou arène en cours (`useInGame`). Le rappel « duel
  commencé » suit la même règle.
- Questions **simultanées et indépendantes** : chaque joueur a sa file, une question chassant
  l'autre. Bonne réponse : tir immédiat (plus rapide = plus de tirs). Mauvaise réponse ou temps
  écoulé : tir dévié, sans perte de vie, et 2,5 s avant la question suivante. Tir juste et rapide
  (temps serveur dans la durée de référence) : « critique » visuel ([ADR 0046](0046-sensation-de-combat.md)). 3 bonnes réponses
  d'affilée : un **bouclier** (un seul à la fois) qui bloque le tir suivant reçu.
- 5 vies par manche, manche de 150 s, 2 manches gagnantes. Fin de manche : plus de vies, puis plus
  de tirs réussis (arrêtés par un bouclier compris) ; égalité parfaite : la manche compte pour les
  deux. Paramètres dans le moteur.
- Fin : bilan personnel (tirs réussis, boucliers, bonnes réponses), libellés « pas encore » ;
  « Revanche ? » valable 60 s, nouvelle partie si les deux acceptent. Départ volontaire ou
  reconnexion manquée : fin propre, sans vainqueur, bilan affiché au joueur restant.

### Quiz TV

- **Hôte** : l'écran `/tv` (session de la famille, sans profil, ADR 0023) ouvre la salle, choisit
  matière et variante (chacun pour soi, ou deux équipes), retire un joueur, lance, relance, ferme.
  L'écran TV accepte désormais les seuls messages `quiz:*` d'hôte ; il ne joue jamais.
- **Code de salle** : 4 lettres tirées par `crypto.randomInt` dans un alphabet de 19 consonnes
  (sans voyelles : aucun mot formé ; sans I, L, O ni Y : pas de confusion), soit 130 321
  combinaisons, unique parmi les salles ouvertes. Le QR code encode `/rejoindre#CODE` (le
  fragment n'arrive ni au serveur ni dans les journaux d'accès) ; il est généré dans le
  navigateur de l'hôte, sans service extérieur, avec une bibliothèque sans dépendance (ADR 0011).
- **Limitation des tentatives** : par adresse IP (en-têtes du proxy lus avec le même nombre de
  sauts de confiance que `TRUST_PROXY`), 10 codes faux par 10 minutes, puis refus pendant 10
  minutes ; compteur global des échecs exposé en métrique (alerte). Salle **verrouillée** au
  lancement (plus personne n'entre) ; 8 manettes au plus ; l'hôte voit chaque arrivée et peut
  retirer un joueur. **Configuration** : `TRUST_PROXY` = nombre exact de proxys devant le serveur
  (nginx seul : `1`). À `0` derrière un proxy, tous les clients partagent l'adresse du proxy :
  10 faux codes bloquent toutes les entrées en salle 10 min. Trop haut, l'adresse vient d'un
  en-tête fourni par le client et la limite se contourne.
- **Expiration** : salle jamais lancée fermée à 10 min (`LOBBY_TTL_MS`) ; salle inactive fermée à
  15 min ; durée totale bornée à 2 h ; hôte déconnecté plus de 30 s : salle fermée pour tous.
- **Invités** : connexion socket.io sans cookie, `auth: { guest: { code, token? } }`. Le serveur
  crée une place et renvoie un **jeton de place** aléatoire (32 octets), gardé par le téléphone en
  `sessionStorage` pour la reconnexion ; ni cookie, ni `localStorage`, ni compte. Pseudo **proposé
  par le serveur** dans des listes fixes (« Renard bleu »), unique dans la salle, changeable par
  tirage, jamais saisi ; avatar dans une liste fixe ; classe parmi `GRADES` ; équipe le cas échéant.
- **Minimisation** : rien n'est écrit en base. En mémoire : place, pseudo, avatar, classe, équipe,
  score, jeton. Adresse IP : seulement dans le compteur de tentatives, effacée à l'expiration de
  la fenêtre, jamais journalisée ; les journaux n'emploient ni pseudo, ni code, ni IP. Fin de
  session (fermeture, expiration, hôte parti) : salle, places et jetons effacés, manettes
  déconnectées, `sessionStorage` vidé par le client. Les métriques ne sont que des compteurs.
- **Ce que voit chacun** : l'écran TV reçoit la vue complète (question en cours, temps, avatars,
  scores de la partie). Une manette ne reçoit que **sa** place, **sa** question et **son** résultat :
  un intrus ne verrait ni noms ni scores des autres. Un enfant inscrit rejoint avec son profil
  (même code, même limitation) ; son nom n'apparaît que sur la TV.
- **Partie** : 10 questions, même minuteur pour tous, chacun la sienne (sa classe). Points : bonne
  réponse + bonus de rapidité mesuré par le serveur ; en équipes, score d'équipe = moyenne des
  membres (équipes de tailles différentes). Fin : scores de la partie et mises en valeur pour tous
  (plus rapide, meilleure série, plus de diamants — points de la partie, rien n'est crédité).
  Aucun classement conservé.
- **Sollicitation** : le lien « Créer un compte » n'existe que sur l'écran de l'hôte ; le code des
  manettes n'en contient aucun (test).

## Conséquences

- Nouveaux fichiers : `packages/shared/src/{duel,party}.ts`, `packages/engine/src/{shootout,quiz}.ts`,
  `apps/server/src/modules/realtime/{rooms,duel,quiz,class-pool}.ts`, `apps/web/src/features/{duel,quiz}`,
  page `/rejoindre` chargée à la demande (ADR 0035), accessible sans session.
- `RealtimeAuthSchema` gagne la variante invité ; l'intergiciel d'authentification ne l'accepte
  qu'avec un code de salle ouverte et non verrouillée (ou un jeton de place valide).
- Métriques : salles ouvertes, duels ouverts, échecs de code.
- Les manettes régénèrent la question à partir de la graine (comme l'arène) : elles chargent les
  contenus et un joueur outillé pourrait calculer la réponse. Accepté : aucun enjeu (ni récompense
  ni classement). À revoir si un enjeu apparaît (envoi d'une question rendue, sans corrigé).
- Coût estimé : environ 3,5 jours (5 lots), plus sécurité et recette.

## Options écartées

- **Comptes temporaires ou invités en base** : donnée d'enfant persistée pour une partie de salon.
- **Code plus long ou alphanumérique** : moins lisible sur une TV et à saisir par un enfant ; la
  limitation, le verrouillage et le contrôle de l'hôte suffisent pour un enjeu faible.
- **Pseudo libre** : risque de vrai prénom ou de texte inapproprié, sans modération possible.
- **Service tiers de QR code ou de salles temps réel** : envoi de données à l'extérieur.
- **Adaptateur Redis dès maintenant** : une seule instance ; coût sans bénéfice actuel.
- **Réutiliser l'arène tour par tour** : ni réponses simultanées ni questions par joueur ; la
  greffe compliquerait `arena.ts` plus qu'un orchestrateur dédié de même forme.
