import type { Chapter, Level, QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { at, de, some } from './temps.ts';
import { WRITTEN } from './outils-5e.ts';
import { coin } from './futur.ts';
import { SINGLES, gap, qcm, reference4e, sens, solutions, story, typed, type Subject } from './outils-4e.ts';
import { NOW_YEAR } from './parfait-4e.ts';

/**
 * Anglais 4e — « Situer dans le temps » (lot an-4e-06, docs/adr/0034). Programme d’anglais du collège (arrêté du
 * 5 mai 2025) ; règles et formes : British Council (voir situer-4e-faits.ts).
 */
const PROG = 'anglais-college-2025';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const NUMBERS = [
  '',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
] as const;
const word = (n: number) => at(NUMBERS, n);
const pronounOf = (s: Subject) => (s.pronoun === 'he' ? 'he' : 'she');

interface Row {
  readonly line: string;
  readonly gaps: readonly ReturnType<typeof gap>[];
}
interface Sheet {
  readonly prompt: string;
  readonly title: string;
  /** Lignes fixes, avant les lignes à compléter. */
  readonly head?: readonly string[];
  readonly rows: readonly Row[];
  readonly hint: string;
  readonly steps: (answers: string) => readonly string[];
}
/** Document suivi d’un texte à trous : les phrases suivent l’ordre mélangé des lignes. */
function sheet({ prompt, title, head = [], rows, hint, steps }: Sheet): QuestionDraft {
  const gaps = rows.flatMap((r) => r.gaps);
  return {
    prompt,
    figure: { kind: 'document', title, lines: [...head, ...rows.map((r) => r.line)], credit: WRITTEN },
    answer: story(gaps),
    hint,
    steps: [...steps(solutions(gaps))],
  };
}

// ——— 1. For, since, ago ———
interface Span {
  readonly en: string;
  readonly fr: string;
  /** Autres écritures justes. */
  readonly alt: readonly string[];
}
const span = (en: string, fr: string, ...alt: string[]): Span => ({ en, fr, alt });
const DURATIONS: readonly Span[] = [
  span('two hours', 'deux heures', '2 hours'),
  span('three days', 'trois jours', '3 days'),
  span('a week', 'une semaine', 'one week', '1 week'),
  span('two weeks', 'deux semaines', '2 weeks', 'a fortnight'),
  span('five months', 'cinq mois', '5 months'),
  span('a year', 'un an', 'one year', '1 year'),
  span('two years', 'deux ans', '2 years'),
  span('ten years', 'dix ans', '10 years'),
];
/** Un séjour ou un emploi ne se compte pas en heures. */
const LONG_DURATIONS = DURATIONS.slice(2);
const STARTS: readonly Span[] = [
  span('Monday', 'lundi', 'last Monday'),
  span('Friday', 'vendredi', 'last Friday'),
  span('March', 'mars', 'last March'),
  span('September', 'septembre', 'last September'),
  span('2023', '2023'),
  span('last week', 'la semaine dernière'),
  span('last summer', 'l’été dernier'),
  span('Christmas', 'Noël', 'last Christmas'),
];

/** ago · for (durée terminée : « pendant ») · for (durée qui continue : « depuis ») · since. */
type Kind = 'ago' | 'during' | 'lasting' | 'since';
const KINDS: readonly Kind[] = ['ago', 'during', 'lasting', 'since'];
type Marker = 'for' | 'since' | 'ago';
const MARKER: Readonly<Record<Kind, Marker>> = { ago: 'ago', during: 'for', lasting: 'for', since: 'since' };
const FRENCH: Readonly<Record<Kind, string>> = { ago: 'il y a', during: 'pendant', lasting: 'depuis', since: 'depuis' };
const HEADS: Readonly<Record<Kind, readonly string[]>> = {
  ago: ['arrived in Cork', 'left Dublin', 'visited the castle', 'started judo'],
  during: ['lived in Cork', 'worked in a shop', 'stayed in Dublin', 'played in a band'],
  lasting: ['has lived in Cork', 'has worked in a shop', 'has been in Dublin', 'has had this bike'],
  since: ['has lived in Cork', 'has worked in a shop', 'has been in Dublin', 'has had this bike'],
};
const WHY_MARKER: Readonly<Record<Marker, string>> = {
  for: 'for annonce une durée : on compte combien de temps.',
  since: 'since annonce un point de départ : le moment où cela commence.',
  ago: 'ago veut dire « il y a » : il suit une durée.',
};
const WHY_ORDER = 'ago se place après la durée, jamais avant.';
const WHY_DURING = 'during n’est pas le mot voulu : pour dire combien de temps, on utilise for.';
const LOOK: Readonly<Record<Kind, string>> = {
  ago: 'Repère « il y a » : on remonte dans le passé depuis aujourd’hui.',
  during: 'Repère « pendant » : on compte une durée, ici terminée.',
  lasting: 'Repère « depuis » suivi d’une durée que l’on peut compter.',
  since: 'Repère « depuis » suivi d’un point de départ : un jour, un mois, une date.',
};
const APPLY: Readonly<Record<Marker, string>> = {
  for: 'Place **for** devant la durée.',
  since: 'Place **since** devant le point de départ.',
  ago: 'Place **ago** après la durée.',
};
const group = (m: Marker, x: string) => (m === 'ago' ? `${x} ago` : `${m} ${x}`);
interface Case {
  readonly kind: Kind;
  readonly marker: Marker;
  readonly x: Span;
  readonly head: string;
  readonly good: string;
  readonly fr: string;
}
function timeCase(rng: Rng): Case {
  const kind = rng.pick(KINDS);
  const marker = MARKER[kind];
  const x = rng.pick(kind === 'since' ? STARTS : kind === 'ago' ? DURATIONS : LONG_DURATIONS);
  const s = rng.pick(SINGLES);
  const head = `${s.name} ${rng.pick(HEADS[kind])}`;
  return { kind, marker, x, head, good: group(marker, x.en), fr: `${FRENCH[kind]} ${x.fr}` };
}

function markerSpot(rng: Rng): QuestionDraft {
  const marker = rng.pick(['for', 'since', 'ago'] as const);
  const x = rng.pick(marker === 'since' ? STARTS : DURATIONS);
  const right = { for: `pendant ${x.fr}`, since: `depuis ${x.fr}`, ago: `il y a ${x.fr}` }[marker];
  const wrong = {
    for: [`il y a ${x.fr}`, `dans ${x.fr}`],
    since: [`jusqu’à ${x.fr}`, `avant ${x.fr}`],
    ago: [`pendant ${x.fr}`, `dans ${x.fr}`],
  }[marker];
  const english = group(marker, x.en);
  return qcm(
    rng,
    `Choisis le sens de « ${english} ».`,
    right,
    wrong.map((label) => ({ label, why: `${WHY_MARKER[marker]} Relis « ${english} ».` })),
    {
      hint: 'Trouve le petit mot de temps, puis le groupe qui l’accompagne.',
      steps: [
        `Repère le mot **${marker}** dans « ${english} ».`,
        `Retiens son rôle : ${WHY_MARKER[marker]}`,
        `Choisis le sens : **${right}**`,
      ],
    },
  );
}

function markerChoose(rng: Rng): QuestionDraft {
  const c = timeCase(rng);
  const x = c.x.en;
  const option = (label: string, why: string) => ({ label, why });
  const wrong = {
    ago: [option(`ago ${x}`, WHY_ORDER), option(`for ${x}`, WHY_MARKER.for), option(`since ${x}`, WHY_MARKER.since)],
    during: [
      option(`since ${x}`, WHY_MARKER.since),
      option(`${x} ago`, WHY_MARKER.ago),
      option(`during ${x}`, WHY_DURING),
    ],
    lasting: [
      option(`since ${x}`, WHY_MARKER.since),
      option(`${x} ago`, WHY_MARKER.ago),
      option(`ago ${x}`, WHY_ORDER),
    ],
    since: [
      option(`for ${x}`, WHY_MARKER.for),
      option(`${x} ago`, WHY_MARKER.ago),
      option(`during ${x}`, 'during ne dit pas le point de départ.'),
    ],
  }[c.kind];
  return qcm(rng, `Choisis la fin de la phrase : « ${c.head} … . » (${c.fr})`, c.good, wrong, {
    hint: 'Lis le sens français, puis regarde la place et le rôle de chaque petit mot.',
    steps: [LOOK[c.kind], APPLY[c.marker], `Choisis : **${c.good}**`],
  });
}

const markerTraps = (marker: Marker) => [
  ...(['for', 'since', 'ago'] as const).filter((m) => m !== marker).map((m) => ({ text: m, why: WHY_MARKER[m] })),
  { text: 'during', why: `during n’est pas le mot voulu. ${WHY_MARKER[marker]}` },
];

function markerType(rng: Rng): QuestionDraft {
  const c = timeCase(rng);
  const gapped = c.marker === 'ago' ? `${c.head} ${c.x.en} … .` : `${c.head} … ${c.x.en}.`;
  return typed(
    `Écris le mot anglais qui manque : « ${gapped} » (${c.fr})`,
    [c.marker],
    markerTraps(c.marker),
    'Regarde la place du trou et ce qui suit « depuis », « pendant » ou « il y a ».',
    [LOOK[c.kind], APPLY[c.marker], `Écris le mot : **${c.marker}**`],
  );
}

function markerPhrase(rng: Rng): QuestionDraft {
  const c = timeCase(rng);
  const forms = [c.x.en, ...c.x.alt].map((x) => group(c.marker, x));
  const x = c.x.en;
  const others = (['for', 'since', 'ago'] as const).filter((m) => m !== c.marker);
  return typed(
    `Traduis le groupe entre parenthèses avec for, since ou ago : « ${c.head} … . » (${c.fr})`,
    forms,
    [
      ...others.map((m) => ({ text: group(m, x), why: WHY_MARKER[m] })),
      { text: `ago ${x}`, why: WHY_ORDER },
      { text: `during ${x}`, why: `during n’est pas le mot voulu. ${WHY_MARKER[c.marker]}` },
      { text: x, why: 'La consigne demande d’ajouter for, since ou ago.' },
    ],
    'Choisis d’abord le petit mot, puis place-le avant ou après le moment.',
    [LOOK[c.kind], APPLY[c.marker], `Écris la réponse : **${c.good}**`],
  );
}

function markerSheet(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const n = rng.int(4, 6);
  const moved = NOW_YEAR - n;
  const joined = moved + rng.int(1, 2);
  const club = rng.pick(['chess', 'hockey', 'drama', 'hiking'] as const);
  const lesson = rng.pick(['judo', 'piano', 'dance', 'guitar'] as const);
  const length = rng.int(2, 3);
  const start = moved + rng.int(0, NOW_YEAR - 1 - length - moved);
  const rows = rng.shuffle<Row>([
    {
      line: `June ${moved}: ${s.name} moves to Cork.`,
      gaps: [gap(`${s.name} moved to Cork `, '.', `${word(n)} years ago`, `${n} years ago`)],
    },
    {
      line: `June ${joined}: ${s.name} joins the ${club} club. Still a member today.`,
      gaps: [gap(`${s.name} has been in the ${club} club `, ` ${joined}.`, 'since')],
    },
    {
      line: `June ${start} to June ${start + length}: ${s.name} takes ${lesson} lessons.`,
      gaps: [gap(`${s.name} took ${lesson} lessons `, ` ${word(length)} years.`, 'for')],
    },
  ]);
  return sheet({
    prompt: `Lis la fiche ${de(s.name)}. Complète avec for, since ou ago. Avec ago, écris aussi le nombre d’années.`,
    title: `${s.name}’s story (now: June ${NOW_YEAR})`,
    rows,
    hint: 'Pour chaque phrase, cherche : une durée, un point de départ ou un retour en arrière.',
    steps: (answers) => [
      `Compte les années de ${moved} à ${NOW_YEAR} : il y en a ${n}.`,
      'Écris for devant une durée, since devant une année de départ. Pour « il y a », écris : nombre, years, ago.',
      `Retiens les réponses : **${answers}**`,
    ],
  });
}

const markers: Skill = {
  id: 'a4-for-since-ago',
  title: 'For, since ou ago',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      '**For** annonce une durée : for ten minutes (pendant ou depuis dix minutes).',
      '**Since** annonce le point de départ : since June.',
      '**Ago** suit une durée et veut dire « il y a » : an hour ago.',
    ],
    source: reference4e(
      'situer dans le temps avec for, since et ago',
      '« How long », « When (time and dates) », « Past simple »',
    ),
    sources: [PROG, 'bc-how-long', 'bc-when-time-dates', 'bc-past-simple'],
  },
  sens: [
    sens('usage', 'Avec for, tu dis combien de temps une chose dure.', 'bc-how-long', 'We use for to say how long:'),
    sens(
      'usage',
      'Avec ago, tu dis il y a combien de temps une chose est arrivée.',
      'bc-when-time-dates',
      'We use ago with the past simple to say how long before the time of speaking something happened:',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return markerSpot(rng);
    if (level === 2) return markerChoose(rng);
    if (level === 3) return markerType(rng);
    if (level === 4) return markerPhrase(rng);
    return markerSheet(rng);
  },
};

