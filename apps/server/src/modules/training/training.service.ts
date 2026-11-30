import {
  check,
  formatAnswer,
  generate,
  getChapter,
  getChapterOfSkill,
  getSkill,
  skillVersion,
} from '@epicademie/content';
import {
  acquired,
  applySession,
  coinsForXp,
  EPREUVE_LENGTH,
  epreuvePassed,
  fillChest,
  isDue,
  NO_HINT_ITEM,
  levelFromXp,
  newSkillState,
  PERFECT_BONUS,
  trainingChest,
  defiBonusXp,
  defiChest,
  defiScore,
  ECONOMY,
  medalImproved,
  referenceSecondsOf,
  type DefiKind,
  type SeriesResult,
  scoreOn20,
  seriesLength,
  seriesScore,
  xpForAnswer,
} from '@epicademie/engine';
import {
  playedGrade,
  type AnswerResult,
  type Chest,
  type ChapterTrophy,
  type DefiRecord,
  type DefiResult,
  type EpreuveResult,
  type Feeling,
  type HintRequest,
  type HintResult,
  type AnswerSubmit,
  type Level,
  type SessionCreate,
  type SessionCreated,
  type SessionSkillSummary,
  type SessionSummary,
  type SkillProgress,
} from '@epicademie/shared';
import type { Db, Tx } from '../../db/client.ts';
import type { Clock } from '../../core/clock.ts';
import type { Random } from '../../core/random.ts';
import { badRequest, conflict, notFound } from '../../core/errors.ts';
import { PROFILE_NOT_FOUND, profilesRepo } from '../profiles/index.ts';
import { grantChest, inventoryRepo } from '../inventory/index.ts';
import { trainingRepo } from './training.repo.ts';
import { disabledSkills } from '../pedagogy/index.ts';

/**
 * Entraînement (toutes les parties hors combat de boss).
 *
 * Le serveur fait foi : le client envoie la notion, le niveau, la graine et la réponse ; le
 * serveur régénère la question (générateurs déterministes de @epicademie/content), corrige et
 * enregistre. À la fin de la partie : répétition espacée par notion, médailles, XP, pièces et
 * coffre, le tout dans UNE transaction (pas de gain partiel en cas d'erreur).
 * On récompense la progression (docs/adr/0042) : coffre pour une nouvelle médaille ou un nouveau
 * record ; rejouer l'acquis sans mieux faire rapporte moins d'XP.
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
const NO_HELP_IN_EPREUVE = 'Pas d’aide pendant l’épreuve : la correction vient à la fin !';

/** Question désignée dans la liste des indices d'une partie. */
const questionKey = (q: { readonly skillId: string; readonly level: number; readonly seed: number }) =>
  `${q.skillId}:${q.level}:${q.seed}`;

/** Notion à renforcer (part de réponses pas encore réussies la plus forte, puis leur nombre), ou null. */
const weakestSkill = (skills: readonly SessionSkillSummary[]): string | null => {
  const missed = skills.filter((s) => s.correct < s.answered);
  const rate = (s: SessionSkillSummary) => (s.answered - s.correct) / s.answered;
  const worst = missed.sort((a, b) => rate(b) - rate(a) || b.answered - b.correct - (a.answered - a.correct))[0];
  return worst?.skillId ?? null;
};

type FirstAttempt = Awaited<ReturnType<ReturnType<typeof trainingRepo>['firstAttemptsOf']>>[number];

/** Question trouvée : juste du premier coup, ou au second essai après l'indice. */
const isSolved = (first: FirstAttempt, all: readonly FirstAttempt[]) =>
  first.correct ||
  all.some((a) => a.attempt === 2 && a.correct && a.skillId === first.skillId && a.seed === first.seed);

/** Question trouvée avec un indice demandé avant de répondre. */
const isAided = (first: FirstAttempt, all: readonly FirstAttempt[]) => isSolved(first, all) && first.hinted;

