import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { asc, eq } from 'drizzle-orm';
import { INSTALLED_APP_HEADER, type AdminUsage, type Profile } from '@epicademie/shared';
import { attempts, families, sessions } from '../../db/schema.ts';
import { createTestApp, profileInput } from '../../testing/harness.ts';
import { purgeDeviceCategories } from './purge.ts';

let t: Awaited<ReturnType<typeof createTestApp>>;
let profile: Profile;

beforeAll(async () => {
  t = await createTestApp({ today: '2026-11-20' });
});
afterAll(() => t.close());
beforeEach(async () => {
  await t.reset();
  profile = (await t.http.inject({ method: 'POST', url: '/api/v1/profiles', payload: profileInput() })).json<Profile>();
});

const PHONE = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) Chrome/126 Mobile Safari/537.36 marque-unique';
const DAY_MS = 86_400_000;
const ago = (days: number) => new Date(t.clock.now().getTime() - days * DAY_MS);

const start = (url: string, payload: object) =>
  t.http.inject({
    method: 'POST',
    url: `/api/v1${url}`,
    payload,
    headers: { 'user-agent': PHONE, [INSTALLED_APP_HEADER]: '1' },
  });
const training = () =>
  start('/sessions', {
    profileId: profile.id,
    mode: 'entrainement',
    subject: 'maths',
    chapterId: 'm5-calcul',
    skillId: null,
  });
const stored = () => t.database.db.select().from(sessions).orderBy(asc(sessions.startedAt));

const setting = (enabled: boolean) =>
  t.http.inject({ method: 'PUT', url: '/api/v1/family/usage-stats', payload: { enabled } });

/** Parties fictives : `finished` d'entre elles terminées après `seconds` secondes. */
async function games(
  n: number,
  { finished = n, seconds = 100, daysAgo = 1, deviceType = 'tablette' as const, mode = 'entrainement' as const } = {},
) {
  const startedAt = ago(daysAgo);
  return t.database.db
    .insert(sessions)
    .values(
      Array.from({ length: n }, (_, i) => ({
        profileId: profile.id,
        mode,
        subject: 'maths' as const,
        chapterId: 'm5-calcul',
        startedAt,
        finishedAt: i < finished ? new Date(startedAt.getTime() + seconds * 1000) : null,
        deviceType,
        deviceSystem: 'android' as const,
        deviceInstalled: false,
      })),
    )
    .returning({ id: sessions.id });
}

const report = async (days = '30') => (await t.operator().inject(`/api/v1/admin/usage/${days}`)).json<AdminUsage>();

describe('catégorie enregistrée à l’ouverture d’une partie', () => {
  it('entraînement, combat et évaluation ; jamais l’en-tête brut', async () => {
    expect((await training()).statusCode).toBe(201);
    expect((await start('/battles', { profileId: profile.id, chapterId: 'm5-calcul' })).statusCode).toBe(201);
    expect(
      (await start('/evaluations', { profileId: profile.id, subject: 'maths', kind: 'origines' })).statusCode,
    ).toBe(201);
    const rows = await stored();
    expect(rows.map((r) => r.mode).sort()).toEqual(['boss', 'entrainement', 'evaluation']);
    for (const row of rows) {
      expect(row).toMatchObject({ deviceType: 'telephone', deviceSystem: 'android', deviceInstalled: true });
    }
    expect(JSON.stringify(rows)).not.toContain('marque-unique');
  });

  it('opposition parentale : rien n’est enregistré, les catégories notées sont effacées', async () => {
    await training();
    expect((await t.http.inject('/api/v1/family/usage-stats')).json()).toEqual({ enabled: true });
    expect((await setting(false)).json()).toEqual({ enabled: false });
    await training();
    const rows = await stored();
    expect(rows).toHaveLength(2);
    for (const row of rows) {
      expect(row).toMatchObject({ deviceType: null, deviceSystem: null, deviceInstalled: null });
    }
    expect((await report()).byMode).toEqual([]);
    // Accord rendu : les nouvelles parties sont de nouveau catégorisées et comptées.
    await setting(true);
    await training();
    expect((await stored()).filter((r) => r.deviceType === 'telephone')).toHaveLength(1);
    expect((await report()).byMode).toHaveLength(1);
  });

  it('réglage réservé au parent, sans effet sur les autres familles', async () => {
    const other = await t.signup();
    await training();
    await t.as(other.cookie).inject({
      method: 'PUT',
      url: '/api/v1/family/usage-stats',
      payload: { enabled: false },
    });
    expect((await stored())[0]?.deviceType).toBe('telephone');
    expect((await t.http.inject('/api/v1/family/usage-stats')).json()).toEqual({ enabled: true });
    await t.http.inject({ method: 'POST', url: '/api/v1/auth/parent/lock' });
    expect((await setting(false)).statusCode).toBe(403);
    expect((await t.http.inject({ url: '/api/v1/family/usage-stats', headers: { cookie: '' } })).statusCode).toBe(401);
  });
});