// ——— 2. Dates et périodes ———
type Prep = 'in' | 'on' | 'at';
const PREPS: readonly Prep[] = ['in', 'on', 'at'];
interface Moment {
  readonly prep: Prep;
  readonly en: string;
  /** Début d’une phrase au passé qui se termine par ce moment. */
  readonly head: string;
}
const moment = (prep: Prep, en: string, head: string): Moment => ({ prep, en, head });
const MOMENTS: readonly Moment[] = [
  moment('on', 'Monday', 'The match was'),
  moment('on', 'Friday', 'We had a test'),
  moment('on', 'my birthday', 'I got a bike'),
  moment('on', 'Christmas Day', 'It snowed'),
  moment('on', 'June the fifteenth', 'The festival opened'),
  moment('on', 'the third of May', 'Lisa arrived'),
  moment('in', 'May', 'Tom visited Cork'),
  moment('in', 'January', 'The pool closed'),
  moment('in', 'winter', 'The lake froze'),
  moment('in', 'summer', 'We went camping'),
  moment('in', '1998', 'My cousin was born'),
  moment('in', 'the 1980s', 'This song was popular'),
  moment('in', 'the 20th century', 'This tower was built'),
  moment('in', 'the morning', 'Emir fed the cat'),
  moment('at', 'seven o’clock', 'The show started'),
  moment('at', 'nine thirty', 'The shop opened'),
  moment('at', 'lunchtime', 'Maya called me'),
  moment('at', 'night', 'The owl hunted'),
];
const USE: Readonly<Record<Prep, string>> = {
  in: 'in va avec un mois, une saison, une année, un siècle ou le matin.',
  on: 'on va avec un jour ou une date.',
  at: 'at va avec une heure, un repas ou la nuit (at night).',
};
const WHY_PREP: Readonly<Record<Prep, string>> = {
  in: 'in sert pour une période plus longue qu’un jour, ou pour in the morning.',
  on: 'on sert pour un jour ou une date.',
  at: 'at sert pour une heure, un repas ou at night.',
};
const sortOf: Readonly<Record<Prep, string>> = {
  in: 'Observe : c’est une période (mois, saison, année, siècle) ou le matin.',
  on: 'Observe : c’est un jour ou une date.',
  at: 'Observe : c’est une heure, un repas ou la nuit.',
};