interface SeriesInput {
  /** Toutes les réponses, seconds essais compris. */
  readonly all: readonly FirstAttempt[];
  readonly rows: readonly FirstAttempt[];
  readonly regular: readonly FirstAttempt[];
  readonly length: number;
  readonly day: string;
}

/**
 * Répétition espacée : met à jour l'état de chaque notion jouée et en résume le bilan.
 * `replayed` : notions déjà acquises rejouées sans progresser (ni médaille, ni révision due).
 */
async function updateSkills(
  repo: ReturnType<typeof trainingRepo>,
  session: { readonly profileId: string; readonly mode: string; readonly confused: readonly string[] },
  { all, rows, regular, length, day }: SeriesInput,
): Promise<{ skills: SessionSkillSummary[]; replayed: ReadonlySet<string> }> {
  const bySkill = new Map<string, boolean[]>();
  for (const r of rows) bySkill.set(r.skillId, [...(bySkill.get(r.skillId) ?? []), r.correct]);
  const skills: SessionSkillSummary[] = [];
  const replayed = new Set<string>();
  const states = await repo.skillStatesOf(session.profileId, [...bySkill.keys()]);
  for (const [skillId, answers] of bySkill) {
    const before = states.get(skillId) ?? newSkillState(skillId);
    const correct = answers.filter(Boolean).length;
    // Série complète sur cette seule notion : sans aide, Diamant ; au plus 1 question aidée, Or.
    const firsts = regular.filter((r) => r.skillId === skillId);
    const series =
      firsts.length >= length
        ? seriesScore(
            firsts.filter((r) => isSolved(r, all)).length,
            firsts.length,
            firsts.every((r) => r.correct && !r.hinted),
            firsts.filter((r) => isAided(r, all)).length,
          )
        : undefined;
    const after = applySession(before, { answered: answers.length, correct }, day, {
      answers,
      reviewSoon: session.confused.includes(skillId),
      series,
      protectAcquired: defiOf(session.mode) !== null,
    });
    // Révision à échéance (jugée sur la date, pas sur le palier : après un échec, une réussite le
    // même jour ferait remonter le palier et rendrait toute l'XP).
    if (acquired(before) && !medalImproved(before.best, after.best) && !isDue(before, day)) replayed.add(skillId);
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
  return { skills, replayed };
}

/**
 * XP d'une partie. Défi : plafonné. Sinon, les questions d'une notion rejouée sans progresser
 * (et le bonus de fin, si toute la partie est dans ce cas) ne rapportent qu'une part de l'XP.
 */
function gainedXp(rows: readonly FirstAttempt[], bonus: number, defi: boolean, replayed: ReadonlySet<string>): number {
  if (defi) return Math.min(ECONOMY.defiXpCap, rows.reduce((s, r) => s + r.xp, 0) + bonus);
  const share = (isReplay: boolean) => (isReplay ? ECONOMY.replayXpFactor : 1);
  const answers = rows.reduce((s, r) => s + r.xp * share(replayed.has(r.skillId)), 0);
  const allReplayed = rows.length > 0 && rows.every((r) => replayed.has(r.skillId));
  return Math.round(answers + bonus * share(allReplayed));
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
  rows: readonly FirstAttempt[],
): Promise<DefiResult> {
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
  );
  const key = { mode, subject: session.subject, grade: playedGrade(profile.grade) };
  const previousBest = await repo.defiBest(profile.id, key);
  const record = points > previousBest;
  if (record) await repo.raiseDefiBest(profile.id, { ...key, points });
  return { points, previousBest, record };
}

/** Épreuve : seules les notions du chapitre comptent (le score ne peut pas être gonflé ailleurs). */
const assertInEpreuve = (chapterId: string, skillId: string) => {
  if (!getChapter(chapterId)?.skills.some((s) => s.id === skillId)) {
    throw badRequest('Cette notion ne fait pas partie du chapitre de l’épreuve');
  }
};

/**
 * Issue d'une Épreuve du chapitre, calculée sur les réponses enregistrées. Réussie, la première
 * fois seulement (clé primaire profil + chapitre), elle rapporte le coffre « chapitre » (meilleure
 * rareté) ; les fois suivantes, aucune nouvelle récompense « chapitre ».
 */
