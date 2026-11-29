import type { Chapter, Level, QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { de, some } from './temps.ts';
import { WRITTEN } from './outils-5e.ts';
import { cap, coin } from './futur.ts';
import { IRREGULAR_VERBS, regularised } from './verbs.ts';
import {
  SINGLES,
  SUBJECTS,
  blank,
  gap,
  has,
  qcm,
  sens,
  solutions,
  story,
  typed,
  was,
  type Subject,
} from './outils-4e.ts';

/**
 * Anglais 3e — « Les temps du passé » (lot an-3e-01, docs/adr/0034). Programme d’anglais du collège (arrêté du
 * 5 mai 2025, niveau B1) et programme de cycle 4 de 2020 ; règles : British Council (voir passe-3e-faits.ts) ;
 * verbes irréguliers : verbs.ts. Le chapitre garde l’identifiant historique `a3-present-perfect`.
 */
const PROGRAMME = 'Programme d’anglais du collège (arrêté du 5 mai 2025), classe de 3e, et programme de cycle 4 (2020)';
const source = (detail: string, pages: string) => `${PROGRAMME} — ${detail}. Règles : British Council, ${pages}.`;
const PROG = 'anglais-college-2025';
const CYCLE4 = 'cycle4-2020';

// ——— Verbes ———
export interface Verb {
  readonly base: string;
  readonly past: string;
  readonly participle: string;
  readonly ing: string;
  /** 3e personne du singulier, au présent. */
  readonly s: string;
}

/** Formes irrégulières : tableau cité (verbs.ts) ; les autres prennent -ed ou -d, sauf orthographe donnée. */
const verb = (base: string, ing: string, s = `${base}s`, past = regularised(base)): Verb => {
  const found = IRREGULAR_VERBS.find((v) => v.base === base);
  return { base, ing, s, past: found?.past[0] ?? past, participle: found?.participle ?? past };
};

export const VERBS_3E = {
  arrive: verb('arrive', 'arriving'),
  bark: verb('bark', 'barking'),
  begin: verb('begin', 'beginning'),
  believe: verb('believe', 'believing'),
  buy: verb('buy', 'buying'),
  choose: verb('choose', 'choosing'),
  clean: verb('clean', 'cleaning'),
  close: verb('close', 'closing'),
  come: verb('come', 'coming'),
  collect: verb('collect', 'collecting'),
  cook: verb('cook', 'cooking'),
  do: verb('do', 'doing', 'does'),
  draw: verb('draw', 'drawing'),
  eat: verb('eat', 'eating'),
  find: verb('find', 'finding'),
  get: verb('get', 'getting'),
  go: verb('go', 'going', 'goes'),
  have: verb('have', 'having', 'has'),
  know: verb('know', 'knowing'),
  leave: verb('leave', 'leaving'),
  like: verb('like', 'liking'),
  listen: verb('listen', 'listening'),
  live: verb('live', 'living'),
  make: verb('make', 'making'),
  move: verb('move', 'moving'),
  need: verb('need', 'needing'),
  open: verb('open', 'opening'),
  paint: verb('paint', 'painting'),
  play: verb('play', 'playing'),
  reach: verb('reach', 'reaching', 'reaches'),
  run: verb('run', 'running'),
  see: verb('see', 'seeing'),
  sell: verb('sell', 'selling'),
  send: verb('send', 'sending'),
  start: verb('start', 'starting'),
  stop: verb('stop', 'stopping', 'stops', 'stopped'),
  take: verb('take', 'taking'),
  visit: verb('visit', 'visiting'),
  want: verb('want', 'wanting'),
  watch: verb('watch', 'watching', 'watches'),
  win: verb('win', 'winning'),
  write: verb('write', 'writing'),
} as const;
type Base = keyof typeof VERBS_3E;
const V = (base: Base): Verb => VERBS_3E[base];

/** Contraction de have ou has : ’ve, ’s. */
const short = (s: Subject) => (s.plural ? '’ve' : '’s');
const otherHas = (s: Subject) => (s.plural ? 'has' : 'have');
const otherWas = (s: Subject) => (s.plural ? 'was' : 'were');
/** Négation d’un auxiliaire, contractée ou non. */
const not = (aux: string, rest: string) => [`${aux}n’t ${rest}`, `${aux} not ${rest}`];
/** Un autre prénom que celui donné. */
const otherThan = (rng: Rng, s: Subject) => rng.pick(SINGLES.filter((x) => x.name !== s.name));

// ——— 1. Present perfect ou prétérit ———
const FINISHED = ['yesterday', 'last week', 'last Saturday', 'in 2023', 'two days ago', 'last summer'] as const;
const OPEN = ['so far', 'up to now', 'since Monday', 'since last week', 'since 2024', 'since September'] as const;

interface Counted {
  readonly base: Base;
  /** Nom compté. */
  readonly noun: string;
  readonly count: string;
}
const counted = (base: Base, count: string, noun: string): Counted => ({ base, count, noun });
const COUNTED: readonly Counted[] = [
  counted('visit', 'three', 'castles'),
  counted('watch', 'two', 'matches'),
  counted('write', 'four', 'postcards'),
  counted('take', 'twenty', 'photos'),
  counted('make', 'three', 'models'),
  counted('win', 'two', 'races'),
  counted('buy', 'three', 'books'),
  counted('draw', 'five', 'maps'),
  counted('sell', 'ten', 'tickets'),
  counted('send', 'six', 'messages'),
  counted('find', 'two', 'old coins'),
  counted('choose', 'three', 'films'),
];

interface Case {
  readonly s: Subject;
  readonly c: Counted;
  readonly v: Verb;
  readonly open: boolean;
  readonly when: string;
}
const pickCase = (rng: Rng, subjects: readonly Subject[] = SUBJECTS): Case => {
  const c = rng.pick(COUNTED);
  const open = coin(rng);
  return { s: rng.pick(subjects), c, v: V(c.base), open, when: rng.pick(open ? OPEN : FINISHED) };
};
const perfect = (c: Case) => `${has(c.s)} ${c.v.participle}`;
const rightForm = (c: Case) => (c.open ? perfect(c) : c.v.past);
const objOf = (c: Case) => `${c.c.count} ${c.c.noun}`;
const sentence = (c: Case, form: string) => `${c.s.name} ${form} ${objOf(c)} ${c.when}.`;

const WHY_FINISHED = 'Le moment est terminé et précisé : prends le prétérit simple.';
const WHY_OPEN = 'La période va jusqu’à maintenant : prends le present perfect.';
const WHY_PRESENT = 'C’est le présent simple : il ne raconte pas ce qui s’est déjà fait.';
const WHY_PAST_AFTER_HAVE = 'Après have ou has, le verbe prend la forme du participe passé.';
const WHY_HAVE = 'has avec une seule personne ; have avec plusieurs.';
const WHY_NO_HAVE = 'Il manque have ou has devant le participe passé.';
const whenStep = (open: boolean, when: string) =>
  open ? `Repère « ${when} » : la période continue jusqu’à maintenant.` : `Repère « ${when} » : ce moment est terminé.`;
const tenseStep = (open: boolean) =>
  open ? 'Choisis le **present perfect** : le passé touche maintenant.' : 'Choisis le **prétérit simple**.';

function ppSpot(rng: Rng): QuestionDraft {
  const c = pickCase(rng);
  const good = sentence(c, rightForm(c));
  return qcm(
    rng,
    `Choisis la phrase correcte avec « ${c.when} ».`,
    good,
    [
      { label: sentence(c, c.open ? c.v.past : perfect(c)), why: c.open ? WHY_OPEN : WHY_FINISHED },
      { label: sentence(c, c.s.plural ? c.v.base : c.v.s), why: WHY_PRESENT },
    ],
    {
      hint: 'Demande-toi si le moment indiqué est fini ou s’il dure encore.',
      steps: [whenStep(c.open, c.when), tenseStep(c.open), `Choisis la phrase : **${good}**`],
    },
  );
}

interface Lasting {
  readonly base: Base;
  readonly obj: string;
}
const lasting = (base: Base, obj: string): Lasting => ({ base, obj });
const LASTING: readonly Lasting[] = [
  lasting('live', 'in Dublin'),
  lasting('play', 'hockey'),
  lasting('know', 'the coach'),
  lasting('have', 'a travel diary'),
  lasting('collect', 'postcards'),
];
/** Moments exprimés par un groupe ou une proposition : terminés ou encore ouverts. */
const clauses = (s: Subject, open: boolean): readonly string[] =>
  open
    ? [`since ${s.pronoun} left primary school`, `since ${s.pronoun} was seven`, `since ${s.pronoun} was ten`]
    : [`when ${s.pronoun} was seven`, `when ${s.pronoun} was at primary school`, 'from 2019 to 2022'];

function ppChoose(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const x = rng.pick(LASTING);
  const v = V(x.base);
  const open = coin(rng);
  const when = rng.pick(clauses(s, open));
  const pp = `has ${v.participle}`;
  const good = open ? pp : v.past;
  return qcm(
    rng,
    `Choisis la forme correcte : « ${s.name} … ${x.obj} ${when}. »`,
    good,
    [
      { label: open ? v.past : pp, why: open ? WHY_OPEN : WHY_FINISHED },
      { label: `have ${v.participle}`, why: open ? WHY_HAVE : WHY_FINISHED },
      { label: v.s, why: WHY_PRESENT },
    ],
    {
      hint: 'Lis tout le groupe de mots final. Le petit mot qui le commence est un indice.',
      steps: [whenStep(open, when), tenseStep(open), `Complète avec : **${good}**`],
    },
  );
}

const formStep = (c: { open: boolean }, s: Subject, v: Verb) =>
  c.open ? `Écris **${has(s)}**, puis le participe passé de ${v.base}.` : `Mets le verbe ${v.base} au prétérit simple.`;

function ppType(rng: Rng): QuestionDraft {
  const c = pickCase(rng);
  const good = rightForm(c);
  return typed(
    `Écris « to ${c.v.base} » au prétérit simple ou au present perfect simple : « ${sentence(c, '…')} »`,
    c.open ? [good, `${short(c.s)} ${c.v.participle}`] : [good],
    c.open
      ? [
          { text: c.v.past, why: WHY_OPEN },
          { text: `${otherHas(c.s)} ${c.v.participle}`, why: WHY_HAVE },
          { text: c.v.participle, why: WHY_NO_HAVE },
          ...(c.v.past === c.v.participle ? [] : [{ text: `${has(c.s)} ${c.v.past}`, why: WHY_PAST_AFTER_HAVE }]),
        ]
      : [
          { text: perfect(c), why: WHY_FINISHED },
          { text: c.v.base, why: 'Le fait est passé : le verbe doit changer de forme.' },
          { text: c.v.s, why: WHY_PRESENT },
        ],
    'Le groupe de mots à la fin de la phrase décide du temps.',
    [whenStep(c.open, c.when), formStep(c, c.s, c.v), `Écris la réponse : **${good}**`],
  );
}

function ppQuestion(rng: Rng, c: Case): QuestionDraft {
  const aux = c.open ? has(c.s) : 'did';
  const main = c.open ? c.v.participle : c.v.base;
  return {
    prompt: `Complète la question au prétérit simple ou au present perfect simple (to ${c.v.base}) : « How many ${c.c.noun} … ${c.s.name} … ${c.when}? »`,
    answer: {
      kind: 'cloze',
      parts: [`How many ${c.c.noun} `, ` ${c.s.name} `, ` ${c.when}?`],
      blanks: [blank(aux), blank(main)],
    },
    hint: 'Le moment final choisit le temps. Un auxiliaire passe devant le sujet.',
    steps: [
      whenStep(c.open, c.when),
      c.open
        ? `Place **${aux}** devant le sujet, puis le participe passé.`
        : 'Place **did** devant le sujet, puis la base verbale.',
      `Écris les deux réponses : **${aux} ; ${main}**`,
    ],
  };
}

function ppNegative(c: Case): QuestionDraft {
  const aux = has(c.s);
  const good = c.open ? `${aux}n’t ${c.v.participle}` : `didn’t ${c.v.base}`;
  const accepted = c.open ? [...not(aux, c.v.participle), `${short(c.s)} not ${c.v.participle}`] : not('did', c.v.base);
  return typed(
    `Écris « to ${c.v.base} » avec not, au prétérit simple ou au present perfect simple : « ${c.s.name} … any ${c.c.noun} ${c.when}. »`,
    accepted,
    c.open
      ? [
          { text: `didn’t ${c.v.base}`, why: WHY_OPEN },
          { text: `${otherHas(c.s)}n’t ${c.v.participle}`, why: WHY_HAVE },
          { text: `${aux}n’t ${c.v.past === c.v.participle ? c.v.base : c.v.past}`, why: WHY_PAST_AFTER_HAVE },
        ]
      : [
          { text: `${aux}n’t ${c.v.participle}`, why: WHY_FINISHED },
          { text: `didn’t ${c.v.past}`, why: 'Après didn’t, le verbe reste à la base verbale.' },
          { text: `not ${c.v.past}`, why: 'La négation du prétérit simple se construit avec did.' },
        ],
    'Choisis d’abord le temps. Puis cherche l’auxiliaire qui porte la négation.',
    [
      whenStep(c.open, c.when),
      c.open
        ? `Ajoute la négation à **${aux}**, puis le participe passé.`
        : 'Utilise **didn’t**, puis la base verbale.',
      `Écris la réponse : **${good}**`,
    ],
  );
}

function ppTransform(rng: Rng): QuestionDraft {
  const c = pickCase(rng);
  return coin(rng) ? ppQuestion(rng, c) : ppNegative(c);
}

const CITIES = ['Dublin', 'Cardiff', 'Glasgow', 'London'] as const;
const COUNTRIES = [
  ['Scotland', 'l’Écosse'],
  ['Wales', 'le pays de Galles'],
  ['Ireland', 'l’Irlande'],
  ['Canada', 'le Canada'],
] as const;
const NUMBERS = [
  ['two', 2],
  ['three', 3],
  ['four', 4],
  ['five', 5],
] as const;
/** Évènement daté d’une année : verbe, complément, ligne de la fiche. */
const dated = (city: string) =>
  [
    ['move', `to ${city}`, `Installation à ${city}`],
    ['visit', city, `Visite de ${city}`],
    ['buy', 'a bike', 'Achat d’un vélo'],
    ['choose', 'a new club', 'Choix d’un nouveau club'],
  ] as const;
/** Bilan chiffré : verbe, nom, ligne de la fiche (avant « jusqu’à maintenant »). */
const TOTALS = [
  ['visit', 'castles', 'Châteaux visités'],
  ['take', 'photos', 'Photos prises'],
  ['send', 'postcards', 'Cartes postales envoyées'],
  ['make', 'models', 'Maquettes fabriquées'],
] as const;
/** Rien depuis septembre. */
const NOTHING_SINCE = [
  ['watch', 'matches', 'Matchs regardés'],
  ['win', 'races', 'Courses gagnées'],
  ['sell', 'tickets', 'Billets vendus'],
  ['find', 'old coins', 'Vieilles pièces trouvées'],
] as const;
/** Rien la semaine dernière. */
const NOTHING_LAST = [
  ['write', 'poems', 'Poèmes écrits'],
  ['draw', 'maps', 'Cartes dessinées'],
  ['buy', 'books', 'Livres achetés'],
  ['send', 'messages', 'Messages envoyés'],
] as const;
const EXPERIENCES = [
  ['visit', 'visiter'],
  ['see', 'voir'],
] as const;

function ppDocument(rng: Rng): QuestionDraft {
  const writer = rng.pick(SINGLES);
  const [country, countryFr] = rng.pick(COUNTRIES);
  const year = rng.int(2019, 2024);
  const [word, n] = rng.pick(NUMBERS);
  const [firstBase, firstObj, firstLine] = rng.pick(dated(rng.pick(CITIES)));
  const [totalBase, totalNoun, totalLine] = rng.pick(TOTALS);
  const [sinceBase, sinceNoun, sinceLine] = rng.pick(NOTHING_SINCE);
  const [lastBase, lastNoun, lastLine] = rng.pick(NOTHING_LAST);
  const [askBase, askFr] = rng.pick(EXPERIENCES);
  const total = V(totalBase);
  const since = V(sinceBase);
  const rows = rng.shuffle([
    {
      line: `${firstLine} : ${year}.`,
      gap: gap('I ', ` (${firstBase}) ${firstObj} in ${year}.`, V(firstBase).past),
    },
    {
      line: `${totalLine} jusqu’à maintenant : ${n}.`,
      gap: gap(
        'I ',
        ` (${totalBase}) ${word} ${totalNoun} so far.`,
        `have ${total.participle}`,
        `’ve ${total.participle}`,
      ),
    },
    {
      line: `${sinceLine} depuis septembre : zéro.`,
      gap: gap(
        'I ',
        ` (not / ${sinceBase}) any ${sinceNoun} since September.`,
        ...not('have', since.participle),
        `’ve not ${since.participle}`,
        ...not('have', `been ${since.ing}`),
        `’ve not been ${since.ing}`,
      ),
    },
    {
      line: `${lastLine} la semaine dernière : zéro.`,
      gap: gap('I ', ` (not / ${lastBase}) any ${lastNoun} last week.`, ...not('did', lastBase)),
    },
  ]);
  const told = rows.map((r) => r.gap);
  const parts = story(told).parts;
  const askedForm = V(askBase).participle;
  // Le message se termine par une question à deux trous.
  const answer = {
    kind: 'cloze' as const,
    parts: [...parts.slice(0, -1), `${parts.at(-1) ?? ''} `, ' you ever ', ` (${askBase}) ${country}?`],
    blanks: [...told.map((g) => blank(...g.accepted)), blank('Have'), blank(askedForm)],
  };
  return {
    prompt: `Lis la fiche ${de(writer.name)}, puis complète son message au prétérit simple ou au present perfect.`,
    figure: {
      kind: 'document',
      title: `${writer.name}’s card (now: June 2026)`,
      lines: [...rows.map((r) => r.line), `Question à un ami : ${askFr} ${countryFr}, au moins une fois ?`],
      credit: WRITTEN,
    },
    answer,
    hint: 'Pour chaque phrase, repère le moment : date finie, période qui continue, ou expérience de vie ?',
    steps: [
      'Cherche les moments finis : une année ou la semaine dernière. Mets-les au prétérit simple.',
      'Garde le present perfect pour « so far », « since » et la question avec ever.',
      `Retiens les réponses : **${solutions(told)} ; Have ; ${askedForm}**`,
    ],
  };
}

const eitherTense: Skill = {
  id: 'a3-present-perfect',
  title: 'Present perfect ou prétérit',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Moment terminé et précisé (last week, when I was seven) : **prétérit simple**.',
      'Période ou état qui touche maintenant (so far, since) : **present perfect**, avec have ou has et le **participe passé**.',
    ],
    source: source(
      'choisir entre present perfect et prétérit',
      '« Present perfect », « Talking about the past », « Irregular verbs »',
    ),
    sources: [PROG, CYCLE4, 'bc-present-perfect', 'bc-present-perfect-ref', 'british-council-irregular-verbs'],
  },
  sens: [
    sens(
      'usage',
      'Ce choix te sert à dire si une action passée a encore un résultat aujourd’hui.',
      'bc-present-perfect',
      'We can use the present perfect to talk about a past action that has a result in the present.',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return ppSpot(rng);
    if (level === 2) return ppChoose(rng);
    if (level === 3) return ppType(rng);
    if (level === 4) return ppTransform(rng);
    return ppDocument(rng);
  },
};