function prepSpot(rng: Rng): QuestionDraft {
  const m = rng.pick(MOMENTS);
  return qcm(
    rng,
    `Choisis le mot qui se place devant « ${m.en} ».`,
    m.prep,
    PREPS.filter((p) => p !== m.prep).map((p) => ({ label: p, why: WHY_PREP[p] })),
    {
      hint: 'Demande-toi : est-ce un jour, une heure ou une période plus longue ?',
      steps: [sortOf[m.prep], `Retiens la règle : ${USE[m.prep]}`, `Choisis : **${m.prep}**`],
    },
  );
}

const MONTHS: readonly (readonly [string, string])[] = [
  ['January', 'janvier'],
  ['March', 'mars'],
  ['May', 'mai'],
  ['June', 'juin'],
  ['September', 'septembre'],
  ['November', 'novembre'],
];
/** Jour, forme courte (3rd) et ordinal en toutes lettres. */
const DAYS: readonly (readonly [number, string, string])[] = [
  [2, '2nd', 'second'],
  [3, '3rd', 'third'],
  [5, '5th', 'fifth'],
  [12, '12th', 'twelfth'],
  [15, '15th', 'fifteenth'],
  [21, '21st', 'twenty-first'],
  [30, '30th', 'thirtieth'],
];
const CARDINALS: Readonly<Record<number, string>> = {
  2: 'two',
  3: 'three',
  5: 'five',
  12: 'twelve',
  15: 'fifteen',
  21: 'twenty-one',
  30: 'thirty',
};
const DECADES: readonly (readonly [number, string])[] = [
  [1960, 'sixties'],
  [1970, 'seventies'],
  [1980, 'eighties'],
  [1990, 'nineties'],
];
const CENTURIES: readonly (readonly [number, string])[] = [
  [17, 'seventeenth'],
  [18, 'eighteenth'],
  [19, 'nineteenth'],
  [20, 'twentieth'],
];

interface Period {
  readonly fr: string;
  readonly good: string;
  readonly head: string;
  readonly accepted: readonly string[];
  readonly traps: readonly { readonly text: string; readonly why: string }[];
  /** Genre de moment, dit à l’enfant. */
  readonly kind: string;
  readonly rule: string;
}
const wrongPrep = (prep: Prep, rest: string) =>
  PREPS.filter((p) => p !== prep).map((p) => ({ text: `${p} ${rest}`, why: WHY_PREP[prep] }));

