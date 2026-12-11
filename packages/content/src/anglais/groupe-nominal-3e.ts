import type { Chapter, Level, QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { at, some } from './temps.ts';
import { WRITTEN } from './outils-5e.ts';
import { gap, qcm, sens, solutions, story, typed, type Gap } from './outils-4e.ts';
import { verbForms } from './passif-3e.ts';

/**
 * Anglais 3e — « Groupe nominal » (lot an-3e-05, docs/adr/0034). Programme d’anglais du collège (arrêté du
 * 5 mai 2025) ; règles : British Council (voir groupe-nominal-3e-faits.ts).
 */
const PROG = 'anglais-college-2025';
const PHRASAL = 'bc-phrasal-verbs';
const MULTI = 'bc-multi-word-verbs';
const QUANT = 'bc-quantifiers';
const C1 = 'bc-c1-noun-modifiers';
const MODIF = 'bc-noun-modifiers';
const ADJ = 'bc-adjectives';
const INT = 'bc-intensifiers';
const AFF = 'bct-prefix-suffix';
const IRR = 'british-council-irregular-verbs';
const reference = (detail: string) =>
  `Programme d’anglais du collège (arrêté du 5 mai 2025), classe de 3e — ${detail}. Règles : British Council (grammaire LearnEnglish).`;

export interface Wrong {
  readonly text: string;
  readonly why: string;
}
export const wrong = (text: string, why: string): Wrong => ({ text, why });
const choices = (list: readonly Wrong[]) => list.map((w) => ({ label: w.text, why: w.why }));

type Make = (rng: Rng) => QuestionDraft;
const pickLevel = (level: Level, rng: Rng, by: readonly [Make, Make, Make, Make, Make]) => at(by, level - 1)(rng);

// ——— QCM et saisie communs ———
export interface Choose {
  readonly prompt: string;
  readonly right: string;
  readonly wrong: readonly Wrong[];
  /** Explication propre à la question ; sinon celle du niveau. */
  readonly how?: readonly [string, string];
}
export function choose(rng: Rng, list: readonly Choose[], hint: string, how: readonly [string, string]): QuestionDraft {
  const c = rng.pick(list);
  return qcm(rng, c.prompt, c.right, choices(c.wrong), {
    hint,
    steps: [...(c.how ?? how), `Choisis : **${c.right}**`],
  });
}

export interface Write {
  readonly prompt: string;
  readonly accepted: readonly string[];
  readonly traps: readonly Wrong[];
  readonly how?: readonly [string, string];
}
export function write(rng: Rng, list: readonly Write[], hint: string, how: readonly [string, string]): QuestionDraft {
  const w = rng.pick(list);
  return typed(w.prompt, w.accepted, w.traps, hint, [
    'Lis la consigne et la phrase en entier.',
    ...(w.how ?? how),
    `Écris : **${at(w.accepted, 0)}**`,
  ]);
}

/** Document : une phrase à un trou par groupe, dans un ordre variable ; tous les groupes sont présents. */
export interface Line {
  readonly note: string;
  readonly gap: Gap;
}
export const line = (note: string, before: string, after: string, ...accepted: string[]): Line => ({
  note,
  gap: gap(before, after, ...accepted),
});
export interface Sheet {
  readonly title: string;
  readonly prompt: string;
  readonly hint: string;
  readonly how: readonly [string, string];
}
/** Quatre phrases numérotées ; les notes numérotées sont montrées dans le document, après le texte éventuel. */
export function documentTask(
  rng: Rng,
  lines: readonly Line[],
  sheet: Sheet,
  text: readonly string[] = [],
): QuestionDraft {
  const gaps = lines.map((l, i) => ({ ...l.gap, before: `${i + 1}. ${l.gap.before}` }));
  return {
    prompt: sheet.prompt,
    figure: {
      kind: 'document',
      title: sheet.title,
      lines: [...text, ...lines.map((l, i) => `${i + 1}. ${l.note}`)],
      credit: WRITTEN,
    },
    answer: story(gaps),
    traps: [],
    hint: sheet.hint,
    steps: [
      'Lis le document en entier avant de répondre.',
      ...sheet.how,
      `Écris dans l’ordre : **${solutions(gaps)}**`,
    ],
  };
}
/** Une ligne tirée dans chaque groupe, groupes dans un ordre variable. */
export const oneOfEach = (rng: Rng, groups: readonly (readonly Line[])[]) =>
  some(
    rng,
    groups.map((g) => rng.pick(g)),
    groups.length,
  );

const capital = (s: string) => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

// ——— 1. Verbes à particule ———
type Order = 'separable' | 'inseparable' | 'two';
export interface PhrasalVerb {
  readonly base: string;
  /** Particule ou particules attendues ; les suivantes sont d’autres écritures justes. */
  readonly particles: readonly string[];
  readonly fr: string;
  readonly order: Order;
  /** Phrase à la base verbale, après la particule : « … + rest ». */
  readonly start: string;
  readonly rest: string;
}
const pv = (
  base: string,
  particles: readonly string[],
  fr: string,
  order: Order,
  [start, rest]: readonly [string, string],
): PhrasalVerb => ({ base, particles, fr, order, start, rest });

export const PHRASALS: readonly PhrasalVerb[] = [
  pv('call', ['off'], 'annuler', 'separable', ['They may', 'the match.']),
  pv('bring', ['up'], 'aborder un sujet', 'separable', ['I want to', 'this subject.']),
  pv('fill', ['in', 'out', 'up'], 'remplir un formulaire', 'separable', ['Please', 'this form.']),
  pv('pick', ['up'], 'aller chercher en voiture', 'separable', ['Can you', 'my brother at five?']),
  pv('turn', ['down'], 'refuser une offre', 'separable', ['She may', 'the job.']),
  pv('come', ['across', 'upon'], 'trouver par hasard', 'inseparable', ['You may', 'old photos in the attic.']),
  pv('turn', ['into'], 'devenir, se transformer en', 'inseparable', ['The caterpillar will', 'a butterfly.']),
  pv('get', ['over'], 'se remettre de', 'inseparable', ['He needs time to', 'the flu.']),
  pv('look', ['into'], 'enquêter sur', 'inseparable', ['The police will', 'the problem.']),
  pv('take', ['after'], 'ressembler à quelqu’un de sa famille', 'inseparable', ['Babies often', 'their parents.']),
  pv('count', ['on', 'upon'], 'compter sur', 'inseparable', ['You can always', 'your best friend.']),
  pv('come', ['up with'], 'trouver une idée', 'two', ['We must', 'a better plan.']),
  pv('get', ['rid of'], 'se débarrasser de', 'two', ['Let’s', 'these old magazines.']),
  pv('get', ['on with', 'along with'], 'bien s’entendre avec', 'two', ['I want to', 'my new classmates.']),
  pv('put', ['up with'], 'supporter une chose pénible', 'two', ['I can’t', 'this noise.']),
  pv('look', ['forward to'], 'attendre avec impatience', 'two', ['I always', 'the summer holidays.']),
];
export const phrasalName = (v: PhrasalVerb) => `${v.base} ${at(v.particles, 0)}`;
const sentenceOf = (v: PhrasalVerb) => `${v.start} ${phrasalName(v)} ${v.rest}`;

const meansOf = (v: PhrasalVerb) => `Retiens que « ${phrasalName(v)} » veut dire « ${v.fr} ».`;
const WHY_PARTICLE = 'Avec cette particule, le verbe ne garde pas le sens demandé.';

function phrasalMeaning(rng: Rng): QuestionDraft {
  const v = rng.pick(PHRASALS);
  const wrongs = some(
    rng,
    PHRASALS.filter((x) => x !== v),
    2,
  );
  return qcm(
    rng,
    `Choisis le sens de « ${phrasalName(v)} » dans : « ${sentenceOf(v)} »`,
    capital(v.fr),
    wrongs.map((w) => ({
      label: capital(w.fr),
      why: `« ${capital(w.fr)} » est le sens de « ${phrasalName(w)} ». La particule change le sens.`,
    })),
    {
      hint: 'Lis la phrase entière : le contexte aide à deviner le sens.',
      steps: [
        'Repère le verbe et la ou les petites particules qui le suivent.',
        meansOf(v),
        `Choisis : **${capital(v.fr)}**`,
      ],
    },
  );
}

function phrasalPick(rng: Rng): QuestionDraft {
  const v = rng.pick(PHRASALS);
  const wrongs = some(
    rng,
    PHRASALS.filter((x) => x !== v),
    3,
  );
  return qcm(
    rng,
    `Choisis le verbe à particule qui veut dire « ${v.fr} » : « ${v.start} … ${v.rest} »`,
    phrasalName(v),
    wrongs.map((w) => ({ label: phrasalName(w), why: `« ${phrasalName(w)} » veut dire « ${w.fr} ».` })),
    {
      hint: 'Élimine d’abord les verbes dont tu connais le sens.',
      steps: ['Lis le sens demandé en français.', meansOf(v), `Choisis : **${phrasalName(v)}**`],
    },
  );
}

const PARTICLE_TRAPS = ['up', 'off', 'down', 'in', 'on', 'out', 'over', 'into', 'after'] as const;
const PHRASAL_WRITES: readonly Write[] = PHRASALS.map((v) => ({
  prompt: `Complète avec la ou les particules (sens : « ${v.fr} ») : « ${v.start} ${v.base} … ${v.rest} »`,
  accepted: v.particles,
  traps: PARTICLE_TRAPS.filter((p) => !v.particles.includes(p)).map((p) => wrong(p, WHY_PARTICLE)),
  how: [meansOf(v), 'Écris seulement ce qui manque après le verbe.'],
}));

/** [phrase de départ, pronom, verbe seul, particules, début de phrase réécrite]. */
export const REWRITES: readonly (readonly [string, string, Order, string, string, string])[] = [
  ['They called off the match.', 'it', 'separable', 'called', 'off', 'They'],
  ['She brought up the problem.', 'it', 'separable', 'brought', 'up', 'She'],
  ['I will fill in the form.', 'it', 'separable', 'fill', 'in', 'I will'],
  ['I will pick up my sister.', 'her', 'separable', 'pick', 'up', 'I will'],
  ['He turned down the offer.', 'it', 'separable', 'turned', 'down', 'He'],
  ['She came across an old photo.', 'it', 'inseparable', 'came', 'across', 'She'],
  ['The police looked into the case.', 'it', 'inseparable', 'looked', 'into', 'The police'],
  ['Lisa got over the flu.', 'it', 'inseparable', 'got', 'over', 'Lisa'],
  ['I can count on my friends.', 'them', 'inseparable', 'count', 'on', 'I can'],
  ['We put up with the noise.', 'it', 'two', 'put', 'up with', 'We'],
  ['Emir came up with this idea.', 'it', 'two', 'came', 'up with', 'Emir'],
  ['Maya got rid of the old chair.', 'it', 'two', 'got', 'rid of', 'Maya'],
  ['I get on with my neighbours.', 'them', 'two', 'get', 'on with', 'I'],
  ['I look forward to the holidays.', 'them', 'two', 'look', 'forward to', 'I'],
];

const WHY_BETWEEN = 'Ce verbe est séparable : le pronom se place entre le verbe et la particule.';
const WHY_AFTER = 'Ce verbe ne se sépare pas : le pronom vient après la ou les particules.';

const PLACE: Record<Order, (name: string) => readonly [string, string]> = {
  separable: (name) => [`Retiens que « ${name} » est séparable.`, 'Mets le pronom entre le verbe et la particule.'],
  inseparable: (name) => [`Retiens que « ${name} » ne se sépare pas.`, 'Mets le pronom après la particule.'],
  two: (name) => [
    `Compte les particules de « ${name} » : il y en a deux.`,
    'Garde-les ensemble, puis mets le pronom après.',
  ],
};

const PHRASAL_REWRITES: readonly Write[] = REWRITES.map(([from, pronoun, order, verb, particle, start]) => {
  const split = `${start} ${verb} ${pronoun} ${particle}`;
  const joined = `${start} ${verb} ${particle} ${pronoun}`;
  const right = order === 'separable' ? split : joined;
  // « I will » s’écrit aussi « I’ll ».
  const short = right.startsWith('I will ') ? [right.replace('I will ', 'I’ll ')] : [];
  const words = particle.split(' ');
  const inside = `${start} ${verb} ${at(words, 0)} ${pronoun} ${words.slice(1).join(' ')}`;
  return {
    prompt: `Réécris la phrase en remplaçant le complément par « ${pronoun} ». Écris toute la phrase : « ${from} »`,
    accepted: [right, ...short],
    traps: [
      order === 'separable' ? wrong(joined, WHY_BETWEEN) : wrong(split, WHY_AFTER),
      ...(order === 'two' ? [wrong(inside, 'Les deux particules restent ensemble, avant le pronom.')] : []),
      wrong(`${start} ${verb} ${pronoun}`, 'La particule a disparu : le sens change.'),
    ],
    how: PLACE[order](`${verb} ${particle}`),
  };
});

/** Note du niveau 5 : sens en français, verbe, pronom ; la phrase porte le trou. */
interface Told {
  readonly base: string;
  readonly particles: readonly string[];
  readonly pronoun: string;
  readonly order: Order;
}
const told = (fr: string, [before, after]: readonly [string, string], v: Told): Line => {
  const past = verbForms(v.base).past;
  return line(
    `${capital(fr)} (verbe : ${v.base} ; pronom : ${v.pronoun})`,
    before,
    after,
    ...v.particles.map((p) => (v.order === 'separable' ? `${past} ${v.pronoun} ${p}` : `${past} ${p} ${v.pronoun}`)),
  );
};
const verbWith = (base: string, particles: readonly string[], order: Order, pronoun = 'it'): Told => ({
  base,
  particles,
  pronoun,
  order,
});

const PHRASAL_DOC: readonly (readonly Line[])[] = [
  [
    told('annuler', ['The match? The coach ', ' yesterday.'], verbWith('call', ['off'], 'separable')),
    told('refuser', ['The job? My cousin ', ' last week.'], verbWith('turn', ['down'], 'separable')),
  ],
  [
    told('aborder le sujet', ['The problem? Maya ', ' at lunch.'], verbWith('bring', ['up'], 'separable')),
    told(
      'aller chercher en voiture',
      ['Tom was at the station. Dad ', ' at eight.'],
      verbWith('pick', ['up'], 'separable', 'him'),
    ),
  ],
  [
    told(
      'trouver par hasard',
      ['The old photo? I ', ' in a box yesterday.'],
      verbWith('come', ['across', 'upon'], 'inseparable'),
    ),
    told('se remettre de', ['The flu? Lisa ', ' quickly last winter.'], verbWith('get', ['over'], 'inseparable')),
    told('enquêter sur', ['The theft? The police ', ' last month.'], verbWith('look', ['into'], 'inseparable')),
  ],
  [
    told('trouver l’idée', ['The idea? Emir ', ' on Monday.'], verbWith('come', ['up with'], 'two')),
    told('supporter', ['The noise? We ', ' for one hour yesterday.'], verbWith('put', ['up with'], 'two')),
    told('se débarrasser de', ['The old sofa? Mum ', ' on Saturday.'], verbWith('get', ['rid of'], 'two')),
  ],
];

const phrasalSkill: Skill = {
  id: 'a3-phrasal-verbs',
  title: 'Comprendre les verbes à particule',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Un **verbe à particule** réunit un verbe et une ou deux **particules**, qui changent souvent le sens.',
      'S’il est séparable, le **pronom complément** va au milieu : She gave it back.',
      'Sinon, ou avec deux particules, le pronom vient après : Who looks after her?',
    ],
    source: reference('quelques verbes à particule (« phrasal verbs »)'),
    sources: [PROG, PHRASAL, MULTI, IRR],
  },
  sens: [
    sens(
      'usage',
      'Les verbes à particule sont très courants en anglais, surtout quand le ton est familier.',
      PHRASAL,
      'Phrasal verbs are very common in English, especially in more informal contexts.',
    ),
  ],
  generate: (rng, level: Level) =>
    pickLevel(level, rng, [
      phrasalMeaning,
      phrasalPick,
      (r) =>
        write(r, PHRASAL_WRITES, 'Relis le sens demandé, puis retrouve le verbe complet que tu as appris.', [
          'Associe le sens français au verbe à particule que tu connais.',
          'Écris seulement ce qui manque après le verbe.',
        ]),
      (r) =>
        write(r, PHRASAL_REWRITES, 'Demande-toi si le verbe peut se couper en deux.', [
          'Décide si le verbe est séparable ou non, et compte les particules.',
          'Place le pronom au milieu s’il est séparable, après la particule sinon.',
        ]),
      (r) =>
        documentTask(r, oneOfEach(r, PHRASAL_DOC), {
          title: 'Phone messages',
          prompt:
            'Entraînement brevet. Complète au prétérit, avec le verbe à particule et le pronom indiqués dans les notes.',
          hint: 'Pour chaque note : quelle particule ? Le verbe se coupe-t-il ?',
          how: [
            'Trouve la particule grâce au sens, puis mets le verbe au **prétérit**.',
            'Mets le pronom au milieu si le verbe est séparable, à la fin sinon.',
          ],
        }),
    ]),
};

