import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import type {
  Daily,
  DailyChestResult,
  FamilyExport,
  FireChestCatchUp,
  PlayedDays,
  Profile,
  QuestId,
} from '@epicademie/shared';
import { dayIn } from '../../core/clock.ts';
import {
  attempts,
  dailyQuests,
  duelDailyRewards,
  fireChests,
  fireSteps,
  inventory,
  medalRewards,
  sessions,
  skillStates,
} from '../../db/schema.ts';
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

describe('coffre de flamme', () => {
  const openFire = () => t.http.inject({ method: 'POST', url: url('daily/fire-chest') });
  const catchUp = () => t.http.inject({ method: 'POST', url: url('daily/fire-chest/catch-up') });
  const caught = async () => (await catchUp()).json<FireChestCatchUp>().chests;
  const see = (weeks: string[]) =>
    t.http.inject({ method: 'POST', url: url('daily/fire-chest/seen'), payload: { weeks } });
  const playDays = async (...days: string[]) => {
    for (const day of days) await play({ at: new Date(`${day}T10:00:00Z`) });
  };
  const WEEK = ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03'];

  it('refusé tant que le feu n’est pas complet', async () => {
    clock.set('2026-12-03');
    expect((await openFire()).statusCode).toBe(409);
    await playDays(...WEEK.slice(0, 3));
    expect((await daily()).fireChest).toEqual({ ready: false, opened: false });
    expect((await openFire()).statusCode).toBe(409);
    expect(await caught()).toEqual([]);
  });

  it('un seul par semaine, même en demandes simultanées : 40 pièces et trois objets', async () => {
    clock.set('2026-12-03');
    await playDays(...WEEK);
    expect((await daily()).fireChest).toEqual({ ready: true, opened: false });
    const before = await profile();
    const results = await Promise.all([openFire(), openFire(), openFire(), catchUp()]);
    expect(
      results
        .slice(0, 3)
        .map((r) => r.statusCode)
        .toSorted(),
    ).toEqual([200, 409, 409]);
    // La semaine en cours n'est jamais ouverte d'office.
    expect(results[3].json<FireChestCatchUp>().chests).toEqual([]);
    const { chest, daily: after } = results.find((r) => r.statusCode === 200)!.json<DailyChestResult>();
    expect(chest).toMatchObject({ rarity: 'epique', coins: 40 });
    expect(Object.values(chest.items).reduce((a, b) => a + b, 0)).toBe(3);
    expect(after.fireChest).toEqual({ ready: true, opened: true });
    // 40 pièces du coffre, et 10 de l'étape des 2 jours attribuée par la demande de rattrapage.
    expect((await profile()).coins).toBe(before.coins + 50);
    // Un 5e jour joué n'en donne pas un autre ; ni le lundi suivant.
    clock.set('2026-12-06');
    await playDays('2026-12-06');
    expect((await openFire()).statusCode).toBe(409);
    clock.set('2026-12-07');
    expect(await caught()).toEqual([]);
    expect((await daily()).fireChest).toEqual({ ready: false, opened: false });
    expect(await t.database.db.select().from(fireChests)).toHaveLength(1);
  });

  it('rattrapage : non ouvert le dimanche soir, donné une seule fois à la connexion suivante', async () => {
    await playDays(...WEEK);
    // Deux semaines plus tard, la deuxième gagnée aussi.
    await playDays('2026-12-07', '2026-12-08', '2026-12-09');
    await t.database.db.insert(duelDailyRewards).values({ profileId, day: '2026-12-13' });
    clock.set('2026-12-15');
    const before = await profile();
    const results = await Promise.all([catchUp(), catchUp(), catchUp()]);
    expect(results.map((r) => r.statusCode)).toEqual([200, 200, 200]);
    // Tant qu'ils ne sont pas vus, chaque demande rend les deux mêmes ; ils ne sont donnés qu'une fois.
    for (const r of results) expect(r.json<FireChestCatchUp>().weeks).toEqual(['2026-11-30', '2026-12-07']);
    // Deux coffres de 40 pièces, et l'étape des 2 jours (10 pièces) de chacune des deux semaines.
    expect((await profile()).coins).toBe(before.coins + 100);
    await see(['2026-11-30', '2026-12-07']);
    expect(await caught()).toEqual([]);
    const rows = await t.database.db.select().from(fireChests);
    expect(rows.map((r) => r.week).toSorted()).toEqual(['2026-11-30', '2026-12-07']);
  });

  it('réponse perdue : le butin est revu à la demande suivante, jusqu’à ce qu’il soit marqué vu', async () => {
    await playDays(...WEEK);
    clock.set('2026-12-08');
    const before = await profile();
    const lost = (await catchUp()).json<FireChestCatchUp>();
    const again = (await catchUp()).json<FireChestCatchUp>();
    // Les étapes ne sont annoncées qu'à leur attribution ; le coffre, lui, tant qu'il n'est pas vu.
    expect(again).toEqual({ ...lost, steps: [] });
    expect(again.chests).toHaveLength(1);
    expect((await profile()).coins).toBe(before.coins + 50);
    expect((await see(again.weeks)).statusCode).toBe(204);
    expect(await caught()).toEqual([]);
    expect((await profile()).coins).toBe(before.coins + 50);
    expect(await t.database.db.select().from(fireChests)).toHaveLength(1);
  });

  it('ouvert par l’enfant : rien à revoir au rattrapage', async () => {
    clock.set('2026-12-03');
    await playDays(...WEEK);
    await daily();
    expect((await openFire()).statusCode).toBe(200);
    clock.set('2026-12-08');
    expect(await caught()).toEqual([]);
  });

  it('la semaine suit le fuseau de la famille : dimanche jusqu’à minuit à Paris', async () => {
    await playDays(...WEEK.slice(0, 3));
    // 22 h 30 UTC : encore dimanche à Paris, 4e jour de la semaine.
    now = new Date('2026-12-06T22:30:00Z');
    await play();
    expect((await daily()).fireChest).toEqual({ ready: true, opened: false });
    expect(await caught()).toEqual([]);
    // 23 h 01 UTC : lundi à Paris ; le coffre non ouvert est rattrapé.
    now = new Date('2026-12-06T23:01:00Z');
    expect((await daily()).fireChest).toEqual({ ready: false, opened: false });
    expect(await caught()).toHaveLength(1);
  });

  it('un jour joué le lundi à Paris (dimanche en UTC) compte pour la semaine suivante', async () => {
    await playDays(...WEEK.slice(0, 3));
    await play({ at: new Date('2026-12-06T23:30:00Z') });
    clock.set('2026-12-08');
    expect(await caught()).toEqual([]);
  });
});

