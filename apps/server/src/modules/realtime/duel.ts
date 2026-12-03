import { randomUUID } from 'node:crypto';
import { check, formatAnswer, generate, type Level } from '@epicademie/content';
import {
  endShootoutRound,
  nextShootoutRound,
  referenceSecondsOf,
  shoot,
  startShootout,
  stopShootout,
  type ShootoutSide,
} from '@epicademie/engine';
import {
  DUEL_INVITE_COOLDOWN_MS,
  DUEL_INVITE_TTL_MS,
  DUEL_MISS_PAUSE_MS,
  DUEL_QUESTION_SECONDS,
  DUEL_REMATCH_TTL_MS,
  DUEL_ROUND_BREAK_SECONDS,
  DUEL_ROUND_SECONDS,
  MATCH_GRACE_MS,
  type DuelAnswer,
  type DuelChallenge,
  type DuelRespond,
  type DuelView,
  type Profile,
  type ServerToClientEvents,
  type SubjectId,
} from '@epicademie/shared';
import type { Clock } from '../../core/clock.ts';
import type { Random } from '../../core/random.ts';
import { drawFromPool } from './class-pool.ts';
import {
  duelAccess,
  isOpenSubject,
  lockedNotice,
  medalLevel,
  unlockedSubjects,
  type DuelAccessDeps,
} from './duel-access.ts';
import { duelPlayer, duelView, type Duel, type DuelPlayer } from './duel-view.ts';
import type { Presence } from './presence.ts';

/**
 * Duel à distance (docs/adr/0040) : un joueur défie un joueur lié, en ligne et libre ; après
 * acceptation, chacun répond à sa propre file de questions (ses notions médaillées, dans les
 * chapitres de sa famille). Le duel porte sur les matières communes : débloquées (docs/adr/0048)
 * et cochées par chacun, sans jamais révéler à l'un celles de l'autre. Les
 * règles (vies, boucliers, manches) sont dans @epicademie/engine ; ici, l'orchestration, la
 * correction et les minuteurs. État en mémoire : rien n'est écrit en base, aucune récompense ni
 * maîtrise enregistrée.
 */

export interface DuelDeps extends DuelAccessDeps {
  readonly presence: Presence;
  readonly clock: Pick<Clock, 'now'>;
  readonly random: Pick<Random, 'seed'>;
  /** Joueur déjà occupé par un autre mode (arène en cours). */
  readonly isBusyElsewhere: (profileId: string) => boolean;
  /** Un duel démarre : ses joueurs quittent les salons des autres modes. */
  readonly onStart?: (playerIds: readonly string[]) => void;
  /** La liste des joueurs occupés a changé (diffusion de la présence). */
  readonly onBusyChange: () => void;
  readonly onCountChange?: (open: number) => void;
}

/** Premières questions de chaque joueur au niveau 1, ensuite niveau de sa médaille sur la notion. */
const WARMUP_QUESTIONS = 4;

const SIDES: readonly ShootoutSide[] = [0, 1];

const sameSubjects = (a: readonly SubjectId[], b: readonly SubjectId[]) =>
  a.length === b.length && a.every((s) => b.includes(s));

type Emit = <E extends keyof ServerToClientEvents>(
  profileId: string,
  event: E,
  ...args: Parameters<ServerToClientEvents[E]>
) => void;

const sideOf = (d: Duel, profileId: string): ShootoutSide => (d.players[0].profile.id === profileId ? 0 : 1);
const idsOf = (d: Duel) => d.players.map((p) => p.profile.id);
/** Partie commencée et pas finie. */
const running = (d: Duel) => d.game !== null && d.end === null;

/** Coupe la question en cours d'un joueur et son minuteur. */
const clearQuestion = (p: DuelPlayer) => {
  clearTimeout(p.timer);
  p.question = null;
};

