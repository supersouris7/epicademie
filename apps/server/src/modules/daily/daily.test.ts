import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import type {
  Daily,
  DailyChestResult,
  FamilyExport,
  FireCatchUp,
  PlayedDays,
  PlayedMonth,
  Profile,
  QuestId,
} from '@epicademie/shared';
import { addDays } from '@epicademie/engine';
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

describe('feu de la semaine', () => {
  const claim = async () =>
    (await t.http.inject({ method: 'POST', url: url('daily/fire/catch-up') })).json<FireCatchUp>();
  const openFire = () => t.http.inject({ method: 'POST', url: url('daily/fire/chest') });
  const see = (weeks: string[]) => t.http.inject({ method: 'POST', url: url('daily/fire/seen'), payload: { weeks } });
  /** Les `n` jours à partir de `first` (peu importe la consécutivité). */
  const run = (first: string, n: number) => Array.from({ length: n }, (_, i) => addDays(first, i));
  const playDays = async (...days: string[]) => {
    for (const day of days) await play({ at: new Date(`${day}T10:00:00Z`) });
  };
  const fire = async () => (await daily()).fire;
  const stepRows = () => t.database.db.select().from(fireSteps);

  it('les jours joués allument leur station, même non consécutifs ; le lundi remet à zéro', async () => {
    await playDays('2026-11-30', '2026-12-01', '2026-12-03');
    clock.set('2026-12-03');
    const f = await fire();
    expect(f.week).toBe('2026-11-30');
    expect(f.logs).toBe(3);
    expect(f.days.map((d) => [d.day, d.played])).toEqual([
      ['2026-11-30', true],
      ['2026-12-01', true],
      ['2026-12-02', false],
      ['2026-12-03', true],
      ['2026-12-04', false],
      ['2026-12-05', false],
      ['2026-12-06', false],
    ]);
    expect(f.steps).toEqual([
      { days: 2, granted: false, opened: true, item: null },
      { days: 4, granted: false, opened: false, item: null },
      { days: 7, granted: false, opened: true, item: null },
    ]);
    // Semaine suivante : plus rien.
    clock.set('2026-12-10');
    const next = await fire();
    expect(next.week).toBe('2026-12-07');
    expect(next.logs).toBe(0);
  });

  it('étape à 2 jours : 10 pièces attribuées d’office, une seule fois par semaine', async () => {
    await playDays('2026-11-30', '2026-12-02');
    clock.set('2026-12-02');
    const before = (await profile()).coins;
    const first = await claim();
    expect(first.steps).toEqual([{ week: '2026-11-30', days: 2 }]);
    expect((await profile()).coins).toBe(before + 10);
    expect((await fire()).steps[0]).toMatchObject({ days: 2, granted: true, item: null });
    // Rejouer le même jour ne redonne rien ; la semaine suivante, l'étape repart.
    expect((await claim()).steps).toEqual([]);
    expect((await profile()).coins).toBe(before + 10);
    await playDays('2026-12-07', '2026-12-08');
    clock.set('2026-12-08');
    expect((await claim()).steps).toEqual([{ week: '2026-12-07', days: 2 }]);
    expect((await profile()).coins).toBe(before + 20);
  });

  it('étape à 4 jours : coffre de flamme gagné, ouvert une seule fois par semaine, même en demandes simultanées', async () => {
    await playDays(...run('2026-11-30', 4));
    clock.set('2026-12-03');
    const before = await profile();
    // Attribué par le serveur (rattrapage compris), sans butin : le coffre attend l'appui du joueur.
    const claimed = await claim();
    expect(claimed.steps).toEqual([
      { week: '2026-11-30', days: 2 },
      { week: '2026-11-30', days: 4 },
    ]);
    expect(claimed.chests).toEqual([]);
    expect((await profile()).coins).toBe(before.coins + 10);
    expect((await fire()).steps[1]).toEqual({ days: 4, granted: true, opened: false, item: null });
    const results = await Promise.all([openFire(), openFire(), openFire()]);
    expect(results.map((r) => r.statusCode).toSorted()).toEqual([200, 409, 409]);
    const won = results.find((r) => r.statusCode === 200)?.json<DailyChestResult>();
    expect(won?.chest).toMatchObject({ startRarity: 'epique', from: 'Feu de la semaine' });
    expect(won?.chest.items.indice).toBeGreaterThanOrEqual(1);
    expect(won?.daily.fire.steps[1]).toEqual({ days: 4, granted: true, opened: true, item: null });
    const gained = won?.chest.coins ?? 0;
    expect((await profile()).coins).toBe(before.coins + 10 + gained);
    // Ouvert : il le reste, sans nouveau butin ; la semaine en cours ne se rouvre pas.
    expect((await openFire()).statusCode).toBe(409);
    await claim();
    expect((await profile()).coins).toBe(before.coins + 10 + gained);
  });

  it('un coffre de flamme non gagné ne s’ouvre pas', async () => {
    await playDays(...run('2026-11-30', 3));
    clock.set('2026-12-02');
    await daily();
    expect((await openFire()).statusCode).toBe(409);
    expect(await t.database.db.select().from(fireChests)).toHaveLength(0);
  });

  it('étape à 7 jours : un objet bonus ; sac plein, l’étape reste à attribuer (jamais perdue)', async () => {
    await playDays(...run('2026-11-30', 7));
    clock.set('2026-12-06');
    // Sac plein : pas d'objet bonus tant qu'il n'y a pas de place.
    await t.database.db
      .insert(inventory)
      .values([
        { profileId, item: 'bouclier', count: 9 },
        { profileId, item: 'soin', count: 9 },
        { profileId, item: 'indice', count: 9 },
      ])
      .onConflictDoUpdate({
        target: [inventory.profileId, inventory.item],
        set: { count: 9 },
      });
    expect((await claim()).steps).toEqual([
      { week: '2026-11-30', days: 2 },
      { week: '2026-11-30', days: 4 },
    ]);
    expect((await fire()).steps[2]).toMatchObject({ days: 7, granted: false });
    // Une place se libère : l'objet est attribué à la demande suivante.
    await t.database.db.update(inventory).set({ count: 8 }).where(eq(inventory.item, 'soin'));
    const claimed = await claim();
    expect(claimed.steps).toEqual([{ week: '2026-11-30', days: 7 }]);
    expect((await fire()).steps[2]).toMatchObject({ days: 7, granted: true, item: 'soin' });
    expect((await stepRows()).find((r) => r.days === 7)?.item).toBe('soin');
  });

  it('rattrapage : semaine passée au feu complet, le coffre s’ouvre d’office et est montré jusqu’à ce qu’il soit vu', async () => {
    await playDays(...run('2026-11-30', 4));
    clock.set('2026-12-10'); // semaine suivante
    const before = (await profile()).coins;
    const lost = await claim();
    // Semaines passées : étapes rattrapées et coffre de flamme ouvert d'office, jamais perdu.
    expect(lost.steps).toEqual([
      { week: '2026-11-30', days: 2 },
      { week: '2026-11-30', days: 4 },
    ]);
    expect(lost.weeks).toEqual(['2026-11-30']);
    expect(lost.chests).toHaveLength(1);
    expect(lost.chests[0]).toMatchObject({ startRarity: 'epique', from: 'Feu de la semaine' });
    expect((await profile()).coins).toBe(before + 10 + (lost.chests[0]?.coins ?? 0));
    // Réponse perdue : le coffre est revu jusqu'à ce qu'il soit marqué vu (les étapes, déjà attribuées, ne reviennent pas).
    const again = await claim();
    expect(again.chests).toEqual(lost.chests);
    expect(again.weeks).toEqual(lost.weeks);
    expect(again.steps).toEqual([]);
    expect((await see(['2026-11-30'])).statusCode).toBe(204);
    expect((await claim()).chests).toEqual([]);
    expect((await claim()).steps).toEqual([]);
    // La semaine en cours n'a pas de coffre à ouvrir d'office (la carte du jour est affichée avant).
    await daily();
    expect((await openFire()).statusCode).toBe(409);
  });

  it('un duel fait un jour joué', async () => {
    await playDays(...run('2026-11-30', 3));
    await t.database.db.insert(duelDailyRewards).values({ profileId, day: '2026-12-03' });
    clock.set('2026-12-03');
    await claim();
    expect((await stepRows()).map((r) => [r.week, r.days])).toEqual([
      ['2026-11-30', 2],
      ['2026-11-30', 4],
    ]);
  });

  it('les jours suivent le fuseau de la famille', async () => {
    await playDays('2026-12-01', '2026-12-02');
    // 23 h 30 UTC le 2 : déjà le 3 à Paris.
    await play({ at: new Date('2026-12-02T23:30:00Z') });
    // 22 h 30 UTC le 4 : encore le 4 à Paris.
    await play({ at: new Date('2026-12-04T22:30:00Z') });
    now = new Date('2026-12-04T22:45:00Z');
    const f = await fire();
    expect(f.week).toBe('2026-11-30');
    expect(f.logs).toBe(4);
    expect(f.days.find((d) => d.day === '2026-12-03')?.played).toBe(true);
    await claim();
    expect((await stepRows()).map((r) => r.days).toSorted()).toEqual([2, 4]);
    // 23 h 01 UTC : le 5 à Paris.
    now = new Date('2026-12-04T23:01:00Z');
    expect((await fire()).logs).toBe(4);
  });
});

describe('données de la famille', () => {
  it('réservées à la famille du profil', async () => {
    const other = t.as((await t.signup()).cookie);
    expect((await other.inject(url())).statusCode).toBe(404);
    expect((await other.inject({ method: 'POST', url: url('daily/chest') })).statusCode).toBe(404);
    expect((await other.inject({ method: 'POST', url: url('daily/fire/catch-up') })).statusCode).toBe(404);
    expect((await other.inject({ method: 'POST', url: url('daily/fire/chest') })).statusCode).toBe(404);
    const seen = { method: 'POST', url: url('daily/fire/seen'), payload: { weeks: ['2026-11-30'] } } as const;
    expect((await other.inject(seen)).statusCode).toBe(404);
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
