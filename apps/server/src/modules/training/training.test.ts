import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { eq, sql } from 'drizzle-orm';
import { fmt, generate } from '@epicademie/content';
import { defiScore, ECONOMY, coinsForXp, referenceSecondsOf } from '@epicademie/engine';
import type {
  AnswerResult,
  BossOverview,
  DefiRecord,
  Profile,
  SessionSummary,
  SkillProgress,
} from '@epicademie/shared';
import { inventory, sessions, skillStates } from '../../db/schema.ts';
import { createTestApp } from '../../testing/harness.ts';

let t: Awaited<ReturnType<typeof createTestApp>>;
let app: Awaited<ReturnType<typeof createTestApp>>['http'];
let profileId: string;
/** Niveau de difficulté auquel les tests répondent (1 pour un joueur neuf). */
let level: 1 | 2 | 3 | 4 | 5 = 1;

beforeAll(async () => {
  t = await createTestApp({ today: '2026-11-16' });
  app = t.http;
});
afterAll(() => t.close());

beforeEach(async () => {
  await t.reset();
  level = 1;
  const res = await app.inject({
    method: 'POST',
    url: '/api/v1/profiles',
    payload: {
      name: 'Léa',
      avatar: { style: 'portrait', seed: '07' },
      gender: 'fille',
      birthDate: '2014-03-09',
      grade: '5e',
    },
  });
  profileId = res.json<Profile>().id;
});

/**
 * Notion déjà bien engagée au niveau `at` : la partie commence à ce niveau (ADR 0069) ; la médaille
 * acquise ne bouge pas. Les réponses suivantes se font à ce niveau.
 */
async function prime(at: 1 | 2 | 3 | 4 | 5) {
  level = at;
  const values = { stage: 0, due: null, recent: [true], bestLevel: at };
  await t.database.db
    .insert(skillStates)
    .values({ profileId, skillId: 'm5-tables', ...values })
    .onConflictDoUpdate({ target: [skillStates.profileId, skillStates.skillId], set: values });
}

const start = async (
  skillId: string | null = 'm5-tables',
  mode: 'entrainement' | 'chrono' | 'survie' = 'entrainement',
) =>
  (
    await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      payload: { profileId, mode, subject: 'maths', chapterId: 'm5-calcul', skillId },
    })
  ).json<{ id: string }>().id;

/** Répond juste (ou faux) à la question m5-tables niveau 1 de graine `seed`. */
async function answer(sessionId: string, seed: number, right: boolean, variant = false, attempt: 1 | 2 = 1) {
  const q = generate('m5-tables', level, seed);
  if (q.answer.kind !== 'number') throw new Error('attendu : nombre');
  const text = right ? fmt(q.answer.value) : '-1';
  const res = await app.inject({
    method: 'POST',
    url: `/api/v1/sessions/${sessionId}/answers`,
    payload: {
      skillId: 'm5-tables',
      level,
      seed,
      variant,
      response: { kind: 'number', text },
      durationMs: 2000,
      attempt,
    },
  });
  return res.json<AnswerResult>();
}

/** Pièces de tous les coffres d'un bilan. */
const coinsIn = (s: SessionSummary) => s.chests.reduce((sum, c) => sum + c.coins, 0);

