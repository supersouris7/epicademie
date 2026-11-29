import type { Chapter, Level, QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { at, some } from './temps.ts';
import { WRITTEN, type TextTrap } from './outils-5e.ts';
import { qcm, reference4e, sens, typed } from './outils-4e.ts';
import { ADJECTIVES, DATASETS, EXTRA_FORMS, ofKind, type Adjective, type Dataset } from './comparer-4e-donnees.ts';

/**
 * Anglais 4e — « Comparer » (lot an-4e-05, docs/adr/0034). Programme d’anglais du collège (arrêté du 5 mai 2025) ;
 * règles et formes : British Council (voir comparer-4e-faits.ts).
 */
const PROG = 'anglais-college-2025';

type Blank =
  | { readonly mode: 'text'; readonly accepted: string[] }
  | { readonly mode: 'list'; readonly options: string[]; readonly correct: number };
/** Texte à trous : les segments entourent les trous, dans l’ordre. */
const cloze = (parts: string[], blanks: Blank[]) => ({ kind: 'cloze' as const, parts, blanks });
const write = (...accepted: string[]): Blank => ({ mode: 'text', accepted });
const solution = (blanks: readonly Blank[]) =>
  blanks.map((b) => (b.mode === 'list' ? at(b.options, b.correct) : at(b.accepted, 0))).join(' ; ');
const capital = (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
/** Saisie : une erreur typique n’est jamais proposée deux fois. */
const trap = (text: string, why: string): TextTrap => ({ text, why });

// ——— Formes ———
const WHY_MORE = 'Pour un adjectif court, ajoute la terminaison : n’emploie pas more ni most.';
const WHY_ENDING = 'Un adjectif long ne prend pas de terminaison : place le petit mot devant lui.';
const WHY_SPELLING = 'Regarde la fin de l’adjectif : son écriture change avant la terminaison.';
const WHY_SUPERLATIVE = 'C’est le superlatif : il désigne le numéro un d’un groupe.';
const WHY_COMPARATIVE = 'C’est le comparatif : il compare deux éléments.';
const WHY_THAN = 'Pour introduire le second élément d’une comparaison, emploie than.';
const WHY_IRREGULAR = 'Cet adjectif est irrégulier : sa forme change complètement.';
const WHY_BASE = 'L’adjectif seul ne compare pas : change sa forme.';

/** Deux bulles : ce que l’on regarde, puis ce que l’on fait. */
function method(a: Adjective, ending: 'er' | 'est'): readonly [string, string] {
  const long = ending === 'er' ? 'more' : 'most';
  const short = ending === 'er' ? '-r' : '-st';
  if (a.kind === 'er') return [`Regarde **${a.base}** : cet adjectif est court.`, `Ajoute -${ending} à la fin.`];
  if (a.kind === 'r') return [`Regarde la fin de **${a.base}** : c’est un -e.`, `Ajoute seulement ${short} à la fin.`];
  if (a.kind === 'double')
    return [
      `Regarde la fin de **${a.base}** : une voyelle, puis une consonne.`,
      `Mets la consonne deux fois, puis ajoute -${ending}.`,
    ];
  if (a.kind === 'y')
    return [`Regarde la fin de **${a.base}** : une consonne, puis -y.`, `Remplace -y par -i, puis ajoute -${ending}.`];
  if (a.kind === 'more')
    return [`Compte les syllabes de **${a.base}** : cet adjectif est long.`, `Place ${long} devant, sans le changer.`];
  return [
    `Repère **${a.base}** : cet adjectif est irrégulier.`,
    `Retiens sa forme spéciale : **${a.base} → ${ending === 'er' ? comparativeOf(a) : superlativeOf(a)}**.`,
  ];
}
const isShort = (a: Adjective) => a.kind !== 'more' && a.kind !== 'irregular';
const SHORT = ofKind('er', 'r', 'double', 'y');
const HARD = ofKind('irregular', 'more');
const REGULAR = ofKind('er', 'r', 'double', 'y', 'more');
const comparativeOf = (a: Adjective) => at(a.comparative, 0);
const superlativeOf = (a: Adjective) => at(a.superlative, 0);

interface Triple {
  readonly compare: string;
  readonly top: string;
  readonly plain: string;
}
function triple(rng: Rng, a: Adjective): Triple {
  const [x, y] = rng.pick(a.pairs);
  const [before, after] = rng.pick(a.tops);
  return {
    compare: `${x} is ${comparativeOf(a)} than ${y}.`,
    top: `${before} the ${superlativeOf(a)} ${after}`,
    plain: `${x} is ${a.base}.`,
  };
}

/** Fiche d’un document : un élément par ligne, avec les valeurs tirées. */
function sheet(rng: Rng, set: Dataset, items: readonly string[]) {
  const values = set.measures.map((m) => some(rng, m.values, items.length));
  const lines = items.map(
    (item, i) =>
      `${capital(item)} — ${set.measures.map((m, j) => `${m.label}: ${at(at(values, j), i)} ${m.unit}`).join('; ')}.`,
  );
  return { values, figure: { kind: 'document' as const, title: set.title, lines, credit: WRITTEN } };
}
/** Formes d’un adjectif de document, qu’il soit ou non dans la liste des exercices. */
function formsOf(base: string) {
  const known = ADJECTIVES.find((a) => a.base === base);
  if (known) return { comparative: known.comparative, superlative: known.superlative };
  const extra = EXTRA_FORMS[base];
  if (!extra) throw new Error(`adjectif inconnu : ${base}`);
  return { comparative: [extra.comparative], superlative: [extra.superlative] };
}

/** Pour chaque mesure : un adjectif et l’élément qu’il désigne parmi ceux de la fiche. */
function ranked(rng: Rng, items: readonly string[]) {
  const set = rng.pick(DATASETS);
  const chosen = some(rng, set.items, items.length);
  const { values, figure } = sheet(rng, set, chosen);
  const rows = set.measures.map((m, j) => {
    // L’adjectif demandé désigne la plus petite ou la plus grande valeur, selon ceux que la mesure permet.
    const poles = [...(m.high ? [[m.high, Math.max] as const] : []), ...(m.low ? [[m.low, Math.min] as const] : [])];
    const [adjective, best] = rng.pick(poles);
    const list = at(values, j);
    return { adjective, winner: list.indexOf(best(...list)) };
  });
  return { chosen, figure, rows };
}

// ——— 1. comparatif ———
function comparativeSpot(rng: Rng): QuestionDraft {
  const a = rng.pick(ofKind('er', 'r'));
  const t = triple(rng, a);
  return qcm(
    rng,
    `Choisis la phrase qui compare deux éléments avec l’adjectif « ${a.base} ».`,
    t.compare,
    [
      { label: t.top, why: WHY_SUPERLATIVE },
      { label: t.plain, why: 'Cette phrase décrit un seul élément : elle ne compare pas.' },
    ],
    {
      hint: 'Cherche une phrase qui cite deux éléments, reliés par un petit mot.',
      steps: [
        'Cherche les deux éléments cités dans chaque phrase.',
        'Repère l’adjectif avec une terminaison, suivi de than (que).',
        `Choisis : **${t.compare}**`,
      ],
    },
  );
}

function comparativeChoose(rng: Rng): QuestionDraft {
  const a = rng.pick(REGULAR);
  const [x, y] = rng.pick(a.pairs);
  const right = `${comparativeOf(a)} than`;
  const [look, act] = method(a, 'er');
  const wrong = isShort(a)
    ? [
        { label: `more ${a.base} than`, why: WHY_MORE },
        { label: `${superlativeOf(a)} than`, why: WHY_SUPERLATIVE },
      ]
    : [
        { label: `${a.base}er than`, why: WHY_ENDING },
        { label: `most ${a.base} than`, why: WHY_SUPERLATIVE },
      ];
  return qcm(
    rng,
    `Choisis ce qui complète la comparaison (adjectif : ${a.base}) : « ${x} is … ${y}. »`,
    right,
    [...wrong, { label: `${comparativeOf(a)} that`, why: WHY_THAN }],
    {
      hint: 'Vérifie deux choses : la forme de l’adjectif, puis le mot qui suit.',
      steps: [look, act, `Ajoute than et choisis : **${right}**`],
    },
  );
}

function comparativeWrite(rng: Rng): QuestionDraft {
  const a = rng.pick(SHORT);
  const [x, y] = rng.pick(a.pairs);
  const right = comparativeOf(a);
  const [look, act] = method(a, 'er');
  return typed(
    `Écris le comparatif de « ${a.base} » : « ${x} is … than ${y}. »`,
    a.comparative,
    [
      trap(`more ${a.base}`, WHY_MORE),
      trap(superlativeOf(a), WHY_SUPERLATIVE),
      trap(`${a.base}er`, WHY_SPELLING),
      trap(a.base, WHY_BASE),
    ],
    'Regarde les dernières lettres de l’adjectif avant d’écrire.',
    [look, act, `Écris : **${right}**`],
  );
}

function comparativeHard(rng: Rng): QuestionDraft {
  const a = rng.pick(HARD);
  const [x, y] = rng.pick(a.pairs);
  const accepted = a.comparative.map((c) => `${c} than`);
  const right = comparativeOf(a);
  const [look, act] = method(a, 'er');
  return typed(
    `Complète pour dire « plus … que » avec l’adjectif « ${a.base} » : « ${x} is … ${y}. »`,
    accepted,
    [
      ...a.comparative.map((c) => trap(c, 'Il manque le mot qui introduit le second élément.')),
      trap(`${a.base}er than`, a.kind === 'irregular' ? WHY_IRREGULAR : WHY_ENDING),
      ...(a.kind === 'irregular'
        ? [
            trap(`more ${a.base} than`, WHY_IRREGULAR),
            trap(`more ${right} than`, 'La forme compare déjà : n’ajoute pas more.'),
          ]
        : []),
      trap(`${right} that`, WHY_THAN),
      trap(`${right} as`, WHY_THAN),
    ],
    'Demande-toi si l’adjectif est long ou irrégulier, puis cherche le mot « que ».',
    [look, act, `Ajoute than et écris : **${at(accepted, 0)}**`],
  );
}

function comparativeDocument(rng: Rng): QuestionDraft {
  const { chosen, figure, rows } = ranked(rng, ['first', 'second']);
  const options = chosen.map(capital);
  const blanks = rows.flatMap((r): Blank[] => [
    { mode: 'list', options, correct: r.winner },
    write(...formsOf(r.adjective).comparative),
  ]);
  const parts = rows.flatMap((r, i) => [
    i === 0 ? '1. ' : ` than the other (${at(rows, i - 1).adjective}). ${i + 1}. `,
    ' is ',
  ]);
  return {
    prompt: `Lis la fiche. Choisis le bon élément, puis écris le comparatif de : ${rows.map((r) => r.adjective).join(', ')}.`,
    figure,
    answer: cloze([...parts, ` than the other (${at(rows, rows.length - 1).adjective}).`], blanks),
    hint: 'Pour chaque phrase, compare les deux valeurs avant de choisir. Puis transforme l’adjectif.',
    steps: [
      'Cherche dans la fiche la valeur liée à chaque adjectif.',
      'Compare les deux nombres et choisis l’élément qui convient.',
      'Ajoute -er à un adjectif court, ou place more devant un long.',
      `Vérifie chaque phrase. Retiens : **${solution(blanks)}**`,
    ],
  };
}

const comparative: Skill = {
  id: 'a4-comparatif',
  title: 'Le comparatif',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Le **comparatif** compare deux éléments : un **adjectif** court prend -er, un long prend more (more careful), avec than (que).',
      'La fin peut changer : short → shorter, fat → fatter, silly → sillier.',
      'Trois formes spéciales : good → better, bad → worse, far → farther ou further.',
    ],
    source: reference4e('les comparatifs', '« Comparative and superlative adjectives », « Comparative adjectives »'),
    sources: [PROG, 'bc-comparative-superlative', 'bc-comparative-adjectives'],
  },
  sens: [
    sens(
      'usage',
      'Le comparatif sert à comparer, mais aussi à montrer qu’une chose change.',
      'bc-comparative-superlative',
      'We use comparative adjectives to show change or make comparisons:',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return comparativeSpot(rng);
    if (level === 2) return comparativeChoose(rng);
    if (level === 3) return comparativeWrite(rng);
    if (level === 4) return comparativeHard(rng);
    return comparativeDocument(rng);
  },
};

// ——— 2. superlatif ———
function superlativeSpot(rng: Rng): QuestionDraft {
  const a = rng.pick(ofKind('er', 'r'));
  const t = triple(rng, a);
  return qcm(
    rng,
    `Choisis la phrase qui désigne le numéro un d’un groupe avec l’adjectif « ${a.base} ».`,
    t.top,
    [
      { label: t.compare, why: WHY_COMPARATIVE },
      { label: t.plain, why: 'Cette phrase décrit un élément, sans le classer dans un groupe.' },
    ],
    {
      hint: 'Cherche la phrase qui classe un élément devant tous les autres.',
      steps: [
        'Cherche la phrase qui parle de tout un groupe.',
        'Repère the, puis l’adjectif avec sa terminaison.',
        `Choisis : **${t.top}**`,
      ],
    },
  );
}

function superlativeChoose(rng: Rng): QuestionDraft {
  const a = rng.pick(REGULAR);
  const [before, after] = rng.pick(a.tops);
  const right = `the ${superlativeOf(a)}`;
  const [look, act] = method(a, 'est');
  const wrong = isShort(a)
    ? [
        { label: `the most ${a.base}`, why: WHY_MORE },
        { label: `the ${comparativeOf(a)}`, why: WHY_COMPARATIVE },
        { label: `the most ${superlativeOf(a)}`, why: 'La terminaison suffit : n’ajoute pas most.' },
      ]
    : [
        { label: `the ${a.base}est`, why: WHY_ENDING },
        { label: `the more ${a.base}`, why: WHY_COMPARATIVE },
        { label: `the most ${a.base}est`, why: 'most suffit : n’ajoute pas de terminaison.' },
      ];
  return qcm(rng, `Choisis le superlatif (adjectif : ${a.base}) : « ${before} … ${after} »`, right, wrong, {
    hint: 'Regarde si l’adjectif est court ou long, puis sa dernière lettre.',
    steps: [look, act, `Garde the devant et choisis : **${right}**`],
  });
}

function superlativeWrite(rng: Rng): QuestionDraft {
  const a = rng.pick(SHORT);
  const [before, after] = rng.pick(a.tops);
  const right = `the ${superlativeOf(a)}`;
  const [look, act] = method(a, 'est');
  return typed(
    `Écris le superlatif de « ${a.base} », avec the : « ${before} … ${after} »`,
    [right],
    [
      trap(superlativeOf(a), 'Il manque the devant le superlatif.'),
      trap(`the ${comparativeOf(a)}`, WHY_COMPARATIVE),
      trap(`the most ${a.base}`, WHY_MORE),
      trap(`the ${a.base}est`, WHY_SPELLING),
    ],
    'Regarde les dernières lettres de l’adjectif, sans oublier le petit mot devant.',
    [look, act, `Écris avec the : **${right}**`],
  );
}

function superlativeHard(rng: Rng): QuestionDraft {
  const a = rng.pick(HARD);
  const [before, after] = rng.pick(a.tops);
  const accepted = a.superlative.map((s) => `the ${s}`);
  const [look, act] = method(a, 'est');
  return typed(
    `Complète pour désigner le numéro un, avec l’adjectif « ${a.base} » : « ${before} … ${after} »`,
    accepted,
    [
      ...a.superlative.map((s) => trap(s, 'Il manque un petit mot devant le superlatif.')),
      ...a.comparative.map((c) => trap(`the ${c}`, WHY_COMPARATIVE)),
      trap(`the ${a.base}est`, a.kind === 'irregular' ? WHY_IRREGULAR : WHY_ENDING),
      ...(a.kind === 'irregular'
        ? [
            trap(`the most ${a.base}`, WHY_IRREGULAR),
            trap(`the most ${superlativeOf(a)}`, 'La forme est déjà un superlatif : n’ajoute pas most.'),
          ]
        : []),
    ],
    'Demande-toi si l’adjectif est long ou irrégulier. Pense aussi au petit mot devant.',
    [look, act, `Garde the devant et écris : **${at(accepted, 0)}**`],
  );
}

function superlativeDocument(rng: Rng): QuestionDraft {
  const { chosen, figure, rows } = ranked(rng, ['first', 'second', 'third']);
  const options = chosen.map(capital);
  const blanks = rows.flatMap((r): Blank[] => [
    { mode: 'list', options, correct: r.winner },
    write(...formsOf(r.adjective).superlative.map((s) => `the ${s}`)),
  ]);
  const parts = rows.flatMap((r, i) => [
    i === 0 ? '1. ' : ` of all (${at(rows, i - 1).adjective}). ${i + 1}. `,
    ' is ',
  ]);
  return {
    prompt: `Lis la fiche. Choisis le numéro un, puis écris avec the le superlatif de : ${rows.map((r) => r.adjective).join(', ')}.`,
    figure,
    answer: cloze([...parts, ` of all (${at(rows, rows.length - 1).adjective}).`], blanks),
    hint: 'Pour chaque phrase, compare les trois valeurs. Puis transforme l’adjectif.',
    steps: [
      'Cherche dans la fiche les trois valeurs liées à chaque adjectif.',
      'Compare les nombres et choisis le numéro un.',
      'Ajoute -est à un adjectif court, ou place most devant un long.',
      `Garde the devant chaque superlatif. Retiens : **${solution(blanks)}**`,
    ],
  };
}

const superlative: Skill = {
  id: 'a4-superlatif',
  title: 'Le superlatif',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Le **superlatif** désigne le numéro un d’un groupe, comme « le plus rapide », avec the.',
      'Un **adjectif** court prend -est, un long prend most : the shortest, the most careful.',
      'Formes spéciales : the best (good), the worst (bad), the farthest ou the furthest (far).',
    ],
    source: reference4e(
      'les superlatifs',
      '« Comparative and superlative adjectives », « Comparatives and superlatives »',
    ),
    sources: [PROG, 'bc-comparative-superlative', 'bck-comparatives-superlatives'],
  },
  sens: [
    sens(
      'usage',
      'Le superlatif sert à dire quelle chose est en tête de son groupe.',
      'bck-comparatives-superlatives',
      'We can use comparatives to compare things and superlatives to say which thing is top in a group.',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return superlativeSpot(rng);
    if (level === 2) return superlativeChoose(rng);
    if (level === 3) return superlativeWrite(rng);
    if (level === 4) return superlativeHard(rng);
    return superlativeDocument(rng);
  },
};