function decade(rng: Rng): Period {
  const [year, name] = rng.pick(DECADES);
  const short = year % 100;
  const good = `in the ${year}s`;
  return {
    fr: `dans les années ${year}`,
    good,
    head: rng.pick(['This song was popular', 'My aunt lived in Cork', 'This film was famous']),
    accepted: ['in', 'during'].flatMap((p) => [
      `${p} the ${year}s`,
      `${p} the ${short}s`,
      `${p} the ’${short}s`,
      `${p} the ${name}`,
      `${p} the nineteen ${name}`,
    ]),
    traps: [
      { text: `in the ${year}`, why: 'Une décennie prend un s : il y a dix années.' },
      ...wrongPrep('in', `the ${year}s`),
    ],
    kind: 'une décennie (dix ans)',
    rule: 'Mets **in the**, puis l’année suivie d’un **s**.',
  };
}
function century(rng: Rng): Period {
  const [n, ordinal] = rng.pick(CENTURIES);
  return {
    fr: `au ${n}e siècle`,
    good: `in the ${n}th century`,
    head: rng.pick(['This castle was built', 'This bridge was built', 'This writer lived']),
    accepted: ['in', 'during'].flatMap((p) => [`${p} the ${n}th century`, `${p} the ${ordinal} century`]),
    traps: [
      { text: `in the ${n} century`, why: 'Le siècle prend un nombre ordinal, avec th à la fin.' },
      { text: `in the century ${n}`, why: 'Le nombre se place avant century.' },
      ...wrongPrep('in', `the ${n}th century`),
    ],
    kind: 'un siècle (cent ans)',
    rule: 'Mets **in the**, le nombre ordinal, puis **century**.',
  };
}
function date(rng: Rng): Period {
  const [month, frMonth] = rng.pick(MONTHS);
  const [d, short, ordinal] = rng.pick(DAYS);
  const rest = [
    `${month} the ${ordinal}`,
    `${month} the ${short}`,
    `${month} ${ordinal}`,
    `${month} ${short}`,
    `${month} ${d}`,
    `${d} ${month}`,
    `${short} ${month}`,
    `the ${ordinal} of ${month}`,
    `the ${short} of ${month}`,
    `the ${short} ${month}`,
    `${short} of ${month}`,
  ];
  const cardinal = CARDINALS[d] ?? '';
  return {
    fr: `le ${d} ${frMonth}`,
    good: `on ${month} the ${ordinal}`,
    head: rng.pick(['The new library opened', 'Our team arrived', 'The festival started']),
    accepted: rest.map((r) => `on ${r}`),
    traps: [
      { text: `on ${month} the ${cardinal}`, why: 'Après the, la date prend un nombre ordinal.' },
      { text: `on the ${cardinal} of ${month}`, why: 'Après the, la date prend un nombre ordinal.' },
      ...wrongPrep('on', `${month} the ${ordinal}`),
    ],
    kind: 'une date précise',
    rule: 'Mets **on**, le mois, puis the et le nombre ordinal.',
  };
}
function range(rng: Rng): Period {
  const a = rng.int(1990, 2010);
  const b = a + rng.int(2, 9);
  return {
    fr: `de ${a} à ${b}`,
    good: `from ${a} to ${b}`,
    head: rng.pick(['My uncle worked in Dublin', 'The pool was open', 'Our coach lived in Cork']),
    accepted: [`from ${a} to ${b}`, `from ${a} until ${b}`, `from ${a} till ${b}`, `between ${a} and ${b}`],
    traps: [
      { text: `since ${a} to ${b}`, why: 'since ne marque pas un début suivi d’une fin.' },
      { text: `from ${a} at ${b}`, why: 'La fin de la période s’annonce par to ou until.' },
      { text: `of ${a} to ${b}`, why: '« de » se dit ici from.' },
    ],
    kind: 'une période, avec un début et une fin',
    rule: 'Mets **from** devant le début et **to** devant la fin.',
  };
}
function monthYear(rng: Rng): Period {
  const [month, frMonth] = rng.pick(MONTHS);
  const y = rng.int(1995, 2020);
  return {
    fr: `en ${frMonth} ${y}`,
    good: `in ${month} ${y}`,
    head: rng.pick(['The club started', 'The shop closed', 'My family moved']),
    accepted: ['in', 'during'].flatMap((p) => [`${p} ${month} ${y}`, `${p} ${month}, ${y}`, `${p} ${month} of ${y}`]),
    traps: [{ text: `in the ${month} ${y}`, why: 'Un mois s’écrit sans the.' }, ...wrongPrep('in', `${month} ${y}`)],
    kind: 'un mois d’une année',
    rule: 'Mets **in** devant le mois, puis l’année.',
  };
}
const PERIODS = [decade, century, date, range, monthYear];

/** Distracteurs du niveau 2 : les trois premiers pièges distincts de la bonne réponse. */
function periodChoose(rng: Rng): QuestionDraft {
  const p = rng.pick(PERIODS)(rng);
  const wrong = some(
    rng,
    p.traps.filter((t) => t.text !== p.good),
    3,
  ).map((t) => ({ label: t.text, why: t.why }));
  return qcm(rng, `Choisis l’expression qui veut dire « ${p.fr} ».`, p.good, wrong, {
    hint: 'Regarde le premier petit mot, puis la forme du nombre.',
    steps: [`Observe « ${p.fr} » : c’est ${p.kind}.`, p.rule, `Choisis : **${p.good}**`],
  });
}

function prepType(rng: Rng): QuestionDraft {
  const m = rng.pick(MOMENTS);
  return typed(
    `Écris la préposition in, on ou at : « ${m.head} … ${m.en}. »`,
    [m.prep],
    PREPS.filter((p) => p !== m.prep).map((p) => ({ text: p, why: WHY_PREP[p] })),
    'Regarde le moment qui suit le trou : quelle est sa taille ?',
    [sortOf[m.prep], `Retiens la règle : ${USE[m.prep]}`, `Écris : **${m.prep}**`],
  );
}

function periodType(rng: Rng): QuestionDraft {
  const p = rng.pick(PERIODS)(rng);
  return typed(
    `Écris en anglais le moment entre parenthèses : « ${p.head} … . » (${p.fr})`,
    p.accepted,
    p.traps,
    'Commence par le petit mot de temps. Vérifie ensuite la forme du nombre.',
    [`Observe « ${p.fr} » : c’est ${p.kind}.`, p.rule, `Écris par exemple : **${p.good}**`],
  );
}

