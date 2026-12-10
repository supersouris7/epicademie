import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import Fastify, { LogController, type FastifyInstance, type FastifyRequest } from 'fastify';
import fastifyStatic from '@fastify/static';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';
import { API_PREFIX } from '@epicademie/shared';
import type { ServerConfig } from './config.ts';
import type { Database } from './db/client.ts';
import { systemClock, type Clock } from './core/clock.ts';
import { systemRandom, type Random } from './core/random.ts';
import { detectLanAddress } from './core/lan.ts';
import { registerErrorHandling, send } from './core/http/errors.ts';
import { registerSecurity } from './core/http/security.ts';
import { registerOpenApi } from './core/http/openapi.ts';
import { logErrorReporter, type ErrorReporter } from './core/observability/error-reporter.ts';
import { withErrorJournal } from './core/observability/error-journal.ts';
import { createMetrics, instrumentHttp, type Metrics } from './core/observability/metrics.ts';
import { registerAuth } from './core/http/auth.ts';
import { brevoMailer, detachedMailer, noMailer, simulationMailer, type Mailer } from './core/mail/mailer.ts';
import { createGoogle, type Google } from './core/auth/google.ts';
import {
  accountsRoutes,
  createAccountsService,
  createOwnership,
  type AccountsService,
} from './modules/accounts/index.ts';
import { createProfilesService, profilesRoutes, type ProfilesService } from './modules/profiles/index.ts';
import { createLearningService, learningRoutes } from './modules/learning/index.ts';
import { dailyRoutes } from './modules/daily/index.ts';
import { createPedagogyService, pedagogyRoutes } from './modules/pedagogy/index.ts';
import { billingRoutes, createBillingService, type BillingService } from './modules/billing/index.ts';
import { createEvaluationService, evaluationRoutes } from './modules/evaluation/index.ts';
import { createTrainingService, trainingRoutes } from './modules/training/index.ts';
import { createDuelRewards, type DuelRewards } from './modules/duel-rewards/index.ts';
import { battlesRoutes, createBattlesService } from './modules/battles/index.ts';
import { createShopService, inventoryRoutes } from './modules/inventory/index.ts';
import { campusRoutes, createCampusService } from './modules/campus/index.ts';
import {
  adminAuthRoutes,
  adminRoutes,
  createAdminAuthService,
  createAdminService,
  createOidc,
} from './modules/admin/index.ts';
import { createInsightsService, insightsRoutes } from './modules/insights/index.ts';
import { createPresence, medalsReader, type Presence } from './modules/realtime/index.ts';
import { opsRoutes, systemRoutes } from './modules/system/index.ts';
import { createFriendsService, friendsRoutes, type FriendsService } from './modules/friends/index.ts';
import { createTelemetryService, telemetryRoutes } from './modules/telemetry/index.ts';
import { createUsageService, usageRoutes } from './modules/usage/index.ts';

/**
 * Racine de composition : construit l'application HTTP à partir de ses dépendances.
 *
 * Toutes les dépendances externes (base, horloge, hasard, suivi d'erreurs) sont injectées :
 * les tests passent une base éphémère, une horloge fixe et un hasard prévisible. Aucun module
 * ne lit l'environnement ni ne crée lui-même ses dépendances. Voir docs/architecture/serveur.md.
 */

export type AppConfig = Pick<
  ServerConfig,
  | 'env'
  | 'port'
  | 'webDir'
  | 'publicUrl'
  | 'logLevel'
  | 'trustProxy'
  | 'rateLimitMax'
  | 'authRateLimitMax'
  | 'metricsToken'
  | 'adminOperatorSecret'
  | 'adminOrigin'
  | 'adminRescueSecret'
  | 'adminSso'
  | 'apiDocs'
  | 'corsOrigins'
  | 'timeZone'
  | 'version'
  | 'cookieSecure'
  | 'sessionDays'
  | 'billing'
  | 'legal'
  | 'mail'
  | 'google'
  | 'recette'
  | 'passwordMinLength'
  | 'portalLogoutUrl'
  | 'portalLogin'
  | 'portalProxySecret'
>;

