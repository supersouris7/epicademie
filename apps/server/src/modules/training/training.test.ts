import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { eq, sql } from 'drizzle-orm';
import { fmt, generate } from '@epicademie/content';
import type {
  AnswerResult,
  BossOverview,
  DefiRecord,
  Profile,
  SessionSummary,
  SkillProgress,
} from '@epicademie/shared';
import { inventory, sessions } from '../../db/schema.ts';
import { createTestApp } from '../../testing/harness.ts';

let t: Awaited<ReturnType<typeof createTestApp>>;
let app: Awaited<ReturnType<typeof createTestApp>>['http'];
let profileId: string;

beforeAll(async () => {
  t = await createTestApp({ today: '2026-11-16' });
  app = t.http;
});
afterAll(() => t.close());

beforeEach(async () => {
  await t.reset();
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
  const q = generate('m5-tables', 1, seed);
  if (q.answer.kind !== 'number') throw new Error('attendu : nombre');
  const text = right ? fmt(q.answer.value) : '-1';
  const res = await app.inject({
    method: 'POST',
    url: `/api/v1/sessions/${sessionId}/answers`,
    payload: {
      skillId: 'm5-tables',
      level: 1,
      seed,
      variant,
      response: { kind: 'number', text },
      durationMs: 2000,
      attempt,
    },
  });
  return res.json<AnswerResult>();
}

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
    // Série entièrement juste : un coffre, ses pièces s'ajoutent.
    expect(summary.chest).not.toBeNull();
    expect(profile.coins).toBe(summary.coinsGained + (summary.chest?.coins ?? 0));
    const skills = (await app.inject(`/api/v1/profiles/${profileId}/skills`)).json<SkillProgress[]>();
    expect(skills[0]).toMatchObject({ skillId: 'm5-tables', stage: 1, attempts: 5, correct: 5 });
  });

  it('série pas encore réussie : notion à revoir demain, variantes comptées à part', async () => {
    const id = await start();
    for (let seed = 1; seed <= 5; seed++) {
      await answer(id, seed, seed > 3);
      if (seed <= 3) await answer(id, 100 + seed, true, true);
    }
    const summary = (await app.inject({ method: 'POST', url: `/api/v1/sessions/${id}/finish` })).json<SessionSummary>();
    expect(summary.regular).toEqual({ answered: 5, correct: 2 });
    expect(summary.variants).toEqual({ answered: 3, correct: 3 });
    expect(summary.scoreOn20).toBe(8);
    expect(summary.skills[0]).toMatchObject({ stageAfter: 0, due: '2026-11-17' });
  });

  it('coffre seulement si toute la série est juste : une erreur rattrapée au 2e essai compte comme trouvée', async () => {
    const missed = await start();
    for (let seed = 1; seed <= 5; seed++) await answer(missed, seed, seed !== 2);
    const none = (
      await app.inject({ method: 'POST', url: `/api/v1/sessions/${missed}/finish` })
    ).json<SessionSummary>();
    expect(none.chest).toBeNull();

    const recovered = await start();
    for (let seed = 1; seed <= 5; seed++) {
      await answer(recovered, seed, seed !== 2);
      if (seed === 2) await answer(recovered, seed, true, false, 2);
    }
    const got = (
      await app.inject({ method: 'POST', url: `/api/v1/sessions/${recovered}/finish` })
    ).json<SessionSummary>();
    expect(got.perfect).toBe(false);
    expect(got.chest).not.toBeNull();
  });

  const hint = (id: string, seed: number, rank = 1, skillId = 'm5-tables') =>
    app.inject({
      method: 'POST',
      url: `/api/v1/sessions/${id}/hints`,
      payload: { skillId, level: 1, seed, rank },
    });
  const finish = async (id: string) =>
    (await app.inject({ method: 'POST', url: `/api/v1/sessions/${id}/finish` })).json<SessionSummary>();
  const bag = async () => (await app.inject(`/api/v1/profiles/${profileId}/bosses`)).json<BossOverview>().inventory;
  const setHints = (count: number) =>
    t.database.db.update(inventory).set({ count }).where(eq(inventory.profileId, profileId));

  it('indice : un objet du sac par rang ; redemandé, il ne coûte rien ; XP entière', async () => {
    const id = await start();
    expect(await bag()).toEqual({ bouclier: 0, soin: 0, indice: 5 });
    for (let seed = 1; seed <= 5; seed++) await answer(id, seed, true);
    expect((await hint(id, 6)).json()).toEqual({ remaining: 4, level: 1 });
    // Bulle rouverte, double appui : rien de plus.
    expect((await hint(id, 6)).json()).toEqual({ remaining: 4, level: 1 });
    expect((await hint(id, 6, 2)).json()).toEqual({ remaining: 3, level: 2 });
    expect((await hint(id, 6, 2)).json()).toEqual({ remaining: 3, level: 2 });
    // Le renforcé ne se prend pas avant le premier.
    expect((await hint(id, 7, 2)).statusCode).toBe(409);
    // 6e bonne réponse d'affilée, avec indice : combo et vitesse comme sans.
    expect((await answer(id, 6, true)).xp).toBe(23);
    // Après la réponse, plus d'indice.
    expect((await hint(id, 6, 1)).statusCode).toBe(409);
    expect((await bag()).indice).toBe(3);
  });

  it('sac vide : aucun indice, rien n’est enregistré', async () => {
    const id = await start();
    await setHints(0);
    const refused = await hint(id, 1);
    expect(refused.statusCode).toBe(409);
    expect(refused.body).toContain('plus d’Indice');
    expect((await hint(id, 1, 2)).statusCode).toBe(409);
    expect((await bag()).indice).toBe(0);
    const [row] = await t.database.db.select().from(sessions).where(eq(sessions.id, id));
    expect(row?.hints).toEqual([]);
  });

  it('la partie annonce le stock d’Indices du sac', async () => {
    await setHints(2);
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      payload: { profileId, mode: 'entrainement', subject: 'maths', chapterId: 'm5-calcul', skillId: null },
    });
    expect(res.json()).toMatchObject({ hints: 2 });
  });

  it('aucune aide à l’Épreuve ni dans les défis : 409, aucun objet consommé', async () => {
    const epreuve = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      payload: {
        profileId,
        mode: 'entrainement',
        subject: 'maths',
        chapterId: 'm5-calcul',
        skillId: null,
        epreuve: true,
      },
    });
    expect((await hint(epreuve.json<{ id: string }>().id, 1)).statusCode).toBe(409);
    for (const mode of ['survie', 'chrono'] as const) {
      expect((await hint(await start('m5-tables', mode), 1)).statusCode).toBe(409);
    }
    expect((await bag()).indice).toBe(5);
  });

  it('1 question aidée : coffre et or ; 2 : ni coffre ni or ; l’aide déclarée par le client est ignorée', async () => {
    const play = async (hints: number) => {
      const id = await start();
      for (let seed = 1; seed <= 5; seed++) {
        if (seed <= hints) await hint(id, seed);
        await answer(id, seed, true);
      }
      return finish(id);
    };
    const two = await play(2);
    expect(two).toMatchObject({ perfect: true, chest: null });
    expect(two.skills[0]).toMatchObject({ bestAfter: 4 });
    const one = await play(1);
    expect(one.chest).not.toBeNull();
    expect(one.skills[0]).toMatchObject({ bestAfter: 5 });
    const none = await play(0);
    expect(none.skills[0]).toMatchObject({ bestAfter: 6 });
  });

  it('« Je n’ai pas compris » : jamais une erreur, la notion repasse à revoir demain', async () => {
    const id = await start();
    for (let seed = 1; seed <= 5; seed++) await answer(id, seed, true);
    await app.inject({ method: 'POST', url: `/api/v1/sessions/${id}/confused`, payload: { skillId: 'm5-tables' } });
    expect((await finish(id)).skills[0]).toMatchObject({ stageAfter: 1, due: '2026-11-17' });
  });

  it('question rattrapée au 2e essai : série réussie avec aide (or) ; un diamant gagné reste', async () => {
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
    expect(got.chest?.rarity).toBe('commun');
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

  it('défis : XP plafonnée par partie ; coffre pour un nouveau record seulement, tenu par le serveur', async () => {
    const first = await survive(12);
    expect(first.xpGained).toBe(100);
    expect(first.defi).toMatchObject({ previousBest: 0, record: true });
    expect(first.chest).not.toBeNull();
    const best = first.defi?.points ?? 0;
    expect(best).toBeGreaterThan(0);
    expect(await records()).toEqual([{ mode: 'survie', subject: 'maths', grade: '5e', points: best }]);

    // Même score : pas un nouveau record, pas de coffre.
    const same = await survive(12);
    expect(same.defi).toEqual({ points: best, previousBest: best, record: false });
    expect(same.chest).toBeNull();

    const better = await survive(15);
    expect(better.defi?.record).toBe(true);
    expect(better.chest).not.toBeNull();
    expect((await records())[0]?.points).toBe(better.defi?.points);
  });

  it('défis : l’ancien record de l’appareil sert de point de départ et ne fait jamais baisser', async () => {
    const got = await survive(6, { localBest: 5000 });
    expect(got.defi).toMatchObject({ previousBest: 5000, record: false });
    expect(got.chest).toBeNull();
    await survive(1, { localBest: 10 });
    expect((await records())[0]?.points).toBe(5000);
  });

  it('rejouer l’acquis sans mieux faire : moitié de l’XP, pas de coffre ; Or → Diamant : coffre', async () => {
    const series = async (aided: boolean) => {
      const id = await start();
      if (aided) await hint(id, 1);
      for (let seed = 1; seed <= 5; seed++) await answer(id, seed, true);
      return finish(id);
    };
    const gold = await series(true);
    expect(gold.skills[0]).toMatchObject({ bestAfter: 5 });
    expect(gold.chest).not.toBeNull();

    const replayed = await series(true);
    expect(replayed.chest).toBeNull();
    expect(replayed.xpGained).toBe(Math.round(gold.xpGained / 2));
    expect(replayed.coinsGained).toBe(Math.floor(replayed.xpGained / 10));

    const diamond = await series(false);
    expect(diamond.skills[0]).toMatchObject({ bestBefore: 5, bestAfter: 6 });
    expect(diamond.chest).not.toBeNull();
    // Aucune XP retirée pour l’indice : même total que la série aidée.
    expect(diamond.xpGained).toBe(gold.xpGained);

    const profile = (await app.inject(`/api/v1/profiles/${profileId}`)).json<Profile>();
    expect(profile.xp).toBe(gold.xpGained + replayed.xpGained + diamond.xpGained);
  });

  it('rejouer l’acquis : échouer puis réussir le même jour ne rend pas toute l’XP', async () => {
    const series = async (right: boolean) => {
      const id = await start();
      for (let seed = 1; seed <= 5; seed++) await answer(id, seed, right);
      return finish(id);
    };
    const first = await series(true);
    await series(false);
    const again = await series(true);
    expect(again.skills[0]?.stageAfter).toBeGreaterThan(again.skills[0]?.stageBefore ?? 0);
    expect(again.xpGained).toBe(Math.round(first.xpGained / 2));
    expect(again.chest).toBeNull();
  });

  it('les erreurs en défi ne font pas redescendre une notion acquise', async () => {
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

describe('Épreuve du chapitre', () => {
  const startEpreuve = async (profile = profileId, extra: Record<string, unknown> = {}) =>
    app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      payload: {
        profileId: profile,
        mode: 'entrainement',
        subject: 'maths',
        chapterId: 'm5-calcul',
        skillId: null,
        epreuve: true,
        ...extra,
      },
    });
  /** Joue une épreuve de 10 questions dont `right` sont justes ; renvoie le bilan. */
  const play = async (profile: string, right: number) => {
    const id = (await startEpreuve(profile)).json<{ id: string }>().id;
    for (let seed = 1; seed <= 10; seed++) await answer(id, seed, seed <= right);
    return (await app.inject({ method: 'POST', url: `/api/v1/sessions/${id}/finish` })).json<SessionSummary>();
  };
  const trophies = async (profile = profileId) =>
    (await app.inject(`/api/v1/profiles/${profile}/chapter-trophies`)).json<{ chapterId: string }[]>();

  it('80 % pile (8 sur 10) : chapitre validé, coffre légendaire, trophée', async () => {
    const summary = await play(profileId, 8);
    expect(summary.epreuve).toMatchObject({ chapterId: 'm5-calcul', passed: true, rewarded: true });
    expect(summary.chest?.rarity).toBe('legendaire');
    expect(await trophies()).toHaveLength(1);
    const profile = (await app.inject(`/api/v1/profiles/${profileId}`)).json<Profile>();
    expect(profile.coins).toBe(summary.coinsGained + (summary.chest?.coins ?? 0));
  });

  it('moins de 80 % (7 sur 10) : pas de récompense, notion à travailler indiquée', async () => {
    const summary = await play(profileId, 7);
    expect(summary.epreuve).toMatchObject({ passed: false, rewarded: false, weakestSkillId: 'm5-tables' });
    expect(summary.chest).toBeNull();
    expect(await trophies()).toEqual([]);
  });

  it('aucune aide pendant l’épreuve : ni indice ni second essai', async () => {
    const id = (await startEpreuve()).json<{ id: string }>().id;
    const hint = await app.inject({
      method: 'POST',
      url: `/api/v1/sessions/${id}/hints`,
      payload: { skillId: 'm5-tables', level: 1, seed: 1 },
    });
    expect(hint.statusCode).toBe(409);
    await answer(id, 1, false);
    const retry = await app.inject({
      method: 'POST',
      url: `/api/v1/sessions/${id}/answers`,
      payload: {
        skillId: 'm5-tables',
        level: 1,
        seed: 1,
        variant: false,
        response: { kind: 'number', text: '1' },
        durationMs: 1000,
        attempt: 2,
      },
    });
    expect(retry.statusCode).toBe(409);
  });

  it('épreuve trop courte : jamais validée', async () => {
    const id = (await startEpreuve()).json<{ id: string }>().id;
    for (let seed = 1; seed <= 4; seed++) await answer(id, seed, true);
    const summary = (await app.inject({ method: 'POST', url: `/api/v1/sessions/${id}/finish` })).json<SessionSummary>();
    expect(summary.epreuve?.passed).toBe(false);
    expect(await trophies()).toEqual([]);
  });

  it('double validation : un seul coffre « chapitre », un seul trophée', async () => {
    const first = await play(profileId, 10);
    // 9 sur 10 : validé (≥ 80 %) mais pas de sans-faute, donc aucun coffre d'entraînement aléatoire
    // (un sans-faute peut tirer « légendaire » au hasard et rendre le test instable).
    const second = await play(profileId, 9);
    expect(first.epreuve?.rewarded).toBe(true);
    expect(second.epreuve).toMatchObject({ passed: true, rewarded: false, alreadyValidated: true });
    expect(second.chest).toBeNull();
    expect(await trophies()).toHaveLength(1);
  });

  it('isolation : la validation d’un profil ne touche pas celui d’un autre', async () => {
    const other = (
      await app.inject({
        method: 'POST',
        url: '/api/v1/profiles',
        payload: {
          name: 'Tom',
          avatar: { style: 'portrait', seed: '02' },
          gender: 'garcon',
          birthDate: '2014-05-01',
          grade: '5e',
        },
      })
    ).json<Profile>().id;
    await play(profileId, 9);
    expect(await trophies(other)).toEqual([]);
    expect((await play(other, 9)).epreuve?.rewarded).toBe(true);
    expect(await trophies(other)).toHaveLength(1);
  });

  it('refuse une épreuve mal formée ou une notion hors chapitre', async () => {
    expect((await startEpreuve(profileId, { skillId: 'm5-tables' })).statusCode).toBe(400);
    expect((await startEpreuve(profileId, { chapterId: 'inconnu' })).statusCode).toBe(400);
    expect((await startEpreuve(profileId, { mode: 'chrono' })).statusCode).toBe(400);
    const id = (await startEpreuve()).json<{ id: string }>().id;
    const res = await app.inject({
      method: 'POST',
      url: `/api/v1/sessions/${id}/answers`,
      payload: {
        skillId: 'm5-blocs-valeur',
        level: 1,
        seed: 1,
        variant: false,
        response: { kind: 'number', text: '1' },
        durationMs: 1000,
      },
    });
    expect(res.statusCode).toBe(400);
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
