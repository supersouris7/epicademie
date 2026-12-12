import { randomUUID } from 'node:crypto';
import { check, formatAnswer, generate, getChapterOfSkill, type Level } from '@epicademie/content';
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
  DUEL_CHAT_GAP_MS,
  DUEL_CHAT_MAX,
  DUEL_CHAT_WINDOW_MS,
  DUEL_MISS_PAUSE_MS,
  DUEL_OPEN_COOLDOWN_MS,
  DUEL_OPEN_TTL_MS,
  DUEL_QUESTION_SECONDS,
  DUEL_REMATCH_TTL_MS,
  DUEL_ROUND_BREAK_SECONDS,
  DUEL_ROUND_SECONDS,
  DUEL_SALON_TTL_MS,
  MATCH_GRACE_MS,
  type DuelAnswer,
  type DuelChatMessage,
  type DuelCreate,
  type DuelJoin,
  type DuelOpenGame,
  type DuelReady,
  type DuelView,
  type Profile,
  type ServerToClientEvents,
  type SubjectId,
  SUBJECTS,
} from '@epicademie/shared';
import type { Clock } from '../../core/clock.ts';
import type { Random } from '../../core/random.ts';
import { drawFromPool } from './class-pool.ts';
import {
  duelAccess,
  isOpenSubject,
  lockedNotice,
  sharedLevel,
  unlockedSubjects,
  type DuelAccessDeps,
} from './duel-access.ts';
import { duelPlayer, duelView, type Duel, type DuelPlayer } from './duel-view.ts';
import type { Presence } from './presence.ts';

/**
 * Duel à distance (docs/adr/0040, docs/adr/0060) : un joueur ouvre une partie, un joueur lié (même
 * famille, ou ami actif) la rejoint depuis la liste ; au salon, chacun se déclare prêt et peut envoyer
 * des messages prédéfinis. Au départ, les deux répondent à la MÊME question, au niveau du plus faible
 * des deux pour la notion ; la première bonne réponse tire. Le duel porte sur les matières communes :
 * débloquées (docs/adr/0048) et cochées par chacun, sans jamais révéler à l'un celles de l'autre. Les
 * règles (vies, boucliers, manches) sont dans @epicademie/engine ; ici, l'orchestration, la
 * correction et les minuteurs. État en mémoire : rien n'est écrit en base, aucune récompense ni
 * maîtrise enregistrée, aucun message conservé.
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

/** Premières questions du duel au niveau 1, ensuite niveau du plus faible des deux sur la notion. */
const WARMUP_QUESTIONS = 4;

const SIDES: readonly ShootoutSide[] = [0, 1];

type Emit = <E extends keyof ServerToClientEvents>(
  profileId: string,
  event: E,
  ...args: Parameters<ServerToClientEvents[E]>
) => void;

/** Partie ouverte : un joueur attend qu'un joueur lié la rejoigne. Ses matières ne sont jamais envoyées. */
interface OpenGame {
  readonly id: string;
  readonly host: DuelPlayer;
  /** Matières cochées par l'hôte et débloquées pour lui. */
  readonly subjects: readonly SubjectId[];
  timer?: NodeJS.Timeout;
}

const sideOf = (d: Duel, profileId: string): ShootoutSide => (d.players[0].profile.id === profileId ? 0 : 1);
const idsOf = (d: Duel) => d.players.map((p) => p.profile.id);
/** Partie commencée et pas finie. */
const running = (d: Duel) => d.game !== null && d.end === null;
/** Salon : les deux joueurs sont là, la partie n'a pas commencé. */
const inSalon = (d: Duel) => d.game === null && d.end === null;

const sameSubjects = (a: readonly SubjectId[], b: readonly SubjectId[]) =>
  a.length === b.length && a.every((s) => b.includes(s));

/** Délai par joueur avant une nouvelle tentative (ouverture d'une partie, jonction). */
function createCooldown(ms: number) {
  const timers = new Map<string, NodeJS.Timeout>();
  return {
    has: (id: string) => timers.has(id),
    start: (id: string) =>
      void timers.set(
        id,
        setTimeout(() => timers.delete(id), ms),
      ),
    clear() {
      for (const t of timers.values()) clearTimeout(t);
      timers.clear();
    },
  };
}

