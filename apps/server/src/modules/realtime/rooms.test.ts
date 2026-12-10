import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CODE_ATTEMPT_WINDOW_MS,
  PSEUDO_REFUSED,
  SEAT_SETUP_MS,
  GUEST_AVATARS,
  MATCH_GRACE_MS,
  QUIZ_TEAMS,
  type Grade,
  ROOM_CODE_ALPHABET,
  ROOM_HOST_GRACE_MS,
  ROOM_IDLE_TTL_MS,
  ROOM_LOBBY_TTL_MS,
  ROOM_MAX_TTL_MS,
  ROOM_MAX_SEATS,
  SEAT_CREATE_WINDOW_MS,
} from '@epicademie/shared';
import { systemRandom } from '../../core/random.ts';
import { createAttemptLimiter } from './attempt-limiter.ts';
import { createRooms, isJoined, type EnterResult, type RoomsDeps } from './rooms.ts';

const IP = '203.0.113.7';
const EMPTY = { rooms: 0, seats: 0, tokens: 0, addresses: 0 };
const clock = { now: () => new Date() };
const made: ReturnType<typeof createRooms>[] = [];

function setup(deps: Partial<RoomsDeps> = {}) {
  const closed: string[] = [];
  const removed: string[] = [];
  const rooms = createRooms({
    clock,
    random: systemRandom,
    onClosed: (_room, reason) => closed.push(reason),
    onSeatRemoved: (_room, _seat, reason) => removed.push(reason),
    ...deps,
  });
  made.push(rooms);
  const open = (family = 'famille-a', host = 'tv') => {
    const room = rooms.open(family, host);
    if (!room) throw new Error('salle non ouverte');
    return room;
  };
  return { rooms, open, closed, removed };
}

const entered = (r: EnterResult) => {
  if (!r.ok) throw new Error(r.reason);
  return r;
};
/** Un code bien formé qui n'est celui d'aucune des salles données. */
const wrongCode = (...taken: string[]) =>
  Array.from(ROOM_CODE_ALPHABET, (l) => l.repeat(5)).find((c) => !taken.includes(c)) ?? '';

beforeEach(() => vi.useFakeTimers({ now: new Date('2026-11-27T12:00:00Z') }));
afterEach(() => {
  for (const r of made.splice(0)) r.dispose();
  vi.useRealTimers();
});

describe('salles : codes', () => {
  it('5 lettres de l’alphabet', () => {
    const { open } = setup();
    for (let i = 0; i < 200; i++) {
      expect(open(`famille-${i}`).code).toMatch(new RegExp(`^[${ROOM_CODE_ALPHABET}]{5}$`));
    }
  });

  it('jamais deux salles ouvertes avec le même code ; abandon si aucun n’est libre', () => {
    // Tirages : BBBBB, puis encore BBBBB (déjà pris), puis CCCCC.
    const draws = [...Array<number>(10).fill(0), ...Array<number>(5).fill(1)];
    const { rooms, open } = setup({ random: { int: () => draws.shift() ?? 0 } });
    expect(open('famille-a').code).toBe('BBBBB');
    expect(open('famille-b').code).toBe('CCCCC');
    expect(rooms.open('famille-c', 'tv-c')).toBeNull();
    rooms.close('BBBBB');
    expect(open('famille-c').code).toBe('BBBBB');
  });

  it('une salle par famille : l’écran rechargé retrouve la sienne', () => {
    const { rooms, open } = setup();
    const first = open('famille-a', 'tv-1');
    expect(open('famille-a', 'tv-2').code).toBe(first.code);
    expect(rooms.stats().rooms).toBe(1);
  });

  it('saisie en minuscules acceptée', () => {
    const { rooms, open } = setup();
    const { code } = open();
    expect(rooms.joinGuest(IP, ` ${code.toLowerCase()} `).ok).toBe(true);
  });
});

