import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Sens, Skill } from '../../types.ts';
import { referencesTerre } from './donnees-6e-terre.ts';
import { associer, ecrit, formes, qcm, ranger, type Faux } from './vivant-kit.ts';

// ——— Formes de questions du chapitre « La planète Terre » (6e) : 3 ou 4 bulles guidées. ———

/** La dernière bulle dit quoi faire, comme les précédentes. */
export const retenir = (q: QuestionDraft): QuestionDraft => ({
  ...q,
  steps: q.steps.map((s) => s.replace(/^Réponse : /, 'Retiens la réponse : ')),
});

/** Question à propositions écrite d'avance : un énoncé, une seule réponse. */
export interface Cas {
  readonly q: string;
  readonly bon: string;
  readonly faux: readonly Faux[];
  readonly indice: string;
  /** Deux bulles qui guident, avant la réponse. */
  readonly pourquoi: readonly [string, string];
}

export const choisir = (rng: Rng, c: Cas): QuestionDraft =>
  retenir(qcm(rng, { prompt: c.q, bon: c.bon, faux: c.faux, hint: c.indice, pourquoi: c.pourquoi }));

/** Saisie écrite d'avance : la première écriture de `mots` est montrée, les articles sont acceptés. */
export interface Mot {
  readonly q: string;
  readonly mots: readonly string[];
  readonly articles: readonly string[];
  readonly faux: readonly Faux[];
  readonly indice: string;
  readonly pourquoi: readonly [string, string];
}

export const ecrire = (m: Mot): QuestionDraft =>
  retenir(
    ecrit({
      prompt: m.q,
      accepte: m.mots.flatMap((mot) => formes(mot, ...m.articles)),
      faux: m.faux,
      hint: m.indice,
      pourquoi: m.pourquoi,
    }),
  );

export const relier = (
  rng: Rng,
  banque: readonly (readonly [string, string])[],
  n: number,
  consigne: string,
  indice: string,
): QuestionDraft => {
  const choisies = rng.shuffle(banque).slice(0, n);
  const q = associer(rng, {
    prompt: `${consigne} : ${choisies
      .map((p) => p[0])
      .sort((a, b) => a.localeCompare(b, 'fr'))
      .join(', ')}.`,
    paires: choisies,
    hint: indice,
    pourquoi: [],
  });
  return {
    ...q,
    // Toutes les paires sont données, deux au plus par bulle.
    steps: [
      'Commence par la ligne dont tu es sûr, puis relie les autres.',
      ...Array.from({ length: Math.ceil(choisies.length / 2) }, (_, i) =>
        choisies
          .slice(2 * i, 2 * i + 2)
          .map(([a, b]) => `Retiens : **${a} → ${b}**.`)
          .join(' '),
      ),
    ],
  };
};

/** Remise en ordre d'une partie (`n` éléments) d'une suite complète donnée dans le bon ordre. */
export const classerSuite = (
  rng: Rng,
  suite: readonly string[],
  n: number,
  c: { readonly consigne: string; readonly indice: string; readonly pourquoi: readonly [string, string] },
): QuestionDraft => {
  const garde = new Set(rng.shuffle(suite).slice(0, n));
  const enOrdre = suite.filter((x) => garde.has(x));
  const q = ranger(rng, {
    prompt: `${c.consigne} : ${[...enOrdre].sort((a, b) => a.localeCompare(b, 'fr')).join(' ; ')}.`,
    enOrdre,
    hint: c.indice,
    pourquoi: c.pourquoi,
  });
  return { ...q, steps: [...c.pourquoi, `Retiens l’ordre : **${enOrdre.join(' → ')}**.`] };
};

type Niveau = (rng: Rng) => QuestionDraft;

export const notionTerre = (s: {
  id: string;
  title: string;
  memo: readonly string[];
  sens: readonly Sens[];
  faits: readonly string[];
  niveaux: readonly [Niveau, Niveau, Niveau, Niveau, Niveau];
}): Skill => ({
  id: s.id,
  title: s.title,
  levels: 5,
  version: 1,
  sens: s.sens,
  lesson: { memo: s.memo, ...referencesTerre(...s.faits) },
  generate: (rng, level) => (s.niveaux[level - 1] ?? s.niveaux[0])(rng),
});
