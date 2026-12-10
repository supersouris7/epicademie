import type { AddressInfo } from 'node:net';
import { io as connect, type Socket } from 'socket.io-client';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { generate } from '@epicademie/content';
import { PSEUDO_REFUSED, QUIZ_ANNOUNCE_SECONDS, type QuizHostView, type QuizSeatView } from '@epicademie/shared';
import { createTestApp } from '../../testing/harness.ts';
import { startRealtime } from '../../realtime.ts';

/** Le Quiz TV de bout en bout, par le réseau : écran de la famille, deux téléphones, aucune fuite de la question. */
let t: Awaited<ReturnType<typeof createTestApp>>;
let realtime: ReturnType<typeof startRealtime>;
let url: string;
const sockets: Socket[] = [];

const once = <T>(s: Socket, event: string) => new Promise<T>((resolve) => s.once(event, resolve));
const settle = (ms = 150) => new Promise((r) => setTimeout(r, ms));

function open(auth: object, headers: Record<string, string> = {}) {
  const s = connect(url, {
    auth: auth as Record<string, unknown>,
    transports: ['websocket'],
    forceNew: true,
    reconnection: false,
    extraHeaders: headers,
  });
  sockets.push(s);
  return s;
}

/** Tout ce qu'un socket reçoit, pour juger de ce qui a (ou n'a pas) circulé. */
function record(s: Socket) {
  const events: [string, unknown][] = [];
  s.onAny((event: string, payload: unknown) => events.push([event, payload]));
  return {
    events,
    last: (event: string): unknown => events.filter(([e]) => e === event).at(-1)?.[1],
    host: () => events.filter(([e]) => e === 'quiz:host').at(-1)?.[1] as QuizHostView,
    seat: () => events.filter(([e]) => e === 'quiz:seat').at(-1)?.[1] as QuizSeatView,
    text: () => JSON.stringify(events),
  };
}

beforeAll(async () => {
  t = await createTestApp({ config: { trustProxy: 1 } });
  realtime = startRealtime(t.app, null, 1);
  await t.raw.listen({ port: 0, host: '127.0.0.1' });
  url = `http://127.0.0.1:${(t.raw.server.address() as AddressInfo).port}`;
});
afterAll(async () => {
  await realtime.close();
  await t.close();
});
beforeEach(() => t.reset());
afterEach(async () => {
  for (const s of sockets.splice(0)) s.disconnect();
  await settle();
  realtime.rooms.dispose();
});

async function table() {
  const tv = open({ tv: true }, { cookie: t.family().cookie });
  const host = record(tv);
  await once(tv, 'connect');
  tv.emit('quiz:open', { screen: true });
  const { code } = await once<QuizHostView>(tv, 'quiz:host');
  const phone = async (pseudo: string, grade: string, ip: string) => {
    const s = open({ guest: { code } }, { 'x-forwarded-for': ip });
    const seen = record(s);
    await once(s, 'quiz:joined');
    s.emit('quiz:setup', { pseudo, grade });
    await settle();
    return { s, seen };
  };
  return { tv, host, code, phone };
}

describe('Quiz TV par le réseau', () => {
  it('pseudo grossier refusé avec un message neutre, pseudo propre accepté et visible sur l’écran de la famille', async () => {
    const { host, phone } = await table();
    const a = await phone('m3rde', 'cm2', '198.51.100.1');
    expect(a.seen.last('quiz:refused')).toBe(PSEUDO_REFUSED);
    expect(host.host().players).toEqual([]);
    a.s.emit('quiz:setup', { pseudo: 'Renard bleu', grade: 'cm2' });
    await settle();
    expect(host.host().players).toMatchObject([{ name: 'Renard bleu', grade: 'cm2' }]);
    expect(a.seen.seat()).toMatchObject({ joined: true, phase: 'lobby' });
  });

  it('un téléphone ne commande pas la salle ; l’écran de la famille la règle', async () => {
    const { tv, host, phone } = await table();
    const a = await phone('Zoé', '5e', '198.51.100.1');
    a.s.emit('quiz:configure', { mode: 'teams' });
    a.s.emit('quiz:start');
    await settle();
    expect(host.host()).toMatchObject({ phase: 'lobby', config: { mode: 'solo' } });
    tv.emit('quiz:configure', { mode: 'teams', teams: 3 });
    await settle();
    expect(host.host().config).toMatchObject({ mode: 'teams', teams: 3 });
    // Un écran sans session de famille n'ouvre rien.
    const intruder = open({ tv: true });
    const refused = await new Promise<string>((resolve) => intruder.once('connect_error', (e) => resolve(e.message)));
    expect(refused).toBeTruthy();
  });

  it('la question n’atteint que l’écran : jamais l’énoncé ni la bonne réponse sur les téléphones', async () => {
    const { tv, host, phone } = await table();
    const a = await phone('Zoé', '5e', '198.51.100.1');
    const b = await phone('Léo', '4e', '198.51.100.2');
    tv.emit('quiz:configure', { subjects: ['histoire'], questions: 5 });
    tv.emit('quiz:start');
    await settle(300);
    expect(host.host()).toMatchObject({ phase: 'announce', target: '5e', total: 6 });
    expect(a.seen.seat()).toMatchObject({ phase: 'announce', active: true });
    expect(b.seen.seat()).toMatchObject({ phase: 'announce', active: false, target: '5e' });
    await settle(QUIZ_ANNOUNCE_SECONDS * 1000);
    const shown = host.host();
    expect(shown.phase).toBe('question');
    const ref = shown.question;
    if (!ref) throw new Error('pas de question');
    const q = generate(ref.skillId, ref.level, ref.seed);
    if (q.answer.kind !== 'choice') throw new Error('pas un QCM');
    for (const p of [a, b]) {
      const wire = p.seen.text();
      expect(wire).not.toContain(q.prompt);
      expect(wire).not.toContain(ref.skillId);
      expect(wire).not.toContain('explanation');
      expect(wire).not.toContain('"right"');
    }
    expect(a.seen.seat()).toMatchObject({ phase: 'question', options: null });
    expect(a.seen.seat().choices).toBeGreaterThanOrEqual(2);
    expect(a.seen.seat().choices).toBeLessThanOrEqual(4);
    // Un téléphone hors du niveau visé répond : ignoré. Le bon répond : la révélation suit.
    b.s.emit('quiz:answer', { index: 1, choice: 0 });
    a.s.emit('quiz:answer', { index: 1, choice: q.answer.correct });
    await settle(1200);
    expect(host.host()).toMatchObject({
      phase: 'reveal',
      reveal: { correct: q.answer.correct },
    });
    expect(a.seen.seat().result).toMatchObject({ correct: true, right: q.answer.correct });
    expect(b.seen.seat().result).toBeNull();
  }, 15_000);
});
