import type { AddressInfo } from 'node:net';
import { sql } from 'drizzle-orm';
import { io as connect, type Socket } from 'socket.io-client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { chaptersOf } from '@epicademie/content';
import { DEFI_MIN_MEDALS } from '@epicademie/engine';
import {
  DUEL_LOCKED_MESSAGE,
  DUEL_OPEN_COOLDOWN_MS,
  type ArenaInvite,
  type DuelChat,
  type DuelOpenGame,
  type DuelLocked,
  type DuelView,
  type OnlinePlayer,
  type Profile,
} from '@epicademie/shared';
import { ALL_TABLES, skillStates } from '../../db/schema.ts';
import { startRealtime } from '../../realtime.ts';
import { rightResponse } from '../../testing/answers.ts';
import { createTestApp, profileInput } from '../../testing/harness.ts';

/** Duel de bout en bout : vraie application, vraie base, deux appareils connectés. */
let t: Awaited<ReturnType<typeof createTestApp>>;
let realtime: ReturnType<typeof startRealtime>;
let url: string;
const sockets: Socket[] = [];

const once = <T>(s: Socket, event: string, pred: (v: T) => boolean = () => true) =>
  new Promise<T>((resolve) => {
    const h = (v: T) => {
      if (!pred(v)) return;
      s.off(event, h);
      resolve(v);
    };
    s.on(event, h);
  });

async function profile(name: string, grade: string, cookie = t.family().cookie): Promise<Profile> {
  const payload = { ...profileInput(name), grade };
  const res = await t.as(cookie).inject({ method: 'POST', url: '/api/v1/profiles', payload });
  return res.json<Profile>();
}
function join(profileId: string, cookie = t.family().cookie) {
  const s = connect(url, { auth: { profileId }, transports: ['websocket'], forceNew: true, extraHeaders: { cookie } });
  sockets.push(s);
  return s;
}
/** Cinq notions de maths en bronze, toutes d'une même classe. */
async function earnMedals(profileId: string, grade: '6e' | '5e') {
  const ids = chaptersOf('maths', grade)
    .flatMap((c) => c.skills.map((s) => s.id))
    .slice(0, DEFI_MIN_MEDALS);
  await t.database.db
    .insert(skillStates)
    .values(ids.map((skillId) => ({ profileId, skillId, recent: [], bestSeries: 3 })));
  return ids;
}
const connected = (s: Socket, id: string) => once<OnlinePlayer[]>(s, 'presence', (l) => l.some((p) => p.id === id));
/** Contenu de toute la base. */
const snapshot = async () => {
  const tables = await Promise.all(ALL_TABLES.map((name) => t.database.db.execute(sql.raw(`select * from ${name}`))));
  return JSON.stringify(tables.map((r) => (r as { rows: unknown[] }).rows));
};

beforeAll(async () => {
  t = await createTestApp();
  realtime = startRealtime(t.app, null, 0);
  await t.raw.listen({ port: 0, host: '127.0.0.1' });
  url = `http://127.0.0.1:${(t.raw.server.address() as AddressInfo).port}`;
});
afterAll(async () => {
  for (const s of sockets.splice(0)) s.disconnect();
  await realtime.close();
  await t.close();
});

