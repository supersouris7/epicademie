import { generate, getChapter } from '@epicademie/content';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Profile, SessionSummary } from '@epicademie/shared';
import { skillStates } from '../../db/schema.ts';
import { createTestApp, profileInput, sequenceRandom } from '../../testing/harness.ts';

const avatar = { style: 'portrait', seed: '07' } as const;

let t: Awaited<ReturnType<typeof createTestApp>>;
let app: Awaited<ReturnType<typeof createTestApp>>['http'];

beforeAll(async () => {
  t = await createTestApp();
  app = t.http;
});
beforeEach(() => t.reset());
afterAll(() => t.close());

const create = async (name: string) => {
  const res = await app.inject({
    method: 'POST',
    url: '/api/v1/profiles',
    payload: { name, avatar, gender: 'fille', birthDate: '2014-03-09', grade: '5e' },
  });
  return { res, profile: res.json<Profile>() };
};

describe('API profils', () => {
  it('crée puis liste des profils avec les valeurs par défaut', async () => {
    const { res, profile } = await create('  Léa  ');
    expect(res.statusCode).toBe(201);
    expect(profile).toMatchObject({
      name: 'Léa',
      xp: 0,
      coins: 0,
      soundOn: true,
      avatar,
      gender: 'fille',
      birthDate: '2014-03-09',
      grade: '5e',
      // Lina est proposée par défaut à une fille.
      hero: 'lina',
    });
    const list = await app.inject('/api/v1/profiles');
    expect(list.json<Profile[]>()).toHaveLength(1);
  });

  it('héros « choisi » : faux à la création, vrai dès qu’un héros est envoyé, même le même', async () => {
    const { profile } = await create('Léa');
    expect(profile.heroChosen).toBe(false);
    const patch = async (payload: Record<string, unknown>) =>
      (await app.inject({ method: 'PATCH', url: `/api/v1/profiles/${profile.id}`, payload })).json<Profile>();
    // Un autre réglage ne vaut pas choix, et le marqueur ne se force pas de l'extérieur.
    expect((await patch({ soundOn: false, heroChosen: true })).heroChosen).toBe(false);
    expect(await patch({ hero: 'lina' })).toMatchObject({ hero: 'lina', heroChosen: true });
    const read = await app.inject(`/api/v1/profiles/${profile.id}`);
    expect(read.json<Profile>().heroChosen).toBe(true);
  });

  it('rejette un prénom vide ou un avatar inconnu', async () => {
    expect((await create('   ')).res.statusCode).toBe(400);
    const bad = await app.inject({
      method: 'POST',
      url: '/api/v1/profiles',
      payload: {
        name: 'Tom',
        avatar: { ...avatar, style: 'inconnu' },
        gender: 'garcon',
        birthDate: '2014-01-01',
        grade: '5e',
      },
    });
    expect(bad.statusCode).toBe(400);
    const noGender = await app.inject({
      method: 'POST',
      url: '/api/v1/profiles',
      payload: { name: 'Tom', avatar, birthDate: '2014-01-01', grade: '5e' },
    });
    expect(noGender.statusCode).toBe(400);
    const future = await app.inject({
      method: 'POST',
      url: '/api/v1/profiles',
      payload: { name: 'Tom', avatar, gender: 'garcon', birthDate: '2099-01-01', grade: '5e' },
    });
    expect(future.statusCode).toBe(400);
    const noGrade = await app.inject({
      method: 'POST',
      url: '/api/v1/profiles',
      payload: { name: 'Tom', avatar, gender: 'garcon', birthDate: '2014-01-01' },
    });
    expect(noGrade.statusCode).toBe(400);
  });

  it('modifie un profil', async () => {
    const { profile } = await create('Tom');
    const res = await app.inject({
      method: 'PATCH',
      url: `/api/v1/profiles/${profile.id}`,
      payload: { soundOn: false, hero: 'alex' },
    });
    expect(res.json<Profile>()).toMatchObject({ soundOn: false, name: 'Tom', hero: 'alex' });
    const bad = await app.inject({
      method: 'PATCH',
      url: `/api/v1/profiles/${profile.id}`,
      payload: { hero: 'ninja' },
    });
    expect(bad.statusCode).toBe(400);
    // Héros pas encore dessiné : refusé.
    const soon = await app.inject({
      method: 'PATCH',
      url: `/api/v1/profiles/${profile.id}`,
      payload: { hero: 'ayla' },
    });
    expect(soon.statusCode).toBe(400);
  });

  it('ignore les champs non modifiables (xp)', async () => {
    const { profile } = await create('Tom');
    const res = await app.inject({ method: 'PATCH', url: `/api/v1/profiles/${profile.id}`, payload: { xp: 9999 } });
    expect(res.json<Profile>().xp).toBe(0);
  });

  it('supprime un profil et renvoie 404 ensuite', async () => {
    const { profile } = await create('Tom');
    expect((await app.inject({ method: 'DELETE', url: `/api/v1/profiles/${profile.id}` })).statusCode).toBe(204);
    expect((await app.inject(`/api/v1/profiles/${profile.id}`)).statusCode).toBe(404);
  });

  it('refuse un identifiant mal formé (400) et un profil inconnu (404)', async () => {
    const bad = await app.inject('/api/v1/profiles/pas-un-uuid');
    expect(bad.statusCode).toBe(400);
    expect(bad.json()).toMatchObject({ code: 'BAD_REQUEST' });
    const unknown = await app.inject('/api/v1/profiles/00000000-0000-4000-8000-000000000000');
    expect(unknown.json()).toMatchObject({ code: 'NOT_FOUND', error: 'Profil introuvable' });
  });

  it('supprime en cascade toute la progression du profil', async () => {
    const { profile } = await create('Tom');
    const session = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      payload: { profileId: profile.id, mode: 'entrainement', subject: 'maths', chapterId: 'm5-calcul', skillId: null },
    });
    expect(session.statusCode).toBe(201);
    await app.inject({ method: 'DELETE', url: `/api/v1/profiles/${profile.id}` });
    const finish = await app.inject({
      method: 'POST',
      url: `/api/v1/sessions/${session.json<{ id: string }>().id}/finish`,
    });
    expect(finish.statusCode).toBe(404);
  });

  it('matières du Duel : enregistrées avec le profil, remises à « toutes » avec null, matière inconnue refusée', async () => {
    const { profile } = await create('Zoé');
    expect(profile.duelSubjects).toBeNull();
    const patch = (payload: Record<string, unknown>) =>
      app.inject({ method: 'PATCH', url: `/api/v1/profiles/${profile.id}`, payload });
    expect((await patch({ duelSubjects: ['maths', 'anglais'] })).json<Profile>().duelSubjects).toEqual([
      'maths',
      'anglais',
    ]);
    expect((await app.inject(`/api/v1/profiles/${profile.id}`)).json<Profile>().duelSubjects).toEqual([
      'maths',
      'anglais',
    ]);
    expect((await patch({ duelSubjects: null })).json<Profile>().duelSubjects).toBeNull();
    expect((await patch({ duelSubjects: ['cuisine'] })).statusCode).toBe(400);
  });

  it('n’expose pas les colonnes internes (équipement) dans le profil', async () => {
    const { profile } = await create('Tom');
    expect(Object.keys(profile).sort()).toEqual(
      [
        'avatar',
        'birthDate',
        'coins',
        'createdAt',
        'gender',
        'grade',
        'hero',
        'heroChosen',
        'id',
        'musicOn',
        'name',
        'diamonds',
        'duelGames',
        'duelSubjects',
        'duelWins',
        'soundOn',
        'titleChoice',
        'xp',
      ].sort(),
    );
    expect(new Date(profile.createdAt).toISOString()).toBe(profile.createdAt);
  });

  it('Acad-Héros : Alex et Lina débloqués dès la création ; Alex par défaut pour un garçon', async () => {
    const p = (
      await app.inject({
        method: 'POST',
        url: '/api/v1/profiles',
        payload: { ...profileInput('Noé'), gender: 'garcon' },
      })
    ).json<Profile>();
    expect(p.hero).toBe('alex');
    expect((await app.inject(`/api/v1/profiles/${p.id}/heroes`)).json()).toEqual({ heroes: ['alex', 'lina', 'pixel'] });
    const res = await app.inject({ method: 'PATCH', url: `/api/v1/profiles/${p.id}`, payload: { hero: 'lina' } });
    expect(res.statusCode).toBe(200);
    expect(res.json<Profile>().hero).toBe('lina');
  });

  it('chapitre terminé au Diamant : coffre légendaire (sans Acad-Héros : ils se choisissent librement)', async () => {
    // Sans-faute : 4 coffres de médaille, le dernier au Diamant ; aucun héros à trouver.
    const lucky = await createTestApp({ random: sequenceRandom([0.99, 0, 0, 0, 0.1, 0]) });
    try {
      const p = (
        await lucky.http.inject({ method: 'POST', url: '/api/v1/profiles', payload: profileInput('Noé') })
      ).json<Profile>();
      const { id } = (
        await lucky.http.inject({
          method: 'POST',
          url: '/api/v1/sessions',
          payload: {
            profileId: p.id,
            mode: 'entrainement',
            subject: 'maths',
            chapterId: 'm5-calcul',
            skillId: 'm5-tables',
          },
        })
      ).json<{ id: string }>();
      // Le reste du chapitre est déjà au Diamant.
      await lucky.database.db
        .insert(skillStates)
        .values(
          (getChapter('m5-calcul')?.skills ?? [])
            .filter((k) => k.id !== 'm5-tables')
            .map((k) => ({ profileId: p.id, skillId: k.id, recent: [], bestSeries: 6 })),
        );
      // La notion jouée est déjà engagée au niveau 3 (le Diamant se gagne à son dernier niveau).
      await lucky.database.db
        .insert(skillStates)
        .values({ profileId: p.id, skillId: 'm5-tables', recent: [true], bestLevel: 3 });
      // Série complète de calcul mental (5 questions), toutes justes du premier coup.
      for (let seed = 1; seed <= 5; seed++) {
        const q = generate('m5-tables', 3, seed);
        const text = q.answer.kind === 'number' ? q.answer.value.n.toString() : '';
        await lucky.http.inject({
          method: 'POST',
          url: `/api/v1/sessions/${id}/answers`,
          payload: {
            skillId: 'm5-tables',
            level: 3,
            seed,
            variant: false,
            response: { kind: 'number', text },
            durationMs: 1000,
          },
        });
      }
      const summary = (
        await lucky.http.inject({ method: 'POST', url: `/api/v1/sessions/${id}/finish` })
      ).json<SessionSummary>();
      expect(summary.chest).toBeNull();
      const collected = (
        await lucky.http.inject({
          method: 'POST',
          url: `/api/v1/profiles/${p.id}/mastery-rewards/collect`,
          payload: { what: 'chest', kind: 'chapitre', target: 'm5-calcul' },
        })
      ).json<{ chests: { rarity: string; hero: unknown }[] }>();
      expect(collected.chests.at(-1)).toMatchObject({ rarity: 'legendaire', hero: null });
      expect((await lucky.http.inject(`/api/v1/profiles/${p.id}/heroes`)).json()).toEqual({
        heroes: ['alex', 'lina', 'pixel'],
      });
    } finally {
      await lucky.close();
    }
  });
});