// ——— 2. Past perfect ———
interface Scene {
  /** Action la plus ancienne : sujet, verbe, suite. */
  readonly who: (name: Subject) => string;
  readonly plural: boolean;
  readonly early: Base;
  readonly earlyTail: string;
  readonly earlyFr: (name: Subject) => string;
  /** Action suivante, faite par la personne. */
  readonly late: Base;
  readonly lateTail: string;
  readonly lateFr: (name: Subject) => string;
}
const poss = (s: Subject) => (s.pronoun === 'he' ? 'his' : 'her');
type Early = readonly [
  who: string | ((s: Subject) => string),
  verb: Base,
  tail: string,
  fr: string | ((s: Subject) => string),
];
type Late = readonly [verb: Base, tail: string, fr: string];
const scene = ([who, early, earlyTail, earlyFr]: Early, [late, lateTail, lateFr]: Late, plural = false): Scene => ({
  who: typeof who === 'string' ? () => who : who,
  plural,
  early,
  earlyTail,
  earlyFr: typeof earlyFr === 'string' ? () => earlyFr : earlyFr,
  late,
  lateTail,
  lateFr: (s) => `${s.name} ${lateFr}`,
});
const HOME: Late = ['come', ' home', 'rentre à la maison'];
export const SCENES_3E: readonly Scene[] = [
  scene(['the match', 'start', '', 'le match commence'], ['arrive', ' at the stadium', 'arrive au stade']),
  scene(['the bus', 'leave', '', 'le bus part'], ['reach', ' the stop', 'atteint l’arrêt']),
  scene(['the shop', 'close', '', 'le magasin ferme'], ['arrive', ' there', 'y arrive']),
  scene(['the lesson', 'begin', '', 'le cours commence'], ['open', ' the door', 'ouvre la porte']),
  scene([(s) => `${poss(s)} friends`, 'eat', ' all the pizza', 'ses amis mangent toute la pizza'], HOME, true),
  scene(
    ['someone', 'take', ' the last seat', 'quelqu’un prend la dernière place'],
    ['get', ' to the room', 'atteint la salle'],
  ),
  scene([(s) => `${poss(s)} sister`, 'make', ' dinner', 'sa sœur prépare le dîner'], HOME),
  scene(['the guide', 'go', ' home', 'le guide rentre chez lui'], ['find', ' the museum', 'trouve le musée']),
  scene(['the rain', 'stop', '', 'la pluie s’arrête'], ['go', ' out', 'sort']),
];
const pickScene = (rng: Rng) => ({ s: rng.pick(SINGLES), x: rng.pick(SCENES_3E) });
type Picked = ReturnType<typeof pickScene>;
const hadForms = (v: Verb) => [`had ${v.participle}`, `’d ${v.participle}`, `had already ${v.participle}`];
const lateClause = ({ s, x }: Picked) => `When ${s.name} ${V(x.late).past}${x.lateTail}`;
const plupSentence = (p: Picked, form: string) => `${lateClause(p)}, ${p.x.who(p.s)} ${form}${p.x.earlyTail}.`;
const have3 = (x: Scene) => (x.plural ? 'have' : 'has');