// ——— 2. both, either, every, each ———
type Det = 'Both' | 'Either' | 'Every' | 'Each';
const DET_WHY: Record<Det, string> = {
  Both: 'both parle de deux éléments à la fois : nom et verbe au pluriel.',
  Either: 'either désigne l’un ou l’autre de deux éléments : nom et verbe au singulier.',
  Every: 'every désigne tous les éléments d’un groupe : nom et verbe au singulier.',
  Each: 'each prend les éléments un par un : nom et verbe au singulier.',
};
const det = (d: Det) => wrong(d, DET_WHY[d]);

/** [sens, phrase, bonne réponse, deux distracteurs]. Every et Each ne sont jamais proposés ensemble. */
const DET_MEANING: readonly (readonly [string, string, Det, Det, Det])[] = [
  ['les deux', '… my parents are doctors.', 'Both', 'Every', 'Either'],
  ['les deux', '… windows are open.', 'Both', 'Each', 'Either'],
  ['les deux', '… my brothers play chess.', 'Both', 'Every', 'Either'],
  ['l’un ou l’autre', 'You can take … bus: they go to the same place.', 'Either', 'Both', 'Every'],
  ['l’un ou l’autre', 'Sit on … side of the table, as you like.', 'Either', 'Both', 'Every'],
  ['tous, sans exception', '… child has a ticket.', 'Every', 'Both', 'Either'],
  ['tous, sans exception', '… shop was closed that day.', 'Every', 'Both', 'Either'],
  ['un par un', '… player gets one card.', 'Each', 'Both', 'Either'],
  ['un par un', '… answer is worth two points.', 'Each', 'Both', 'Either'],
];
const DET_L1: readonly Choose[] = DET_MEANING.map(([fr, sentence, right, a, b]) => ({
  prompt: `Choisis le mot qui convient (sens : « ${fr} ») : « ${sentence} »`,
  right,
  wrong: [det(a), det(b)],
  how: ['Lis le sens demandé et regarde le nom qui suit.', `Retiens ceci : ${DET_WHY[right]}`],
}));

