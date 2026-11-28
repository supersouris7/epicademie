import type { Chapter, Level, QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { at, de, some } from './temps.ts';
import { WRITTEN, dotted, dottedTraps } from './outils-5e.ts';
import { coin } from './futur.ts';
import { blank, qcm, reference4e, sens, typed } from './outils-4e.ts';

/**
 * Anglais 4e — « Modaux et pronoms » (lot an-4e-04, docs/adr/0034). Programme d’anglais du collège (arrêté du
 * 5 mai 2025) ; règles et formes : British Council (voir modaux-pronoms-4e-faits.ts).
 */
const PROG = 'anglais-college-2025';

interface Row {
  readonly before: string;
  readonly after: string;
  readonly accepted: readonly string[];
}
/** Texte à trous : une phrase numérotée par ligne. */
function numbered(rows: readonly Row[]) {
  const parts = [
    ...rows.map((r, i) => `${i === 0 ? '' : `${at(rows, i - 1).after} `}${i + 1}. ${r.before}`),
    at(rows, rows.length - 1).after,
  ];
  return { kind: 'cloze' as const, parts, blanks: rows.map((r) => blank(...r.accepted)) };
}
const answersOf = (rows: readonly Row[]) => rows.map((r) => at(r.accepted, 0)).join(' ; ');

// ——— 1. probabilité : can, may, must ———
type Degree = 'must' | 'may' | 'cant' | 'can';
const DEGREES: readonly Degree[] = ['must', 'may', 'cant', 'can'];
const MEANING: Readonly<Record<Degree, string>> = {
  must: 'On en est sûr.',
  may: 'C’est possible, sans certitude.',
  cant: 'C’est impossible.',
  can: 'Cela arrive parfois, en général.',
};
const MODAL: Readonly<Record<Degree, string>> = { must: 'must', may: 'may', cant: 'can’t', can: 'can' };
/** Saisies justes : might et could disent aussi le possible ; cannot s’écrit en un mot. */
const RIGHT: Readonly<Record<Degree, readonly string[]>> = {
  must: ['must'],
  may: ['may', 'might', 'could'],
  cant: ['can’t', 'cannot', 'can not', 'couldn’t', 'could not'],
  can: ['can'],
};
const TAG: Readonly<Record<Degree, string>> = {
  must: 'tu en es sûr',
  may: 'c’est peut-être le cas',
  cant: 'c’est impossible',
  can: 'cela arrive parfois, en général',
};
const RULE: Readonly<Record<Degree, string>> = {
  must: 'Une preuve rend la chose sûre : prends **must**.',
  may: 'Rien n’est certain pour ce fait précis : prends **may**.',
  cant: 'La chose ne peut pas être vraie : prends **can’t**.',
  can: 'On décrit ce qui arrive parfois : prends **can**.',
};
const WHY: Readonly<Record<Degree, string>> = {
  must: 'must dit que l’on est sûr : ce n’est pas le degré voulu.',
  may: 'may dit seulement un possible : ce n’est pas le degré voulu.',
  cant: 'can’t dit l’impossible : ce n’est pas le degré voulu.',
  can: 'can parle du possible en général, pas d’un fait précis incertain.',
};
const WHY_MODAL_BASE = 'Un modal ne prend pas de -s et précède la base verbale, sans to.';

interface Case {
  readonly degree: Degree;
  readonly clue: string;
  readonly who: string;
  /** Base verbale et suite. */
  readonly rest: string;
}
const kase = (degree: Degree, clue: string, who: string, rest: string): Case => ({ degree, clue, who, rest });
const CASES: Readonly<Record<Degree, readonly Case[]>> = {
  must: [
    kase('must', 'Maya hasn’t eaten all day.', 'She', 'be hungry'),
    kase('must', 'Tom has just run for an hour without a break.', 'He', 'be tired'),
    kase('must', 'Lisa’s coat and bag are here, and I can hear her voice.', 'She', 'be at home'),
    kase('must', 'It is pitch black outside and all the shops are closed.', 'It', 'be very late'),
    kase('must', 'Emir is shivering and wearing three jumpers.', 'He', 'be cold'),
    kase('must', 'The lights are on and someone is singing inside.', 'Someone', 'be in the house'),
  ],
  may: [
    kase('may', 'I don’t know where Tom is.', 'He', 'be at the library'),
    kase('may', 'Maya hasn’t decided yet about Saturday.', 'She', 'come with us'),
    kase('may', 'There are a few clouds: nobody knows what will happen.', 'It', 'rain this afternoon'),
    kase('may', 'Emir is not answering and I have no idea why.', 'He', 'be asleep'),
    kase('may', 'I am not sure whose bag this is.', 'It', 'be Lisa’s bag'),
    kase('may', 'The shop sometimes closes early; I haven’t checked today.', 'It', 'be closed now'),
  ],
  cant: [
    kase('cant', 'Lisa is in London all day, far from our school.', 'She', 'be in our classroom'),
    kase('cant', 'Tom has just eaten two huge pizzas.', 'He', 'be hungry'),
    kase('cant', 'Emir is only five years old.', 'He', 'be a teacher'),
    kase('cant', 'Maya is swimming in the pool right now.', 'She', 'be asleep'),
    kase('cant', 'It is noon and the sun is high in the sky.', 'It', 'be midnight'),
    kase('cant', 'My brother has never learnt Japanese: not one word.', 'He', 'be the Japanese teacher'),
  ],
  can: [
    kase('can', 'This happens some winters.', 'It', 'be very cold here'),
    kase('can', 'This happens to many visitors.', 'People', 'get lost in this town'),
    kase('can', 'It happens from time to time with that animal.', 'That dog', 'be noisy'),
    kase('can', 'This happens on some days in the mountains.', 'The weather', 'change quickly'),
    kase('can', 'This is true now and then for this road.', 'This road', 'be dangerous'),
    kase('can', 'It happens in some summers.', 'The park', 'be very crowded'),
  ],
};
const ALL_CASES = DEGREES.flatMap((d) => CASES[d]);
const say = (c: Case, modal: string) => `${c.who} ${modal} ${c.rest}.`;

function probaSpot(rng: Rng): QuestionDraft {
  const c = rng.pick(ALL_CASES);
  const sentence = say(c, MODAL[c.degree]);
  const others = some(
    rng,
    DEGREES.filter((d) => d !== c.degree),
    2,
  );
  return qcm(
    rng,
    `Choisis le sens de la phrase : « ${sentence} »`,
    MEANING[c.degree],
    others.map((d) => ({
      label: MEANING[d],
      why: `${MODAL[c.degree]} ne dit pas cela. Relis le degré de certitude.`,
    })),
    {
      hint: 'Regarde le petit mot placé avant le verbe : jusqu’où va la certitude ?',
      steps: [
        'Repère le modal, juste après le sujet.',
        `Retiens ce qu’il exprime : **${MODAL[c.degree]}**.`,
        `Choisis le sens : **${MEANING[c.degree]}**`,
      ],
    },
  );
}

function probaChoose(rng: Rng): QuestionDraft {
  const c = rng.pick(ALL_CASES);
  const good = say(c, MODAL[c.degree]);
  const wrong = (modal: string, why: string) => ({ label: say(c, modal), why });
  const byDegree: Readonly<Record<Degree, ReturnType<typeof wrong>[]>> = {
    must: [
      wrong('can’t', WHY.cant),
      wrong('mustn’t', 'mustn’t interdit : il ne dit pas ce que l’on devine.'),
      wrong('must to', WHY_MODAL_BASE),
    ],
    may: [wrong('must', WHY.must), wrong('can’t', WHY.cant), wrong('mays', WHY_MODAL_BASE)],
    cant: [
      wrong('must', WHY.must),
      wrong('mustn’t', 'mustn’t interdit : il ne dit pas l’impossible ici.'),
      wrong('can’t to', WHY_MODAL_BASE),
    ],
    can: [wrong('must', WHY.must), wrong('cans', WHY_MODAL_BASE), wrong('can to', WHY_MODAL_BASE)],
  };
  return qcm(rng, `Choisis la phrase qui suit l’indice : « ${c.clue} » (${TAG[c.degree]}).`, good, byDegree[c.degree], {
    hint: 'Compare l’indice et la force de chaque phrase. Vérifie aussi la forme.',
    steps: ['Lis l’indice et la précision entre parenthèses.', RULE[c.degree], `Choisis la phrase : **${good}**`],
  });
}

const probaTraps = (c: Case) => [
  ...DEGREES.filter((d) => d !== c.degree).map((d) => ({ text: MODAL[d], why: WHY[d] })),
  { text: `${MODAL[c.degree]} to`, why: WHY_MODAL_BASE },
  { text: `${MODAL[c.degree]}s`, why: WHY_MODAL_BASE },
  { text: 'mustn’t', why: 'mustn’t interdit : il ne dit pas ce que l’on devine.' },
];

function probaType(rng: Rng): QuestionDraft {
  const c = rng.pick(ALL_CASES);
  return typed(
    `Écris le modal qui convient (${TAG[c.degree]}) : « ${c.clue} ${c.who} … ${c.rest}. »`,
    RIGHT[c.degree],
    probaTraps(c),
    'La précision entre parenthèses donne la force. Quel modal a cette force ?',
    ['Lis la précision entre parenthèses.', RULE[c.degree], `Écris la réponse : **${MODAL[c.degree]}**`],
  );
}

interface Claim {
  /** Phrase de départ, qui dit la certitude en anglais. */
  readonly start: string;
  readonly degree: Degree;
  readonly who: string;
  readonly rest: string;
}
const claim = (degree: Degree, start: string, who: string, rest: string): Claim => ({ degree, start, who, rest });
const CLAIMS: readonly Claim[] = [
  claim('must', 'I’m sure Tom is at home.', 'Tom', 'be at home'),
  claim('must', 'I’m sure Lisa is tired.', 'Lisa', 'be tired'),
  claim('must', 'I’m sure Emir knows the answer.', 'Emir', 'know the answer'),
  claim('may', 'Perhaps Maya is in the garden.', 'Maya', 'be in the garden'),
  claim('may', 'Perhaps Tom will join us.', 'Tom', 'join us'),
  claim('may', 'Perhaps Lisa has a cold.', 'Lisa', 'have a cold'),
  claim('cant', 'It’s impossible that Emir is at school.', 'Emir', 'be at school'),
  claim('cant', 'It’s impossible that Maya is hungry.', 'Maya', 'be hungry'),
  claim('cant', 'It’s impossible that Tom knows my secret.', 'Tom', 'know my secret'),
  claim('can', 'Sometimes the sea is dangerous.', 'The sea', 'be dangerous'),
  claim('can', 'Sometimes dogs are noisy.', 'Dogs', 'be noisy'),
  claim('can', 'Sometimes the nights are cold.', 'The nights', 'be cold'),
];

const PRONOUNS: Readonly<Partial<Record<string, string>>> = { Tom: 'He', Emir: 'He', Lisa: 'She', Maya: 'She' };

function probaRewrite(rng: Rng): QuestionDraft {
  const c = rng.pick(CLAIMS);
  const sentence = (modal: string) => `${c.who} ${modal} ${c.rest}`;
  const answer = `${sentence(MODAL[c.degree])}.`;
  // Un prénom peut être repris par he ou she.
  const pronoun = PRONOUNS[c.who];
  const subjects = pronoun ? [c.who, pronoun] : [c.who];
  // « sometimes » peut rester après can : au début, avant ou après le modal, ou à la fin.
  const kept =
    c.degree === 'can'
      ? [
          `Sometimes ${sentence('can')}`,
          `Sometimes, ${sentence('can')}`,
          sentence('can sometimes'),
          sentence('sometimes can'),
          `${sentence('can')} sometimes`,
        ]
      : [];
  const right = subjects.flatMap((who) => RIGHT[c.degree].map((m) => `${who} ${m} ${c.rest}`));
  const traps = [
    ...DEGREES.filter((d) => d !== c.degree).map((d) => ({ text: sentence(MODAL[d]), why: WHY[d] })),
    { text: sentence(`${MODAL[c.degree]} to`), why: WHY_MODAL_BASE },
  ];
  return {
    prompt: `Transforme avec un seul modal (must, may ou can) à la forme qui convient : « ${c.start} »`,
    answer: { kind: 'text', accepted: dotted([...right, ...kept]) },
    traps: dottedTraps(traps),
    hint: 'Les premiers mots donnent la force. Remplace-les par un modal, puis garde la base verbale.',
    steps: [
      'Lis le début de la phrase : il dit la force de la certitude.',
      RULE[c.degree],
      `Écris la phrase : **${answer}**`,
    ],
  };
}

const NOTES: Readonly<Record<Degree, readonly (readonly [string, string, string])[]>> = {
  must: [
    ['Her coat is still warm and her shoes are here. I am certain.', 'She ', ' be near.'],
    ['There are fresh muddy prints at the door. I have no doubt.', 'The dog ', ' be inside.'],
    ['He yawns all the time after a very short night. It is obvious.', 'He ', ' be tired.'],
  ],
  may: [
    ['The shed door is open, but nobody knows who opened it.', 'It ', ' be the neighbour.'],
    ['Sam has not answered yet. I really don’t know why.', 'He ', ' be on the bus.'],
    ['The map is missing. Perhaps it is in the car, perhaps not.', 'It ', ' be in the car.'],
  ],
  cant: [
    ['Leo is in Dublin all day, very far from here.', 'Leo ', ' be the visitor.'],
    ['The cat is much too big for this tiny box.', 'The cat ', ' be in this box.'],
    ['The shop is locked, dark and completely empty.', 'The baker ', ' be in the shop.'],
  ],
  can: [
    ['General fact: some days, this lake has big waves.', 'The lake ', ' be rough.'],
    ['General fact: now and then, tourists get lost here.', 'Visitors ', ' get lost.'],
    ['General fact: in some months, the path is muddy.', 'The path ', ' be muddy.'],
  ],
};

function probaDocument(rng: Rng): QuestionDraft {
  const picked = rng.shuffle(DEGREES).map((d) => ({ degree: d, note: rng.pick(NOTES[d]) }));
  const rows: Row[] = picked.map((p) => ({ before: p.note[1], after: p.note[2], accepted: RIGHT[p.degree] }));
  return {
    prompt: 'Lis le carnet d’enquête. Complète chaque conclusion avec must, may, can’t ou can.',
    figure: {
      kind: 'document',
      title: 'Detective notes',
      lines: picked.map((p, i) => `${i + 1}. ${p.note[0]}`),
      credit: WRITTEN,
    },
    answer: numbered(rows),
    hint: 'Pour chaque indice, demande-toi : sûr, possible, impossible ou parfois ?',
    steps: [
      'Cherche d’abord la preuve certaine, puis ce qui est impossible.',
      'Mets **may** pour le doute et **can** pour le fait général.',
      `Retiens les réponses : **${answersOf(rows)}**`,
    ],
  };
}

const probability: Skill = {
  id: 'a4-probabilite',
  title: 'Deviner avec must, may, can',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      '**Must** : on est sûr ; **can’t** : c’est impossible.',
      '**May** : c’est possible, sans certitude ; **can** : cela arrive parfois, en général.',
      'Chaque modal est suivi de la **base verbale**.',
    ],
    source: reference4e('la probabilité avec les modaux', '« Probability », « Modals: deductions about the present »'),
    sources: [PROG, 'bc-probability', 'bc-modals-deduction'],
  },
  sens: [
    sens(
      'usage',
      'En anglais, ces verbes aident à deviner si une chose est vraie à partir des indices.',
      'bc-modals-deduction',
      'We can use modal verbs for deduction – guessing if something is true using the available information.',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return probaSpot(rng);
    if (level === 2) return probaChoose(rng);
    if (level === 3) return probaType(rng);
    if (level === 4) return probaRewrite(rng);
    return probaDocument(rng);
  },
};