describe('agrégats de l’administration', () => {
  it('réservés à l’équipe ; périodes 7, 30 ou 90 jours seulement', async () => {
    expect((await t.http.inject('/api/v1/admin/usage/30')).statusCode).toBe(403);
    expect((await t.operator().inject('/api/v1/admin/usage/31')).statusCode).toBe(400);
  });

  it('parties, temps, médiane, abandon et réussite ; aucune ligne par enfant', async () => {
    const [first] = await games(6, { finished: 5, seconds: 100 });
    await games(1, { seconds: 10 * 3600 });
    const rows = await t.database.db.select({ id: sessions.id }).from(sessions);
    await t.database.db.insert(attempts).values(
      rows.map((r) => ({
        sessionId: r.id,
        profileId: profile.id,
        skillId: 'm5-tables',
        level: 1,
        seed: 1,
        variant: false,
        response: {},
        correct: r.id !== first?.id,
        durationMs: 3000,
        xp: 0,
        createdAt: ago(1),
      })),
    );
    const res = await t.operator().inject('/api/v1/admin/usage/30');
    const usage = res.json<AdminUsage>();
    expect(usage.byDevice).toEqual([
      {
        key: 'tablette',
        games: 7,
        // 5 parties de 100 s et une de 10 h, comptée une heure.
        playSeconds: 4100,
        medianSeconds: 100,
        abandonRate: 1 / 7,
        successRate: 6 / 7,
      },
    ]);
    expect(usage.bySystem[0]).toMatchObject({ key: 'android', games: 7 });
    expect(usage.byInstall[0]).toMatchObject({ key: 'navigateur', games: 7 });
    expect(usage.byGrade[0]).toMatchObject({ key: '5e', games: 7, medianSeconds: 100 });
    expect(usage.byMode[0]).toMatchObject({ key: 'entrainement', games: 7 });
    expect(usage.bySubject[0]).toMatchObject({ key: 'maths', games: 7 });
    expect(usage.deviceMode).toEqual([{ device: 'tablette', mode: 'entrainement', games: 7 }]);
    expect(res.body).not.toContain(profile.id);
    expect(res.body).not.toContain(profile.name);
  });

  it('sous 5 parties, chaque chiffre est masqué (seuil appliqué par le serveur)', async () => {
    await games(4);
    await games(6, { finished: 4, mode: 'entrainement', deviceType: 'tablette', daysAgo: 20 });
    const week = await report('7');
    expect(week.byDevice).toEqual([
      { key: 'tablette', games: null, playSeconds: null, medianSeconds: null, abandonRate: null, successRate: null },
    ]);
    expect(week.deviceMode).toEqual([{ device: 'tablette', mode: 'entrainement', games: null }]);
    expect((await report('30')).byDevice[0]).toMatchObject({ games: 10 });
    await t.database.db.delete(sessions);
    // Assez de parties mais pas assez de parties terminées : durées masquées.
    await games(6, { finished: 4 });
    expect((await report()).byDevice[0]).toMatchObject({
      games: 6,
      playSeconds: null,
      medianSeconds: null,
      abandonRate: 2 / 6,
    });
  });

  it('période respectée ; parties sans catégorie comptées « non renseigné »', async () => {
    await games(5, { daysAgo: 40 });
    await games(5);
    await t.database.db.update(sessions).set({ deviceType: null, deviceSystem: null, deviceInstalled: null });
    expect((await report('30')).byDevice).toMatchObject([{ key: 'non-renseigne', games: 5 }]);
    expect((await report('90')).byInstall).toMatchObject([{ key: 'non-renseigne', games: 10 }]);
  });

  it('familles opposées exclues', async () => {
    await games(5);
    await t.database.db.update(families).set({ usageStats: false });
    const usage = await report();
    expect([...usage.byDevice, ...usage.byGrade, ...usage.deviceMode]).toEqual([]);
  });
});

describe('conservation', () => {
  it('catégorie effacée au-delà de 13 mois, parties conservées', async () => {
    const [old] = await games(1);
    const [recent] = await games(1);
    const at = (id: string | undefined, iso: string) =>
      t.database.db
        .update(sessions)
        .set({ startedAt: new Date(iso) })
        .where(eq(sessions.id, id ?? ''));
    await at(old?.id, '2025-10-19T12:00:00Z');
    await at(recent?.id, '2025-10-21T12:00:00Z');
    const now = new Date('2026-11-20T12:00:00Z');
    expect(await purgeDeviceCategories(t.database.db, now)).toBe(1);
    expect(await purgeDeviceCategories(t.database.db, now)).toBe(0);
    expect((await stored()).map((r) => [r.deviceType, r.deviceSystem, r.deviceInstalled])).toEqual([
      [null, null, null],
      ['tablette', 'android', false],
    ]);
  });
});