describe('salles : places', () => {
  /** Un invité qui a fini son arrivée : pseudo et niveau choisis. */
  const arrive = (rooms: ReturnType<typeof createRooms>, code: string, pseudo: string, grade: Grade = '5e') => {
    const { seat } = entered(rooms.joinGuest(IP, code));
    expect(rooms.setup(code, seat.seatId, { pseudo, grade })).toEqual({ ok: true });
    return seat;
  };

  it('invité : place sans pseudo ni niveau, jeton de 32 octets, portrait tiré', () => {
    const { rooms, open } = setup();
    const { code } = open();
    const seats = Array.from({ length: 10 }, () => entered(rooms.joinGuest(IP, code)).seat);
    for (const s of seats) {
      expect(Buffer.from(s.token, 'base64url')).toHaveLength(32);
      expect(s).toMatchObject({ name: '', grade: null, team: null });
      expect(GUEST_AVATARS).toContain(s.avatar);
      expect(isJoined(s)).toBe(false);
    }
    expect(new Set(seats.map((s) => s.token)).size).toBe(10);
  });

  it('11e joueur : « salle complète » ; partie lancée : « partie en cours » ; ni l’un ni l’autre ne créent de place', () => {
    const { rooms, open } = setup();
    const full = open('famille-a');
    for (let i = 0; i < 10; i++) entered(rooms.joinGuest(IP, full.code));
    expect(rooms.joinGuest(IP, full.code)).toEqual({ ok: false, reason: 'roomFull' });
    const locked = open('famille-b');
    rooms.start(locked.code);
    expect(rooms.joinGuest(IP, locked.code)).toEqual({ ok: false, reason: 'inProgress' });
    expect(rooms.get(locked.code)).toMatchObject({ locked: true, seats: [] });
    expect(rooms.get(full.code)?.seats).toHaveLength(10);
  });

  it('créations de places plafonnées par adresse et par fenêtre : un détenteur du code ne remplit pas la salle en boucle', () => {
    const { rooms, open } = setup();
    const { code } = open();
    const first = entered(rooms.joinGuest(IP, code)).seat;
    for (let i = 0; i < ROOM_MAX_SEATS - 1; i++) {
      const { seat } = entered(rooms.joinGuest(IP, code));
      rooms.leave(code, seat.seatId);
    }
    // 10 créations faites : la 11e est refusée même si la salle n'est pas pleine.
    expect(rooms.get(code)?.seats).toHaveLength(1);
    expect(rooms.joinGuest(IP, code)).toEqual({ ok: false, reason: 'tooManySeats' });
    // La reprise de sa propre place par jeton passe encore.
    expect(entered(rooms.joinGuest(IP, code, first.token)).seat.seatId).toBe(first.seatId);
    // Une autre adresse n'est pas touchée.
    expect(rooms.joinGuest('198.51.100.9', code).ok).toBe(true);
    // Après la fenêtre, de nouveau accepté (la salle peut avoir expiré entre-temps : on la rouvre).
    vi.advanceTimersByTime(SEAT_CREATE_WINDOW_MS);
    const again = open('famille-a');
    expect(rooms.joinGuest(IP, again.code).ok).toBe(true);
  });

  it('pseudo libre : accepté, refusé s’il est grossier ou déjà pris (accents et casse ignorés)', () => {
    const { rooms, open } = setup();
    const { code } = open();
    const a = arrive(rooms, code, 'Léo');
    const b = entered(rooms.joinGuest(IP, code)).seat;
    for (const bad of ['m3rde', 'M E R D E', 'léo', 'LEO', 'l e o']) {
      expect(rooms.setup(code, b.seatId, { pseudo: bad, grade: '4e' })).toEqual({ ok: false, message: PSEUDO_REFUSED });
    }
    expect(rooms.get(code)?.seats.map((s) => s.name)).toEqual(['Léo', '']);
    expect(rooms.setup(code, b.seatId, { pseudo: 'Renard bleu', grade: '4e' })).toEqual({ ok: true });
    // Son propre pseudo n'est pas « déjà pris ».
    expect(rooms.setup(code, a.seatId, { pseudo: 'Léo' })).toEqual({ ok: true });
  });

  it('3 changements de pseudo au plus, le premier choix ne compte pas', () => {
    const { rooms, open } = setup();
    const { code } = open();
    const a = arrive(rooms, code, 'Un');
    for (const p of ['Deux', 'Trois', 'Quatre'])
      expect(rooms.setup(code, a.seatId, { pseudo: p })).toEqual({ ok: true });
    expect(rooms.setup(code, a.seatId, { pseudo: 'Cinq' })).toMatchObject({ ok: false });
    expect(rooms.get(code)?.seats[0]?.name).toBe('Quatre');
  });

  it('arrivée inachevée : place libérée après le délai ; au lancement aussi', () => {
    const { rooms, open, removed } = setup();
    const { code } = open();
    const slow = entered(rooms.joinGuest(IP, code)).seat;
    rooms.attach(code, slow.seatId, 'c1');
    rooms.attach(code, arrive(rooms, code, 'Zoé').seatId, 'c2');
    vi.advanceTimersByTime(SEAT_SETUP_MS - 1);
    expect(rooms.get(code)?.seats).toHaveLength(2);
    vi.advanceTimersByTime(1);
    expect(removed).toEqual(['left']);
    expect(rooms.get(code)?.seats.map((s) => s.name)).toEqual(['Zoé']);
    entered(rooms.joinGuest(IP, code));
    rooms.start(code);
    expect(rooms.get(code)?.seats.map((s) => s.name)).toEqual(['Zoé']);
  });

  it('jeton valide : même place dans les 30 s (même salle verrouillée), refusé après', () => {
    const { rooms, open, removed } = setup();
    const { code } = open();
    const seat = arrive(rooms, code, 'Zoé');
    rooms.attach(code, seat.seatId, 'c1');
    rooms.start(code);
    rooms.disconnect(code, seat.seatId, 'c1');
    vi.advanceTimersByTime(MATCH_GRACE_MS - 1);
    const back = entered(rooms.joinGuest(IP, code, seat.token));
    expect(back.seat).toMatchObject({ seatId: seat.seatId, name: 'Zoé', grade: '5e' });
    rooms.attach(code, seat.seatId, 'c2');
    // La fermeture tardive de l'ancienne connexion ne compte plus.
    rooms.disconnect(code, seat.seatId, 'c1');
    vi.advanceTimersByTime(MATCH_GRACE_MS * 2);
    expect(rooms.get(code)?.seats).toHaveLength(1);
    rooms.disconnect(code, seat.seatId, 'c2');
    vi.advanceTimersByTime(MATCH_GRACE_MS);
    expect(removed).toEqual(['disconnected']);
    expect(rooms.joinGuest(IP, code, seat.token).ok).toBe(false);
    expect(rooms.stats()).toMatchObject({ seats: 0, tokens: 0 });
  });

  it('jeton d’une autre salle ou inconnu : aucune place créée', () => {
    const { rooms, open } = setup();
    const a = open('famille-a');
    const b = open('famille-b');
    const { seat } = entered(rooms.joinGuest(IP, a.code));
    expect(rooms.joinGuest(IP, b.code, seat.token)).toEqual({ ok: false, reason: 'roomUnavailable' });
    expect(rooms.joinGuest(IP, a.code, 'faux').ok).toBe(false);
    expect(rooms.stats().seats).toBe(1);
  });

  it('place prise sans connexion : libérée après le délai', () => {
    const { rooms, open } = setup();
    const { code } = open();
    entered(rooms.joinGuest(IP, code));
    vi.advanceTimersByTime(MATCH_GRACE_MS);
    expect(rooms.get(code)?.seats).toEqual([]);
  });

  it('niveau, portrait et libellés ; au salon seulement (les libellés se demandent en cours de partie)', () => {
    const { rooms, open } = setup();
    const { code } = open();
    const a = arrive(rooms, code, 'Zoé', 'cm2');
    rooms.setup(code, a.seatId, { avatar: '07', grade: '3e' });
    expect(rooms.get(code)?.seats[0]).toMatchObject({ avatar: '07', grade: '3e', labels: false });
    rooms.start(code);
    rooms.setup(code, a.seatId, { avatar: '09', grade: 'cm1', pseudo: 'Autre', labels: true });
    expect(rooms.get(code)?.seats[0]).toMatchObject({ avatar: '07', grade: '3e', name: 'Zoé', labels: true });
  });

  it('départ et retrait par l’hôte : la place et son jeton disparaissent', () => {
    const { rooms, open, removed } = setup();
    const { code } = open();
    const a = entered(rooms.joinGuest(IP, code)).seat;
    const b = entered(rooms.joinGuest(IP, code)).seat;
    rooms.leave(code, a.seatId);
    rooms.kick(code, b.seatId);
    expect(removed).toEqual(['left', 'kicked']);
    expect(rooms.stats()).toMatchObject({ seats: 0, tokens: 0 });
  });

  it('rouvrir après la partie : les nouveaux peuvent entrer', () => {
    const { rooms, open } = setup();
    const { code } = open();
    arrive(rooms, code, 'Zoé');
    rooms.start(code);
    expect(rooms.joinGuest(IP, code).ok).toBe(false);
    rooms.reopen(code);
    expect(rooms.joinGuest(IP, code).ok).toBe(true);
  });
});