// ——— 2. pronoms réfléchis ———
type Self = 'myself' | 'yourself' | 'himself' | 'herself' | 'itself' | 'ourselves' | 'yourselves' | 'themselves';
const SELVES: readonly Self[] = [
  'myself',
  'yourself',
  'himself',
  'herself',
  'itself',
  'ourselves',
  'yourselves',
  'themselves',
];
const OBJECT: Readonly<Record<Self, string>> = {
  myself: 'me',
  yourself: 'you',
  himself: 'him',
  herself: 'her',
  itself: 'it',
  ourselves: 'us',
  yourselves: 'you',
  themselves: 'them',
};
/** Formes fautives que l’on construit par analogie. */
const FAULTY: Readonly<Record<Self, string>> = {
  myself: 'meself',
  yourself: 'youself',
  himself: 'hisself',
  herself: 'sheself',
  itself: 'itsself',
  ourselves: 'ourself',
  yourselves: 'yourselfs',
  themselves: 'theirselves',
};
const GOES_WITH: Readonly<Record<Self, string>> = {
  myself: 'I',
  yourself: 'une seule personne à qui l’on parle',
  himself: 'he, un garçon ou un homme',
  herself: 'she, une fille ou une femme',
  itself: 'it, un animal ou une chose',
  ourselves: 'we, un groupe avec moi',
  yourselves: 'plusieurs personnes à qui l’on parle',
  themselves: 'they, plusieurs personnes',
};
interface Frame {
  readonly self: Self;
  readonly before: string;
  readonly after: string;
}
const frame = (self: Self, before: string, after = '.'): Frame => ({ self, before, after });
const FRAMES: readonly Frame[] = [
  frame('myself', 'I hurt', ' playing hockey.'),
  frame('myself', 'I taught', ' to cook.'),
  frame('myself', 'I introduced', ' to the new coach.'),
  frame('yourself', 'Tom, be careful: you will cut', '!'),
  frame('yourself', 'Maya, help', ' to some cake.'),
  frame('yourself', 'Lisa, did you hurt', '?'),
  frame('himself', 'Tom introduced', ' to the class.'),
  frame('himself', 'Emir taught', ' to play chess.'),
  frame('himself', 'My brother is cooking for', '.'),
  frame('herself', 'Maya introduced', ' to the team.'),
  frame('herself', 'Lisa hurt', ' yesterday.'),
  frame('herself', 'My sister is talking to', '.'),
  frame('itself', 'The computer can restart', '.'),
  frame('itself', 'The heater switches', ' off at night.'),
  frame('itself', 'The robot can switch', ' off.'),
  frame('ourselves', 'We enjoyed', ' at the party.'),
  frame('ourselves', 'Emir and I taught', ' to skate.'),
  frame('ourselves', 'My friends and I introduced', ' to the guide.'),
  frame('yourselves', 'Tom and Lisa, help', ' to some fruit!'),
  frame('yourselves', 'Boys, don’t hurt', '!'),
  frame('yourselves', 'Children, did you enjoy', ' at the zoo?'),
  frame('themselves', 'The players introduced', ' to the fans.'),
  frame('themselves', 'Tom and Maya hurt', ' on the ice.'),
  frame('themselves', 'My parents cooked for', '.'),
];
const gapped = (f: Frame) => `${f.before} …${f.after}`;
const WHY_OBJECT = 'Ce pronom désigne souvent une autre personne : ici, le complément reprend le sujet.';
const WHY_FAULTY = 'Cette forme n’est pas correcte ici en anglais.';
const WHY_PERSON = 'Ce pronom ne correspond pas à la personne du sujet.';
const SELF_RULE = (s: Self) => `Associe le sujet au pronom : ${GOES_WITH[s]}.`;
const SELF_HINT = 'Cherche qui fait l’action. Le pronom désigne la même personne ou chose.';
/** Les deux formes de « you » ne sont pas proposées ensemble comme erreurs d’une autre personne. */
const others = (rng: Rng, s: Self, n: number) =>
  some(
    rng,
    SELVES.filter((x) => x !== s),
    n,
  );