async function settleEpreuve(
  tx: Tx,
  random: Random,
  p: {
    readonly profileId: string;
    readonly chapterId: string;
    readonly sessionId: string;
    readonly correct: number;
    readonly answered: number;
    readonly skills: readonly SessionSkillSummary[];
  },
): Promise<{ epreuve: EpreuveResult; chest: Chest | null }> {
  const passed = epreuvePassed(p.correct, p.answered);
  const rewarded = passed && (await trainingRepo(tx).insertChapterReward(p.profileId, p.chapterId, p.sessionId));
  const chest = rewarded ? await grantChest(tx, p.profileId, fillChest('legendaire', random.float)) : null;
  const epreuve = {
    chapterId: p.chapterId,
    passed,
    rewarded,
    alreadyValidated: passed && !rewarded,
    weakestSkillId: weakestSkill(p.skills),
  };
  return { epreuve, chest };
}

/**
 * Indice avant de répondre : un objet Indice du sac, consommé dans la même transaction (409 sans
 * stock). Le rang 2 donne l'indice renforcé ; un rang déjà pris est rendu sans rien consommer.
 * Aucun à l'Épreuve du chapitre ni dans les défis.
 */
async function takeHint(tx: Tx, sessionId: string, q: HintRequest): Promise<HintResult> {
  if (!getSkill(q.skillId)) throw badRequest(UNKNOWN_SKILL);
  const repo = trainingRepo(tx);
  const session = await repo.findSessionForUpdate(sessionId);
  if (!session) throw notFound(SESSION_NOT_FOUND);
  if (session.finishedAt) throw conflict('Partie terminée');
  if (session.mode !== 'entrainement') throw conflict('Pas d’indice dans ce mode');
  if (session.epreuve) throw conflict(NO_HELP_IN_EPREUVE);
  const key = questionKey(q);
  const answered = await repo.attemptsOf(sessionId);
  if (answered.some((a) => questionKey(a) === key)) throw conflict('Question déjà répondue');
  // Une entrée par objet consommé : le rang est le nombre d'entrées de la question.
  const level = session.hints.filter((k) => k === key).length;
  const items = inventoryRepo(tx);
  const stock = async () => (await items.read(session.profileId)).indice;
  if (q.rank <= level) return { remaining: await stock(), level };
  if (q.rank > level + 1) throw conflict('Prends d’abord le premier indice');
  if (!(await items.take(session.profileId, 'indice'))) throw conflict(NO_HINT_ITEM);
  await repo.updateSession(sessionId, { hints: [...session.hints, key] });
  return { remaining: await stock(), level: q.rank };
}

interface FinishedSeries {
  readonly all: readonly FirstAttempt[];
  readonly regular: readonly FirstAttempt[];
  readonly correct: number;
  readonly complete: boolean;
  readonly skills: readonly SessionSkillSummary[];
}

/**
 * Coffre de fin d'entraînement : série complète entièrement juste (au 2e essai compris), avec au
 * plus 1 question aidée, ET qui fait gagner une médaille nouvelle ou meilleure ; un sans-faute
 * du premier coup améliore le tirage.
 */
async function trainingReward(tx: Tx, random: Random, profileId: string, p: FinishedSeries): Promise<Chest | null> {
  if (!p.complete || !p.skills.some((s) => medalImproved(s.bestBefore, s.bestAfter))) return null;
  const solved = p.regular.filter((r) => isSolved(r, p.all)).length;
  const aided = p.regular.filter((r) => isAided(r, p.all)).length;
  const series: SeriesResult = { total: p.regular.length, solved, firstTry: p.correct, aided };
  const rolled = trainingChest(series, random.float);
  return rolled && grantChest(tx, profileId, rolled);
}