describe('salles : équipes', () => {
  const team = (rooms: ReturnType<typeof createRooms>, code: string) => rooms.get(code)?.seats.map((s) => s.team) ?? [];
  const arriveN = (rooms: ReturnType<typeof createRooms>, code: string, n: number) =>
    Array.from({ length: n }, (_, i) => {
      const { seat } = entered(rooms.joinGuest(IP, code));
      rooms.setup(code, seat.seatId, { pseudo: `Joueur ${i}`, grade: '5e' });
      return seat;
    });
  const gap = (rooms: ReturnType<typeof createRooms>, code: string, count: number) => {
    const sizes = QUIZ_TEAMS.slice(0, count).map((t) => team(rooms, code).filter((x) => x === t).length);
    return Math.max(...sizes) - Math.min(...sizes);
  };

  it('répartition auto : écart d’un joueur au plus aux arrivées, aux départs et au changement du nombre d’équipes', () => {
    const { rooms, open } = setup();
    const { code } = open();
    rooms.configureTeams(code, { count: 3, split: 'auto' });
    const seats = arriveN(rooms, code, 7);
    expect(gap(rooms, code, 3)).toBeLessThanOrEqual(1);
    for (const s of seats.slice(0, 3)) {
      rooms.leave(code, s.seatId);
      expect(gap(rooms, code, 3)).toBeLessThanOrEqual(1);
    }
    for (const count of [2, 4, 3]) {
      rooms.configureTeams(code, { count, split: 'auto' });
      expect(gap(rooms, code, count)).toBeLessThanOrEqual(1);
      expect(team(rooms, code).every((t) => t !== null)).toBe(true);
    }
    rooms.configureTeams(code, { count: 0, split: 'auto' });
    expect(team(rooms, code).every((t) => t === null)).toBe(true);
  });

  it('« chacun choisit » : équipe vide au départ, choix refusé si l’équipe a 2 joueurs de plus que la plus petite', () => {
    const { rooms, open } = setup();
    const { code } = open();
    rooms.configureTeams(code, { count: 2, split: 'choice' });
    const [a, b, c] = arriveN(rooms, code, 3);
    expect(team(rooms, code)).toEqual([null, null, null]);
    expect(rooms.setup(code, a?.seatId ?? '', { team: 'dragons' })).toEqual({ ok: true });
    expect(rooms.setup(code, b?.seatId ?? '', { team: 'dragons' })).toEqual({ ok: true });
    // 2 contre 0 : une troisième place chez les Dragons romprait l'équilibre.
    expect(rooms.setup(code, c?.seatId ?? '', { team: 'dragons' })).toMatchObject({ ok: false });
    expect(rooms.setup(code, c?.seatId ?? '', { team: 'requins' })).toEqual({ ok: true });
    expect(rooms.setup(code, c?.seatId ?? '', { team: 'lezards' })).toMatchObject({ ok: false });
    expect(team(rooms, code)).toEqual(['dragons', 'dragons', 'requins']);
  });

  it('hôte : un joueur passe à l’équipe suivante, au salon seulement', () => {
    const { rooms, open } = setup();
    const { code } = open();
    rooms.configureTeams(code, { count: 2, split: 'auto' });
    const [a] = arriveN(rooms, code, 2);
    expect(team(rooms, code)).toEqual(['dragons', 'requins']);
    rooms.moveTeam(code, a?.seatId ?? '');
    expect(team(rooms, code)).toEqual(['requins', 'requins']);
    rooms.start(code);
    rooms.moveTeam(code, a?.seatId ?? '');
    expect(team(rooms, code)).toEqual(['requins', 'requins']);
  });
});

