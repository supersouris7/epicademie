import {
  chaptersOf,
  check,
  formatAnswer,
  generate,
  getChapter,
  getChapterOfSkill,
  getSkill,
  maxLevelOf,
  skillVersion,
} from '@epicademie/content';
import {
  applySession,
  coinsForXp,
  trainingXp,
  acquired,
  isDue,
  medalsUpTo,
  AUTONOMOUS_BONUS_XP,
  HINTS_PER_QUESTION,
  HINTS_PER_SERIES,
  NO_HINTS_LEFT,
  seriesChestEligible,
  levelFromXp,
  newSkillState,
  recordAnswer,
  startTraining,
  PERFECT_BONUS,
  defiBonusXp,
  defiChestOfDay,
  defiAccess,
  defiScore,
  defiXpForAnswer,
  ECONOMY,
  referenceSecondsOf,
  type DefiKind,
  type SkillState,
  scoreOn20,
  seriesLength,
  isSeriesPassed,
  seriesMedalScore,
} from '@epicademie/engine';
import {
  playedGrade,
  type AnswerResult,
  type Chest,
  type ChapterTrophy,
  type DefiRecord,
  type DefiResult,
  type Feeling,
  type HintRequest,
  type HintResult,
  type AnswerSubmit,
  type Level,
  type MasteryClaim,
  type MasteryCollect,
  type MasteryState,
  type MasteryReward,
  type SessionCreate,
  type SessionCreated,
  type SessionSkillSummary,
  type SessionSummary,
  type SkillProgress,
  type SubjectId,
} from '@epicademie/shared';
import type { Db, Tx } from '../../db/client.ts';
import type { Clock } from '../../core/clock.ts';
import type { Random } from '../../core/random.ts';
import { badRequest, conflict, notFound } from '../../core/errors.ts';
import { PROFILE_NOT_FOUND, profilesRepo } from '../profiles/index.ts';
import { grantChest } from '../inventory/index.ts';
import type { DeviceCategory } from '../usage/index.ts';
import { trainingRepo } from './training.repo.ts';
import { awardMastery, collectMastery, hasPendingMastery } from './mastery.ts';
import { masteryRepo } from './mastery.repo.ts';
import { disabledSkills } from '../pedagogy/index.ts';

/**
 * Entraînement (toutes les parties hors combat de boss).
 *
 * Le serveur fait foi : le client envoie la notion, le niveau, la graine et la réponse ; le
 * serveur régénère la question (générateurs déterministes de @epicademie/content), corrige et
 * enregistre. À la fin de la partie : répétition espacée par notion, médailles, XP et coffres, le tout
 * dans UNE transaction (pas de gain partiel en cas d'erreur).
 * Une série ne rapporte que de l'XP : les coffres viennent des paliers de chapitre et de matière
 * (docs/adr/0050, une seule fois chacun) ou d'un record de défi.
 */

export const SESSION_NOT_FOUND = 'Partie introuvable';

/** Défi joué (Contre-la-montre, Survie), sinon null. */
const defiOf = (mode: string): DefiKind | null => (mode === 'chrono' || mode === 'survie' ? mode : null);
/** Bonus d'XP de fin : selon le score pour un défi, sinon le bonus du sans-faute. */
const finishBonus = (defi: DefiKind | null, perfect: boolean, correct: number) =>
  defi ? defiBonusXp(correct) : perfect ? PERFECT_BONUS : 0;
const RETIRED_CHAPTER = 'Ce chapitre n’est plus au programme';
const UNKNOWN_SKILL = 'Notion inconnue';
const BOSS_ELSEWHERE = 'Mode Histoire : utiliser /battles';
const EVALUATION_ELSEWHERE = 'Arène d’évaluation : utiliser /evaluations';
const EPREUVE_RETIRED = 'L’Épreuve du chapitre n’existe plus : entraîne-toi notion par notion.';