function selfSpot(rng: Rng): QuestionDraft {
  const f = rng.pick(FRAMES);
  return qcm(
    rng,
    `Choisis le pronom réfléchi qui complète : « ${gapped(f)} »`,
    f.self,
    others(rng, f.self, 2).map((x) => ({ label: x, why: WHY_PERSON })),
    {
      hint: SELF_HINT,
      steps: ['Repère le sujet, ou la personne à qui l’on parle.', SELF_RULE(f.self), `Choisis : **${f.self}**`],
    },
  );
}

function selfChoose(rng: Rng): QuestionDraft {
  const f = rng.pick(FRAMES);
  const near: Readonly<Partial<Record<Self, Self>>> = {
    yourself: 'yourselves',
    yourselves: 'yourself',
    himself: 'themselves',
    herself: 'himself',
    themselves: 'ourselves',
    ourselves: 'themselves',
    itself: 'themselves',
    myself: 'ourselves',
  };
  const close = near[f.self] ?? 'themselves';
  return qcm(
    rng,
    `Choisis la forme qui désigne la même personne que le sujet : « ${gapped(f)} »`,
    f.self,
    [
      { label: OBJECT[f.self], why: WHY_OBJECT },
      { label: FAULTY[f.self], why: WHY_FAULTY },
      { label: close, why: WHY_PERSON },
    ],
    {
      hint: 'Vérifie la personne, le nombre et la terminaison du pronom.',
      steps: ['Repère qui fait l’action, et combien ils sont.', SELF_RULE(f.self), `Choisis la forme : **${f.self}**`],
    },
  );
}

