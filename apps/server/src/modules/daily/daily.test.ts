import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import type { Daily, DailyChestResult, FamilyExport, PlayedDays, Profile, QuestId } from '@epicademie/shared';
import { dayIn } from '../../core/clock.ts';
import { attempts, dailyQuests, medalRewards, sessions, skillStates } from '../../db/schema.ts';
import { createTestApp, fixedRandom, profileInput, TEST_PASSWORD } from '../../testing/harness.ts';

/** Horloge réglable à l'instant près, jour découpé dans le fuseau de la famille. */
let now = new Date('2026-11-30T10:00:00Z');
const clock = {
  now: () => now,
  today: () => dayIn('Europe/Paris', now),
  set: (day: string) => void (now = new Date(`${day}T10:00:00Z`)),
};
let t: Awaited<ReturnType<typeof createTestApp>>;
let profileId: string;

beforeAll(async () => {
  t = await createTestApp({ clock, random: fixedRandom(0) });
});
afterAll(() => t.close());
beforeEach(async () => {
  await t.reset();
  clock.set('2026-11-30');
  const res = await t.http.inject({ method: 'POST', url: '/api/v1/profiles', payload: profileInput('Léa') });
  profileId = res.json<Profile>().id;
});

const url = (suffix = 'daily') => `/api/v1/profiles/${profileId}/${suffix}`;
const daily = async () => (await t.http.inject(url())).json<Daily>();
const openChest = () => t.http.inject({ method: 'POST', url: url('daily/chest') });
const profile = async () => (await t.http.inject('/api/v1/profiles')).json<Profile[]>()[0]!;

/** Une partie jouée à l'instant `at` (réponses justes, sans aide). */
async function play(p: { at?: Date; skills?: string[]; mode?: 'entrainement' | 'boss' } = {}) {
  const at = p.at ?? now;
  const skills = p.skills ?? ['m5-tables'];
  const [session] = await t.database.db
    .insert(sessions)
    .values({
      profileId,
      mode: p.mode ?? 'entrainement',
      subject: 'maths',
      chapterId: 'm5-calcul',
      startedAt: at,
      finishedAt: at,
      answered: skills.length,
    })
    .returning({ id: sessions.id });
  const sessionId = session!.id;
  await t.database.db.insert(attempts).values(
    skills.map((skillId, seed) => ({
      sessionId,
      profileId,
      skillId,
      level: 1,
      seed,
      variant: false,
      response: '1',
      correct: true,
      durationMs: 3000,
      xp: 10,
      createdAt: at,
    })),
  );
  return sessionId;
}

/** Remplit toutes les quêtes tirées aujourd'hui. */
async function completeQuests(medal: 'bronze' | 'argent' = 'bronze') {
  const quests = (await daily()).quests.map((q) => q.id);
  const sessionId = await play({ skills: Array.from({ length: 5 }, () => 'm5-tables') });
  const doers: Partial<Record<QuestId, () => Promise<unknown>>> = {
    medaille: () =>
      t.database.db.insert(medalRewards).values({ profileId, skillId: 'm5-tables', medal, sessionId, obtainedAt: now }),
    boss: () => play({ mode: 'boss' }),
  };
  for (const id of quests) await doers[id]?.();
}

describe('quêtes du jour', () => {
  it('trois quêtes tirées une fois par jour, aucune de durée, rien de fait au départ', async () => {
    const first = await daily();
    expect(first.day).toBe('2026-11-30');
    expect(first.quests).toHaveLength(3);
    expect(first.quests.every((q) => !q.done && q.count === 0)).toBe(true);
    expect(first.chest).toEqual({ ready: false, opened: false });
    await play();
    expect((await daily()).quests.map((q) => q.id)).toEqual(first.quests.map((q) => q.id));
  });

  it('aucune quête de révision, même avec des notions dues (aucun rappel côté enfant)', async () => {
    await t.database.db.insert(skillStates).values({ profileId, skillId: 'm5-tables', due: '2026-11-29', recent: [] });
    expect((await daily()).quests.map((q) => q.id)).toEqual(['seul', 'medaille', 'boss']);
  });

  it('cinq réponses trouvées seul : l’Indice et le second essai ne comptent pas', async () => {
    await daily();
    await play({ skills: Array.from({ length: 4 }, () => 'm5-tables') });
    await t.database.db.update(attempts).set({ hinted: true }).where(eq(attempts.seed, 0));
    const seul = (await daily()).quests.find((q) => q.id === 'seul');
    expect(seul).toMatchObject({ count: 3, target: 5, done: false });
  });
});

