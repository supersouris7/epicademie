import type { Chapter, Level, QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { at, some } from './temps.ts';
import { WRITTEN } from './outils-5e.ts';
import { blank, qcm, sens, typed } from './outils-4e.ts';

/**
 * Anglais 3e — « Modalité » (lot an-3e-03, docs/adr/0034). Programme d’anglais du collège (arrêté du 5 mai 2025) ;
 * règles et formes : British Council (voir modalite-3e-faits.ts).
 */
const PROG = 'anglais-college-2025';
const reference = (detail: string, pages: string) =>
  `Programme d’anglais du collège (arrêté du 5 mai 2025), classe de 3e — ${detail}. Règles : British Council, ${pages}.`;

interface Wrong {
  readonly text: string;
  readonly why: string;
}
const wrong = (text: string, why: string): Wrong => ({ text, why });
const choices = (list: readonly Wrong[]) => list.map((w) => ({ label: w.text, why: w.why }));

// ——— Niveaux 1 et 2 : QCM ———
/** Sens d’une phrase : la phrase, son sens, deux autres sens avec leur explication. */
interface Meaning {
  readonly line: string;
  readonly right: string;
  readonly wrong: readonly [Wrong, Wrong];
}
const means = (line: string, right: string, first: Wrong, second: Wrong): Meaning => ({
  line,
  right,
  wrong: [first, second],
});

function meaning(rng: Rng, list: readonly Meaning[], hint: string, how: string): QuestionDraft {
  const m = rng.pick(list);
  return qcm(rng, `Choisis le sens de la phrase : « ${m.line} »`, m.right, choices(m.wrong), {
    hint,
    steps: ['Repère le sujet, puis les mots placés avant le verbe.', how, `Choisis le sens : **${m.right}**`],
  });
}

/** Phrase à compléter parmi quatre formes. */
interface Pick4 {
  readonly ask: string;
  readonly line: string;
  readonly right: string;
  readonly wrong: readonly [Wrong, Wrong, Wrong];
  readonly how: string;
}
const four = (ask: string, line: string, right: string, how: string, ...others: [Wrong, Wrong, Wrong]): Pick4 => ({
  ask,
  line,
  right,
  how,
  wrong: others,
});

function pickForm(rng: Rng, list: readonly Pick4[], hint: string): QuestionDraft {
  const p = rng.pick(list);
  return qcm(rng, `${p.ask} : « ${p.line} »`, p.right, choices(p.wrong), {
    hint,
    steps: ['Lis la phrase entière et repère le sujet.', p.how, `Choisis la forme : **${p.right}**`],
  });
}

// ——— Niveaux 3 et 4 : saisie ———
interface Write {
  readonly prompt: string;
  readonly accepted: readonly string[];
  readonly traps: readonly Wrong[];
  /** Règle à appliquer, puis dernière vérification. */
  readonly rule: string;
  readonly check: string;
}

function write(rng: Rng, list: readonly Write[], hint: string): QuestionDraft {
  const w = rng.pick(list);
  return typed(w.prompt, w.accepted, w.traps, hint, [
    'Lis la consigne et la phrase en entier.',
    w.rule,
    w.check,
    `Écris : **${at(w.accepted, 0)}**`,
  ]);
}

// ——— Niveau 5 : document ———
/** Une note du document et sa phrase à un trou. */
interface Line {
  readonly note: string;
  readonly verb: string;
  readonly before: string;
  readonly after: string;
  readonly accepted: readonly string[];
}
const line = (note: string, verb: string, [before, after]: readonly [string, string], accepted: string[]): Line => ({
  note,
  verb,
  before,
  after,
  accepted,
});

/** Habillage d’un document : titre, consigne, indice et les deux étapes propres à la notion. */
interface Sheet {
  readonly title: string;
  readonly prompt: string;
  readonly hint: string;
  readonly how: readonly [string, string];
}

/** Une phrase de chaque groupe : les quatre cas sont toujours présents, dans un ordre variable. */
function documentTask(rng: Rng, groups: readonly (readonly Line[])[], sheet: Sheet): QuestionDraft {
  const { title, prompt, hint, how } = sheet;
  const lines = some(
    rng,
    groups.map((g) => rng.pick(g)),
    groups.length,
  );
  const parts = [
    ...lines.map((l, i) => `${i === 0 ? '' : `${at(lines, i - 1).after} `}${i + 1}. ${l.before}`),
    at(lines, lines.length - 1).after,
  ];
  return {
    prompt,
    figure: {
      kind: 'document',
      title,
      lines: lines.map((l) => `${l.note} (verbe : ${l.verb})`),
      credit: WRITTEN,
    },
    answer: { kind: 'cloze', parts, blanks: lines.map((l) => blank(...l.accepted)) },
    traps: [],
    hint,
    steps: [
      'Lis chaque note avant de compléter sa phrase.',
      ...how,
      `Écris dans l’ordre : **${lines.map((l) => at(l.accepted, 0)).join(' ; ')}**`,
    ],
  };
}

const pickLevel = (
  level: Level,
  rng: Rng,
  by: readonly [(rng: Rng) => QuestionDraft, ...((rng: Rng) => QuestionDraft)[]],
) => at(by, level - 1)(rng);

// ——— 1. might ———
const SURE = 'will dit une chose certaine : ici, rien n’est sûr.';
const WHY_BASE = 'Après un modal, garde la base verbale : sans to, sans -s.';
const WHY_NO_DOUBT = 'Cette phrase présente un fait habituel, pas une possibilité.';
const WHY_POLARITY = 'Vérifie le oui ou le non : not change le sens.';

const MIGHT_MEANINGS: readonly Meaning[] = (
  [
    ['Tom might come.', 'Tom viendra peut-être.', 'Tom viendra, c’est sûr.', 'Tom ne viendra pas, c’est sûr.'],
    ['It might snow.', 'Il neigera peut-être.', 'Il neigera, c’est sûr.', 'Il ne neigera pas, c’est sûr.'],
    ['Lisa might win.', 'Lisa gagnera peut-être.', 'Lisa gagnera, c’est sûr.', 'Lisa ne gagnera pas, c’est sûr.'],
    [
      'Emir might be ill.',
      'Emir est peut-être malade.',
      'Emir est malade, c’est sûr.',
      'Emir n’est pas malade, c’est sûr.',
    ],
  ] as const
).map(([l, right, sure, never]) =>
  means(l, right, wrong(sure, SURE), wrong(never, 'Il n’y a pas de not, et might laisse un doute.')),
);
const MIGHT_NOT_MEANINGS: readonly Meaning[] = (
  [
    [
      'Maya might not come.',
      'Maya ne viendra peut-être pas.',
      'Maya ne viendra pas, c’est sûr.',
      'Maya viendra, c’est sûr.',
    ],
    ['It might not rain.', 'Il ne pleuvra peut-être pas.', 'Il ne pleuvra pas, c’est sûr.', 'Il pleuvra, c’est sûr.'],
    ['Tom might not play.', 'Tom ne jouera peut-être pas.', 'Tom ne jouera pas, c’est sûr.', 'Tom jouera, c’est sûr.'],
  ] as const
).map(([l, right, never, sure]) =>
  means(l, right, wrong(never, 'might not laisse un doute : ce n’est pas certain.'), wrong(sure, WHY_POLARITY)),
);

const MIGHT_SCENES = [
  ['The sky is grey. It … later.', 'rain'],
  ['I’m not sure about Saturday. Tom … us.', 'join'],
  ['Maya is thinking about it. She … the club.', 'leave'],
  ['Nobody knows yet. Our team … the cup.', 'win'],
  ['Emir looks tired. He … early.', 'go'],
  ['I haven’t decided. I … at home.', 'stay'],
  ['The bus is often slow. Lisa … late.', 'arrive'],
  ['Ask Tom. He … the answer.', 'know'],
] as const;
const thirdForm = (base: string) => (base === 'go' ? 'goes' : `${base}s`);

const MIGHT_PICKS: readonly Pick4[] = MIGHT_SCENES.map(([l, base]) =>
  four(
    'Choisis la forme qui dit une possibilité incertaine',
    l,
    `might ${base}`,
    'Cherche le modal du doute, puis la **base verbale**.',
    wrong(`might ${thirdForm(base)}`, WHY_BASE),
    wrong(`might to ${base}`, WHY_BASE),
    wrong(`will ${base}`, SURE),
  ),
);

const MIGHT_WRITES: readonly Write[] = MIGHT_SCENES.map(([l, base]) => ({
  prompt: `Écris la possibilité avec might (verbe : ${base}) : « ${l} »`,
  accepted: [`might ${base}`],
  traps: [
    wrong(`might ${thirdForm(base)}`, WHY_BASE),
    wrong(`might to ${base}`, WHY_BASE),
    wrong(`will ${base}`, SURE),
    wrong(thirdForm(base), WHY_NO_DOUBT),
  ],
  rule: 'Place **might** devant le verbe donné.',
  check: 'Garde le verbe sans rien ajouter, même avec he ou she.',
}));

/** Niveau 4 : réécrire une phrase en Maybe ou Perhaps ; [phrase, sujets possibles, verbe, suite, négation]. */
const MIGHT_REWRITES = [
  ['Maybe Tom will miss the bus.', ['Tom', 'He'], 'miss', 'the bus', false],
  ['Perhaps Maya is at home.', ['Maya', 'She'], 'be', 'at home', false],
  ['Maybe Lisa knows the answer.', ['Lisa', 'She'], 'know', 'the answer', false],
  ['Perhaps Emir won’t come.', ['Emir', 'He'], 'come', '', true],
  ['Maybe it won’t rain.', ['It'], 'rain', '', true],
  ['Perhaps Tom has a cold.', ['Tom', 'He'], 'have', 'a cold', false],
  ['Maybe Maya won’t like this film.', ['Maya', 'She'], 'like', 'this film', true],
  ['Perhaps they are not ready.', ['They'], 'be', 'ready', true],
] as const;

const MIGHT_TRANSFORMS: readonly Write[] = MIGHT_REWRITES.map(([start, subjects, base, rest, neg]) => {
  const tail = rest ? ` ${rest}` : '';
  const groups = neg ? ['might not', 'mightn’t', 'may not'] : ['might', 'may'];
  const say = (group: string) => `${subjects[0]} ${group} ${base}${tail}`;
  return {
    prompt: `Transforme avec might, sans Maybe ni Perhaps : « ${start} »`,
    accepted: subjects.flatMap((who) => groups.map((g) => `${who} ${g} ${base}${tail}`)),
    traps: [
      wrong(say(neg ? 'might' : 'might not'), WHY_POLARITY),
      wrong(say(neg ? 'won’t' : 'will'), SURE),
      wrong(say(neg ? 'might not to' : 'might to'), WHY_BASE),
      ...(neg ? [wrong(say('don’t might'), 'La négation se place après might, sans don’t.')] : []),
    ],
    rule: neg ? 'Écris le sujet, puis **might** suivi de not.' : 'Écris le sujet, puis **might**.',
    check: 'Ajoute la base verbale, puis la fin de la phrase.',
  };
});

const will = (b: string) => [`will ${b}`, `’ll ${b}`];
const wont = (b: string) => [`won’t ${b}`, `will not ${b}`, `’ll not ${b}`];
const might = (b: string) => [`might ${b}`, `may ${b}`];
const mightNot = (b: string) => [`might not ${b}`, `mightn’t ${b}`, `may not ${b}`];

const MIGHT_DOC: readonly (readonly Line[])[] = [
  [
    line('Tom has his ticket and he has promised: yes, for sure.', 'come', ['Tom ', ' to the show.'], will('come')),
    line('The date is fixed and certain.', 'open', ['The new library ', ' on Monday.'], will('open')),
    line('Maya is sure of her choice: yes.', 'sing', ['Maya ', ' at the concert.'], will('sing')),
  ],
  [
    line('Lisa has already said no. It is certain.', 'play', ['Lisa ', ' on Saturday.'], wont('play')),
    line('The shop is closed all week, for sure.', 'sell', ['The shop ', ' anything this week.'], wont('sell')),
    line('Emir is abroad until June: no chance.', 'attend', ['Emir ', ' the May meeting.'], wont('attend')),
  ],
  [
    line('Dark clouds. Rain during the match? Perhaps.', 'rain', ['It ', ' during the match.'], might('rain')),
    line('Ana hasn’t decided: perhaps she will.', 'join', ['Ana ', ' the choir.'], might('join')),
    line('Leo is hesitating: it is possible.', 'bring', ['Leo ', ' a cake.'], might('bring')),
  ],
  [
    line(
      'Ben feels sick. Will he go on the trip? Perhaps not.',
      'travel',
      ['Ben ', ' with the class.'],
      mightNot('travel'),
    ),
    line(
      'The paint is slow to dry. Ready in time? Perhaps not.',
      'be',
      ['The poster ', ' ready in time.'],
      mightNot('be'),
    ),
    line('Zoe is very busy. A reply tonight? Perhaps not.', 'answer', ['Zoe ', ' tonight.'], mightNot('answer')),
  ],
];

const mightSkill: Skill = {
  id: 'a3-might',
  title: 'Dire une possibilité : might',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      '**Might** dit une possibilité, au présent ou pour l’avenir, quand tu n’es pas sûr.',
      'Ajoute la **base verbale** : She might call.',
      'La négation est might not, ou mightn’t.',
    ],
    source: reference('might et mightn’t', '« may and might », « Probability »'),
    sources: [PROG, 'bc-may-might', 'bc-probability', 'bc-modals-deduction', 'bc-conditionals-first-second'],
  },
  sens: [
    sens(
      'usage',
      'Avec might, tu parles d’une chose présente ou future dont tu n’es pas sûr.',
      'bc-may-might',
      'We use might when we are not sure about something in the present or future:',
    ),
  ],
  generate: (rng, level: Level) =>
    pickLevel(level, rng, [
      (r) =>
        meaning(
          r,
          [...MIGHT_MEANINGS, ...MIGHT_NOT_MEANINGS],
          'Un des mots marque le doute. Vérifie aussi s’il y a not.',
          'Observe **might** : il dit un doute. Vérifie ensuite la présence de not.',
        ),
      (r) => pickForm(r, MIGHT_PICKS, 'Rien n’est certain ici. Vérifie aussi la forme du verbe.'),
      (r) => write(r, MIGHT_WRITES, 'Pense au modal du doute, puis à la forme du verbe qui le suit.'),
      (r) =>
        write(r, MIGHT_TRANSFORMS, 'Le premier mot exprime le doute : un modal le remplace. Garde le oui ou le non.'),
      (r) =>
        documentTask(r, MIGHT_DOC, {
          title: 'Plans for the week',
          prompt: 'Entraînement brevet. Complète chaque phrase avec will ou might, à la forme affirmative ou négative.',
          hint: 'Demande-toi pour chaque note : est-ce certain ? Est-ce oui ou non ?',
          how: [
            'Choisis **will** si c’est certain, **might** si un doute reste.',
            'Ajoute not quand la note dit non, puis la base verbale.',
          ],
        }),
    ]),
};