// ——— 3. as … as ———
interface Quality {
  readonly base: string;
  readonly comparative: string;
  readonly fr: string;
}
const quality = (base: string, comparative: string, fr: string): Quality => ({ base, comparative, fr });
const QUALITIES: readonly Quality[] = [
  quality('tall', 'taller', 'grand'),
  quality('old', 'older', 'âgé'),
  quality('fast', 'faster', 'rapide'),
  quality('strong', 'stronger', 'fort'),
  quality('funny', 'funnier', 'drôle'),
];
/** Le premier prénom est un garçon : l’adjectif français reste au masculin. */
const DUOS: readonly (readonly [string, string])[] = [
  ['Tom', 'Lisa'],
  ['Emir', 'Maya'],
  ['Leo', 'Nina'],
  ['Sam', 'Ana'],
  ['Hugo', 'Zoe'],
];
type Relation = 'same' | 'less' | 'more';
const FRENCH: Readonly<Record<Relation, string>> = { same: 'aussi', less: 'moins', more: 'plus' };
const than = (name: string) => (/^[AEIOU]/.test(name) ? `qu’${name}` : `que ${name}`);
const meaning = (q: Quality, [a, b]: readonly [string, string], r: Relation) =>
  `${a} est ${FRENCH[r]} ${q.fr} ${than(b)}.`;