/** [déterminant, singulier, pluriel, verbe au singulier, au pluriel, fin]. */
const DET_AGREE: readonly (readonly [Det, string, string, string, string, string])[] = [
  ['Both', 'door', 'doors', 'is', 'are', 'open.'],
  ['Both', 'girl', 'girls', 'has', 'have', 'a bike.'],
  ['Both', 'team', 'teams', 'is', 'are', 'ready.'],
  ['Every', 'pupil', 'pupils', 'has', 'have', 'a badge.'],
  ['Every', 'shop', 'shops', 'is', 'are', 'open.'],
  ['Each', 'player', 'players', 'has', 'have', 'a card.'],
  ['Each', 'room', 'rooms', 'is', 'are', 'clean.'],
  ['Either', 'day', 'days', 'is', 'are', 'fine.'],
  ['Either', 'road', 'roads', 'is', 'are', 'safe.'],
];
const WHY_NOUN = 'Regarde le déterminant : le nom doit-il être au singulier ou au pluriel ?';
const WHY_VERB = 'Le verbe s’accorde avec le groupe : both au pluriel, every, each et either au singulier.';
const DET_L2: readonly Choose[] = DET_AGREE.map(([d, one, many, singular, plural, end]) => {
  const both = d === 'Both';
  const noun = both ? many : one;
  const verb = both ? plural : singular;
  const otherNoun = both ? one : many;
  const otherVerb = both ? singular : plural;
  return {
    prompt: `Choisis la suite correcte : « ${d} … ${end} »`,
    right: `${noun} ${verb}`,
    wrong: [
      wrong(`${noun} ${otherVerb}`, WHY_VERB),
      wrong(`${otherNoun} ${verb}`, WHY_NOUN),
      wrong(`${otherNoun} ${otherVerb}`, DET_WHY[d]),
    ],
  };
});

