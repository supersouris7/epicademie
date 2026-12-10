import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { choiceOrder } from '@epicademie/content';
import type { CampusAnswerResult, CampusBuildingId, CampusSiteOpened, CampusState, Profile } from '@epicademie/shared';
import { campusSites, profiles, sessions } from '../../db/schema.ts';
import { createTestApp, profileInput } from '../../testing/harness.ts';

let t: Awaited<ReturnType<typeof createTestApp>>;
let profile: Profile;
/** Horloge pilotée par le test (fenêtre de limitation des mauvaises réponses du chantier). */
let nowMs = Date.parse('2026-12-10T10:00:00Z');
const clock = {
  today: () => '2026-12-10',
  now: () => new Date(nowMs),
  set: (day: string) => {
    nowMs = Date.parse(`${day}T10:00:00Z`);
  },
};

beforeAll(async () => {
  t = await createTestApp({ clock });
});
afterAll(() => t.close());
beforeEach(async () => {
  nowMs = Date.parse('2026-12-10T10:00:00Z');
  await t.reset();
  profile = (await t.http.inject({ method: 'POST', url: '/api/v1/profiles', payload: profileInput() })).json<Profile>();
});

const base = (id = profile.id) => `/api/v1/profiles/${id}/campus`;
const setCoins = (coins: number) => t.database.db.update(profiles).set({ coins }).where(eq(profiles.id, profile.id));
const post = (path: string, payload: object, id = profile.id, http = t.http) =>
  http.inject({ method: 'POST', url: `${base(id)}${path}`, payload });
const state = async (id = profile.id) => (await t.http.inject(base(id))).json<CampusState>();
const unlock = (building: CampusBuildingId, step: number, lane?: 'a' | 'b') =>
  post('/unlock', { building, step, lane });
const replay = (building: CampusBuildingId, step: number) => post('/replay', { building, step });
const reset = (building: CampusBuildingId) => post('/reset', { building });
const finishAGame = () =>
  t.database.db
    .insert(sessions)
    .values({ profileId: profile.id, mode: 'entrainement', subject: 'maths', chapterId: 'x', finishedAt: new Date() });
const building = (s: CampusState, id: CampusBuildingId) => {
  const b = s.buildings.find((x) => x.id === id);
  if (!b) throw new Error(id);
  return b;
};
const profileRow = async () => {
  const [row] = await t.database.db.select().from(profiles).where(eq(profiles.id, profile.id));
  if (!row) throw new Error('profil');
  return row;
};

/** Bonne réponse du chantier en cours, recalculée comme le serveur (la graine est en base : le client ne la connaît pas). */
async function rightChoice(id: CampusBuildingId, pid = profile.id): Promise<'a' | 'b' | 'c'> {
  const [site] = await t.database.db.select().from(campusSites).where(eq(campusSites.profileId, pid));
  if (site?.building !== id) throw new Error('aucun chantier');
  return (['a', 'b', 'c'] as const)[choiceOrder(site.seed, site.position).indexOf(0)] ?? 'a';
}
const answerRight = async (id: CampusBuildingId, position: number, pid = profile.id) =>
  post('/answer', { building: id, position, choice: await rightChoice(id, pid) }, pid);
async function answerWrong(id: CampusBuildingId, position: number, pid = profile.id) {
  const right = await rightChoice(id, pid);
  return post('/answer', { building: id, position, choice: right === 'a' ? 'b' : 'a' }, pid);
}
/** Termine le chantier en cours avec `errors` erreurs (une par question au plus). */
async function finish(id: CampusBuildingId, errors = 0): Promise<CampusAnswerResult> {
  let last: CampusAnswerResult | null = null;
  for (let position = 0; position < 3; position++) {
    if (position < errors) expect((await answerWrong(id, position)).statusCode).toBe(200);
    const res = await answerRight(id, position);
    expect(res.statusCode).toBe(200);
    last = res.json<CampusAnswerResult>();
  }
  if (!last?.done) throw new Error('chantier non terminé');
  return last;
}