/** Question désignée dans la liste des indices d'une partie. */
const questionKey = (q: { readonly skillId: string; readonly level: number; readonly seed: number }) =>
  `${q.skillId}:${q.level}:${q.seed}`;

type FirstAttempt = Awaited<ReturnType<ReturnType<typeof trainingRepo>['firstAttemptsOf']>>[number];

/** Question trouvée : juste du premier coup, ou au second essai après l'indice. */
const isSolved = (first: FirstAttempt, all: readonly FirstAttempt[]) =>
  first.correct ||
  all.some((a) => a.attempt === 2 && a.correct && a.skillId === first.skillId && a.seed === first.seed);

/**
 * Question trouvée avec aide : un indice demandé avant d'y répondre (décision #142 : l'indice
 * automatique du 2e essai après une erreur n'est PAS compté comme aidé). Le serveur calcule
 * lui-même cette aide d'après `sessions.hints`, jamais d'après le client.
 */
const isAided = (first: FirstAttempt, all: readonly FirstAttempt[]) => isSolved(first, all) && first.hinted;

/** Premières réponses justes consécutives en fin de partie. */
function currentStreak(previous: readonly FirstAttempt[]): number {
  const firsts = previous.filter((p) => p.attempt === 1);
  let streak = 0;
  for (let i = firsts.length - 1; i >= 0 && firsts[i]?.correct; i--) streak++;
  return streak;
}

/**
 * Niveau auquel chaque notion a été jouée, rejoué ici avec les règles d'adaptation du moteur : le niveau
 * déclaré par l'appareil ne compte jamais au-delà de celui que la progression de la partie permettait
 * (départ selon l'état de la notion, +1 après des réussites). Valeur : niveau de la dernière question régulière.
 */
function playedLevels(
  rows: readonly FirstAttempt[],
  states: ReadonlyMap<string, SkillState>,
  length: number,
): Map<string, number> {
  const last = new Map<string, number>();
  const skills = [...new Set(rows.map((r) => r.skillId))];
  if (skills.length === 0) return last;
  let t = startTraining(skills, states, length, maxLevelOf);
  for (const r of rows) {
    const level = Math.min(r.level, t.levels[r.skillId] ?? 1) as Level;
    if (!r.variant) last.set(r.skillId, level);
    t = recordAnswer(t, { skillId: r.skillId, level, seed: r.seed, variant: r.variant }, r.correct);
  }
  return last;
}

interface SeriesInput {
  /** Toutes les réponses, seconds essais compris. */
  readonly all: readonly FirstAttempt[];
  readonly rows: readonly FirstAttempt[];
  readonly length: number;
  readonly day: string;
}

/**
 * Répétition espacée : met à jour l'état de chaque notion jouée et en résume le bilan.
 * La note d'une série jouée en entier sur la notion fixe sa médaille. Les médailles se gagnent à
 * l'Entraînement : en défi, la série ne compte que pour une notion déjà acquise avant la partie
 * (docs/adr/0048-defis-verrouilles.md). `series` : ces notes, par notion. `reviewDue` : la partie
 * joue au moins une notion à revoir aujourd'hui (décision du 09/12/2026 : le premier coffre du
 * jour sur une telle notion est amélioré).
 */