export interface AppDeps {
  readonly config: AppConfig;
  readonly database: Database;
  readonly clock?: Clock;
  readonly random?: Random;
  readonly presence?: Presence;
  readonly reporter?: ErrorReporter;
  readonly metrics?: Metrics;
  /** Envoi d'e-mails ; par défaut, journal sans contenu (aucun fournisseur configuré). */
  readonly mailer?: Mailer;
  /** Appels HTTP sortants (paiement, Brevo, Google, fournisseur d'identité) ; remplaçable en test. */
  readonly fetcher?: typeof fetch;
  /** Clés publiques de Google pour vérifier l'id_token ; remplaçables en test (aucun appel réseau). */
  readonly googleKeys?: Parameters<typeof createGoogle>[0]['keys'];
}

export interface App {
  readonly http: FastifyInstance;
  readonly presence: Presence;
  readonly metrics: Metrics;
  readonly reporter: ErrorReporter;
  readonly clock: Clock;
  readonly random: Random;
  readonly profiles: ProfilesService;
  readonly accounts: AccountsService;
  /** Résolu quand les e-mails détachés en cours sont partis (tests, arrêt propre). */
  readonly mailIdle: () => Promise<void>;
  readonly billing: BillingService;
  readonly duelRewards: DuelRewards;
  /** Médailles d'un joueur, pour le verrou du Duel. */
  readonly medalsOf: ReturnType<typeof medalsReader>;
  readonly friends: FriendsService;
}

/** Corps de requête maximal (les réponses d'exercice font quelques centaines d'octets). */
const BODY_LIMIT = 64 * 1024;

/** `/admin` et ses sous-adresses (avec ou sans paramètres). */
const ADMIN_PATH = /^\/admin(\/|\?|$)/;
/** `/rejoindre` : la page légère des invités du Quiz TV (rejoindre.html), sans le reste du jeu. */
const JOIN_PATH = /^\/rejoindre(\/|\?|$)/;

/** Requête telle que journalisée ; le retour du fournisseur d'identité n'y laisse ni code ni state. */
function requestForLog(request: FastifyRequest) {
  return {
    method: request.method,
    url: request.url.includes('/admin-auth/callback') ? request.url.split('?')[0] : request.url,
    host: request.host,
    remoteAddress: request.ip,
    remotePort: request.socket.remotePort,
  };
}

/** Service d'abonnement : métriques de l'entonnoir de conversion (commencé → payé) et des refus. */
function makeBillingService(
  deps: Pick<AppDeps, 'database' | 'config' | 'fetcher'> & {
    readonly clock: Clock;
    readonly appUrl: () => string;
    readonly metrics: Metrics;
  },
): BillingService {
  const { database, clock, config, fetcher, appUrl, metrics } = deps;
  return createBillingService({
    db: database.db,
    clock,
    config: config.billing,
    legal: config.legal,
    appUrl,
    fetcher,
    onSettled: (status) => metrics.payments.inc({ status }),
    onCheckout: () => metrics.billingCheckouts.inc(),
    onPremiumBlock: () => metrics.premiumBlocks.inc(),
  });
}

