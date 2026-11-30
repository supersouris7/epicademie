import type { CheckResult, Question, Response } from '@epicademie/content';
import {
  medal,
  recordAnswer,
  seriesScore,
  trainingXp,
  UNAIDED_SERIES,
  type Medal,
  type PlannedQuestion,
  type TrainingState,
} from '@epicademie/engine';
import type { SessionSummary } from '@epicademie/shared';
import type { HeroLine, HeroMoment } from '../../shared/lib/dialogue.ts';
import type { SoundName } from '../../shared/lib/sound.ts';
import { formatAnswer } from '../../shared/question/answers.ts';
import type { Missed } from './types.ts';

/**
 * État de l'écran d'entraînement et ses transitions (fonction `reducer` pure).
 *
 * La série (questions prévues, niveaux adaptés, variantes) suit les règles de @epicademie/engine ;
 * ce module ajoute ce que l'écran en fait : question affichée, 2e essai avec indice, correction,
 * série de bonnes réponses, XP de la réponse, réaction du héros. Tirages, sons et appels au serveur
 * sont dans `useTraining.ts` ; l'affichage dans `TrainingPlay.tsx`.
 */

/** Question affichée. */
export interface Current {
  readonly plan: PlannedQuestion;
  readonly question: Question;
  /** Conseil d'outil de Questy : seulement à la 1re question de chaque notion (pas de radotage). */
  readonly advise: boolean;
}

/** Correction affichée après la réponse (ou après le 2e essai). */
export interface Answered {
  readonly correct: boolean;
  /** Bonne réponse trouvée au 2e essai, grâce à l'indice. */
  readonly retried?: boolean;
  readonly why?: string;
  /** Dernière réponse donnée (affichée dans l'explication). */
  readonly given?: Response;
  readonly xp: number;
  readonly streak: number;
}

/** 1re erreur : Questy dit ce qui cloche et donne un indice, l'enfant réessaie la même question. */
export interface Retry {
  readonly why?: string;
  /** Option de QCM déjà essayée (grisée au 2e essai). */
  readonly excluded?: number;
  /** Identifiant de l'essai (relance l'animation et remet les outils à zéro). */
  readonly nonce: number;
}

/**
 * Issue d'une question prévue de la série (les questions similaires n'en ont pas) : trouvée seul du
 * premier coup, avec un Indice, rattrapée au 2e essai, pas encore trouvée ; à l'Épreuve, seulement
 * « répondue ».
 */
export type Mark = 'seul' | 'indice' | 'rattrape' | 'rate' | 'repondue';

/** Réaction du héros en haut de l'écran ; `nonce` relance l'animation de la bulle. */
export interface HeroReaction extends HeroLine {
  readonly nonce: number;
}

export interface TrainingScreen {
  readonly training: TrainingState;
  readonly sessionId: string | null;
  readonly current: Current | null;
  readonly answered: Answered | null;
  readonly retry: Retry | null;
  /** Épreuve du chapitre : aucune aide ni correction avant la fin. */
  readonly exam: boolean;
  /** Indices pris pour la question en cours : 0, 1 (indice) ou 2 (renforcé). */
  readonly hintLevel: number;
  /** Objets Indice dans le sac. */
  readonly hints: number;
  /** Nœud choisi sur une figure (réponse « point »). */
  readonly picked: { readonly x: number; readonly y: number } | null;
  /** Issues des questions prévues, dans l'ordre (cases de progression). */
  readonly marks: readonly Mark[];
  /** Questions à revoir (récapitulatif de fin). */
  readonly missed: readonly Missed[];
  /** Bonnes réponses d'affilée (bonus d'XP). */
  readonly streak: number;
  readonly hero: HeroReaction;
  readonly summary: SessionSummary | null;
  readonly error: string | null;
  /** Compteur des 2es essais (identifiants). */
  readonly retries: number;
}

export const initialTrainingScreen = (training: TrainingState, hello: HeroLine, exam = false): TrainingScreen => ({
  training,
  sessionId: null,
  current: null,
  answered: null,
  retry: null,
  exam,
  hintLevel: 0,
  hints: 0,
  picked: null,
  marks: [],
  missed: [],
  streak: 0,
  hero: { ...hello, nonce: 1 },
  summary: null,
  error: null,
  retries: 0,
});

export type TrainingEvent =
  | { readonly type: 'started'; readonly sessionId: string; readonly hints: number }
  | { readonly type: 'drawn'; readonly current: Current; readonly lastOne: boolean }
  | {
      readonly type: 'answered';
      readonly result: CheckResult;
      readonly response: Response;
      readonly durationMs: number;
    }
  /** Objet Indice consommé par le serveur : rang obtenu et stock restant. */
  | { readonly type: 'hinted'; readonly level: number; readonly remaining: number }
  | { readonly type: 'variantDeclined' }
  | { readonly type: 'picked'; readonly point: { readonly x: number; readonly y: number } | null }
  | { readonly type: 'finishing' }
  | { readonly type: 'finished'; readonly summary: SessionSummary }
  | { readonly type: 'failed'; readonly error: string };

/** Un 2e essai n'a pas de sens quand il ne reste qu'une option (Vrai / Faux, < / >…). */
export const canRetry = (q: Question) => q.answer.kind !== 'choice' || q.answer.options.length > 2;

/** Série de bonnes réponses après cette 1re réponse. */
const streakAfter = (s: TrainingScreen, correct: boolean) => (correct ? s.streak + 1 : 0);

