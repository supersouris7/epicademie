import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { createTestApp, profileInput, TEST_PASSWORD } from './testing/harness.ts';

/**
 * Scénario de charge « rentrée » (ticket pilotage #32) : des familles simultanées s'inscrivent,
 * créent un profil et jouent une partie d'entraînement complète sur le VRAI serveur HTTP
 * (démarrage de partie, réponses corrigées et notées par le serveur, fin de partie avec
 * XP/pièces) — le parcours qui concentre la rentrée.
 *
 * Base embarquée en mémoire (PGlite) comme les autres tests du serveur ; en production, un pool
 * PostgreSQL. Critères d'acceptation :
 * - aucune réponse 4xx/5xx (authentification et appartenance tenues sous la charge) ;
 * - p95 des requêtes < 1,5 s ;
 * - la sonde /api/ready répond 200 pendant la rafale (disponibilité).
 * Rapport JSON affiché (préfixe CHARGE) pour reprise dans docs/operations/observabilite.md.
 */

/** Familles simultanées (appareils connectés en même temps). */
const FAMILLES = 25;
/** Réponses par partie (le serveur régénère et corrige chacune). */
const REPONSES = 5;
/** p95 maximal accepté, en millisecondes. */
const P95_MAX_MS = 1500;
/** Requêtes du parcours d'une famille : inscription, profil, partie, réponses, fin. */
const REQUETES_PAR_FAMILLE = 3 + REPONSES + 1;

interface Mesure {
  readonly status: number;
  readonly ms: number;
  readonly setCookie: readonly string[];
  readonly body: unknown;
}

let t: Awaited<ReturnType<typeof createTestApp>>;
let base: string;

beforeAll(async () => {
  // Plateforme de test : inscription active dès la création (un aller-retour de moins).
  t = await createTestApp({ config: { recette: true } });
  await t.raw.listen({ port: 0, host: '127.0.0.1' });
  const { port } = t.raw.server.address() as AddressInfo;
  base = `http://127.0.0.1:${port}`;
});
afterAll(() => t.close());

/** Une requête HTTP mesurée (corps consommé pour libérer la connexion). */
async function appel(path: string, init: RequestInit = {}, cookie?: string): Promise<Mesure> {
  const headers = new Headers(init.headers);
  if (cookie) headers.set('cookie', cookie);
  const debut = performance.now();
  const res = await fetch(`${base}${path}`, { ...init, headers });
  const ms = performance.now() - debut;
  const texte = await res.text();
  let body: unknown;
  try {
    body = texte ? JSON.parse(texte) : null;
  } catch {
    body = texte;
  }
  return { status: res.status, ms, setCookie: res.headers.getSetCookie(), body };
}

const post = (body: unknown) =>
  ({ method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }) as RequestInit;

/** Le parcours d'une famille à la rentrée : inscription → profil → partie complète. */
async function uneFamille(i: number, mesures: Mesure[]): Promise<void> {
  const email = `parent${i}@charge.test`;
  const inscription = await appel('/api/v1/auth/signup', post({ email, password: TEST_PASSWORD }));
  mesures.push(inscription);
  if (inscription.status !== 201) throw new Error(`inscription ${i} : ${inscription.status}`);
  const cookie = inscription.setCookie.map((c) => c.split(';')[0]).join('; ');

  const profil = await appel('/api/v1/profiles', post(profileInput(`Joueur ${i}`)), cookie);
  mesures.push(profil);
  if (profil.status !== 201) throw new Error(`profil ${i} : ${profil.status}`);
  const profileId = (profil.body as { id: string }).id;

  const partie = await appel(
    '/api/v1/sessions',
    post({ profileId, mode: 'entrainement', subject: 'maths', chapterId: 'm5-calcul', skillId: 'm5-tables' }),
    cookie,
  );
  mesures.push(partie);
  if (partie.status !== 201) throw new Error(`partie ${i} : ${partie.status}`);
  const sessionId = (partie.body as { id: string }).id;

  // La réponse envoyée est volontairement fausse : le serveur fait le même travail (régénère,
  // corrige, met à jour la répétition espacée) qu'avec une bonne réponse.
  for (let seed = 1; seed <= REPONSES; seed++) {
    const reponse = await appel(
      `/api/v1/sessions/${sessionId}/answers`,
      post({
        skillId: 'm5-tables',
        level: 1,
        seed,
        variant: false,
        response: { kind: 'number', text: '-1' },
        durationMs: 1200,
      }),
      cookie,
    );
    mesures.push(reponse);
    if (reponse.status !== 200) throw new Error(`réponse ${i}/${seed} : ${reponse.status}`);
  }

  const fin = await appel(`/api/v1/sessions/${sessionId}/finish`, post({}), cookie);
  mesures.push(fin);
  if (fin.status !== 200) throw new Error(`fin ${i} : ${fin.status}`);
}

it('rentrée : familles simultanées, parties complètes, sondes tenues', { timeout: 90_000 }, async () => {
  const mesures: Mesure[] = [];
  const debut = performance.now();
  await Promise.all(Array.from({ length: FAMILLES }, (_, i) => uneFamille(i, mesures)));
  const rafaleMs = performance.now() - debut;

  // Disponibilité pendant la charge : les sondes ne sont pas limitées en débit et répondent.
  expect((await appel('/api/health')).status).toBe(200);
  expect((await appel('/api/ready')).status).toBe(200);

  const latences = mesures.map((m) => m.ms).sort((a, b) => a - b);
  const percentile = (q: number) => latences[Math.min(latences.length - 1, Math.floor(q * latences.length))] ?? 0;
  const p95 = percentile(0.95);
  const rapport = {
    familles: FAMILLES,
    requetes: mesures.length,
    p50: Math.round(percentile(0.5)),
    p95: Math.round(p95),
    max: Math.round(latences.at(-1) ?? 0),
    erreurs4xx5xx: mesures.filter((m) => m.status >= 400).length,
    dureeRafaleMs: Math.round(rafaleMs),
  };
  console.log(`CHARGE ${JSON.stringify(rapport)}`);

  expect(mesures).toHaveLength(FAMILLES * REQUETES_PAR_FAMILLE);
  // Critère : aucune erreur client ni serveur sous la charge (auth et appartenance tenues).
  expect(rapport.erreurs4xx5xx).toBe(0);
  // Critère : p95 < 1,5 s.
  expect(p95).toBeLessThan(P95_MAX_MS);
});
