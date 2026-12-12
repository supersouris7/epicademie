# 0067 — Quiz TV : niveaux à tour de rôle, pseudo libre filtré, équipes équitables

- Statut : Acceptée
- Date : 2026-12-08
- Remplace, pour le Quiz TV, la partie « Quiz TV » de [0040](0040-duel-et-quiz-tv.md) (le Duel garde 0040 et
  [0060](0060-duel-salon.md)) ; garde [0006](0006-temps-reel.md) et [0016](0016-multijoueur-fiable.md)

## Contexte

Le Quiz TV est une soirée jeu télévisé : un compte famille ouvre une salle sur l'écran du salon, chacun rejoint avec son
téléphone en quelques secondes, sans compte, rien n'est conservé. L'ADR 0040 le décrivait avec un pseudo tiré dans des
listes, une question par joueur selon sa classe, 8 manettes, 2 équipes et un . Le client a validé le mode
avec d'autres choix, qui priment : pseudo libre filtré, une question à la fois pour un niveau à tour de rôle, accès pour
toutes les familles inscrites.

## Décision

### Écarts avec l'ADR 0040

| Sujet       | 0040                                  | Quiz TV (cet ADR)                                                                             |
| ----------- | ------------------------------------- | --------------------------------------------------------------------------------------------- |
| Pseudo      | proposé par le serveur, jamais saisi  | saisi, **filtré** par le serveur, avec suggestion et dé                                       |
| Questions   | une par joueur, selon sa classe       | **une seule question à l'écran, visant un niveau** ; les niveaux tournent                     |
| Niveau      | classe du profil                      | **choisi en un toucher à l'arrivée** (CM1 à 3e, Adulte), pas lié à un compte                  |
| Téléphone   | régénère la question depuis la graine | ne reçoit **ni énoncé ni corrigé** : seulement les quatre boutons                             |
| Manettes    | 8                                     | **10**                                                                                        |
| Équipes     | 2                                     | **2 à 4**, répartition automatique équilibrée ou « chacun choisit »                           |
| Code        | 4 lettres (130 321)                   | **5 lettres** (19 consonnes, 2 476 099 combinaisons)                                          |
| Hôte absent | salle fermée après 30 s               | après **15 min**, partie en pause entre-temps (un écran coupé ne perd plus la partie en 60 s) |
| Inscrits    | rejoignent avec leur profil           | rejoignent comme les autres, avec un pseudo temporaire : rien n'est lié au compte             |
| Accès       | non précisé                           | toutes les familles inscrites ; chapitres gratuits seulement sans abonnement                  |

### Salle et sécurité (inchangé sauf écarts)

- Salles **en mémoire** (`rooms.ts`), une par famille, code par `crypto.randomInt` unique parmi les salles ouvertes ;
  l'hôte est l'écran de la famille authentifié (cookie de session, aucun profil) ; les invités n'ont ni compte ni cookie.
- **Jeton de place** (32 octets) remis à l'entrée, gardé en `sessionStorage` (ni cookie ni `localStorage`) et joint à
  chaque reconnexion : même place, même pseudo, même score ; le temps continue de courir. Jeton inconnu : aucune nouvelle place.
- **Limitation des codes faux** : 10 par adresse (préfixe /64 en IPv6) et par 10 minutes, puis refus. Code inconnu, salle
  complète (« La salle est complète (10 joueurs). ») et partie en cours (« Partie en cours : attends la prochaine. ») sont
  des messages distincts, tous comptés comme des essais : un code valide ne se découvre pas sans coûter d'essais.
- **Limitation des créations de place** : 10 par adresse et par 10 minutes, puis refus pendant une fenêtre (la reprise de
  sa place par jeton reste possible) : un détenteur du code ne peut pas enchaîner arrivées et départs pour remplir les
  10 places ou encombrer la salle.
- **Verrou au lancement** : posé avant le tirage des questions (personne n'entre pendant qu'il a lieu) ; les arrivées
  inachevées (sans pseudo ni niveau) sont libérées ; « Rejouer » rouvre la salle. Une arrivée qui n'a pas choisi pseudo et
  niveau en 2 minutes perd sa place (et le plafond de créations de place par adresse bloque les ouvertures en boucle).
