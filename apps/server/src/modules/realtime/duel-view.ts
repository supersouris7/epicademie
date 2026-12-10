import type { Level } from '@epicademie/content';
import type { Shootout, ShootoutSide } from '@epicademie/engine';
import {
  DUEL_LIVES,
  type DuelFighter,
  type DuelQuestion,
  type DuelSide,
  type DuelView,
  type Profile,
  type SubjectId,
} from '@epicademie/shared';

/**
 * État d'un Duel en mémoire et vue envoyée à chaque joueur (docs/adr/0040, docs/adr/0060) : la question est
 * commune ; chacun voit son bilan, jamais celui de l'adversaire.
 */
export interface DuelPlayer {
  readonly profile: Profile;
  /** Sa famille : elle décide des chapitres joués. */
  readonly familyId: string;
  /** Matières qu'il a cochées en rejoignant ou en ouvrant (le serveur ne garde que les débloquées). */
  asked: readonly SubjectId[];
  /** Salon : il est prêt. */
  ready: boolean;
  /** Il a répondu faux à la question en cours (il ne peut plus y répondre). */
  answered: boolean;
  /** Dates (ms) de ses derniers messages de salon : anti-spam. */
  chatAt: number[];
  /** Déconnecté : délai avant qu'il quitte le duel. */
  away?: NodeJS.Timeout;
  /** Parti : il ne reçoit plus rien. */
  gone: boolean;
  rematch: boolean;
}

export interface Duel {
  readonly id: string;
  /**
   * Matières du duel : cochées par l'hôte (et débloquées pour lui) jusqu'au départ, puis communes
   * aux deux joueurs (elles servent aussi à la revanche).
   */
  subjects: readonly SubjectId[];
  /** Le joueur qui a ouvert la partie, puis celui qui l'a rejointe. */
  readonly players: readonly [DuelPlayer, DuelPlayer];
  /** Null tant que la partie n'a pas commencé (salon). */
  game: Shootout | null;
  /** Les deux sont prêts : les questions se préparent. */
  starting: boolean;
  /** Notions communes aux deux joueurs (remplies au lancement). */
  pool: readonly string[];
  /** Niveau des questions par notion : celui du plus faible des deux joueurs (rempli au lancement). */
  levels: ReadonlyMap<string, Level>;
  /** Numéro de la dernière question posée. */
  seq: number;
  /** Question en cours, la même pour les deux joueurs. */
  question: DuelQuestion | null;
  /** Minuteur de la question en cours (temps écoulé, ou pause après un tir dévié). */
  questionTimer?: NodeJS.Timeout;
  /** Fin de la manche ou de la pause. */
  deadline: number | null;
  /** Expiration du salon, manche, pause ou effacement, selon le moment. */
  timer?: NodeJS.Timeout;
  end: DuelView['end'];
  rematchDeadline: number | null;
}

export const duelPlayer = (profile: Profile, familyId: string): DuelPlayer => ({
  profile,
  familyId,
  asked: [],
  ready: false,
  answered: false,
  chatAt: [],
  gone: false,
  rematch: false,
});

function fighterView(d: Duel, side: ShootoutSide): DuelFighter {
  const p = d.players[side];
  const f = d.game?.fighters[side];
  return {
    id: p.profile.id,
    name: p.profile.name,
    hero: p.profile.hero,
    lives: f?.lives ?? DUEL_LIVES,
    shield: f?.shield ?? false,
    roundsWon: f?.roundsWon ?? 0,
    away: p.gone || p.away !== undefined,
  };
}

/** Le même camp, vu par ce joueur. */
const seenBy = (me: ShootoutSide, side: ShootoutSide): DuelSide => (side === me ? 'you' : 'opponent');

function outcomeView(game: Shootout | null, me: ShootoutSide) {
  const shot = game?.lastShot;
  const round = game?.roundWinner ?? null;
  const winner = game?.winner ?? null;
  return {
    lastShot: shot ? { ...shot, by: seenBy(me, shot.by) } : null,
    roundWinner: round === null || round === 'both' ? round : seenBy(me, round),
    winner: winner === null ? null : seenBy(me, winner),
  };
}

function summaryView(game: Shootout | null, me: ShootoutSide) {
  if (game?.phase !== 'over') return null;
  const { hits, shields, correct } = game.fighters[me];
  return { hits, shields, correct };
}

function rematchView(d: Duel, me: ShootoutSide) {
  if (d.rematchDeadline === null) return null;
  const them = me === 0 ? 1 : 0;
  return { deadline: d.rematchDeadline, you: d.players[me].rematch, opponent: d.players[them].rematch };
}

export function duelView(d: Duel, me: ShootoutSide): DuelView {
  return {
    id: d.id,
    subjects: d.game ? d.subjects : [],
    phase: d.game?.phase ?? 'lobby',
    you: fighterView(d, me),
    opponent: fighterView(d, me === 0 ? 1 : 0),
    round: d.game?.round ?? 1,
    deadline: d.deadline,
    question: d.question,
    answered: d.players[me].answered,
    host: me === 0,
    ready: d.game ? null : { you: d.players[me].ready, opponent: d.players[me === 0 ? 1 : 0].ready },
    ...outcomeView(d.game, me),
    end: d.end,
    summary: summaryView(d.game, me),
    rematch: rematchView(d, me),
  };
}