function dateSheet(rng: Rng): QuestionDraft {
  const place = rng.pick(['museum', 'library', 'sports centre', 'theatre'] as const);
  const [month] = rng.pick(MONTHS);
  const [day] = rng.pick(DAYS);
  const opened = rng.int(1980, 1997);
  const popular = rng.pick([2000, 2010]);
  const closed = rng.int(1998, 2015);
  const again = closed + rng.int(1, 3);
  const hour = rng.int(7, 9);
  const rows = rng.shuffle<Row>([
    {
      line: `Opening day: ${day} ${month} ${opened}.`,
      gaps: [gap(`The ${place} opened `, ` ${day} ${month} ${opened}.`, 'on')],
    },
    {
      line: `Most visitors: the ${popular}s.`,
      gaps: [gap('It was very popular ', ` the ${popular}s.`, 'in', 'during')],
    },
    {
      line: `Closed for works: ${closed}–${again}.`,
      gaps: [gap('It was closed ', ` ${closed}`, 'from'), gap('', ` ${again}.`, 'to', 'until', 'till')],
    },
    {
      line: `Late visit every Friday: ${hour} p.m.`,
      gaps: [gap('The late visit starts ', ` ${hour} p.m.`, 'at')],
    },
  ]);
  return sheet({
    prompt: 'Lis la fiche, puis complète avec in, on, at, from ou to.',
    title: `The town ${place}`,
    rows,
    hint: 'Pour chaque trou, regarde le moment : date, heure, décennie, début ou fin.',
    steps: (answers) => [
      'Associe chaque phrase à la ligne de la fiche.',
      'Utilise on pour une date, at pour une heure, in pour une décennie. Garde from et to pour le début et la fin.',
      `Retiens les réponses : **${answers}**`,
    ],
  });
}

const dates: Skill = {
  id: 'a4-dates-periodes',
  title: 'Dates et périodes',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      '**On** accompagne un jour ou une date ; **at**, une heure, un repas ou night.',
      '**In** accompagne un mois, une saison, une année, un siècle ou the morning.',
      'Pour une période, from marque le début et to la fin : from Monday to Friday.',
    ],
    source: reference4e('exprimer les dates et les périodes', '« When (time and dates) », « How long »'),
    sources: [PROG, 'bc-when-time-dates', 'bc-how-long'],
  },
  sens: [
    sens(
      'usage',
      'Avec on, tu donnes un jour précis, comme celui de ton anniversaire.',
      'bc-when-time-dates',
      'on my birthday',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return prepSpot(rng);
    if (level === 2) return periodChoose(rng);
    if (level === 3) return prepType(rng);
    if (level === 4) return periodType(rng);
    return dateSheet(rng);
  },
};

// ——— 3. When I was ten ———
interface Who {
  readonly en: string;
  readonly was: 'was' | 'were';
  /** « quand j’avais », « quand elle avait »… */
  readonly fr: string;
  /** La même chose au futur (contresens). */
  readonly later: string;
}
const who = (en: string, was: Who['was'], fr: string, later: string): Who => ({ en, was, fr, later });
const WHOS: readonly Who[] = [
  who('I', 'was', 'quand j’avais', 'quand j’aurai'),
  who('he', 'was', 'quand il avait', 'quand il aura'),
  who('she', 'was', 'quand elle avait', 'quand elle aura'),
  who('we', 'were', 'quand nous avions', 'quand nous aurons'),
  who('they', 'were', 'quand ils avaient', 'quand ils auront'),
];
const HABITS = ['lived in Cork', 'walked to school', 'played chess', 'had a blue bike', 'loved comics'] as const;
const AGES = [5, 6, 7, 8, 9, 10, 11, 12] as const;
const WHY_HAVE = 'L’âge se dit avec be, jamais avec have.';
const WHY_PRESENT = 'Cette forme est au présent : ici on raconte le passé.';
const WHY_AGREE = 'Accorde be au passé avec le sujet.';
const WHY_YEARS = 'Après years, il faut ajouter old, ou donner le nombre seul.';
const presentBe = (w: Who) => (w.en === 'I' ? 'am' : w.was === 'was' ? 'is' : 'are');
const otherPast = (w: Who) => (w.was === 'was' ? 'were' : 'was');
const AGE_RULE = 'Utilise **be** au passé pour l’âge, puis le nombre.';
const pastRule = (w: Who) => `Accorde be au passé : avec **${w.en}**, écris **${w.was}**.`;

function ageSpot(rng: Rng): QuestionDraft {
  const w = rng.pick(WHOS);
  const n = rng.pick(AGES);
  const phrase = `when ${w.en} ${w.was} ${word(n)}`;
  const right = `${w.fr} ${n} ans`;
  return qcm(
    rng,
    `Choisis le sens de « ${phrase} ».`,
    right,
    [
      { label: `${w.later} ${n} ans`, why: `« ${w.was} » raconte le passé, pas l’avenir.` },
      { label: `il y a ${n} ans`, why: '« il y a » se dit avec ago ; ici, when veut dire « quand ».' },
    ],
    {
      hint: 'Cherche le mot qui relie deux moments, puis le temps du verbe.',
      steps: [
        'Repère **when** : ce mot veut dire « quand ».',
        `Lis **${w.was}** : c’est le passé de be.`,
        `Choisis le sens : **${right}**`,
      ],
    },
  );
}

function ageChoose(rng: Rng): QuestionDraft {
  const w = rng.pick(WHOS);
  const n = rng.pick(AGES);
  const age = word(n);
  const good = `when ${w.en} ${w.was} ${age}`;
  return qcm(
    rng,
    `Choisis la traduction de « ${w.fr} ${n} ans ».`,
    good,
    [
      { label: `when ${w.en} had ${age}`, why: WHY_HAVE },
      { label: `when ${w.en} ${presentBe(w)} ${age}`, why: WHY_PRESENT },
      { label: `when ${w.en} ${otherPast(w)} ${age}`, why: WHY_AGREE },
    ],
    {
      hint: 'En anglais, quel verbe sert pour l’âge ? Vérifie ensuite le temps et l’accord.',
      steps: [AGE_RULE, pastRule(w), `Choisis : **${good}**`],
    },
  );
}

const NAMES: readonly (readonly [string, Who['was']])[] = [
  ['Tom', 'was'],
  ['Maya', 'was'],
  ['my sister', 'was'],
  ['my cousins', 'were'],
  ['Tom and Lisa', 'were'],
];

