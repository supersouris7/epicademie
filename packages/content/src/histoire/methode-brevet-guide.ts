import type { Figure, Level, QuestionDraft, Sens, Skill, Trap } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice } from '../build.ts';
import type { FaitGuide, LibreGuide } from './avant-la-france-guide.ts';
import { shuffled, type Preuve } from './kit.ts';

/**
 * Notions guidées du chapitre « Repères et méthode (brevet) » : mêmes faits et mêmes explications en 3 bulles que
 * `avant-la-france-guide.ts`, avec en plus plusieurs séries à associer et à ranger pour varier les questions.
 */
export interface SerieAssociee {
  /** Ce qui distingue la série dans l'énoncé (« les repères de 5e »). */
  readonly titre: string;
  readonly paires: readonly (readonly [string, string])[];
  /** Preuves des faits de la série quand les questions de la notion ne les citent pas déjà. */
  readonly preuves?: readonly Preuve[];
}

/** Repères datés d'une série à ranger, du plus ancien au plus récent. */
export interface SerieOrdonnee {
  readonly titre: string;
  readonly reperes: readonly (Preuve & { readonly label: string; readonly annee: number })[];
}

export interface DocumentGuide {
  readonly title: string;
  readonly lines: readonly string[];
  readonly credit: string;
  readonly qs: readonly LibreGuide[];
}

export interface NotionBrevet {
  readonly id: string;
  readonly title: string;
  readonly memo: readonly string[];
  readonly sens: Sens;
  readonly faits: readonly FaitGuide[];
  readonly series3: readonly SerieAssociee[];
  readonly series5: readonly SerieAssociee[];
  readonly ordres: readonly SerieOrdonnee[];
  readonly libres: readonly LibreGuide[];
  readonly docs: readonly DocumentGuide[];
}

const PROGRAMME = 'Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020), histoire, classe de troisième';

const steps = (etapes: readonly [string, string], answer: string) => [...etapes, `Retiens la réponse : **${answer}**.`];

const relie = (pairs: readonly (readonly [string, string])[]) => pairs.map(([a, b]) => `**${a} → ${b}**`).join(' ; ');

function match(rng: Rng, consigne: string, serie: SerieAssociee): QuestionDraft {
  const { paires } = serie;
  const left = paires.map((p) => p[0]);
  const right = shuffled(
    rng,
    paires.map((p) => p[1]),
  );
  const half = Math.floor(paires.length / 2);
  return {
    prompt: `${consigne} : ${serie.titre}.`,
    answer: { kind: 'match', left, right, pairs: paires.map((p) => right.indexOf(p[1])) },
    hint: 'Commence par l’élément que tu connais le mieux.',
    steps: [
      'Lis les deux colonnes. Commence par les liens dont tu es sûr.',
      `Relie d’abord : ${relie(paires.slice(0, half))}.`,
      `Relie ensuite : ${relie(paires.slice(half))}.`,
    ],
    targetSeconds: 45,
  };
}

function ordre(rng: Rng, serie: SerieOrdonnee): QuestionDraft {
  const labels = serie.reperes.map((r) => r.label);
  const items = shuffled(rng, labels);
  return {
    prompt: `Range ces repères du plus ancien au plus récent : ${serie.titre}.`,
    answer: { kind: 'order', items, correct: labels.map((l) => items.indexOf(l)) },
    hint: 'Cherche l’année de chaque fait, puis compare-les.',
    steps: [
      'Écris au brouillon l’année de chaque fait.',
      `Range les années : ${serie.reperes.map((r) => r.annee).join(' → ')}.`,
      `Retiens le plus ancien : **${labels[0]}**.`,
    ],
    targetSeconds: 45,
  };
}

const written = (prompt: string, l: LibreGuide): QuestionDraft => {
  const traps: Trap[] = l.traps.map((t) => ({ text: t.text, why: t.why }));
  return {
    prompt,
    answer: { kind: 'text', accepted: l.accepted },
    traps,
    hint: l.indice,
    steps: steps(l.etapes, l.accepted[0] ?? ''),
    targetSeconds: 35,
  };
};

function qcm(rng: Rng, f: FaitGuide, level: 1 | 2): QuestionDraft {
  return {
    prompt: level === 1 ? f.q : `Attention aux pièges ! ${f.q}`,
    ...choice(rng, f.a, level === 1 ? f.wrong.slice(0, 2) : f.wrong),
    hint: f.indice,
    steps: steps(f.etapes, f.a),
    targetSeconds: level === 1 ? 20 : 25,
  };
}

function trou(f: FaitGuide): QuestionDraft {
  const [before, after, accepted] = f.gap;
  return {
    prompt: `Complète la phrase : « ${before}…${after} »`,
    answer: { kind: 'cloze', parts: [before, after], blanks: [{ mode: 'text', accepted }] },
    hint: f.indice,
    steps: steps(f.etapes, accepted[0] ?? ''),
    targetSeconds: 35,
  };
}

function question(rng: Rng, n: NotionBrevet, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return qcm(rng, rng.pick(n.faits), 1);
    case 2:
      if (rng.int(0, 2) === 0) return match(rng, 'Associe chaque élément à ce qui lui correspond', rng.pick(n.series3));
      return qcm(rng, rng.pick(n.faits), 2);
    case 3:
      if (n.ordres.length > 0 && rng.int(0, 1) === 0) return ordre(rng, rng.pick(n.ordres));
      return trou(rng.pick(n.faits));
    case 4: {
      if (rng.int(0, 2) === 0) return match(rng, 'Associe les cinq éléments sans aide', rng.pick(n.series5));
      const l = rng.pick(n.libres);
      return written(l.q, l);
    }
    default: {
      const d = rng.pick(n.docs);
      const q = rng.pick(d.qs);
      const figure: Figure = { kind: 'document', title: d.title, lines: d.lines, credit: d.credit };
      return { ...written(`Lis le document. ${q.q}`, q), figure, targetSeconds: 60 };
    }
  }
}

/** Toutes les preuves citées par une notion (faits, réponses libres, documents, séries à associer et à ranger). */
export const preuvesDe = (n: NotionBrevet): readonly Preuve[] => [
  ...n.faits,
  ...n.libres,
  ...n.docs.flatMap((d) => d.qs),
  ...n.ordres.flatMap((o) => o.reperes),
  ...[...n.series3, ...n.series5].flatMap((s) => s.preuves ?? []),
];

/** Notion à 5 niveaux (grille de docs/contenus/README.md §1). */
export function notionBrevet(n: NotionBrevet, programme: string): Skill {
  const sources = [
    ...new Set([programme, ...preuvesDe(n).flatMap((p) => (p.source ? [p.source] : [])), n.sens.source]),
  ];
  return {
    id: n.id,
    title: n.title,
    levels: 5,
    version: 1,
    lesson: { memo: n.memo, source: PROGRAMME, sources },
    sens: [n.sens],
    generate: (rng: Rng, level: Level): QuestionDraft => question(rng, n, level),
  };
}