/** Coffre de fin de défi : nouveau record seulement, de la rareté du score (null sous le minimum). */
async function defiReward(
  tx: Tx,
  random: Random,
  profileId: string,
  p: { readonly kind: DefiKind; readonly result: DefiResult; readonly correct: number },
): Promise<Chest | null> {
  const rolled = p.result.record ? defiChest(p.kind, p.correct, random.float) : null;
  return rolled && grantChest(tx, profileId, rolled);
}

/** Récompenses de fin de partie : Épreuve du chapitre, record de défi et coffre. */
async function settleRewards(
  tx: Tx,
  random: Random,
  profile: Parameters<typeof settleDefi>[1],
  session: { readonly mode: string; readonly epreuve: boolean; readonly chapterId: string } & Parameters<
    typeof settleDefi
  >[2],
  p: { readonly sessionId: string; readonly rows: readonly FirstAttempt[]; readonly series: FinishedSeries },
) {
  const { correct, regular, skills } = p.series;
  const settled = session.epreuve
    ? await settleEpreuve(tx, random, {
        profileId: profile.id,
        chapterId: session.chapterId,
        sessionId: p.sessionId,
        correct,
        answered: regular.length,
        skills,
      })
    : null;
  const kind = defiOf(session.mode);
  if (!kind) {
    const chest = settled?.chest ?? (await trainingReward(tx, random, profile.id, p.series));
    return { settled, defiResult: undefined, chest };
  }
  const defiResult = await settleDefi(trainingRepo(tx), profile, session, kind, p.rows);
  const chest = await defiReward(tx, random, profile.id, { kind, result: defiResult, correct });
  return { settled, defiResult, chest };
}

export interface TrainingDeps {
  readonly db: Db;
  readonly clock: Clock;
  readonly random: Random;
  /** Fuseau de la famille (jours de pratique). */
  readonly timeZone: string;
  /** Appelé à chaque partie terminée (métriques). */
  /** Fin de partie : monnaie distribuée (métriques). */
  readonly onFinished?: (rewards: { readonly coins: number; readonly rubies: number }) => void;
}