const selfTraps = (s: Self) => [
  { text: OBJECT[s], why: WHY_OBJECT },
  { text: FAULTY[s], why: WHY_FAULTY },
  ...SELVES.filter((x) => x !== s).map((x) => ({ text: x, why: WHY_PERSON })),
];

function selfType(rng: Rng): QuestionDraft {
  const f = rng.pick(FRAMES.filter((x) => x.self !== 'yourself' && x.self !== 'yourselves'));
  return typed(
    `Écris le pronom réfléchi : « ${gapped(f)} »`,
    [f.self],
    selfTraps(f.self),
    'Pense au sujet. Au pluriel, la fin du pronom change.',
    ['Repère le sujet de la phrase.', SELF_RULE(f.self), `Écris la réponse : **${f.self}**`],
  );
}

/** « by + pronom » (sans aide) et « you » à une ou plusieurs personnes. */
const BY: readonly Frame[] = [
  frame('myself', 'I made this cake all by', '.'),
  frame('yourself', 'Tom, you built this model by', '!'),
  frame('yourselves', 'Emir and Maya, you painted the room by', '!'),
  frame('himself', 'My little brother got dressed by', '.'),
  frame('herself', 'Lisa walked home by', '.'),
  frame('itself', 'The door closed by', '.'),
  frame('ourselves', 'Maya and I cleaned the garage by', '.'),
  frame('themselves', 'The children built the tent by', '.'),
];