describe('accès', () => {
  it('le Campus s’ouvre après la première partie', async () => {
    expect((await state()).available).toBe(false);
    expect((await unlock('nature', 1)).statusCode).toBe(409);
    await finishAGame();
    expect((await state()).available).toBe(true);
    expect((await unlock('nature', 1)).statusCode).toBe(200);
  });

  it('état initial : cinq bâtiments, 45 étoiles à gagner, 10 variantes à découvrir, aucune étape construite', async () => {
    const s = await state();
    expect(s.buildings.map((b) => b.id)).toEqual(['nature', 'energie', 'robots', 'maths', 'langues']);
    expect(s).toMatchObject({ starsMax: 45, collectionMax: 10, collected: 0, stars: 0 });
    expect(s.collection.every((v) => v.best === null)).toBe(true);
    expect(s.buildings.every((b) => b.level === 0 && b.lane === null && b.refund === null)).toBe(true);
  });

  it('une autre famille ne voit ni ne modifie ce profil (404 partout)', async () => {
    await finishAGame();
    const other = await t.signup();
    const http = t.as(other.cookie);
    expect((await http.inject(base())).statusCode).toBe(404);
    for (const [path, body] of [
      ['/unlock', { building: 'nature', step: 1 }],
      ['/replay', { building: 'nature', step: 1 }],
      ['/site', { building: 'nature' }],
      ['/answer', { building: 'nature', position: 0, choice: 'a' }],
      ['/reset', { building: 'nature' }],
    ] as const)
      expect((await post(path, body, profile.id, http)).statusCode, path).toBe(404);
    expect((await state()).buildings.every((b) => b.level === 0 && b.site === null)).toBe(true);
  });

  it('les entrées sont validées par des énumérations fermées', async () => {
    await finishAGame();
    expect((await unlock('nature', 4)).statusCode).toBe(400);
    expect((await unlock('nature', 0)).statusCode).toBe(400);
    expect((await post('/unlock', { building: 'jardin', step: 1 })).statusCode).toBe(400);
    expect((await post('/unlock', { building: 'nature', step: 2, lane: 'c' })).statusCode).toBe(400);
    expect((await post('/answer', { building: 'nature', position: 3, choice: 'a' })).statusCode).toBe(400);
    expect((await post('/answer', { building: 'nature', position: 0, choice: 'd' })).statusCode).toBe(400);
  });
});

