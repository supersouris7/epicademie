# Observabilité

## Journaux

JSON sur la sortie standard (pino). Champs utiles : `level`, `time`, `requestId`, `req.method`,
`req.url`, `res.statusCode`, `responseTime`, `err`. Retrouver une requête signalée :
`docker compose logs epicademie | grep <requestId>`.

## Sondes (disponibilité)

- `GET /api/health` → `{ status: "ok", version }` : sonde de vivacité, le processus répond (même base coupée).
- `GET /api/ready` → idem si la base répond, sinon 503 `UNAVAILABLE` : sonde de disponibilité, à câbler
  sur le répartiteur (retirer l'instance) et sur le `HEALTHCHECK` du conteneur (`Dockerfile`, avec
  `restart: unless-stopped` dans `compose.yml` : redémarrage si la sonde échoue durablement).
- Les deux sondes ne sont jamais limitées en débit (`rateLimit: false`).

## Charge (scénario « rentrée »)

`apps/server/src/charge.test.ts` (`pnpm test charge.test.ts`) : 25 familles simultanées sur le vrai
serveur HTTP — inscription, création du profil, partie d'entraînement complète (démarrage, 5 réponses
corrigées par le serveur, fin avec XP/pièces). Critères d'acceptation : aucune réponse 4xx/5xx,
p95 < 1,5 s, `/api/ready` à 200 pendant la rafale. Le rapport (p50/p95/max, durée) est affiché en
JSON (préfixe `CHARGE`). Base embarquée en mémoire (PGlite) comme les tests ; en production, le pool
PostgreSQL (`DATABASE_POOL_MAX`) absorbe la même rafale.

## Métriques (`GET /api/metrics`, format Prometheus)

Exige `Authorization: Bearer $METRICS_TOKEN` ; **sans `METRICS_TOKEN` configuré, la route renvoie 404**
(métriques jamais publiques).

| Métrique                                   | Sens                                                           |
| ------------------------------------------ | -------------------------------------------------------------- |
| `epicademie_http_request_duration_seconds` | durée par `method`, `route`, `status`                          |
| `epicademie_online_players`                | joueurs connectés en temps réel                                |
| `epicademie_open_arenas`                   | arènes ouvertes                                                |
| `epicademie_open_rooms`                    | salles à code ouvertes                                         |
| `epicademie_open_duels`                    | duels ouverts (invitation, partie, bilan)                      |
| `epicademie_room_code_failures_total`      | entrées en salle refusées (hausse : recherche de codes)        |
| `epicademie_finished_games_total{kind}`    | parties terminées (arène : une par participant)                |
| `epicademie_errors_total{source}`          | erreurs signalées (serveur, navigateur, temps réel, processus) |
| `epicademie_rewards_total{currency}`       | pièces et diamant distribués en fin de partie                  |
| `epicademie_payments_total{status}`        | paiements clos (payée, échouée)                                |
| `process_*`, `nodejs_*`                    | mémoire, CPU, boucle d'événements                              |

Alertes conseillées : taux de 5xx > 1 % sur 5 min ; p95 de latence > 1 s ; `/api/ready` en
échec ; mémoire en hausse continue.

## Suivi d'erreurs

Par défaut, chaque erreur inattendue (serveur, temps réel, navigateur) est écrite dans les
journaux avec `report: true`. Pour un service externe : implémenter `ErrorReporter`
(`apps/server/src/core/observability/error-reporter.ts`) et le passer à `buildApp` dans
`main.ts`. Côté navigateur, les erreurs remontent par `POST /api/v1/telemetry/errors`.

## Console d'administration

Six rubriques (« Gestion du jeu ») : Vue d'ensemble, Signalements, Familles, Notions, Points faibles
et Technique (mode debug, erreurs, journal d'audit, anomalies). Chiffres et erreurs : voir
docs/adr/0022-pilotage.md ; accès par l'opérateur de la page de pilotage et comptes :
docs/adr/0033-administration-par-operateur.md ; rôles : 0036-roles-d-administration-oidc.md. Le journal des erreurs est en mémoire (il repart de
zéro au redémarrage) ; les journaux restent la référence. L'écran affiche un libellé français et
garde le message d'origine dans le détail.