function selfHard(rng: Rng): QuestionDraft {
  const f = coin(rng) ? rng.pick(BY) : rng.pick(FRAMES.filter((x) => x.self.startsWith('your')));
  return typed(
    `Écris le pronom réfléchi : « ${gapped(f)} »`,
    [f.self],
    selfTraps(f.self),
    'Trouve qui agit. Compte les personnes avant d’écrire.',
    ['Repère qui agit, et combien ils sont.', SELF_RULE(f.self), `Écris la réponse : **${f.self}**`],
  );
}

function selfDocument(rng: Rng): QuestionDraft {
  const chosen = some(rng, SELVES, 4).map((s) => rng.pick([...FRAMES, ...BY].filter((f) => f.self === s)));
  const rows: Row[] = chosen.map((f) => ({ before: `${f.before} `, after: f.after, accepted: [f.self] }));
  return {
    prompt: 'Lis les messages du club. Complète chaque phrase avec le bon pronom réfléchi.',
    figure: {
      kind: 'document',
      title: 'Club newsletter',
      lines: chosen.map((f, i) => `Message ${i + 1}: ${gapped(f)}`),
      credit: WRITTEN,
    },
    answer: numbered(rows),
    hint: 'Pour chaque message, trouve qui agit avant de choisir le pronom.',
    steps: [
      'Repère le sujet de chaque message, ou la personne appelée.',
      'Vérifie le nombre : au pluriel, le pronom finit par -selves.',
      `Retiens les réponses : **${answersOf(rows)}**`,
    ],
  };
}

const reflexive: Skill = {
  id: 'a4-reflechis',
  title: 'Les pronoms réfléchis',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Un **pronom réfléchi** reprend le sujet : I can see myself.',
      'Singulier : myself, yourself, himself, herself, itself.',
      'Pluriel : ourselves, yourselves, themselves.',
    ],
    source: reference4e('les pronoms personnels réfléchis', '« Reflexive pronouns »'),
    sources: [PROG, 'bc-reflexive-pronouns'],
  },
  sens: [
    sens(
      'savais-tu',
      'Pour une boisson, « help yourself » veut dire « sers-toi ».',
      'bc-reflexive-pronouns',
      'Would you like to help yourself to another drink? = Would you like to take another drink?',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return selfSpot(rng);
    if (level === 2) return selfChoose(rng);
    if (level === 3) return selfType(rng);
    if (level === 4) return selfHard(rng);
    return selfDocument(rng);
  },
};

// ——— 3. each other ———
interface Action {
  readonly base: string;
  readonly s: string;
  readonly past: string;
  /** Préposition (avec son espace initiale). */
  readonly prep: string;
  readonly fr: string;
  /** Faux pour help et thank : sur soi, « help yourself » change de sens et « thank yourself » surprend. */
  readonly solo: boolean;
}
const action = (base: string, s: string, past: string, fr: string, prep = ''): Action => ({
  base,
  s,
  past,
  fr,
  prep: prep ? ` ${prep}` : '',
  solo: base !== 'help' && base !== 'thank',
});
const ACTIONS: readonly Action[] = [
  action('help', 'helps', 'helped', 'aider'),
  action('photograph', 'photographs', 'photographed', 'photographier'),
  action('thank', 'thanks', 'thanked', 'remercier'),
  action('text', 'texts', 'texted', 'envoyer un texto à'),
  action('talk', 'talks', 'talked', 'parler à', 'to'),
  action('write', 'writes', 'wrote', 'écrire à', 'to'),
  action('look', 'looks', 'looked', 'regarder', 'at'),
  action('listen', 'listens', 'listened', 'écouter', 'to'),
];
const DUOS = [
  ['Tom', 'Lisa'],
  ['Emir', 'Maya'],
  ['Sam', 'Ana'],
  ['Leo', 'Nina'],
] as const;
const SOLO_ACTIONS = ACTIONS.filter((v) => v.solo);
const WHY_SELF = 'themselves : chacun fait l’action à lui-même.';
const WHY_THEM = 'them désigne d’autres personnes.';
const WHY_EACH_FORM = 'each other ne prend pas de -s.';
const WHY_EACH = 'each other : chacun fait l’action à l’autre.';
const EACH_RULE = 'Pour une action de l’un vers l’autre et inversement, prends **each other**.';
const SELF_EACH_RULE = 'Pour une action de chacun sur lui-même, prends **themselves**.';

function eachSpot(rng: Rng): QuestionDraft {
  const [a, b] = rng.pick(DUOS);
  const mutual = rng.int(0, 2) > 0;
  const v = rng.pick(mutual ? ACTIONS : SOLO_ACTIONS);
  const pronoun = mutual ? 'each other' : 'themselves';
  const sentence = `${a} and ${b} ${v.base}${v.prep} ${pronoun}.`;
  const meanings = {
    mutual: `L’action va ${de(a)} vers ${b}, et ${de(b)} vers ${a}.`,
    self: `${a} et ${b} font chacun l’action sur eux-mêmes.`,
    third: `${a} et ${b} font l’action sur d’autres personnes.`,
  };
  const good = mutual ? meanings.mutual : meanings.self;
  const wrong = [
    mutual ? { label: meanings.self, why: WHY_SELF } : { label: meanings.mutual, why: WHY_EACH },
    { label: meanings.third, why: WHY_THEM },
  ];
  return qcm(rng, `Choisis le sens de : « ${sentence} »`, good, wrong, {
    hint: 'Regarde les derniers mots de la phrase : vers qui va l’action ?',
    steps: [
      'Lis les derniers mots de la phrase.',
      mutual ? EACH_RULE : SELF_EACH_RULE,
      `Choisis le sens : **${good}**`,
    ],
  });
}