// ——— 2. ought to ———
const WHY_OUGHT_TO = 'ought garde toujours to avant la base verbale.';
const WHY_OUGHT_S = 'ought ne prend jamais de -s, même avec he ou she.';
const WHY_OUGHT_BASE = 'Après ought to, écris la base verbale, sans -s ni -ing.';

const OUGHT_MEANINGS: readonly Meaning[] = (
  [
    ['You ought to rest.', 'Il est conseillé de te reposer.', 'Tu sais te reposer.', 'Tu as déjà pris du repos.'],
    ['He ought to apologise.', 'Il est conseillé qu’il s’excuse.', 'Il sait s’excuser.', 'Il s’est déjà excusé.'],
    [
      'We ought to leave now.',
      'Il est conseillé de partir maintenant.',
      'Nous savons partir.',
      'Le départ a déjà eu lieu.',
    ],
    [
      'Lisa ought to see a doctor.',
      'Il est conseillé à Lisa de voir un médecin.',
      'Lisa sait soigner les gens.',
      'Lisa a déjà vu un médecin.',
    ],
    ['You ought not to shout.', 'Il est déconseillé de crier.', 'Tu ne sais pas crier.', 'Tu n’as pas crié.'],
    [
      'He ought not to go alone.',
      'Il est déconseillé qu’il y aille seul.',
      'Il ne sait pas y aller seul.',
      'Il n’y est pas allé seul.',
    ],
    [
      'They ought not to wait.',
      'Il leur est déconseillé d’attendre.',
      'Ils ne savent pas attendre.',
      'Ils n’ont pas attendu.',
    ],
  ] as const
).map(([l, right, able, done]) =>
  means(
    l,
    right,
    wrong(able, 'ought to donne un conseil ; il ne parle pas d’une capacité.'),
    wrong(done, 'ought to ne raconte pas un fait passé.'),
  ),
);

