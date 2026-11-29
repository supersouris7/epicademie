import type { Figure, Level, QuestionDraft, Sens, Skill, Trap } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice } from '../build.ts';
import { PROGRAMME, shuffled } from './kit.ts';

/**
 * Notions « guidées » du chapitre « Se déplacer » : l'explication tient en 3 bulles qui disent quoi faire, la dernière
 * donne la réponse en gras (docs/contenus/README.md §3). Le niveau 3 donne le début du mot, le niveau 4 ne le donne
 * plus, le niveau 5 demande d'écrire la réponse à partir d'une situation à lire.
 */

/** Preuve d'un fait : citation exacte et source du registre (le programme si absente). */
export interface Preuve {
  readonly quote: string;
  readonly source?: string;
}

interface Guide {
  /** Indice : met sur la voie sans donner la réponse. */
  readonly indice: string;
  /** Deux bulles d'explication ; la bulle « réponse » est ajoutée à la fin. */
  readonly etapes: readonly [string, string];
}

/** Fait cité : question à choix et texte à trou. */
export interface FaitGuide extends Preuve, Guide {
  readonly q: string;
  readonly a: string;
  /** Erreurs typiques : les deux premières sont très différentes (niveau 1), les trois servent au niveau 2. */
  readonly wrong: readonly { readonly label: string; readonly why: string }[];
  /** Avant le trou, après le trou, réponses acceptées. */
  readonly gap: readonly [string, string, readonly string[]];
}

/** Réponse à écrire, sans proposition. */
export interface LibreGuide extends Preuve, Guide {
  readonly q: string;
  readonly accepted: readonly string[];
  readonly traps: readonly { readonly text: string; readonly why: string }[];
}

export interface NotionGuidee {
  readonly id: string;
  readonly title: string;
  readonly memo: readonly string[];
  readonly sens: Sens;
  readonly faits: readonly FaitGuide[];
  /** Définitions courtes : elles tiennent dans les bulles de correction. */
  readonly paires3: readonly (readonly [string, string])[];
  readonly paires5: readonly (readonly [string, string])[];
  readonly libres: readonly LibreGuide[];
  readonly docs: readonly {
    readonly title: string;
    readonly lines: readonly string[];
    readonly qs: readonly LibreGuide[];
  }[];
}

const LECON = 'Programme du cycle 3 (BOEN n° 31 du 30 juillet 2020, version 2023), géographie, classe de CM2';

const CREDIT = 'Texte écrit pour l’exercice, d’après les sources de la leçon de CM2.';

const steps = (g: Guide, answer: string) => [...g.etapes, `Retiens la réponse : **${answer}**.`];

const relier = (pairs: readonly (readonly [string, string])[]) =>
  `Relie : ${pairs.map(([a, b]) => `**${a} → ${b}**`).join(' ; ')}.`;

function match(rng: Rng, prompt: string, pairs: readonly (readonly [string, string])[]): QuestionDraft {
  const left = pairs.map((p) => p[0]);
  const right = shuffled(
    rng,
    pairs.map((p) => p[1]),
  );
  const half = Math.floor(pairs.length / 2);
  return {
    prompt,
    answer: { kind: 'match', left, right, pairs: pairs.map((p) => right.indexOf(p[1])) },
    hint: 'Commence par le mot que tu connais le mieux.',
    steps: [
      'Lis tous les mots. Commence par ceux que tu connais.',
      relier(pairs.slice(0, half)),
      relier(pairs.slice(half)),
    ],
    targetSeconds: 40,
  };
}

const written = (prompt: string, l: LibreGuide): QuestionDraft => {
  const traps: Trap[] = l.traps.map((t) => ({ text: t.text, why: t.why }));
  return {
    prompt,
    answer: { kind: 'text', accepted: l.accepted },
    traps,
    hint: l.indice,
    steps: steps(l, l.accepted[0] ?? ''),
    targetSeconds: 30,
  };
};

function question(rng: Rng, n: NotionGuidee, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const f = rng.pick(n.faits);
      return {
        prompt: f.q,
        ...choice(rng, f.a, f.wrong.slice(0, 2)),
        hint: f.indice,
        steps: steps(f, f.a),
        targetSeconds: 20,
      };
    }
    case 2: {
      if (rng.int(0, 1) === 0) return match(rng, 'Associe chaque mot à ce qui lui correspond.', n.paires3);
      const f = rng.pick(n.faits);
      return {
        prompt: `Attention aux pièges ! ${f.q}`,
        ...choice(rng, f.a, f.wrong),
        hint: f.indice,
        steps: steps(f, f.a),
        targetSeconds: 25,
      };
    }
    case 3: {
      const f = rng.pick(n.faits);
      const [before, after, accepted] = f.gap;
      return {
        prompt: `Complète la phrase : « ${before}…${after} »`,
        answer: { kind: 'cloze', parts: [before, after], blanks: [{ mode: 'text', accepted }] },
        hint: f.indice,
        steps: steps(f, accepted[0] ?? ''),
        targetSeconds: 30,
      };
    }
    case 4: {
      if (rng.int(0, 1) === 0) return match(rng, 'Associe les cinq mots, sans aide.', n.paires5);
      const l = rng.pick(n.libres);
      return written(l.q, l);
    }
    default: {
      const d = rng.pick(n.docs);
      const q = rng.pick(d.qs);
      const figure: Figure = { kind: 'document', title: d.title, lines: d.lines, credit: CREDIT };
      return { ...written(`Lis le texte. ${q.q}`, q), figure, targetSeconds: 60 };
    }
  }
}

/** Sources du registre citées par une notion : le programme, celles des faits et celle du sens. */
function sourcesGuidees(n: NotionGuidee): string[] {
  const preuves: readonly Preuve[] = [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.qs)];
  return [...new Set([PROGRAMME, ...preuves.map((p) => p.source ?? PROGRAMME), n.sens.source])];
}

/** Notion à 5 niveaux (grille de docs/contenus/README.md §1). */
export function notionGuidee(n: NotionGuidee): Skill {
  return {
    id: n.id,
    title: n.title,
    levels: 5,
    version: 2,
    lesson: { memo: n.memo, source: LECON, sources: sourcesGuidees(n) },
    sens: [n.sens],
    generate: (rng: Rng, level: Level): QuestionDraft => question(rng, n, level),
  };
}