/** Anti-spam du salon : un délai minimal entre deux messages et un plafond par fenêtre ; le surplus est ignoré. */
function takeChatSlot(p: DuelPlayer, now: number): boolean {
  p.chatAt = p.chatAt.filter((t) => now - t < DUEL_CHAT_WINDOW_MS);
  const last = p.chatAt.at(-1);
  if (p.chatAt.length >= DUEL_CHAT_MAX || (last !== undefined && now - last < DUEL_CHAT_GAP_MS)) return false;
  p.chatAt.push(now);
  return true;
}

/** Registre des duels en mémoire : recherche par joueur, diffusion des vues, effacement. */
function createRegistry({ presence, onBusyChange, onCountChange }: DuelDeps) {
  const duels = new Map<string, Duel>();
  const opens = new Map<string, OpenGame>();
  const emit: Emit = (profileId, event, ...args) => presence.emit(profileId, event, ...args);

  /** Duels où ce joueur est encore présent. */
  const of = (profileId: string) =>
    [...duels.values()].filter((d) => d.players.some((p) => p.profile.id === profileId && !p.gone));

  /** Chacun sa vue. */
  const push = (d: Duel) => {
    for (const side of SIDES) {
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
    clearTimeout(d.questionTimer);
    for (const p of d.players) clearTimeout(p.away);
    duels.delete(d.id);
    onCountChange?.(duels.size);
  };

  /** Efface le duel pour ses joueurs (salon fermé, liaison retirée). */
  const closeAll = (d: Duel) => {
    for (const p of d.players) if (!p.gone) emit(p.profile.id, 'duel:closed', d.id);
    remove(d);
    onBusyChange();
  };

  /** Parties ouvertes que ce joueur peut voir : la sienne, et celles des joueurs liés. */
  const gamesFor = (viewerId: string): DuelOpenGame[] =>
    [...opens.values()]
      .filter((o) => {
        const hostId = o.host.profile.id;
        return hostId === viewerId || (presence.isOnline(hostId) && presence.linked(viewerId, hostId));
      })
      .map((o) => {
        const { id, name, hero } = o.host.profile;
        return { id: o.id, host: { id, name, hero }, mine: id === viewerId };
      });

  /** Dernière liste envoyée à chaque joueur : seuls les changements sont diffusés. */
  const lastGames = new Map<string, string>();
  /** Renvoie la liste des parties ouvertes à ceux dont elle a changé (`force` : à celui-là dans tous les cas). */
  const publish = (force?: string, around?: { readonly hostId: string; readonly openId: string }) => {
    const online = presence.allIds();
    // Changement d'une seule partie : seuls l'hôte, les joueurs qui lui sont liés et ceux qui la voyaient sont concernés.
    const concerned = (id: string) =>
      !around ||
      id === force ||
      id === around.hostId ||
      presence.linked(id, around.hostId) ||
      (lastGames.get(id) ?? '').includes(around.openId);
    for (const id of online) {
      if (!concerned(id)) continue;
      const list = gamesFor(id);
      const key = JSON.stringify(list);
      if (id !== force && (lastGames.get(id) ?? '[]') === key) continue;
      lastGames.set(id, key);
      emit(id, 'duel:games', list);
    }
    for (const id of [...lastGames.keys()]) if (!online.includes(id)) lastGames.delete(id);
  };

  /** Oublie la dernière liste envoyée à ce joueur (nouvelle connexion). */
  const forget = (profileId: string) => lastGames.delete(profileId);

  const removeOpen = (hostId: string) => {
    const o = opens.get(hostId);
    if (!o) return;
    clearTimeout(o.timer);
    opens.delete(hostId);
    publish(undefined, { hostId, openId: o.id });
  };

  const addOpen = (host: DuelPlayer, subjects: readonly SubjectId[]) => {
    const o: OpenGame = { id: randomUUID(), host, subjects };
    o.timer = setTimeout(() => removeOpen(host.profile.id), DUEL_OPEN_TTL_MS);
    opens.set(host.profile.id, o);
    publish(undefined, { hostId: host.profile.id, openId: o.id });
  };

  return { duels, opens, emit, of, push, severed, add, remove, closeAll, publish, forget, removeOpen, addOpen };
}

type Registry = ReturnType<typeof createRegistry>;

/** Déroulé d'une partie : question commune, tirs, manches, fin. */
function createMatch({ clock, random, onBusyChange }: DuelDeps, { push, remove }: Registry) {
  /** Coupe la question en cours et son minuteur. */
  const clearQuestion = (d: Duel) => {
    clearTimeout(d.questionTimer);
    d.question = null;
  };

  /** Temps écoulé : les joueurs qui n'ont pas répondu ont un tir dévié, puis courte pause. */
  const timeUp = (d: Duel) => {
    if (d.game?.phase !== 'playing') return;
    for (const side of SIDES) if (!d.players[side].answered) d.game = shoot(d.game, side, false);
    pause(d);
    push(d);
  };

  /** Une même question pour les deux : même notion, même graine, au niveau du plus faible. */
  const nextQuestion = (d: Duel) => {
    clearQuestion(d);
    const level = (skillId: string): Level => (d.seq < WARMUP_QUESTIONS ? 1 : (d.levels.get(skillId) ?? 1));
    const ref = drawFromPool(d.pool, random.seed(), level);
    if (!ref) return;
    const ms = DUEL_QUESTION_SECONDS * 1000;
    d.seq += 1;
    for (const p of d.players) p.answered = false;
    d.question = { ...ref, seq: d.seq, deadline: clock.now().getTime() + ms };
    d.questionTimer = setTimeout(() => timeUp(d), ms);
  };

  /** Après un tir dévié de chacun (ou du temps écoulé), la question suivante se fait attendre. */
  const pause = (d: Duel) => {
    clearQuestion(d);
    d.questionTimer = setTimeout(() => {
      nextQuestion(d);
      push(d);
    }, DUEL_MISS_PAUSE_MS);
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
    nextQuestion(d);
  };

  /** Fin de partie : bilan consultable le temps de proposer la revanche, puis effacement. */
  const finish = (d: Duel, end: NonNullable<DuelView['end']>) => {
    clearTimeout(d.timer);
    clearQuestion(d);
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
    clearQuestion(d);
    d.deadline = clock.now().getTime() + ms;
    d.timer = setTimeout(() => {
      if (!d.game) return;
      d.game = nextShootoutRound(d.game);
      beginRound(d);
      push(d);
    }, ms);
  };

  /**
   * Réponse corrigée : la première bonne réponse tire, puis la question suivante est posée aux deux.
   * Une mauvaise réponse dévie le tir de son auteur, qui ne peut plus répondre à cette question ;
   * l'autre peut encore répondre jusqu'à la fin du temps.
   */
  const resolve = (d: Duel, side: ShootoutSide, correct: boolean, fast = false) => {
    if (d.game?.phase !== 'playing') return;
    d.game = shoot(d.game, side, correct, fast);
    if (d.game.phase !== 'playing') endRound(d);
    else if (correct) nextQuestion(d);
    else {
      d.players[side].answered = true;
      if (d.players.every((p) => p.answered)) pause(d);
    }
    // La fin de partie a déjà diffusé son état.
    if (d.end === null) push(d);
  };

  return { beginRound, finish, resolve };
}

/** Salon : ouverture et jonction des parties, départ, lancement, revanche. */
function createSalon(deps: DuelDeps, registry: Registry, match: ReturnType<typeof createMatch>) {
  const { presence, isBusyElsewhere, onBusyChange } = deps;
  const { duels, emit, of, push, remove, closeAll, addOpen } = registry;

  const isBusy = (profileId: string) => of(profileId).some((d) => d.end === null);
  const free = (profileId: string) => presence.isOnline(profileId) && !isBusy(profileId) && !isBusyElsewhere(profileId);
  const seat = (profileId: string) => ({ profileId, familyId: presence.familyOf(profileId) ?? '' });

  /** Matières cochées par un joueur et débloquées pour lui. */
  const playable = async (profileId: string, asked: readonly SubjectId[]) => {
    const unlocked = await unlockedSubjects(deps, seat(profileId));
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

  /** Le joueur qui avait rejoint quitte le salon : l'hôte retrouve sa partie ouverte. */
  const reopen = (d: Duel) => {
    const host = d.players[0];
    emit(host.profile.id, 'duel:closed', d.id);
    remove(d);
    onBusyChange();
    if (!host.gone && presence.isOnline(host.profile.id) && !isBusyElsewhere(host.profile.id)) {
      addOpen(duelPlayer(presence.profile(host.profile.id) ?? host.profile, host.familyId), host.asked);
    }
  };

  /** Départ (volontaire, ou reconnexion manquée) : fin propre, sans vainqueur. */
  const drop = (d: Duel, side: ShootoutSide) => {
    if (!d.game) {
      if (side === 1) reopen(d);
      else closeAll(d);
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

  /** Notions d'un duel : réunion de celles des deux joueurs, sans celles qu'un parent a désactivées ou qu'une famille ne peut pas jouer. */
  const commonPool = async (
    d: Duel,
    candidates: readonly string[],
    medals: readonly Awaited<ReturnType<DuelDeps['medalsOf']>>[],
  ) => {
    const chapterOf = (skillId: string) => getChapterOfSkill(skillId)?.id;
    const chapters = [...new Set(candidates.map(chapterOf).filter((c): c is string => c !== undefined))];
    const playableBy = await Promise.all(
      d.players.map(async (p) => {
        const ok = await Promise.all(chapters.map((c) => deps.canPlayChapter(p.familyId, c)));
        return new Set(chapters.filter((_, i) => ok[i]));
      }),
    );
    return candidates.filter((id) => {
      const chapter = chapterOf(id);
      return (
        chapter !== undefined && playableBy.every((set) => set.has(chapter)) && medals.every((m) => !m.disabled.has(id))
      );
    });
  };

  /**
   * Revérifie les matières communes (cochées et débloquées pour chacun), prépare la file de
   * questions communes, puis lance la première manche. `asked` : les matières cochées de chaque joueur.
   */
  const begin = async (d: Duel, asked: readonly [readonly SubjectId[], readonly SubjectId[]]) => {
    const ids = idsOf(d);
    d.starting = true;
    clearTimeout(d.timer);
    for (const id of ids) {
      for (const x of of(id)) if (x !== d && !x.game) closeAll(x);
      leaveOver(id);
      registry.removeOpen(id);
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
      const common = new Set(unlocked[0]?.map((x) => x.s).filter((s) => unlocked[1]?.some((x) => x.s === s)));
      const candidates = [
        ...new Set(unlocked.flatMap((u) => u.filter((x) => common.has(x.s)).flatMap((x) => x.a.skillIds))),
      ];
      const pool = await commonPool(d, candidates, medals);
      // Un départ ou un retrait de liaison a pu survenir pendant l'attente.
      if (duels.get(d.id) !== d) return;
      const [a = '', b = ''] = ids;
      if (!canMeet(a, b) || common.size === 0 || pool.length === 0) {
        if (canMeet(a, b)) refuseNoCommon(d);
        closeAll(d);
        return;
      }
      d.subjects = [...common];
      d.pool = pool;
      d.levels = new Map(
        pool.map((id) => [id, sharedLevel(medals.map((m) => m.progress.find((s) => s.skillId === id)))]),
      );
      d.seq = 0;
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
    pool: [],
    levels: new Map(),
    seq: 0,
    question: null,
    deadline: null,
    end: null,
    rematchDeadline: null,
  });

  /** Salon fermé si les deux ne sont pas prêts au bout d'un temps. */
  const armSalon = (d: Duel) => {
    d.timer = setTimeout(() => closeAll(d), DUEL_SALON_TTL_MS);
  };

  return {
    isBusy,
    free,
    playable,
    drop,
    leaveOver,
    begin,
    newDuel,
    armSalon,
  };
}

interface CreateOpenCtx {
  readonly free: (id: string) => boolean;
  readonly cooling: ReturnType<typeof createCooldown>;
  readonly checking: Map<string, object>;
  readonly opens: Map<string, OpenGame>;
  readonly playable: (profileId: string, asked: readonly SubjectId[]) => Promise<SubjectId[]>;
  readonly openGame: (from: string, mine: SubjectId[], existing: OpenGame | undefined, fallback: Profile) => void;
  readonly publish: (force?: string) => void;
}

/**
 * Ouvre une partie dans les matières cochées et débloquées du joueur ; elle remplace la
 * précédente. Les joueurs liés la voient dans leur liste.
 */
async function createOpen(ctx: CreateOpenCtx, profile: Profile, { subjects }: DuelCreate): Promise<void> {
  const { free, cooling, checking, opens, playable, openGame, publish } = ctx;
  const from = profile.id;
  const asked = [...new Set(subjects)].filter(isOpenSubject);
  if (asked.length === 0 || !free(from)) return;
  const existing = opens.get(from);
  // Trop tôt : la partie en cours reste, la liste est simplement renvoyée.
  if (cooling.has(from)) {
    publish(from);
    return;
  }
  cooling.start(from);
  const token = {};
  checking.set(from, token);
  let mine: SubjectId[] = [];
  try {
    const found = await playable(from, asked);
    // Départ ou coupure pendant la vérification : abandonnée.
    if (checking.get(from) === token) mine = found;
  } finally {
    if (checking.get(from) === token) checking.delete(from);
  }
  openGame(from, mine, existing, profile);
}

export function createDuels(deps: DuelDeps) {
  const { presence, isBusyElsewhere, onBusyChange } = deps;
  const registry = createRegistry(deps);
  const { duels, opens, emit, of, push, severed, add, remove, closeAll, publish, forget, removeOpen, addOpen } =
    registry;
  /** Joueurs qui viennent d'ouvrir une partie : un délai avant la prochaine. */
  const cooling = createCooldown(DUEL_OPEN_COOLDOWN_MS);
  /** Joueurs qui viennent de tenter de rejoindre : un délai avant la prochaine tentative (anti-sondage). */
  const joinCooling = createCooldown(DUEL_OPEN_COOLDOWN_MS);

  /** Liaison retirée, ou joueur pris par un autre mode : les salons et parties ouvertes concernés sont effacés. */
  const prune = () => {
    for (const d of [...duels.values()]) {
      const taken = !d.game && idsOf(d).some(isBusyElsewhere);
      if (severed(d) || taken) closeAll(d);
    }
    for (const [hostId] of [...opens]) {
      if (!presence.isOnline(hostId) || isBusyElsewhere(hostId)) removeOpen(hostId);
    }
    publish();
  };
  const match = createMatch(deps, registry);
  const salon = createSalon(deps, registry, match);
  const { isBusy, free, playable } = salon;
  const { drop, leaveOver, begin, newDuel, armSalon } = salon;
  /** Ouvertures en cours de vérification, par hôte : un départ ou une ouverture plus récente les abandonne. */
  const checking = new Map<string, object>();
  /** Parties en cours de jonction (vérification des matières) : une seule à la fois. */
  const joining = new Set<string>();
  /** Ouvre (ou refuse explicitement, #882) la partie d'un joueur dont les matières viennent d'être vérifiées. */
  const openGame = (from: string, mine: SubjectId[], existing: OpenGame | undefined, fallback: Profile): void => {
    if (!free(from)) return;
    // Aucune matière débloquée : refus explicite (#882), pas un silence qui bloque l'écran.
    if (mine.length === 0) {
      emit(from, 'duel:locked', lockedNotice(from));
      return;
    }
    if (existing && opens.get(from) === existing && sameSubjects(existing.subjects, mine)) {
      publish(from);
      return;
    }
    removeOpen(from);
    leaveOver(from);
    addOpen(duelPlayer(presence.profile(from) ?? fallback, presence.familyOf(from) ?? ''), mine);
  };
  return {
    /** Le joueur est-il en salon ou en duel (non invitable à autre chose) ? */
    isBusy,
    count: () => duels.size,

    create: (profile: Profile, body: DuelCreate) =>
      createOpen({ free, cooling, checking, opens, playable, openGame, publish }, profile, body),

    /**
     * Rejoint la partie ouverte d'un joueur lié : le salon s'ouvre pour les deux. Il faut au moins
     * une matière commune ; sinon refus neutre, sans dire qui ne peut pas jouer quoi.
     */
    async join(profileId: string, { duelId }: DuelJoin): Promise<void> {
      const open = [...opens.values()].find((o) => o.id === duelId);
      const hostId = open?.host.profile.id;
      if (!open || hostId === undefined || hostId === profileId || joining.has(duelId)) return;
      const canJoin = () => presence.linked(profileId, hostId) && free(profileId) && free(hostId);
      if (!canJoin()) return;
      if (joinCooling.has(profileId)) return;
      joinCooling.start(profileId);
      joining.add(duelId);
      let mine: SubjectId[];
      try {
        // Les matières sont celles enregistrées avec son profil (jamais fournies par le client), toutes si aucune.
        const saved = presence.profile(profileId)?.duelSubjects ?? SUBJECTS.map((x) => x.id);
        mine = await playable(profileId, saved.filter(isOpenSubject));
      } finally {
        joining.delete(duelId);
      }
      // L'hôte a pu annuler, ou quelqu'un d'autre rejoindre, pendant la vérification.
      if (opens.get(hostId) !== open || !canJoin()) return;
      if (!mine.some((s) => open.subjects.includes(s))) {
        emit(profileId, 'duel:locked', lockedNotice(hostId));
        return;
      }
      const me = presence.profile(profileId);
      if (!me) return;
      removeOpen(hostId);
      removeOpen(profileId);
      leaveOver(profileId);
      leaveOver(hostId);
      const d = newDuel(open.subjects, open.host.profile, me);
      d.players[0].asked = open.subjects;
      d.players[1].asked = mine;
      armSalon(d);
      add(d);
      deps.onStart?.(idsOf(d));
      onBusyChange();
      push(d);
    },

    /** Salon : « Prêt ». La partie démarre quand les deux le sont. */
    async ready(profileId: string, { ready }: DuelReady): Promise<void> {
      const d = of(profileId).find((x) => inSalon(x) && !x.starting);
      if (!d) return;
      if (severed(d)) {
        closeAll(d);
        return;
      }
      d.players[sideOf(d, profileId)].ready = ready;
      if (!d.players.every((p) => p.ready)) {
        push(d);
        return;
      }
      await begin(d, [d.players[0].asked, d.players[1].asked]);
    },

    /**
     * Salon : message prédéfini (l'identifiant est déjà validé par le schéma). Débit limité ;
     * rien n'est conservé, le message est transmis aux deux joueurs puis oublié.
     */
    chat(profileId: string, { message }: DuelChatMessage): void {
      const d = of(profileId).find((x) => inSalon(x) && !x.starting);
      if (!d) return;
      const side = sideOf(d, profileId);
      if (!takeChatSlot(d.players[side], deps.clock.now().getTime())) return;
      for (const to of SIDES) {
        emit(d.players[to].profile.id, 'duel:chat', {
          duelId: d.id,
          from: to === side ? 'you' : 'opponent',
          message,
        });
      }
    },

    /**
     * Réponse à la question commune (corrigée ici ; en retard, déjà répondue ou illisible :
     * ignorée). La première bonne réponse tire.
     */
    answer(profileId: string, { seq, response }: DuelAnswer): void {
      const d = of(profileId).find(running);
      if (!d) return;
      if (severed(d)) {
        closeAll(d);
        return;
      }
      const side = sideOf(d, profileId);
      const q = d.question;
      if (q?.seq !== seq || d.players[side].answered) return;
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

    /** Départ volontaire : la partie en cours, sinon le salon, sinon sa partie ouverte, sinon le bilan affiché. */
    leave(profileId: string): void {
      checking.delete(profileId);
      const mine = of(profileId);
      const d = mine.find(running) ?? mine.find(inSalon) ?? mine.find((x) => x.end !== null);
      if (!d) {
        removeOpen(profileId);
        return;
      }
      if (d.game) emit(profileId, 'duel:closed', d.id);
      drop(d, sideOf(d, profileId));
    },

    /**
     * Connexion perdue : le joueur garde sa place `MATCH_GRACE_MS` (l'autre le voit
     * « déconnecté ») ; le temps continue de s'écouler. Sa partie ouverte disparaît aussitôt.
     */
    disconnected(profileId: string): void {
      checking.delete(profileId);
      removeOpen(profileId);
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
      for (const d of of(profileId)) push(d);
      // Le client repart d'une liste vide à chaque connexion : seule une liste non vide lui est renvoyée.
      forget(profileId);
      publish();
    },

    prune,

    /** Arrêt du serveur : plus aucun minuteur actif. */
    dispose(): void {
      for (const d of [...duels.values()]) remove(d);
      for (const [hostId] of [...opens]) removeOpen(hostId);
      cooling.clear();
      joinCooling.clear();
      checking.clear();
    },
  };
}

export type Duels = ReturnType<typeof createDuels>;