describe('chantier', () => {
  beforeEach(async () => {
    await finishAGame();
  });

  it('la toute première étape est offerte, puis 30 pièces ; solde insuffisant : 409 sans rien changer', async () => {
    await setCoins(0);
    const first = (await unlock('nature', 1)).json<CampusSiteOpened>();
    expect(first.site).toMatchObject({
      building: 'nature',
      step: 1,
      lane: null,
      replay: false,
      position: 0,
      errors: 0,
    });
    expect(first.state.coins).toBe(0);
    expect(building(first.state, 'nature').root.state).toBe('build');
    await finish('nature');
    expect(building(await state(), 'nature').level).toBe(1);
    const refused = await unlock('maths', 1);
    expect(refused.statusCode).toBe(409);
    expect(refused.json<{ error: string }>().error).toContain('30');
    expect((await state()).buildings.every((b) => b.id === 'nature' || b.level === 0)).toBe(true);
    await setCoins(30);
    expect((await unlock('maths', 1)).json<CampusSiteOpened>().state.coins).toBe(0);
  });

  it('la question n’envoie ni la bonne réponse ni l’explication ; elle est reprise sans repayer', async () => {
    const opened = await unlock('energie', 1);
    const body = opened.body;
    expect(body).not.toMatch(/right|correct|why|explanation/i);
    const site = opened.json<CampusSiteOpened>().site;
    expect(site.question.choices.map((c) => c.id)).toEqual(['a', 'b', 'c']);
    expect(new Set(site.question.choices.map((c) => c.label)).size).toBe(3);
    const again = (await post('/site', { building: 'energie' })).json<CampusSiteOpened>();
    expect(again.site).toEqual(site);
    expect((await post('/site', { building: 'robots' })).statusCode).toBe(409);
  });

  it('une erreur explique et laisse la même question ; une réponse en double ou hors rang est refusée', async () => {
    await unlock('robots', 1);
    const miss = (await answerWrong('robots', 0)).json<CampusAnswerResult>();
    expect(miss).toMatchObject({ correct: false, position: 0, next: null, done: null });
    expect(miss.explanation.length).toBeGreaterThan(5);
    const ok = await answerRight('robots', 0);
    expect(ok.json<CampusAnswerResult>()).toMatchObject({ correct: true, position: 1 });
    expect(ok.json<CampusAnswerResult>().next?.choices).toHaveLength(3);
    expect((await post('/answer', { building: 'robots', position: 0, choice: 'a' })).statusCode).toBe(409);
    expect((await post('/answer', { building: 'robots', position: 2, choice: 'a' })).statusCode).toBe(409);
    expect((await post('/answer', { building: 'maths', position: 0, choice: 'a' })).statusCode).toBe(409);
  });

  it('étoiles 3 / 2 / 1 selon les erreurs', async () => {
    await setCoins(1000);
    await unlock('nature', 1);
    expect((await finish('nature', 0)).done?.stars).toBe(3);
    await replay('nature', 1);
    expect((await finish('nature', 1)).done?.stars).toBe(2);
    await replay('nature', 1);
    expect((await finish('nature', 3)).done?.stars).toBe(1);
    // Le meilleur résultat est gardé.
    expect(building(await state(), 'nature').stars).toEqual([3, 0, 0]);
  });
});

describe('arbre : étape 1, voie choisie pour de bon, étapes 2 et 3', () => {
  beforeEach(async () => {
    await finishAGame();
    await setCoins(1000);
    await unlock('energie', 1);
    await finish('energie');
  });

  it('jamais de saut ; avant le choix, les deux étapes 2 sont « à choisir »', async () => {
    const b = building(await state(), 'energie');
    expect(b.lanes.map((l) => l.nodes[0].state)).toEqual(['choice', 'choice']);
    expect((await unlock('energie', 3)).statusCode).toBe(409);
    expect((await unlock('energie', 2)).statusCode).toBe(409);
    expect((await unlock('energie', 1)).statusCode).toBe(409);
    expect((await unlock('robots', 2, 'a')).statusCode).toBe(409);
  });

  it('le choix paie 80 en une seule opération ; double clic : un seul débit', async () => {
    const [one, two] = await Promise.all([unlock('energie', 2, 'a'), unlock('energie', 2, 'a')]);
    expect([one.statusCode, two.statusCode]).toEqual([200, 200]);
    expect((await profileRow()).coins).toBe(920);
    const b = building(await state(), 'energie');
    expect(b).toMatchObject({ lane: 'a', level: 1, refund: 40 });
    expect(b.lanes.map((l) => l.status)).toEqual(['mine', 'closed']);
    expect(b.lanes.map((l) => l.nodes[0].state)).toEqual(['build', 'closed']);
  });

  it('l’autre voie est fermée : le serveur refuse toute action dessus (409)', async () => {
    await unlock('energie', 2, 'a');
    const closed = await unlock('energie', 2, 'b');
    expect(closed.statusCode).toBe(409);
    expect(closed.json<{ error: string }>().error).toContain('fermée');
    expect((await unlock('energie', 3, 'b')).statusCode).toBe(409);
    expect((await profileRow()).coins).toBe(920);
  });

  it('étape 3 : 150 pièces, badge et variante ajoutés une seule fois, rejouer met à jour le meilleur score', async () => {
    await unlock('energie', 2, 'b');
    await finish('energie');
    expect((await unlock('energie', 3)).statusCode).toBe(200);
    expect((await profileRow()).coins).toBe(1000 - 80 - 150);
    const done = await finish('energie', 1);
    expect(done.done).toMatchObject({ step: 3, lane: 'b', stars: 2, badge: 'Maître du vent', replay: false });
    let s = await state();
    expect(s).toMatchObject({ collected: 1, stars: 3 + 3 + 2 });
    expect(s.collection.find((v) => v.id === 'energie-b')?.best).toBe(8);
    expect(building(s, 'energie')).toMatchObject({ level: 3, golden: false });
    await replay('energie', 3);
    const again = await finish('energie', 0);
    expect(again.done).toMatchObject({ replay: true, badge: null, stars: 3 });
    s = await state();
    expect(s.collected).toBe(1);
    expect(s.collection.find((v) => v.id === 'energie-b')?.best).toBe(9);
    expect(building(s, 'energie').golden).toBe(true);
    expect((await profileRow()).coins).toBe(1000 - 230);
  });

  it('rejouer : gratuit, refusé sur une étape non construite ou pendant un chantier payé', async () => {
    await unlock('energie', 2, 'a');
    expect((await replay('energie', 1)).statusCode).toBe(409);
    await finish('energie');
    expect((await replay('energie', 3)).statusCode).toBe(409);
    const coins = (await profileRow()).coins;
    expect((await replay('energie', 2)).statusCode).toBe(200);
    expect(building(await state(), 'energie').site).toEqual({ step: 2, lane: 'a', replay: true });
    await finish('energie', 2);
    expect(building(await state(), 'energie')).toMatchObject({ level: 2, lane: 'a' });
    expect((await profileRow()).coins).toBe(coins);
  });
});