const OUGHT_SCENES = [
  ['You look exhausted. You …', 'rest'],
  ['The test is tomorrow. Tom …', 'revise'],
  ['It is cold outside. Lisa …', 'wear a coat'],
  ['Your room is a mess. You …', 'tidy it'],
  ['Emir has a headache. He …', 'drink water'],
  ['Grandma misses us. We …', 'call her'],
  ['Maya is always late. She …', 'leave earlier'],
  ['The plants are dry. We …', 'water them'],
] as const;
/** Erreur typique : -s ajouté au seul verbe (tidy → tidies). */
const withS = (phrase: string) => phrase.replace(/^\S+/, (verb) => (verb === 'tidy' ? 'tidies' : `${verb}s`));

const OUGHT_PICKS: readonly Pick4[] = OUGHT_SCENES.map(([l, base]) =>
  four(
    'Choisis la forme correcte pour donner ce conseil',
    l,
    `ought to ${base}`,
    'Garde **ought to** en entier, puis la **base verbale**.',
    wrong(`ought ${base}`, WHY_OUGHT_TO),
    wrong(`oughts to ${base}`, WHY_OUGHT_S),
    wrong(`ought to ${withS(base)}`, WHY_OUGHT_BASE),
  ),
);

const OUGHT_WRITES: readonly Write[] = OUGHT_SCENES.map(([l, base]) => ({
  prompt: `Donne un conseil avec ought (verbe : ${base}) : « ${l} »`,
  accepted: [`ought to ${base}`],
  traps: [
    wrong(`ought ${base}`, WHY_OUGHT_TO),
    wrong(`oughts to ${base}`, WHY_OUGHT_S),
    wrong(`ought to ${withS(base)}`, WHY_OUGHT_BASE),
    wrong(`must ${base}`, 'must dit une obligation : on demande ici ought.'),
  ],
  rule: 'Écris **ought**, puis le petit mot qui l’accompagne toujours.',
  check: 'Termine par la base verbale, même avec he ou she.',
}));

/** Niveau 4 : passer de should à ought, avec des négations. */
const OUGHT_REWRITES = [
  [['You'], 'shout in the library', true],
  [['Tom', 'He'], 'eat so many sweets', true],
  [['We'], 'be late', true],
  [['Lisa', 'She'], 'stay up so late', true],
  [['They'], 'leave their bags here', true],
  [['Emir', 'He'], 'ride without a helmet', true],
  [['Maya', 'She'], 'thank her coach', false],
  [['You'], 'be more careful', false],
] as const;

const OUGHT_TRANSFORMS: readonly Write[] = OUGHT_REWRITES.map(([subjects, rest, neg]) => {
  const start = `${subjects[0]} ${neg ? 'shouldn’t' : 'should'} ${rest}.`;
  const groups = neg ? ['ought not to', 'oughtn’t to'] : ['ought to'];
  const say = (group: string) => `${subjects[0]} ${group} ${rest}`;
  return {
    prompt: `Transforme avec ought, en gardant le même conseil : « ${start} »`,
    accepted: subjects.flatMap((who) => groups.map((g) => `${who} ${g} ${rest}`)),
    traps: neg
      ? [
          wrong(say('ought to'), WHY_POLARITY),
          wrong(say('ought to not'), 'Place not avant to : la négation s’écrit ought not to.'),
          wrong(say('ought not'), WHY_OUGHT_TO),
          wrong(say('don’t ought to'), 'ought n’a pas besoin de don’t : ajoute not après ought.'),
        ]
      : [
          wrong(say('ought not to'), WHY_POLARITY),
          wrong(say('ought'), WHY_OUGHT_TO),
          wrong(say('oughts to'), WHY_OUGHT_S),
        ],
    rule: neg ? 'Place not juste après **ought**, avant to.' : 'Remplace should par **ought** suivi de to.',
    check: 'Recopie ensuite le sujet, le verbe et la fin.',
  };
});

