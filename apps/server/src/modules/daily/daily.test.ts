import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import type {
  Daily,
  DailyChestResult,
  FamilyExport,
  PlayedDays,
  PlayedMonth,
  Profile,
  QuestId,
  StreakCatchUp,
} from '@epicademie/shared';
import { addDays } from '@epicademie/engine';
import { dayIn } from '../../core/clock.ts';
import {
  attempts,
  dailyQuests,
  duelDailyRewards,
  fireChests,
  fireSteps,
  medalRewards,
  sessions,
  skillStates,
  streakChests,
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
    // Tirage 0 : le coffre monte jusqu'au diamant ; l'API donne le départ (bronze) et la matière finale.
    expect(chest).toMatchObject({ startRarity: 'commun', rarity: 'legendaire', coins: 120 });
    expect(chest.items.indice).toBeGreaterThanOrEqual(1);
    expect(after.chest.opened).toBe(true);
    expect((await profile()).coins).toBe(before.coins + 120);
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

describe('jours joués (Espace parent)', () => {
  it('la semaine en cours et la précédente', async () => {
    for (const day of ['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-27']) {
      await play({ at: new Date(`${day}T10:00:00Z`) });
    }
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

describe('calendrier des activités', () => {
  const month = async (m: string) => (await t.http.inject(url(`daily/calendar/${m}`))).json<PlayedMonth>();

  it('les jours joués du mois demandé, jour du fuseau de la famille', async () => {
    await play({ at: new Date('2026-10-31T10:00:00Z') });
    await play({ at: new Date('2026-11-03T10:00:00Z') });
    await play({ at: new Date('2026-11-03T15:00:00Z') });
    await play({ at: new Date('2026-11-12T10:00:00Z') });
    // 23 h 30 UTC le 30 = 1er décembre à Paris.
    await play({ at: new Date('2026-11-30T23:30:00Z') });
    clock.set('2026-12-05');
    expect(await month('2026-11')).toEqual({
      today: '2026-12-05',
      month: '2026-11',
      days: ['2026-11-03', '2026-11-12'],
    });
    expect((await month('2026-12')).days).toEqual(['2026-12-01']);
    expect((await month('2027-03')).days).toEqual([]);
  });

  it('mois invalide refusé', async () => {
    expect((await t.http.inject(url('daily/calendar/2026-13'))).statusCode).toBe(400);
    expect((await t.http.inject(url('daily/calendar/novembre'))).statusCode).toBe(400);
  });
});

describe('série de feu', () => {
  const claim = async () =>
    (await t.http.inject({ method: 'POST', url: url('daily/streak/catch-up') })).json<StreakCatchUp>();
  const open = (days: number) => t.http.inject({ method: 'POST', url: url('daily/streak/open'), payload: { days } });
  const see = (keys: StreakCatchUp['keys']) =>
    t.http.inject({ method: 'POST', url: url('daily/streak/seen'), payload: { keys } });
  /** Les `n` jours d'affilée à partir de `first`. */
  const run = (first: string, n: number) => Array.from({ length: n }, (_, i) => addDays(first, i));
  const playDays = async (...days: string[]) => {
    for (const day of days) await play({ at: new Date(`${day}T10:00:00Z`) });
  };
  const streak = async () => (await daily()).streak;
  const rows = () => t.database.db.select().from(streakChests);

  it('jours consécutifs, sans remise à zéro le lundi', async () => {
    await playDays(...run('2026-12-04', 5));
    clock.set('2026-12-08');
    expect((await streak()).days).toBe(5);
    // Le lendemain pas encore joué : la série tient.
    clock.set('2026-12-09');
    expect((await streak()).days).toBe(5);
  });

  it('un jour manqué : zéro, puis reprise à 1 ; les coffres gagnés restent acquis', async () => {
    await playDays(...run('2026-12-01', 4));
    clock.set('2026-12-04');
    const coins = (await profile()).coins;
    // Gagné, pas encore ouvert : aucun butin.
    expect((await claim()).chests).toEqual([]);
    expect((await profile()).coins).toBe(coins);
    clock.set('2026-12-06');
    expect(await streak()).toEqual({
      days: 0,
      chests: [
        { days: 4, granted: false, opened: false },
        { days: 7, granted: false, opened: false },
      ],
    });
    // Le cycle est fini : le coffre non ouvert s'ouvre d'office, il n'est pas perdu.
    expect((await claim()).chests).toHaveLength(1);
    expect((await profile()).coins).toBe(coins + 120);
    await playDays('2026-12-06');
    expect((await streak()).days).toBe(1);
    await claim();
    expect((await profile()).coins).toBe(coins + 120);
    expect(await rows()).toHaveLength(1);
  });

  it('petit coffre au 4e jour : gagné sans butin, ouvert une seule fois, même en demandes simultanées', async () => {
    await playDays(...run('2026-12-01', 3));
    clock.set('2026-12-03');
    expect((await claim()).chests).toEqual([]);
    clock.set('2026-12-04');
    await playDays('2026-12-04');
    const before = await profile();
    for (const r of await Promise.all([claim(), claim(), claim()])) expect(r).toEqual({ chests: [], keys: [] });
    expect((await profile()).coins).toBe(before.coins);
    expect(await rows()).toHaveLength(1);
    expect((await streak()).chests).toEqual([
      { days: 4, granted: true, opened: false },
      { days: 7, granted: false, opened: false },
    ]);
    await daily();
    const results = await Promise.all([open(4), open(4), open(4)]);
    expect(results.map((r) => r.statusCode).toSorted()).toEqual([200, 409, 409]);
    const won = results.find((r) => r.statusCode === 200)?.json<DailyChestResult>();
    expect(won?.chest).toMatchObject({
      startRarity: 'rare',
      rarity: 'legendaire',
      coins: 120,
      from: 'Série quotidienne',
    });
    expect(won?.daily.streak.chests[0]).toEqual({ days: 4, granted: true, opened: true });
    expect((await profile()).coins).toBe(before.coins + 120);
    // Ouvert : il le reste d'une visite à l'autre, sans nouveau butin.
    expect((await open(4)).statusCode).toBe(409);
    await claim();
    expect((await streak()).chests[0]).toEqual({ days: 4, granted: true, opened: true });
    expect((await profile()).coins).toBe(before.coins + 120);
  });

  it('un coffre pas encore gagné ne s’ouvre pas', async () => {
    await playDays(...run('2026-12-01', 3));
    clock.set('2026-12-03');
    await claim();
    expect((await open(4)).statusCode).toBe(409);
    expect((await open(7)).statusCode).toBe(409);
    expect(await rows()).toHaveLength(0);
  });

  it('coffre d’or au 7e jour ; le 8e ouvre un nouveau cycle, avec de nouveau les deux coffres', async () => {
    await playDays(...run('2026-12-01', 7));
    clock.set('2026-12-07');
    const before = await profile();
    expect(await claim()).toEqual({ chests: [], keys: [] });
    expect((await profile()).coins).toBe(before.coins);
    // La carte du jour est affichée (quêtes tirées) avant d'appuyer sur le coffre.
    await daily();
    const small = (await open(4)).json<DailyChestResult>();
    const gold = (await open(7)).json<DailyChestResult>();
    expect([small.chest, gold.chest].map((c) => [c.startRarity, c.rarity, c.coins])).toEqual([
      ['rare', 'legendaire', 120],
      ['epique', 'legendaire', 120],
    ]);
    expect((await profile()).coins).toBe(before.coins + 240);
    await playDays('2026-12-08');
    clock.set('2026-12-08');
    expect(await streak()).toEqual({
      days: 8,
      chests: [
        { days: 4, granted: false, opened: false },
        { days: 7, granted: false, opened: false },
      ],
    });
    expect((await claim()).chests).toEqual([]);
    await playDays(...run('2026-12-09', 6));
    clock.set('2026-12-14');
    expect(await claim()).toEqual({ chests: [], keys: [] });
    expect(await rows()).toHaveLength(4);
    await daily();
    expect((await open(4)).statusCode).toBe(200);
    expect((await open(7)).statusCode).toBe(200);
    expect((await profile()).coins).toBe(before.coins + 480);
  });

  it('rattrapage : les coffres d’une série passée sont donnés à la connexion suivante, une fois', async () => {
    await playDays(...run('2026-12-01', 7));
    clock.set('2026-12-22');
    const before = await profile();
    expect((await claim()).chests).toHaveLength(2);
    expect((await claim()).chests).toHaveLength(2);
    expect((await profile()).coins).toBe(before.coins + 240);
    expect((await streak()).days).toBe(0);
  });

  it('réponse perdue : le butin est revu jusqu’à ce qu’il soit marqué vu', async () => {
    await playDays(...run('2026-12-01', 7));
    clock.set('2026-12-22');
    const lost = await claim();
    expect(await claim()).toEqual(lost);
    expect((await see(lost.keys.slice(0, 1))).statusCode).toBe(204);
    expect((await claim()).keys).toEqual(lost.keys.slice(1));
    await see(lost.keys);
    expect(await claim()).toEqual({ chests: [], keys: [] });
    expect(await rows()).toHaveLength(2);
  });

  it('un duel fait un jour joué', async () => {
    await playDays(...run('2026-12-01', 3));
    await t.database.db.insert(duelDailyRewards).values({ profileId, day: '2026-12-04' });
    clock.set('2026-12-04');
    await claim();
    expect((await rows()).map((r) => [r.cycle, r.days])).toEqual([['2026-12-01', 4]]);
  });

  it('les jours suivent le fuseau de la famille', async () => {
    await playDays(...run('2026-12-01', 2));
    // 23 h 30 UTC le 2 : déjà le 3 à Paris.
    await play({ at: new Date('2026-12-02T23:30:00Z') });
    // 22 h 30 UTC le 4 : encore le 4 à Paris.
    await play({ at: new Date('2026-12-04T22:30:00Z') });
    now = new Date('2026-12-04T22:45:00Z');
    expect((await streak()).days).toBe(4);
    await claim();
    expect(await rows()).toHaveLength(1);
    // 23 h 01 UTC : le 5 à Paris, pas encore joué ; puis le 6 : un jour manqué.
    now = new Date('2026-12-04T23:01:00Z');
    expect((await streak()).days).toBe(4);
    now = new Date('2026-12-05T23:01:00Z');
    expect((await streak()).days).toBe(0);
  });
});

describe('données de la famille', () => {
  it('réservées à la famille du profil', async () => {
    const other = t.as((await t.signup()).cookie);
    expect((await other.inject(url())).statusCode).toBe(404);
    expect((await other.inject({ method: 'POST', url: url('daily/chest') })).statusCode).toBe(404);
    expect((await other.inject({ method: 'POST', url: url('daily/streak/catch-up') })).statusCode).toBe(404);
    const keys = [{ cycle: '2026-11-30', days: 4 }];
    const seen = { method: 'POST', url: url('daily/streak/seen'), payload: { keys } } as const;
    expect((await other.inject(seen)).statusCode).toBe(404);
    const opening = { method: 'POST', url: url('daily/streak/open'), payload: { days: 4 } } as const;
    expect((await other.inject(opening)).statusCode).toBe(404);
    expect((await other.inject(url('played-days'))).statusCode).toBe(404);
    expect((await other.inject(url('daily/calendar/2026-11'))).statusCode).toBe(404);
  });

  it('exportées puis effacées avec le compte', async () => {
    await daily();
    await t.database.db.insert(fireChests).values({ profileId, week: '2026-11-30' });
    await t.database.db.insert(fireSteps).values({ profileId, week: '2026-11-30', days: 2 });
    await t.database.db.insert(streakChests).values({ profileId, cycle: '2026-11-30', days: 4 });
    const exported = (await t.http.inject('/api/v1/family/export')).json<FamilyExport>();
    expect(exported.progression.dailyQuests).toHaveLength(1);
    expect(exported.progression.fireChests).toHaveLength(1);
    expect(exported.progression.fireSteps).toHaveLength(1);
    expect(exported.progression.streakChests).toHaveLength(1);
    const erased = await t.http.inject({
      method: 'POST',
      url: '/api/v1/family/delete',
      payload: { confirmation: 'SUPPRIMER', password: TEST_PASSWORD },
    });
    expect(erased.statusCode).toBeLessThan(300);
    expect(await t.database.db.select().from(dailyQuests)).toEqual([]);
    expect(await t.database.db.select().from(fireChests)).toEqual([]);
    expect(await t.database.db.select().from(fireSteps)).toEqual([]);
    expect(await t.database.db.select().from(streakChests)).toEqual([]);
  });
});