/** [phrase, verbe, réponse, erreur]. */
const DET_VERBS: readonly (readonly [string, string, string, string])[] = [
  ['Both shops … open today.', 'be', 'are', 'is'],
  ['Every shop … open today.', 'be', 'is', 'are'],
  ['Either answer … correct.', 'be', 'is', 'are'],
  ['Both pupils … a locker.', 'have', 'have', 'has'],
  ['Each pupil … a locker.', 'have', 'has', 'have'],
  ['Every child … music.', 'like', 'likes', 'like'],
  ['Both children … music.', 'like', 'like', 'likes'],
  ['Each team … five players.', 'need', 'needs', 'need'],
  ['Both teams … new shirts.', 'need', 'need', 'needs'],
  ['Either bus … to the town centre.', 'go', 'goes', 'go'],
];
const DET_L3: readonly Write[] = DET_VERBS.map(([sentence, base, right, other]) => ({
  prompt: `Écris le verbe au présent simple (verbe : ${base}) : « ${sentence} »`,
  accepted: [right],
  traps: [wrong(other, WHY_VERB), ...(base === right || base === other ? [] : [wrong(base, 'Conjugue le verbe.')])],
}));

const DISTRIBUTORS: readonly Det[] = ['Both', 'Either', 'Every', 'Each'];
/** [sens, phrase, réponses justes]. */
const DET_FREE: readonly (readonly [string, string, readonly string[]])[] = [
  ['les deux', '… my hands are cold.', ['Both', 'Both of']],
  ['les deux', '… answers are correct.', ['Both', 'Both the', 'Both of the']],
  ['les deux', 'There are trees on … sides of the road.', ['both', 'both the', 'both of the']],
  ['n’importe lequel des deux', 'Come on Monday or Friday: … day is fine.', ['Either']],
  ['l’un ou l’autre', 'You can use … door: the two lead outside.', ['either']],
  ['l’un des deux, peu importe', 'Here are two pens. Take … one.', ['either']],
  ['chacun, sans exception', 'There are thirty seats and … seat has a number.', ['every', 'each']],
  ['chacun, un par un', 'The five players are ready: … player has a shirt.', ['each', 'every']],
  ['tous les ans', 'We visit our grandmother … summer.', ['every', 'each']],
  ['tous les matins', 'My sister runs … morning.', ['every', 'each']],
];
const DET_L4: readonly Write[] = DET_FREE.map(([fr, sentence, accepted]) => ({
  prompt: `Écris le déterminant distributif qui convient (sens : « ${fr} ») : « ${sentence} »`,
  accepted,
  traps: DISTRIBUTORS.filter((d) => !accepted.some((a) => a.toLowerCase().startsWith(d.toLowerCase()))).map((d) =>
    wrong(d, DET_WHY[d]),
  ),
}));

const bothLine = (note: string, many: string, after: string): Line =>
  line(
    `Les deux ${note}`,
    '',
    after,
    `Both ${many}`,
    `Both the ${many}`,
    `Both of the ${many}`,
    `Both of the two ${many}`,
  );
const allLine = (note: string, one: string, many: string, after: string): Line =>
  line(
    `Tous les ${note}, sans exception`,
    '',
    after,
    `Every ${one}`,
    `Each ${one}`,
    `Each of the ${many}`,
    `Every one of the ${many}`,
    `Each one of the ${many}`,
    `Every single ${one}`,
  );
const eitherLine = (note: string, one: string, many: string, after: string): Line =>
  line(
    `L’un ou l’autre des deux ${note}`,
    '',
    after,
    `Either ${one}`,
    `Either of the ${many}`,
    `Either of the two ${many}`,
    `Either one of the ${many}`,
  );
const timeLine = (note: string, one: string, after: string): Line =>
  line(`Tous les ${note}`, '', after, `Every ${one}`, `Each ${one}`, `Every single ${one}`);
const named = (l: Line, noun: string): Line => ({ ...l, note: `${l.note} (nom : ${noun})` });

const DET_DOC: readonly (readonly Line[])[] = [
  [
    named(bothLine('entrées', 'entrances', ' open at eight.'), 'entrance'),
    named(bothLine('guides', 'guides', ' speak English.'), 'guide'),
    named(bothLine('bus', 'buses', ' leave at nine.'), 'bus'),
  ],
  [
    named(allLine('élèves', 'pupil', 'pupils', ' needs a ticket.'), 'pupil'),
    named(allLine('visiteurs', 'visitor', 'visitors', ' gets a map.'), 'visitor'),
    named(allLine('sacs', 'bag', 'bags', ' is checked.'), 'bag'),
  ],
  [
    named(eitherLine('chemins', 'path', 'paths', ' is safe.'), 'path'),
    named(eitherLine('menus', 'menu', 'menus', ' costs five pounds.'), 'menu'),
    named(eitherLine('films', 'film', 'films', ' is a good choice.'), 'film'),
  ],
  [
    named(timeLine('vendredis', 'Friday', ', the museum closes late.'), 'Friday'),
    named(timeLine('étés', 'summer', ', the school organises this trip.'), 'summer'),
    named(timeLine('matins', 'morning', ', the shop opens at ten.'), 'morning'),
  ],
];

const distributiveSkill: Skill = {
  id: 'a3-distributifs',
  title: 'Employer both, either, every, each',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Parmi les **déterminants distributifs**, both (les deux) et either (l’un des deux) parlent de deux éléments.',
      'Après both, écris le nom et le verbe au **pluriel** ; après either, au **singulier**.',
      'every et each veulent dire « tous » : nom au singulier, sans autre déterminant devant.',
    ],
    source: reference('les déterminants distributifs both, either, every, each'),
    sources: [PROG, QUANT],
  },
  sens: [
    sens(
      'usage',
      'Dès que tu parles de deux personnes ou de deux choses, both et either peuvent t’aider.',
      QUANT,
      'If we are talking about two people or things, we use the quantifiers both, either and neither:',
    ),
  ],
  generate: (rng, level: Level) =>
    pickLevel(level, rng, [
      (r) =>
        choose(r, DET_L1, 'Compte d’abord : deux éléments ou un groupe entier ?', [
          'Lis le sens demandé et regarde le nom qui suit.',
          'Compte les éléments : deux, ou tout un groupe ?',
        ]),
      (r) =>
        choose(r, DET_L2, 'Le premier mot décide du nombre du nom et du verbe.', [
          'Regarde le déterminant au début de la phrase.',
          'Mets le nom et le verbe au pluriel après both, au singulier sinon.',
        ]),
      (r) =>
        write(r, DET_L3, 'Regarde le premier mot : le groupe est-il au singulier ou au pluriel ?', [
          'Repère le déterminant : both demande le pluriel.',
          'Conjugue le verbe : après every, each ou either, mets le singulier.',
        ]),
      (r) =>
        write(r, DET_L4, 'Compte les éléments, puis regarde si le nom est au pluriel.', [
          'Retiens : both pour les deux, either pour l’un des deux, every ou each pour chacun.',
          'Regarde le nom et le verbe : seul both demande le pluriel.',
        ]),
      (r) =>
        documentTask(r, oneOfEach(r, DET_DOC), {
          title: 'Museum visit',
          prompt:
            'Entraînement brevet. Complète chaque phrase avec un déterminant distributif et le nom donné, accordé si besoin.',
          hint: 'Pour chaque note : deux éléments ou un groupe ? Puis accorde le nom.',
          how: [
            'Choisis le déterminant selon la note : les deux, l’un des deux ou tous.',
            'Mets le nom au pluriel après both, au singulier après every ou either.',
          ],
        }),
    ]),
};

