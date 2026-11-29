import type { Figure, Level, QuestionDraft, Sens, Skill, Trap } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice } from '../build.ts';

/** Citation exacte d'un texte officiel. Sans `from`, elle vient du programme d'EMC. */
export interface Citation {
  readonly quote: string;
  /** Texte cité s'il ne s'agit pas du programme : identifiant du registre des sources et nom lu par l'élève. */
  readonly from?: { readonly id: string; readonly label: string };
  /**
   * Explication guidée (docs/contenus/README.md §3) : deux bulles qui disent quoi faire, suivies de la réponse.
   * Dans une notion reprise, la première sert aussi d'indice, propre à la question.
   * Absente : explication historique, tirée de `quote` et `explain`.
   */
  readonly etapes?: readonly [string, string];
}

/** Fait cité : question à choix, texte à trous, citation exacte. */
export interface Fait extends Citation {
  readonly q: string;
  readonly a: string;
  /** Erreurs typiques : les deux premières sont très différentes (niveau 1), les trois servent au niveau 2. */
  readonly wrong: readonly { readonly label: string; readonly why: string }[];
  /** Avant le trou, après le trou, réponses acceptées. */
  readonly gap: readonly [string, string, readonly string[]];
  /** Explication propre au texte à trous quand sa réponse diffère du choix ; sinon `etapes`. */
  readonly trou?: readonly [string, string];
  readonly explain: string;
  /** Fait exigeant (numéro d'article…) : non proposé au niveau 1. */
  readonly avance?: boolean;
}

export interface Libre extends Citation {
  readonly q: string;
  readonly accepted: readonly string[];
  readonly traps: readonly { readonly text: string; readonly why: string }[];
  readonly explain: string;
}

export interface DocQuestion extends Citation {
  readonly q: string;
  readonly a: string;
  readonly wrong: readonly { readonly label: string; readonly why: string }[];
  readonly explain: string;
}

export interface Notion {
  readonly id: string;
  readonly title: string;
  readonly hint: string;
  readonly memo: readonly string[];
  readonly faits: readonly Fait[];
  readonly paires3: readonly (readonly [string, string])[];
  readonly paires5: readonly (readonly [string, string])[];
  readonly libres: readonly Libre[];
  /** Classe et chapitre cités dans la source (défaut : CM1, « Faire société »). */
  readonly programme?: string;
  /** Crédit du texte à lire (défaut : programme de CM1). */
  readonly credit?: string;
  /** Sources du registre en plus du programme. */
  readonly sources?: readonly string[];
  /** Version des énoncés et réponses (défaut : 1). */
  readonly version?: number;
  /** « Sens » de la notion (docs/contenus/README.md §9). */
  readonly sens?: readonly Sens[];
  /** Notion reprise : les associations ont, elles aussi, une explication guidée en trois bulles. */
  readonly guide?: true;
  readonly docs: readonly {
    readonly title: string;
    readonly lines: readonly string[];
    /** Question à choix, ou saisie (mise en situation sans proposition ni indice tourné vers le texte). */
    readonly qs: readonly (DocQuestion | Libre)[];
  }[];
}

/** Identifiant du registre des sources : programme d'EMC du CP à la terminale (13 juin 2024). */
export const SOURCE = 'emc-2024';
const PROG = 'Programme d’enseignement moral et civique (13 juin 2024), classe de CM1 : « Faire société »';

/** Mélange jusqu'à ce que l'ordre ne soit pas déjà le bon (validate.ts l'exige). */
function shuffled<T>(rng: Rng, items: readonly T[]): T[] {
  let out = rng.shuffle([...items]);
  for (let i = 0; i < 20 && out.every((x, k) => x === items[k]); i++) out = rng.shuffle([...items]);
  if (out.every((x, k) => x === items[k])) out = [...items.slice(1), items[0] as T];
  return out;
}

const steps = (c: Citation & { readonly explain: string }, answer: string) =>
  c.etapes
    ? [...c.etapes, `Retiens la réponse : **${answer}**.`]
    : [
        `Cherchons ce que dit ${c.from?.label ?? 'le programme'} : « ${c.quote} ».`,
        c.explain,
        `La réponse est donc **${answer}**.`,
      ];

type Paires = readonly (readonly [string, string])[];

/** Indice propre à la question dans une notion reprise ; sinon celui de la notion. */
const indice = (n: Notion, c: Citation) => (n.guide && c.etapes ? c.etapes[0] : n.hint);

/** Indice d'une association : dans une notion reprise, il dit par où commencer. */
const indicePaires = (n: Notion) => (n.guide ? 'Commence par les mots que tu connais le mieux.' : n.hint);

const associer = (pairs: Paires) => `**${pairs.map((p) => `${p[0]} → ${p[1]}`).join(' ; ')}**`;

/** Trois bulles : quoi lire, par où commencer, puis les paires (en deux temps au-delà de trois). */
const guidedPairs = (pairs: Paires) =>
  pairs.length > 3
    ? [
        'Lis les mots. Commence par ceux que tu connais.',
        `Associe d’abord : ${associer(pairs.slice(0, 3))}.`,
        `Termine avec : ${associer(pairs.slice(3))}.`,
      ]
    : [
        'Lis les mots à gauche.',
        'Cherche d’abord la définition du mot que tu connais le mieux.',
        `Associe ainsi : ${associer(pairs)}.`,
      ];