const english = (q: Quality, [a, b]: readonly [string, string], r: Relation) => {
  if (r === 'more') return `${a} is ${q.comparative} than ${b}.`;
  return `${a} is ${r === 'less' ? 'not ' : ''}as ${q.base} as ${b}.`;
};
const RELATION_RULE: Readonly<Record<Relation, string>> = {
  same: 'Retiens : **as…as** dit que les deux sont pareils.',
  less: 'Retiens : **not as…as** dit « moins … que ».',
  more: 'Retiens : l’adjectif en -er suivi de than dit « plus … que ».',
};
const WHY_RELATION: Readonly<Record<Relation, string>> = {
  same: 'Ce sens correspond à as…as : les deux sont pareils.',
  less: 'Ce sens correspond à not as…as : le premier l’est moins.',
  more: 'Ce sens correspond au comparatif suivi de than : le premier l’est plus.',
};
const RELATIONS: readonly Relation[] = ['same', 'less', 'more'];

function equalSpot(rng: Rng): QuestionDraft {
  const q = rng.pick(QUALITIES);
  const duo = rng.pick(DUOS);
  const r: Relation = rng.int(0, 2) > 0 ? 'same' : 'more';
  const right = meaning(q, duo, r);
  return qcm(
    rng,
    `Choisis le sens de : « ${english(q, duo, r)} »`,
    right,
    RELATIONS.filter((x) => x !== r).map((x) => ({ label: meaning(q, duo, x), why: WHY_RELATION[x] })),
    {
      hint: 'Observe les petits mots autour de l’adjectif.',
      steps: ['Repère les mots placés autour de l’adjectif.', RELATION_RULE[r], `Choisis : **${right}**`],
    },
  );
}

function equalMatch(rng: Rng): QuestionDraft {
  const q = rng.pick(QUALITIES);
  const duo = rng.pick(DUOS);
  const left = rng.shuffle(RELATIONS);
  let right = rng.shuffle(RELATIONS);
  while (left.every((r, i) => right[i] === r)) right = rng.shuffle(RELATIONS);
  return {
    prompt: `Associe chaque phrase sur ${duo[0]} et ${duo[1]} (« ${q.base} ») à son sens.`,
    answer: {
      kind: 'match',
      left: left.map((r) => english(q, duo, r)),
      right: right.map((r) => meaning(q, duo, r)),
      pairs: left.map((r) => right.indexOf(r)),
    },
    traps: [],
    hint: 'Cherche d’abord la phrase avec not. Puis compare les deux autres.',
    steps: [
      'Cherche not : **not as…as** dit « moins … que ».',
      'Repère **as…as** sans not : les deux sont pareils.',
      `Associe le reste. Retiens : **${meaning(q, duo, 'more')}**`,
    ],
  };
}