describe('étapes du feu', () => {
  const claim = async () =>
    (await t.http.inject({ method: 'POST', url: url('daily/fire-chest/catch-up') })).json<FireChestCatchUp>();
  const playDays = async (...days: string[]) => {
    for (const day of days) await play({ at: new Date(`${day}T10:00:00Z`) });
  };
  const WEEK = ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06'];
  const bag = async () => {
    const rows = await t.database.db.select().from(inventory).where(eq(inventory.profileId, profileId));
    return rows.reduce((n, r) => n + r.count, 0);
  };

  it('2 jours : 10 pièces, une seule fois dans la semaine, même en demandes simultanées', async () => {
    await daily();
    await playDays(WEEK[0]!);
    expect((await claim()).steps).toEqual([]);
    clock.set(WEEK[1]!);
    await playDays(WEEK[1]!);
    const before = await profile();
    const results = await Promise.all([claim(), claim(), claim()]);
    expect(results.flatMap((r) => r.steps)).toEqual([{ week: '2026-11-30', days: 2 }]);
    expect((await profile()).coins).toBe(before.coins + 10);
    expect((await daily()).fireSteps).toEqual([
      { days: 2, granted: true, item: null },
      { days: 7, granted: false, item: null },
    ]);
    clock.set(WEEK[2]!);
    await playDays(WEEK[2]!);
    expect((await claim()).steps).toEqual([]);
    expect((await profile()).coins).toBe(before.coins + 10);
  });

  it('4 jours : le coffre de flamme reste à ouvrir par l’enfant, sans étape en double', async () => {
    clock.set(WEEK[3]!);
    await playDays(...WEEK.slice(0, 4));
    const result = await claim();
    expect(result.steps).toEqual([{ week: '2026-11-30', days: 2 }]);
    expect(result.chests).toEqual([]);
    expect((await daily()).fireChest).toEqual({ ready: true, opened: false });
  });

  it('7 jours : un objet bonus au sac, une seule fois', async () => {
    clock.set(WEEK[5]!);
    await playDays(...WEEK.slice(0, 6));
    expect((await claim()).steps.map((s) => s.days)).toEqual([2]);
    clock.set(WEEK[6]!);
    await playDays(WEEK[6]!);
    const before = await bag();
    expect((await claim()).steps).toEqual([{ week: '2026-11-30', days: 7 }]);
    expect(await bag()).toBe(before + 1);
    // Le hasard du test (0) tire le premier objet qui a une place.
    expect((await daily()).fireSteps[1]).toEqual({ days: 7, granted: true, item: 'bouclier' });
    expect((await claim()).steps).toEqual([]);
    expect(await bag()).toBe(before + 1);
  });

  it('rattrapage : les étapes des semaines passées ne sont jamais perdues, données une fois', async () => {
    await playDays(...WEEK);
    await playDays('2026-12-07', '2026-12-09');
    clock.set('2026-12-22');
    const before = await profile();
    const result = await claim();
    expect(result.steps).toEqual([
      { week: '2026-11-30', days: 2 },
      { week: '2026-11-30', days: 7 },
      { week: '2026-12-07', days: 2 },
    ]);
    // Deux fois 10 pièces, plus les 40 du coffre de flamme rattrapé.
    expect((await profile()).coins).toBe(before.coins + 60);
    expect((await claim()).steps).toEqual([]);
    expect(await t.database.db.select().from(fireSteps)).toHaveLength(3);
    expect((await daily()).fireSteps.every((s) => !s.granted)).toBe(true);
  });

  it('sac plein : l’objet bonus attend une place, puis il est donné', async () => {
    for (const item of ['bouclier', 'soin', 'indice'] as const) {
      await t.database.db
        .insert(inventory)
        .values({ profileId, item, count: 9 })
        .onConflictDoUpdate({ target: [inventory.profileId, inventory.item], set: { count: 9 } });
    }
    clock.set(WEEK[6]!);
    await playDays(...WEEK);
    expect((await claim()).steps.map((s) => s.days)).toEqual([2]);
    await t.database.db.update(inventory).set({ count: 8 }).where(eq(inventory.item, 'soin'));
    clock.set('2026-12-08');
    expect((await claim()).steps).toEqual([{ week: '2026-11-30', days: 7 }]);
    const [stored] = await t.database.db.select().from(fireSteps).where(eq(fireSteps.days, 7));
    expect(stored?.item).toBe('soin');
  });

  it('les jours suivent le fuseau de la famille', async () => {
    // 22 h 30 UTC dimanche : encore dimanche à Paris ; 23 h 30 : lundi, semaine suivante.
    await play({ at: new Date('2026-12-06T22:30:00Z') });
    await play({ at: new Date('2026-12-06T23:30:00Z') });
    clock.set('2026-12-07');
    expect((await claim()).steps).toEqual([]);
    now = new Date('2026-12-07T23:30:00Z'); // mardi à Paris
    await play();
    expect((await claim()).steps).toEqual([{ week: '2026-12-07', days: 2 }]);
  });
});

