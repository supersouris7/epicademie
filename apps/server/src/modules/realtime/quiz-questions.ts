import { createRng, generate, maxLevelOf, type Level, type Question } from '@epicademie/content';
import { type LevelSchedule } from '@epicademie/engine';
import { plainRich, type Grade, type QuestionRef, type SubjectId } from '@epicademie/shared';
import type { Random } from '../../core/random.ts';
import { levelPools, type CanPlay, type SubjectPool } from './class-pool.ts';

/**
 * Questions d'une partie de Quiz TV (docs/adr/0066-quiz-tv.md) : tirées à l'avance, au lancement, pour chaque
 * niveau visé, dans les matières choisies par l'hôte et les chapitres que sa famille peut jouer. Seuls les QCM à
 * 4 réponses sans audio sont retenus (une manette n'a que quatre boutons) : c'est le niveau de difficulté 2 des
 * notions (le niveau 1 propose 3 réponses, le niveau 3 des réponses saisies). Les matières alternent d'une question
 * à l'autre d'un même niveau scolaire.
 */

export interface PlannedQuestion {
  /** Numéro de la question, à partir de 1. */
  readonly index: number;
  /** Niveau qui répond. */
  readonly target: Grade;
  readonly subject: SubjectId;
  readonly ref: QuestionRef;
  /** Réponses en texte simple, dans l'ordre affiché : envoyées à un téléphone seulement à la demande du joueur. */
  readonly options: readonly string[];
  /** Indice de la bonne réponse (0 à 3) : jamais envoyé aux téléphones avant la révélation. */
  readonly correct: number;
  /** Explication courte, en texte simple, dite à la révélation. */
  readonly explanation: string;
}

/** Tirages essayés pour une question avant de renoncer. */
const MAX_DRAWS = 80;
const CHOICES = 4;

const isQuiz = (q: Question) =>
  q.answer.kind === 'choice' && q.answer.options.length === CHOICES && q.audio === undefined;

/** Explication de la correction existante : première et dernière bulle (la dernière donne la réponse). */
export const explanationOf = (q: Question): string => {
  const steps = q.steps.length <= 2 ? q.steps : [q.steps[0], q.steps.at(-1)];
  return steps.map((s) => plainRich(s ?? '')).join(' ');
};

/** Difficulté des notions qui donnent un QCM à 4 réponses. */
const DIFFICULTY: Level = 2;

/**
 * Prépare les questions de la partie. Renvoie null si une question n'a pu être tirée (contenu insuffisant :
 * l'hôte en est informé et change de matières).
 */
export async function planQuestions(opts: {
  readonly subjects: readonly SubjectId[];
  readonly schedule: LevelSchedule;
  readonly canPlay: CanPlay;
  readonly random: Pick<Random, 'seed'>;
}): Promise<PlannedQuestion[] | null> {
  const { subjects, schedule, canPlay, random } = opts;
  const pools = new Map<Grade, SubjectPool[]>();
  for (const grade of new Set(schedule.targets)) pools.set(grade, await levelPools(subjects, grade, canPlay));
  /** Notions qui donnent un QCM : testées une fois, avec quelques graines. */
  const capable = new Map<string, boolean>();
  const isCapable = (skillId: string) => {
    let known = capable.get(skillId);
    if (known === undefined) {
      known = [11, 23, 37].some((seed) => isQuiz(generate(skillId, DIFFICULTY, seed)));
      capable.set(skillId, known);
    }
    return known;
  };

  const usedSkills = new Set<string>();
  const usedPrompts = new Set<string>();
  const taken = new Map<Grade, number>();
  const planned: PlannedQuestion[] = [];

  for (const [i, target] of schedule.targets.entries()) {
    const j = taken.get(target) ?? 0;
    taken.set(target, j + 1);
    const list = (pools.get(target) ?? []).map((p) => ({ ...p, skills: p.skills.filter(isCapable) }));
    const usable = list.filter((p) => p.skills.length > 0);
    if (usable.length === 0) return null;
    const { subject, skills } = usable[j % usable.length] as SubjectPool;
    const fresh = skills.filter((s) => !usedSkills.has(s));
    let found: PlannedQuestion | null = null;
    for (let draw = 0; draw < MAX_DRAWS && !found; draw++) {
      // Notions encore inutilisées d'abord ; toutes ensuite si la réserve est épuisée.
      const from = fresh.length > 0 && draw < MAX_DRAWS / 2 ? fresh : skills;
      const seed = random.seed();
      const skillId = createRng(seed).pick(from);
      const level = Math.min(DIFFICULTY, maxLevelOf(skillId)) as Level;
      const q = generate(skillId, level, seed);
      if (!isQuiz(q) || q.answer.kind !== 'choice' || usedPrompts.has(`${skillId}|${q.prompt}`)) continue;
      usedPrompts.add(`${skillId}|${q.prompt}`);
      usedSkills.add(skillId);
      found = {
        index: i + 1,
        target,
        subject,
        ref: { skillId, level, seed },
        options: q.answer.options.map(plainRich),
        correct: q.answer.correct,
        explanation: explanationOf(q),
      };
    }
    if (!found) return null;
    planned.push(found);
  }
  return planned;
}