interface Frame {
  readonly a: string;
  readonly b: string;
  readonly adj: string;
}
const frame = (a: string, b: string, adj: string): Frame => ({ a, b, adj });
const SAME: readonly Frame[] = [
  frame('Tom', 'Lisa', 'tall'),
  frame('Maya', 'her cousin', 'old'),
  frame('This bike', 'that one', 'fast'),
  frame('My bag', 'your bag', 'heavy'),
  frame('The second film', 'the first one', 'funny'),
  frame('Our garden', 'their garden', 'big'),
  frame('This phone', 'my phone', 'expensive'),
  frame('Today', 'yesterday', 'cold'),
];
const comparativeForm = (adj: string) => at(formsOf(adj).comparative, 0);
const sameForms = (adj: string) => [`as ${adj} as`, `just as ${adj} as`, `exactly as ${adj} as`];
const WHY_THAN_AS = 'Dans cette tournure, l’adjectif est entouré deux fois par le même petit mot.';
const WHY_SO = 'Pour dire que les deux sont pareils, écris as devant l’adjectif, pas so.';
const WHY_ER = 'Entre les deux petits mots, garde l’adjectif sans le transformer.';
const WHY_NOT_SAME = 'Ce comparatif dit que l’un dépasse l’autre : ici, il faut as…as.';

function equalWrite(rng: Rng): QuestionDraft {
  const f = rng.pick(SAME);
  const right = `as ${f.adj} as`;
  return typed(
    `Écris « aussi … que » avec l’adjectif « ${f.adj} » : « ${f.a} is … ${f.b}. »`,
    sameForms(f.adj),
    [
      trap(`as ${f.adj} than`, WHY_THAN_AS),
      trap(`so ${f.adj} as`, WHY_SO),
      trap(`as ${comparativeForm(f.adj)} as`, WHY_ER),
      trap(`${comparativeForm(f.adj)} than`, WHY_NOT_SAME),
    ],
    'Il faut un même petit mot avant et après l’adjectif.',
    [
      'Place un petit mot avant l’adjectif et le même après.',
      `Garde **${f.adj}** sans le transformer.`,
      `Écris : **${right}**`,
    ],
  );
}

interface Gap {
  readonly start: string;
  readonly subject: string;
  readonly other: string;
  readonly adj: string;
  readonly equal: boolean;
}
const less = (start: string, subject: string, other: string, adj: string): Gap => ({
  start,
  subject,
  other,
  adj,
  equal: false,
});
const equal = (start: string, subject: string, other: string, adj: string): Gap => ({
  start,
  subject,
  other,
  adj,
  equal: true,
});
const REWRITES: readonly Gap[] = [
  less('Lisa is taller than Tom.', 'Tom', 'Lisa', 'tall'),
  less('A train is faster than a bus.', 'A bus', 'a train', 'fast'),
  less('London is bigger than York.', 'York', 'London', 'big'),
  less('This cake is better than that one.', 'That cake', 'this one', 'good'),
  less('The red coat is more expensive than the blue one.', 'The blue coat', 'the red one', 'expensive'),
  less('Maths is easier than science for Ana.', 'For Ana, science', 'maths', 'easy'),
  less('My bag is heavier than your bag.', 'Your bag', 'my bag', 'heavy'),
  equal('Emir and Maya are both thirteen.', 'Emir', 'Maya', 'old'),
  equal('Both dogs weigh twenty kilos.', 'The first dog', 'the second one', 'heavy'),
  equal('Leo and Nina run at exactly the same speed.', 'Leo', 'Nina', 'fast'),
];

function equalRewrite(rng: Rng): QuestionDraft {
  const g = rng.pick(REWRITES);
  const accepted = g.equal ? sameForms(g.adj) : [`not as ${g.adj} as`, `not so ${g.adj} as`];
  const right = at(accepted, 0);
  const comp = g.adj === 'good' ? 'better' : comparativeForm(g.adj);
  return typed(
    `Complète avec as…as et « ${g.adj} », sans changer le sens : « ${g.start} » → « ${g.subject} is … ${g.other}. »`,
    accepted,
    g.equal
      ? [
          trap(`not as ${g.adj} as`, 'Les deux sont pareils : la négation change le sens.'),
          trap(`as ${g.adj} than`, WHY_THAN_AS),
          trap(`${comp} than`, WHY_NOT_SAME),
        ]
      : [
          trap(`as ${g.adj} as`, 'Le sens change : les deux ne sont pas pareils. Ajoute la négation.'),
          trap(`not as ${comp} as`, WHY_ER),
          trap(`not as ${g.adj} than`, WHY_THAN_AS),
          trap(`${comp} than`, 'Le sens est inversé : relis qui est le sujet de la nouvelle phrase.'),
        ],
    'Demande-toi si les deux sont pareils, ou si le nouveau sujet l’est moins.',
    [
      'Compare : les deux sont-ils pareils, ou différents ?',
      g.equal ? RELATION_RULE.same : RELATION_RULE.less,
      `Garde l’adjectif simple et écris : **${right}**`,
    ],
  );
}

interface Pair {
  readonly title: string;
  readonly names: readonly [string, string];
  /** Libellé, unité, adjectif, trois valeurs croissantes. */
  readonly measures: readonly (readonly [string, string, string, readonly number[]])[];
}
const PAIRS: readonly Pair[] = [
  {
    title: 'Two school bags',
    names: ['the black bag', 'the grey bag'],
    measures: [
      ['Weight', 'kg', 'heavy', [2, 3, 4]],
      ['Age', 'years', 'old', [2, 3, 5]],
      ['Price', 'pounds', 'expensive', [18, 25, 32]],
    ],
  },
  {
    title: 'Two dogs',
    names: ['Rex', 'Bella'],
    measures: [
      ['Weight', 'kg', 'heavy', [12, 18, 24]],
      ['Age', 'years', 'old', [3, 6, 8]],
      ['Height', 'cm', 'tall', [40, 50, 60]],
    ],
  },
  {
    title: 'Two bus trips',
    names: ['the castle trip', 'the zoo trip'],
    measures: [
      ['Length', 'km', 'long', [20, 35, 50]],
      ['Price', 'pounds', 'expensive', [8, 12, 15]],
      ['Votes', 'votes', 'popular', [11, 24, 37]],
    ],
  },
];

function equalDocument(rng: Rng): QuestionDraft {
  const p = rng.pick(PAIRS);
  const [x, y] = p.names;
  const relations = rng.shuffle(RELATIONS);
  const rows = p.measures.map(([label, unit, adj, values], i) => {
    const r = at(relations, i);
    const [low, high] = some(rng, values, 2).sort((m, n) => m - n) as [number, number];
    const pair = r === 'same' ? [low, low] : r === 'less' ? [low, high] : [high, low];
    const comp = comparativeForm(adj);
    const accepted =
      r === 'same'
        ? sameForms(adj)
        : r === 'less'
          ? [`not as ${adj} as`, `not so ${adj} as`, `less ${adj} than`]
          : [`${comp} than`];
    return { label, unit, adj, first: at(pair, 0), second: at(pair, 1), accepted };
  });
  const line = (name: string, which: 'first' | 'second') =>
    `${capital(name)} — ${rows.map((r) => `${r.label}: ${r[which]} ${r.unit}`).join('; ')}.`;
  const blanks = rows.map((r) => write(...r.accepted));
  const parts = [...rows.map((r, i) => `${i === 0 ? '' : ` ${y}. `}${i + 1}. (${r.adj}) ${capital(x)} is `), ` ${y}.`];
  return {
    prompt: 'Lis la fiche. Complète avec as…as, not as…as ou le comparatif suivi de than.',
    figure: {
      kind: 'document',
      title: p.title,
      lines: [line(x, 'first'), line(y, 'second')],
      credit: WRITTEN,
    },
    answer: cloze(parts, blanks),
    hint: 'Pour chaque ligne, compare d’abord les deux nombres : égal, plus petit ou plus grand ?',
    steps: [
      'Compare les deux nombres de chaque mesure.',
      'Choisis **as…as** si c’est égal, **not as…as** si c’est moins.',
      `Prends le comparatif si c’est plus. Retiens : **${solution(blanks)}**`,
    ],
  };
}