describe('salles : codes faux', () => {
  it('11e code faux d’une même adresse refusé, de nouveau accepté après la fenêtre', () => {
    const onCodeFailure = vi.fn();
    const { rooms, open } = setup({ onCodeFailure });
    const { code } = open();
    for (let i = 0; i < 10; i++) {
      expect(rooms.joinGuest(IP, wrongCode(code))).toEqual({ ok: false, reason: 'unknownCode' });
      vi.advanceTimersByTime(1000);
    }
    expect(rooms.joinGuest(IP, wrongCode(code))).toEqual({ ok: false, reason: 'tooManyAttempts' });
    // Même un code juste est refusé ; un code mal formé compte comme les autres.
    expect(rooms.joinGuest(IP, code)).toEqual({ ok: false, reason: 'tooManyAttempts' });
    expect(onCodeFailure).toHaveBeenCalledTimes(10);
    // Une autre adresse n'est pas touchée.
    expect(rooms.joinGuest('198.51.100.1', code).ok).toBe(true);
    // Blocage d'une fenêtre entière après le 10e échec.
    vi.advanceTimersByTime(CODE_ATTEMPT_WINDOW_MS - 1001);
    expect(rooms.joinGuest(IP, code).ok).toBe(false);
    vi.advanceTimersByTime(1001);
    const again = open('famille-a');
    expect(rooms.joinGuest(IP, again.code).ok).toBe(true);
  });

  it('fenêtre glissante : des échecs espacés ne bloquent pas', () => {
    const { rooms } = setup();
    for (let i = 0; i < 30; i++) {
      expect(rooms.joinGuest(IP, 'zzz')).toEqual({ ok: false, reason: 'unknownCode' });
      vi.advanceTimersByTime(CODE_ATTEMPT_WINDOW_MS / 5);
    }
  });

  it('changer d’adresse dans le même préfixe IPv6 ne remet pas le compteur à zéro', () => {
    const { rooms } = setup();
    for (let i = 0; i < 10; i++) rooms.joinGuest(`2001:db8:1:2::${i}`, 'ZZZZZ');
    expect(rooms.joinGuest('2001:db8:1:2:ffff::1', 'ZZZZZ')).toEqual({ ok: false, reason: 'tooManyAttempts' });
  });

  it('adresse bloquée : un joueur déjà placé reprend quand même sa place', () => {
    const { rooms, open } = setup();
    const { code } = open();
    const { seat } = entered(rooms.joinGuest(IP, code));
    for (let i = 0; i < 10; i++) rooms.joinGuest(IP, 'ZZZZZ');
    expect(entered(rooms.joinGuest(IP, code, seat.token)).seat.seatId).toBe(seat.seatId);
    expect(rooms.joinGuest(IP, code, 'faux')).toEqual({ ok: false, reason: 'tooManyAttempts' });
  });
});