function ageType(rng: Rng): QuestionDraft {
  const named = coin(rng);
  const w = rng.pick(WHOS);
  const [name, was] = rng.pick(NAMES);
  const subject = named ? name : w.en;
  const past = named ? was : w.was;
  const n = rng.pick(AGES);
  const again = named ? (past === 'were' ? 'they' : name === 'Tom' ? 'he' : 'she') : w.en;
  const habit = rng.pick(HABITS);
  const plural = past === 'were';
  return typed(
    `Écris « be » au passé : « When ${subject} … ${word(n)}, ${again} ${habit}. »`,
    [past],
    [
      { text: plural ? 'was' : 'were', why: WHY_AGREE },
      { text: 'had', why: WHY_HAVE },
      { text: plural ? 'are' : w.en === 'I' && !named ? 'am' : 'is', why: WHY_PRESENT },
    ],
    'Regarde le sujet : une seule personne ou plusieurs ? Le récit est au passé.',
    [
      `Trouve le sujet : **${subject}**.`,
      plural
        ? 'Choisis **were** : au passé, be devient were pour plusieurs personnes.'
        : 'Choisis **was** : au passé, be devient was avec I, he, she ou une seule personne.',
      `Écris : **${past}**`,
    ],
  );
}

function agePhrase(rng: Rng): QuestionDraft {
  const w = rng.pick(WHOS);
  const n = rng.pick(AGES);
  const age = word(n);
  const good = `When ${w.en} ${w.was} ${age}`;
  const forms = [age, String(n), `${age} years old`, `${n} years old`].flatMap((a) => {
    const base = `when ${w.en} ${w.was} ${a}`;
    return [base, `${base},`];
  });
  return typed(
    `Traduis la parenthèse en commençant par when : « …, ${w.en} ${rng.pick(HABITS)}. » (${w.fr} ${n} ans)`,
    forms,
    [
      { text: `when ${w.en} had ${age}`, why: WHY_HAVE },
      { text: `when ${w.en} had ${age} years`, why: WHY_HAVE },
      { text: `when ${w.en} had ${age} years old`, why: WHY_HAVE },
      { text: `when ${w.en} ${presentBe(w)} ${age}`, why: WHY_PRESENT },
      { text: `when ${w.en} ${otherPast(w)} ${age}`, why: WHY_AGREE },
      { text: `when ${w.en} ${w.was} ${age} years`, why: WHY_YEARS },
    ],
    'Écris « quand », le sujet, le verbe de l’âge au passé, puis le nombre.',
    [AGE_RULE, pastRule(w), `Écris par exemple : **${good}**`],
  );
}

interface Memory {
  readonly line: string;
  readonly base: string;
  readonly past: readonly string[];
  readonly rest: string;
}
const memory = (line: string, base: string, rest: string, ...past: string[]): Memory => ({ line, base, rest, past });
const MEMORIES: readonly Memory[] = [
  memory('moves to Cork', 'move', 'to Cork', 'moved'),
  memory('starts hockey', 'start', 'hockey', 'started'),
  memory('gets a first bike', 'get', 'a first bike', 'got'),
  memory('joins the choir', 'join', 'the choir', 'joined'),
  memory('learns to swim', 'learn', 'to swim', 'learnt', 'learned'),
  memory('visits Dublin', 'visit', 'Dublin', 'visited'),
  memory('wins a medal', 'win', 'a medal', 'won'),
];

function ageSheet(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const born = rng.int(2011, 2013);
  const ages = some(rng, [5, 6, 7, 8, 9, 10, 11, 12], 3).sort((a, b) => a - b);
  const [a, b, c] = some(rng, MEMORIES, 3);
  if (!a || !b || !c) throw new Error('souvenirs manquants');
  const pr = pronounOf(s);
  const [x, y, z] = [at(ages, 0), at(ages, 1), at(ages, 2)];
  const line = (age: number, m: Memory) => `${born + age}: ${s.name} ${m.line}.`;
  const rows = rng.shuffle<Row>([
    {
      line: line(x, a),
      gaps: [
        gap(
          `When ${s.name} was `,
          `, ${pr} ${a.past[0] ?? ''} ${a.rest}.`,
          word(x),
          String(x),
          `${word(x)} years old`,
          `${x} years old`,
        ),
      ],
    },
    {
      line: line(y, b),
      gaps: [gap(`When ${s.name} was ${word(y)}, ${pr} `, ` (${b.base}) ${b.rest}.`, ...b.past)],
    },
    {
      line: line(z, c),
      gaps: [gap(`${s.name} `, ` (be) ${word(z)} when ${pr} ${c.past[0] ?? ''} ${c.rest}.`, 'was')],
    },
  ]);
  return sheet({
    prompt: `Lis la fiche ${de(s.name)}, puis complète. Mets les verbes entre parenthèses au prétérit simple.`,
    title: `${s.name}’s memories`,
    head: [`Born: 1 January ${born}.`],
    rows,
    hint: 'Pour un âge, retire l’année de naissance. Raconte tout au passé.',
    steps: (answers) => [
      `Pour chaque âge, enlève ${born}, l’année de naissance, à l’année de la ligne.`,
      'Mets les verbes au prétérit simple. Pour dire l’âge, utilise be au passé.',
      `Retiens les réponses : **${answers}**`,
    ],
  });
}

const whenAge: Skill = {
  id: 'a4-when-i-was',
  title: 'When I was ten : raconter à un âge donné',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      '**When** veut dire « quand » : il situe un souvenir.',
      'L’âge se dit avec be (was ou were au passé) : When she was eight, she loved comics.',
    ],
    source: reference4e('situer un souvenir avec when et son âge', '« Past simple »'),
    sources: [PROG, 'bc-past-simple', 'lve-c2-2026'],
  },
  sens: [
    sens(
      'usage',
      'Avec le prétérit, tu racontes ce qui a été vrai pendant un temps dans le passé.',
      'bc-past-simple',
      'something that was true for some time in the past:',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return ageSpot(rng);
    if (level === 2) return ageChoose(rng);
    if (level === 3) return ageType(rng);
    if (level === 4) return agePhrase(rng);
    return ageSheet(rng);
  },
};