async function updateSkills(
  repo: ReturnType<typeof trainingRepo>,
  session: { readonly profileId: string; readonly mode: string; readonly confused: readonly string[] },
  { all, rows, length, day }: SeriesInput,
): Promise<{ skills: SessionSkillSummary[]; series: ReadonlyMap<string, number>; reviewDue: boolean }> {
  const bySkill = new Map<string, boolean[]>();
  for (const r of rows) bySkill.set(r.skillId, [...(bySkill.get(r.skillId) ?? []), r.correct]);
  const skills: SessionSkillSummary[] = [];
  const scores = new Map<string, number>();
  const states = await repo.skillStatesOf(session.profileId, [...bySkill.keys()]);
  const levels = playedLevels(rows, states, length);
  let reviewDue = false;
  for (const [skillId, answers] of bySkill) {
    const before = states.get(skillId) ?? newSkillState(skillId);
    reviewDue = reviewDue || isDue(before, day);
    const correct = answers.filter(Boolean).length;
    // Les questions de la série sur cette notion, variantes comprises (5 au total, décision client 09/12).
    const firsts = rows.filter((r) => r.skillId === skillId);
    const defi = defiOf(session.mode) !== null;
    // Médaille : niveau auquel la série s'est terminée (rejoué côté serveur), aide demandée.
    const complete = firsts.length >= length && (!defi || acquired(before));
    const solved = firsts.filter((r) => isSolved(r, all)).length;
    const passed = complete && isSeriesPassed(solved, firsts.length);
    const seriesLevel = passed ? (levels.get(skillId) ?? 1) : undefined;
    const series =
      seriesLevel === undefined
        ? undefined
        : seriesMedalScore(
            seriesLevel,
            maxLevelOf(skillId),
            firsts.every((r) => r.correct && !r.hinted),
            firsts.filter((r) => isAided(r, all)).length,
          );
    const after = applySession(before, { answered: answers.length, correct }, day, {
      answers,
      reviewSoon: session.confused.includes(skillId),
      series,
      seriesLevel,
      protectAcquired: defi,
    });
    if (series !== undefined) scores.set(skillId, series);
    await repo.saveSkillState(session.profileId, after);
    skills.push({
      skillId,
      answered: answers.length,
      correct,
      stageBefore: before.stage,
      stageAfter: after.stage,
      bestBefore: before.best,
      bestAfter: after.best,
      due: after.due,
    });
  }
  return { skills, series: scores, reviewDue };
}

/** XP d'une partie : réponses (2es essais compris) et bonus de fin ; plafonnée pour un défi. */
function gainedXp(rows: readonly FirstAttempt[], bonus: number, defi: boolean): number {
  const total = rows.reduce((s, r) => s + r.xp, bonus);
  return defi ? Math.min(ECONOMY.defiXpCap, total) : total;
}

/**
 * Notions en jeu dans un défi (docs/adr/0059-coefficient-de-variete-defis.md) : celles de la matière que le joueur a
 * médaillées (le tirage se fait parmi elles, `defiAccess`), hors notions désactivées, plus toute notion réellement
 * répondue. Les accès par abonnement ne sont pas relus ici : le pool peut être surestimé pour un abonnement résilié.
 */
async function defiPool(tx: Tx, profileId: string, subject: string, rows: readonly FirstAttempt[]): Promise<number> {
  const [progress, disabled] = await Promise.all([trainingRepo(tx).skillStates(profileId), disabledSkills(tx)]);
  const ids = chaptersOf(subject).flatMap((c) => c.skills.map((s) => s.id));
  const { skillIds } = defiAccess(ids, progress, new Set(disabled));
  return new Set([...skillIds, ...rows.map((r) => r.skillId)]).size;
}

/**
 * Score d'un défi, recompté ici sur les réponses enregistrées, et record personnel (par matière et
 * par classe du joueur). Le profil est verrouillé par l'appelant.
 */
async function settleDefi(
  repo: ReturnType<typeof trainingRepo>,
  profile: { readonly id: string; readonly grade: Parameters<typeof playedGrade>[0] },
  session: { readonly subject: DefiRecord['subject'] },
  mode: DefiKind,
  played: { readonly rows: readonly FirstAttempt[]; readonly notions: number },
): Promise<DefiResult> {
  const { rows, notions } = played;
  const points = defiScore(
    rows.map((r) => {
      const level = r.level as Level;
      const question = generate(r.skillId, level, r.seed);
      return {
        correct: r.correct,
        level,
        answerKind: question.answer.kind,
        durationMs: r.durationMs,
        referenceS: referenceSecondsOf(question, formatAnswer(question)),
      };
    }),
    notions,
  );
  const key = { mode, subject: session.subject, grade: playedGrade(profile.grade) };
  const previousBest = await repo.defiBest(profile.id, key);
  const record = points > previousBest;
  if (record) await repo.raiseDefiBest(profile.id, { ...key, points });
  return { points, previousBest, record };
}

