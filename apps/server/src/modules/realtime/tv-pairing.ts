import { randomBytes } from 'node:crypto';
import { TV_CODE_ALPHABET, TV_CODE_LENGTH, TV_CODE_TTL_MS, cleanTvCode } from '@epicademie/shared';
import type { Clock } from '../../core/clock.ts';
import type { Random } from '../../core/random.ts';
import { createAttemptLimiter } from './attempt-limiter.ts';

/**
 * Appairage d'une télé (docs/adr/0067-quiz-tv.md) : la télé affiche un code court à usage unique et expirant ; l'hôte
 * connecté le saisit ; la télé reçoit alors un jeton d'affichage imprévisible, lié à UNE salle. Une télé liée n'a aucun
 * droit d'hôte : elle ne fait que lire (la passerelle ne lui branche aucune commande). Tout est en mémoire.
 */

export interface PairingDeps {
  readonly clock: Pick<Clock, 'now'>;
  readonly random: Pick<Random, 'int'>;
  readonly token?: () => string;
}

export type ClaimResult =
  | { readonly ok: true; readonly displayId: string }
  | { readonly ok: false; readonly reason: 'invalid' | 'tooManyAttempts' };

/** Codes en attente : au total, et par adresse. */
const MAX_PENDING = 1_000;
const MAX_PENDING_PER_KEY = 8;
/** Télés liées à une même salle : la plus ancienne est déliée au-delà. */
const MAX_SCREENS_PER_ROOM = 5;
const TOKEN_BYTES = 32;

interface Pending {
  readonly displayId: string;
  readonly key: string;
  readonly expiresAt: number;
}
interface Binding {
  readonly room: string;
  readonly label: string;
}

export function createPairing(deps: PairingDeps) {
  const { clock, random } = deps;
  const newToken = deps.token ?? (() => randomBytes(TOKEN_BYTES).toString('base64url'));
  const attempts = createAttemptLimiter(clock);
  const pending = new Map<string, Pending>();
  const bindings = new Map<string, Binding>();
  /** Salles dont l'hôte joue aussi : sa télécommande ne reçoit jamais la question (jusqu'à la fin de la salle). */
  const playing = new Set<string>();
  const now = () => clock.now().getTime();

  const purge = () => {
    for (const [code, p] of pending) if (p.expiresAt <= now()) pending.delete(code);
  };
  const dropDisplay = (displayId: string) => {
    for (const [code, p] of pending) if (p.displayId === displayId) pending.delete(code);
  };

  return {
    /** Nouveau code pour une télé (le précédent est annulé) ; null : trop de télés en attente. */
    issue(displayId: string, key: string): { code: string; ttl: number } | null {
      purge();
      dropDisplay(displayId);
      if (pending.size >= MAX_PENDING) return null;
      if ([...pending.values()].filter((p) => p.key === key).length >= MAX_PENDING_PER_KEY) return null;
      for (let draw = 0; draw < 100; draw++) {
        const code = Array.from({ length: TV_CODE_LENGTH }, () =>
          TV_CODE_ALPHABET.charAt(random.int(TV_CODE_ALPHABET.length)),
        ).join('');
        if (pending.has(code)) continue;
        pending.set(code, { displayId, key, expiresAt: now() + TV_CODE_TTL_MS });
        return { code, ttl: TV_CODE_TTL_MS };
      }
      return null;
    },

    /** La télé n'est plus là (ou s'est appairée) : son code ne sert plus. */
    forget: dropDisplay,

    /** Code saisi par une famille : valable, non expiré, à usage unique. Les essais faux sont comptés par famille. */
    claim(familyId: string, raw: string, ip: string): ClaimResult {
      purge();
      // Essais comptés par famille ET par adresse : plusieurs comptes depuis une même adresse partagent le même plafond.
      const keys = [`pair:${familyId}`, `pair-ip:${ip}`];
      if (keys.some((key) => attempts.blocked(key))) return { ok: false, reason: 'tooManyAttempts' };
      const code = cleanTvCode(raw);
      const found = code.length === TV_CODE_LENGTH ? pending.get(code) : undefined;
      if (!found) {
        for (const key of keys) attempts.fail(key);
        return { ok: false, reason: 'invalid' };
      }
      pending.delete(code);
      return { ok: true, displayId: found.displayId };
    },

    /** Lie une télé à une salle : jeton d'affichage imprévisible. Les plus anciens sont déliés (`evicted`) au-delà de la limite. */
    bind(room: string, label: string): { token: string; evicted: string[] } {
      const token = newToken();
      bindings.set(token, { room, label });
      const mine = [...bindings.entries()].filter(([, b]) => b.room === room);
      const evicted = mine.slice(0, Math.max(0, mine.length - MAX_SCREENS_PER_ROOM)).map(([old]) => old);
      for (const old of evicted) bindings.delete(old);
      return { token, evicted };
    },

    /** Salle d'un jeton d'affichage, s'il est encore lié. */
    resolve: (token: string): Binding | null => bindings.get(token) ?? null,

    /** Une télé se détache : son jeton ne sert plus. */
    unbind(token: string): void {
      bindings.delete(token);
    },

    /** La salle est terminée : tous ses jetons d'affichage disparaissent. */
    markHostPlays: (room: string) => void playing.add(room),
    hostPlays: (room: string) => playing.has(room),

    release(room: string): void {
      playing.delete(room);
      for (const [token, b] of bindings) if (b.room === room) bindings.delete(token);
    },

    stats: () => ({ pending: pending.size, tokens: bindings.size }),

    dispose(): void {
      pending.clear();
      bindings.clear();
      playing.clear();
      attempts.dispose();
    },
  };
}

export type Pairing = ReturnType<typeof createPairing>;