const ought = (v: string) => [`ought to ${v}`];
const oughtNot = (v: string) => [`ought not to ${v}`, `oughtn’t to ${v}`];

const OUGHT_DOC: readonly (readonly Line[])[] = [
  [
    line('Tom has a big match tomorrow and he is tired.', 'go', ['Tom ', ' to bed early.'], ought('go')),
    line('Maya cannot understand the lesson.', 'ask', ['Maya ', ' her teacher.'], ought('ask')),
  ],
  [
    line('Lisa has lost her voice.', 'shout', ['Lisa ', ' at the game.'], oughtNot('shout')),
    line('The ice on the lake is very thin.', 'walk', ['You ', ' on it.'], oughtNot('walk')),
  ],
  [
    line('Emir borrowed a book weeks ago.', 'return', ['He ', ' it now.'], ought('return')),
    line('Our classroom bin is full.', 'empty', ['We ', ' it today.'], ought('empty')),
  ],
  [
    line('The sea is very rough today.', 'swim', ['Ben ', ' today.'], oughtNot('swim')),
    line('This message may be a trick.', 'open', ['You ', ' the link.'], oughtNot('open')),
  ],
];

const oughtSkill: Skill = {
  id: 'a3-ought-to',
  title: 'Conseiller : ought to',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      '**Ought to** donne un conseil, comme should : You ought to sleep more.',
      'Il est suivi de la **base verbale** et ne prend jamais de -s.',
      'La négation s’écrit ought not to.',
    ],
    source: reference('ought to et ought not to', '« Suggestions and obligations »'),
    sources: [PROG, 'bc-suggestions-obligations'],
  },
  sens: [
    sens(
      'usage',
      'Avec ought to ou should, tu donnes un conseil plutôt qu’une obligation.',
      'bc-suggestions-obligations',
      'Generally, should and ought to express advice rather than obligation.',
    ),
  ],
  generate: (rng, level: Level) =>
    pickLevel(level, rng, [
      (r) =>
        meaning(
          r,
          OUGHT_MEANINGS,
          'Ce modal sert-il à conseiller, à dire un savoir-faire ou à raconter ?',
          'Retiens que **ought to** conseille et que not le fait déconseiller.',
        ),
      (r) => pickForm(r, OUGHT_PICKS, 'Vérifie les trois morceaux : le modal, le petit mot, le verbe.'),
      (r) => write(r, OUGHT_WRITES, 'Ce modal garde un petit mot avant le verbe. Lequel ?'),
      (r) => write(r, OUGHT_TRANSFORMS, 'Vérifie si le conseil dit oui ou non. Où se place alors not ?'),
      (r) =>
        documentTask(r, OUGHT_DOC, {
          title: 'Advice corner',
          prompt: 'Entraînement brevet. Donne un conseil adapté avec ought, à la forme affirmative ou négative.',
          hint: 'Pour chaque situation, demande-toi : faut-il conseiller ou déconseiller cette action ?',
          how: [
            'Observe si l’action aide la personne ou lui nuit.',
            'Écris **ought to** pour conseiller, ought not to pour déconseiller.',
          ],
        }),
    ]),
};

// ——— 3 et 4. be able to, be allowed to ———
type Tense = 'present' | 'past' | 'future';
type Who = 'I' | 'one' | 'many';
type Expression = 'able' | 'allowed';

const BE: Readonly<Record<'present' | 'past', Readonly<Record<Who, string>>>> = {
  present: { I: 'am', one: 'is', many: 'are' },
  past: { I: 'was', one: 'was', many: 'were' },
};
const SHORT: Readonly<Record<Who, string>> = { I: '’m', one: '’s', many: '’re' };

/** Formes justes de « be able to » ou « be allowed to » ; la première est la forme longue de référence. */
export function beForms(word: Expression, who: Who, tense: Tense, neg: boolean, verb: string): string[] {
  const tail = `${word} to ${verb}`;
  if (tense === 'future') {
    return (neg ? ['will not be', 'won’t be', '’ll not be'] : ['will be', '’ll be']).map((b) => `${b} ${tail}`);
  }
  const be = BE[tense][who];
  const short = tense === 'present' ? [SHORT[who]] : [];
  const heads = neg ? [`${be}n’t`, `${be} not`, ...short.map((x) => `${x} not`)] : [be, ...short];
  // « amn’t » n’existe pas.
  return heads.filter((h) => h !== 'amn’t').map((h) => `${h} ${tail}`);
}

/** Cas : sujet, accord, verbe, temps, négation, phrase avec « … » à la place du groupe. */
interface BeCase {
  readonly who: Who;
  readonly verb: string;
  readonly sentence: string;
  readonly tense: Tense;
  readonly neg: boolean;
}
const be = (who: Who, verb: string, sentence: string, tense: Tense = 'present', neg = false): BeCase => ({
  who,
  verb,
  sentence,
  tense,
  neg,
});

const ABLE_NOW: readonly BeCase[] = [
  be('one', 'cook', 'Maya …'),
  be('many', 'swim', 'The twins …'),
  be('one', 'ride a horse', 'Tom …'),
  be('I', 'play chess', 'I …'),
  be('many', 'read music', 'We …'),
  be('one', 'speak Italian', 'Lisa …'),
  be('many', 'repair bikes', 'My parents …'),
  be('one', 'type fast', 'Emir …'),
];
const ABLE_TIMES: readonly BeCase[] = [
  be('one', 'finish', 'Yesterday, Tom … his model.', 'past', true),
  be('many', 'reach', 'Last week, the climbers … the top.', 'past'),
  be('one', 'fix', 'Last night, Lisa … the computer.', 'past'),
  be('many', 'sleep', 'Last night, we … because of the storm.', 'past', true),
  be('one', 'drive', 'In a few years, Maya … a car.', 'future'),
  be('many', 'visit', 'Next month, they … us, sadly.', 'future', true),
  be('I', 'join', 'Tomorrow, I … you, sorry.', 'future', true),
  be('many', 'see', 'Soon, you … the results.', 'future'),
];
const ALLOWED_NOW: readonly BeCase[] = [
  be('many', 'use tablets', 'Pupils …'),
  be('one', 'stay up late', 'Tom …'),
  be('I', 'walk home alone', 'I …'),
  be('many', 'eat in the garden', 'We …'),
  be('one', 'borrow three books', 'Lisa …'),
  be('many', 'wear trainers', 'The players …'),
  be('one', 'invite a friend', 'Maya …'),
  be('many', 'take photos', 'Visitors …'),
];
const ALLOWED_TIMES: readonly BeCase[] = [
  be('many', 'go', 'Last year, beginners … on the red slope.', 'past', true),
  be('one', 'leave', 'Yesterday, Emir … class early for the dentist.', 'past'),
  be('many', 'enter', 'Last Sunday, we … the museum for free.', 'past'),
  be('one', 'drive', 'In 2020, my cousin was a child: she … a car.', 'past', true),
  be('many', 'bring', 'Next term, pupils … their bikes inside. It is a new ban.', 'future', true),
  be('one', 'choose', 'Tomorrow, Maya … the film: it is her birthday treat.', 'future'),
  be('I', 'use', 'Next week, I … my phone: it is part of my punishment.', 'future', true),
  be('many', 'camp', 'Next summer, you … here: the new rule permits it.', 'future'),
];

