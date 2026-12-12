import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Figure, QuestionDraft, Skill } from '../../types.ts';
import { referencesNutrition } from './donnees-6e-nutrition.ts';
import { association, ordre, saisie } from './outils.ts';

// ——— Formes de questions du chapitre « Nutrition » (6e) : observer, raisonner, puis donner la réponse en gras. ———

/** Proposition ou réponse fausse, avec son explication. */
export type Faux = readonly [string, string];

export interface Commun {
  readonly prompt: string;
  readonly hint: string;
  /** Les deux premières bulles de la correction : chacune dit quoi faire. */
  readonly pas: readonly [string, string];
  readonly figure?: Figure;
}

const commun = (c: Commun, fin: string, targetSeconds: number) => ({
  prompt: c.prompt,
  hint: c.hint,
  steps: [...c.pas, fin],
  targetSeconds: c.figure ? targetSeconds + 35 : targetSeconds,
  ...(c.figure ? { figure: c.figure } : {}),
});

export const qcm = (rng: Rng, c: Commun & { bon: string; faux: readonly Faux[] }): QuestionDraft => ({
  ...commun(c, `Choisis : **${c.bon}**.`, 35),
  ...choice(
    rng,
    c.bon,
    c.faux.map(([label, why]) => ({ label, why })),
  ),
});

export const ecrit = (c: Commun & { accepte: readonly string[]; faux: readonly Faux[] }): QuestionDraft => ({
  ...commun(c, `Écris : **${c.accepte[0] ?? ''}**.`, 45),
  ...saisie(c.accepte, c.faux),
});

export const associer = (rng: Rng, c: Commun & { paires: readonly (readonly [string, string])[] }): QuestionDraft => ({
  ...commun(c, `Relie ainsi : **${c.paires.map(([a, b]) => `${a} → ${b}`).join(' ; ')}**.`, 15 * c.paires.length),
  answer: association(rng, c.paires),
});

export const ranger = (rng: Rng, c: Commun & { enOrdre: readonly string[] }): QuestionDraft => ({
  ...commun(c, `Range ainsi : **${c.enOrdre.join(' → ')}**.`, 55),
  answer: ordre(rng, c.enOrdre),
});

/** Texte à trous en saisie : `trous` donne les écritures acceptées de chaque trou. */
export const trous = (
  c: Commun & { parts: readonly string[]; trous: readonly (readonly string[])[] },
): QuestionDraft => ({
  ...commun(c, `Complète avec : **${c.trous.map((t) => t[0]).join(' ; ')}**.`, 45),
  answer: { kind: 'cloze', parts: c.parts, blanks: c.trous.map((accepted) => ({ mode: 'text', accepted })) },
});

export const compter = (
  c: Commun & { valeur: number; unite: string; faux: readonly (readonly [number, string])[] },
): QuestionDraft => ({
  ...commun(c, `Écris le résultat : **${c.valeur} ${c.unite}**.`, 45),
  answer: num(c.valeur, c.unite),
  traps: traps(
    r(c.valeur),
    c.faux.map(([v, why]): [number, string] => [v, why]),
  ),
});

export const document = (title: string, lines: readonly string[]): Figure => ({ kind: 'document', title, lines });

const sansAccent = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '');

/** Écritures acceptées : chaque forme, avec et sans accents. */
export const ecritures = (...formes: readonly string[]): string[] => [
  ...new Set(formes.flatMap((f) => [f, sansAccent(f)])),
];

type Niveau = (rng: Rng) => QuestionDraft;

export const notion = (s: {
  id: string;
  title: string;
  memo: readonly string[];
  faits: readonly string[];
  sens: NonNullable<Skill['sens']>;
  niveaux: readonly [Niveau, Niveau, Niveau, Niveau, Niveau];
  version?: number;
}): Skill => ({
  id: s.id,
  title: s.title,
  levels: 5,
  version: s.version ?? 1,
  lesson: { memo: s.memo, ...referencesNutrition(...s.faits) },
  sens: s.sens,
  generate: (rng, level) => (s.niveaux[level - 1] ?? s.niveaux[0])(rng),
});