const WHY_PERFECT_NOW = 'has ou have relie au présent : ici, on remonte depuis un moment passé.';
const WHY_SIMPLE_ONLY = 'Au prétérit simple, rien ne montre que cette action était déjà faite.';
const WHY_NO_HAD = 'Il manque had devant le participe passé.';
const WHY_BASE_AFTER_HAD = 'Après had, le verbe prend la forme du participe passé.';
const ORDER_STEP = 'Cherche l’action la plus ancienne : elle s’est produite avant l’autre.';
const HAD_STEP = 'Écris **had**, puis le participe passé de ce verbe.';

function plupSpot(rng: Rng): QuestionDraft {
  const p = pickScene(rng);
  const v = V(p.x.early);
  const say = (form: string) => `${cap(p.x.who(p.s))} ${form}${p.x.earlyTail}.`;
  const good = say(`had ${v.participle}`);
  return qcm(
    rng,
    `Choisis la phrase au past perfect. Sens : « ${p.x.earlyFr(p.s)} », avant un autre moment passé.`,
    good,
    [
      { label: say(`${have3(p.x)} ${v.participle}`), why: WHY_PERFECT_NOW },
      { label: say(v.past), why: 'C’est le prétérit simple : un seul mot, sans had.' },
    ],
    {
      hint: 'Cherche un auxiliaire au passé, suivi d’une deuxième forme verbale.',
      steps: [
        'Cherche les deux morceaux de ce temps dans chaque phrase.',
        'Garde celle qui a **had** puis le participe passé.',
        `Choisis : **${good}**`,
      ],
    },
  );
}