/**
 * Indice avant de répondre (règle d'aide unique, ADR 0072) : 1 par question, 3 par série, gratuits
 * (aucun objet consommé). Le serveur compte lui-même les indices pris (`sessions.hints`) : le 4e
 * indice de la série et tout rang au-delà du 1er par question sont refusés (409). Aucun indice
 * hors de l'Entraînement (défis, évaluation…) : 409.
 */
async function takeHint(tx: Tx, sessionId: string, q: HintRequest): Promise<HintResult> {
  if (!getSkill(q.skillId)) throw badRequest(UNKNOWN_SKILL);
  const repo = trainingRepo(tx);
  const session = await repo.findSessionForUpdate(sessionId);
  if (!session) throw notFound(SESSION_NOT_FOUND);
  if (session.finishedAt) throw conflict('Partie terminée');
  if (session.mode !== 'entrainement') throw conflict('Pas d’indice dans ce mode');
  const key = questionKey(q);
  const answered = await repo.attemptsOf(sessionId);
  if (answered.some((a) => questionKey(a) === key)) throw conflict('Question déjà répondue');
  const level = session.hints.filter((k) => k === key).length;
  const remaining = () => HINTS_PER_SERIES - session.hints.length;
  // Redemande d'un rang déjà pris (double appui, réseau qui renvoie) : rendue sans rien compter.
  if (q.rank <= level) return { remaining: remaining(), level: Math.max(level, 1) };
  if (q.rank > level + 1) throw conflict('Prends d’abord le premier indice');
  if (level >= HINTS_PER_QUESTION) throw conflict('Un seul indice par question');
  if (session.hints.length >= HINTS_PER_SERIES) throw conflict(NO_HINTS_LEFT);
  await repo.updateSession(sessionId, { hints: [...session.hints, key] });
  return { remaining: remaining() - 1, level: q.rank };
}

/**
 * Coffre de fin de défi : nouveau record seulement, de la rareté du score (null sous le minimum),
 * et seulement si la série donne droit à un coffre (au plus 1 question aidée, aucune trouvée au
 * 2e essai — ADR 0072). Un seul coffre complet par notion et par jour (décision du 09/12/2026,
 * docs/adr/0019) : si le coffre du jour a déjà été ouvert sur cette portée (notion, ou matière
 * d'un défi), la partie ne donne que les pièces du coffre (`coinsOnly`, `spent`). Le premier
 * coffre du jour joué sur une notion à revoir monte d'un cran de rareté (`reviewDue`).
 */
async function defiReward(
  tx: Tx,
  random: Random,
  p: {
    readonly profileId: string;
    readonly session: { readonly subject: SubjectId; readonly skillId: string | null };
    readonly day: string;
    readonly timeZone: string;
    readonly kind: DefiKind;
    readonly result: DefiResult;
    readonly correct: number;
    readonly reviewDue: boolean;
    readonly chestEligible: boolean;
  },
): Promise<{ chest: Chest | null; coinsOnly: number; spent: boolean }> {
  if (!p.result.record || !p.chestEligible) return { chest: null, coinsOnly: 0, spent: false };
  const repo = trainingRepo(tx);
  const scope = p.session.skillId ?? p.session.subject;
  const openedToday = await repo.defiChestOpenedToday(p.profileId, p.kind, scope, p.day, p.timeZone);
  const reward = defiChestOfDay(p.kind, p.correct, random.float, { openedToday, reviewDue: p.reviewDue });
  const chest = reward.chest ? await grantChest(tx, p.profileId, reward.chest) : null;
  return { chest, coinsOnly: reward.coins, spent: openedToday };
}