describe('données de la famille', () => {
  it('réservées à la famille du profil', async () => {
    const other = t.as((await t.signup()).cookie);
    expect((await other.inject(url())).statusCode).toBe(404);
    expect((await other.inject({ method: 'POST', url: url('daily/chest') })).statusCode).toBe(404);
    for (const path of ['daily/fire-chest', 'daily/fire-chest/catch-up']) {
      expect((await other.inject({ method: 'POST', url: url(path) })).statusCode).toBe(404);
    }
    const seen = { method: 'POST', url: url('daily/fire-chest/seen'), payload: { weeks: ['2026-11-30'] } } as const;
    expect((await other.inject(seen)).statusCode).toBe(404);
    expect((await other.inject(url('played-days'))).statusCode).toBe(404);
  });

  it('exportées puis effacées avec le compte', async () => {
    await daily();
    await t.database.db.insert(fireChests).values({ profileId, week: '2026-11-30' });
    await t.database.db.insert(fireSteps).values({ profileId, week: '2026-11-30', days: 2 });
    const exported = (await t.http.inject('/api/v1/family/export')).json<FamilyExport>();
    expect(exported.progression.dailyQuests).toHaveLength(1);
    expect(exported.progression.fireChests).toHaveLength(1);
    expect(exported.progression.fireSteps).toHaveLength(1);
    const erased = await t.http.inject({
      method: 'POST',
      url: '/api/v1/family/delete',
      payload: { confirmation: 'SUPPRIMER', password: TEST_PASSWORD },
    });
    expect(erased.statusCode).toBeLessThan(300);
    expect(await t.database.db.select().from(dailyQuests)).toEqual([]);
    expect(await t.database.db.select().from(fireChests)).toEqual([]);
    expect(await t.database.db.select().from(fireSteps)).toEqual([]);
  });
});