function plupChoose(rng: Rng): QuestionDraft {
  const p = pickScene(rng);
  const v = V(p.x.early);
  const good = `had ${v.participle}`;
  return qcm(
    rng,
    `Choisis la forme pour l’action déjà faite à ce moment-là : « ${plupSentence(p, '…').replace('….', '… .')} »`,
    good,
    [
      { label: `${have3(p.x)} ${v.participle}`, why: WHY_PERFECT_NOW },
      { label: `had ${v.base}`, why: WHY_BASE_AFTER_HAD },
      { label: `${p.x.plural ? 'were' : 'was'} ${v.base}`, why: 'was ou were ne se met pas devant la base verbale.' },
    ],
    {
      hint: 'Vérifie deux choses : l’auxiliaire, puis la forme du verbe qui suit.',
      steps: [ORDER_STEP, HAD_STEP, `Complète avec : **${good}**`],
    },
  );
}

function plupType(rng: Rng): QuestionDraft {
  const p = pickScene(rng);
  const v = V(p.x.early);
  const good = `had ${v.participle}`;
  return typed(
    `Écris « to ${v.base} » au past perfect : « ${plupSentence(p, '…').replace('….', '… .')} »`,
    hadForms(v),
    [
      { text: v.participle, why: WHY_NO_HAD },
      { text: v.past, why: WHY_SIMPLE_ONLY },
      { text: `${have3(p.x)} ${v.participle}`, why: WHY_PERFECT_NOW },
      ...(v.past === v.participle ? [] : [{ text: `had ${v.past}`, why: WHY_BASE_AFTER_HAD }]),
      { text: `had ${v.base}`, why: WHY_BASE_AFTER_HAD },
    ],
    'Il faut deux mots : l’auxiliaire au passé, puis la troisième forme du verbe.',
    [ORDER_STEP, HAD_STEP, `Écris les deux mots : **${good}**`],
  );
}

function plupOrder(rng: Rng): QuestionDraft {
  const p = pickScene(rng);
  const early = V(p.x.early);
  const late = V(p.x.late);
  const first = coin(rng);
  const who = p.x.who(p.s);
  const parts = first
    ? [`When ${p.s.name} `, ` (${late.base})${p.x.lateTail}, ${who} `, ` (${early.base})${p.x.earlyTail}.`]
    : [`${cap(who)} `, ` (${early.base})${p.x.earlyTail} when ${p.s.name} `, ` (${late.base})${p.x.lateTail}.`];
  const values = [blank(late.past), blank(...hadForms(early))];
  const good = [late.past, `had ${early.participle}`];
  const answers = first ? good : [...good].reverse();
  return {
    prompt: `Complète la phrase qui commence par « ${first ? 'When' : cap(who)} », au prétérit simple ou au past perfect. D’abord : ${p.x.earlyFr(p.s)}. Ensuite : ${p.x.lateFr(p.s)}.`,
    answer: { kind: 'cloze', parts, blanks: first ? values : [...values].reverse() },
    hint: 'La place dans la phrase ne dit pas l’ordre. Relis « D’abord » et « Ensuite ».',
    steps: [
      'Mets l’action « D’abord » au **past perfect**.',
      'Mets l’action « Ensuite » au **prétérit simple**.',
      `Retiens les réponses : **${answers.join(' ; ')}**`,
    ],
  };
}