- **Expirations** : salon jamais lancé 10 min, inactivité 15 min, durée totale 2 h, hôte absent 15 min. Tout est alors effacé :
  salle, places, pseudos, scores, jetons ; les téléphones sont déconnectés et vident leur `sessionStorage`.
- **Confidentialité** : rien en base pour les invités ; ni pseudo, ni code, ni adresse dans les journaux ; l'adresse ne sert
  qu'au compteur de tentatives, oublié avec sa fenêtre. Aucun service extérieur : le QR code est généré dans le navigateur
  de l'écran, la page des invités n'appelle que le serveur du jeu et ne contient aucun lien vers l'inscription (test).
- **Ce que voit chacun** : l'écran voit tout (pseudos, scores, la question) ; un téléphone ne voit que sa place, son niveau,
  son équipe, son résultat. **La bonne réponse n'est jamais envoyée à un téléphone avant la révélation**, l'énoncé jamais ;
  les libellés des réponses ne partent que si le joueur coche « Voir les réponses sur mon téléphone »
  (accessibilité). Temps de réponse mesuré par le serveur à la réception ; une réponse tardive, une 2e réponse, une
  réponse hors niveau ou hors des réponses proposées est ignorée.
- **Envois** : une vue n'est renvoyée à un écran que si elle a changé depuis le dernier envoi (empreinte sans le temps
  restant, que le client compte seul) : un réglage qui ne change rien pour un téléphone ne lui envoie rien, et la
  réponse d'un joueur n'est renvoyée qu'à lui et à l'écran — pas un envoi complet aux 11 écrans à chaque événement.

### Pseudo libre filtré

`PseudoSchema` (partagé, aussi lu par le téléphone pour griser « Continuer ») : 2 à 14 caractères, lettres, chiffres,
espaces, tirets ; ni `@`, ni suite de 5 chiffres ou plus. `pseudo-filter.ts` (serveur seulement : la liste ne part pas
dans le navigateur) refuse les mots grossiers ou haineux après normalisation (minuscules, accents, « l33t » : `3`→e, `0`→o,
`4`→a…, lettres répétées réduites, lettres espacées « m e r d e » recollées). Les mots longs sont refusés même au milieu
d'un autre ; les mots courts (« con », « cul », « pute »…) seulement entiers, pour ne pas refuser « Constance » ou
« Monique ». Un pseudo déjà pris (comparé sans accents ni casse) est refusé ; trois changements de pseudo au plus après le
premier. Tout refus affiche le **même message neutre** (« Ce pseudo n'est pas possible, essaie un autre. »). C'est un filtre
de bonne foi, pas une garantie : l'hôte peut retirer un joueur d'un clic (✕), et l'écran n'affiche que le pseudo.

### Niveaux à tour de rôle

- À l'arrivée, chaque invité choisit son niveau (`GRADES` : CM1, CM2, 6e, 5e, 4e, 3e, Adulte). La partie compte
  **un niveau par question** : avant chacune, l'écran annonce « Aux CM2 de jouer ! » (« Aux adultes de jouer ! ») en grand,
  anime l'annonce 3 s, puis pose la question. Seuls les joueurs du niveau visé ont la manette active ; les autres lisent
  « C'est au tour des CM2 ! Regarde la TV ».
- **Même nombre de questions pour chaque niveau présent** : si `L` niveaux sont dans la salle, chacun reçoit
  `⌈demandé / L⌉` questions et le total joué est `L × ⌈demandé / L⌉`, **arrondi au multiple supérieur** (10 questions et 3
  niveaux : 4 chacun, 12 au total ; sept niveaux et 15 demandées : 21). Choix : arrondir en haut plutôt qu'en bas pour ne
  jamais donner moins de questions que demandé et garder l'égalité entre niveaux. Le salon affiche le total réel avant le
  lancement. Les niveaux alternent dans l'ordre de la scolarité (`levelSchedule`).
- Question tirée à l'avance au lancement (`quiz-questions.ts`) dans les **matières choisies par l'hôte** (1 à 3, ou
  toutes), au **niveau visé** (`chaptersOf(matière, niveau)` ; Adulte : son parcours), limitée aux chapitres que la **famille
  hôte** peut jouer (`canPlayChapter` : chapitres gratuits sans abonnement, tous avec). Les matières alternent d'une
  question à l'autre d'un même niveau, en préférant les matières qui ont encore des notions neuves ; pas de doublon de
  notion tant qu'il en reste. Seuls les **QCM de 2 à 4 réponses sans audio** sont retenus (la manette a quatre boutons ;
  une question à 2 ou 3 réponses se joue sur les premiers) : c'est la difficulté 2 des notions (la 3 propose des réponses
  saisies).