describe('coffre du jour', () => {
  it('refusé tant que les quêtes ne sont pas faites', async () => {
    expect((await openChest()).statusCode).toBe(409);
    await daily();
    expect((await openChest()).statusCode).toBe(409);
  });

  it('un seul par jour, même en demandes simultanées : 20 pièces et au moins 1 Indice', async () => {
    const before = await profile();
    await completeQuests();
    expect((await daily()).chest).toEqual({ ready: true, opened: false });
    const results = await Promise.all([openChest(), openChest(), openChest()]);
    expect(results.map((r) => r.statusCode).toSorted()).toEqual([200, 409, 409]);
    const { chest, daily: after } = results.find((r) => r.statusCode === 200)!.json<DailyChestResult>();
    expect(chest.coins).toBe(20);
    expect(chest.items.indice).toBeGreaterThanOrEqual(1);
    expect(after.chest.opened).toBe(true);
    expect((await profile()).coins).toBe(before.coins + 20);
    expect((await openChest()).statusCode).toBe(409);
  });

  it('le jour est celui du fuseau de la famille : un seul coffre de part et d’autre de minuit UTC', async () => {
    // Paris est à UTC+1 en hiver : le 30 finit à 23 h 00 UTC.
    now = new Date('2026-11-30T22:30:00Z');
    await completeQuests();
    expect((await openChest()).statusCode).toBe(200);
    // 22 h 59 UTC : toujours le 30 à Paris.
    now = new Date('2026-11-30T22:59:00Z');
    expect((await daily()).day).toBe('2026-11-30');
    expect((await openChest()).statusCode).toBe(409);
    // 23 h 01 UTC : 1er décembre à Paris ; nouvelles quêtes, rien de la veille n'est compté.
    now = new Date('2026-11-30T23:01:00Z');
    const next = await daily();
    expect(next.day).toBe('2026-12-01');
    expect(next.chest).toEqual({ ready: false, opened: false });
    expect(next.quests.every((q) => q.count === 0)).toBe(true);
    await completeQuests('argent');
    expect((await openChest()).statusCode).toBe(200);
    expect(await t.database.db.select().from(dailyQuests)).toHaveLength(2);
  });
});

describe('feu de la semaine et jours joués', () => {
  it('4 jours joués : feu complet ; le lundi, une semaine neuve et la précédente consultable', async () => {
    clock.set('2026-11-29'); // un dimanche
    for (const day of ['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-27']) {
      await play({ at: new Date(`${day}T10:00:00Z`) });
    }
    expect((await daily()).fire).toEqual({ logs: 4, goal: 4, complete: true });
    clock.set('2026-11-30');
    expect((await daily()).fire).toEqual({ logs: 0, goal: 4, complete: false });
    const days = (await t.http.inject(url('played-days'))).json<PlayedDays>();
    expect(days.week.filter((d) => d.played)).toEqual([]);
    expect(days.previousWeek.filter((d) => d.played).map((d) => d.day)).toEqual([
      '2026-11-23',
      '2026-11-24',
      '2026-11-25',
      '2026-11-27',
    ]);
  });
});

describe('données de la famille', () => {
  it('réservées à la famille du profil', async () => {
    const other = t.as((await t.signup()).cookie);
    expect((await other.inject(url())).statusCode).toBe(404);
    expect((await other.inject({ method: 'POST', url: url('daily/chest') })).statusCode).toBe(404);
    expect((await other.inject(url('played-days'))).statusCode).toBe(404);
  });

  it('exportées puis effacées avec le compte', async () => {
    await daily();
    const exported = (await t.http.inject('/api/v1/family/export')).json<FamilyExport>();
    expect(exported.progression.dailyQuests).toHaveLength(1);
    const erased = await t.http.inject({
      method: 'POST',
      url: '/api/v1/family/delete',
      payload: { confirmation: 'SUPPRIMER', password: TEST_PASSWORD },
    });
    expect(erased.statusCode).toBeLessThan(300);
    expect(await t.database.db.select().from(dailyQuests)).toEqual([]);
  });
});