interface Outing {
  readonly title: string;
  /** Action de l’ami, avant l’arrivée. */
  readonly prep: readonly [Base, string];
  readonly arrive: readonly [Base, string];
  /** Ce qui n’a pas encore commencé à l’arrivée. */
  readonly event: readonly [string, Base];
  /** Dernière action, seule à son heure. */
  readonly last: readonly [Base, string];
  readonly hour: number;
}
const OUTINGS: readonly Outing[] = [
  {
    title: 'A film',
    prep: ['buy', 'the tickets'],
    arrive: ['arrive', 'at the cinema'],
    event: ['the film', 'start'],
    last: ['take', 'a photo of the poster'],
    hour: 7,
  },
  {
    title: 'A match',
    prep: ['write', 'the team list'],
    arrive: ['arrive', 'at the stadium'],
    event: ['the match', 'begin'],
    last: ['see', 'a great goal'],
    hour: 5,
  },
  {
    title: 'A party',
    prep: ['make', 'a cake'],
    arrive: ['come', 'to the party'],
    event: ['the music', 'start'],
    last: ['eat', 'some cake'],
    hour: 4,
  },
  {
    title: 'A museum visit',
    prep: ['buy', 'a map'],
    arrive: ['get', 'to the museum'],
    event: ['the guided visit', 'begin'],
    last: ['draw', 'a statue'],
    hour: 9,
  },
  {
    title: 'A concert',
    prep: ['find', 'two good seats'],
    arrive: ['arrive', 'at the hall'],
    event: ['the concert', 'start'],
    last: ['take', 'a photo of the stage'],
    hour: 6,
  },
  {
    title: 'A school show',
    prep: ['paint', 'the poster'],
    arrive: ['come', 'to the show'],
    event: ['the play', 'begin'],
    last: ['see', 'a funny scene'],
    hour: 2,
  },
  {
    title: 'A sports day',
    prep: ['choose', 'the teams'],
    arrive: ['get', 'to the field'],
    event: ['the first race', 'start'],
    last: ['eat', 'an apple'],
    hour: 1,
  },
  {
    title: 'A games evening',
    prep: ['choose', 'the games'],
    arrive: ['arrive', 'at the club'],
    event: ['the first game', 'begin'],
    last: ['draw', 'a score table'],
    hour: 7,
  },
];

function plupDocument(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const friend = otherThan(rng, s);
  const o = rng.pick(OUTINGS);
  const before = rng.pick(['10', '20', '30'] as const);
  const prep = V(o.prep[0]);
  const arrive = V(o.arrive[0]);
  const [thing, begins] = o.event;
  const event = V(begins);
  const last = V(o.last[0]);
  const at = `${o.hour + 1}.00`;
  const gaps = [
    gap(`When ${s.name} `, ` (${arrive.base}) ${o.arrive[1]} at ${at},`, arrive.past),
    gap(`${friend.name} `, ` (${prep.base}) ${o.prep[1]}.`, ...hadForms(prep)),
    gap(
      `At that moment, ${thing} `,
      ` (not / ${event.base}) yet.`,
      ...not('had', event.participle),
      `had not yet ${event.participle}`,
      `hadn’t yet ${event.participle}`,
    ),
    gap(`At ${o.hour + 1}.30, ${s.name} `, ` (${last.base}) ${o.last[1]}.`, last.past),
  ];
  const lines = rng.shuffle([
    `${o.hour}.${before} : ${friend.name} — ${prep.base} ${o.prep[1]}`,
    `${at} : ${s.name} — ${arrive.base} ${o.arrive[1]}`,
    `${o.hour + 1}.15 : ${thing} — ${event.base}`,
    `${o.hour + 1}.30 : ${s.name} — ${last.base} ${o.last[1]}`,
  ]);
  return {
    prompt: `Lis les horaires de la sortie ${de(s.name)}, puis complète au prétérit simple ou au past perfect.`,
    figure: { kind: 'document', title: o.title, lines, credit: WRITTEN },
    answer: story(gaps),
    hint: 'Range les heures. Pour chaque trou, compare avec l’heure de l’arrivée.',
    steps: [
      'Repère l’heure de l’arrivée : elle sert de point de repère.',
      'Mets au past perfect ce qui est fait, ou pas encore fait, à ce moment. Garde le prétérit simple ailleurs.',
      `Retiens les réponses : **${solutions(gaps)}**`,
    ],
  };
}

const pastPerfect: Skill = {
  id: 'a3-past-perfect',
  title: 'Le past perfect',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Le **past perfect** : had, puis le **participe passé**.',
      'Il montre l’action la plus ancienne ; la suivante reste au **prétérit simple** : I had finished when you rang.',
    ],
    source: source('le past perfect', '« Past perfect », « Talking about the past », « Irregular verbs »'),
    sources: [
      PROG,
      CYCLE4,
      'bc-past-perfect-ref',
      'bc-past-perfect',
      'bc-talking-about-past',
      'british-council-irregular-verbs',
    ],
  },
  sens: [
    sens(
      'usage',
      'Avec ce temps, tu repars d’un moment passé pour regarder encore plus tôt.',
      'bc-talking-about-past',
      'We use the past perfect when we are looking back from a point in the past to something earlier in the past:',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return plupSpot(rng);
    if (level === 2) return plupChoose(rng);
    if (level === 3) return plupType(rng);
    if (level === 4) return plupOrder(rng);
    return plupDocument(rng);
  },
};

// ——— 3. Prétérit be + ing ———
interface Action {
  readonly base: Base;
  readonly obj: string;
  /** À l’imparfait, après le prénom. */
  readonly fr: string;
}
const action = (base: Base, obj: string, fr: string): Action => ({ base, obj, fr });
const ACTIONS: readonly Action[] = [
  action('cook', 'dinner', 'préparait le dîner'),
  action('write', 'an email', 'écrivait un courriel'),
  action('make', 'a model', 'fabriquait une maquette'),
  action('paint', 'a poster', 'peignait une affiche'),
  action('clean', 'the kitchen', 'nettoyait la cuisine'),
  action('watch', 'a film', 'regardait un film'),
  action('play', 'chess', 'jouait aux échecs'),
  action('run', 'in the park', 'courait dans le parc'),
  action('draw', 'a map', 'dessinait une carte'),
  action('eat', 'a sandwich', 'mangeait un sandwich'),
];
const STATES: readonly Action[] = [
  action('need', 'a shower', 'avait besoin d’une douche'),
  action('know', 'the answer', 'connaissait la réponse'),
  action('want', 'a drink', 'voulait une boisson'),
  action('like', 'the film', 'aimait le film'),
  action('believe', 'the story', 'croyait à cette histoire'),
  action('need', 'a break', 'avait besoin d’une pause'),
  action('know', 'the song', 'connaissait la chanson'),
];
const HOURS = [
  ['six', 18],
  ['seven', 19],
  ['eight', 20],
  ['nine', 21],
] as const;

const WHY_STARTS =
  'À une heure précise, le prétérit simple dit plutôt que l’action commence : elle n’est pas en cours.';
const WHY_NOW = 'Le présent be + ing parle de maintenant : ici, c’est hier soir.';
const WHY_AUX = 'was avec une seule personne ; were avec plusieurs.';
const ONGOING_STEP = 'Repère l’action déjà commencée et pas encore finie à ce moment.';
const ING_STEP = (s: Subject) => `Écris **${was(s)}**, puis le verbe en -ing.`;