export async function buildApp(deps: AppDeps): Promise<App> {
  const { config, database } = deps;
  const http = Fastify({
    logger: {
      level: config.logLevel,
      // Jamais de secrets ni de cookies dans les journaux.
      redact: ['req.headers.authorization', 'req.headers.cookie', 'req.headers["set-cookie"]'],
      serializers: { req: requestForLog },
    },
    bodyLimit: BODY_LIMIT,
    // Nombre de proxys de confiance (nginx…) : l'IP client réelle vient de X-Forwarded-For.
    trustProxy: config.trustProxy > 0 ? (_address: string, hop: number) => hop < config.trustProxy : false,
    // Identifiant de requête : repris de l'en-tête x-request-id (proxy) ou généré.
    requestIdHeader: 'x-request-id',
    logController: new LogController({ requestIdLogLabel: 'requestId' }),
    genReqId: () => randomUUID(),
  });
  http.setValidatorCompiler(validatorCompiler);
  http.setSerializerCompiler(serializerCompiler);
  http.addHook('onSend', async (request, reply) => {
    reply.header('x-request-id', request.id);
  });

  const clock = deps.clock ?? systemClock(config.timeZone);
  const random = deps.random ?? systemRandom;
  const presence = deps.presence ?? createPresence();
  const metrics = deps.metrics ?? createMetrics();
  // Journal des erreurs récentes (administration) devant le suivi d'erreurs choisi.
  const reporter = withErrorJournal(deps.reporter ?? logErrorReporter(http.log), {
    now: () => clock.now(),
    counter: metrics.errors,
  });
  const rewarded = ({ coins, diamonds }: { coins: number; diamonds: number }) => {
    metrics.rewards.inc({ currency: 'pieces' }, coins);
    metrics.rewards.inc({ currency: 'diamant' }, diamonds);
  };
  /** Partie terminée : comptée par mode, avec la monnaie distribuée. */
  const finished = (kind: string) => (r: Parameters<typeof rewarded>[0]) => {
    metrics.finishedGames.inc({ kind });
    rewarded(r);
  };

  registerErrorHandling(http, reporter);
  instrumentHttp(http, metrics);
  await registerSecurity(http, { rateLimitMax: config.rateLimitMax, hsts: config.cookieSecure });
  await registerOpenApi(http, { ui: config.apiDocs, version: config.version });

  // Services métier (un par module), partagés par les routes HTTP et le temps réel.
  const { db } = database;
  // Amitiés validées ou retirées : la liste des connectés des deux joueurs change tout de suite.
  const friends = createFriendsService({
    db,
    clock,
    random,
    onChange: (ids) => {
      void Promise.all(ids.map(async (id) => presence.setFriends(id, await friends.activeIds(id))))
        .then(() => presence.changed())
        .catch((err: unknown) => reporter.capture(err, { source: 'server' }));
    },
  });
  const appUrl = () => config.publicUrl ?? `http://localhost:${config.port}`;
  const profiles = createProfilesService(db);
  // Envois détachés : le temps de réponse ne dépend pas du fournisseur d'e-mail.
  // Plateforme de test : aucun e-mail. Sans fournisseur (développement) : simulation journalisée.
  const baseMailer =
    deps.mailer ??
    (config.recette
      ? noMailer
      : config.mail.brevoApiKey
        ? brevoMailer({ apiKey: config.mail.brevoApiKey, from: config.mail.from, fetcher: deps.fetcher })
        : simulationMailer(http.log));
  const mailer = detachedMailer(baseMailer, http.log);
  const accounts = createAccountsService({
    db,
    clock,
    mailer,
    appUrl,
    sessionDays: config.sessionDays,
    recette: config.recette,
    passwordMinLength: config.passwordMinLength,
    portalLogin: config.portalLogin,
    createStudentProfile: (input, familyId) => profiles.createStudent(input, familyId),
    // `billing` est créé plus bas : résolu à l'appel, jamais à la construction.
    cancelPayments: (familyId) => billing.cancelPending(familyId),
  });
  const google: Google | null = config.google
    ? createGoogle({ ...config.google, fetcher: deps.fetcher, keys: deps.googleKeys })
    : null;
  const owns = createOwnership(db);
  const adminAuth = createAdminAuthService({ db, clock });
  // Connexion de l'équipe : configurée, elle remplace le secret historique de l'opérateur.
  const sso =
    config.adminSso && config.adminOrigin
      ? {
          origin: config.adminOrigin,
          rateLimitMax: config.authRateLimitMax,
          oidc: createOidc({
            ...config.adminSso,
            redirectUri: `${config.adminOrigin}${API_PREFIX}/admin-auth/callback`,
            fetcher: deps.fetcher,
          }),
        }
      : null;
  registerAuth(http, {
    resolve: (token) => accounts.resolve(token),
    allowedOrigins: config.corsOrigins,
    admin: {
      origin: config.adminOrigin,
      resolveSession: sso ? (token) => adminAuth.resolve(token) : null,
      operatorSecret: sso ? null : config.adminOperatorSecret,
      rescueSecret: config.adminRescueSecret,
      traceRescue: (admin, request) => adminAuth.traceRescue(admin, request),
    },
  });
  const training = createTrainingService({
    db,
    clock,
    random,
    timeZone: config.timeZone,
    onFinished: finished('entrainement'),
  });
  const evaluation = createEvaluationService({
    db,
    clock,
    random,
    timeZone: config.timeZone,
    onFinished: finished('evaluation'),
  });
  const duelRewards = createDuelRewards({ db, clock, random, onFinished: finished('arene') });
  const battles = createBattlesService({ db, clock, random, onFinished: finished('boss') });
  const shop = createShopService(db);
  const campus = createCampusService({ db, random, clock });
  const usage = createUsageService({ db, clock });
  const learning = createLearningService({ db, clock, timeZone: config.timeZone });
  const pedagogy = createPedagogyService({ db, clock });
  const billing = makeBillingService({ database, clock, config, fetcher: deps.fetcher, appUrl, metrics });

  await http.register(
    opsRoutes({ ping: () => database.ping(), metrics, metricsToken: config.metricsToken, version: config.version }),
    { prefix: '/api' },
  );
  await http.register(
    async (v1) => {
      await v1.register(
        systemRoutes({
          publicUrl: () => {
            const lan = detectLanAddress();
            return config.publicUrl ?? (lan ? `http://${lan}:${config.port}` : null);
          },
          onlineIds: (familyId) => presence.onlineIds(familyId),
          legal: config.legal,
        }),
      );
      await v1.register(
        accountsRoutes(
          accounts,
          {
            secure: config.cookieSecure,
            maxAgeDays: config.sessionDays,
            rateLimitMax: config.authRateLimitMax,
          },
          google,
          {
            recette: config.recette,
            passwordMinLength: config.passwordMinLength,
            portalLogoutUrl: config.portalLogoutUrl,
            portalSecret: config.portalLogin ? config.portalProxySecret : null,
          },
        ),
      );
      await v1.register(profilesRoutes(profiles, owns));
      await v1.register(trainingRoutes(training, owns, billing, usage));
      await v1.register(evaluationRoutes(evaluation, owns, usage));
      await v1.register(learningRoutes(learning, owns));
      await v1.register(dailyRoutes({ db, clock, random, config, billing, onChest: rewarded }, owns));
      await v1.register(pedagogyRoutes(pedagogy, owns));
      await v1.register(battlesRoutes(battles, owns, billing, usage));
      await v1.register(billingRoutes(billing, config.billing.stripeWebhookSecret));
      await v1.register(inventoryRoutes(shop, owns));
      await v1.register(campusRoutes(campus, owns));
      await v1.register(friendsRoutes(friends, owns));
      await v1.register(adminRoutes(createAdminService({ db, clock })));
      await v1.register(adminAuthRoutes(adminAuth, sso));
      await v1.register(insightsRoutes(createInsightsService({ db, clock }), () => reporter.recent()));
      await v1.register(usageRoutes(usage));
      await v1.register(telemetryRoutes(reporter, createTelemetryService({ db, clock })));
    },
    { prefix: API_PREFIX },
  );

  await registerWeb(http, config.webDir);
  return {
    http,
    presence,
    metrics,
    reporter,
    clock,
    random,
    profiles,
    accounts,
    billing,
    duelRewards,
    medalsOf: medalsReader(db),
    friends,
    mailIdle: mailer.idle,
  };
}