const equality: Skill = {
  id: 'a4-as-as',
  title: 'as…as : comparer à égalité',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'as…as entoure un **adjectif** pour dire que deux éléments sont pareils : as short as.',
      'Avec not devant, on dit « pas aussi » : not as short as, pas aussi petit que.',
      'Entre les deux as, l’adjectif ne change pas.',
    ],
    source: reference4e('comparer avec as…as', '« Modifying comparatives »'),
    sources: [PROG, 'bc-modifying-comparatives'],
  },
  sens: [
    sens(
      'usage',
      'Avec « as…as », tu dis en anglais que deux choses sont pareilles sur un point.',
      'bc-modifying-comparatives',
      'We can use as … as with an adjective to say that two things are the same',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return equalSpot(rng);
    if (level === 2) return equalMatch(rng);
    if (level === 3) return equalWrite(rng);
    if (level === 4) return equalRewrite(rng);
    return equalDocument(rng);
  },
};

// ——— 4. adverbes de degré ———
type Degree = 'extremely' | 'quite' | 'almost' | 'so';
const DEGREE_FR: Readonly<Record<Degree, string>> = {
  extremely: 'extrêmement',
  quite: 'plutôt',
  almost: 'presque',
  so: 'tellement',
};
const DEGREE_WHY: Readonly<Record<Degree, string>> = {
  extremely: 'extremely veut dire « extrêmement » : la qualité est très forte.',
  quite: 'quite veut dire « plutôt » : la qualité est moins forte.',
  almost: 'almost veut dire « presque » : on n’y est pas tout à fait.',
  so: 'so veut dire « tellement » : il renforce la qualité.',
};
interface Mood {
  readonly degree: Degree;
  readonly before: string;
  readonly after: string;
  readonly fr: (word: string) => string;
}
const mood = (degree: Degree, before: string, after: string, fr: (word: string) => string): Mood => ({
  degree,
  before,
  after,
  fr,
});
const MOODS: readonly Mood[] = [
  mood('extremely', 'This game is', 'popular.', (w) => `Ce jeu est ${w} populaire.`),
  mood('extremely', 'The sea is', 'dangerous today.', (w) => `La mer est ${w} dangereuse aujourd’hui.`),
  mood('extremely', 'Our new coach is', 'patient.', (w) => `Notre nouvel entraîneur est ${w} patient.`),
  mood('quite', 'These shoes are', 'fashionable.', (w) => `Ces chaussures sont ${w} à la mode.`),
  mood('quite', 'The test was', 'long.', (w) => `Le contrôle était ${w} long.`),
  mood('quite', 'My town is', 'quiet.', (w) => `Ma ville est ${w} calme.`),
  mood('almost', 'Dinner is', 'ready.', (w) => `Le dîner est ${w} prêt.`),
  mood('almost', 'The bottle is', 'empty.', (w) => `La bouteille est ${w} vide.`),
  mood('almost', 'My model is', 'complete.', (w) => `Ma maquette est ${w} complète.`),
  mood('so', 'This room is', 'cold!', (w) => `Cette salle est ${w} froide !`),
  mood('so', 'Your dog is', 'cute!', (w) => `Ton chien est ${w} mignon !`),
  mood('so', 'The music is', 'loud!', (w) => `La musique est ${w} forte !`),
];
const moodEn = (m: Mood, d: Degree) => `${m.before} ${d} ${m.after}`;
const DEGREE_RULE = 'Retiens : extremely, extrêmement ; quite, plutôt ; almost, presque ; so, tellement.';

function degreeSpot(rng: Rng): QuestionDraft {
  const shown: readonly Degree[] = ['extremely', 'quite', 'almost'];
  const m = rng.pick(MOODS.filter((x) => shown.includes(x.degree)));
  const right = DEGREE_FR[m.degree];
  return qcm(
    rng,
    `Choisis le sens de « ${m.degree} » dans : « ${moodEn(m, m.degree)} »`,
    right,
    shown.filter((d) => d !== m.degree).map((d) => ({ label: DEGREE_FR[d], why: DEGREE_WHY[d] })),
    {
      hint: 'Imagine la scène : la qualité est-elle très forte, moyenne, ou pas tout à fait atteinte ?',
      steps: [
        `Repère **${m.degree}** devant la qualité.`,
        `Retiens : ${DEGREE_WHY[m.degree]}`,
        `Choisis : **${right}**`,
      ],
    },
  );
}

function degreeChoose(rng: Rng): QuestionDraft {
  const m = rng.pick(MOODS);
  const sentence = m.fr(DEGREE_FR[m.degree]);
  return qcm(
    rng,
    `Choisis le mot qui manque pour traduire « ${sentence} » : « ${m.before} … ${m.after} »`,
    m.degree,
    (['extremely', 'quite', 'almost', 'so'] as const)
      .filter((d) => d !== m.degree)
      .map((d) => ({ label: d, why: DEGREE_WHY[d] })),
    {
      hint: 'Dans la phrase française, trouve le mot qui dose la qualité.',
      steps: ['Cherche en français le mot qui dose la qualité.', DEGREE_RULE, `Choisis : **${m.degree}**`],
    },
  );
}

interface Ordering {
  readonly fr: string;
  readonly chunks: readonly string[];
  readonly rule: string;
}
const ordering = (fr: string, rule: string, ...chunks: string[]): Ordering => ({ fr, rule, chunks });
const AFTER_ENOUGH = 'Place **enough** juste après l’adjectif.';
const SO_MUCH = 'Place **so much** devant le comparatif.';
const BEFORE = 'Place l’adverbe de degré juste devant l’adjectif.';
const ORDERINGS: readonly Ordering[] = [
  ordering(
    'Maya n’est pas assez grande pour ce manège.',
    AFTER_ENOUGH,
    'Maya is',
    'not',
    'tall',
    'enough',
    'for this ride',
  ),
  ordering(
    'La soupe n’est pas assez chaude pour être servie.',
    AFTER_ENOUGH,
    'The soup is',
    'not',
    'hot',
    'enough',
    'to serve',
  ),
  ordering('Emir est assez âgé pour rejoindre le club.', AFTER_ENOUGH, 'Emir is', 'old', 'enough', 'to join the club'),
  ordering(
    'Tes notes sont assez bonnes pour ce groupe.',
    AFTER_ENOUGH,
    'Your marks are',
    'good',
    'enough',
    'for this group',
  ),
  ordering(
    'Ton dessin est tellement meilleur que le mien.',
    SO_MUCH,
    'Your drawing is',
    'so',
    'much',
    'better',
    'than mine',
  ),
  ordering(
    'Ce train est tellement plus rapide que le car.',
    SO_MUCH,
    'This train is',
    'so',
    'much',
    'faster',
    'than the coach',
  ),
  ordering(
    'Ce jeu est extrêmement populaire chez mes amis.',
    BEFORE,
    'This game is',
    'extremely',
    'popular',
    'with my friends',
  ),
  ordering(
    'Ces chaussures sont plutôt à la mode cette année.',
    BEFORE,
    'These shoes are',
    'quite',
    'fashionable',
    'this year',
  ),
  ordering(
    'Mon sac est presque aussi lourd que le tien.',
    'Place **almost** devant as…as.',
    'My bag is',
    'almost',
    'as heavy',
    'as',
    'yours',
  ),
];

function degreeOrder(rng: Rng): QuestionDraft {
  const o = rng.pick(ORDERINGS);
  const sorted = o.chunks.map((_, i) => i);
  let shown = rng.shuffle(sorted);
  while (shown.every((x, i) => x === i)) shown = rng.shuffle(sorted);
  const full = `${o.chunks.join(' ')}.`;
  return {
    prompt: `Range les morceaux pour dire : « ${o.fr} »`,
    answer: {
      kind: 'order',
      items: shown.map((i) => at(o.chunks, i)),
      correct: sorted.map((i) => shown.indexOf(i)),
    },
    traps: [],
    hint: 'Trouve d’abord le début avec le verbe, puis demande-toi où se place l’adverbe.',
    steps: ['Commence par le morceau avec le sujet et le verbe.', o.rule, `Range ainsi : **${full}**`],
  };
}