// ——— 3. Adjectifs composés ———
/** [groupe anglais, sens, deux faux sens]. */
const COMPOUND_MEANING: readonly (readonly [string, string, string, string])[] = [
  ['a blue-eyed girl', 'une fille aux yeux bleus', 'une fille aux cheveux bleus', 'une fille habillée en bleu'],
  ['a red-haired boy', 'un garçon roux', 'un garçon aux yeux rouges', 'un garçon qui porte un chapeau rouge'],
  [
    'a bald-headed teacher',
    'un professeur au crâne chauve',
    'un professeur aux cheveux longs',
    'un professeur très en colère',
  ],
  ['a ten-minute break', 'une pause de dix minutes', 'dix pauses d’une minute', 'la dixième pause du jour'],
  ['a two-minute rest', 'un repos de deux minutes', 'deux repos dans la journée', 'un repos à deux heures'],
  ['a ten-pound note', 'un billet de dix livres', 'dix billets d’une livre', 'un billet qui pèse dix grammes'],
  [
    'a thirty-kilogram suitcase',
    'une valise de trente kilos',
    'trente valises d’un kilo',
    'une valise à trente livres',
  ],
  [
    'a fifty-kilometre journey',
    'un trajet de cinquante kilomètres',
    'cinquante trajets d’un kilomètre',
    'un trajet de cinquante minutes',
  ],
  ['a 20-year-old student', 'un étudiant de vingt ans', 'vingt vieux étudiants', 'un étudiant depuis vingt ans'],
  [
    'a four-hundred-year-old tree',
    'un arbre vieux de quatre cents ans',
    'quatre cents vieux arbres',
    'un arbre haut de quatre cents mètres',
  ],
];
const COMPOUND_L1: readonly Choose[] = COMPOUND_MEANING.map(([en, right, a, b]) => ({
  prompt: `Choisis le sens de « ${en} ».`,
  right: capital(right),
  wrong: [
    wrong(capital(a), 'Lis l’adjectif composé en entier, puis le nom à la fin.'),
    wrong(capital(b), 'L’adjectif composé décrit le nom placé juste après lui.'),
  ],
}));

const WHY_UNIT = 'Devant le nom, l’unité reste au singulier.';
const WHY_ORDER = 'L’ordre est faux : le nombre d’abord, puis l’unité, puis le nom.';
const WHY_AFTER_NOUN = 'L’adjectif composé se place avant le nom.';
const WHY_ED = 'Ajoute -ed au nom qui décrit : la partie du corps ou le trait de caractère.';
const WHY_PLURAL = 'Dans cet adjectif composé, le nom ne prend pas de -s.';

/** [sens, nombre, unité, pluriel, nom]. */
const MEASURE_PICKS: readonly (readonly [string, string, string, string, string])[] = [
  ['une pause de dix minutes', 'ten', 'minute', 'minutes', 'break'],
  ['une marche de cinq kilomètres', 'five', 'kilometre', 'kilometres', 'walk'],
  ['un voyage de trois jours', 'three', 'day', 'days', 'trip'],
  ['un film de deux heures', 'two', 'hour', 'hours', 'film'],
  ['un billet de dix livres', 'ten', 'pound', 'pounds', 'note'],
];
/** [sens, avant, partie, pluriel, adjectif entier mal ordonné, nom]. */
const BODY_PICKS: readonly (readonly [string, string, string, string, string])[] = [
  ['un garçon aux cheveux roux', 'red', 'hair', 'hairs', 'boy'],
  ['une fille aux yeux bleus', 'blue', 'eye', 'eyes', 'girl'],
  ['un homme aux cheveux noirs', 'black', 'hair', 'hairs', 'man'],
  ['un chat aux yeux verts', 'green', 'eye', 'eyes', 'cat'],
  ['un athlète aux longs membres', 'long', 'limb', 'limbs', 'athlete'],
];
const article = (word: string) => (/^[aeiou]/.test(word) ? 'an' : 'a');
const edOf = (part: string) => (part.endsWith('e') ? `${part}d` : `${part}ed`);
const COMPOUND_L2: readonly Choose[] = [
  ...MEASURE_PICKS.map(([fr, n, unit, units, noun]) => ({
    prompt: `Choisis la forme correcte pour « ${fr} ».`,
    right: `a ${n}-${unit} ${noun}`,
    wrong: [
      wrong(`a ${n}-${units} ${noun}`, WHY_UNIT),
      wrong(`a ${unit}-${n} ${noun}`, WHY_ORDER),
      wrong(`a ${noun} ${n}-${unit}`, WHY_AFTER_NOUN),
    ],
  })),
  ...BODY_PICKS.map(([fr, before, part, parts, noun]) => {
    const a = article(before);
    return {
      prompt: `Choisis la forme correcte pour « ${fr} ».`,
      right: `${a} ${before}-${edOf(part)} ${noun}`,
      wrong: [
        wrong(`${a} ${before}-${part} ${noun}`, WHY_ED),
        wrong(`${a} ${before}-${parts} ${noun}`, WHY_PLURAL),
        wrong(`${article(part)} ${edOf(part)}-${before} ${noun}`, 'La couleur ou la taille vient avant la partie.'),
      ],
    };
  }),
];

/** Écritures d’un adjectif « nombre-unité » : en lettres ou en chiffres, orthographe britannique ou américaine. */
export function measureForms(word: string, digits: string, units: readonly string[]): string[] {
  return units.flatMap((u) => [`${word}-${u}`, `${digits}-${u}`]);
}
/** [description, nombre, chiffres, unités acceptées, pluriel, nom]. */
export const MEASURES: readonly (readonly [string, string, string, readonly string[], string, string])[] = [
  ['a break of ten minutes', 'ten', '10', ['minute'], 'minutes', 'break'],
  ['a rest of two minutes', 'two', '2', ['minute'], 'minutes', 'rest'],
  ['a walk of five minutes', 'five', '5', ['minute'], 'minutes', 'walk'],
  ['a suitcase of thirty kilograms', 'thirty', '30', ['kilogram', 'kilo'], 'kilograms', 'suitcase'],
  ['a journey of fifty kilometres', 'fifty', '50', ['kilometre', 'kilometer'], 'kilometres', 'journey'],
  ['a note of ten pounds', 'ten', '10', ['pound'], 'pounds', 'note'],
  ['a trip of three days', 'three', '3', ['day'], 'days', 'trip'],
  ['a film of two hours', 'two', '2', ['hour'], 'hours', 'film'],
  ['a test of twenty questions', 'twenty', '20', ['question'], 'questions', 'test'],
];
const WHY_HYPHEN = 'Relie les mots de l’adjectif composé par un tiret.';
const COMPOUND_L3: readonly Write[] = MEASURES.map(([description, word, digits, units, plural, noun]) => {
  const unit = at(units, 0);
  return {
    prompt: `Écris l’adjectif composé qui résume « ${description} » : « This is a … ${noun}. »`,
    accepted: measureForms(word, digits, units),
    traps: [
      wrong(`${word}-${plural}`, WHY_UNIT),
      wrong(`${word} ${plural}`, `${WHY_HYPHEN} ${WHY_UNIT}`),
      wrong(`${word} ${unit}`, WHY_HYPHEN),
    ],
  };
});

