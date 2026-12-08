import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CODE_ATTEMPT_LIMIT, TV_CODE_ALPHABET, TV_CODE_LENGTH, TV_CODE_TTL_MS } from '@epicademie/shared';
import { systemRandom } from '../../core/random.ts';
import { createPairing } from './tv-pairing.ts';

const clock = { now: () => new Date() };
const made: ReturnType<typeof createPairing>[] = [];
const pairing = () => {
  const p = createPairing({ clock, random: systemRandom });
  made.push(p);
  return p;
};
const issue = (p: ReturnType<typeof pairing>, display = 'tv1', key = 'ip1') => {
  const issued = p.issue(display, key);
  if (!issued) throw new Error('pas de code');
  return issued;
};

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  for (const p of made.splice(0)) p.dispose();
  vi.useRealTimers();
});

describe('appairage d’une télé', () => {
  it('code de 4 caractères sans ambiguïté, valable puis consommé : un code ne sert qu’une fois', () => {
    const p = pairing();
    const { code, ttl } = issue(p);
    expect(code).toMatch(new RegExp(`^[${TV_CODE_ALPHABET}]{${TV_CODE_LENGTH}}$`));
    expect(code).not.toMatch(/[0OIL15S28BZ7]/);
    expect(ttl).toBe(TV_CODE_TTL_MS);
    expect(p.claim('famille-a', code.toLowerCase(), 'ip1')).toEqual({ ok: true, displayId: 'tv1' });
    expect(p.claim('famille-b', code, 'ip1')).toEqual({ ok: false, reason: 'invalid' });
  });

  it('code faux, trop court ou périmé refusé ; un nouveau code annule l’ancien', () => {
    const p = pairing();
    const first = issue(p).code;
    expect(p.claim('f', 'AAAA', 'ip1')).toMatchObject({ ok: false });
    expect(p.claim('f', 'A', 'ip1')).toMatchObject({ ok: false });
    const second = issue(p).code;
    expect(second).not.toBe(first);
    expect(p.claim('f', first, 'ip1')).toMatchObject({ ok: false });
    vi.advanceTimersByTime(TV_CODE_TTL_MS + 1);
    expect(p.claim('f', second, 'ip1')).toEqual({ ok: false, reason: 'invalid' });
    expect(p.stats().pending).toBe(0);
  });

  it('essais faux limités par famille : le bon code est refusé pendant le blocage', () => {
    const p = pairing();
    const { code } = issue(p);
    for (let i = 0; i < CODE_ATTEMPT_LIMIT; i++) p.claim('f', 'AAAA', 'ip1');
    expect(p.claim('f', code, 'ip1')).toEqual({ ok: false, reason: 'tooManyAttempts' });
    // Une autre famille n'est pas touchée.
    expect(p.claim('g', code, 'ip2')).toMatchObject({ ok: true });
  });

  it('essais faux comptés aussi par adresse : des comptes différents depuis une même adresse sont bloqués ensemble', () => {
    const p = pairing();
    const { code } = issue(p);
    for (let i = 0; i < CODE_ATTEMPT_LIMIT; i++) p.claim(`famille-${i}`, 'AAAA', 'ip-attaquant');
    expect(p.claim('famille-neuve', code, 'ip-attaquant')).toEqual({ ok: false, reason: 'tooManyAttempts' });
    // Une autre adresse n'est pas touchée.
    expect(p.claim('famille-neuve', code, 'ip-autre')).toMatchObject({ ok: true });
  });

  it('au-delà de 5 télés par salle, les plus anciens jetons sont retirés et signalés', () => {
    const p = pairing();
    const first = p.bind('BCDFG', 'Léa');
    const rest = Array.from({ length: 4 }, () => p.bind('BCDFG', 'Léa'));
    expect(rest.every((r) => r.evicted.length === 0)).toBe(true);
    const sixth = p.bind('BCDFG', 'Léa');
    expect(sixth.evicted).toEqual([first.token]);
    expect(p.resolve(first.token)).toBeNull();
    expect(p.resolve(sixth.token)).not.toBeNull();
  });

  it('jeton d’affichage imprévisible, lié à une salle, effacé avec elle ; une télé détachée le perd', () => {
    const p = pairing();
    const a = p.bind('BCDFG', 'Léa').token;
    const b = p.bind('BCDFG', 'Léa').token;
    expect(a).not.toBe(b);
    expect(a.length).toBeGreaterThanOrEqual(40);
    expect(p.resolve(a)).toEqual({ room: 'BCDFG', label: 'Léa' });
    p.unbind(a);
    expect(p.resolve(a)).toBeNull();
    p.release('BCDFG');
    expect(p.resolve(b)).toBeNull();
    expect(p.resolve('inconnu')).toBeNull();
    expect(p.stats().tokens).toBe(0);
  });

  it('une télé qui s’en va libère son code ; trop de télés en attente depuis une adresse : refus', () => {
    const p = pairing();
    const { code } = issue(p);
    p.forget('tv1');
    expect(p.claim('f', code, 'ip1')).toMatchObject({ ok: false });
    for (let i = 0; i < 8; i++) issue(p, `tv-${i}`, 'ip-x');
    expect(p.issue('tv-extra', 'ip-x')).toBeNull();
    expect(p.issue('tv-autre', 'ip-y')).not.toBeNull();
  });
});