describe('recommencer l’arbre', () => {
  beforeEach(async () => {
    await finishAGame();
    await setCoins(1000);
    await unlock('maths', 1);
    await finish('maths');
  });

  it('sans voie choisie : rien à recommencer (409)', async () => {
    expect((await reset('maths')).statusCode).toBe(409);
    expect((await profileRow()).coins).toBe(1000);
  });

  it('étape 3 construite : retour à l’étape 1, moitié de 230 rendue, étoiles 2-3 à zéro, badge et collection gardés', async () => {
    await unlock('maths', 2, 'b');
    await finish('maths');
    await unlock('maths', 3);
    await finish('maths');
    expect((await profileRow()).coins).toBe(1000 - 230);
    const out = await reset('maths');
    expect(out.statusCode).toBe(200);
    const s = out.json<CampusState>();
    expect(s.coins).toBe(1000 - 230 + 115);
    expect(building(s, 'maths')).toMatchObject({ level: 1, lane: null, stars: [3, 0, 0], refund: null, site: null });
    expect(s.collection.find((v) => v.id === 'maths-b')?.best).toBe(9);
    expect(s.collected).toBe(1);
    expect(building(s, 'maths').lanes.map((l) => l.nodes[0].state)).toEqual(['choice', 'choice']);
    // On peut rechoisir la même voie, sans délai.
    expect((await unlock('maths', 2, 'b')).statusCode).toBe(200);
  });

  it('chantier payé non terminé : 40 rendues ; un deuxième « recommencer » n’est refusé et ne crédite rien', async () => {
    await unlock('maths', 2, 'a');
    expect((await profileRow()).coins).toBe(920);
    const [one, two] = await Promise.all([reset('maths'), reset('maths')]);
    expect([one.statusCode, two.statusCode].sort()).toEqual([200, 409]);
    expect((await profileRow()).coins).toBe(960);
    expect(building(await state(), 'maths').site).toBeNull();
    expect((await post('/site', { building: 'maths' })).statusCode).toBe(409);
  });

  it('le Campus ne crédite ni XP, ni diamants ; seules les pièces du remboursement', async () => {
    const before = await profileRow();
    await unlock('maths', 2, 'a');
    await finish('maths', 1);
    await reset('maths');
    const after = await profileRow();
    expect({ xp: after.xp, diamonds: after.diamonds }).toEqual({ xp: before.xp, diamonds: before.diamonds });
    expect(after.coins).toBe(before.coins - 80 + 40);
  });
});