/** Registre des duels en mémoire : recherche par joueur, diffusion des vues, effacement. */
function createRegistry({ presence, onBusyChange, onCountChange }: DuelDeps) {
  const duels = new Map<string, Duel>();
  const emit: Emit = (profileId, event, ...args) => presence.emit(profileId, event, ...args);

  /** Duels où ce joueur est encore présent. */
  const of = (profileId: string) =>
    [...duels.values()].filter((d) => d.players.some((p) => p.profile.id === profileId && !p.gone));

  /** Chacun sa vue ; une invitation en attente n'est montrée qu'à celui qui l'a envoyée. */
  const push = (d: Duel) => {
    for (const side of d.game ? SIDES : [0 as const]) {
      const p = d.players[side];
      if (!p.gone) emit(p.profile.id, 'duel', duelView(d, side));
    }
  };

  /** Un joueur connecté du duel n'est plus lié à l'autre (vérifié même si l'autre est coupé). */
  const severed = (d: Duel) => {
    return SIDES.some((side) => {
      const me = d.players[side];
      const other = d.players[side === 0 ? 1 : 0];
      return presence.isOnline(me.profile.id) && !presence.reaches(me.profile.id, other.profile.id, other.familyId);
    });
  };

  const add = (d: Duel) => {
    duels.set(d.id, d);
    onCountChange?.(duels.size);
  };

  const remove = (d: Duel) => {
    clearTimeout(d.timer);
    for (const p of d.players) {
      clearTimeout(p.timer);
      clearTimeout(p.away);
    }
    duels.delete(d.id);
    onCountChange?.(duels.size);
  };

  /** Efface le duel pour ses joueurs (invitation refusée ou expirée, liaison retirée). */
  const closeAll = (d: Duel) => {
    for (const p of d.players) if (!p.gone) emit(p.profile.id, 'duel:closed', d.id);
    remove(d);
    onBusyChange();
  };

  return { duels, emit, of, push, severed, add, remove, closeAll };
}

type Registry = ReturnType<typeof createRegistry>;

/** Déroulé d'une partie : files de questions, tirs, manches, fin. */
function createMatch({ clock, random, onBusyChange }: DuelDeps, { push, remove }: Registry) {
  const nextQuestion = (d: Duel, side: ShootoutSide) => {
    const p = d.players[side];
    clearQuestion(p);
    const level = (skillId: string): Level => (p.seq < WARMUP_QUESTIONS ? 1 : (p.levels.get(skillId) ?? 1));
    const ref = drawFromPool(p.pool, random.seed(), level);
    if (!ref) return;
    const ms = DUEL_QUESTION_SECONDS * 1000;
    p.seq += 1;
    p.question = { ...ref, seq: p.seq, deadline: clock.now().getTime() + ms };
    p.timer = setTimeout(() => resolve(d, side, false), ms);
  };

  const beginRound = (d: Duel) => {
    const ms = DUEL_ROUND_SECONDS * 1000;
    clearTimeout(d.timer);
    d.deadline = clock.now().getTime() + ms;
    d.timer = setTimeout(() => {
      if (!d.game) return;
      d.game = endShootoutRound(d.game);
      endRound(d);
      // La fin de partie a déjà diffusé son état.
      if (d.end === null) push(d);
    }, ms);
    for (const side of SIDES) nextQuestion(d, side);
  };

  /** Fin de partie : bilan consultable le temps de proposer la revanche, puis effacement. */
  const finish = (d: Duel, end: NonNullable<DuelView['end']>) => {
    clearTimeout(d.timer);
    d.players.forEach(clearQuestion);
    d.end = end;
    d.deadline = null;
    d.rematchDeadline = end === 'match' ? clock.now().getTime() + DUEL_REMATCH_TTL_MS : null;
    d.timer = setTimeout(() => {
      d.rematchDeadline = null;
      push(d);
      remove(d);
    }, DUEL_REMATCH_TTL_MS);
    push(d);
    onBusyChange();
  };

  /** La manche vient de se terminer : pause avant la suivante, ou fin du match. */
  const endRound = (d: Duel) => {
    if (d.game?.phase === 'over') {
      finish(d, 'match');
      return;
    }
    const ms = DUEL_ROUND_BREAK_SECONDS * 1000;
    clearTimeout(d.timer);
    d.players.forEach(clearQuestion);
    d.deadline = clock.now().getTime() + ms;
    d.timer = setTimeout(() => {
      if (!d.game) return;
      d.game = nextShootoutRound(d.game);
      beginRound(d);
      push(d);
    }, ms);
  };

  /** Après un tir dévié, la question suivante du joueur se fait attendre. */
  const pause = (d: Duel, side: ShootoutSide) => {
    const p = d.players[side];
    clearQuestion(p);
    p.timer = setTimeout(() => {
      nextQuestion(d, side);
      push(d);
    }, DUEL_MISS_PAUSE_MS);
  };

  /** Réponse corrigée ou temps écoulé : le tir part, puis la question suivante du joueur. */
  const resolve = (d: Duel, side: ShootoutSide, correct: boolean, fast = false) => {
    if (d.game?.phase !== 'playing') return;
    d.game = shoot(d.game, side, correct, fast);
    if (d.game.phase !== 'playing') endRound(d);
    else if (correct) nextQuestion(d, side);
    else pause(d, side);
    // La fin de partie a déjà diffusé son état.
    if (d.end === null) push(d);
  };

  return { beginRound, finish, resolve };
}