/**
 * Front buildé (production) : fichiers statiques et repli SPA (le jeu : index.html ; la console
 * `/admin` : admin.html ; les invités du Quiz TV : rejoindre.html). Les fichiers à empreinte (`-abcd1234.js`) sont mis en cache un an ; les
 * pages HTML jamais (nouvelle version visible immédiatement).
 */
const pageOf = (url: string) =>
  ADMIN_PATH.test(url) ? 'admin.html' : JOIN_PATH.test(url) ? 'rejoindre.html' : 'index.html';

async function registerWeb(http: FastifyInstance, webDir: string | null): Promise<void> {
  const hasWeb = webDir !== null && fs.existsSync(path.join(webDir, 'index.html'));
  if (hasWeb) {
    await http.register(fastifyStatic, {
      root: webDir,
      wildcard: false,
      // `.br` / `.gz` produits au build (apps/web/vite.config.ts) : envoyés selon `Accept-Encoding`.
      preCompressed: true,
      setHeaders: (res, sent) => {
        // Le fichier envoyé peut être sa version compressée (`x.js.br`) : on juge le fichier d'origine.
        const file = sent.replace(/\.(br|gz)$/, '');
        if (file.endsWith('.html')) res.header('cache-control', 'no-cache');
        else if (/-[\w-]{8,}\.(js|css)$/.test(file)) res.header('cache-control', 'public, max-age=31536000, immutable');
        else res.header('cache-control', 'public, max-age=86400');
      },
    });
  }
  http.setNotFoundHandler((request, reply) =>
    request.url.startsWith('/api/') || !hasWeb
      ? send(reply, request, 'NOT_FOUND', 'Route inconnue')
      : reply.type('text/html').header('cache-control', 'no-cache').sendFile(pageOf(request.url)),
  );
}