// ——— 4. The following year ———
type Unit = 'day' | 'week' | 'month' | 'year';
const UNITS: readonly Unit[] = ['day', 'week', 'month', 'year'];
const AFTER_FR: Readonly<Record<Unit, string>> = {
  day: 'le lendemain',
  week: 'la semaine suivante',
  month: 'le mois suivant',
  year: 'l’année suivante',
};
const BEFORE_FR: Readonly<Record<Unit, string>> = {
  day: 'la veille',
  week: 'la semaine précédente',
  month: 'le mois précédent',
  year: 'l’année précédente',
};
const NOW_FR: Readonly<Record<Unit, string>> = {
  day: 'aujourd’hui',
  week: 'cette semaine',
  month: 'ce mois-ci',
  year: 'cette année',
};
const PLURAL_FR: Readonly<Record<Unit, string>> = { day: 'jours', week: 'semaines', month: 'mois', year: 'ans' };
type Way = 'after' | 'before';
const WAYS: readonly Way[] = ['after', 'before'];
const french = (w: Way, u: Unit) => (w === 'after' ? AFTER_FR[u] : BEFORE_FR[u]);
const english = (w: Way, u: Unit) => (w === 'after' ? `the following ${u}` : `the ${u} before`);
const fromNow = (w: Way, u: Unit) => {
  if (u === 'day') return w === 'after' ? 'tomorrow' : 'yesterday';
  return w === 'after' ? `next ${u}` : `last ${u}`;
};
const WHY_NOW = 'Cette expression part d’aujourd’hui. Ici, on part d’un moment du passé.';
const WHY_WAY = 'Cette expression va dans l’autre sens : vérifie avant ou après.';
const WHY_AGO = 'ago compte à partir d’aujourd’hui, pas à partir d’un moment du passé.';
const opposite = (w: Way): Way => (w === 'after' ? 'before' : 'after');
const WAY_RULE: Readonly<Record<Way, string>> = {
  after: 'Pour « après » un moment passé, utilise **following** ou **next**.',
  before: 'Pour « avant » un moment passé, utilise **before**.',
};

/** Marqueurs du programme, avec leur sens et deux contresens. */
const PROGRAMME_MARKERS: readonly (readonly [string, string, string, string])[] = [
  ['in the coming month', 'dans le mois qui vient', 'le mois dernier', 'il y a un mois'],
  ['over the next few hours', 'au cours des prochaines heures', 'il y a quelques heures', 'depuis quelques heures'],
  ['in the coming week', 'dans la semaine qui vient', 'la semaine dernière', 'il y a une semaine'],
  ['over the next few days', 'au cours des prochains jours', 'il y a quelques jours', 'depuis quelques jours'],
];

function laterSpot(rng: Rng): QuestionDraft {
  if (rng.int(1, 3) === 1) {
    const [en, right, a, b] = rng.pick(PROGRAMME_MARKERS);
    return qcm(
      rng,
      `Choisis le sens de « ${en} ».`,
      right,
      [a, b].map((label) => ({ label, why: '« coming » et « next » regardent vers la suite.' })),
      {
        hint: 'Cherche le mot qui dit si l’on regarde avant ou après.',
        steps: [
          `Repère **coming** ou **next** dans « ${en} » : ces mots regardent vers la suite.`,
          'Traduis ensuite l’unité de temps.',
          `Choisis le sens : **${right}**`,
        ],
      },
    );
  }
  const w = rng.pick(WAYS);
  const u = rng.pick(UNITS);
  const en = w === 'after' && coin(rng) ? `the next ${u}` : english(w, u);
  const right = french(w, u);
  return qcm(
    rng,
    `Choisis le sens de « ${en} ».`,
    right,
    [
      { label: french(opposite(w), u), why: WHY_WAY },
      { label: NOW_FR[u], why: 'Ce sens parle du moment présent.' },
    ],
    {
      hint: 'Cherche le mot qui dit si l’on va vers la suite ou vers l’arrière.',
      steps: [`Repère le sens de l’expression : « ${en} ».`, WAY_RULE[w], `Choisis le sens : **${right}**`],
    },
  );
}

const PAST_STARTS: Readonly<Record<Unit, readonly string[]>> = {
  day: ['On Monday, Lisa arrived in Cork.', 'On Friday, Tom won a match.', 'On 3 May, Maya visited Dublin.'],
  week: ['In early May, Emir started judo.', 'In late June, we left Cork.', 'On 12 April, Maya joined a club.'],
  month: ['In May 2019, Tom moved to Cork.', 'In June 2021, Lisa started piano.', 'In March 2020, we met Emir.'],
  year: ['In 2019, Tom moved to Cork.', 'In 2021, Lisa started piano.', 'In 2018, Maya joined a club.'],
};
const STORY_ENDS = ['it rained', 'there was a big party', 'the weather was cold', 'the town was very busy'] as const;

function laterChoose(rng: Rng): QuestionDraft {
  const w = rng.pick(WAYS);
  const u = rng.pick(UNITS);
  const good = cap(english(w, u));
  const wrong = (label: string, why: string) => ({ label: cap(label), why });
  return qcm(
    rng,
    `Choisis ce qui complète le récit : « ${rng.pick(PAST_STARTS[u])} …, ${rng.pick(STORY_ENDS)}. » (${french(w, u)})`,
    good,
    [wrong(fromNow(w, u), WHY_NOW), wrong(english(opposite(w), u), WHY_WAY), wrong(fromNow(opposite(w), u), WHY_NOW)],
    {
      hint: 'Le récit part d’une date passée. Cherche une expression qui part de cette date.',
      steps: ['Repère le premier moment du récit.', WAY_RULE[w], `Choisis : **${good}**`],
    },
  );
}

function laterWord(rng: Rng): QuestionDraft {
  const w = rng.pick(WAYS);
  const u = rng.pick(UNITS);
  const start = rng.pick(PAST_STARTS[u]);
  const end = rng.pick(STORY_ENDS);
  const sentence = w === 'after' ? `The … ${u}, ${end}.` : `The ${u} …, ${end}.`;
  const accepted = w === 'after' ? ['following', 'next'] : ['before', 'earlier', 'previously', 'prior'];
  return typed(
    `Écris le mot anglais qui manque : « ${start} ${sentence} » (${french(w, u)})`,
    accepted,
    [
      { text: w === 'after' ? 'before' : 'following', why: WHY_WAY },
      { text: 'ago', why: WHY_AGO },
      { text: w === 'after' ? 'last' : 'next', why: WHY_WAY },
    ],
    'Regarde la place du trou : avant ou après le nom ? Puis le sens français.',
    [`Repère le sens français : « ${french(w, u)} ».`, WAY_RULE[w], `Écris : **${at(accepted, 0)}**`],
  );
}

