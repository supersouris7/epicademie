# Serveur (`apps/server`)

## Arborescence

```
src/
  main.ts              point d'entrée : config → base vérifiée → app → temps réel → écoute
  app.ts               racine de composition (buildApp) : crée services et routes
  realtime.ts          branche socket.io sur le serveur HTTP
  config.ts            variables d'environnement validées (Zod)
  cli/migrate.ts       commande de migration
  core/                transverse, sans métier
    errors.ts          AppError (erreurs métier attendues) et raccourcis notFound/conflict/…
    clock.ts random.ts horloge et hasard injectables
    http/              route() (contrat → Fastify), erreurs, sécurité, OpenAPI
    observability/     métriques Prometheus, suivi d'erreurs
  db/                  schéma Drizzle, connexion (pg / PGlite), migrations
  modules/<domaine>/   un dossier par domaine métier
    index.ts           API publique du module (seul fichier importable de l'extérieur)
    *.routes.ts        HTTP : branche les points d'accès du contrat sur le service
    *.service.ts       règles et orchestration, frontière transactionnelle
    *.repo.ts          accès aux données (requêtes Drizzle, aucune règle)
    *.test.ts          tests d'intégration du module (HTTP + base réelle)
  testing/harness.ts   application et base de test
```

## Modules

| Module      | Rôle                                                                                                                                                               |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `accounts`  | familles, comptes parents, sessions, verrou parent, isolation (`ownership`)                                                                                        |
| `profiles`  | profils joueurs ; crédit/débit atomiques d'XP, pièces, diamant                                                                                                     |
| `training`  | parties hors boss, correction serveur, répétition espacée, coffres                                                                                                 |
| `battles`   | combats de boss (état serveur), boss vaincus, médailles, équipement                                                                                                |
| `inventory` | objets possédés, équipement, boutique                                                                                                                              |
| `campus`    | arbres de bâtiments (étape commune, deux voies), chantiers de trois questions, étoiles, collection, « Recommencer l'arbre » ([ADR 0066](../adr/0066-campus-v4.md)) |
| `realtime`  | présence, messages prédéfinis, arène, Duel, salles à code (socket.io)                                                                                              |
| `system`    | santé, disponibilité, métriques, réseau local, présence                                                                                                            |
| `telemetry` | erreurs remontées par le navigateur                                                                                                                                |

## Duel à distance (temps réel)

Dans `modules/realtime` ([ADR 0040](../adr/0040-duel-et-quiz-tv.md)) ; règles pures dans
`@epicademie/engine` (`shootout.ts`), contrat dans `packages/shared/src/duel.ts`.

- `duel.ts` : parties ouvertes visibles des joueurs liés, salon (« Prêt », messages prédéfinis à débit limité),
  question commune aux deux ([ADR 0060](../adr/0060-duel-salon.md)) ; correction et minuteurs côté serveur,
  reconnexion, revanche. Rien n'est écrit en base (ni médaille ni gain) ;
- `duel-access.ts` : matières communes aux deux joueurs (débloquées, `defiAccess`,
  [ADR 0048](../adr/0048-defis-verrouilles.md), et cochées par chacun), contrôlées à l'ouverture, à l'entrée au salon puis au
  lancement (refus `duel:locked`, phrase unique sans nom ni motif ; jamais la liste des matières de
  l'autre) ; la question commune est tirée parmi les notions médaillées des deux (hors chapitres qu'une des familles ne peut pas jouer), au niveau du plus faible (`sharedLevel`). La lecture en base (`medals.ts`, lecture seule) est
  construite par `app.ts` et fournie à la passerelle (`medalsOf`) par `realtime.ts` ; sans elle,
  tout duel est refusé ;