export function createTrainingService({ db, clock, random, timeZone, onFinished }: TrainingDeps) {
  return {
    skills(profileId: string): Promise<SkillProgress[]> {
      return trainingRepo(db).skillProgress(profileId, timeZone);
    },

    defiRecords(profileId: string): Promise<DefiRecord[]> {
      return trainingRepo(db).defiRecords(profileId);
    },

    chapterTrophies(profileId: string): Promise<ChapterTrophy[]> {
      return trainingRepo(db).chapterTrophies(profileId);
    },

    async start(input: SessionCreate): Promise<SessionCreated> {
      if (input.mode === 'boss') throw badRequest('Le Mode Histoire se lance par /battles');
      if (input.mode === 'evaluation') throw badRequest(EVALUATION_ELSEWHERE);
      if (input.skillId && !getSkill(input.skillId)) throw badRequest(UNKNOWN_SKILL);
      if (getChapter(input.chapterId)?.retired || getChapterOfSkill(input.skillId ?? '')?.retired) {
        throw badRequest(RETIRED_CHAPTER);
      }
      if (input.skillId && (await disabledSkills(db)).includes(input.skillId)) {
        throw conflict('Cette notion est en maintenance : choisis-en une autre.');
      }
      if (input.epreuve) {
        // Épreuve : une série d'entraînement sur tout un chapitre existant de la matière annoncée.
        const chapter = getChapter(input.chapterId);
        if (input.mode !== 'entrainement' || input.skillId || chapter?.subject !== input.subject) {
          throw badRequest('Épreuve du chapitre : mode, matière ou chapitre invalide');
        }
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
        const { indice } = await inventoryRepo(tx).read(profile.id);
        return { id: await repo.insertSession(created), hints: indice };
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
        // Épreuve : seules les notions du chapitre comptent (le score ne peut pas être gonflé ailleurs).
        if (session.epreuve) assertInEpreuve(session.chapterId, a.skillId);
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
          if (session.epreuve) throw conflict(NO_HELP_IN_EPREUVE);
          // Second essai après l'indice : seulement après une 1re réponse fausse à CETTE question,
          // une seule fois ; enregistré « avec aide », sans XP.
          const same = previous.filter((p) => p.skillId === a.skillId && p.level === a.level && p.seed === a.seed);
          if (!same.some((p) => p.attempt === 1 && !p.correct)) {
            throw conflict('Pas de second essai pour cette question');
          }
          await repo.insertAttempt({ ...recorded, xp: 0, attempt: 2, hinted: true });
          return { correct: result.correct, invalid: false, xp: 0 };
        }
        // L'aide est celle que le serveur a comptée, jamais celle que le client déclare.
        const hinted = session.hints.includes(questionKey(a));
        // Série en cours (premières réponses justes consécutives) : bonus d'XP.
        const firsts = previous.filter((p) => p.attempt === 1);
        let streak = 0;
        for (let i = firsts.length - 1; i >= 0 && firsts[i]?.correct; i--) streak++;
        const xp = xpForAnswer({
          correct: result.correct,
          variant: a.variant,
          durationMs: a.durationMs,
          targetSeconds: question.targetSeconds,
          streak: result.correct ? streak + 1 : 0,
        });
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

    /** Clôture : répétition espacée par notion, XP, pièces et coffre. */
    async finish(sessionId: string): Promise<SessionSummary> {
      const summary = await db.transaction(async (tx) => {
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
        // Série de 5 en calcul de tête (toutes les notions « mental »), sinon de 4.
        const length = session.epreuve
          ? EPREUVE_LENGTH
          : seriesLength(regular.every((r) => getSkill(r.skillId)?.mental === true));
        const perfect = regular.length >= length && regularCorrect === regular.length;
        // Défis : bonus de fin selon le score (le sans-faute n'y a pas de sens, la série est sans fin).
        const defi = defiOf(session.mode);
        const bonus = finishBonus(defi, perfect, regularCorrect);

        // Profil verrouillé avant de lire médailles et record : deux fins de partie simultanées ne
        // peuvent pas récompenser deux fois la même progression.
        const profiles = profilesRepo(tx);
        const profile = await profiles.findForUpdate(session.profileId);
        if (!profile) throw notFound(PROFILE_NOT_FOUND);
        // Répétition espacée : une mise à jour par notion jouée.
        const day = clock.today();
        const { skills, replayed } = await updateSkills(repo, session, { all, rows, regular, length, day });
        const { settled, defiResult, chest } = await settleRewards(tx, random, profile, session, {
          sessionId,
          rows,
          series: { all, regular, correct: regularCorrect, complete: regular.length >= length, skills },
        });
        // Une épreuve validée pour la première fois est une progression : XP entière.
        const unchanged = settled?.epreuve.rewarded ? new Set<string>() : replayed;
        const xpGained = gainedXp(rows, bonus, defi !== null, unchanged);
        const coinsGained = coinsForXp(xpGained);
        await profiles.credit(profile.id, {
          xp: xpGained,
          coins: coinsGained + (chest?.coins ?? 0),
          rubies: chest?.rubies ?? 0,
        });
        await repo.updateSession(sessionId, {
          finishedAt: clock.now(),
          answered: rows.length,
          correct: rows.filter((r) => r.correct).length,
          xp: xpGained,
          coins: coinsGained,
          chest: chest?.rarity ?? null,
        });

        return {
          regular: { answered: regular.length, correct: regularCorrect },
          variants: { answered: variants.length, correct: variants.filter((r) => r.correct).length },
          scoreOn20: scoreOn20(regularCorrect, regular.length),
          xpGained,
          coinsGained,
          perfect,
          levelBefore: levelFromXp(profile.xp).level,
          levelAfter: levelFromXp(profile.xp + xpGained).level,
          skills,
          chest,
          ...(settled && { epreuve: settled.epreuve }),
          ...(defiResult && { defi: defiResult }),
        };
      });
      onFinished?.({ coins: summary.coinsGained + (summary.chest?.coins ?? 0), rubies: summary.chest?.rubies ?? 0 });
      return summary;
    },
  };
}

export type TrainingService = ReturnType<typeof createTrainingService>;
