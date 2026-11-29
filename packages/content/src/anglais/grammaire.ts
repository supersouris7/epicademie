import type { Chapter, Skill } from '../types.ts';
import { IRREGULAR_VERBS, verbsFor } from './verbs.ts';

/**
 * Anglais, du CM1 à la 3e (docs/adr/0024-contenus-hors-maths.md). Règle : sources
 * institutionnelles seulement (21/11/2026).
 * - Choix et place des notions : Éduscol, « Repères de progressivité linguistique — Anglais »
 *   (Ministère de l'Éducation nationale, mars 2016) : impératif, déterminants, possessifs,
 *   présent simple (1re et 3e personne), pronoms sujets, prétérit (5e : voir preterit.ts).
 * - La 4e « Comparer » (à 5 niveaux) est dans comparer-4e.ts.
 * - Le CM2 « Le groupe nominal » (à 5 niveaux) est dans groupe-nominal.ts ; le présent simple de 6e (à 5
 *   niveaux) dans present-simple.ts ; « Be et have » de 6e dans be-have.ts.
 * - Formes et règles : British Council, LearnEnglish, English grammar reference (pages
 *   personal-pronouns, possessives-adjectives, present-simple, past-simple, present-perfect),
 *   relues le 21/11/2026. On n'emploie
 *   que ce que ces pages disent explicitement (règles et exemples cités).
 */

const BC = 'British Council, LearnEnglish, English grammar reference';
const src = (page: string, notion: string) =>
  `Anglais : ${notion} (Éduscol, repères de progressivité). Formes : ${BC} (${page}).`;

// ——— 3e : present perfect ———
/**
 * Participe passé (notion historique à 3 niveaux, chapitre de 5e) : hors des notions du lot an-5e-01, gardée sans
 * changement d’énoncé pour la progression des élèves.
 */
export const PAST_PARTICIPLE_SKILL: Skill = {
  id: 'a5-participe',
  title: 'Le participe passé des verbes irréguliers',
  lesson: {
    memo: [
      'Le participe passé sert avec have : I have **eaten** (j’ai mangé).',
      'Chez les irréguliers, il est parfois égal au prétérit (bought, bought), parfois différent (went, **gone**).',
    ],
    source:
      'Anglais, collège : participe passé des verbes irréguliers. Formes : British Council, LearnEnglish, « Irregular verbs ».',
  },
  generate: (rng, level) => {
    const v = rng.pick(verbsFor(level));
    const traps = v.past
      .filter((p) => p !== v.participle)
      .map((p) => ({
        text: p,
        why: `« ${p} », c’est le prétérit. Le participe passé de « ${v.base} » est différent.`,
      }));
    return {
      prompt: `Quel est le participe passé de **to ${v.base}** (${v.french}) ?`,
      answer: { kind: 'text', accepted: [v.participle] },
      traps,
      hint: 'Récite le verbe en entier : base, prétérit, participe passé. C’est la 3e forme.',
      steps: [
        `On récite les trois formes : **${v.base}** – **${v.past.join(' / ')}** – **${v.participle}**.`,
        `Le participe passé est la 3e : **${v.participle}**.`,
      ],
    };
  },
};

const presentPerfect: Skill = {
  id: 'a3-present-perfect',
  title: 'Le present perfect',
  lesson: {
    memo: [
      'Present perfect = **have** au présent + **participe passé** : I have seen, they have eaten.',
      'Le participe passé des verbes irréguliers est la 3e forme : see, saw, **seen**.',
    ],
    source: src('present-perfect', 'present perfect'),
  },
  generate: (rng, level) => {
    const v = rng.pick(IRREGULAR_VERBS.filter((x) => x.tier <= level && x.past[0] !== x.participle));
    const who = rng.pick(['I', 'You', 'We', 'They'] as const);
    const past = v.past[0] ?? v.base;
    return {
      prompt: `Complète au present perfect : ${who} have … (${v.base}).`,
      answer: { kind: 'text', accepted: [v.participle] },
      traps: [{ text: past, why: `« ${past} », c’est le prétérit. Après have, il faut le participe passé.` }],
      hint: 'Après have : la 3e forme du verbe (le participe passé).',
      steps: [
        `${v.base} – ${v.past.join(' / ')} – **${v.participle}** : le participe passé est la 3e forme.`,
        `${who} have **${v.participle}**.`,
      ],
    };
  },
};

const chapter = (id: string, grade: Chapter['grade'], title: string, skills: readonly Skill[]): Chapter => ({
  id,
  subject: 'anglais',
  grade,
  domain: 'langue',
  title,
  skills,
});

export const ENGLISH_GRAMMAR_CHAPTERS: readonly Chapter[] = [
  chapter('a3-present-perfect', '3e', 'Le present perfect', [presentPerfect]),
];