/** Situation décrite phrase par phrase : action réciproque ou sur soi (la 1re personne est un garçon, la 2de une fille). */
function situation(a: string, b: string, v: Action, mutual: boolean) {
  const to = (x: string, y: string) => `${x} ${v.s}${v.prep} ${y}.`;
  return mutual ? `${to(a, b)} ${to(b, a)}` : `${to(a, 'himself')} ${to(b, 'herself')}`;
}

function eachChoose(rng: Rng): QuestionDraft {
  const [a, b] = rng.pick(DUOS);
  const mutual = coin(rng);
  const v = rng.pick(mutual ? ACTIONS : SOLO_ACTIONS);
  const line = (p: string) => `They ${v.base}${v.prep} ${p}.`;
  const good = line(mutual ? 'each other' : 'themselves');
  return qcm(
    rng,
    `Choisis la phrase qui résume : « ${situation(a, b, v, mutual)} »`,
    good,
    [
      { label: line(mutual ? 'themselves' : 'each other'), why: mutual ? WHY_SELF : WHY_EACH },
      { label: line('them'), why: WHY_THEM },
      { label: line('each others'), why: WHY_EACH_FORM },
    ],
    {
      hint: 'Dans chaque phrase, cherche qui agit et qui reçoit l’action.',
      steps: [
        'Compare qui agit et qui reçoit dans chaque phrase.',
        mutual ? EACH_RULE : SELF_EACH_RULE,
        `Choisis la phrase : **${good}**`,
      ],
    },
  );
}

const EACH_RIGHT = ['each other', 'one another'] as const;

function eachType(rng: Rng): QuestionDraft {
  const [a, b] = rng.pick(DUOS);
  const mutual = rng.int(0, 2) > 0;
  const v = rng.pick(mutual ? ACTIONS : SOLO_ACTIONS);
  const accepted = mutual ? EACH_RIGHT : ['themselves'];
  const good = at(accepted, 0);
  return typed(
    `Complète d’après la situation : « ${situation(a, b, v, mutual)} » → « ${a} and ${b} ${v.base}${v.prep} … . »`,
    accepted,
    [
      { text: mutual ? 'themselves' : 'each other', why: mutual ? WHY_SELF : WHY_EACH },
      { text: 'them', why: WHY_THEM },
      { text: 'each others', why: WHY_EACH_FORM },
      { text: 'theirselves', why: WHY_FAULTY },
    ],
    'Regarde si l’action passe de l’un à l’autre ou reste sur la même personne.',
    ['Compare qui agit et qui reçoit.', mutual ? EACH_RULE : SELF_EACH_RULE, `Écris la réponse : **${good}**`],
  );
}

function eachRewrite(rng: Rng): QuestionDraft {
  const [a, b] = rng.pick(DUOS);
  const v = rng.pick(ACTIONS);
  const past = coin(rng);
  const verb = past ? v.past : v.s;
  const joined = past ? v.past : v.base;
  const start = `${a} ${verb}${v.prep} ${b}. ${b} ${verb}${v.prep} ${a}.`;
  const subjects = ['They', `${a} and ${b}`, `${b} and ${a}`];
  const accepted = subjects.flatMap((s) => EACH_RIGHT.map((p) => `${s} ${joined}${v.prep} ${p}`));
  const answer = `They ${joined}${v.prep} each other.`;
  return {
    prompt: `Écris une seule phrase avec le même temps, qui réunit : « ${start} »`,
    answer: { kind: 'text', accepted: dotted(accepted) },
    traps: dottedTraps([
      { text: `They ${joined}${v.prep} themselves`, why: WHY_SELF },
      { text: `They ${joined}${v.prep} them`, why: WHY_THEM },
      { text: `They ${joined}${v.prep} each others`, why: WHY_EACH_FORM },
      { text: `Each other ${joined}${v.prep} them`, why: 'each other n’est jamais le sujet de la phrase.' },
      ...(past
        ? []
        : [{ text: `They ${v.s}${v.prep} each other`, why: 'Avec they, le verbe au présent ne prend pas de -s.' }]),
    ]),
    hint: 'Commence par un sujet pluriel. Termine par les deux mots de l’échange.',
    steps: [
      'Regroupe les deux personnes dans le sujet : **They**.',
      `Garde le temps du verbe${v.prep ? ` et le petit mot${v.prep}` : ''}. Ajoute each other.`,
      `Écris la phrase : **${answer}**`,
    ],
  };
}

function eachDocument(rng: Rng): QuestionDraft {
  const duos = rng.shuffle(DUOS);
  const kinds = rng.shuffle([true, false, coin(rng), coin(rng)]);
  // Les actions sur soi prennent d’abord leurs verbes, les actions réciproques parmi les autres.
  const solo = some(rng, SOLO_ACTIONS, kinds.filter((k) => !k).length);
  const mutuals = rng.shuffle(ACTIONS.filter((v) => !solo.includes(v)));
  let used = 0;
  const verbs = kinds.map((mutual, i) => at(mutual ? mutuals : solo, mutual ? i : used++));
  const lines = verbs.map((v, i) => {
    const [a, b] = at(duos, i);
    return situation(a, b, v, at(kinds, i));
  });
  const rows: Row[] = verbs.map((v, i) => {
    const [a, b] = at(duos, i);
    return {
      before: `${a} and ${b} ${v.base}${v.prep} `,
      after: '.',
      accepted: at(kinds, i) ? [...EACH_RIGHT] : ['themselves'],
    };
  });
  return {
    prompt: 'Lis les observations, puis complète avec each other ou themselves.',
    figure: {
      kind: 'document',
      title: 'Observation sheet',
      lines: lines.map((l, i) => `${i + 1}. ${l}`),
      credit: WRITTEN,
    },
    answer: numbered(rows),
    hint: 'Pour chaque ligne, compare la personne qui agit et celle qui reçoit.',
    steps: [
      'Regarde les mots placés avant et après chaque verbe.',
      'Mets **each other** si les noms s’échangent. Avec himself et herself, mets themselves.',
      `Retiens les réponses : **${answersOf(rows)}**`,
    ],
  };
}