describe('parties d’entraînement', () => {
  it('le serveur corrige lui-même les réponses', async () => {
    const id = await start();
    expect(await answer(id, 1, true)).toMatchObject({ correct: true, invalid: false });
    expect((await answer(id, 2, true)).xp).toBeGreaterThan(0);
    expect(await answer(id, 3, false)).toMatchObject({ correct: false, xp: 0 });
  });

  it('signale une saisie illisible sans la compter', async () => {
    const id = await start();
    const res = await app.inject({
      method: 'POST',
      url: `/api/v1/sessions/${id}/answers`,
      payload: {
        skillId: 'm5-tables',
        level: 1,
        seed: 1,
        variant: false,
        response: { kind: 'number', text: '3,,2' },
        durationMs: 1000,
      },
    });
    expect(res.json<AnswerResult>()).toEqual({ correct: false, invalid: true, xp: 0 });
  });

  it('série parfaite : XP, pièces, progression de la notion', async () => {
    await prime(5);
    const id = await start();
    for (let seed = 1; seed <= 5; seed++) await answer(id, seed, true);
    const summary = (await app.inject({ method: 'POST', url: `/api/v1/sessions/${id}/finish` })).json<SessionSummary>();
    expect(summary).toMatchObject({ regular: { answered: 5, correct: 5 }, scoreOn20: 20, perfect: true });
    expect(summary.skills).toEqual([
      {
        skillId: 'm5-tables',
        answered: 5,
        correct: 5,
        stageBefore: 0,
        stageAfter: 1,
        bestBefore: 0,
        bestAfter: 6, // sans-faute et sans aide : médaille de diamant
        due: '2026-11-18',
      },
    ]);
    const profile = (await app.inject(`/api/v1/profiles/${profileId}`)).json<Profile>();
    expect(profile.xp).toBe(summary.xpGained);
    // Les pièces viennent des coffres de médaille, jamais de l'XP.
    expect(summary.coinsGained).toBe(0);
    // 5 × 10 + bonus sans-faute 20 + bonus « Série autonome » 5 (aucun indice, ADR 0070).
    expect(summary.xpGained).toBe(5 * 10 + 20 + 5);
    expect(summary.autonomous).toBe(true);
    expect(profile.coins).toBe(coinsIn(summary));
    const skills = (await app.inject(`/api/v1/profiles/${profileId}/skills`)).json<SkillProgress[]>();
    expect(skills[0]).toMatchObject({ skillId: 'm5-tables', stage: 1, attempts: 5, correct: 5 });
  });

  it('série de 5 questions au total, variantes comprises : score sur les 5, variantes comptées à part', async () => {
    const id = await start();
    // 5 questions au total : 3 régulières ratées, les 2 premières remplacées par une variante juste.
    await answer(id, 1, false);
    await answer(id, 101, true, true);
    await answer(id, 2, false);
    await answer(id, 102, true, true);
    await answer(id, 3, false);
    const summary = (await app.inject({ method: 'POST', url: `/api/v1/sessions/${id}/finish` })).json<SessionSummary>();
    expect(summary.regular).toEqual({ answered: 3, correct: 0 });
    expect(summary.variants).toEqual({ answered: 2, correct: 2 });
    expect(summary.scoreOn20).toBe(8); // 2 justes sur les 5 questions de la série
    expect(summary.perfect).toBe(false);
    expect(summary.skills[0]).toMatchObject({ stageAfter: 0, due: '2026-11-17' });
  });

  it('médaille sur une série de 5 questions au total, variantes comprises', async () => {
    await prime(5);
    const id = await start();
    // 5 questions : 2 régulières ratées mais rattrapées au 2e essai, 2 variantes justes, 1 régulière juste.
    await answer(id, 1, false);
    await answer(id, 1, true, false, 2);
    await answer(id, 101, true, true);
    await answer(id, 2, false);
    await answer(id, 2, true, false, 2);
    await answer(id, 102, true, true);
    await answer(id, 3, true);
    const summary = await finish(id);
    expect(summary.regular).toEqual({ answered: 3, correct: 1 });
    expect(summary.variants).toEqual({ answered: 2, correct: 2 });
    // 5 questions trouvées sur 5 (les 2e essais comptent) : la série est réussie, la médaille est
    // attribuée — Or (5) au niveau 5 : les 2 rattrapages au 2e essai ne sont PAS des questions aidées
    // (ADR 0070, décision #142 : seul un indice demandé avant de répondre compte).
    expect(summary.skills[0]).toMatchObject({ bestAfter: 5 });
    expect((await app.inject(`/api/v1/profiles/${profileId}/skills`)).json<SkillProgress[]>()[0]).toMatchObject({
      best: 5,
    });
  });

  const hint = (id: string, seed: number, rank = 1, skillId = 'm5-tables') =>
    app.inject({
      method: 'POST',
      url: `/api/v1/sessions/${id}/hints`,
      payload: { skillId, level, seed, rank },
    });
  const finish = async (id: string) =>
    (await app.inject({ method: 'POST', url: `/api/v1/sessions/${id}/finish` })).json<SessionSummary>();
  const bag = async () => (await app.inject(`/api/v1/profiles/${profileId}/bosses`)).json<BossOverview>().inventory;
  const setHints = (count: number) =>
    t.database.db.update(inventory).set({ count }).where(eq(inventory.profileId, profileId));

  it('indice : quota de 3 par série, 1 par question, aucun objet consommé ; redemandé, il ne compte pas deux fois', async () => {
    const id = await start();
    expect(await bag()).toEqual({ bouclier: 0, soin: 0, indice: 5 });
    for (let seed = 1; seed <= 5; seed++) await answer(id, seed, true);
    expect((await hint(id, 6)).json()).toEqual({ remaining: 2, level: 1 });
    // Bulle rouverte, double appui : rien de plus.
    expect((await hint(id, 6)).json()).toEqual({ remaining: 2, level: 1 });
    // Un seul indice par question : le rang 2 est refusé.
    expect((await hint(id, 6, 2)).statusCode).toBe(409);
    expect((await hint(id, 7, 2)).statusCode).toBe(409);
    expect((await hint(id, 7)).json()).toEqual({ remaining: 1, level: 1 });
    expect((await hint(id, 8)).json()).toEqual({ remaining: 0, level: 1 });
    // 4e indice de la série : refusé (409), message positif.
    const fourth = await hint(id, 9);
    expect(fourth.statusCode).toBe(409);
    expect(fourth.body).toContain('tes 3 indices');
    // Aucun objet du sac n'a été consommé.
    expect((await bag()).indice).toBe(5);
    const [row] = await t.database.db.select().from(sessions).where(eq(sessions.id, id));
    expect(row?.hints).toHaveLength(3);
    // Bonne réponse avec indice : 50 % d'XP (5), ni série ni vitesse.
    expect((await answer(id, 6, true)).xp).toBe(5);
    // Après la réponse, plus d'indice.
    expect((await hint(id, 6, 1)).statusCode).toBe(409);
  });

  it('aucune aide dans les défis ni à l’évaluation : 409, aucun objet consommé', async () => {
    for (const mode of ['survie', 'chrono'] as const) {
      expect((await hint(await start('m5-tables', mode), 1)).statusCode).toBe(409);
    }
    expect((await bag()).indice).toBe(5);
  });

  it('la partie annonce le quota d’indices de la série (3), quel que soit le sac', async () => {
    await setHints(2);
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      payload: { profileId, mode: 'entrainement', subject: 'maths', chapterId: 'm5-calcul', skillId: null },
    });
    expect(res.json()).toMatchObject({ hints: 3 });
  });

  /** Série de 5 : les graines de `missed` sont fausses, rattrapées au 2e essai si `retry`. */
  const series = async (o: { missed?: number[]; retry?: boolean; hints?: number } = {}) => {
    await prime(5);
    const id = await start();
    for (let seed = 1; seed <= 5; seed++) {
      if (seed <= (o.hints ?? 0)) await hint(id, seed);
      const miss = o.missed?.includes(seed) ?? false;
      await answer(id, seed, !miss);
      if (miss && o.retry) await answer(id, seed, true, false, 2);
    }
    return finish(id);
  };
  const me = async () => (await app.inject(`/api/v1/profiles/${profileId}`)).json<Profile>();

  it('questions rattrapées au 2e essai : 5 XP chacune, pas comptées comme aidées (#142) → Or', async () => {
    // Erreurs non consécutives : le niveau ne descend pas.
    const three = await series({ missed: [1, 3, 5], retry: true });
    expect(three.skills[0]).toMatchObject({ bestAfter: 5 });
    expect(three.xpGained).toBe(2 * 10 + 3 * 5 + 5); // +5 « Série autonome » (0 indice)
    const one = await series({ missed: [1], retry: true });
    expect(one.skills[0]).toMatchObject({ bestAfter: 5 });
    expect(one).toMatchObject({ coinsGained: 0, chests: [] });
    expect((await me()).coins).toBe(0);
  });

  it('Or : au plus 1 question aidée (indice demandé) ; ≥2 indices : Argent ; sans aide : Diamant', async () => {
    // 2 indices demandés : plus l'Or (Argent). Une médaille gagnée n'est jamais perdue : on
    // monte ensuite, jamais on ne redescend.
    expect((await series({ hints: 2 })).skills[0]).toMatchObject({ bestAfter: 4 });
    // 1 indice + 1 rattrapée : une seule aidée (#142) → Or.
    expect((await series({ hints: 1, missed: [3], retry: true })).skills[0]).toMatchObject({ bestAfter: 5 });
    expect((await series({ hints: 1 })).skills[0]).toMatchObject({ bestAfter: 5 });
    expect((await series()).skills[0]).toMatchObject({ bestAfter: 6 });
  });

  it('indice demandé : 50 % d’XP sur la question, pas de bonus « Série autonome »', async () => {
    const s = await series({ hints: 1 });
    // 4 × 10 + 1 × 5 (indice) + 20 sans-faute ; pas de +5 autonome.
    expect(s.xpGained).toBe(4 * 10 + 5 + 20);
    expect(s.autonomous).toBe(false);
  });

  it('« Je n’ai pas compris » : jamais une erreur, la notion repasse à revoir demain', async () => {
    await prime(5);
    const id = await start();
    for (let seed = 1; seed <= 5; seed++) await answer(id, seed, true);
    await app.inject({ method: 'POST', url: `/api/v1/sessions/${id}/confused`, payload: { skillId: 'm5-tables' } });
    expect((await finish(id)).skills[0]).toMatchObject({ stageAfter: 1, due: '2026-11-17' });
  });

  it('question rattrapée au 2e essai : série réussie avec aide (or) ; un diamant gagné reste', async () => {
    await prime(5);
    const play = async (miss: boolean) => {
      const id = await start();
      for (let seed = 1; seed <= 5; seed++) {
        await answer(id, seed, !(miss && seed === 2));
        if (miss && seed === 2) await answer(id, seed, true, false, 2);
      }
      return (await app.inject({ method: 'POST', url: `/api/v1/sessions/${id}/finish` })).json<SessionSummary>();
    };
    expect((await play(true)).skills[0]).toMatchObject({ bestAfter: 5 });
    expect((await play(false)).skills[0]).toMatchObject({ bestBefore: 5, bestAfter: 6 });
    expect((await play(true)).skills[0]).toMatchObject({ bestBefore: 6, bestAfter: 6 });
  });

  it('médailles par difficulté : joueur neuf au niveau 1 : aucune médaille ; le niveau annoncé par l’appareil ne compte pas', async () => {
    const fresh = await start();
    for (let seed = 1; seed <= 5; seed++) await answer(fresh, seed, true);
    expect((await finish(fresh)).skills[0]).toMatchObject({ bestBefore: 0, bestAfter: 0 });
    expect((await app.inject(`/api/v1/profiles/${profileId}/skills`)).json<SkillProgress[]>()[0]).toMatchObject({
      best: 0,
      bestLevel: 1,
    });
    // Un appareil qui annonce le niveau 3 d'emblée : rejoué côté serveur, le niveau ne peut monter que
    // comme la série l'autorise (1, 1, puis 2) : Bronze au mieux, jamais l'Or ni le Diamant.
    await t.reset();
    const again = await app.inject({
      method: 'POST',
      url: '/api/v1/profiles',
      payload: {
        name: 'Zoé',
        avatar: { style: 'portrait', seed: '07' },
        gender: 'fille',
        birthDate: '2014-03-09',
        grade: '5e',
      },
    });
    profileId = again.json<Profile>().id;
    level = 3;
    const cheat = await start();
    for (let seed = 1; seed <= 5; seed++) await answer(cheat, seed, true);
    expect((await finish(cheat)).skills[0]).toMatchObject({ bestAfter: 3 });
  });

  it('médailles par difficulté : le niveau monte dans la série (1, 1, 2, 2, 2) : Bronze, niveau 2 enregistré', async () => {
    const id = await start();
    for (const [seed, at] of [
      [1, 1],
      [2, 1],
      [3, 2],
      [4, 2],
      [5, 2],
    ] as const) {
      level = at;
      await answer(id, seed, true);
    }
    expect((await finish(id)).skills[0]).toMatchObject({ bestAfter: 3 });
    expect((await app.inject(`/api/v1/profiles/${profileId}/skills`)).json<SkillProgress[]>()[0]).toMatchObject({
      best: 3,
      bestLevel: 2,
    });
  });

  it('médailles par difficulté : un ancien Diamant reste Diamant, une série plus facile ne baisse rien', async () => {
    await t.database.db.insert(skillStates).values({ profileId, skillId: 'm5-tables', recent: [true], bestSeries: 6 });
    const id = await start();
    for (let seed = 1; seed <= 5; seed++) await answer(id, seed, true);
    expect((await finish(id)).skills[0]).toMatchObject({ bestBefore: 6, bestAfter: 6 });
  });

  it('médailles par difficulté : une série ratée (moins de 80 %) ne donne aucune médaille', async () => {
    await prime(5);
    const id = await start();
    for (let seed = 1; seed <= 5; seed++) await answer(id, seed, seed <= 3);
    expect((await finish(id)).skills[0]).toMatchObject({ bestAfter: 0 });
  });

  it('défis : coffre selon le score et bonus d’XP de fin (Survie : 5 bonnes réponses = coffre commun)', async () => {
    const few = await start('m5-tables', 'survie');
    for (let seed = 1; seed <= 4; seed++) await answer(few, seed, true);
    const none = (await app.inject({ method: 'POST', url: `/api/v1/sessions/${few}/finish` })).json<SessionSummary>();
    expect(none.chest).toBeNull();

    const id = await start('m5-tables', 'survie');
    let perAnswer = 0;
    for (let seed = 1; seed <= 6; seed++) perAnswer += (await answer(id, seed, true)).xp;
    await answer(id, 7, false);
    const got = (await app.inject({ method: 'POST', url: `/api/v1/sessions/${id}/finish` })).json<SessionSummary>();
    expect(got.chests.map((c) => c.rarity)).toEqual(['commun']);
    expect(got.xpGained).toBe(Math.min(100, perAnswer + 12));
  });

  const records = async () => (await app.inject(`/api/v1/profiles/${profileId}/defi-records`)).json<DefiRecord[]>();
  const survive = async (right: number, extra: Record<string, unknown> = {}) => {
    const id = (
      await app.inject({
        method: 'POST',
        url: '/api/v1/sessions',
        payload: { profileId, mode: 'survie', subject: 'maths', chapterId: 'm5-calcul', skillId: null, ...extra },
      })
    ).json<{ id: string }>().id;
    for (let seed = 1; seed <= right; seed++) await answer(id, seed, true);
    return finish(id);
  };

  it('défi : un record gagné avec une question rattrapée au 2e essai ne donne pas de coffre (ADR 0070)', async () => {
    const id = await start('m5-tables', 'survie');
    for (let seed = 1; seed <= 5; seed++) await answer(id, seed, true);
    // 6e question : 1re réponse fausse, rattrapée au 2e essai (0 XP en défi, enregistré « avec aide »).
    await answer(id, 6, false);
    expect((await answer(id, 6, true, false, 2)).xp).toBe(0);
    const got = await finish(id);
    expect(got.defi).toMatchObject({ record: true });
    // 2e essai ne compte pas pour le coffre : record acquis, mais aucun coffre.
    expect(got.chest).toBeNull();
    expect(got.chests).toEqual([]);
    // Sans 2e essai, le record donne bien son coffre (le coffre du jour n'a pas été ouvert).
    const clean = await start('m5-tables', 'survie');
    for (let seed = 1; seed <= 6; seed++) await answer(clean, seed, true);
    expect((await finish(clean)).chest).not.toBeNull();
  });

  it('défis : XP plafonnée par partie ; un seul coffre complet par jour, tenu par le serveur', async () => {
    const first = await survive(12);
    expect(first.xpGained).toBe(100);
    expect(first.defi).toMatchObject({ previousBest: 0, record: true });
    expect(first.defi?.dailyChestDone ?? false).toBe(false);
    expect(first.chest).not.toBeNull();
    const best = first.defi?.points ?? 0;
    expect(best).toBeGreaterThan(0);
    expect(await records()).toEqual([{ mode: 'survie', subject: 'maths', grade: '5e', points: best }]);

    // Même score : pas un nouveau record, pas de coffre.
    const same = await survive(12);
    expect(same.defi).toEqual({ points: best, previousBest: best, record: false });
    expect(same.chest).toBeNull();

    // Nouveau record le même jour : le coffre du jour est déjà ouvert, pièces seules à la place.
    const better = await survive(15);
    expect(better.defi?.record).toBe(true);
    expect(better.defi?.dailyChestDone).toBe(true);
    expect(better.chest).toBeNull();
    expect(better.chests).toEqual([]);
    // 15 bonnes réponses en Survie = coffre épique (65 pièces) : les pièces seules du coffre.
    expect(better.coinsGained).toBe(coinsForXp(100) + ECONOMY.chest.content.epique.coins);
    expect((await records())[0]?.points).toBe(better.defi?.points);
  });

  it('défis : les points montent avec le nombre de notions en jeu (une seule notion : coefficient réduit)', async () => {
    const got = await survive(6);
    const run = [1, 2, 3, 4, 5, 6].map((seed) => {
      const q = generate('m5-tables', 1, seed);
      return {
        correct: true,
        level: 1 as const,
        answerKind: q.answer.kind,
        durationMs: 2000,
        referenceS: referenceSecondsOf(q, q.answer.kind === 'number' ? fmt(q.answer.value) : ''),
      };
    });
    expect(got.defi?.points).toBe(defiScore(run, 1));
    expect(got.defi?.points).toBeLessThan(defiScore(run, 10));
  });

  it('défis : l’ancien record de l’appareil sert de point de départ et ne fait jamais baisser', async () => {
    const got = await survive(6, { localBest: 5000 });
    expect(got.defi).toMatchObject({ previousBest: 5000, record: false });
    expect(got.chests).toEqual([]);
    await survive(1, { localBest: 10 });
    expect((await records())[0]?.points).toBe(5000);
  });

  it('notion en bronze en défi : médaille inchangée, aucun coffre', async () => {
    const training = await start();
    level = 2;
    for (const seed of [1, 2, 3, 4, 5]) await answer(training, seed, true);
    // Série montée au niveau 2 d'une notion à 5 niveaux : Bronze.
    expect((await finish(training)).skills[0]).toMatchObject({ bestAfter: 3 });
    await prime(5);
    // Sans record à battre : tout coffre reçu viendrait d'une médaille.
    const defi = await survive(6, { localBest: 5000 });
    expect(defi.skills[0]).toMatchObject({ bestBefore: 3, bestAfter: 3 });
    expect(defi.chests).toEqual([]);
  });

  it('notion sans médaille jouée en défi : pas de médaille, seul le coffre du record', async () => {
    const defi = await survive(6);
    expect(defi.skills[0]).toMatchObject({ bestBefore: 0, bestAfter: 0 });
    expect(defi.chests).toHaveLength(1);
  });

  it('notion en or en défi : entretien jusqu’au Diamant, sans coffre de notion', async () => {
    await setHints(1);
    await series({ hints: 1 });
    const defi = await survive(6);
    expect(defi.skills[0]).toMatchObject({ bestBefore: 5, bestAfter: 6 });
    // Seul le coffre du record.
    expect(defi.chests).toHaveLength(1);
    expect((await survive(6)).chests).toEqual([]);
  });

  it('médaille gagnée à l’Entraînement : le défi ne la repaie pas', async () => {
    await series();
    const defi = await survive(6);
    expect(defi.skills[0]).toMatchObject({ bestAfter: 6 });
    expect(defi.chests).toHaveLength(1);
    const profile = (await app.inject(`/api/v1/profiles/${profileId}`)).json<Profile>();
    expect(profile.coins).toBe(defi.coinsGained + coinsIn(defi));
  });

  it('les erreurs en défi ne font pas redescendre une notion acquise', async () => {
    await prime(5);
    const id = await start();
    for (let seed = 1; seed <= 5; seed++) await answer(id, seed, true);
    await finish(id);
    const state = async () => (await app.inject(`/api/v1/profiles/${profileId}/skills`)).json<SkillProgress[]>()[0];
    const before = await state();
    const defi = await start('m5-tables', 'chrono');
    await answer(defi, 11, true);
    await answer(defi, 12, false);
    await finish(defi);
    expect(await state()).toMatchObject({ stage: before?.stage, best: before?.best, due: before?.due, attempts: 7 });
  });

  it('session chrono avec 1 erreur sur une notion Or : ni stage ni best ni due ne changent', async () => {
    // Notion acquise (Or, best 5) au palier 3, prochaine révision dans deux semaines.
    const or = {
      stage: 3,
      due: '2026-11-30',
      attempts: 4,
      correct: 4,
      recent: [true, true, true, true],
      maintained: 1,
      bestSeries: 5,
      bestLevel: 5,
    };
    await t.database.db
      .insert(skillStates)
      .values({ profileId, skillId: 'm5-tables', ...or })
      .onConflictDoUpdate({ target: [skillStates.profileId, skillStates.skillId], set: or });
    const state = async () => (await app.inject(`/api/v1/profiles/${profileId}/skills`)).json<SkillProgress[]>()[0];
    const before = await state();
    expect(before).toMatchObject({ stage: 3, best: 5, due: '2026-11-30' });
    const defi = await start('m5-tables', 'chrono');
    await answer(defi, 11, true);
    await answer(defi, 12, false);
    await finish(defi);
    // L'erreur est enregistrée (suivi parent : attempts, correct, recent) mais la notion acquise
    // n'est ni dégradée ni repoussée.
    expect(await state()).toMatchObject({
      stage: before?.stage,
      best: before?.best,
      due: before?.due,
      attempts: 6,
      correct: 5,
    });
  });

  it('défis : le premier coffre du jour sur une notion à revoir monte d’un cran', async () => {
    // Notion acquise (Or) et à revoir aujourd'hui.
    const due = {
      stage: 3,
      due: '2026-11-16',
      attempts: 4,
      correct: 4,
      recent: [true, true, true, true],
      maintained: 1,
      bestSeries: 5,
      bestLevel: 5,
    };
    await t.database.db
      .insert(skillStates)
      .values({ profileId, skillId: 'm5-tables', ...due })
      .onConflictDoUpdate({ target: [skillStates.profileId, skillStates.skillId], set: due });
    // 6 bonnes réponses en Survie = coffre commun, monté d'un cran (rare) grâce à la révision.
    const defi = await survive(6);
    expect(defi.defi?.record).toBe(true);
    expect(defi.defi?.dailyChestDone ?? false).toBe(false);
    expect(defi.chest?.rarity).toBe('rare');
  });

  it('« Je ne sais pas » : compté comme une erreur', async () => {
    const id = await start();
    const res = await app.inject({
      method: 'POST',
      url: `/api/v1/sessions/${id}/answers`,
      payload: {
        skillId: 'm5-tables',
        level: 1,
        seed: 1,
        variant: false,
        response: { kind: 'unknown' },
        durationMs: 900,
      },
    });
    expect(res.json<AnswerResult>()).toMatchObject({ correct: false, xp: 0 });
  });

  it('« Je n’ai pas compris » n’est pas une erreur : la notion est juste reproposée dès demain', async () => {
    await prime(5);
    const id = await start();
    for (let seed = 1; seed <= 5; seed++) await answer(id, seed, true);
    const res = await app.inject({
      method: 'POST',
      url: `/api/v1/sessions/${id}/confused`,
      payload: { skillId: 'm5-tables' },
    });
    expect(res.statusCode).toBe(204);
    const summary = (await app.inject({ method: 'POST', url: `/api/v1/sessions/${id}/finish` })).json<SessionSummary>();
    expect(summary.skills[0]).toMatchObject({ stageAfter: 1, due: '2026-11-17', bestAfter: 6 });
  });

  it('refuse de terminer deux fois et de répondre après la fin', async () => {
    const id = await start();
    await answer(id, 1, true);
    expect((await app.inject({ method: 'POST', url: `/api/v1/sessions/${id}/finish` })).statusCode).toBe(200);
    expect((await app.inject({ method: 'POST', url: `/api/v1/sessions/${id}/finish` })).statusCode).toBe(409);
    const late = await app.inject({
      method: 'POST',
      url: `/api/v1/sessions/${id}/answers`,
      payload: {
        skillId: 'm5-tables',
        level: 1,
        seed: 2,
        variant: false,
        response: { kind: 'number', text: '1' },
        durationMs: 1,
      },
    });
    expect(late.statusCode).toBe(409);
  });

  it('chapitre retiré du programme : plus aucune partie ni combat', async () => {
    const chapterId = 'gcm1-se-loger';
    for (const [chapter, skillId] of [
      [chapterId, null],
      [chapterId, 'gcm1-logement'],
      ['revisions', 'gcm1-logement'],
    ]) {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/sessions',
        payload: { profileId, mode: 'entrainement', subject: 'geographie', chapterId: chapter, skillId },
      });
      expect(res.statusCode).toBe(400);
    }
    const battle = await app.inject({ method: 'POST', url: '/api/v1/battles', payload: { profileId, chapterId } });
    expect(battle.statusCode).toBe(400);
  });

  it('valide les entrées', async () => {
    const bad = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      payload: { profileId, mode: 'inconnu', subject: 'maths', chapterId: 'x', skillId: null },
    });
    expect(bad.statusCode).toBe(400);
    const unknownSkill = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      payload: { profileId, mode: 'entrainement', subject: 'maths', chapterId: 'x', skillId: 'nope' },
    });
    expect(unknownSkill.statusCode).toBe(400);
    const ghost = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      payload: {
        profileId: '00000000-0000-4000-8000-000000000000',
        mode: 'entrainement',
        subject: 'maths',
        chapterId: 'x',
        skillId: null,
      },
    });
    expect(ghost.statusCode).toBe(404);
  });

  it('supprimer un profil supprime ses parties', async () => {
    const id = await start();
    await answer(id, 1, true);
    await app.inject({ method: 'DELETE', url: `/api/v1/profiles/${profileId}` });
    expect((await app.inject({ method: 'POST', url: `/api/v1/sessions/${id}/finish` })).statusCode).toBe(404);
  });
});