/** [description, avant, partie, nom]. */
const BODIES: readonly (readonly [string, string, string, string])[] = [
  ['a girl with blue eyes', 'blue', 'eye', 'girl'],
  ['a boy with red hair', 'red', 'hair', 'boy'],
  ['a man with black hair', 'black', 'hair', 'man'],
  ['a cat with green eyes', 'green', 'eye', 'cat'],
  ['a teacher with a bald head', 'bald', 'head', 'teacher'],
  ['an athlete with long limbs', 'long', 'limb', 'athlete'],
  ['a child with a strong will', 'strong', 'will', 'child'],
];
/** Autres écritures justes pour « aux cheveux roux ». */
const RED_HEAD = ['red-headed', 'redheaded'] as const;
/** [description, âge en lettres, âge en chiffres, nom]. */
const AGES: readonly (readonly [string, string, string, string])[] = [
  ['a tree that is four hundred years old', 'four-hundred', '400', 'tree'],
  ['a student who is twenty years old', 'twenty', '20', 'student'],
  ['a girl who is fifteen years old', 'fifteen', '15', 'girl'],
  ['a dog that is two years old', 'two', '2', 'dog'],
];
const COMPOUND_L4: readonly Write[] = [
  ...BODIES.map(([description, before, part, noun]) => ({
    prompt: `Écris l’adjectif composé qui résume « ${description} » : « Look at the … ${noun}. »`,
    accepted: [`${before}-${edOf(part)}`, ...(before === 'red' ? RED_HEAD : [])],
    traps: [
      wrong(`${before}-${part}`, WHY_ED),
      wrong(`${before} ${edOf(part)}`, WHY_HYPHEN),
      wrong(`${before}-${part}s`, WHY_PLURAL),
    ],
  })),
  ...AGES.map(([description, word, digits, noun]) => ({
    prompt: `Écris l’adjectif composé qui résume « ${description} » : « Look at the … ${noun}. »`,
    accepted: [`${word}-year-old`, `${digits}-year-old`],
    traps: [
      wrong(`${word}-years-old`, WHY_UNIT),
      wrong(`${digits}-years-old`, WHY_UNIT),
      wrong(`${word} years old`, `${WHY_HYPHEN} ${WHY_UNIT}`),
      wrong(`${word}-year`, 'L’âge s’écrit avec trois éléments : nombre, unité et « old ».'),
    ],
  })),
];

/** Niveau 5 : la note (mesure, corps, âge ou qualité), puis la phrase à compléter. */
const COMPOUND_DOC: readonly (readonly Line[])[] = [
  [
    line('a visit of two hours', 'We booked a ', ' visit.', ...measureForms('two', '2', ['hour'])),
    line(
      'a walk of five kilometres',
      'We start with a ',
      ' walk.',
      ...measureForms('five', '5', ['kilometre', 'kilometer']),
    ),
    line('a break of ten minutes', 'Then we have a ', ' break.', ...measureForms('ten', '10', ['minute'])),
  ],
  [
    line('a guide with red hair', 'Look for the ', ' guide.', 'red-haired', ...RED_HEAD),
    line('a driver with a bald head', 'Say hello to the ', ' driver.', 'bald-headed'),
    line('a dog with brown eyes', 'The farmer has a ', ' dog.', 'brown-eyed'),
  ],
  [
    line(
      'a castle that is five hundred years old',
      'We will see a ',
      ' castle.',
      'five-hundred-year-old',
      '500-year-old',
    ),
    line('a guide who is thirty years old', 'We follow a ', ' guide.', 'thirty-year-old', '30-year-old'),
    line(
      'a bridge that is one hundred years old',
      'We cross a ',
      ' bridge.',
      'one-hundred-year-old',
      'hundred-year-old',
      '100-year-old',
    ),
  ],
  [
    line('a gardener who works hard (work, hard)', 'Meet a ', ' gardener.', 'hard-working', 'hardworking'),
    line('a host with an open mind (open, mind)', 'You will meet an ', ' host.', 'open-minded'),
    line(
      'a woman who has travelled a lot (well, travel)',
      'The owner is a ',
      ' woman.',
      'well-travelled',
      'well-traveled',
    ),
    line('an actor who looks good (good, look)', 'The show stars a ', ' actor.', 'good-looking'),
  ],
];

const compoundSkill: Skill = {
  id: 'a3-adjectifs-composes',
  title: 'Former des adjectifs composés',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Un **adjectif composé** réunit plusieurs mots, souvent avec un **tiret**, devant le nom.',
      'Avec un âge ou une mesure, l’unité reste au **singulier** : a two-week holiday.',
      'Pour décrire le corps ou le caractère, ajoute -ed au nom : a kind-hearted man.',
    ],
    source: reference('les adjectifs composés'),
    sources: [PROG, C1, MODIF, ADJ],
  },
  sens: [
    sens(
      'usage',
      'En anglais, un âge, une mesure ou une valeur peuvent se placer devant un nom pour le préciser.',
      C1,
      'Measurements, ages and values can also be used as noun modifiers.',
    ),
  ],
  generate: (rng, level: Level) =>
    pickLevel(level, rng, [
      (r) =>
        choose(r, COMPOUND_L1, 'Commence par le dernier mot : c’est lui qui est décrit.', [
          'Repère le nom, placé à la fin du groupe.',
          'Lis ensuite les mots reliés par des tirets : ils le décrivent.',
        ]),
      (r) =>
        choose(r, COMPOUND_L2, 'Vérifie l’ordre des mots, puis la fin de chaque mot.', [
          'Cherche la forme placée avant le nom, avec un tiret.',
          'Vérifie l’unité au singulier, ou la terminaison de la partie du corps.',
        ]),
      (r) =>
        write(r, COMPOUND_L3, 'Garde le nombre et l’unité, relie-les, puis vérifie la fin de l’unité.', [
          'Prends le nombre, puis l’unité de la description.',
          'Relie-les par un tiret et mets l’unité au singulier.',
        ]),
      (r) =>
        write(r, COMPOUND_L4, 'Pour un âge, pense à trois éléments. Sinon, pense à la terminaison.', [
          'Demande-toi si la description parle du corps, du caractère ou d’un âge.',
          'Relie les mots par des tirets : ajoute -ed au dernier nom, ou « old » pour un âge.',
        ]),
      (r) =>
        documentTask(r, oneOfEach(r, COMPOUND_DOC), {
          title: 'School trip',
          prompt: 'Entraînement brevet. Écris dans chaque phrase l’adjectif composé qui résume sa note.',
          hint: 'Pour chaque note : mesure, corps, âge ou qualité ? Pense aux tirets.',
          how: [
            'Relie les mots utiles de la note par des tirets.',
            'Vérifie la fin : -ing pour qui travaille ou a une allure, -ed pour le corps, le caractère ou le vécu.',
          ],
        }),
    ]),
};