- `duel-view.ts` : état en mémoire et vue de chaque joueur (jamais le bilan de l'autre) ;
- un joueur n'est occupé que par un mode à la fois : démarrer un duel fait quitter les salons
  d'arène ; une partie d'arène annule les parties ouvertes et salons en duel ;
- `duel:games` renvoie la liste complète à chaque changement (jamais les matières de l'hôte) ; `duel:chat` :
  liste fermée d'identifiants, rien n'est conservé ;
- une revanche ferme le duel (`duel:closed`) puis en ouvre un nouveau ;
- après plus de 30 s de coupure, le serveur n'envoie plus rien au joueur : le client efface son
  duel à la reconnexion et n'affiche que l'état reçu.

## Salles à code et Quiz TV (temps réel)

Dans `modules/realtime` ([ADR 0067](../adr/0067-quiz-tv.md), socle de [0040](../adr/0040-duel-et-quiz-tv.md)) :

- contrat : `packages/shared/src/party.ts` (réglages, vues de l'écran et du téléphone, messages `quiz:*`, durées) ;
  règles pures dans `@epicademie/engine` (`quiz.ts` : niveaux à tour de rôle, points, score d'équipe, équipes) ;
- `rooms.ts` : registre en mémoire (code de 5 lettres, 10 places, reconnexion par jeton, verrouillage, expirations,
  équipes, pseudo filtré par `pseudo-filter.ts`, limite des codes faux via `attempt-limiter.ts` et `client-ip.ts`) ;
  exposé par `attachRealtime` (`rooms`). `touch` à chaque activité de jeu, sinon la salle expire ;
- `quiz.ts` : déroulé d'une partie (annonce du niveau, question, révélation, classement, podium), réponses, points,
  pause, vues de l'écran hôte et de chaque téléphone (jamais l'énoncé ni la bonne réponse avant la révélation) ;
- `quiz-questions.ts` et `class-pool.ts` : questions tirées au lancement, par niveau visé, dans les matières de l'hôte et
  les chapitres que sa famille peut jouer (QCM à 4 réponses) ;
- l'écran de la famille se connecte avec `auth: { tv: true }` (cookie de session) et commande la salle (`quiz:open`,
  `configure`, `kick`, `move`, `start`, `pause`, `replay`, `close`) ; un téléphone invité n'a que `quiz:setup`,
  `quiz:answer`, `quiz:leave` ;
- invité : `auth: { guest: { code, token? } }`. Le client joint le jeton reçu dans `quiz:joined` à chaque reconnexion.

## Couches et règles

- **Routes** : aucune logique ; `route(app, api.xxx, ({ params, body }) => service.f(...))`.
  La validation d'entrée et de sortie est faite par le contrat.
- **Services** : règles métier (souvent déléguées à `@epicademie/engine`), erreurs métier par
  `AppError` (`notFound`, `conflict`, `badRequest`), **frontière transactionnelle** :
  `db.transaction(async (tx) => { … })` ; chaque dépôt est construit sur `tx`.
- **Dépôts** : fonctions `xxxRepo(executor)` acceptant la base ou une transaction ; requêtes
  Drizzle uniquement ; conversions ligne ↔ type du contrat (dates en ISO…).

### Concurrence

- Une requête qui modifie une partie la **verrouille** (`findSessionForUpdate`) : un double
  envoi (double clic, réseau qui rejoue) est traité séquentiellement ; le second voit la partie
  terminée et reçoit 409. Idem pour le Campus : le profil est verrouillé (`FOR UPDATE`) pour
  `unlock` / `answer` / `reset` (double `reset` ou double `unlock` = un seul débit ou crédit).
- Les gains sont crédités par **incrément atomique** (`profilesRepo.credit`), les achats par un
  débit conditionnel (`spend` : `where coins >= prix`), les stocks par `least(count + n, 9)`.
- Campus : au-delà de 10 **mauvaises réponses** par minute et par profil, `answer` répond 429
  `RATE_LIMITED` sans écriture (chaque erreur est une écriture) ; les bonnes réponses ne sont
  jamais limitées. `campus_sites` porte un CHECK de cohérence étape/voie (étape 1 sans voie,
  étapes 2 et 3 avec voie).

### Erreurs

| Situation                  | Réponse                                           |
| -------------------------- | ------------------------------------------------- |
| `AppError`                 | son statut, `{ code, error, requestId }`          |
| entrée hors contrat        | 400 `BAD_REQUEST`, champ en cause dans `error`    |
| JSON illisible / trop gros | 400 / 413                                         |
| débit dépassé              | 429 `RATE_LIMITED`                                |
| réponse hors contrat, bug  | 500 `INTERNAL` neutre + journal + suivi d'erreurs |

## Tests d'intégration

`testing/harness.ts` construit une application complète sur une base éphémère (PGlite en mémoire).
`close()` ferme tout, dans l'ordre : e-mails en cours, connexions persistantes du serveur HTTP
(`closeAllConnections`), serveur Fastify, base de données. Un test temps réel ferme en plus ses
clients socket (`disconnect()`, `reconnection: false`) et le serveur socket.io (`realtime.close()`) :
aucun handle ouvert ne doit retenir le processus du worker vitest en fin de fichier.

## Ajouter un point d'accès

1. Déclarer le point d'accès et ses schémas dans `packages/shared/src/api/contract.ts`.
2. Implémenter la méthode du service (et du dépôt si besoin) dans le module.
3. Brancher la route dans `*.routes.ts` : `route(app, api.nouveau, …)`.
4. Tester dans `*.test.ts` (HTTP via `t.http.inject`, base réelle).
5. Côté web : `request(api.nouveau, { … })` — typé automatiquement.

## Ajouter un module

Créer `modules/<nom>/` avec `index.ts`, `<nom>.routes.ts`, `<nom>.service.ts`, `<nom>.repo.ts`,
`<nom>.test.ts`, puis l'enregistrer dans `app.ts`. Les tables vont dans `db/schema.ts`, suivies
de `pnpm --filter @epicademie/server db:generate`.

## Accès et isolation

Chaque point d'accès du contrat déclare son niveau d'accès (`public`, `family`, `parent`,
`admin`), vérifié par `route()` avant le gestionnaire à partir de la session (cookie) ; `admin` = membre de
l'équipe, sans compte de jeu, dont le rôle a la `permission` de la route (module `admin`,
[ADR 0036](../adr/0036-roles-d-administration-oidc.md)). Une route
qui désigne un profil, une partie ou un combat appelle d'abord `owns.profile()` / `owns.game()`
(module `accounts`) : 404 si la donnée n'est pas à la famille connectée. Voir
[ADR 0012](../adr/0012-comptes-familiaux.md).

## Rendez-vous du jour

`modules/daily` tire les quêtes au premier appel du jour (`daily_quests`, clé profil + jour), les
valide sur les réponses, parties et médailles enregistrées, ouvre le coffre du jour une seule fois
calcule la série de feu, attribue ses coffres (`streak_chests`,
[ADR 0054](../adr/0054-serie-de-feu.md)) et lit les jours joués (fuseau de la famille). Règles pures :
`packages/engine/src/daily.ts` ([ADR 0049](../adr/0049-rendez-vous-du-jour.md)).

## Récompenses des duels (arène)

À la fin d'une partie, `modules/realtime/arena.ts` désigne les participants (au moins une réponse,
sans abandon) et le gagnant ; `modules/duel-rewards` crédite à chacun, dans une transaction, la même
XP et, au premier duel du jour, un coffre, dans la limite quotidienne comptée par `duel_daily_rewards`
(clé primaire profil + jour ; au-delà : XP 0), et compte le duel sur le profil (`profiles.duel_games`,
`profiles.duel_wins` pour le gagnant — affiché « 3 victoires / 5 duels » sur la fiche du profil, sans
aucun classement public), puis le joueur
reçoit `arena:reward`. Barème : `ECONOMY.duel` ([ADR 0019](../adr/0019-economie.md)).