interface Group {
  readonly fr: string;
  readonly adj: string;
  readonly before: string;
  readonly after: string;
  readonly accepted: readonly string[];
  readonly traps: readonly TextTrap[];
  readonly rule: string;
}
const WHY_ENOUGH = 'enough se place après l’adjectif.';
const WHY_SO_MUCH = 'Devant un comparatif, « tellement » se dit so much.';
const WHY_SO_ONLY = 'Devant un adjectif simple, so suffit : so much accompagne un comparatif.';
const enough = (fr: string, adj: string, before: string, after: string, no = ''): Group => ({
  fr,
  adj,
  before,
  after,
  accepted: [`${no}${adj} enough`],
  traps: [
    trap(`${no}enough ${adj}`, WHY_ENOUGH),
    trap(`${no}quite ${adj}`, 'quite veut dire « plutôt » : ici, on dit « suffisamment ».'),
    trap(`${no}so ${adj}`, DEGREE_WHY.so),
  ],
  rule: AFTER_ENOUGH,
});
const soMuch = (fr: string, adj: string, comp: string, before: string, after: string): Group => ({
  fr,
  adj,
  before,
  after,
  accepted: [`so much ${comp}`],
  traps: [
    trap(`so ${comp}`, WHY_SO_MUCH),
    trap(`so much ${adj}`, 'Après so much, mets l’adjectif au comparatif.'),
    trap(`much so ${comp}`, 'L’ordre est so, puis much.'),
  ],
  rule: 'Écris **so much** (tellement), puis le comparatif.',
});
const adverb = (
  fr: string,
  adj: string,
  [before, after]: readonly [string, string],
  words: readonly string[],
  rule: string,
): Group => ({
  fr,
  adj,
  before,
  after,
  accepted: words.map((w) => `${w} ${adj}`),
  traps: [
    trap(`${adj} ${at(words, 0)}`, 'L’adverbe de degré se place devant l’adjectif.'),
    trap(`so much ${adj}`, WHY_SO_ONLY),
    trap(`${adj} enough`, 'enough veut dire « suffisamment » : ce n’est pas le sens demandé.'),
  ],
  rule,
});
const QUITE = ['quite', 'fairly', 'rather', 'pretty'];
const NEARLY = ['almost', 'nearly'];
const GROUPS: readonly Group[] = [
  enough('assez bon (suffisamment)', 'good', 'Your mark is', 'to pass.'),
  enough('assez âgé (suffisamment)', 'old', 'My brother is', 'to drive.'),
  enough('pas assez grand (suffisamment)', 'tall', 'I am', 'to reach the shelf.', 'not '),
  enough('assez rapide (suffisamment)', 'fast', 'Lisa is', 'to join the team.'),
  soMuch('tellement meilleur', 'good', 'better', 'This film is', 'than the first one!'),
  soMuch('tellement plus rapide', 'fast', 'faster', 'The new bus is', 'than the old one!'),
  soMuch('tellement plus facile', 'easy', 'easier', 'This level is', 'than the last one!'),
  adverb(
    'extrêmement populaire',
    'popular',
    ['This singer is', 'in my class.'],
    ['extremely'],
    'Écris **extremely** (extrêmement) devant l’adjectif.',
  ),
  adverb(
    'extrêmement dangereux',
    'dangerous',
    ['This corner is', 'for bikes.'],
    ['extremely'],
    'Écris **extremely** (extrêmement) devant l’adjectif.',
  ),
  adverb(
    'plutôt à la mode',
    'fashionable',
    ['Your jacket is', 'this year.'],
    QUITE,
    'Écris **quite** (plutôt) devant l’adjectif.',
  ),
  adverb('tellement chaud', 'hot', ['The sand is', 'today!'], ['so'], 'Écris **so** (tellement) devant l’adjectif.'),
  adverb('presque prêt', 'ready', ['The show is', 'now.'], NEARLY, 'Écris **almost** (presque) devant l’adjectif.'),
  {
    fr: 'presque aussi âgé que',
    adj: 'old',
    before: 'My cousin is',
    after: 'me.',
    accepted: NEARLY.map((w) => `${w} as old as`),
    traps: [
      trap('as almost old as', 'almost se place devant le premier as.'),
      trap('almost as old than', WHY_THAN_AS),
      trap('almost older than', 'Ce groupe dit « presque plus âgé » : utilise as…as.'),
    ],
    rule: 'Écris **almost** (presque), puis as, l’adjectif et as.',
  },
  {
    fr: 'un peu plus âgé que',
    adj: 'old',
    before: 'My sister is',
    after: 'me.',
    accepted: ['a bit', 'a little', 'slightly', 'a little bit', 'just a bit'].map((w) => `${w} older than`),
    traps: [
      trap('a bit old than', 'Mets l’adjectif au comparatif.'),
      trap('so much older than', 'so much veut dire « tellement » : la différence serait grande.'),
      trap('older a bit than', 'a bit se place devant le comparatif.'),
    ],
    rule: 'Écris **a bit** (un peu), puis le comparatif et than.',
  },
];

function degreeWrite(rng: Rng): QuestionDraft {
  const g = rng.pick(GROUPS);
  const right = at(g.accepted, 0);
  return typed(
    `Écris en anglais « ${g.fr} » avec « ${g.adj} » : « ${g.before} … ${g.after} »`,
    g.accepted,
    g.traps,
    'Choisis d’abord le mot qui dose, puis vérifie sa place.',
    ['Repère en français le mot qui dose la qualité.', g.rule, `Écris : **${right}**`],
  );
}

interface Clue {
  readonly line: string;
  readonly before: string;
  readonly adj: string;
  readonly accepted: readonly string[];
}
const clue = (line: string, before: string, adj: string, accepted: readonly string[]): Clue => ({
  line,
  before,
  adj,
  accepted,
});
/** Une famille d’indices par adverbe : chaque mot de la liste sert exactement une fois. */
const CLUES: Readonly<Record<'enough' | 'almost' | 'extremely' | 'quite' | 'muchMore', readonly Clue[]>> = {
  enough: [
    clue('You must be 140 cm to ride. Mia is 152 cm.', 'Mia is', 'tall', ['tall enough']),
    clue('You must be 12 to join. Hugo is 13.', 'Hugo is', 'old', ['old enough']),
    clue('The team needs 50 points. Zoe has 64.', 'Her score is', 'good', ['good enough']),
  ],
  almost: [
    clue(
      'The tank holds 100 litres. There are 99 litres in it.',
      'The tank is',
      'full',
      NEARLY.map((w) => `${w} full`),
    ),
    clue(
      'Only one page of the book is left.',
      'My reading is',
      'complete',
      NEARLY.map((w) => `${w} complete`),
    ),
    clue(
      'The cake needs 30 minutes. It has baked for 29.',
      'The cake is',
      'ready',
      NEARLY.map((w) => `${w} ready`),
    ),
  ],
  extremely: [
    clue('All 500 pupils love this game. Nobody talks about anything else.', 'This game is', 'popular', [
      'extremely popular',
    ]),
    clue('The wind breaks trees and nobody may go out.', 'The storm is', 'dangerous', ['extremely dangerous']),
    clue('The bag weighs more than two adults can lift.', 'The bag is', 'heavy', ['extremely heavy']),
  ],
  quite: [
    clue(
      'Some pupils like this sport, but many do not care.',
      'This sport is',
      'popular',
      QUITE.map((w) => `${w} popular`),
    ),
    clue(
      'The walk takes some effort, but it is not really hard.',
      'The walk is',
      'tiring',
      QUITE.map((w) => `${w} tiring`),
    ),
    clue(
      'We laughed several times during the film, but not all the time.',
      'The film is',
      'funny',
      QUITE.map((w) => `${w} funny`),
    ),
  ],
  muchMore: [
    clue('Monday: 20 points. Friday: 95 points. What a change!', 'Friday’s score is', 'good', ['so much better']),
    clue('The old train took 5 hours. The new one takes 1 hour. Wow!', 'The new train is', 'fast', ['so much faster']),
    clue('The first level took me a week, this one two minutes!', 'This level is', 'easy', ['so much easier']),
  ],
};

