import type { AddressInfo } from 'node:net';
import { sql } from 'drizzle-orm';
import { io as connect, type Socket } from 'socket.io-client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { chaptersOf } from '@epicademie/content';
import { DEFI_MIN_MEDALS } from '@epicademie/engine';
import {
  DUEL_INVITE_COOLDOWN_MS,
  DUEL_LOCKED_MESSAGE,
  type ArenaInvite,
  type DuelInvite,
  type DuelLocked,
  type DuelServerEvents,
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
    const invites: DuelInvite[] = [];
    for (const s of [a, b]) s.on('duel:invite', (m: DuelInvite) => invites.push(m));
    const refusal = (from: Socket, to: Profile) => {
      const locked = once<DuelLocked>(from, 'duel:locked');
      from.emit('duel:challenge', { to: to.id, subject: 'maths' });
      return locked;
    };
    const subjects = () => {
      const answer = once<Parameters<DuelServerEvents['duel:subjects']>[0]>(a, 'duel:subjects');
      a.emit('duel:subjects', { to: sam.id });
      return answer;
    };
    const cooldown = () => new Promise((r) => setTimeout(r, DUEL_INVITE_COOLDOWN_MS));

    // Seule Nina a débloqué les maths : refus dans les deux sens.
    await earnMedals(nina.id, '6e');
    const neutral = { subject: 'maths', message: DUEL_LOCKED_MESSAGE };
    expect(await refusal(a, sam)).toEqual({ to: sam.id, ...neutral });
    expect(await refusal(b, nina)).toEqual({ to: nina.id, ...neutral });
    // Chacun ne voit que ses matières : Nina les maths, même si Sam ne les a pas.
    expect((await subjects()).subjects).toEqual(['maths']);
    expect(invites).toEqual([]);

    // Les deux ont débloqué : l'invitation part, et l'accepter lance la partie.
    await earnMedals(sam.id, '5e');
    expect((await subjects()).subjects).toEqual(['maths']);
    await cooldown();
    const invited = once<DuelInvite>(b, 'duel:invite');
    a.emit('duel:challenge', { to: sam.id, subject: 'maths' });
    const { duelId } = await invited;
    const playing = [a, b].map((s) => once<DuelView>(s, 'duel', (v) => v.phase === 'playing'));
    b.emit('duel:respond', { duelId, accept: true });
    expect((await Promise.all(playing)).map((v) => v.question?.skillId)).not.toContain(undefined);
    a.emit('duel:leave');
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
    // Sans médaille, le défi est refusé « pas encore » et Tom n'est pas sollicité.
    const refused = once<DuelLocked>(a, 'duel:locked');
    a.emit('duel:challenge', { to: tom.id, subject: 'maths' });
    expect(await refused).toEqual({ to: tom.id, subject: 'maths', message: DUEL_LOCKED_MESSAGE });
    const mySkills = await earnMedals(lea.id, '6e');
    const theirSkills = await earnMedals(tom.id, '5e');
    const before = await snapshot();
    // Délai minimal entre deux invitations.
    await new Promise((r) => setTimeout(r, DUEL_INVITE_COOLDOWN_MS));

    // Tom est invité dans un salon d'arène : accepter le duel l'en fera sortir.
    const lobby = once<ArenaInvite>(b, 'arena:invite');
    a.emit('arena:create', { chapterId: 'm5-calcul', invite: [tom.id] });
    const { arenaId } = await lobby;

    // Défi vers un profil non lié : rien ne part, ni vers lui ni en retour.
    const mine: DuelView[] = [];
    a.on('duel', (v: DuelView) => mine.push(v));
    a.emit('duel:challenge', { to: zoe.id, subject: 'maths' });
    const invited = once<DuelInvite>(b, 'duel:invite');
    a.emit('duel:challenge', { to: tom.id, subject: 'maths' });
    const { duelId } = await invited;
    expect(mine.every((v) => v.opponent.id === tom.id)).toBe(true);

    const mineStart = once<DuelView>(a, 'duel', (v) => v.phase === 'playing');
    const theirStart = once<DuelView>(b, 'duel', (v) => v.phase === 'playing');
    const busy = once<OnlinePlayer[]>(a, 'presence', (l) => l.filter((p) => p.busy).length === 2);
    const left = once<string>(b, 'arena:closed');
    b.emit('duel:respond', { duelId, accept: true });
    expect(await left).toBe(arenaId);
    const [started, theirs] = await Promise.all([mineStart, theirStart]);
    let view = started;
    await busy;
    expect(mySkills).toContain(view.question?.skillId);
    expect(theirSkills).toContain(theirs.question?.skillId);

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
    expect(await snapshot()).toBe(before);
  }, 30_000);
});