// ——— 4. Synonymes et antonymes ———
type Relation = 'synonyme' | 'antonyme';
const asked = (relation: Relation, word: string) =>
  relation === 'synonyme' ? `le synonyme de « ${word} »` : `l’antonyme de « ${word} »`;
const WHY_NEAR: Record<Relation, string> = {
  synonyme: 'Ce mot ne garde pas le sens de départ : un synonyme a un sens voisin.',
  antonyme: 'Ce mot reste proche du sens de départ : un antonyme dit le contraire.',
};
const WHY_UNRELATED = 'Ce mot n’a pas le lien de sens demandé. Traduis-le dans ta tête.';

/** [relation, mot, réponse, autres propositions, piège de sens (inverse ou trop proche) s’il y en a un]. */
type Row = readonly [Relation, string, string, readonly string[], string?];
/** Sens en français, rappelé dans les explications. */
const FRENCH: Readonly<Record<string, string>> = {
  'very big': 'très grand',
  'very small': 'très petit',
  'very bad': 'très mauvais',
  'very sure': 'très sûr',
  'very tasty': 'très bon au goût',
  huge: 'énorme',
  enormous: 'énorme',
  tiny: 'minuscule',
  awful: 'affreux',
  terrible: 'affreux',
  disgusting: 'dégoûtant',
  dreadful: 'épouvantable',
  delicious: 'délicieux',
  certain: 'sûr',
  wonderful: 'merveilleux',
  splendid: 'superbe',
  excellent: 'excellent',
  perfect: 'parfait',
  quiet: 'calme',
  noisy: 'bruyant',
  urban: 'de la ville',
  rural: 'de la campagne',
  real: 'réel',
  virtual: 'virtuel',
  lonely: 'qui se sent seul',
  popular: 'apprécié de beaucoup de gens',
  freedom: 'la liberté',
  constraint: 'la contrainte',
  separation: 'la séparation',
  union: 'l’union',
  'call off': 'annuler',
  cancel: 'annuler',
  'look into': 'enquêter sur',
  investigate: 'enquêter sur',
  'put up with': 'supporter',
  tolerate: 'tolérer, supporter',
  'turn into': 'devenir',
};
const french = (word: string) => {
  const found = FRENCH[word];
  if (!found) throw new Error(`sens français manquant : ${word}`);
  return found;
};
const rows = (list: readonly Row[]): Choose[] =>
  list.map(([relation, word, right, others, near]) => ({
    prompt: `Choisis ${asked(relation, word)}.`,
    right,
    wrong: [...(near ? [wrong(near, WHY_NEAR[relation])] : []), ...others.map((w) => wrong(w, WHY_UNRELATED))],
    how: [
      `Cherche un sens ${relation === 'synonyme' ? 'voisin' : 'contraire'} de « ${word} » (${french(word)}).`,
      `Retiens que « ${right} » veut dire « ${french(right)} ».`,
    ],
  }));

const SENSE_L1 = rows([
  ['synonyme', 'very big', 'huge', ['awful'], 'tiny'],
  ['synonyme', 'very small', 'tiny', ['certain'], 'huge'],
  ['synonyme', 'very bad', 'awful', ['huge'], 'excellent'],
  ['synonyme', 'very tasty', 'delicious', ['awful', 'certain']],
  ['synonyme', 'very sure', 'certain', ['tiny', 'delicious']],
  ['antonyme', 'quiet', 'noisy', ['urban', 'union']],
  ['antonyme', 'urban', 'rural', ['virtual', 'popular']],
  ['antonyme', 'real', 'virtual', ['rural', 'noisy']],
  ['antonyme', 'lonely', 'popular', ['urban', 'union']],
  ['antonyme', 'freedom', 'constraint', ['union', 'separation']],
  ['antonyme', 'separation', 'union', ['freedom', 'constraint']],
]);

const SENSE_L2 = rows([
  ['synonyme', 'enormous', 'huge', ['awful', 'certain'], 'tiny'],
  ['synonyme', 'terrible', 'dreadful', ['huge', 'certain'], 'splendid'],
  ['synonyme', 'wonderful', 'splendid', ['tiny', 'certain'], 'awful'],
  ['synonyme', 'excellent', 'perfect', ['huge', 'tiny'], 'dreadful'],
  ['synonyme', 'disgusting', 'awful', ['certain', 'tiny'], 'ideal'],
  ['synonyme', 'call off', 'cancel', ['investigate', 'tolerate'], 'continue'],
  ['synonyme', 'look into', 'investigate', ['become', 'cancel'], 'ignore'],
  ['synonyme', 'put up with', 'tolerate', ['cancel', 'become'], 'refuse'],
  ['antonyme', 'lonely', 'popular', ['urban', 'virtual'], 'alone'],
  ['antonyme', 'rural', 'urban', ['noisy', 'virtual'], 'countryside'],
  ['antonyme', 'constraint', 'freedom', ['union', 'urban'], 'limit'],
]);

/** [relation, mot, réponses (la première est celle du cours)]. */
const LETTER: readonly (readonly [Relation, string, readonly string[]])[] = [
  ['synonyme', 'very small', ['tiny', 'teeny']],
  ['synonyme', 'very sure', ['certain', 'confident', 'convinced']],
  ['synonyme', 'very big', ['huge', 'humongous']],
  ['synonyme', 'very tasty', ['delicious', 'delectable']],
  ['synonyme', 'call off', ['cancel']],
  ['synonyme', 'look into', ['investigate']],
  ['synonyme', 'put up with', ['tolerate', 'take']],
  ['synonyme', 'turn into', ['become']],
  ['antonyme', 'urban', ['rural']],
  ['antonyme', 'noisy', ['quiet']],
  ['antonyme', 'virtual', ['real']],
  ['antonyme', 'constraint', ['freedom']],
];
const SENSE_L3: readonly Write[] = LETTER.map(([relation, word, accepted]) => ({
  prompt: `Écris en un mot ${asked(relation, word)}. Première lettre : « ${at(accepted, 0).charAt(0)} ».`,
  accepted,
  traps: [wrong(word, 'C’est le mot de départ : cherche un autre mot.')],
  how: [
    `Retiens que « ${word} » veut dire « ${french(word)} ».`,
    'Cherche un mot anglais qui commence par la lettre donnée.',
  ],
}));