- **Repli** : un niveau sans contenu dans les matières choisies (Adulte hors maths ; une matière absente d'une classe)
  joue le contenu de la 5e des mêmes matières, puis les maths de 5e : chaque niveau a toujours des questions.
  Contenu insuffisant malgré tout (aucun chapitre jouable) : lancement refusé avec un message, salle rouverte.
- Un niveau sans joueur connecté au moment de sa question est sauté (annonce comprise) ; plus aucun joueur : fin de partie.
  Un joueur déconnecté pendant sa question ne compte pas pour lui (voir ci-dessous).
- L'hôte n'a plus de réglage de niveau : matières, nombre de questions (5, 10, 15), rythme (Calme 30 s, Normal 20 s,
  Rapide 12 s), mode (chacun pour soi, équipes de 2 à 4 ; répartition automatique ou au choix).

### Points

Calculés par le serveur (`quizPoints`) : **bonne réponse = 500 + bonus de rapidité jusqu'à 500**, linéaire sur le temps
accordé (immédiat ≈ 1 000, au dernier moment 500). Mauvaise réponse ou aucune : 0, jamais de points négatifs. **Identiques
pour tous les niveaux** : pas de multiplicateur. La rapidité se mesure depuis l'affichage de la question jusqu'à la réception
de la réponse ; une pause ne compte pas. Si tous les joueurs du niveau visé ont répondu, la révélation n'attend pas la fin du
temps (le temps accordé reste celui de la question pour les points).

### Score d'équipe équitable

Chaque joueur ne répond qu'aux questions de son niveau : un score brut ne se compare donc pas d'un joueur à l'autre sans
précaution (un joueur déconnecté pendant une question n'a pas pu la jouer). Pour chaque membre, on compte `e` = le nombre
de questions auxquelles il pouvait répondre (son niveau visé, joueur connecté) et on ramène son total `p` au même nombre de
questions que les autres :

```
score du membre normalisé = p × K / e
score d'équipe            = moyenne des scores normalisés des membres qui ont eu au moins une question
K = le plus grand nombre de questions déjà posées à un même niveau
    (en fin de partie : les questions de chaque niveau, ⌈demandé / niveaux⌉, identiques pour tous)
```

Propriétés : si personne ne s'est absenté, `e = K` et le score d'équipe est **la moyenne simple des points affichés**
des membres, à la même échelle que le « chacun pour soi » (en cours de partie, avant que tous les niveaux aient joué, un
niveau en retard d'un tour est ramené au rythme des autres) ; une équipe de 4 ne bat pas une équipe de 2 par le nombre
(moyenne, pas somme) ; un membre absent à une question ne perd rien (4 000 points sur 4 questions jouées valent 5 000 sur 5) ; chaque membre pèse autant, une erreur se voit et une bonne réponse aide. Fonction pure `teamScore`
(`@epicademie/engine`), testée avec des équipes inégales, des niveaux mixtes et une déconnexion. Le classement individuel
utilise les points bruts : chaque niveau reçoit le même nombre de questions, il est donc équitable sans normalisation.

Équipes : 2 à 4 (Dragons, Requins, Lézards, Abeilles). **Auto** : l'écart entre équipes ne dépasse jamais 1 joueur
(`balanceTeams` : au minimum de déplacements, aux arrivées, aux départs et au changement du nombre d'équipes).
**Chacun choisit** : une équipe qui a déjà 2 joueurs de plus que la plus petite est grisée et refusée par le serveur
(`canJoinTeam`) ; passer en « chacun choisit » remet les équipes à zéro. L'hôte peut déplacer un joueur d'équipe d'un clic.
Lancement refusé avec le motif affiché : moins de 2 joueurs, un joueur sans équipe, une équipe vide.

### Pause, fin, rejouer

L'enchaînement est automatique (annonce 3 s, question, révélation 6 s avec l'explication courte tirée de la correction
existante, classement 5 s sauté après la dernière question, podium). L'hôte dispose de Pause (les minuteurs et le temps de
réponse s'arrêtent), Quitter, puis Rejouer (retour au salon, mêmes joueurs, salle rouverte) ou Terminer. Mentions de fin :
Éclair (réponse juste la plus rapide), Série (plus longue série de bonnes réponses). Aucune récompense, aucun classement
conservé, aucune donnée de suivi (ADR 0013).

### Appairage d'une télé (`/tv`) : le téléphone de l'hôte devient la télécommande

Décision du client : appairage **par navigateur** (ni Chromecast ni AirPlay). Sur une tablette ou un smartphone, l'ouverture
de l'écran sur l'appareil lui-même ne permettait pas d'envoyer la partie sur la télé.

- **Télé** : la page publique `/tv` (sans connexion ; l'ancien mode TV de l'Arène est devenu `/tv/arene`) ouvre une
  connexion `{ display: {} }`. Le serveur lui attribue un **code de 4 caractères** (`TV_CODE_ALPHABET` : 24 caractères sans
  ambiguïté, 331 776 combinaisons), **à usage unique**, valable 2 minutes puis **renouvelé** par la télé ; rien à taper
  (grand texte, aucune commande de télécommande requise).
- **Entrée** : « Quiz TV » (`/quiz-tv`) propose **Afficher sur la TV** et **Utiliser cet écran** (comportement d'avant). Le
  choix principal est la télé sur un appareil tactile (`pointer: coarse`), « cet écran » sur ordinateur.
- **Appairage** : l'hôte (session famille, socket `{ tv: true }`) saisit le code (`tv:pair`) après avoir ouvert sa salle.
  Le code est consommé, la télé reçoit un **jeton d'affichage** (32 octets aléatoires) **lié à la salle**, et le libellé de
  l'hôte (nom d'un profil, filtré par schéma) qu'elle affiche en en-tête du salon (« Partie de la famille … ») pour repérer un
  appairage non voulu. Jusqu'à 5 télés par salle : au-delà, la plus ancienne est déliée et sa connexion fermée (elle ne reçoit plus la vue). « Je joue aussi » est refusé en pleine question.
- **Droits** : la télé n'est **qu'un afficheur**. La passerelle ne lui branche **aucune commande d'hôte** (ouvrir, régler,
  lancer, retirer, pause, fermer, appairer) : ces messages sont ignorés. Seul `tv:unlink` lui est ouvert (« Déconnecter cet
  écran » : son jeton est supprimé, elle repart d'un nouveau code) et il ne touche qu'elle-même. Elle reçoit la même vue que
  l'écran hôte (`quiz:host`) : la bonne réponse n'est révélée qu'avec la révélation, comme avant. Créer une salle ou appairer
  exige une session famille authentifiée ; ni `/tv` ni `/rejoindre` ne permettent de créer ou de commander une partie.
- **Limites des essais** : les codes faux sont comptés **par famille et par adresse** (10 par 10 minutes, comme les codes de salle ; plusieurs comptes depuis une même adresse partagent le plafond), puis
  refus même pour le bon code. Une télé déjà appairée n'a plus de code : elle ne peut pas être appairée de nouveau tant que sa
  salle existe. Au plus 8 codes en attente et 8 télés connectées par adresse, 1 000 au total.
- **Durée de vie** : le jeton disparaît avec la salle (fermeture, expiration : mêmes durées qu'avant) ; la télé est alors
  déconnectée et repart d'un code. Rechargement de la télé : le jeton, gardé en `sessionStorage`, la reconnecte à la même
  salle ; un jeton inconnu est refusé (nouveau code). Rien n'est écrit en base ni journalisé (ni code, ni jeton, ni libellé).
- **Télécommande coupée** : si l'écran de commande de l'hôte se déconnecte, la partie se met en **pause** (si une question
  ou un classement est en cours) ; sans retour sous 15 min (la limite d'inactivité), la salle expire comme avant et la télé
  est prévenue : un écran coupé ne perd plus la partie en 60 s.
- **Télécommande** (`Remote.tsx`, téléphone) : réglages (matières, questions, rythme, mode, équipes), retrait et changement
  d'équipe des joueurs, « Lancer », pause, quitter (avec confirmation), rejouer, terminer. **« Je joue aussi »** ajoute
  l'hôte comme un invité de sa propre salle (même page, deuxième connexion avec le code de la salle ; pseudo proposé = nom du
  profil, modifiable, niveau choisi comme les invités) ; une bascule « Télécommande / Ma manette » garde les deux à un toucher.
  **La télécommande ne reçoit jamais la référence de la question** (compétence, niveau, graine : de quoi régénérer l'énoncé
  et la bonne réponse) : l'hôte qui joue aussi ne peut pas tricher. Elle reçoit l'état utile (phase, numéro, niveau visé,
  compte à rebours, joueurs ayant répondu) et la bonne réponse avec l'explication à la révélation seulement. Les écrans de
  partie reçoivent la vue complète. La décision est prise par le serveur, pas par le client : dès qu'une télé est appairée à la
  salle, ou que l'hôte a déclaré jouer (`quiz:plays`, refusé sans télé appairée), **aucune socket du compte de l'hôte** ne reçoit
  la question, quoi que déclare `quiz:open { screen }` ; seules les télés (jeton d'affichage) la reçoivent. Sans télé et sans
  « Je joue aussi » (« Utiliser cet écran »), l'appareil qui s'annonce comme écran de partie la reçoit comme avant.

### Page des invités et QR code

- `/rejoindre` est une **page à part** (`rejoindre.html`, `rejoindre-main.tsx`, comme `/admin`) : ni le jeu, ni son
  routeur, ni ses requêtes ; plafond de poids dédié dans `scripts/budget.mjs`. Le serveur la sert pour `/rejoindre` ; le
  code est lu dans le fragment (`/rejoindre#CODE`), qui ne part ni au serveur ni dans les journaux.
- Le QR code est généré **dans le navigateur de l'écran** avec [`uqr`](https://github.com/unjs/uqr) 0.1.3 (MIT, aucune
  dépendance, version publiée il y a plus de deux semaines, ADR 0011), rendu en un tracé SVG par notre composant. Justification :
  écrire un encodeur QR à la main (correction d'erreur Reed-Solomon, masques) serait plus risqué que d'épingler une
  bibliothèque de quelques Ko ; aucun service extérieur.
- L'écran de l'hôte est `/quiz-tv` (route connectée, tout compte famille, aucun profil requis) ; la tuile « Quiz TV » de
  l'accueil l'ouvre. Il est conçu en 1920 × 1080 puis ajusté à la fenêtre (télé, ordinateur, tablette). Les réglages de la
  dernière partie sont gardés sur l'appareil de l'écran (`localStorage`), jamais sur le serveur.

## Conséquences

- Nouveaux fichiers : `packages/engine/src/quiz.ts` (règles pures), `apps/server/src/modules/realtime/{quiz,
quiz-questions,pseudo-filter,tv-pairing}.ts`, `apps/web/src/features/quiz/{host,guest}`, `apps/web/rejoindre.html`.
- `rooms.ts` perd les places de profils inscrits (`joinProfile`) ; `class-pool.ts` : réserves par niveau avec repli.
- Limites connues : contenu jouable à la manette inégal selon les matières et niveaux (peu de notions de maths de 5e à 3e
  donnent un QCM de 2 à 4 réponses : la partie y mêle surtout les autres matières ; des répétitions de notion restent
  possibles quand la réserve est épuisée) ; un Adulte hors maths joue le contenu de la 5e ; le
  filtre de pseudos est de bonne foi ; une partie d'une salle dont l'écran se coupe plus de 15 min est perdue ; les e2e
  du Quiz TV ne tournent que sur le profil ordinateur-tv ; plusieurs instances du serveur ne sont pas gérées (ADR 0006).

## Options écartées

- **Somme des points par équipe** : la plus grosse équipe gagnerait. **Moyenne brute** sans normalisation : une équipe
  mixte serait comparée sur des questions différentes.
- **Arrondir le total vers le bas** : un niveau recevrait moins de questions que demandé, ou un niveau de moins serait servi.
- **Pseudo tiré dans des listes** (0040) : écarté par le client ; le filtre et le retrait par l'hôte couvrent le risque.
- **Service tiers de QR code** : envoi de données à l'extérieur.
- **Question par joueur selon sa classe** (0040) : la même question pour tous sur l'écran fait l'ambiance « plateau » ;
  les niveaux tournent pour que chacun soit servi à sa portée.