function ingSpot(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const a = rng.pick(ACTIONS);
  const v = V(a.base);
  const [hour, h] = rng.pick(HOURS);
  const say = (form: string) => `At ${hour} o’clock yesterday evening, ${s.name} ${form} ${a.obj}.`;
  const good = say(`was ${v.ing}`);
  return qcm(
    rng,
    `Choisis la phrase : hier à ${h} h, ${s.name} ${a.fr}.`,
    good,
    [
      { label: say(v.past), why: WHY_STARTS },
      { label: say(`is ${v.ing}`), why: WHY_NOW },
    ],
    {
      hint: 'L’imparfait français montre une action en train de se faire, hier.',
      steps: [ONGOING_STEP, 'Cherche l’auxiliaire au passé suivi de -ing.', `Choisis : **${good}**`],
    },
  );
}

const arrived = (s: Subject) => (s.pronoun === 'she' ? 'est arrivée' : 'est arrivé');

function ingChoose(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const friend = otherThan(rng, s);
  const a = rng.pick(ACTIONS);
  const v = V(a.base);
  const say = (arrival: string, form: string) => `When ${friend.name} ${arrival}, ${s.name} ${form} ${a.obj}.`;
  const good = say('arrived', `was ${v.ing}`);
  return qcm(
    rng,
    `Choisis la phrase anglaise : « Quand ${friend.name} ${arrived(friend)}, ${s.name} ${a.fr}. »`,
    good,
    [
      { label: say('arrived', v.past), why: 'Ici, l’action commence après l’arrivée : elle n’était pas en cours.' },
      { label: say('arrived', `were ${v.ing}`), why: WHY_AUX },
      { label: say('was arriving', v.past), why: 'Les temps sont inversés : l’action longue prend be + ing.' },
    ],
    {
      hint: 'Une action dure déjà quand l’autre survient. Donne un temps à chacune.',
      steps: [ONGOING_STEP, ING_STEP(s), `Choisis : **${good}**`],
    },
  );
}

function ingType(rng: Rng): QuestionDraft {
  const s = rng.pick(SUBJECTS);
  const a = rng.pick(ACTIONS);
  const v = V(a.base);
  const [hour] = rng.pick(HOURS);
  const good = `${was(s)} ${v.ing}`;
  return typed(
    `Écris « to ${v.base} » au prétérit be + ing : « At ${hour} o’clock yesterday evening, ${s.name} … ${a.obj}. »`,
    [good],
    [
      { text: v.ing, why: 'Il manque was ou were devant le verbe en -ing.' },
      { text: `${otherWas(s)} ${v.ing}`, why: WHY_AUX },
      { text: `${s.plural ? 'are' : 'is'} ${v.ing}`, why: WHY_NOW },
      { text: v.past, why: 'C’est le prétérit simple : la consigne demande be + ing.' },
      { text: `${was(s)} ${v.base}`, why: 'Après was ou were, ce temps demande la forme en -ing.' },
    ],
    'Il faut deux mots. Compte les personnes pour choisir le premier.',
    [ONGOING_STEP, ING_STEP(s), `Écris les deux mots : **${good}**`],
  );
}

function ingState(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const state = coin(rng);
  const a = rng.pick(state ? STATES : ACTIONS);
  const v = V(a.base);
  const [hour, h] = rng.pick(HOURS);
  const good = state ? v.past : `was ${v.ing}`;
  return typed(
    `Écris « to ${v.base} » au prétérit simple ou be + ing (hier à ${h} h, ${s.name} ${a.fr}) : « At ${hour} o’clock yesterday evening, ${s.name} … ${a.obj}. »`,
    [good],
    state
      ? [
          { text: `was ${v.ing}`, why: 'C’est un verbe d’état : il reste normalement au prétérit simple.' },
          { text: v.base, why: 'Le fait est passé : le verbe doit changer de forme.' },
          { text: v.s, why: 'C’est le présent : la scène se passe hier.' },
        ]
      : [
          { text: v.past, why: WHY_STARTS },
          { text: `is ${v.ing}`, why: WHY_NOW },
          { text: v.ing, why: 'Il manque was devant le verbe en -ing.' },
        ],
    'Ce verbe montre-t-il une action que l’on voit, ou un état dans la tête ?',
    [
      'Classe le verbe : action que l’on voit, ou état comme savoir et aimer.',
      state ? 'Garde le **prétérit simple** : c’est un **verbe d’état**.' : ING_STEP(s),
      `Écris la réponse : **${good}**`,
    ],
  );
}

interface Break {
  readonly who: string;
  readonly base: Base;
  readonly tail: string;
  readonly fr: string;
}
const breaks = (who: string, base: Base, tail: string, fr: string): Break => ({ who, base, tail, fr });
const BREAKS: readonly Break[] = [
  breaks('the lights', 'go', ' out', 'la lumière s’éteint'),
  breaks('the dog', 'bark', '', 'le chien aboie'),
  breaks('the alarm', 'start', '', 'l’alarme se déclenche'),
  breaks('the music', 'stop', '', 'la musique s’arrête'),
  breaks('the rain', 'start', '', 'la pluie se met à tomber'),
  breaks('a neighbour', 'arrive', '', 'un voisin arrive'),
];
const FEELINGS: readonly Action[] = [
  action('need', 'a break', 'avait besoin d’une pause'),
  action('want', 'a drink', 'voulait une boisson'),
  action('want', 'a snack', 'voulait un goûter'),
  action('need', 'some help', 'avait besoin d’aide'),
];

const IGNORED: readonly Action[] = [
  action('listen', 'to the radio', 'n’écoutait pas la radio'),
  action('watch', 'the screen', 'ne regardait pas l’écran'),
  action('eat', 'the cake', 'ne mangeait pas le gâteau'),
  action('clean', 'the table', 'ne nettoyait pas la table'),
];

function ingDocument(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const friend = otherThan(rng, s);
  const a = rng.pick(ACTIONS);
  const v = V(a.base);
  const b = rng.pick(BREAKS);
  const sudden = V(b.base);
  const f = rng.pick(FEELINGS);
  const feel = V(f.base);
  const n = rng.pick(IGNORED);
  const ignored = V(n.base);
  const [hour, h] = rng.pick(HOURS);
  const gaps = [
    gap(`At ${hour} o’clock yesterday evening, ${s.name} `, ` (${v.base}) ${a.obj}.`, `was ${v.ing}`),
    gap('What ', ` ${friend.name}`, 'was'),
    gap('', ' (do)?', 'doing'),
    gap(`${cap(friend.pronoun)} `, ` (not / ${ignored.base}) ${n.obj}.`, ...not('was', ignored.ing)),
    gap(`Suddenly, ${b.who} `, ` (${sudden.base})${b.tail}.`, sudden.past),
    gap(`${s.name} `, ` (${feel.base}) ${f.obj}.`, feel.past),
  ];
  return {
    prompt: `Lis le plan de l’histoire ${de(s.name)}, puis raconte-la au prétérit simple ou be + ing.`,
    figure: {
      kind: 'document',
      title: 'Story plan',
      lines: [
        `Hier à ${h} h : ${s.name} ${a.fr}.`,
        `Question : que faisait ${friend.name} à ce moment-là ?`,
        `Pendant ce temps : ${friend.name} ${n.fr}.`,
        `Soudain : ${b.fr}.`,
        `Alors : ${s.name} ${f.fr}.`,
      ],
      credit: WRITTEN,
    },
    answer: story(gaps),
    hint: 'Trois cas : action qui dure, fait soudain, ou verbe d’état. Classe chaque phrase.',
    steps: [
      'Mets en **be + ing** le décor, la question et l’action niée.',
      'Mets au prétérit simple le fait soudain et le **verbe d’état**.',
      `Retiens les réponses : **${solutions(gaps)}**`,
    ],
  };
}