/** [mot, réponses]. */
export const PREFIXED: readonly (readonly [string, readonly string[]])[] = [
  ['happy', ['unhappy']],
  ['possible', ['impossible']],
  ['satisfied', ['dissatisfied', 'unsatisfied']],
  ['regular', ['irregular']],
  ['legal', ['illegal']],
  ['social', ['antisocial', 'anti-social', 'unsocial', 'unsociable', 'asocial', 'nonsocial', 'non-social']],
  ['recognisable', ['unrecognisable', 'unrecognizable']],
];
const PREFIXES = ['un', 'in', 'im', 'il', 'ir', 'dis'] as const;
const SENSE_L4: readonly Write[] = PREFIXED.map(([word, accepted]) => ({
  prompt: `Écris l’antonyme de « ${word} » en ajoutant un préfixe au début.`,
  accepted,
  how: [
    `Retiens qu’avec « ${word} », le préfixe du cours est ${at(accepted, 0).slice(0, -word.length)}-.`,
    'Écris ce préfixe collé devant le mot entier.',
  ],
  traps: [
    wrong(word, 'C’est le mot de départ : ajoute un préfixe.'),
    ...PREFIXES.map((p) => `${p}${word}`)
      // « dissocial » et « irrecognisable » sont des formes savantes ou rares : ni attendues, ni commentées.
      .filter((w) => !accepted.includes(w) && w !== 'dissocial' && w !== 'irrecognisable')
      .map((w) => wrong(w, 'Ce préfixe ne va pas avec ce mot : chaque mot a le sien.')),
  ],
}));

export interface Text {
  readonly title: string;
  readonly lines: readonly string[];
  /** [relation, mot demandé, mot du texte]. */
  readonly tasks: readonly (readonly [Relation, string, string])[];
}
export const TEXTS: readonly Text[] = [
  {
    title: 'A new park',
    lines: [
      'The new city park is huge. Our small café there is quiet.',
      'The cakes are delicious. We had to call off the May party.',
      'But today everyone is happy.',
    ],
    tasks: [
      ['synonyme', 'very big', 'huge'],
      ['antonyme', 'noisy', 'quiet'],
      ['synonyme', 'very tasty', 'delicious'],
      ['synonyme', 'cancel', 'call off'],
      ['antonyme', 'unhappy', 'happy'],
    ],
  },
  {
    title: 'My village',
    lines: [
      'My village is rural. Its new gym is enormous.',
      'The team is certain that it will open soon.',
      'A detective will look into the missing keys. This is a real problem.',
    ],
    tasks: [
      ['antonyme', 'urban', 'rural'],
      ['synonyme', 'very big', 'enormous'],
      ['synonyme', 'very sure', 'certain'],
      ['synonyme', 'investigate', 'look into'],
      ['antonyme', 'virtual', 'real'],
    ],
  },
  {
    title: 'The film club',
    lines: [
      'Ana felt lonely last year. Now she is popular.',
      'The film club is excellent, but its room is awful.',
      'Members do not want to put up with the cold. Their stories are real.',
    ],
    tasks: [
      ['antonyme', 'popular', 'lonely'],
      ['antonyme', 'virtual', 'real'],
      ['synonyme', 'very good', 'excellent'],
      ['synonyme', 'very bad', 'awful'],
      ['synonyme', 'tolerate', 'put up with'],
    ],
  },
  {
    title: 'Robot day',
    lines: [
      'The urban school has a robot day. My brother built a tiny, brilliant robot.',
      'The hall is noisy. Pupils enjoy their freedom.',
      'Soon the day will turn into a contest.',
    ],
    tasks: [
      ['antonyme', 'rural', 'urban'],
      ['antonyme', 'quiet', 'noisy'],
      ['synonyme', 'very small', 'tiny'],
      ['synonyme', 'very clever', 'brilliant'],
      ['antonyme', 'constraint', 'freedom'],
      ['synonyme', 'become', 'turn into'],
    ],
  },
];

function senseDocument(rng: Rng): QuestionDraft {
  const text = rng.pick(TEXTS);
  const lines = some(rng, text.tasks, 4).map(([relation, word, answer]) =>
    line(`${capital(relation)} de « ${word} »`, 'Mot du texte : ', '.', answer),
  );
  return documentTask(
    rng,
    lines,
    {
      title: text.title,
      prompt: 'Entraînement brevet. Trouve dans le texte le mot ou le verbe demandé par chaque ligne numérotée.',
      hint: 'Pour chaque ligne, traduis le mot, puis cherche dans le texte.',
      how: [
        'Repère si la ligne demande un sens voisin ou un sens contraire.',
        'Cherche ce sens dans le texte et recopie le mot exactement.',
      ],
    },
    text.lines,
  );
}

const senseSkill: Skill = {
  id: 'a3-synonymes-antonymes',
  title: 'Utiliser synonymes et antonymes',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Un **synonyme** a le même sens ou un sens voisin ; un **antonyme** a le sens contraire.',
      'Certains adjectifs forts remplacent « very » : very good → splendid.',
      'Un **préfixe** comme un-, im- ou il- peut aussi former un antonyme.',
    ],
    source: reference('synonymes et antonymes'),
    sources: [PROG, 'cnrtl-synonyme', 'cnrtl-antonyme', INT, PHRASAL, AFF],
  },
  sens: [
    sens(
      'usage',
      'Un synonyme ou un antonyme t’aide quand le mot exact te manque à l’oral.',
      PROG,
      'Compenser par des périphrases, des synonymes ou antonymes les mots manquants relatifs aux sujets courants.',
    ),
  ],
  generate: (rng, level: Level) =>
    pickLevel(level, rng, [
      (r) =>
        choose(r, SENSE_L1, 'Un synonyme se rapproche, un antonyme s’oppose.', [
          'Lis la consigne : sens voisin ou sens contraire ?',
          'Traduis chaque mot dans ta tête.',
        ]),
      (r) =>
        choose(r, SENSE_L2, 'Méfie-toi des mots trop proches ou de sens inverse.', [
          'Repère le lien demandé : **synonyme** ou **antonyme**.',
          'Élimine les mots qui ont un autre sens.',
        ]),
      (r) =>
        write(r, SENSE_L3, 'Trouve le sens en français, puis pense à un mot anglais avec cette lettre.', [
          'Traduis l’expression de départ en français.',
          'Cherche un mot anglais qui commence par la lettre donnée.',
        ]),
      (r) =>
        write(r, SENSE_L4, 'Pense aux préfixes négatifs : lequel sonne juste avec ce mot ?', [
          'Garde le mot entier.',
          'Ajoute devant lui le préfixe qui donne le sens contraire.',
        ]),
      senseDocument,
    ]),
};

export const ENGLISH_NOUN_GROUP_3E_CHAPTER: Chapter = {
  id: 'a3-groupe-nominal',
  subject: 'anglais',
  grade: '3e',
  domain: 'langue',
  title: 'Groupe nominal',
  skills: [phrasalSkill, distributiveSkill, compoundSkill, senseSkill],
};