const TENSE_RULE: Readonly<Record<Tense, string>> = {
  present: 'Mets **be** au présent, accordé avec le sujet : am, is ou are.',
  past: 'Repère le moment passé : be devient was ou were.',
  future: 'Repère le moment à venir : mets will devant be.',
};
const MEANING_OF: Readonly<Record<Expression, string>> = { able: 'la capacité', allowed: 'la permission' };
const NAME_OF: Readonly<Record<Expression, string>> = { able: 'be able to', allowed: 'be allowed to' };

function beTraps(word: Expression, c: BeCase): Wrong[] {
  const good = `${word} to ${c.verb}`;
  const not = c.neg ? ' not' : '';
  const head = c.tense === 'future' ? `will${not} be` : `${BE[c.tense][c.who]}${not}`;
  const other: Expression = word === 'able' ? 'allowed' : 'able';
  const tenses = (['present', 'past', 'future'] as const).filter((t) => t !== c.tense);
  return [
    ...tenses.map((t) =>
      wrong(at(beForms(word, c.who, t, c.neg, c.verb), 0), 'Le verbe be ne suit pas le moment de la phrase.'),
    ),
    wrong(at(beForms(word, c.who, c.tense, !c.neg, c.verb), 0), WHY_POLARITY),
    wrong(`${head} ${word} ${c.verb}`, 'N’oublie pas to avant la base verbale.'),
    wrong(`${head} to ${c.verb}`, `Sans ${word}, on perd le sens de ${MEANING_OF[word]}.`),
    wrong(`${head} ${other} to ${c.verb}`, `Ici, on demande ${MEANING_OF[word]} : prends ${NAME_OF[word]}.`),
    wrong(`can${not} ${good}`, 'can ne se place pas devant able ou allowed : utilise be.'),
  ];
}

function beWrite(word: Expression, c: BeCase, prompt: string): Write {
  return {
    prompt,
    accepted: beForms(word, c.who, c.tense, c.neg, c.verb),
    traps: beTraps(word, c),
    rule: TENSE_RULE[c.tense],
    check: c.neg
      ? `Ajoute not, puis écris ${word}, to et la base verbale.`
      : `Écris ensuite ${word}, to et la base verbale.`,
  };
}

const presentWrites = (word: Expression, list: readonly BeCase[]) =>
  list.map((c) =>
    beWrite(
      word,
      c,
      `Remplace can par ${NAME_OF[word]} : « ${c.sentence.replace('…', `can ${c.verb}.`)} » → « ${c.sentence} »`,
    ),
  );
const timedWrites = (word: Expression, list: readonly BeCase[]) =>
  list.map((c) =>
    beWrite(
      word,
      c,
      `Complète avec ${NAME_OF[word]}, au prétérit ou avec will (verbe : ${c.neg ? 'not ' : ''}${c.verb}) : « ${c.sentence} »`,
    ),
  );

function bePicks(word: Expression, list: readonly BeCase[]): Pick4[] {
  return list.map((c) => {
    const good = at(beForms(word, c.who, 'present', false, c.verb), 0);
    const bad = c.who === 'one' ? 'are' : 'is';
    return four(
      `Choisis la forme correcte de ${NAME_OF[word]}`,
      c.sentence,
      good,
      TENSE_RULE.present,
      wrong(`${bad} ${word} to ${c.verb}`, 'Le verbe be ne s’accorde pas avec ce sujet.'),
      wrong(`${BE.present[c.who]} ${word} ${c.verb}`, 'N’oublie pas to avant la base verbale.'),
      wrong(`can ${word} to ${c.verb}`, 'can ne se place pas devant able ou allowed : utilise be.'),
    );
  });
}

const ABLE_MEANINGS: readonly Meaning[] = (
  [
    ['Maya is able to swim.', 'Maya sait nager.', 'Maya a la permission de nager.', 'Maya doit nager.'],
    ['Tom is able to cook.', 'Tom sait cuisiner.', 'Tom a la permission de cuisiner.', 'Tom doit cuisiner.'],
    [
      'We are able to help.',
      'Nous pouvons aider : nous en sommes capables.',
      'On nous permet d’aider.',
      'Nous devons aider.',
    ],
    ['Lisa is able to drive.', 'Lisa sait conduire.', 'Lisa a la permission de conduire.', 'Lisa doit conduire.'],
    [
      'Emir isn’t able to sing.',
      'Emir ne sait pas chanter.',
      'On interdit à Emir de chanter.',
      'Rien n’oblige Emir à chanter.',
    ],
    [
      'I’m not able to lift it.',
      'Je n’arrive pas à le soulever.',
      'On m’interdit de le soulever.',
      'Rien ne m’oblige à le soulever.',
    ],
    [
      'They aren’t able to come.',
      'Ils ne peuvent pas venir : c’est impossible pour eux.',
      'On leur interdit de venir.',
      'Rien ne les oblige à venir.',
    ],
  ] as const
).map(([l, right, permit, must]) =>
  means(
    l,
    right,
    wrong(permit, 'able parle de ce qu’on est capable de faire, pas d’une permission.'),
    wrong(must, 'able ne dit pas une obligation.'),
  ),
);
const ALLOWED_MEANINGS: readonly Meaning[] = (
  [
    ['Maya is allowed to swim.', 'Maya a la permission de nager.', 'Maya sait nager.', 'Maya doit nager.'],
    ['Tom is allowed to cook.', 'Tom a la permission de cuisiner.', 'Tom sait cuisiner.', 'Tom doit cuisiner.'],
    ['We are allowed to talk.', 'On nous permet de parler.', 'Nous savons parler.', 'Nous devons parler.'],
    [
      'Lisa is allowed to go out.',
      'Lisa a la permission de sortir.',
      'Lisa est capable de sortir.',
      'Lisa doit sortir.',
    ],
    [
      'Emir isn’t allowed to sing.',
      'On interdit à Emir de chanter.',
      'Emir ne sait pas chanter.',
      'Rien n’oblige Emir à chanter.',
    ],
    [
      'I’m not allowed to drive.',
      'Je n’ai pas la permission de conduire.',
      'Je ne sais pas conduire.',
      'Rien ne m’oblige à conduire.',
    ],
    [
      'They aren’t allowed to come.',
      'On leur interdit de venir.',
      'Ils ne sont pas capables de venir.',
      'Rien ne les oblige à venir.',
    ],
  ] as const
).map(([l, right, can, must]) =>
  means(
    l,
    right,
    wrong(can, 'allowed parle d’une permission, pas d’un savoir-faire.'),
    wrong(must, 'allowed ne dit pas une obligation.'),
  ),
);