/** Invitations : défi, lancement, revanche. */
function createInvitations(deps: DuelDeps, registry: Registry, match: ReturnType<typeof createMatch>) {
  const { presence, isBusyElsewhere, onBusyChange } = deps;
  const { duels, emit, of, push, remove, closeAll } = registry;

  const isBusy = (profileId: string) => of(profileId).some((d) => d.end === null && (running(d) || d.starting));
  const free = (profileId: string) => presence.isOnline(profileId) && !isBusy(profileId) && !isBusyElsewhere(profileId);
  const seat = (profileId: string) => ({ profileId, familyId: presence.familyOf(profileId) ?? '' });
  const subjectsFor = (profileId: string) => unlockedSubjects(deps, seat(profileId));

  /** Matières cochées par un joueur et débloquées pour lui. */
  const playable = async (profileId: string, asked: readonly SubjectId[]) => {
    const unlocked = await subjectsFor(profileId);
    return asked.filter((s) => unlocked.includes(s));
  };

  /** Refus neutre (aucune matière commune) envoyé aux camps demandés. */
  const refuseNoCommon = (d: Duel, sides = SIDES) => {
    for (const side of sides) {
      const other = d.players[side === 0 ? 1 : 0].profile;
      emit(d.players[side].profile.id, 'duel:locked', lockedNotice(other.id));
    }
  };

  /** Le joueur quitte un bilan de fin de partie : plus de revanche pour l'autre. */
  const quitOver = (d: Duel, side: ShootoutSide) => {
    const p = d.players[side];
    clearTimeout(p.away);
    p.away = undefined;
    p.gone = true;
    d.rematchDeadline = null;
    if (d.players.every((x) => x.gone)) remove(d);
    else push(d);
  };

  /** Départ (volontaire, ou reconnexion manquée) : fin propre, sans vainqueur. */
  const drop = (d: Duel, side: ShootoutSide) => {
    if (!d.game) {
      closeAll(d);
      return;
    }
    if (d.end !== null) {
      quitOver(d, side);
      return;
    }
    const p = d.players[side];
    clearTimeout(p.away);
    p.away = undefined;
    p.gone = true;
    d.game = stopShootout(d.game);
    match.finish(d, 'opponent-left');
  };

  /** Bilans que le joueur quitte pour passer à autre chose. */
  const leaveOver = (profileId: string) => {
    for (const d of of(profileId)) {
      if (d.end === null) continue;
      emit(profileId, 'duel:closed', d.id);
      quitOver(d, sideOf(d, profileId));
    }
  };

  /** Les deux joueurs peuvent-ils (encore) jouer ensemble ? */
  const canMeet = (a: string, b: string) =>
    presence.linked(a, b) && [a, b].every((id) => presence.isOnline(id) && !isBusyElsewhere(id));

  /**
   * Revérifie les matières communes (cochées et débloquées pour chacun) et prépare les questions de
   * chacun, puis lance la première manche. `asked` : les matières cochées de chaque joueur.
   */
  const begin = async (d: Duel, asked: readonly [readonly SubjectId[], readonly SubjectId[]]) => {
    const ids = idsOf(d);
    d.starting = true;
    clearTimeout(d.timer);
    for (const id of ids) {
      for (const x of of(id)) if (x !== d && !x.game) closeAll(x);
      leaveOver(id);
    }
    deps.onStart?.(ids);
    onBusyChange();
    try {
      const unlocked = await Promise.all(
        d.players.map(async (p, i) => {
          const access = await Promise.all(
            (asked[i] ?? []).map(async (s) => ({
              s,
              a: await duelAccess(deps, { profileId: p.profile.id, familyId: p.familyId }, s),
            })),
          );
          return access.filter((x) => x.a.unlocked);
        }),
      );
      const medals = await Promise.all(ids.map((id) => deps.medalsOf(id)));
      // Un départ ou un retrait de liaison a pu survenir pendant l'attente.
      if (duels.get(d.id) !== d) return;
      const [a = '', b = ''] = ids;
      const common = new Set(unlocked[0]?.map((x) => x.s).filter((s) => unlocked[1]?.some((x) => x.s === s)));
      if (!canMeet(a, b) || common.size === 0) {
        if (canMeet(a, b)) refuseNoCommon(d);
        closeAll(d);
        return;
      }
      d.subjects = [...common];
      d.players.forEach((p, i) => {
        const skillIds = (unlocked[i] ?? []).filter((x) => common.has(x.s)).flatMap((x) => x.a.skillIds);
        const progress = medals[i]?.progress ?? [];
        p.pool = skillIds;
        p.levels = new Map(skillIds.map((id) => [id, medalLevel(progress.find((s) => s.skillId === id))]));
      });
      d.starting = false;
      d.game = startShootout();
      match.beginRound(d);
      push(d);
      onBusyChange();
    } catch (err) {
      if (duels.get(d.id) === d) closeAll(d);
      throw err;
    }
  };

  /** Joueur tel que connecté à cet instant (classe et famille du moment). */
  const player = (p: Profile) => duelPlayer(presence.profile(p.id) ?? p, presence.familyOf(p.id) ?? '');

  const newDuel = (subjects: readonly SubjectId[], a: Profile, b: Profile): Duel => ({
    id: randomUUID(),
    subjects,
    players: [player(a), player(b)],
    game: null,
    starting: false,
    deadline: null,
    end: null,
    rematchDeadline: null,
  });

  const invite = (d: Duel) => {
    const [{ profile }, guest] = d.players;
    emit(guest.profile.id, 'duel:invite', {
      duelId: d.id,
      from: { id: profile.id, name: profile.name, hero: profile.hero },
    });
  };

  return { isBusy, free, playable, subjectsFor, refuseNoCommon, drop, leaveOver, begin, newDuel, invite };
}