/**
 * Récompenses de fin de partie, dans tous les modes : paliers de chapitre, de matière et de classe
 * atteints (marqués « à récupérer » : le joueur les récupère d'un toucher), puis coffre du record de défi.
 * `earned` : pièces et diamant distribués maintenant. `defiCoinsOnly` : pièces données à la place
 * du coffre du jour déjà ouvert. Profil verrouillé par l'appelant.
 */
async function settleRewards(
  tx: Tx,
  random: Random,
  profile: Parameters<typeof settleDefi>[1],
  p: {
    readonly session: {
      readonly mode: string;
      readonly subject: SubjectId;
      readonly skillId: string | null;
    } & Parameters<typeof settleDefi>[2];
    readonly day: string;
    readonly timeZone: string;
    readonly rows: readonly FirstAttempt[];
    readonly correct: number;
    readonly reviewDue: boolean;
    readonly chestEligible: boolean;
  },
): Promise<{
  defi?: DefiResult;
  rewards: readonly MasteryReward[];
  chests: readonly Chest[];
  earned: { readonly coins: number; readonly diamonds: number };
  defiCoinsOnly: number;
}> {
  const rewards = await awardMastery(tx, random, profile);
  const kind = defiOf(p.session.mode);
  if (!kind) return { rewards, chests: [], earned: { coins: 0, diamonds: 0 }, defiCoinsOnly: 0 };
  const notions = await defiPool(tx, profile.id, p.session.subject, p.rows);
  const defi = await settleDefi(trainingRepo(tx), profile, p.session, kind, { rows: p.rows, notions });
  const { chest, coinsOnly, spent } = await defiReward(tx, random, {
    profileId: profile.id,
    session: p.session,
    day: p.day,
    timeZone: p.timeZone,
    kind,
    result: defi,
    correct: p.correct,
    reviewDue: p.reviewDue,
    chestEligible: p.chestEligible,
  });
  if (chest) await profilesRepo(tx).credit(profile.id, { xp: 0, coins: chest.coins, diamonds: chest.diamonds });
  return {
    // Le coffre du jour était déjà ouvert : signalé seulement quand un record était en jeu.
    defi: spent ? { ...defi, dailyChestDone: true } : defi,
    rewards,
    chests: chest ? [chest] : [],
    earned: { coins: chest?.coins ?? 0, diamonds: chest?.diamonds ?? 0 },
    defiCoinsOnly: coinsOnly,
  };
}

export interface TrainingDeps {
  readonly db: Db;
  readonly clock: Clock;
  readonly random: Random;
  /** Fuseau de la famille (jours de pratique). */
  readonly timeZone: string;
  /** Appelé à chaque partie terminée (métriques). */
  /** Fin de partie : monnaie distribuée (métriques). */
  readonly onFinished?: (rewards: { readonly coins: number; readonly diamonds: number }) => void;
}