/** Ligne de document : le temps et le oui ou non se déduisent de la note. */
const beLine = (word: Expression, note: string, c: BeCase): Line => {
  const [before = '', after = ''] = c.sentence.split('…');
  return line(note, c.verb, [before, after], beForms(word, c.who, c.tense, c.neg, c.verb));
};

const ABLE_DOC: readonly (readonly Line[])[] = [
  [
    beLine('able', 'Maya has had lessons: now she can.', be('one', 'swim', 'Today, Maya ….')),
    beLine('able', 'Tom has practised: now he can.', be('one', 'juggle', 'Today, Tom ….')),
  ],
  [
    beLine('able', 'The box was too heavy for Leo.', be('one', 'lift', 'Yesterday, Leo … it.', 'past', true)),
    beLine(
      'able',
      'The river was far too deep for the hikers.',
      be('many', 'cross', 'Yesterday, the hikers … the river.', 'past', true),
    ),
  ],
  [
    beLine(
      'able',
      'Success: the pupils solved the puzzle.',
      be('many', 'solve', 'Last Friday, the pupils … it.', 'past'),
    ),
    beLine('able', 'Success: Ana found her keys.', be('one', 'find', 'Last night, Ana … them.', 'past')),
  ],
  [
    beLine('able', 'Ben’s leg will still hurt.', be('one', 'run', 'Next week, Ben ….', 'future', true)),
    beLine(
      'able',
      'The new bridge will open: crossing will be possible.',
      be('many', 'walk', 'Next year, people … across.', 'future'),
    ),
  ],
];
const ALLOWED_DOC: readonly (readonly Line[])[] = [
  [
    beLine(
      'allowed',
      'Club rule today: phones stay in bags.',
      be('many', 'use', 'Today, members … phones in the club.', 'present', true),
    ),
    beLine(
      'allowed',
      'Pool rule today: running is forbidden.',
      be('many', 'run', 'Today, swimmers … near the pool.', 'present', true),
    ),
  ],
  [
    beLine(
      'allowed',
      'The librarian says yes to drinks of water today.',
      be('many', 'drink', 'Today, readers … water here.'),
    ),
    beLine('allowed', 'Zoe’s parents say yes today.', be('one', 'watch', 'Today, Zoe … TV.')),
  ],
  [
    beLine(
      'allowed',
      'Last year, the lab was closed to beginners.',
      be('many', 'enter', 'Last year, beginners … the lab.', 'past', true),
    ),
    beLine(
      'allowed',
      'Yesterday, the coach refused: Max was injured.',
      be('one', 'play', 'Yesterday, Max ….', 'past', true),
    ),
  ],
  [
    beLine(
      'allowed',
      'The new rule starts next month and permits bikes.',
      be('many', 'park', 'Next month, pupils … bikes in the yard.', 'future'),
    ),
    beLine(
      'allowed',
      'Next summer, Kate will be old enough: her parents agree.',
      be('one', 'travel', 'Next summer, Kate … with friends.', 'future'),
    ),
  ],
];

interface BeSkill {
  readonly id: string;
  readonly title: string;
  readonly word: Expression;
  readonly meanings: readonly Meaning[];
  readonly now: readonly BeCase[];
  readonly times: readonly BeCase[];
  readonly doc: readonly (readonly Line[])[];
  readonly lesson: Skill['lesson'];
  readonly sens: NonNullable<Skill['sens']>;
}

function beSkill(d: BeSkill): Skill {
  const { word } = d;
  return {
    id: d.id,
    title: d.title,
    levels: 5,
    version: 1,
    lesson: d.lesson,
    sens: d.sens,
    generate: (rng, level: Level) =>
      pickLevel(level, rng, [
        (r) =>
          meaning(
            r,
            d.meanings,
            'Cherche le mot placé après be : parle-t-il de savoir faire ou d’avoir le droit ?',
            `Lis **${NAME_OF[word]}** : il exprime ${MEANING_OF[word]}. Vérifie aussi la négation.`,
          ),
        (r) => pickForm(r, bePicks(word, d.now), 'Accorde le premier verbe avec le sujet, puis vérifie la suite.'),
        (r) =>
          write(
            r,
            presentWrites(word, d.now),
            'L’expression commence par be, accordé avec le sujet. Elle finit par to.',
          ),
        (r) =>
          write(r, timedWrites(word, d.times), 'Cherche les mots de temps : ils disent quelle forme de be employer.'),
        (r) =>
          documentTask(r, d.doc, {
            title: word === 'able' ? 'What they can do' : 'Rules and permissions',
            prompt: `Entraînement brevet. Complète avec ${NAME_OF[word]}, oui ou non : présent pour aujourd’hui, prétérit pour le passé, will pour l’avenir.`,
            hint: 'Repère pour chaque phrase le moment, puis demande-toi si c’est oui ou non.',
            how: [
              'Choisis la forme de **be** selon le moment : présent, passé ou will.',
              `Lis la note pour décider oui ou non, puis ajoute ${word} to et le verbe.`,
            ],
          }),
      ]),
  };
}

const ableSkill = beSkill({
  id: 'a3-be-able-to',
  title: 'Dire la capacité : be able to',
  word: 'able',
  meanings: ABLE_MEANINGS,
  now: ABLE_NOW,
  times: ABLE_TIMES,
  doc: ABLE_DOC,
  lesson: {
    memo: [
      '**Be able to** dit la capacité : accorde be, puis ajoute able to et la **base verbale**.',
      'Au passé, was able to ou were able to dit une réussite à un moment précis.',
      'Pour l’avenir, écris will be able to : You will be able to vote.',
    ],
    source: reference('be able to', '« can and could », « Past ability »'),
    sources: [PROG, 'bc-can-could', 'bc-past-ability', 'bc-modals-deduction', 'bc-conditionals-first-second'],
  },
  sens: [
    sens(
      'usage',
      'Avec was able to, tu racontes qu’une personne a réussi une chose à un moment précis du passé.',
      'bc-past-ability',
      'When we talk about achieving something on a specific occasion in the past, we use was/were able to (= had the ability to)',
    ),
  ],
});