describe('concurrence', () => {
  it('deux fins simultanées d’une même partie : une seule est comptée', async () => {
    const id = await start();
    for (let seed = 1; seed <= 4; seed++) await answer(id, seed, true);
    const [a, b] = await Promise.all([
      app.inject({ method: 'POST', url: `/api/v1/sessions/${id}/finish` }),
      app.inject({ method: 'POST', url: `/api/v1/sessions/${id}/finish` }),
    ]);
    expect([a.statusCode, b.statusCode].sort()).toEqual([200, 409]);
    const won = (a.statusCode === 200 ? a : b).json<SessionSummary>().xpGained;
    const profile = (await app.inject(`/api/v1/profiles/${profileId}`)).json<Profile>();
    expect(profile.xp).toBe(won);
  });

  it('réponse rejouée (réseau qui renvoie) : comptée une seule fois, même résultat', async () => {
    const id = await start();
    const [a, b, c] = await Promise.all([answer(id, 1, true), answer(id, 1, true), answer(id, 1, true)]);
    expect(b).toEqual(a);
    expect(c).toEqual(a);
    for (const seed of [2, 3, 4]) await answer(id, seed, true);
    const summary = (await app.inject({ method: 'POST', url: `/api/v1/sessions/${id}/finish` })).json<SessionSummary>();
    expect(summary.regular).toEqual({ answered: 4, correct: 4 });
  });
});

describe('compatibilité ascendante : matière « physique »', () => {
  it('un ancien client envoyant « physique » est accepté et enregistré en « sciences »', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      payload: { profileId, mode: 'entrainement', subject: 'physique', chapterId: 'p4-mouvement', skillId: null },
    });
    expect(res.statusCode).toBe(201);
    const rows = await t.database.db.execute(
      sql`select subject from sessions where id = ${res.json<{ id: string }>().id}`,
    );
    expect(JSON.stringify(rows)).toContain('sciences');
    expect(JSON.stringify(rows)).not.toContain('physique');
  });
});