describe('limitation de débit des mauvaises réponses', () => {
  beforeEach(async () => {
    await finishAGame();
    await unlock('nature', 1);
  });

  const siteErrors = async () => {
    const [site] = await t.database.db.select().from(campusSites).where(eq(campusSites.profileId, profile.id));
    return site?.errors;
  };

  it('au-delà de 10 mauvaises réponses par minute : 429 sans écriture ; une bonne réponse passe toujours', async () => {
    for (let i = 0; i < 10; i++) expect((await answerWrong('nature', 0)).statusCode).toBe(200);
    expect(await siteErrors()).toBe(10);
    const blocked = await answerWrong('nature', 0);
    expect(blocked.statusCode).toBe(429);
    expect(blocked.json<{ code: string }>().code).toBe('RATE_LIMITED');
    // L'écriture refusée n'a rien enregistré.
    expect(await siteErrors()).toBe(10);
    // Une bonne réponse n'est jamais limitée.
    expect((await answerRight('nature', 0)).statusCode).toBe(200);
  });

  it('la fenêtre passe : après 61 secondes, une mauvaise réponse est de nouveau acceptée', async () => {
    for (let i = 0; i < 10; i++) await answerWrong('nature', 0);
    expect((await answerWrong('nature', 0)).statusCode).toBe(429);
    nowMs += 61_000;
    expect((await answerWrong('nature', 0)).statusCode).toBe(200);
    expect(await siteErrors()).toBe(11);
  });

  it('la limite est par profil : un autre profil de la même famille n’est pas bloqué', async () => {
    for (let i = 0; i < 10; i++) await answerWrong('nature', 0);
    expect((await answerWrong('nature', 0)).statusCode).toBe(429);
    const other = (
      await t.http.inject({ method: 'POST', url: '/api/v1/profiles', payload: profileInput() })
    ).json<Profile>();
    await t.database.db
      .insert(sessions)
      .values({ profileId: other.id, mode: 'entrainement', subject: 'maths', chapterId: 'x', finishedAt: new Date() });
    expect((await post('/unlock', { building: 'nature', step: 1 }, other.id)).statusCode).toBe(200);
    expect((await answerWrong('nature', 0, other.id)).statusCode).toBe(200);
  });
});

describe('appels simultanés', () => {
  beforeEach(async () => {
    await finishAGame();
    await setCoins(1000);
  });

  it('deux réponses finales simultanées : une seule écriture (niveau et étoiles une fois, chantier supprimé)', async () => {
    await unlock('maths', 1);
    expect((await answerRight('maths', 0)).statusCode).toBe(200);
    expect((await answerRight('maths', 1)).statusCode).toBe(200);
    const [one, two] = await Promise.all([answerRight('maths', 2), answerRight('maths', 2)]);
    expect([one.statusCode, two.statusCode].sort()).toEqual([200, 409]);
    const b = building(await state(), 'maths');
    expect(b).toMatchObject({ level: 1, site: null });
    expect(b.stars).toEqual([3, 0, 0]);
  });

  it('deux débloque simultanés de la première étape (offerte) : un seul chantier, aucun débit', async () => {
    const before = (await profileRow()).coins;
    const [one, two] = await Promise.all([unlock('robots', 1), unlock('robots', 1)]);
    expect([one.statusCode, two.statusCode]).toEqual([200, 200]);
    expect((await profileRow()).coins).toBe(before);
    const sites = await t.database.db.select().from(campusSites).where(eq(campusSites.profileId, profile.id));
    expect(sites).toHaveLength(1);
  });
});