const allowedSkill = beSkill({
  id: 'a3-be-allowed-to',
  title: 'Dire la permission : be allowed to',
  word: 'allowed',
  meanings: ALLOWED_MEANINGS,
  now: ALLOWED_NOW,
  times: ALLOWED_TIMES,
  doc: ALLOWED_DOC,
  lesson: {
    memo: [
      '**Be allowed to** dit qu’on a la permission : accorde be, puis ajoute allowed to et la **base verbale**.',
      'Avec not, c’est interdit : We aren’t allowed to shout.',
      'Change be selon le moment : was, were ou will be.',
    ],
    source: reference('be allowed to', '« Verbs followed by the infinitive », « Permission and obligation »'),
    sources: [PROG, 'bc-verbs-infinitive', 'bc-modals-permission'],
  },
  sens: [
    sens(
      'usage',
      'Avec be allowed to, tu peux raconter qu’on t’a permis d’entrer gratuitement quelque part.',
      'bc-verbs-infinitive',
      'We were allowed to go in free at the weekend.',
    ),
  ],
});

// ——— 5. must ou have to ———
type Duty = 'ban' | 'free' | 'pastDuty' | 'pastFree' | 'duty';
const DUTY_FR: Readonly<Record<Duty, string>> = {
  ban: 'C’est interdit',
  free: 'Ce n’est pas obligatoire aujourd’hui',
  pastDuty: 'C’était obligatoire hier',
  pastFree: 'Ce n’était pas obligatoire hier',
  duty: 'C’est obligatoire aujourd’hui',
};
const DUTY_RULE: Readonly<Record<Duty, string>> = {
  ban: 'Pour interdire, choisis **mustn’t** suivi de la base verbale.',
  free: 'Pour dire « pas obligé », choisis don’t ou doesn’t avec **have to**.',
  pastDuty: 'Pour une obligation passée, utilise had to : must n’a pas ce passé.',
  pastFree: 'Pour « pas obligé » hier, utilise didn’t avec **have to**.',
  duty: 'Pour obliger, prends **must** ou **have to** (has to avec he, she, it).',
};

/** Formes justes ; `one` : sujet singulier à la 3e personne. */
export function dutyForms(duty: Duty, one: boolean, verb: string): string[] {
  if (duty === 'ban') return [`mustn’t ${verb}`, `must not ${verb}`];
  if (duty === 'free') {
    const aux = one ? ['doesn’t', 'does not'] : ['don’t', 'do not'];
    const got = one ? ['hasn’t', 'has not'] : ['haven’t', 'have not'];
    return [...aux.map((a) => `${a} have to ${verb}`), ...got.map((g) => `${g} got to ${verb}`)];
  }
  if (duty === 'pastDuty') return [`had to ${verb}`];
  if (duty === 'pastFree') return [`didn’t have to ${verb}`, `did not have to ${verb}`];
  const have = one ? 'has' : 'have';
  const got = one ? ['has got to', '’s got to'] : ['have got to', '’ve got to'];
  return [`${have} to ${verb}`, `must ${verb}`, ...got.map((g) => `${g} ${verb}`)];
}

const WHY_BAN = 'mustn’t interdit, tandis que don’t have to laisse le choix.';
const WHY_FREE = 'Pas obligé ne veut pas dire interdit.';
const WHY_NOW = 'La forme ne correspond pas au moment demandé.';
const WHY_THIRD = 'Avec he, she, it, have devient has et do devient does ; must ne change pas.';

function dutyTraps(duty: Duty, one: boolean, verb: string): Wrong[] {
  const w = (text: string, why: string) => wrong(`${text} ${verb}`, why);
  const free = one ? 'doesn’t have to' : 'don’t have to';
  if (duty === 'ban') return [w(free, WHY_BAN), w('mustn’t to', WHY_BASE), w('don’t must', 'must se nie avec not.')];
  if (duty === 'free')
    return [
      w('mustn’t', WHY_FREE),
      w(one ? 'don’t have to' : 'doesn’t have to', WHY_THIRD),
      w('didn’t have to', WHY_NOW),
    ];
  if (duty === 'pastDuty')
    return [w('must', WHY_NOW), w('musted', 'must n’a pas de forme en -ed.'), w('have to', WHY_NOW)];
  if (duty === 'pastFree')
    return [w(free, WHY_NOW), w('mustn’t', WHY_FREE), w('didn’t had to', 'Après didn’t, écris have.')];
  return [
    w(one ? 'have to' : 'has to', WHY_THIRD),
    w('must to', WHY_BASE),
    w('had to', WHY_NOW),
    w(free, 'Cette forme dit qu’on n’est pas obligé.'),
  ];
}

/** [phrase interdite, phrase au choix, phrase obligatoire], avec le verbe français élidé si besoin. */
const DUTY_MEANINGS: readonly Meaning[] = [
  ...(
    [
      ['You mustn’t run.', 'de courir'],
      ['You mustn’t shout.', 'de crier'],
      ['You mustn’t smoke here.', 'de fumer ici'],
    ] as const
  ).map(([l, to]) =>
    means(
      l,
      `Il est interdit ${to}.`,
      wrong(`Il n’est pas obligatoire ${to}.`, WHY_BAN),
      wrong(`Il est obligatoire ${to}.`, 'Le not renverse le sens de must.'),
    ),
  ),
  ...(
    [
      ['You don’t have to come.', 'de venir'],
      ['You don’t have to pay.', 'de payer'],
      ['You don’t have to wait.', 'd’attendre'],
    ] as const
  ).map(([l, to]) =>
    means(
      l,
      `Il n’est pas obligatoire ${to}.`,
      wrong(`Il est interdit ${to}.`, WHY_FREE),
      wrong(`Il est obligatoire ${to}.`, 'don’t have to enlève l’obligation.'),
    ),
  ),
  ...(
    [
      ['You have to listen.', 'd’écouter'],
      ['You must stop.', 'de s’arrêter'],
      ['You have to help.', 'd’aider'],
    ] as const
  ).map(([l, to]) =>
    means(
      l,
      `Il est obligatoire ${to}.`,
      wrong(`Il est interdit ${to}.`, 'Il n’y a pas de not : rien n’est interdit.'),
      wrong(`Il n’est pas obligatoire ${to}.`, 'Sans not, la phrase impose une action.'),
    ),
  ),
];

const DUTY_PICKS: readonly Pick4[] = [
  ...(
    [
      ['… here.', 'smoke'],
      ['… in the corridors.', 'run'],
      ['… this red button.', 'press'],
    ] as const
  ).map(([rest, verb]) =>
    four(
      'C’est interdit. Choisis la forme correcte',
      `You ${rest}`,
      `mustn’t ${verb}`,
      DUTY_RULE.ban,
      wrong(`don’t have to ${verb}`, WHY_BAN),
      wrong(`mustn’t to ${verb}`, WHY_BASE),
      wrong(`don’t must ${verb}`, 'must se nie avec not.'),
    ),
  ),
  ...(
    [
      ['She … early on Monday.', 'arrive'],
      ['She … to the coach.', 'listen'],
      ['She … a partner today.', 'choose'],
    ] as const
  ).map(([sentence, verb]) =>
    four(
      'C’est obligatoire pour elle. Choisis la forme correcte',
      sentence,
      `has to ${verb}`,
      'Remarque le sujet she : **have to** devient has to.',
      wrong(`have to ${verb}`, WHY_THIRD),
      wrong(`musts ${verb}`, 'must ne prend jamais de -s.'),
      wrong(`has ${verb}`, 'Entre has et le verbe, il manque to.'),
    ),
  ),
  ...(
    [
      ['Yesterday, we … for an hour.', 'wait'],
      ['Last night, we … home.', 'walk'],
      ['Last Friday, we … to a long speech.', 'listen'],
    ] as const
  ).map(([sentence, verb]) =>
    four(
      'C’était obligatoire hier. Choisis la forme correcte',
      sentence,
      `had to ${verb}`,
      DUTY_RULE.pastDuty,
      wrong(`musted ${verb}`, 'must n’a pas de forme en -ed.'),
      wrong(`must ${verb}`, WHY_NOW),
      wrong(`had ${verb}`, 'Entre had et le verbe, il manque to.'),
    ),
  ),
];