describe('duel en temps réel', () => {
  it('refusé tant que la matière n’est pas débloquée pour les deux, accepté ensuite', async () => {
    const { cookie } = await t.signup('verrou-duel@famille.test');
    const nina = await profile('Nina', '6e', cookie);
    const sam = await profile('Sam', '5e', cookie);
    const a = join(nina.id, cookie);
    await connected(a, nina.id);
    const b = join(sam.id, cookie);
    await connected(b, sam.id);
    const opened = () => once<DuelOpenGame[]>(b, 'duel:games', (l) => l.length > 0);

    // Seule Nina a débloqué les maths : Sam rejoint et reçoit le refus neutre.
    await earnMedals(nina.id, '6e');
    const listed = opened();
    a.emit('duel:create', { subjects: ['maths'] });
    const [game] = await listed;
    expect(game).toMatchObject({ host: { id: nina.id }, mine: false });
    const locked = once<DuelLocked>(b, 'duel:locked');
    b.emit('duel:join', { duelId: game?.id });
    expect(await locked).toEqual({ to: nina.id, message: DUEL_LOCKED_MESSAGE });

    // Délai minimal entre deux tentatives de rejoindre.
    await new Promise((r) => setTimeout(r, DUEL_OPEN_COOLDOWN_MS));
    // Les deux ont débloqué : rejoindre ouvre le salon, et la partie part quand les deux sont prêts.
    await earnMedals(sam.id, '5e');
    const lobby = [a, b].map((s) => once<DuelView>(s, 'duel', (v) => v.phase === 'lobby'));
    b.emit('duel:join', { duelId: game?.id });
    await Promise.all(lobby);
    const playing = [a, b].map((s) => once<DuelView>(s, 'duel', (v) => v.phase === 'playing'));
    a.emit('duel:ready', { ready: true });
    b.emit('duel:ready', { ready: true });
    const [mine, theirs] = await Promise.all(playing);
    expect(mine?.question).toBeTruthy();
    expect(mine?.question).toEqual(theirs?.question);
    a.emit('duel:leave');
  }, 30_000);

  it('création sans matière débloquée : refus explicite « duel:locked », jamais un silence', async () => {
    const { cookie } = await t.signup('sans-medaille@famille.test');
    const kim = await profile('Kim', '6e', cookie);
    const a = join(kim.id, cookie);
    await connected(a, kim.id);
    // Aucune médaille : le serveur doit répondre (refus neutre), pas ignorer le message.
    const locked = once<DuelLocked>(a, 'duel:locked');
    const noGame = once<DuelOpenGame[]>(a, 'duel:games', (l) => l.some((g) => g.mine)).catch(() => null);
    a.emit('duel:create', { subjects: ['maths'] });
    expect(await locked).toEqual({ to: kim.id, message: DUEL_LOCKED_MESSAGE });
    expect(await Promise.race([noGame, new Promise<null>((r) => setTimeout(() => r(null), 500))])).toBeNull();
  }, 30_000);

  it('verrou lu en base ; partie sur les notions médaillées, sans rien écrire (ni médaille ni gain)', async () => {
    const lea = await profile('Léa', 'cm1');
    const tom = await profile('Tom', '4e');
    const other = await t.signup('voisins-duel@famille.test');
    const zoe = await profile('Zoé', '5e', other.cookie);
    const a = join(lea.id);
    await connected(a, lea.id);
    const b = join(tom.id);
    await connected(b, tom.id);
    const z = join(zoe.id, other.cookie);
    await connected(z, zoe.id);
    const strangers: unknown[] = [];
    z.onAny((event: string, msg: unknown) => {
      if (event.startsWith('duel')) strangers.push(msg);
    });
    const mySkills = await earnMedals(lea.id, '6e');
    const theirSkills = await earnMedals(tom.id, '5e');
    const before = await snapshot();

    // Tom est invité dans un salon d'arène : accepter le duel l'en fera sortir.
    const lobby = once<ArenaInvite>(b, 'arena:invite');
    a.emit('arena:create', { chapterId: 'm5-calcul', invite: [tom.id] });
    const { arenaId } = await lobby;

    // Léa ouvre une partie : Zoé (non liée) ne la voit pas, Tom la voit et la rejoint.
    const listed = once<DuelOpenGame[]>(b, 'duel:games', (l) => l.length > 0);
    const mineViews: DuelView[] = [];
    a.on('duel', (v: DuelView) => mineViews.push(v));
    a.emit('duel:create', { subjects: ['maths'] });
    const [game] = await listed;

    const mineStart = once<DuelView>(a, 'duel', (v) => v.phase === 'playing');
    const theirStart = once<DuelView>(b, 'duel', (v) => v.phase === 'playing');
    const busy = once<OnlinePlayer[]>(a, 'presence', (l) => l.filter((p) => p.busy).length === 2);
    const left = once<string>(b, 'arena:closed');
    const salon = once<DuelView>(a, 'duel', (v) => v.phase === 'lobby');
    b.emit('duel:join', { duelId: game?.id });
    expect(await left).toBe(arenaId);
    expect((await salon).opponent.id).toBe(tom.id);
    // Messages prédéfinis seulement : un identifiant hors liste ou un texte libre est rejeté, rien n'est transmis.
    const received: DuelChat[] = [];
    for (const sock of [a, b]) sock.on('duel:chat', (m: DuelChat) => received.push(m));
    const heard = once<DuelChat>(b, 'duel:chat');
    for (const message of ['bonjour, je suis un texte libre', 'Salut !', '', 'constructor']) {
      b.emit('duel:chat', { message });
    }
    a.emit('duel:chat', { message: 'chance' });
    expect(await heard).toMatchObject({ from: 'opponent', message: 'chance' });
    expect(received.map((m) => m.message)).toEqual(['chance', 'chance']);
    a.emit('duel:ready', { ready: true });
    b.emit('duel:ready', { ready: true });
    const [started, theirs] = await Promise.all([mineStart, theirStart]);
    let view = started;
    await busy;
    expect([...mySkills, ...theirSkills]).toContain(view.question?.skillId);
    expect(theirs.question).toEqual(view.question);

    // Un joueur en duel n'est pas invitable dans l'arène.
    const arenaInvites: unknown[] = [];
    b.on('arena:invite', (m: unknown) => arenaInvites.push(m));
    a.emit('arena:create', { chapterId: 'm5-calcul', invite: [tom.id] });

    // Léa répond toujours juste : 2 manches, avec la pause entre les deux.
    while (view.phase !== 'over') {
      const q = view.phase === 'playing' ? view.question : null;
      const next = once<DuelView>(a, 'duel', (v) => (q ? v.question?.seq !== q.seq : v.phase === 'playing'));
      if (q) a.emit('duel:answer', { seq: q.seq, response: rightResponse(q) });
      view = await next;
      // Rythme sous la limite de débit des actions.
      await new Promise((r) => setTimeout(r, 100));
    }
    expect(view).toMatchObject({ end: 'match', winner: 'you' });
    expect(arenaInvites).toEqual([]);
    expect(strangers).toEqual([]);
    expect(mineViews.every((v) => v.opponent.id === tom.id)).toBe(true);
    expect(await snapshot()).toBe(before);
  }, 30_000);
});