function degreeDocument(rng: Rng): QuestionDraft {
  const kinds = rng.shuffle(['enough', 'almost', 'extremely', 'quite', 'muchMore'] as const);
  const chosen = kinds.map((k) => rng.pick(CLUES[k]));
  const blanks = chosen.map((c) => write(...c.accepted));
  const parts = [
    ...chosen.map((c, i) => `${i === 0 ? '' : ` (${at(chosen, i - 1).adj}). `}${i + 1}. ${c.before} `),
    ` (${at(chosen, chosen.length - 1).adj}).`,
  ];
  return {
    prompt:
      'Lis les notes. Complète chaque phrase avec l’adjectif entre parenthèses. Utilise une fois : enough, almost, extremely, quite, so much.',
    figure: {
      kind: 'document',
      title: 'Class notes',
      lines: chosen.map((c, i) => `${i + 1}. ${c.line}`),
      credit: WRITTEN,
    },
    answer: cloze(parts, blanks),
    hint: 'Commence par les notes avec des nombres. Pense aussi à la place de chaque mot et au comparatif.',
    steps: [
      'Cherche une limite atteinte, puis une limite presque atteinte.',
      'Place enough après l’adjectif, et so much devant un comparatif.',
      `Sépare le très fort du moyen. Retiens : **${solution(blanks)}**`,
    ],
  };
}

const degrees: Skill = {
  id: 'a4-degres',
  title: 'Les adverbes de degré',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Les **adverbes de degré** dosent une qualité : extremely (extrêmement), quite (plutôt), almost (presque), so (tellement).',
      'enough (assez, suffisamment) se place après l’adjectif : big enough.',
      'Devant un comparatif : so much bigger (tellement plus gros), a bit bigger (un peu plus gros).',
    ],
    source: reference4e('les adverbes de degré', '« Intensifiers », « Mitigators », « Using enough », « so and such »'),
    sources: [PROG, 'bc-intensifiers', 'bc-mitigators', 'bc-using-enough', 'bc-so-such', 'bc-modifying-comparatives'],
  },
  sens: [
    sens(
      'usage',
      'Des mots comme « really » ou « extremely » rendent un adjectif plus fort.',
      'bc-intensifiers',
      'We use words like very, really and extremely to make adjectives stronger',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return degreeSpot(rng);
    if (level === 2) return degreeChoose(rng);
    if (level === 3) return degreeOrder(rng);
    if (level === 4) return degreeWrite(rng);
    return degreeDocument(rng);
  },
};

// ——— 5. structures partitives ———
type Part = 'all' | 'most' | 'many' | 'some' | 'none';
type Who = 'us' | 'them' | 'you';
const PART_FR: Readonly<Record<Part, string>> = {
  all: 'la totalité',
  most: 'la plupart',
  many: 'beaucoup',
  some: 'certains',
  none: 'aucun',
};
const WHO_FR: Readonly<Record<Who, string>> = { us: 'nous', them: 'eux', you: 'vous' };
const SUBJECT: Readonly<Record<Who, string>> = { us: 'we', them: 'they', you: 'you' };
const POSSESSIVE: Readonly<Record<Who, string>> = { us: 'our', them: 'their', you: 'your' };
const PARTS: readonly Part[] = ['all', 'most', 'many', 'some', 'none'];
/** « la totalité d’entre nous », « certains d’entre eux »… */
const group = (p: Part, w: Who) => `${PART_FR[p]} d’entre ${WHO_FR[w]}`;
const partitive = (p: Part, w: Who) => `${p} of ${w}`;
const partitiveForms = (p: Part, w: Who) =>
  p === 'many' ? [partitive(p, w), `a lot of ${w}`, `lots of ${w}`] : [partitive(p, w)];
const WHY_PART = 'Ce mot n’indique pas la bonne quantité.';
const WHY_WHO = 'Ce pronom ne désigne pas les bonnes personnes.';
const WHY_SUBJECT = 'Après of, emploie le pronom complément : us, them ou you.';
const WHY_OF = 'Devant ce pronom, il faut of après le mot de quantité.';
const WHY_POSSESSIVE = 'our, their et your annoncent un nom : ici, il faut un pronom complément.';
const ACTIVITIES: readonly string[] = [
  'play chess.',
  'walk to school.',
  'like this song.',
  'live near the park.',
  'swim on Friday.',
  'read comics.',
];

function partSpot(rng: Rng): QuestionDraft {
  const p = rng.pick(['all', 'most', 'some', 'none'] as const);
  const w = rng.pick(['us', 'them'] as const);
  const other = w === 'us' ? 'them' : 'us';
  const activity = rng.pick(ACTIVITIES);
  const p2 = rng.pick((['all', 'most', 'some', 'none'] as const).filter((x) => x !== p));
  const right = capital(group(p, w));
  return qcm(
    rng,
    `Choisis qui est désigné au début de : « ${capital(partitive(p, w))} ${activity} »`,
    right,
    [
      { label: capital(group(p2, w)), why: WHY_PART },
      { label: capital(group(p, other)), why: WHY_WHO },
    ],
    {
      hint: 'Lis le premier mot pour la quantité, puis le dernier du groupe pour les personnes.',
      steps: [
        'Lis le premier mot : il donne la quantité.',
        'Lis le mot après of : il désigne les personnes.',
        `Choisis : **${right}**`,
      ],
    },
  );
}

function partChoose(rng: Rng): QuestionDraft {
  const p = rng.pick(['most', 'some', 'none', 'many'] as const);
  const w = rng.pick(['us', 'them'] as const);
  const right = partitive(p, w);
  return qcm(
    rng,
    `Choisis la traduction de « ${group(p, w)} ».`,
    right,
    [
      { label: `${p} of ${SUBJECT[w]}`, why: WHY_SUBJECT },
      { label: `${p} ${w}`, why: WHY_OF },
      { label: `${p} of ${POSSESSIVE[w]}`, why: WHY_POSSESSIVE },
    ],
    {
      hint: 'Cherche le petit mot de liaison, puis la bonne forme du pronom.',
      steps: [
        'Place d’abord le mot de quantité, puis of.',
        'Mets après of le pronom complément, comme dans « for me ».',
        `Choisis : **${right}**`,
      ],
    },
  );
}

function partWrite(rng: Rng): QuestionDraft {
  const p = rng.pick(PARTS);
  const w = rng.pick(['us', 'them', 'you'] as const);
  const activity = rng.pick(ACTIVITIES);
  const right = capital(partitive(p, w));
  return typed(
    `Écris en anglais, avec of, « ${group(p, w)} » : « … ${activity} »`,
    partitiveForms(p, w),
    [
      ...(w === 'you' ? [] : [trap(`${p} of ${SUBJECT[w]}`, WHY_SUBJECT)]),
      trap(`${p} ${w}`, WHY_OF),
      trap(`${p} of ${POSSESSIVE[w]}`, WHY_POSSESSIVE),
      ...PARTS.filter((x) => x !== p).map((x) => trap(partitive(x, w), WHY_PART)),
    ],
    'Écris la quantité, le petit mot de liaison, puis le pronom complément.',
    ['Trouve le mot anglais qui donne la quantité.', 'Ajoute of, puis le pronom complément.', `Écris : **${right}**`],
  );
}