describe('salles : expirations et effacement', () => {
  /** Salle avec un invité connecté et un code faux noté. */
  const busy = () => {
    const s = setup();
    const { code } = s.open();
    const { seat } = entered(s.rooms.joinGuest(IP, code));
    s.rooms.attach(code, seat.seatId, 'c1');
    s.rooms.joinGuest(IP, 'ZZZZZ');
    return { ...s, code, seat };
  };
  const elapse = (ms: number, rooms: ReturnType<typeof createRooms>, code: string) => {
    for (let left = ms; left > 0; left -= 60_000) {
      vi.advanceTimersByTime(Math.min(left, 60_000));
      rooms.touch(code);
    }
  };

  it('salle jamais lancée : fermée à 10 min', () => {
    const { rooms, code, closed } = busy();
    elapse(ROOM_LOBBY_TTL_MS - 1, rooms, code);
    expect(closed).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(closed).toEqual(['expired']);
    expect(rooms.stats()).toMatchObject({ rooms: 0, seats: 0, tokens: 0 });
  });

  it('salle inactive : fermée à 15 min', () => {
    const { rooms, code, closed } = busy();
    rooms.start(code);
    vi.advanceTimersByTime(ROOM_IDLE_TTL_MS - 1);
    expect(closed).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(closed).toEqual(['expired']);
    expect(rooms.stats()).toEqual(EMPTY);
  });

  it('durée totale : 2 h au plus, même active', () => {
    const { rooms, code, closed } = busy();
    rooms.start(code);
    elapse(ROOM_MAX_TTL_MS - 60_000, rooms, code);
    expect(closed).toEqual([]);
    vi.advanceTimersByTime(60_000);
    expect(closed).toEqual(['expired']);
    expect(rooms.stats()).toEqual(EMPTY);
  });

  it('hôte absent : la salle survit bien au-delà de 60 s et ferme après la grâce', () => {
    const { rooms, open, code, closed } = busy();
    rooms.start(code);
    rooms.hostDisconnected('tv');
    // Longtemps après l'ancienne grâce de 60 s : toujours là, et l'écran revenu retrouve sa salle.
    elapse(ROOM_HOST_GRACE_MS - 60_000, rooms, code);
    expect(closed).toEqual([]);
    expect(open('famille-a', 'tv-2').code).toBe(code);
    // Sans retour sous la grâce : fermée.
    rooms.hostDisconnected('tv-2');
    elapse(ROOM_HOST_GRACE_MS, rooms, code);
    expect(closed).toEqual(['host-left']);
    expect(rooms.stats()).toMatchObject({ rooms: 0, seats: 0, tokens: 0 });
  });

  it('après fermeture : registre vide, adresse oubliée à la fin de sa fenêtre', () => {
    const { rooms, code, seat, closed } = busy();
    rooms.close(code);
    expect(closed).toEqual(['host']);
    expect(rooms.get(code)).toBeNull();
    expect(rooms.stats()).toEqual({ ...EMPTY, addresses: 1 });
    // Deux minuteurs : un par limiteur (échecs de code, créations de places).
    expect(vi.getTimerCount()).toBe(2);
    expect(rooms.joinGuest('198.51.100.1', code, seat.token).ok).toBe(false);
    vi.advanceTimersByTime(CODE_ATTEMPT_WINDOW_MS);
    expect(rooms.stats()).toEqual(EMPTY);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('compte les salles ouvertes ; arrêt du serveur : plus aucun minuteur', () => {
    const onCountChange = vi.fn();
    const { rooms, open } = setup({ onCountChange });
    open('famille-a');
    rooms.joinGuest(IP, 'ZZZZZ');
    expect(onCountChange).toHaveBeenLastCalledWith(1);
    rooms.dispose();
    expect(onCountChange).toHaveBeenLastCalledWith(0);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('limiteur : mémoire bornée', () => {
  it('au-delà de la borne, l’adresse la plus ancienne est oubliée', () => {
    const limiter = createAttemptLimiter(clock);
    for (let i = 0; i < 10_001; i++) limiter.fail(`adresse-${i}`);
    expect(limiter.size()).toBe(10_000);
    limiter.dispose();
    expect(limiter.size()).toBe(0);
  });
});