const eachOther: Skill = {
  id: 'a4-each-other',
  title: 'Each other : l’un l’autre',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      '**Each other** : l’un fait l’action à l’autre, et inversement.',
      'Themselves : chacun fait l’action sur lui-même.',
      'One another s’emploie comme each other.',
    ],
    source: reference4e('les verbes réciproques', '« Reciprocal pronouns »'),
    sources: [PROG, 'bc-reciprocal-pronouns'],
  },
  sens: [
    sens(
      'savais-tu',
      'En anglais, each other et themselves ne veulent pas dire la même chose.',
      'bc-reciprocal-pronouns',
      'Reciprocal pronouns and plural reflexive pronouns (ourselves, yourselves, themselves) have different meanings:',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return eachSpot(rng);
    if (level === 2) return eachChoose(rng);
    if (level === 3) return eachType(rng);
    if (level === 4) return eachRewrite(rng);
    return eachDocument(rng);
  },
};

// ——— 4. a friend of mine ———
interface Owner {
  readonly determiner: string;
  readonly pronoun: string;
  readonly object: string;
  readonly subject: string;
  readonly fr: string;
  readonly whose: string;
}
const OWNERS: readonly Owner[] = [
  { determiner: 'my', pronoun: 'mine', object: 'me', subject: 'I', fr: 'mes', whose: '' },
  { determiner: 'your', pronoun: 'yours', object: 'you', subject: 'you', fr: 'tes', whose: '' },
  { determiner: 'his', pronoun: 'his', object: 'him', subject: 'he', fr: 'ses', whose: ' (à lui)' },
  { determiner: 'her', pronoun: 'hers', object: 'her', subject: 'she', fr: 'ses', whose: ' (à elle)' },
  { determiner: 'our', pronoun: 'ours', object: 'us', subject: 'we', fr: 'nos', whose: '' },
  { determiner: 'their', pronoun: 'theirs', object: 'them', subject: 'they', fr: 'leurs', whose: '' },
];
const THINGS = [
  { one: 'friend', many: 'friends', fr: 'amis', art: 'un' },
  { one: 'cousin', many: 'cousins', fr: 'cousins', art: 'un' },
  { one: 'neighbour', many: 'neighbours', fr: 'voisins', art: 'un' },
  { one: 'book', many: 'books', fr: 'livres', art: 'un' },
  { one: 'photo', many: 'photos', fr: 'photos', art: 'une' },
  { one: 'teacher', many: 'teachers', fr: 'professeurs', art: 'un' },
] as const;
type Thing = (typeof THINGS)[number];
const NAMES = ['Tom', 'Lisa', 'Emir', 'Maya', 'Sam', 'Nina'] as const;
const WHY_DETERMINER = 'Ce mot se place devant un nom : après of, il faut le pronom possessif.';
const WHY_OBJECT_OF = 'Après of, ce tour n’emploie pas le pronom complément.';
const WHY_SUBJECT_OF = 'Ce mot est un sujet : il ne suit pas of ici.';
const WHY_NAME = 'Après of, le nom prend ’s dans cette tournure.';
const OF_RULE = 'Après **a … of**, mets un pronom possessif, ou un nom avec ’s.';

function mineSpot(rng: Rng): QuestionDraft {
  const o = rng.pick(OWNERS);
  const t = rng.pick(THINGS);
  const phrase = `a ${t.one} of ${o.pronoun}`;
  const meaning = (x: Owner) => `${t.art} de ${x.fr} ${t.fr}${x.whose}`;
  const good = meaning(o);
  const wrong = some(
    rng,
    OWNERS.filter((x) => x !== o),
    2,
  ).map((x) => ({ label: meaning(x), why: 'Le dernier mot désigne une autre personne.' }));
  return qcm(rng, `Choisis le sens de « ${phrase} ».`, good, wrong, {
    hint: 'Regarde le dernier mot : il dit de qui l’on parle (moi, toi, elle, nous…).',
    steps: [
      'Lis le dernier mot de l’expression.',
      `Associe **${o.pronoun}** à son possesseur.`,
      `Choisis le sens : **${good}**`,
    ],
  });
}

const start = (o: Owner, t: Thing) => `This is one of ${o.determiner} ${t.many}.`;
const others4 = (o: Owner) =>
  [
    { text: o.determiner, why: WHY_DETERMINER },
    { text: o.object, why: WHY_OBJECT_OF },
    { text: o.subject, why: WHY_SUBJECT_OF },
  ].filter((x) => x.text !== o.pronoun);

function mineChoose(rng: Rng): QuestionDraft {
  const o = rng.pick(OWNERS);
  const t = rng.pick(THINGS);
  const used = new Set([o.pronoun]);
  const wrong = [
    ...others4(o),
    ...OWNERS.map((x) => ({ text: x.pronoun, why: 'Ce pronom désigne une autre personne.' })),
  ]
    .filter((x) => !used.has(x.text) && used.add(x.text))
    .slice(0, 3);
  return qcm(
    rng,
    `Choisis la fin de la phrase : « ${start(o, t)} This is a ${t.one} of … . »`,
    o.pronoun,
    wrong.map((x) => ({ label: x.text, why: x.why })),
    {
      hint: 'Le mot attendu remplace le petit mot et le nom ensemble.',
      steps: ['Repère à qui appartient la chose.', OF_RULE, `Choisis : **${o.pronoun}**`],
    },
  );
}