const DUTY_SIMPLE = [
  ['Tom', true, 'wear a helmet'],
  ['Lisa', true, 'feed the cat'],
  ['We', false, 'tidy the lab'],
  ['The players', false, 'arrive early'],
  ['Maya', true, 'take the bus'],
  ['Pupils', false, 'show their cards'],
  ['Emir', true, 'practise every day'],
  ['You', false, 'switch off the lights'],
] as const;

const DUTY_WRITES: readonly Write[] = DUTY_SIMPLE.map(([who, one, verb]) => ({
  prompt: `Écris l’obligation avec have to, au présent (verbe : ${verb}) : « ${who} … »`,
  accepted: dutyForms('duty', one, verb).filter((f) => !f.startsWith('must')),
  traps: dutyTraps('duty', one, verb),
  rule: 'Choisis have ou has selon le sujet.',
  check: 'Garde to avant la base verbale.',
}));

const DUTY_MIXED: readonly (readonly [Duty, string, boolean, string])[] = [
  ['ban', 'You', false, 'touch the paintings'],
  ['ban', 'Visitors', false, 'feed the animals'],
  ['free', 'Tom', true, 'get up early'],
  ['free', 'We', false, 'wear a uniform'],
  ['pastDuty', 'Lisa', true, 'walk home'],
  ['pastDuty', 'They', false, 'repeat the test'],
  ['pastFree', 'Emir', true, 'pay'],
  ['pastFree', 'We', false, 'queue'],
];

const DUTY_TRANSFORMS: readonly Write[] = DUTY_MIXED.map(([duty, who, one, verb]) => ({
  prompt: `${DUTY_FR[duty]}. Complète avec must ou have to (verbe : ${verb}) : « ${who} … »`,
  accepted: dutyForms(duty, one, verb),
  traps: dutyTraps(duty, one, verb),
  rule: DUTY_RULE[duty],
  check: 'Vérifie le sujet et garde la base verbale à la fin.',
}));

const dutyLine = (note: string, duty: Duty, one: boolean, verb: string, around: readonly [string, string]) =>
  line(note, verb, around, dutyForms(duty, one, verb));

const DUTY_DOC: readonly (readonly Line[])[] = [
  [
    dutyLine('The sign is clear: swimming is forbidden.', 'ban', false, 'swim', ['Visitors ', ' in the lake.']),
    dutyLine('Library rule: food is forbidden.', 'ban', false, 'eat', ['Readers ', ' here.']),
  ],
  [
    dutyLine('On Sundays, entry is free: a ticket is useless.', 'free', false, 'pay', ['On Sundays, visitors ', '.']),
    dutyLine('Tom’s school has no lessons on Saturdays: the alarm can stay off.', 'free', true, 'get up', [
      'On Saturdays, Tom ',
      ' early.',
    ]),
  ],
  [
    dutyLine('Yesterday, the lift was broken: no other way up.', 'pastDuty', false, 'take', [
      'Yesterday, we ',
      ' the stairs.',
    ]),
    dutyLine('Last night, the last bus left without Ana. Her only choice was walking.', 'pastDuty', true, 'walk', [
      'Last night, Ana ',
      ' home.',
    ]),
  ],
  [
    dutyLine('Safety rule today: a helmet is compulsory.', 'duty', false, 'wear', ['Cyclists ', ' a helmet.']),
    dutyLine('The coach demands it every week: no excuse for Max.', 'duty', true, 'train', ['Max ', ' on Fridays.']),
  ],
];

const dutySkill: Skill = {
  id: 'a3-must-have-to',
  title: 'Obligation et interdiction : must ou have to',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      '**Must** et **have to** disent une obligation ; have to vient souvent d’une règle extérieure.',
      '**Mustn’t** interdit, tandis que don’t have to veut dire « pas obligé ».',
      'Au passé, emploie had to ; avec he ou she, au présent, écris has to.',
    ],
    source: reference('les contraintes avec les modaux', '« Modals: permission and obligation »'),
    sources: [PROG, 'bc-modals-permission', 'bc-teens-obligation-advice', 'bc-modals-deduction'],
  },
  sens: [
    sens(
      'savais-tu',
      'Must s’emploie davantage dans les écrits soutenus, par exemple sur les avis écrits.',
      'bc-teens-obligation-advice',
      'Have to is more frequent in conversation; must is used more in formal writing, for example in written notices.',
    ),
  ],
  generate: (rng, level: Level) =>
    pickLevel(level, rng, [
      (r) =>
        meaning(
          r,
          DUTY_MEANINGS,
          'Cherche d’abord une négation, puis regarde le verbe qui la porte.',
          'Compare **mustn’t** (interdit), don’t have to (au choix) et must ou have to (obligé).',
        ),
      (r) => pickForm(r, DUTY_PICKS, 'Relis le début de la consigne : interdit, obligé, hier ou aujourd’hui ?'),
      (r) => write(r, DUTY_WRITES, 'Regarde le sujet : le premier petit mot change-t-il avec lui ?'),
      (r) =>
        write(
          r,
          DUTY_TRANSFORMS,
          'Le début de la consigne donne le sens et le moment. Interdit diffère de pas obligé.',
        ),
      (r) =>
        documentTask(r, DUTY_DOC, {
          title: 'Rules around town',
          prompt:
            'Entraînement brevet. Complète avec must ou have to : obligation, interdiction ou absence d’obligation.',
          hint: 'Pour chaque note, cherche : interdit, obligé ou libre ? Hier ou maintenant ?',
          how: [
            'Choisis **mustn’t** pour interdire, don’t ou doesn’t have to pour « pas obligé ».',
            'Garde had to pour hier ; accorde has to avec une seule personne.',
          ],
        }),
    ]),
};

export const ENGLISH_MODALITY_3E_CHAPTER: Chapter = {
  id: 'a3-modalite',
  subject: 'anglais',
  grade: '3e',
  domain: 'langue',
  title: 'Modalité',
  skills: [mightSkill, oughtSkill, ableSkill, allowedSkill, dutySkill],
};