/** Son de la réponse : combo toutes les 5 bonnes réponses d'affilée (hors 2e essai). */
export function answerSound(s: TrainingScreen, correct: boolean): SoundName {
  if (!correct) return 'wrong';
  if (s.retry) return 'correct';
  const streak = streakAfter(s, true);
  return streak > 0 && streak % 5 === 0 ? 'combo' : 'correct';
}

/** Ajoute l'issue de la question en cours, si elle compte dans la série. */
const marked = (s: TrainingScreen, mark: Mark): readonly Mark[] =>
  s.current?.plan.variant === false ? [...s.marks, mark] : s.marks;

/**
 * Médaille encore accessible sur la série d'une notion, si tout le reste est trouvé seul : mêmes
 * règles que le serveur (`seriesScore`). Diamant déjà acquis (`best`) : on vise l'Or.
 */
export function targetMedal(s: TrainingScreen, best: number): Medal {
  const count = (mark: Mark) => s.marks.filter((m) => m === mark).length;
  // Question en cours : un Indice pris ou une 1re erreur comptent dès maintenant.
  const pending = s.current?.plan.variant === false && !s.answered && (s.hintLevel > 0 || s.retry !== null);
  const aided = count('indice') + count('rattrape') + (pending ? 1 : 0);
  const missed = count('rate');
  const { length } = s.training;
  const target = medal({ best: seriesScore(length - missed, length, missed + aided === 0, aided) });
  return target === 'diamant' && best >= UNAIDED_SERIES ? 'or' : target;
}

/** La réponse est la 1re à cette question (elle compte et part au serveur) ; un 2e essai, non. */
export const isFirstAttempt = (s: TrainingScreen) => s.retry === null;

export function createTrainingReducer(heroSays: (moment: HeroMoment) => HeroLine) {
  const react = (s: TrainingScreen, moment: HeroMoment): TrainingScreen => ({
    ...s,
    hero: { ...heroSays(moment), nonce: s.hero.nonce + 1 },
  });

  /** 2e essai : il ne compte pas dans le score (la 1re réponse est déjà enregistrée), il sert à apprendre. */
  const secondAttempt = (s: TrainingScreen, result: CheckResult, given: Response): TrainingScreen => ({
    ...react(s, result.correct ? 'retried' : 'wrong'),
    answered: {
      correct: result.correct,
      retried: true,
      why: result.why,
      given,
      xp: trainingXp({ correct: result.correct, variant: s.current?.plan.variant ?? false, attempt: 2 }),
      streak: 0,
    },
    // Rattrapée : elle sort des questions pas encore réussies (ajoutée à la 1re erreur).
    missed: result.correct ? s.missed.slice(0, -1) : s.missed,
    // Erreur corrigée seul avec l'indice : pas besoin d'une question similaire.
    training: result.correct ? { ...s.training, pendingVariant: null } : s.training,
    marks: marked(s, result.correct ? 'rattrape' : 'rate'),
  });

  const firstAttempt = (
    s: TrainingScreen,
    current: Current,
    { result, response }: Extract<TrainingEvent, { type: 'answered' }>,
  ): TrainingScreen => {
    const { correct, why } = result;
    const streak = streakAfter(s, correct);
    const xp = trainingXp({ correct, variant: current.plan.variant, attempt: 1 });
    // À l'Épreuve, le héros ne dit pas si c'est juste : la correction vient à la fin.
    const reacted = s.exam ? s : react(s, correct ? (streak >= 3 ? 'streak' : 'correct') : 'wrong');
    const scored: TrainingScreen = {
      ...reacted,
      streak,
      missed: correct
        ? s.missed
        : [
            ...s.missed,
            { prompt: current.question.prompt, answer: formatAnswer(current.question), steps: current.question.steps },
          ],
      training: recordAnswer(s.training, current.plan, correct),
    };
    if (!correct && !s.exam && canRetry(current.question)) {
      const nonce = s.retries + 1;
      const excluded = response.kind === 'choice' ? response.index : undefined;
      return { ...scored, retry: { why, excluded, nonce }, retries: nonce, picked: null };
    }
    const found = s.hintLevel > 0 ? 'indice' : 'seul';
    const mark: Mark = s.exam ? 'repondue' : correct ? found : 'rate';
    return { ...scored, marks: marked(s, mark), answered: { correct, why, given: response, xp, streak } };
  };

  return function reducer(s: TrainingScreen, e: TrainingEvent): TrainingScreen {
    switch (e.type) {
      case 'started':
        return { ...s, sessionId: e.sessionId, hints: e.hints };
      case 'drawn': {
        const drawn = { ...s, current: e.current, answered: null, retry: null, hintLevel: 0, picked: null };
        return e.lastOne ? react(drawn, 'lastOne') : drawn;
      }
      case 'answered':
        // Réponse ignorée sans question, ou une fois la correction affichée.
        if (!s.current || s.answered) return s;
        return s.retry ? secondAttempt(s, e.result, e.response) : firstAttempt(s, s.current, e);
      case 'hinted':
        if (!s.current || s.answered) return { ...s, hints: e.remaining };
        return { ...s, hintLevel: e.level, hints: e.remaining };
      case 'variantDeclined':
        return { ...s, training: { ...s.training, pendingVariant: null } };
      case 'picked':
        return { ...s, picked: e.point };
      case 'finishing':
        return { ...s, current: null };
      case 'finished':
        return { ...s, summary: e.summary };
      case 'failed':
        return { ...s, error: e.error };
    }
  };
}