const pastIng: Skill = {
  id: 'a3-preterit-be-ing',
  title: 'Maîtriser le prétérit be + ing',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Le **prétérit be + ing** (was ou were, puis -ing) montre une action en cours : I was reading at noon.',
      'Un **verbe d’état** (savoir, aimer, avoir besoin) reste normalement au **prétérit simple**.',
    ],
    source: source('le prétérit en be + -ing', '« Past continuous », « Past continuous and past simple »'),
    sources: [PROG, CYCLE4, 'bc-past-continuous', 'bc-past-continuous-simple', 'british-council-irregular-verbs'],
  },
  sens: [
    sens(
      'usage',
      'Ce temps te sert à montrer qu’une activité a duré un moment, pas juste un instant.',
      'bc-past-continuous-simple',
      'The past continuous can also show that an activity was in progress for some time, not just for a moment.',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return ingSpot(rng);
    if (level === 2) return ingChoose(rng);
    if (level === 3) return ingType(rng);
    if (level === 4) return ingState(rng);
    return ingDocument(rng);
  },
};

// ——— 4. Choisir le temps ———
export type Tense = 'present' | 'presentIng' | 'past' | 'pastIng' | 'perfect' | 'pastPerfect';
const TENSES: readonly Tense[] = ['present', 'presentIng', 'past', 'pastIng', 'perfect', 'pastPerfect'];
const NAME: Record<Tense, string> = {
  present: 'présent simple',
  presentIng: 'présent be + ing',
  past: 'prétérit simple',
  pastIng: 'prétérit be + ing',
  perfect: 'present perfect',
  pastPerfect: 'past perfect',
};
const SHAPE: Record<Tense, string> = {
  present: 'Le présent simple tient en un verbe, avec -s pour he ou she.',
  presentIng: 'Le présent be + ing associe am, is ou are à la forme en -ing.',
  past: 'Le prétérit simple tient en un verbe au passé.',
  pastIng: 'Le prétérit be + ing associe was ou were à la forme en -ing.',
  perfect: 'Le present perfect associe have ou has au participe passé.',
  pastPerfect: 'Le past perfect associe had au participe passé.',
};
/** Situation, dite à l’élève sans nommer le temps. */
const CUE: Record<Tense, string> = {
  present: 'habitude d’aujourd’hui',
  presentIng: 'en ce moment même',
  past: 'fait terminé, vu comme un tout',
  pastIng: 'action déjà en cours à ce moment passé',
  perfect: 'bilan jusqu’à maintenant',
  pastPerfect: 'bilan avant un moment passé',
};
const FIND: Record<Tense, string> = {
  present: 'Repère une habitude actuelle.',
  presentIng: 'Repère une action qui se déroule maintenant.',
  past: 'Repère un fait terminé, daté dans le passé.',
  pastIng: 'Repère une action en cours à un moment passé.',
  perfect: 'Repère un bilan qui touche maintenant.',
  pastPerfect: 'Repère un bilan arrêté avant un moment passé.',
};
const USE: Record<Tense, string> = {
  present: 'Une habitude actuelle demande le présent simple.',
  presentIng: 'Une action en cours maintenant demande le présent be + ing.',
  past: 'Un fait terminé et daté demande le prétérit simple.',
  pastIng: 'Une action en cours dans le passé demande le prétérit be + ing.',
  perfect: 'Un bilan jusqu’à maintenant demande le present perfect.',
  pastPerfect: 'Un bilan avant un moment passé demande le past perfect.',
};

interface Hobby {
  readonly base: Base;
  readonly noun: string;
  readonly count: string;
  readonly fr: string;
}
const hobby = (base: Base, count: string, noun: string, fr: string): Hobby => ({ base, count, noun, fr });
export const HOBBIES: readonly Hobby[] = [
  hobby('paint', 'three', 'posters', 'Affiches'),
  hobby('write', 'four', 'postcards', 'Cartes postales'),
  hobby('take', 'ten', 'photos', 'Photos'),
  hobby('make', 'two', 'models', 'Maquettes'),
  hobby('draw', 'five', 'maps', 'Dessins de cartes'),
  hobby('play', 'two', 'games', 'Parties de jeu'),
];

/** Forme affirmative pour une seule personne. */
export function formOf(t: Tense, v: Verb): string {
  if (t === 'present') return v.s;
  if (t === 'presentIng') return `is ${v.ing}`;
  if (t === 'past') return v.past;
  if (t === 'pastIng') return `was ${v.ing}`;
  if (t === 'perfect') return `has ${v.participle}`;
  return `had ${v.participle}`;
}
const affirmatives = (t: Tense, v: Verb): readonly string[] => {
  const good = formOf(t, v);
  if (t === 'presentIng') return [good, `’s ${v.ing}`];
  if (t === 'perfect') return [good, `’s ${v.participle}`];
  if (t === 'pastPerfect') return [good, `’d ${v.participle}`, `had already ${v.participle}`];
  return [good];
};
/** Forme négative pour une seule personne : la forme montrée, puis les autres écritures. */
function negatives(t: Tense, v: Verb): readonly string[] {
  if (t === 'present') return not('does', v.base);
  if (t === 'presentIng') return [...not('is', v.ing), `’s not ${v.ing}`];
  if (t === 'past') return not('did', v.base);
  if (t === 'pastIng') return not('was', v.ing);
  if (t === 'perfect') return [...not('has', v.participle), `’s not ${v.participle}`];
  return [...not('had', v.participle), `’d not ${v.participle}`];
}

/** Phrase à un trou : début, fin. */
function frame(t: Tense, s: Subject, h: Hobby): readonly [string, string] {
  const frames: Record<Tense, readonly [string, string]> = {
    present: [`${s.name} `, ` ${h.noun} every Saturday.`],
    presentIng: [`Look! ${s.name} `, ` ${h.noun} right now.`],
    past: [`Yesterday, ${s.name} `, ` ${h.count} ${h.noun}, then ${s.pronoun} went home.`],
    pastIng: [`${s.name} `, ` ${h.noun} when the phone rang.`],
    perfect: [`${s.name} `, ` ${h.count} ${h.noun} so far.`],
    pastPerfect: [`By the time the club closed, ${s.name} `, ` ${h.count} ${h.noun}.`],
  };
  return frames[t];
}
function negativeFrame(t: Tense, s: Subject, h: Hobby): readonly [string, string] {
  const frames: Record<Tense, readonly [string, string]> = {
    present: [`${s.name} `, ` ${h.noun} on Saturdays: ${s.pronoun} has no time.`],
    presentIng: [`Look! ${s.name} `, ` ${h.noun} right now: ${s.pronoun} is reading.`],
    past: [`${s.name} `, ` any ${h.noun} even once last week.`],
    pastIng: [`When the phone rang, ${s.name} `, ` ${h.noun}: ${s.pronoun} was reading.`],
    perfect: [`${s.name} `, ` any ${h.noun} so far.`],
    pastPerfect: [`By the time the club closed, ${s.name} `, ` any ${h.noun}.`],
  };
  return frames[t];
}