interface Members {
  readonly fr: string;
  readonly rest: string;
  readonly part: Exclude<Part, 'none'>;
  /** Déterminant du groupe précis ; absent pour un groupe en général. */
  readonly det?: 'my' | 'our' | 'these' | 'those';
  readonly noun: string;
}
const general = (part: Members['part'], fr: string, noun: string, rest: string): Members => ({
  part,
  fr,
  noun,
  rest,
});
const specific = (
  part: Members['part'],
  det: NonNullable<Members['det']>,
  fr: string,
  noun: string,
  rest: string,
): Members => ({ part, det, fr, noun, rest });
const MEMBERS: readonly Members[] = [
  general('most', 'la plupart des enfants (en général)', 'children', 'like games.'),
  general('some', 'certains élèves (en général)', 'pupils', 'prefer maths.'),
  general('many', 'beaucoup de gens (en général)', 'people', 'enjoy music.'),
  general('all', 'tous les sportifs (en général)', 'athletes', 'need rest.'),
  general('most', 'la plupart des chats (en général)', 'cats', 'sleep a lot.'),
  specific('most', 'my', 'la plupart de mes amis', 'friends', 'live in town.'),
  specific('some', 'these', 'certains de ces livres (ici)', 'books', 'are very old.'),
  specific('many', 'our', 'beaucoup de nos voisins', 'neighbours', 'have a garden.'),
  specific('all', 'my', 'tous mes cousins', 'cousins', 'speak English.'),
  specific('some', 'those', 'certaines de ces photos (là-bas)', 'photos', 'are mine.'),
  specific('most', 'our', 'la plupart de nos professeurs', 'teachers', 'come by bus.'),
];
const quantifiers = (p: Members['part']) => (p === 'many' ? ['many', 'a lot of', 'lots of'] : [p]);

function membersForms(m: Members): string[] {
  if (!m.det) return quantifiers(m.part);
  const det = m.det;
  if (m.part === 'many') return [`many of ${det}`, `a lot of ${det}`, `lots of ${det}`];
  return m.part === 'all' ? [`all ${det}`, `all of ${det}`] : [`${m.part} of ${det}`];
}
const WHY_GENERAL = 'On parle d’un groupe en général : le nom suit directement le mot de quantité.';
const WHY_SPECIFIC = 'On parle d’un groupe précis : relie le mot de quantité au groupe avec of.';
const WHY_DET = 'Le français précise de quel groupe il s’agit : garde ce mot en anglais.';

/** Deuxième bulle : quoi faire du mot qui précise le groupe. */
function partMembersStep(m: Members): string {
  if (!m.det) return 'Mets le nom directement après le mot de quantité.';
  if (m.part === 'all') return `Écris la quantité, puis **${m.det}** : of est facultatif avec all.`;
  return `Écris la quantité, puis of, puis **${m.det}**.`;
}

function partMembers(rng: Rng): QuestionDraft {
  const m = rng.pick(MEMBERS);
  const accepted = membersForms(m);
  const right = capital(at(accepted, 0));
  const traps = m.det
    ? [
        ...(m.part === 'all' ? [] : [trap(`${m.part} ${m.det}`, WHY_SPECIFIC), trap(m.part, WHY_DET)]),
        trap(`${m.part} of`, WHY_DET),
        trap(m.det, 'Il manque le mot de quantité.'),
      ]
    : [
        trap(`${m.part} of`, WHY_GENERAL),
        trap(`${m.part} of the`, WHY_GENERAL),
        trap(`the ${m.part}`, 'N’ajoute pas the devant le mot de quantité.'),
      ];
  return typed(
    `Écris le début en anglais pour dire « ${m.fr} » : « … ${m.noun} ${m.rest} »`,
    accepted,
    traps,
    'Demande-toi : parle-t-on d’un groupe en général, ou d’un groupe précis ?',
    ['Cherche si le français désigne un groupe précis.', partMembersStep(m), `Écris : **${right}**`],
  );
}

interface Club {
  readonly title: string;
  readonly who: 'us' | 'them';
  readonly note: string;
}
const CLUBS: readonly Club[] = [
  { title: 'Our sports club', who: 'us', note: 'I am a member: this is our club.' },
  { title: 'Our drama group', who: 'us', note: 'I am a member: this is our group.' },
  { title: 'The Blue Team', who: 'them', note: 'I am not in this team: these pupils are other people.' },
  { title: 'The Year 9 choir', who: 'them', note: 'I am not in this choir: these pupils are other people.' },
];
const SURVEY: readonly (readonly [string, string])[] = [
  ['Swimming', 'like swimming'],
  ['Chess', 'play chess'],
  ['Cycling', 'go cycling'],
  ['Drawing', 'enjoy drawing'],
  ['Cooking', 'can cook'],
  ['Camping', 'love camping'],
];

function partDocument(rng: Rng): QuestionDraft {
  const club = rng.pick(CLUBS);
  const size = rng.pick([20, 24, 30]);
  const quantities = rng.shuffle(['all', 'most', 'some', 'none'] as const);
  const rows = some(rng, SURVEY, quantities.length).map(([label, verb], i) => {
    const p = at(quantities, i);
    const count = p === 'all' ? size : p === 'none' ? 0 : p === 'most' ? size - rng.int(1, 3) : rng.int(3, 6);
    return { label, verb, p, count };
  });
  const blanks = rows.map((r) => write(partitive(r.p, club.who)));
  const parts = [
    ...rows.map((r, i) => (i === 0 ? '1. ' : ` ${at(rows, i - 1).verb}. ${i + 1}. `)),
    ` ${at(rows, rows.length - 1).verb}.`,
  ];
  return {
    prompt: 'Lis l’enquête. Complète chaque phrase avec of et un pronom. Utilise une fois : all, most, some, none.',
    figure: {
      kind: 'document',
      title: club.title,
      lines: [club.note, `Members: ${size}.`, ...rows.map((r) => `${r.label}: ${r.count} members say yes.`)],
      credit: WRITTEN,
    },
    answer: cloze(parts, blanks),
    hint: 'Compare chaque nombre au total. Relis aussi la première ligne pour choisir le pronom.',
    steps: [
      'Lis la première ligne : trouve si le pronom est us ou them.',
      'Compare chaque nombre au total des membres.',
      `Écris la quantité, of et le pronom. Retiens : **${solution(blanks)}**`,
    ],
  };
}

const partitives: Skill = {
  id: 'a4-partitifs',
  title: 'some of them, most of us',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Une **structure partitive** désigne une partie d’un groupe : both of us (nous deux).',
      'Après of, le pronom est un complément : us, them, you.',
      'Écris few snakes (peu de serpents) en général, mais few of these snakes pour un groupe précis.',
    ],
    source: reference4e('les structures partitives', '« Quantifiers », « Personal pronouns »'),
    sources: [PROG, 'bc-quantifiers', 'bc-personal-pronouns'],
  },
  sens: [
    sens(
      'usage',
      'Ces mots disent à quelqu’un combien il y a de choses, ou en quelle quantité.',
      'bc-quantifiers',
      'We use quantifiers when we want to give someone information about the number of something: how much or how many.',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return partSpot(rng);
    if (level === 2) return partChoose(rng);
    if (level === 3) return partWrite(rng);
    if (level === 4) return partMembers(rng);
    return partDocument(rng);
  },
};

export const ENGLISH_COMPARE_4E_CHAPTER: Chapter = {
  id: 'a4-comparatif',
  subject: 'anglais',
  grade: '4e',
  domain: 'langue',
  title: 'Comparer',
  skills: [comparative, superlative, equality, degrees, partitives],
};