/** Écritures justes de « … après » et « … avant » pour une unité. */
function shifted(w: Way, u: Unit): string[] {
  const one = ['a', 'one'];
  const core =
    w === 'after'
      ? [`the following ${u}`, `the next ${u}`, `the ${u} after`]
      : [`the ${u} before`, `the previous ${u}`, `the preceding ${u}`];
  const rest =
    w === 'after'
      ? [`the ${u} afterwards`, ...one.flatMap((n) => [`${n} ${u} later`, `${n} ${u} after`, `${n} ${u} afterwards`])]
      : [`the ${u} earlier`, `the ${u} previously`, ...one.flatMap((n) => [`${n} ${u} before`, `${n} ${u} earlier`])];
  // Avec une préposition, l’expression reste juste : on the following day, in the previous year.
  const preps = u === 'day' ? ['on'] : ['in', 'during'];
  return [...core, ...rest, ...preps.flatMap((p) => core.map((c) => `${p} ${c}`))];
}

function laterPhrase(rng: Rng): QuestionDraft {
  const w = rng.pick(WAYS);
  const u = rng.pick(UNITS);
  const start = rng.pick(PAST_STARTS[u]);
  const end = rng.pick(STORY_ENDS);
  const several = w === 'before' && rng.int(1, 3) === 1;
  const n = rng.int(2, 5);
  const many = [word(n), String(n)].flatMap((x) => ['before', 'earlier', 'previously'].map((m) => `${x} ${u}s ${m}`));
  const forms = several ? many : shifted(w, u);
  const fr = several ? `${n} ${PLURAL_FR[u]} plus tôt` : french(w, u);
  const good = cap(at(forms, 0));
  return typed(
    `Traduis la parenthèse pour compléter le récit : « ${start} …, ${end}. » (${fr})`,
    forms.flatMap((f) => [f, `${f},`]),
    several
      ? [
          { text: `${word(n)} ${u}s ago`, why: WHY_AGO },
          { text: `${word(n)} ${u}s later`, why: WHY_WAY },
        ]
      : [
          { text: fromNow(w, u), why: WHY_NOW },
          { text: english(opposite(w), u), why: WHY_WAY },
          { text: fromNow(opposite(w), u), why: WHY_NOW },
        ],
    'Le point de départ est dans le passé. Cherche d’abord le sens : avant ou après.',
    ['Repère le premier moment du récit.', WAY_RULE[w], `Écris par exemple : **${good}**`],
  );
}

const DEEDS: readonly (readonly [string, string])[] = [
  ['learns to swim', 'learnt to swim'],
  ['joins a club', 'joined a club'],
  ['wins a cup', 'won a cup'],
  ['starts piano', 'started piano'],
  ['gets a dog', 'got a dog'],
  ['visits Dublin', 'visited Dublin'],
];
type Link = 'next' | 'previous' | 'after' | 'before';

function laterSheet(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const pr = cap(pronounOf(s));
  const move = rng.int(2017, 2020);
  const links = some<Link>(rng, ['next', 'previous', 'after', 'before'], 3);
  const deeds = some(rng, DEEDS, 3);
  // Une année par événement : jamais deux fois la même.
  const gapsAfter = rng.int(2, 4);
  const gapsBefore = rng.int(2, 4);
  const rows = links.map((link, i): Row => {
    const [now, past] = at(deeds, i);
    const offset = { next: 1, previous: -1, after: gapsAfter, before: -gapsBefore }[link];
    const line = `${move + offset}: ${s.name} ${now}.`;
    if (link === 'next')
      return { line, gaps: [gap(`After the move, ${pr.toLowerCase()} ${past} the `, ' year.', 'following', 'next')] };
    if (link === 'previous')
      return { line, gaps: [gap(`${pr} ${past} the year `, ' the move.', 'before', 'preceding', 'prior to')] };
    const n = Math.abs(offset);
    const ways = link === 'after' ? ['after', 'following'] : ['before', 'prior to', 'earlier than'];
    const written = [link, ...ways.filter((x) => x !== link)];
    const accepted = written.flatMap((x) => [word(n), String(n)].map((v) => `${v} years ${x}`));
    return { line, gaps: [gap(`${pr} ${past} `, ' the move.', ...accepted)] };
  });
  return sheet({
    prompt: `Lis la fiche ${de(s.name)}, puis complète. Écart de plusieurs années : écris le nombre, years, puis after ou before.`,
    title: `${s.name}’s notes`,
    head: [`${move}: ${s.name} moves to Cork (the move).`],
    rows,
    hint: 'Compare chaque année avec celle du déménagement : avant ou après ? De combien ?',
    steps: (answers) => [
      `Prends ${move}, l’année du déménagement, comme point de départ.`,
      'Pour un an d’écart, écris following (après) ou before (avant). Sinon, écris : nombre, years, after ou before.',
      `Retiens les réponses : **${answers}**`,
    ],
  });
}

const following: Skill = {
  id: 'a4-following-year',
  title: 'The following year : situer par rapport au passé',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      '**The following year** veut dire « l’année suivante », après un moment du passé.',
      '**The year before** veut dire « l’année précédente ».',
      'Sans the, next year part d’aujourd’hui.',
    ],
    source: reference4e(
      'situer un fait par rapport à un moment du passé',
      '« Reported speech : statements », « When (time and dates) »',
    ),
    sources: [PROG, 'bc-reported-speech-statements', 'bc-when-time-dates'],
  },
  sens: [
    sens(
      'savais-tu',
      'Quand on rapporte des paroles, tomorrow peut devenir « the following day ».',
      'bc-reported-speech-statements',
      'tomorrow changes to the next/following day',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return laterSpot(rng);
    if (level === 2) return laterChoose(rng);
    if (level === 3) return laterWord(rng);
    if (level === 4) return laterPhrase(rng);
    return laterSheet(rng);
  },
};

export const ENGLISH_TIME_4E_CHAPTER: Chapter = {
  id: 'a4-situer-temps',
  subject: 'anglais',
  grade: '4e',
  domain: 'langue',
  title: 'Situer dans le temps',
  skills: [markers, dates, whenAge, following],
};