export function createTrainingService({ db, clock, random, timeZone, onFinished }: TrainingDeps) {
  /** Marque « à récupérer » les paliers mérités et pas encore inscrits (sans effet s'il n'y en a pas). */
  async function catchUp(profileId: string): Promise<void> {
    const known = await profilesRepo(db).find(profileId);
    if (!known || !(await hasPendingMastery(db, known))) return;
    await db.transaction(async (tx) => {
      const profile = await profilesRepo(tx).findForUpdate(profileId);
      if (profile) await awardMastery(tx, random, profile);
    });
  }
  return {
    /**
     * Progression par notion, lue à chaque connexion : les paliers déjà mérités sont inscrits au
     * passage (rattrapage) ; coffres et titres attendent d'être récupérés.
     */
    async skills(profileId: string): Promise<SkillProgress[]> {
      await catchUp(profileId);
      return trainingRepo(db).skillProgress(profileId, timeZone);
    },

    masteryRewards(profileId: string): Promise<MasteryState[]> {
      return masteryRepo(db).rewards(profileId);
    },

    /** Récupère d'un toucher un coffre ou un titre gagné (une seule fois). */
    async collectMastery(profileId: string, c: MasteryCollect): Promise<MasteryClaim> {
      await catchUp(profileId);
      const claim = await db.transaction((tx) => collectMastery(tx, profileId, c, clock.now()));
      const coins = claim.chests.reduce((n, x) => n + x.coins, 0);
      const diamonds = claim.chests.reduce((n, x) => n + x.diamonds, 0);
      if (coins > 0 || diamonds > 0) onFinished?.({ coins, diamonds });
      return claim;
    },

    defiRecords(profileId: string): Promise<DefiRecord[]> {
      return trainingRepo(db).defiRecords(profileId);
    },

    chapterTrophies(profileId: string): Promise<ChapterTrophy[]> {
      return trainingRepo(db).chapterTrophies(profileId);
    },

    async start(input: SessionCreate, device: DeviceCategory | null = null): Promise<SessionCreated> {
      if (input.mode === 'boss') throw badRequest('Le Mode Histoire se lance par /battles');
      if (input.mode === 'evaluation') throw badRequest(EVALUATION_ELSEWHERE);
      if (input.epreuve) throw badRequest(EPREUVE_RETIRED);
      if (input.skillId && !getSkill(input.skillId)) throw badRequest(UNKNOWN_SKILL);
      if (getChapter(input.chapterId)?.retired || getChapterOfSkill(input.skillId ?? '')?.retired) {
        throw badRequest(RETIRED_CHAPTER);
      }
      if (input.skillId && (await disabledSkills(db)).includes(input.skillId)) {
        throw conflict('Cette notion est en maintenance : choisis-en une autre.');
      }
      const { localBest, ...created } = input;
      return db.transaction(async (tx) => {
        const profile = await profilesRepo(tx).findForUpdate(input.profileId);
        if (!profile) throw notFound(PROFILE_NOT_FOUND);
        const repo = trainingRepo(tx);
        const defi = defiOf(input.mode);
        // Record resté sur l'appareil : point de départ (il ne peut que relever le record).
        if (defi && localBest) {
          const key = { mode: defi, subject: input.subject, grade: playedGrade(profile.grade) };
          await repo.raiseDefiBest(profile.id, { ...key, points: localBest });
        }
        // Quota d'indices de la série (3), tenu par le serveur (ADR 0072).
        return { id: await repo.insertSession({ ...created, device }), hints: HINTS_PER_SERIES };
      });
    },

    /** Re-génère la question, la corrige et enregistre la réponse. */
    answer(sessionId: string, a: AnswerSubmit): Promise<AnswerResult> {
      if (!getSkill(a.skillId)) throw badRequest(UNKNOWN_SKILL);
      return db.transaction(async (tx) => {
        const repo = trainingRepo(tx);
        const session = await repo.findSessionForUpdate(sessionId);
        if (!session) throw notFound(SESSION_NOT_FOUND);
        if (session.finishedAt) throw conflict('Partie terminée');
        if (session.mode === 'boss') throw conflict(BOSS_ELSEWHERE);
        if (session.mode === 'evaluation') throw conflict(EVALUATION_ELSEWHERE);
        const question = generate(a.skillId, a.level, a.seed);
        const result = check(question, a.response);
        if (result.invalid) return { correct: false, invalid: true, xp: 0 };
        const previous = await repo.attemptsOf(sessionId);
        // Réponse rejouée (double appui, réseau qui renvoie) : même résultat, rien de compté deux fois.
        const attempt = a.attempt;
        const already = previous.find(
          (p) => p.skillId === a.skillId && p.level === a.level && p.seed === a.seed && p.attempt === attempt,
        );
        if (already) return { correct: already.correct, invalid: false, xp: already.xp };
        const recorded = {
          ...a,
          sessionId,
          profileId: session.profileId,
          correct: result.correct,
          skillVersion: skillVersion(getSkill(a.skillId)),
          diagnosis: result.correct ? null : (result.why ?? null),
        };
        if (a.attempt === 2) {
          // Second essai après l'erreur : seulement après une 1re réponse fausse à CETTE question,
          // une seule fois ; enregistré « avec aide ». Seul l'Entraînement le récompense (0 XP en
          // défi, et un 2e essai ne compte pas pour le coffre de la série, ADR 0072).
          const same = previous.filter((p) => p.skillId === a.skillId && p.level === a.level && p.seed === a.seed);
          if (!same.some((p) => p.attempt === 1 && !p.correct)) {
            throw conflict('Pas de second essai pour cette question');
          }
          const caughtUp = defiOf(session.mode) ? 0 : trainingXp({ ...recorded, attempt: 2 });
          await repo.insertAttempt({ ...recorded, xp: caughtUp, attempt: 2, hinted: true });
          return { correct: result.correct, invalid: false, xp: caughtUp };
        }
        // L'aide est celle que le serveur a comptée, jamais celle que le client déclare : un indice
        // demandé avant de répondre coûte 50 % d'XP sur la question (ADR 0072).
        const hinted = session.hints.includes(questionKey(a));
        const xp = defiOf(session.mode)
          ? defiXpForAnswer({
              correct: result.correct,
              variant: a.variant,
              durationMs: a.durationMs,
              targetSeconds: question.targetSeconds,
              // Série en cours (premières réponses justes consécutives) : combo d'XP des défis,
              // plafonné à ×1,5 (décision du 09/12/2026).
              streak: result.correct ? currentStreak(previous) + 1 : 0,
            })
          : trainingXp({ ...recorded, attempt: 1, hinted });
        await repo.insertAttempt({ ...recorded, xp, attempt: 1, hinted });
        return { correct: result.correct, invalid: false, xp };
      });
    },

    hint: (sessionId: string, q: HintRequest) => db.transaction((tx) => takeHint(tx, sessionId, q)),

    /** « Je n'ai pas compris » : la notion repassera « à revoir » à la fin de la partie. */
    async confused(sessionId: string, skillId: string): Promise<void> {
      if (!getSkill(skillId)) throw badRequest(UNKNOWN_SKILL);
      await db.transaction(async (tx) => {
        const repo = trainingRepo(tx);
        const session = await repo.findSessionForUpdate(sessionId);
        if (!session) throw notFound(SESSION_NOT_FOUND);
        if (session.finishedAt) throw conflict('Partie terminée');
        if (session.confused.includes(skillId)) return;
        await repo.updateSession(sessionId, { confused: [...session.confused, skillId] });
      });
    },

    /** « Je me sens capable ? » : seulement une fois la séance terminée ; l'enfant peut changer d'avis. */
    async rate(sessionId: string, feeling: Feeling): Promise<void> {
      await db.transaction(async (tx) => {
        const repo = trainingRepo(tx);
        const session = await repo.findSessionForUpdate(sessionId);
        if (!session) throw notFound(SESSION_NOT_FOUND);
        if (!session.finishedAt) throw conflict('Partie pas encore terminée');
        await repo.updateSession(sessionId, { feeling });
      });
    },

    /** Clôture : répétition espacée par notion, XP et coffres. */
    async finish(sessionId: string): Promise<SessionSummary> {
      const done = await db.transaction(async (tx) => {
        const repo = trainingRepo(tx);
        const session = await repo.findSessionForUpdate(sessionId);
        if (!session) throw notFound(SESSION_NOT_FOUND);
        if (session.finishedAt) throw conflict('Partie déjà terminée');
        if (session.mode === 'boss') throw conflict(BOSS_ELSEWHERE);
        if (session.mode === 'evaluation') throw conflict(EVALUATION_ELSEWHERE);

        // Score, médailles et répétition espacée : premières réponses seulement.
        const rows = await repo.firstAttemptsOf(sessionId);
        const all = await repo.attemptsOf(sessionId);
        const regular = rows.filter((r) => !r.variant);
        const variants = rows.filter((r) => r.variant);
        const regularCorrect = regular.filter((r) => r.correct).length;
        const correct = rows.filter((r) => r.correct).length;
        // Série de 5 questions au total, variantes comprises (décision client 09/12) : 5 en calcul de tête.
        const length = seriesLength(rows.every((r) => getSkill(r.skillId)?.mental === true));
        // Sans-faute et score sur les 5 questions de la série, variantes comprises.
        const perfect = rows.length >= length && correct === rows.length;
        // Défis : bonus de fin selon le score (le sans-faute n'y a pas de sens, la série est sans fin).
        const defi = defiOf(session.mode);
        // « Série autonome » : série terminée à l'Entraînement sans aucun indice (+5 XP, ADR 0072).
        const autonomous = defi === null && rows.length >= length && session.hints.length === 0;
        const bonus = finishBonus(defi, perfect, correct) + (autonomous ? AUTONOMOUS_BONUS_XP : 0);
        // Droit au coffre de la série : au plus 1 question aidée, aucune trouvée au 2e essai.
        const chestEligible = seriesChestEligible(
          all.filter((r) => r.hinted).length,
          rows.filter((r) => !r.correct && isSolved(r, all)).length,
        );

        // Profil verrouillé avant de lire paliers et record : deux fins de partie simultanées ne
        // peuvent pas récompenser deux fois la même progression.
        const profiles = profilesRepo(tx);
        const profile = await profiles.findForUpdate(session.profileId);
        if (!profile) throw notFound(PROFILE_NOT_FOUND);
        // Répétition espacée : une mise à jour par notion jouée.
        const day = clock.today();
        const { skills, series, reviewDue } = await updateSkills(repo, session, { all, rows, length, day });
        // Médailles gagnées, notées sans coffre : le rendez-vous du jour les lit.
        for (const [skillId, score] of series) {
          await repo.recordMedals(profile.id, skillId, medalsUpTo(score), sessionId);
        }
        const { earned, defiCoinsOnly, ...rewards } = await settleRewards(tx, random, profile, {
          session,
          day,
          timeZone,
          rows,
          correct,
          chestEligible,
          reviewDue,
        });
        const xpGained = gainedXp(all, bonus, defi !== null);
        // Entraînement : de l'XP seulement ; les défis donnent aussi des pièces (XP, plus les
        // pièces seules à la place du coffre du jour déjà ouvert).
        const coinsGained = (defi ? coinsForXp(xpGained) : 0) + defiCoinsOnly;
        await profiles.credit(profile.id, { xp: xpGained, coins: coinsGained, diamonds: 0 });
        // Le plus beau coffre est le dernier.
        const chest = rewards.chests.at(-1) ?? null;
        await repo.updateSession(sessionId, {
          finishedAt: clock.now(),
          answered: rows.length,
          correct: rows.filter((r) => r.correct).length,
          xp: xpGained,
          coins: coinsGained,
          chest: chest?.rarity ?? null,
        });

        const summary: SessionSummary = {
          regular: { answered: regular.length, correct: regularCorrect },
          variants: { answered: variants.length, correct: variants.filter((r) => r.correct).length },
          scoreOn20: scoreOn20(correct, rows.length),
          xpGained,
          coinsGained,
          perfect,
          autonomous,
          levelBefore: levelFromXp(profile.xp).level,
          levelAfter: levelFromXp(profile.xp + xpGained).level,
          skills,
          ...rewards,
          chest,
        };
        return { summary, earned };
      });
      const { summary, earned } = done;
      onFinished?.({ coins: summary.coinsGained + earned.coins, diamonds: earned.diamonds });
      return summary;
    },
  };
}

export type TrainingService = ReturnType<typeof createTrainingService>;