function mineType(rng: Rng): QuestionDraft {
  const o = rng.pick(OWNERS);
  const t = rng.pick(THINGS);
  return typed(
    `Écris le mot qui manque : « ${start(o, t)} This is a ${t.one} of … . »`,
    [o.pronoun],
    others4(o),
    'Après of, le petit mot placé devant le nom peut changer de forme.',
    ['Repère le possessif placé devant le nom pluriel.', OF_RULE, `Écris la réponse : **${o.pronoun}**`],
  );
}

function mineRewrite(rng: Rng): QuestionDraft {
  const t = rng.pick(THINGS);
  const named = coin(rng);
  const o = rng.pick(OWNERS);
  const name = rng.pick(NAMES);
  const from = named ? `one of ${name}’s ${t.many}` : `one of ${o.determiner} ${t.many}`;
  const tail = named ? `${name}’s` : o.pronoun;
  const good = `a ${t.one} of ${tail}`;
  const wrong = (end: string, why: string) => ({ text: `a ${t.one} of ${end}`, why });
  const traps = named
    ? [wrong(name, WHY_NAME), { text: `${name}’s ${t.one}`, why: 'La consigne demande le tour avec of.' }]
    : [
        ...others4(o).map((x) => wrong(x.text, x.why)),
        { text: `${o.determiner} ${t.one}`, why: 'La consigne demande le tour avec of.' },
      ];
  return {
    prompt: `Écris avec « a … of … » : « ${from} »`,
    answer: { kind: 'text', accepted: dotted([good]) },
    traps: dottedTraps(traps),
    hint: 'Commence par a et le nom au singulier. Termine par le possesseur.',
    steps: [
      `Commence par **a ${t.one} of**.`,
      named ? 'Garde le nom avec **’s** après of.' : OF_RULE,
      `Écris l’expression : **${good}**`,
    ],
  };
}

function mineDocument(rng: Rng): QuestionDraft {
  const [speaker, named, other] = some(rng, NAMES, 3) as [string, string, string];
  const [boy, girl] = [rng.pick(['Leo', 'Paul', 'Ben']), rng.pick(['Kate', 'Zoe', 'Amy'])];
  const [a, b, c, d] = some(rng, THINGS, 4) as [Thing, Thing, Thing, Thing];
  const byName = {
    line: `One of ${named}’s ${a.many} is on the table. (name)`,
    row: { before: `This is a ${a.one} of `, after: '.', accepted: [`${named}’s`] },
  };
  const pronouns = [
    {
      line: `${speaker} says: « This is one of my ${b.many}. »`,
      row: { before: `« This is a ${b.one} of `, after: ` », says ${speaker}.`, accepted: ['mine'] },
    },
    {
      line: `${girl} has several ${c.many}. Here is one of her ${c.many}.`,
      row: { before: `Look, a ${c.one} of `, after: '!', accepted: ['hers', `${girl}’s`] },
    },
    {
      line: `${boy} has several ${d.many}. Here is one of his ${d.many}.`,
      row: { before: `Look, a ${d.one} of `, after: '!', accepted: ['his', `${boy}’s`] },
    },
    {
      line: `${boy} and ${girl} say: « This is one of our ${a.many}. »`,
      row: { before: `« This is a ${a.one} of `, after: ` », they say.`, accepted: ['ours'] },
    },
    {
      line: `${other} says to you: « This is one of your ${b.many}. »`,
      row: { before: `« This is a ${b.one} of `, after: ` », says ${other} to you.`, accepted: ['yours'] },
    },
    {
      line: `The twins have several ${d.many}. Here is one of their ${d.many}.`,
      row: { before: `We look at a ${d.one} of `, after: '.', accepted: ['theirs', 'the twins’'] },
    },
  ];
  const chosen = rng.shuffle([byName, ...some(rng, pronouns, 3)]);
  const rows: Row[] = chosen.map((p) => p.row);
  return {
    prompt:
      'Lis les messages, puis complète avec un pronom possessif. Si le message finit par (name), écris le prénom avec ’s.',
    figure: {
      kind: 'document',
      title: 'Class chat',
      lines: chosen.map((p, i) => `${i + 1}. ${p.line}`),
      credit: WRITTEN,
    },
    answer: numbered(rows),
    hint: 'Dans chaque message, cherche à qui appartient la chose.',
    steps: [
      'Repère le possesseur dans chaque message.',
      'Mets le pronom possessif après of. Garde le prénom avec ’s pour (name).',
      `Retiens les réponses : **${answersOf(rows)}**`,
    ],
  };
}

const friend: Skill = {
  id: 'a4-ami-de-mine',
  title: 'A friend of mine',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      '**A friend of mine** veut dire « un de mes amis ».',
      'Après of vient un **pronom possessif** : mine, yours, his, hers, ours, theirs.',
      'Avec un nom, ajoute ’s : a friend of Susan’s.',
    ],
    source: reference4e('les pronoms possessifs après of', '« Possessives: pronouns »'),
    sources: [PROG, 'bc-possessives-pronouns'],
  },
  sens: [
    sens(
      'usage',
      'A friend of mine te sert à parler d’une personne qui fait partie de tes amis.',
      'bc-possessives-pronouns',
      'Susan is one of my friends. > Susan is a friend of mine.',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return mineSpot(rng);
    if (level === 2) return mineChoose(rng);
    if (level === 3) return mineType(rng);
    if (level === 4) return mineRewrite(rng);
    return mineDocument(rng);
  },
};

export const ENGLISH_MODALS_PRONOUNS_4E_CHAPTER: Chapter = {
  id: 'a4-modaux-pronoms',
  subject: 'anglais',
  grade: '4e',
  domain: 'langue',
  title: 'Modaux et pronoms',
  skills: [probability, reflexive, eachOther, friend],
};
