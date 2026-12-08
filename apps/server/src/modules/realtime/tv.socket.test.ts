import type { AddressInfo } from 'node:net';
import { io as connect, type Socket } from 'socket.io-client';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { REALTIME_REFUSALS, type QuizHostView } from '@epicademie/shared';
import { createTestApp } from '../../testing/harness.ts';
import { startRealtime } from '../../realtime.ts';

/** Appairage d'une télé par le réseau : la télé n'a aucun droit d'hôte, rien ne se crée ni ne se commande sans session. */
let t: Awaited<ReturnType<typeof createTestApp>>;
let realtime: ReturnType<typeof startRealtime>;
let url: string;
const sockets: Socket[] = [];

const once = <T>(s: Socket, event: string) => new Promise<T>((resolve) => s.once(event, resolve));
const settle = (ms = 150) => new Promise((r) => setTimeout(r, ms));
const refusal = (s: Socket) => new Promise<string>((resolve) => s.once('connect_error', (e) => resolve(e.message)));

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
function record(s: Socket) {
  const events: [string, unknown][] = [];
  s.onAny((event: string, payload: unknown) => events.push([event, payload]));
  return {
    events,
    last: (event: string): unknown => events.filter(([e]) => e === event).at(-1)?.[1],
    count: (event: string) => events.filter(([e]) => e === event).length,
    host: () => events.filter(([e]) => e === 'quiz:host').at(-1)?.[1] as QuizHostView | undefined,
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

async function waitingTv() {
  const tv = open({ display: {} });
  const seen = record(tv);
  const { code } = await once<{ code: string }>(tv, 'tv:code');
  return { tv, seen, code };
}
async function remote() {
  // Adresse propre à chaque test : les essais faux sont comptés par adresse, et le compteur survit d'un test à l'autre.
  const ip = `203.0.113.${Math.floor(Math.random() * 250) + 1}`;
  const host = open({ tv: true }, { cookie: t.family().cookie, 'x-forwarded-for': ip });
  const seen = record(host);
  await once(host, 'connect');
  host.emit('quiz:open');
  const view = await once<QuizHostView>(host, 'quiz:host');
  return { host, seen, room: view.code };
}

describe('appairage d’une télé', () => {
  it('la télé reçoit un code, l’hôte le saisit : elle reçoit un jeton, le libellé et l’écran de la salle', async () => {
    const { tv, seen, code } = await waitingTv();
    const { host, seen: hostSeen, room } = await remote();
    host.emit('tv:pair', { code, label: 'Léa' });
    const paired = await once<{ token: string; label: string }>(tv, 'tv:paired');
    expect(paired.label).toBe('Léa');
    expect(paired.token.length).toBeGreaterThanOrEqual(40);
    await settle();
    expect(seen.host()?.code).toBe(room);
    expect(hostSeen.last('tv:screens')).toBe(1);
    // L'hôte règle la salle : la télé suit.
    host.emit('quiz:configure', { questions: 5 });
    await settle();
    expect(seen.host()?.config.questions).toBe(5);
  });

  it('sans session de famille : ni salle, ni appairage', async () => {
    const { tv, seen, code } = await waitingTv();
    const intruder = open({ tv: true });
    expect(await refusal(intruder)).toBe(REALTIME_REFUSALS.unknownProfile);
    // Un invité (code de salle) ne peut pas appairer une télé.
    const { room } = await remote();
    const guest = open({ guest: { code: room } });
    await once(guest, 'quiz:joined');
    guest.emit('tv:pair', { code });
    await settle();
    expect(seen.count('tv:paired')).toBe(0);
    // Ni la télé : elle ne peut pas s'appairer elle-même.
    tv.emit('tv:pair', { code });
    await settle();
    expect(seen.count('tv:paired')).toBe(0);
  });

  it('la télé n’a aucun droit d’hôte : ni réglage, ni lancement, ni retrait, ni fermeture', async () => {
    const { tv, seen, code } = await waitingTv();
    const { host, seen: hostSeen } = await remote();
    // Avant l'appairage : rien ne s'ouvre non plus.
    tv.emit('quiz:open');
    host.emit('tv:pair', { code });
    await once(tv, 'tv:paired');
    for (const event of ['quiz:start', 'quiz:close', 'quiz:replay', 'quiz:open'] as const) tv.emit(event);
    tv.emit('quiz:configure', { mode: 'teams', questions: 15 });
    tv.emit('quiz:pause', { paused: true });
    tv.emit('quiz:kick', { seatId: crypto.randomUUID() });
    tv.emit('tv:pair', { code: 'AAAA' });
    await settle();
    expect(hostSeen.host()?.config).toMatchObject({ mode: 'solo', questions: 10 });
    expect(hostSeen.host()?.phase).toBe('lobby');
    expect(seen.count('quiz:closed')).toBe(0);
    expect(realtime.rooms.stats().rooms).toBe(1);
  });

  it('un code est à usage unique et une télé déjà appairée n’en reçoit plus', async () => {
    const { tv, seen, code } = await waitingTv();
    const a = await remote();
    a.host.emit('tv:pair', { code });
    await once(tv, 'tv:paired');
    expect(seen.count('tv:code')).toBe(1);
    // Le même code, saisi encore (autre famille) : refusé.
    const b = open({ tv: true }, { cookie: t.family().cookie });
    const bSeen = record(b);
    await once(b, 'connect');
    b.emit('quiz:open');
    await settle();
    b.emit('tv:pair', { code });
    await settle();
    expect(bSeen.last('quiz:refused')).toMatch(/code ne marche pas/);
    // Aucun nouveau code n'est affiché par la télé appairée.
    await settle(300);
    expect(seen.count('tv:code')).toBe(1);
  });

  it('code faux : refus, puis blocage après trop d’essais', async () => {
    const { host, seen } = await remote();
    for (let i = 0; i < 10; i++) host.emit('tv:pair', { code: 'AAAA' });
    await settle(300);
    host.emit('tv:pair', { code: 'AAAA' });
    await settle();
    expect(seen.last('quiz:refused')).toBe(REALTIME_REFUSALS.tooManyAttempts);
  });

  it('la télé se reconnecte avec son jeton ; jeton inconnu ou salle fermée : refusé ; « déconnecter » libère le jeton', async () => {
    const { tv, code } = await waitingTv();
    const { host } = await remote();
    host.emit('tv:pair', { code, label: 'Léa' });
    const { token } = await once<{ token: string }>(tv, 'tv:paired');
    tv.disconnect();
    await settle();
    const again = open({ display: { token } });
    const seen = record(again);
    await once(again, 'tv:paired');
    await settle();
    expect(seen.host()).toBeDefined();
    expect(seen.count('tv:code')).toBe(0);
    expect(await refusal(open({ display: { token: 'x'.repeat(43) } }))).toBe(REALTIME_REFUSALS.displayExpired);
    // « Déconnecter cet écran » : le jeton ne sert plus.
    again.emit('tv:unlink');
    await settle();
    expect(await refusal(open({ display: { token } }))).toBe(REALTIME_REFUSALS.displayExpired);
  });

  it('salle fermée : la télé est prévenue et son jeton ne vaut plus rien', async () => {
    const { tv, code } = await waitingTv();
    const { host } = await remote();
    host.emit('tv:pair', { code });
    const { token } = await once<{ token: string }>(tv, 'tv:paired');
    const closed = once<string>(tv, 'quiz:closed');
    host.emit('quiz:close');
    expect(await closed).toBe('host');
    await settle();
    expect(await refusal(open({ display: { token } }))).toBe(REALTIME_REFUSALS.displayExpired);
  });

  it('la télécommande ne reçoit jamais la référence de la question avant la révélation ; la télé, si', async () => {
    const { tv, seen: tvSeen, code } = await waitingTv();
    const { host, seen: remoteSeen, room } = await remote();
    // Une télé est appairée : même un appareil qui s'annonce comme écran de partie ne reçoit plus la question.
    const screen = open({ tv: true }, { cookie: t.family().cookie });
    const screenSeen = record(screen);
    await once(screen, 'connect');
    screen.emit('quiz:open', { screen: true });
    host.emit('tv:pair', { code });
    await once(tv, 'tv:paired');
    for (const pseudo of ['Zoé', 'Léo']) {
      const g = open({ guest: { code: room } });
      await once(g, 'quiz:joined');
      g.emit('quiz:setup', { pseudo, grade: '5e' });
    }
    await settle();
    host.emit('quiz:configure', { subjects: ['histoire'], questions: 5 });
    host.emit('quiz:start');
    await settle(4500);
    const views = (s: ReturnType<typeof record>) =>
      s.events.filter(([e]) => e === 'quiz:host').map(([, v]) => v as QuizHostView);
    expect(remoteSeen.host()?.phase).toBe('question');
    for (const v of views(remoteSeen)) expect(v.question).toBeNull();
    expect(JSON.stringify(remoteSeen.events)).not.toMatch(/skillId|"seed"/);
    // L'état utile reste : phase, numéro, niveau visé, compte à rebours.
    expect(remoteSeen.host()).toMatchObject({ target: '5e', clock: { index: 1, total: 5 } });
    expect(tvSeen.host()?.question).toMatchObject({ skillId: expect.any(String) as string });
    expect(screenSeen.host()?.phase).toBe('question');
    expect(screenSeen.host()?.question).toBeNull();
    // À la révélation, la télécommande reçoit la bonne réponse et l'explication, toujours sans référence.
    for (let i = 0; i < 60 && remoteSeen.host()?.phase !== 'reveal'; i++) await settle(500);
    const revealed = remoteSeen.host();
    expect(revealed?.phase).toBe('reveal');
    expect(revealed?.reveal).toMatchObject({ correct: expect.any(Number) as number });
    expect(JSON.stringify(remoteSeen.events)).not.toMatch(/skillId|"seed"/);
  }, 60_000);

  it('hôte qui joue aussi : même en annonçant `screen: true`, aucune socket de l’hôte ne reçoit la question ; la télé, si', async () => {
    const { tv, seen: tvSeen, code } = await waitingTv();
    const host = open({ tv: true }, { cookie: t.family().cookie });
    const hostSeen = record(host);
    await once(host, 'connect');
    // Sans télé appairée, « Je joue aussi » est refusé.
    host.emit('quiz:open', { screen: true });
    const { code: room } = await once<QuizHostView>(host, 'quiz:host');
    host.emit('quiz:plays');
    await settle();
    expect(hostSeen.last('quiz:refused')).toMatch(/télé/);
    host.emit('tv:pair', { code });
    await once(tv, 'tv:paired');
    host.emit('quiz:plays');
    // Une 2e socket de l'hôte (même compte), elle aussi annoncée comme écran de partie.
    const other = open({ tv: true }, { cookie: t.family().cookie });
    const otherSeen = record(other);
    await once(other, 'connect');
    other.emit('quiz:open', { screen: true });
    for (const pseudo of ['Moi', 'Zoé']) {
      const g = open({ guest: { code: room } });
      await once(g, 'quiz:joined');
      g.emit('quiz:setup', { pseudo, grade: '5e' });
    }
    await settle();
    host.emit('quiz:configure', { subjects: ['histoire'], questions: 5 });
    host.emit('quiz:start');
    await settle(4500);
    expect(tvSeen.host()?.phase).toBe('question');
    expect(tvSeen.host()?.question).toMatchObject({ skillId: expect.any(String) as string });
    for (const seen of [hostSeen, otherSeen]) {
      expect(seen.host()?.phase).toBe('question');
      expect(JSON.stringify(seen.events)).not.toMatch(/skillId|"seed"/);
    }
  }, 30_000);

  it('plafond de télés simultanées par adresse', async () => {
    const from = { 'x-forwarded-for': '198.51.100.9' };
    for (let i = 0; i < 8; i++) {
      const tv = open({ display: {} }, from);
      await once(tv, 'tv:code');
    }
    expect(await refusal(open({ display: {} }, from))).toBe(REALTIME_REFUSALS.displayBusy);
    // Une autre adresse n'est pas touchée.
    await once(open({ display: {} }, { 'x-forwarded-for': '198.51.100.10' }), 'tv:code');
  });

  it('au-delà de 5 télés, la plus ancienne est déconnectée et ne reçoit plus la vue', async () => {
    const { host, room } = await remote();
    const screens: { tv: Socket; seen: ReturnType<typeof record> }[] = [];
    for (let i = 0; i < 6; i++) {
      const tv = open({ display: {} }, { 'x-forwarded-for': `198.51.100.${20 + i}` });
      const seen = record(tv);
      const { code } = await once<{ code: string }>(tv, 'tv:code');
      host.emit('tv:pair', { code });
      await once(tv, 'tv:paired');
      screens.push({ tv, seen });
    }
    await settle();
    expect(screens[0]?.tv.connected).toBe(false);
    expect(screens.slice(1).every((s) => s.tv.connected)).toBe(true);
    const before = screens[0]?.seen.count('quiz:host') ?? 0;
    host.emit('quiz:configure', { questions: 5 });
    await settle();
    expect(screens[0]?.seen.count('quiz:host')).toBe(before);
    expect(screens[5]?.seen.host()?.config.questions).toBe(5);
    expect(room).toBeTruthy();
  });

  it('essais faux depuis une même adresse par des comptes différents : bloqués ensemble', async () => {
    const { tv, seen, code } = await waitingTv();
    const a = open({ tv: true }, { cookie: t.family().cookie, 'x-forwarded-for': '198.51.100.50' });
    await once(a, 'connect');
    a.emit('quiz:open');
    for (let i = 0; i < 10; i++) a.emit('tv:pair', { code: 'AAAA' });
    await settle(300);
    const b = open({ tv: true }, { cookie: t.family().cookie, 'x-forwarded-for': '198.51.100.50' });
    const bSeen = record(b);
    await once(b, 'connect');
    b.emit('quiz:open');
    await settle();
    b.emit('tv:pair', { code });
    await settle();
    expect(bSeen.last('quiz:refused')).toBe(REALTIME_REFUSALS.tooManyAttempts);
    expect(seen.count('tv:paired')).toBe(0);
    expect(tv.connected).toBe(true);
  });

  it('libellé de l’hôte borné : trop long ou avec balises, l’appairage est ignoré', async () => {
    const { tv, seen, code } = await waitingTv();
    const { host } = await remote();
    host.emit('tv:pair', { code, label: 'x'.repeat(25) });
    host.emit('tv:pair', { code, label: '<img src=x onerror=alert(1)>' });
    await settle();
    expect(seen.count('tv:paired')).toBe(0);
    const paired = once<{ label: string }>(tv, 'tv:paired');
    host.emit('tv:pair', { code, label: 'Léa-Rose' });
    expect(await paired).toMatchObject({ label: 'Léa-Rose' });
  });

  it('« Je joue aussi » refusé en pleine question', async () => {
    const { tv, code } = await waitingTv();
    const { host, seen, room } = await remote();
    host.emit('tv:pair', { code });
    await once(tv, 'tv:paired');
    for (const pseudo of ['Zoé', 'Léo']) {
      const g = open({ guest: { code: room } });
      await once(g, 'quiz:joined');
      g.emit('quiz:setup', { pseudo, grade: '5e' });
    }
    await settle();
    host.emit('quiz:start');
    await settle(4500);
    expect(seen.host()?.phase).toBe('question');
    host.emit('quiz:plays');
    await settle();
    expect(seen.last('quiz:refused')).toMatch(/entre deux questions/);
  }, 15_000);

  it('télécommande coupée en pleine partie : la partie se met en pause', async () => {
    const { tv, seen, code } = await waitingTv();
    const { host, room } = await remote();
    host.emit('tv:pair', { code });
    await once(tv, 'tv:paired');
    const a = open({ guest: { code: room } });
    const b = open({ guest: { code: room } });
    for (const [s, pseudo] of [
      [a, 'Zoé'],
      [b, 'Léo'],
    ] as const) {
      await once(s, 'quiz:joined');
      s.emit('quiz:setup', { pseudo, grade: '5e' });
    }
    await settle();
    host.emit('quiz:configure', { subjects: ['histoire'], questions: 5 });
    host.emit('quiz:start');
    await settle(4500);
    expect(seen.host()?.phase).toBe('question');
    host.disconnect();
    await settle();
    expect(seen.host()?.paused).toBe(true);
  }, 15_000);
});