export function createDuels(deps: DuelDeps) {
  const { presence, isBusyElsewhere } = deps;
  const registry = createRegistry(deps);
  const { duels, emit, of, push, severed, add, remove, closeAll } = registry;
  /** Joueurs qui viennent d'inviter : un délai avant la prochaine invitation. */
  const cooling = new Map<string, NodeJS.Timeout>();
  const coolDown = (profileId: string) => {
    cooling.set(
      profileId,
      setTimeout(() => cooling.delete(profileId), DUEL_INVITE_COOLDOWN_MS),
    );
  };

  /** Liaison retirée, ou joueur pris par un autre mode : les duels concernés sont effacés. */
  const prune = () => {
    for (const d of [...duels.values()]) {
      const taken = !d.game && idsOf(d).some(isBusyElsewhere);
      if (severed(d) || taken) closeAll(d);
    }
  };
  const match = createMatch(deps, registry);
  const invitations = createInvitations(deps, registry, match);
  const { isBusy, free, playable, subjectsFor, refuseNoCommon } = invitations;
  const { drop, leaveOver, begin, newDuel, invite } = invitations;
  /** Défis en cours de vérification, par auteur : un départ ou un défi plus récent les abandonne. */
  const checking = new Map<string, Duel>();
  const canChallenge = (from: string, to: string) => presence.linked(from, to) && free(from) && free(to);
  /** Invitation en attente envoyée par ce joueur. */
  const sentBy = (from: string) => of(from).find((d) => !d.game && d.players[0].profile.id === from);

  return {
    /** Le joueur est-il en duel (non invitable) ? */
    isBusy,
    count: () => duels.size,

    /**
     * Défi vers un joueur lié, en ligne et libre. Il faut au moins une matière commune : cochée et
     * débloquée pour le joueur qui défie, débloquée pour l'invité (ses cases ne sont connues qu'à
     * son acceptation). Il remplace l'invitation précédente.
     */
    async challenge(profile: Profile, { to, subjects }: DuelChallenge): Promise<void> {
      const from = profile.id;
      const asked = [...new Set(subjects)].filter(isOpenSubject);
      if (to === from || asked.length === 0 || !canChallenge(from, to)) return;
      const target = presence.profile(to);
      if (!target) return;
      const sent = sentBy(from);
      // Même défi déjà en attente : l'autre n'est pas sollicité une seconde fois.
      if (sent?.players[1].profile.id === to && sameSubjects(sent.subjects, asked)) {
        push(sent);
        return;
      }
      // Trop tôt (autre joueur ou autres matières compris) : l'invitation en cours reste.
      if (cooling.has(from)) {
        if (sent) push(sent);
        return;
      }
      coolDown(from);
      const d = newDuel(asked, profile, target);
      checking.set(from, d);
      const [mine, theirs] = await Promise.all([playable(from, asked), subjectsFor(to)]);
      if (checking.get(from) !== d) return;
      checking.delete(from);
      if (!canChallenge(from, to)) return;
      // Ses matières à lui ne sont jamais envoyées à l'invité : seul le défi lui parvient.
      d.subjects = mine;
      if (!mine.some((s) => theirs.includes(s))) {
        refuseNoCommon(d, [0]);
        return;
      }
      const previous = sentBy(from);
      if (previous) closeAll(previous);
      leaveOver(from);
      d.timer = setTimeout(() => closeAll(d), DUEL_INVITE_TTL_MS);
      add(d);
      invite(d);
      push(d);
    },

    /** Réponse de l'invité à une invitation. */
    async respond(profileId: string, { duelId, accept, subjects }: DuelRespond): Promise<void> {
      const d = duels.get(duelId);
      if (d?.players[1].profile.id !== profileId || d.game || d.starting) return;
      if (!accept || severed(d)) {
        closeAll(d);
        return;
      }
      // Invité occupé ailleurs : l'invitation reste en attente.
      if (!free(profileId)) return;
      if (!free(d.players[0].profile.id)) {
        closeAll(d);
        return;
      }
      await begin(d, [d.subjects, [...new Set(subjects)].filter(isOpenSubject)]);
    },

    /** Réponse à sa question en cours (corrigée ici ; en retard ou illisible : ignorée). */
    answer(profileId: string, { seq, response }: DuelAnswer): void {
      const d = of(profileId).find(running);
      if (!d) return;
      if (severed(d)) {
        closeAll(d);
        return;
      }
      const side = sideOf(d, profileId);
      const q = d.players[side].question;
      if (q?.seq !== seq) return;
      const question = generate(q.skillId, q.level, q.seed);
      const result = check(question, response);
      if (result.invalid) return;
      // Temps de réponse mesuré par le serveur ; rapide : dans la durée de référence de la question.
      const elapsed = deps.clock.now().getTime() - (q.deadline - DUEL_QUESTION_SECONDS * 1000);
      const fast = elapsed <= referenceSecondsOf(question, formatAnswer(question)) * 1000;
      match.resolve(d, side, result.correct, fast);
    },

    /** « Revanche ? » : une nouvelle partie démarre quand les deux ont accepté. */
    async rematch(profileId: string): Promise<void> {
      const d = of(profileId).find((x) => x.rematchDeadline !== null);
      if (!d) return;
      if (severed(d)) {
        closeAll(d);
        return;
      }
      d.players[sideOf(d, profileId)].rematch = true;
      const [a, b] = d.players;
      const ids = idsOf(d);
      if (!a.rematch || !b.rematch || !ids.every(free)) {
        push(d);
        return;
      }
      for (const id of ids) emit(id, 'duel:closed', d.id);
      remove(d);
      const next = newDuel(d.subjects, a.profile, b.profile);
      add(next);
      await begin(next, [d.subjects, d.subjects]);
    },

    /** Départ volontaire : la partie en cours, sinon son invitation, sinon le bilan affiché. */
    leave(profileId: string): void {
      checking.delete(profileId);
      const mine = of(profileId);
      const d =
        mine.find(running) ??
        mine.find((x) => !x.game && (x.starting || x.players[0].profile.id === profileId)) ??
        mine.find((x) => x.end !== null);
      if (!d) return;
      if (d.game) emit(profileId, 'duel:closed', d.id);
      drop(d, sideOf(d, profileId));
    },

    /**
     * Connexion perdue : le joueur garde sa place `MATCH_GRACE_MS` (l'autre le voit
     * « déconnecté ») ; le temps continue de s'écouler.
     */
    disconnected(profileId: string): void {
      checking.delete(profileId);
      for (const d of of(profileId)) {
        const side = sideOf(d, profileId);
        const p = d.players[side];
        if (p.away) continue;
        p.away = setTimeout(() => {
          p.away = undefined;
          drop(d, side);
        }, MATCH_GRACE_MS);
        push(d);
      }
    },

    /** Nouvelle connexion du joueur : il reprend sa place et reçoit l'état en cours. */
    reconnected(profileId: string): void {
      for (const d of of(profileId)) {
        const p = d.players[sideOf(d, profileId)];
        clearTimeout(p.away);
        p.away = undefined;
      }
      // La liaison a pu être retirée pendant la coupure : vérifiée avant tout envoi.
      prune();
      for (const d of of(profileId)) {
        const side = sideOf(d, profileId);
        if (d.game || side === 0) push(d);
        else if (!d.starting) invite(d);
      }
    },

    prune,

    /** Arrêt du serveur : plus aucun minuteur actif. */
    dispose(): void {
      for (const d of [...duels.values()]) remove(d);
      for (const timer of cooling.values()) clearTimeout(timer);
      cooling.clear();
      checking.clear();
    },
  };
}

export type Duels = ReturnType<typeof createDuels>;