function match(rng: Rng, prompt: string, pairs: Paires, hint: string, guide?: boolean): QuestionDraft {
  const left = pairs.map((p) => p[0]);
  const right = shuffled(
    rng,
    pairs.map((p) => p[1]),
  );
  return {
    prompt,
    answer: { kind: 'match', left, right, pairs: pairs.map((p) => right.indexOf(p[1])) },
    hint,
    steps: guide
      ? guidedPairs(pairs)
      : [
          'Regarde chaque mot, puis cherche ce qui lui correspond.',
          ...pairs.map((p) => `**${p[0]}** : ${p[1]}.`),
          'Vérifie que chaque définition n’est utilisée qu’une fois.',
        ],
    targetSeconds: 40,
  };
}

function level1(rng: Rng, n: Notion): QuestionDraft {
  const f = rng.pick(n.faits.filter((x) => !x.avance));
  return {
    prompt: f.q,
    ...choice(rng, f.a, f.wrong.slice(0, 2)),
    hint: indice(n, f),
    steps: steps(f, f.a),
    targetSeconds: 20,
  };
}

function level2(rng: Rng, n: Notion): QuestionDraft {
  if (rng.int(0, 1) === 0) {
    return match(rng, 'Associe chaque mot à ce qui lui correspond.', n.paires3, indicePaires(n), n.guide);
  }
  const f = rng.pick(n.faits);
  return {
    prompt: `Attention aux pièges ! ${f.q}`,
    ...choice(rng, f.a, f.wrong),
    hint: indice(n, f),
    steps: steps(f, f.a),
    targetSeconds: 25,
  };
}

function level3(rng: Rng, n: Notion): QuestionDraft {
  const f = rng.pick(n.faits);
  const [before, after, accepted] = f.gap;
  const c = f.trou ? { ...f, etapes: f.trou } : f;
  return {
    prompt: `Complète la phrase : « ${before}…${after} »`,
    answer: { kind: 'cloze', parts: [before, after], blanks: [{ mode: 'text', accepted }] },
    hint: indice(n, c),
    steps: steps(c, accepted[0] ?? ''),
    targetSeconds: 30,
  };
}

function level4(rng: Rng, n: Notion): QuestionDraft {
  if (rng.int(0, 1) === 0) {
    return match(
      rng,
      'Sans aide : associe chaque mot à ce qui lui correspond.',
      n.paires5,
      'Commence par les associations dont tu es sûr.',
      n.guide,
    );
  }
  const l = rng.pick(n.libres);
  const traps: Trap[] = l.traps.map((t) => ({ text: t.text, why: t.why }));
  return {
    prompt: `Sans proposition : ${l.q}`,
    answer: { kind: 'text', accepted: l.accepted },
    traps,
    hint: indice(n, l),
    steps: steps(l, l.accepted[0] ?? ''),
    targetSeconds: 30,
  };
}

function level5(rng: Rng, n: Notion): QuestionDraft {
  const d = rng.pick(n.docs);
  const dq = rng.pick(d.qs);
  const figure: Figure = {
    kind: 'document',
    title: d.title,
    lines: d.lines,
    credit: n.credit ?? 'Texte écrit pour l’exercice, d’après le programme de CM1.',
  };
  const base = { prompt: `Lis le texte, puis réponds. ${dq.q}`, figure, targetSeconds: 60 };
  if ('accepted' in dq) {
    return {
      ...base,
      answer: { kind: 'text', accepted: dq.accepted },
      traps: dq.traps.map((t) => ({ text: t.text, why: t.why })),
      hint: indice(n, dq),
      steps: steps(dq, dq.accepted[0] ?? ''),
    };
  }
  return {
    ...base,
    ...choice(rng, dq.a, dq.wrong),
    hint: 'Relis le texte ligne par ligne : la réponse s’y appuie.',
    steps: steps(dq, dq.a),
  };
}

/** Programme, sources déclarées et textes cités par les faits, sans doublon. */
function sourcesOf(n: Notion): string[] {
  const cited: readonly Citation[] = [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.qs)];
  const ids = [...(n.sources ?? []), ...(n.sens ?? []).map((s) => s.source)];
  return [...new Set([SOURCE, ...ids, ...cited.flatMap((c) => (c.from ? [c.from.id] : []))])];
}

/** Notion à 5 niveaux (grille de docs/contenus/README.md §1). */
export function notion(n: Notion): Skill {
  return {
    id: n.id,
    title: n.title,
    levels: 5,
    version: n.version ?? 1,
    ...(n.sens ? { sens: n.sens } : {}),
    lesson: { memo: n.memo, source: n.programme ?? PROG, sources: sourcesOf(n) },
    generate: (rng: Rng, level: Level): QuestionDraft => {
      switch (level) {
        case 1:
          return level1(rng, n);
        case 2:
          return level2(rng, n);
        case 3:
          return level3(rng, n);
        case 4:
          return level4(rng, n);
        default:
          return level5(rng, n);
      }
    },
  };
}