/** Erreur de temps : ce que demande le temps choisi à tort, puis la situation de la phrase. */
const mistake = (chosen: Tense, t: Tense) => `${USE[chosen]} Ici : ${CUE[t]}.`;

const pickTense = (rng: Rng) => ({ s: rng.pick(SINGLES), h: rng.pick(HOBBIES), t: rng.pick(TENSES) });

function tenseSpot(rng: Rng): QuestionDraft {
  const { s, h, t } = pickTense(rng);
  const [a, b] = frame(t, s, h);
  const wrong = some(
    rng,
    TENSES.filter((x) => x !== t),
    2,
  );
  return qcm(
    rng,
    `Choisis le nom du temps du verbe « to ${h.base} » : « ${a}${formOf(t, V(h.base))}${b} »`,
    NAME[t],
    wrong.map((w) => ({ label: NAME[w], why: SHAPE[w] })),
    {
      hint: 'Observe ce verbe : un ou deux mots ? Au présent ou au passé ?',
      steps: [
        `Repère le verbe « to ${h.base} » dans la phrase.`,
        'Regarde son auxiliaire, s’il y en a un, puis sa forme.',
        `Choisis : **${NAME[t]}**`,
      ],
    },
  );
}

/** Distracteurs sûrs : aucune de ces formes ne convient à la situation indiquée. */
const WRONG: Record<Tense, readonly Tense[]> = {
  present: ['presentIng', 'pastIng'],
  presentIng: ['present', 'past'],
  past: ['perfect', 'present', 'presentIng'],
  pastIng: ['presentIng', 'perfect', 'present'],
  perfect: ['past', 'present', 'presentIng'],
  pastPerfect: ['perfect', 'present', 'presentIng'],
};

function tenseChoose(rng: Rng): QuestionDraft {
  const { s, h, t } = pickTense(rng);
  const v = V(h.base);
  const [a, b] = frame(t, s, h);
  const good = formOf(t, v);
  const wrong = WRONG[t].map((w) => ({ label: formOf(w, v), why: mistake(w, t) }));
  if (t === 'present') wrong.push({ label: v.base, why: 'Avec he ou she, le présent simple prend un -s.' });
  if (t === 'presentIng') wrong.push({ label: v.ing, why: 'La forme en -ing ne s’emploie pas seule.' });
  return qcm(rng, `Choisis la forme (${CUE[t]}) : « ${a}…${b} »`, good, wrong, {
    hint: 'Relie la situation entre parenthèses à un temps, puis vérifie la forme.',
    steps: [FIND[t], `Choisis le **${NAME[t]}**.`, `Complète avec : **${good}**`],
  });
}

const LIST = 'présent simple ou be + ing, prétérit simple ou be + ing, present perfect, past perfect';

function tenseType(rng: Rng): QuestionDraft {
  const { s, h, t } = pickTense(rng);
  const v = V(h.base);
  const [a, b] = frame(t, s, h);
  const good = formOf(t, v);
  return typed(
    `Écris « to ${v.base} » au bon temps (${LIST}). Situation : ${CUE[t]}. « ${a}…${b} »`,
    affirmatives(t, v),
    TENSES.filter((x) => x !== t).map((w) => ({ text: formOf(w, v), why: mistake(w, t) })),
    'Associe la situation à un temps. Forme ensuite le verbe.',
    [FIND[t], `Utilise le **${NAME[t]}**.`, `Écris la réponse : **${good}**`],
  );
}

function tenseNegative(rng: Rng): QuestionDraft {
  const { s, h, t } = pickTense(rng);
  const v = V(h.base);
  const [a, b] = negativeFrame(t, s, h);
  const accepted = negatives(t, v);
  const good = accepted[0] ?? '';
  return typed(
    `Écris « to ${v.base} » avec not, au bon temps (${LIST}). Situation : ${CUE[t]}. « ${a}…${b} »`,
    accepted,
    TENSES.filter((x) => x !== t).map((w) => ({ text: negatives(w, v)[0] ?? '', why: mistake(w, t) })),
    'Choisis le temps, puis place la négation sur le mot qui aide le verbe.',
    [FIND[t], `Utilise le **${NAME[t]}** à la forme négative.`, `Écris la réponse : **${good}**`],
  );
}

function tenseDocument(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const tenses = some(rng, TENSES, 5);
  const rows = some(rng, HOBBIES, 5).map((h, i) => {
    const t = tenses[i] ?? 'past';
    const v = V(h.base);
    const [a, b] = frame(t, s, h);
    return {
      line: `${h.fr} : ${CUE[t]}.`,
      gap: gap(a, ` (${v.base})${b}`, ...affirmatives(t, v)),
    };
  });
  const gaps = rows.map((r) => r.gap);
  return {
    prompt: `Lis les notes sur ${s.name}, puis complète le texte avec le temps qui convient à chaque activité.`,
    figure: {
      kind: 'document',
      title: `Notes about ${s.name}`,
      lines: rng.shuffle(rows.map((r) => r.line)),
      credit: WRITTEN,
    },
    answer: story(gaps),
    hint: 'Pour chaque phrase, retrouve la ligne qui parle de la même activité.',
    steps: [
      'Associe chaque phrase à sa note, grâce à l’activité.',
      'Cherche si la situation touche maintenant ou un moment passé. Choisis ensuite le temps.',
      `Retiens les réponses : **${solutions(gaps)}**`,
    ],
  };
}

const chooseTense: Skill = {
  id: 'a3-choisir-temps',
  title: 'Choisir le bon temps',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Cherche d’abord le moment : maintenant, une habitude, un fait fini ou un bilan.',
      'Le **present perfect** touche maintenant ; le **past perfect** regarde avant un moment passé.',
      'L’action en cours prend be + ing, au présent ou au passé.',
    ],
    source: source(
      'opérer des choix entre les temps',
      '« Present simple », « Present continuous », « Past continuous », « Present perfect », « Past perfect »',
    ),
    sources: [
      PROG,
      CYCLE4,
      'bc-present-simple',
      'bc-present-continuous',
      'bc-past-continuous-simple',
      'bc-present-perfect',
      'bc-past-perfect',
      'british-council-irregular-verbs',
    ],
  },
  sens: [
    sens(
      'usage',
      'Bien choisir tes temps montre comment deux actions du passé sont liées.',
      'bc-past-continuous-simple',
      'The past continuous and the past simple help us to show how two past actions or situations are connected.',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return tenseSpot(rng);
    if (level === 2) return tenseChoose(rng);
    if (level === 3) return tenseType(rng);
    if (level === 4) return tenseNegative(rng);
    return tenseDocument(rng);
  },
};

export const ENGLISH_PAST_3E_CHAPTER: Chapter = {
  id: 'a3-present-perfect',
  subject: 'anglais',
  grade: '3e',
  domain: 'langue',
  title: 'Les temps du passé',
  skills: [eitherTense, pastPerfect, pastIng, chooseTense],
};
