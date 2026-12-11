import type { Chapter, Level, QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { at, shuffledOther, some } from './temps.ts';
import { asked, askedTraps, WRITTEN } from './outils-5e.ts';
import { gap, qcm, sens, solutions, story, typed } from './outils-4e.ts';
import {
  choose,
  documentTask,
  line,
  oneOfEach,
  write,
  wrong,
  type Choose,
  type Line,
  type Write,
} from './groupe-nominal-3e.ts';

/**
 * Anglais 3e — « Questions et connecteurs » (lot an-3e-06, docs/adr/0034). Programme d’anglais du collège (arrêté du
 * 5 mai 2025) ; règles : British Council (voir questions-3e-faits.ts).
 */
const PROG = 'anglais-college-2025';
const OFTEN = 'bc-how-often';
const LONG = 'bc-how-long';
const FORMS = 'bc-question-forms';
const ESSAY = 'bct-for-against-essay';
const BOTH = 'bc-past-continuous-simple';
const COND = 'bc-conditionals-first-second';
const CLAUSES = 'bc-time-if-clauses';
const BRAM = 'bc-british-american';
const reference = (detail: string) =>
  `Programme d’anglais du collège (arrêté du 5 mai 2025), classe de 3e — ${detail}. Règles : British Council (LearnEnglish).`;

type Make = (rng: Rng) => QuestionDraft;
const pickLevel = (level: Level, rng: Rng, by: readonly [Make, Make, Make, Make, Make]) => at(by, level - 1)(rng);
const capital = (s: string) => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

// ——— 1. Les questions avec How ———
type Asks = 'often' | 'long' | 'tall' | 'wide' | 'much' | 'well' | 'many times' | 'many';
/** Ce que demande chaque expression, en français. */
const ASKS: Record<Asks, string> = {
  often: 'la fréquence, le rythme',
  long: 'une durée ou une longueur',
  tall: 'la taille en hauteur',
  wide: 'la largeur',
  much: 'un prix ou une quantité',
  well: 'le niveau : à quel point on réussit',
  'many times': 'un nombre de fois',
  many: 'un nombre de choses que l’on compte',
};
const whyAsks = (a: Asks) => `« How ${a} » demande ${ASKS[a]}. La réponse donne une autre information.`;
const howChoice = (a: Asks) => wrong(`How ${a}`, whyAsks(a));
const howRead = (right: Asks, reply: string): readonly [string, string] => [
  `Lis la réponse « ${reply} » et repère l’information donnée.`,
  `Retiens que « How ${right} » demande ${ASKS[right]}.`,
];

/** [fin de la question, réponse, expression juste, distracteurs]. */
type Asked = readonly [string, string, Asks, readonly Asks[]];
const asking = (list: readonly Asked[]): Choose[] =>
  list.map(([end, reply, right, others]) => ({
    prompt: `Choisis le début de la question : « … ${end} — ${reply} »`,
    right: `How ${right}`,
    wrong: others.map(howChoice),
    how: howRead(right, reply),
  }));

const HOW_L1 = asking([
  ['do you play tennis?', 'Twice a week.', 'often', ['long', 'tall']],
  ['does your sister go to the library?', 'Every Saturday.', 'often', ['long', 'tall']],
  ['do you visit your uncle?', 'Once a month.', 'often', ['long', 'tall']],
  ['does the film last?', 'Two hours.', 'long', ['often', 'tall']],
  ['did you stay in London?', 'For a week.', 'long', ['often', 'tall']],
  ['have you been here?', 'For ten minutes.', 'long', ['often', 'tall']],
  ['is your brother?', 'He is one metre eighty.', 'tall', ['often', 'long']],
  ['is your best friend?', 'She is one metre sixty.', 'tall', ['often', 'long']],
]);

const HOW_L2 = asking([
  ['do you see your cousins?', 'Once a month.', 'often', ['long', 'well', 'tall']],
  ['does it take to walk to school?', 'Fifteen minutes.', 'long', ['often', 'tall', 'well']],
  ['is that basketball player?', 'Nearly two metres.', 'tall', ['long', 'wide', 'often']],
  ['is the river here?', 'Twenty metres from one bank to the other.', 'wide', ['tall', 'long', 'often']],
  ['does this ticket cost?', 'Eight pounds.', 'much', ['many', 'long', 'often']],
  ['can Maya swim?', 'Like a champion: she is in a club.', 'well', ['much', 'tall', 'often']],
  ['have you seen this film?', 'Three times.', 'many times', ['long', 'tall', 'well']],
  ['pupils are in your class?', 'Twenty-five.', 'many', ['much', 'long', 'often']],
]);

/** [question à trou après How, réponse, saisies justes, expression expliquée]. */
export const HOW_GAPS: readonly (readonly [string, string, readonly string[], Asks])[] = [
  ['do you go to the library?', 'Every Saturday.', ['often', 'frequently', 'regularly'], 'often'],
  ['do you train?', 'Three times a week.', ['often', 'many times', 'frequently', 'regularly'], 'often'],
  ['does the bus come?', 'Every ten minutes.', ['often', 'frequently', 'regularly'], 'often'],
  ['did you stay in Dublin?', 'For a week.', ['long', 'many days'], 'long'],
  ['does it take to fly to Miami?', 'About nine hours.', ['long', 'much time', 'many hours'], 'long'],
  ['is your sister?', 'She is one metre sixty.', ['tall'], 'tall'],
  ['is this tree?', 'Twelve metres from the ground to the top.', ['tall', 'high'], 'tall'],
  ['is the Grand Canyon here?', 'About sixteen kilometres from side to side.', ['wide', 'broad', 'big'], 'wide'],
  ['is this rope?', 'Five metres from one end to the other.', ['long'], 'long'],
  ['does this T-shirt cost?', 'Ten pounds.', ['much'], 'much'],
  ['can Emir cook?', 'Like a real chef: he helps in a restaurant.', ['well'], 'well'],
  ['films did you watch last week?', 'Two.', ['many'], 'many'],
];
const HOW_WORDS: readonly Asks[] = ['often', 'long', 'tall', 'wide', 'much', 'well', 'many'];
const HOW_WRITES: readonly Write[] = HOW_GAPS.map(([end, reply, accepted, asks]) => ({
  prompt: `Complète la question avec ce qui manque après « How » : « How … ${end} — ${reply} »`,
  accepted,
  traps: HOW_WORDS.filter((w) => !accepted.includes(w)).map((w) => wrong(w, whyAsks(w))),
  how: howRead(asks, reply),
}));

interface Rewrite {
  /** Phrase avec la partie interrogée entre crochets. */
  readonly from: string;
  /** Début de la question, puis auxiliaire, sujet, verbe de base (ou fin). */
  readonly how: string;
  readonly aux: 'does' | 'do' | 'did' | 'is';
  readonly subject: string;
  readonly rest: string;
  /** Autres questions justes. */
  readonly also: readonly string[];
}
const rw = (
  from: string,
  how: string,
  aux: Rewrite['aux'],
  [subject, rest]: readonly [string, string],
  also: readonly string[] = [],
): Rewrite => ({ from, how, aux, subject, rest, also });
const times = (subject: string, verb: string, aux: 'does' | 'do', period: string) =>
  ['a', 'per', 'each', 'every'].flatMap((a) => [
    `How many times ${a} ${period} ${aux} ${subject} ${verb}`,
    `How many times ${aux} ${subject} ${verb} ${a} ${period}`,
  ]);

/** Synonymes de « how often » devant la même fin de question. */
const asOften = (end: string) => ['frequently', 'regularly'].map((w) => `How ${w} ${end}`);

export const HOW_REWRITES: readonly Rewrite[] = [
  rw(
    'Tom swims [twice a week].',
    'How often',
    'does',
    ['Tom', 'swim'],
    [...times('Tom', 'swim', 'does', 'week'), ...asOften('does Tom swim')],
  ),
  rw('They play chess [every Friday].', 'How often', 'do', ['they', 'play chess'], asOften('do they play chess')),
  rw(
    'Lisa calls her grandmother [once a month].',
    'How often',
    'does',
    ['Lisa', 'call her grandmother'],
    [...times('Lisa', 'call her grandmother', 'does', 'month'), ...asOften('does Lisa call her grandmother')],
  ),
  rw(
    'The film lasts [two hours].',
    'How long',
    'does',
    ['the film', 'last'],
    [
      'How long does the film last for',
      'How many hours does the film last',
      'How much time does the film last',
      'How long is the film',
    ],
  ),
  rw(
    'Maya stayed in Dublin [for ten days].',
    'How long',
    'did',
    ['Maya', 'stay in Dublin'],
    [
      'How long did Maya stay in Dublin for',
      'How many days did Maya stay in Dublin',
      'How many days did Maya stay in Dublin for',
    ],
  ),
  rw(
    'The visit lasted [one hour].',
    'How long',
    'did',
    ['the visit', 'last'],
    [
      'How long did the visit last for',
      'How many hours did the visit last',
      'How much time did the visit last',
      'How long was the visit',
    ],
  ),
  rw('The ticket costs [five pounds].', 'How much', 'does', ['the ticket', 'cost'], ['How much is the ticket']),
  rw('Emir is [one metre seventy] tall.', 'How tall', 'is', ['Emir', '']),
  rw('The bridge is [ten metres] wide.', 'How wide', 'is', ['the bridge', ''], ['How broad is the bridge']),
  rw(
    'Tom sleeps [nine hours] a night.',
    'How long',
    'does',
    ['Tom', 'sleep'],
    [
      'How long does Tom sleep a night',
      'How long does Tom sleep at night',
      'How long does Tom sleep each night',
      'How long does Tom sleep every night',
      'How long does Tom sleep per night',
      'How many hours does Tom sleep every night',
      'How many hours per night does Tom sleep',
      'How many hours each night does Tom sleep',
      'How much does Tom sleep each night',
      'How much does Tom sleep per night',
      'How many hours does Tom sleep',
      'How many hours does Tom sleep a night',
      'How many hours does Tom sleep at night',
      'How many hours a night does Tom sleep',
      'How many hours does Tom sleep each night',
      'How many hours does Tom sleep per night',
      'How much does Tom sleep',
      'How much does Tom sleep a night',
    ],
  ),
];
export const questionOf = (r: Rewrite) => [r.how, r.aux, r.subject, r.rest].filter((x) => x !== '').join(' ');
const thirdForm = (verb: string) => verb.replace(/^\S+/, (v) => `${v}s`);
const WHY_ORDER = 'Dans la question, l’auxiliaire ou be se place avant le sujet.';
const WHY_AUX = 'Il manque le petit mot qui aide à poser la question : do, does ou did.';
const WHY_S = 'Après does ou did, le verbe garde sa forme de base.';

function howRewrite(rng: Rng): QuestionDraft {
  const r = rng.pick(HOW_REWRITES);
  const right = questionOf(r);
  const accepted = [right, ...r.also];
  const join = (...parts: readonly string[]) => parts.filter((x) => x !== '').join(' ');
  const swapped = wrong(join(r.how, r.subject, r.aux, r.rest), WHY_ORDER);
  const traps =
    r.aux === 'is'
      ? [swapped]
      : [
          swapped,
          wrong(join(r.how, r.subject, r.rest), WHY_AUX),
          ...(r.aux === 'do' ? [] : [wrong(join(r.how, r.aux, r.subject, thirdForm(r.rest)), WHY_S)]),
        ];
  const helper =
    r.aux === 'is'
      ? 'Garde le verbe be et place-le avant le sujet.'
      : `Mets « ${r.aux} » avant le sujet, puis garde le verbe de base.`;
  return {
    prompt: `Écris la question en « How … » qui porte sur la partie entre crochets : « ${r.from} »`,
    answer: { kind: 'text', accepted: asked(accepted) },
    traps: askedTraps(traps),
    hint: 'Choisis d’abord le mot après How, puis pense à l’ordre d’une question.',
    steps: [
      'Lis la partie entre crochets : que faut-il demander ?',
      `Commence par « ${r.how} » : on demande ${ASKS[r.how.slice(4) as Asks]}.`,
      helper,
      `Écris : **${right}?**`,
    ],
  };
}

/** [réponse de la personne interrogée, fin de la question, débuts de question justes]. */
const interview = (reply: string, end: string, ...accepted: string[]): Line =>
  line(`Réponse de Maya : « ${reply} »`, '', ` ${end}`, ...accepted);
export const HOW_DOC: readonly (readonly Line[])[] = [
  [
    interview('Three times a week.', 'do you train?', 'How often', 'How many times', 'How frequently', 'How regularly'),
    interview('Every other Saturday.', 'do you have a match?', 'How often', 'How frequently', 'How regularly'),
  ],
  [
    interview('For four years.', 'have you been in the club?', 'How long', 'How many years'),
    interview('Ninety minutes.', 'does a training session last?', 'How long', 'How much time', 'How many minutes'),
  ],
  [
    interview('One metre eighty-five.', 'is your captain?', 'How tall'),
    interview('Only sixty metres across.', 'is your pitch?', 'How wide', 'How broad', 'How big', 'How large'),
  ],
  [
    interview('Six pounds.', 'does a match ticket cost?', 'How much'),
    interview('Eighteen.', 'players are there in your team?', 'How many'),
    interview('Only a little: she is new in the club.', 'do you know your coach?', 'How well'),
  ],
];

const howSkill: Skill = {
  id: 'a3-questions-how',
  title: 'Poser des questions avec How',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'How ouvre la question comme un **mot interrogatif**, et le mot suivant la précise : How old porte sur l’âge.',
      'Lis la réponse : elle montre quelle information la question cherche.',
      'Après ce début, place do, does, did, can, have ou be avant le sujet.',
    ],
    source: reference('les interrogatifs de fréquence, de degré et de mesure'),
    sources: [PROG, OFTEN, LONG, FORMS],
  },
  sens: [
    sens(
      'usage',
      'Avec how often, tu demandes à quelle fréquence quelque chose arrive.',
      OFTEN,
      'We use how often and ever to ask questions about frequency. how often comes at the beginning of the clause:',
    ),
  ],
  generate: (rng, level: Level) =>
    pickLevel(level, rng, [
      (r) =>
        choose(r, HOW_L1, 'Demande-toi si la réponse donne un rythme, une durée ou une taille.', [
          'Lis la réponse après le tiret.',
          'Repère l’information qu’elle donne.',
        ]),
      (r) =>
        choose(r, HOW_L2, 'La réponse donne une information précise : laquelle ?', [
          'Lis la réponse après le tiret.',
          'Repère l’information qu’elle donne.',
        ]),
      (r) =>
        write(r, HOW_WRITES, 'Relis la réponse : rythme, durée, taille, largeur, prix, nombre ou niveau ?', [
          'Repère l’information donnée par la réponse.',
          'Écris seulement ce qui manque après How.',
        ]),
      howRewrite,
      (r) =>
        documentTask(r, oneOfEach(r, HOW_DOC), {
          title: 'School magazine: an interview with Maya',
          prompt: 'Entraînement brevet. Lis les réponses de l’interview, puis écris le début de chaque question.',
          hint: 'Chaque début compte plusieurs mots. Cherche ce que la réponse mesure ou compte.',
          how: [
            'Associe chaque question à la réponse de même numéro.',
            'Repère le type d’information, puis écris How et le mot qui convient.',
          ],
        }),
    ]),
};

// ——— 2. Opposition et contraste ———
type Link = 'yet' | 'on the one hand' | 'on the other hand' | 'on the contrary';
const LINK_FR: Record<Link, string> = {
  yet: 'et pourtant',
  'on the one hand': 'd’un côté',
  'on the other hand': 'd’un autre côté',
  'on the contrary': 'au contraire',
};
const LINK_USE: Record<Link, string> = {
  yet: '« yet » veut dire « et pourtant » : il annonce un fait surprenant.',
  'on the one hand': '« on the one hand » veut dire « d’un côté » : il ouvre la comparaison.',
  'on the other hand': '« on the other hand » veut dire « d’un autre côté » : il donne l’idée opposée.',
  'on the contrary': '« on the contrary » veut dire « au contraire » : il suit une idée que l’on nie.',
};

/** [phrase avec le connecteur, connecteur, autres sens proposés]. */
const MEANINGS: readonly (readonly [string, Link, Link, Link])[] = [
  ['He is very young, yet he speaks three languages.', 'yet', 'on the one hand', 'on the contrary'],
  ['The shop is small, yet it sells everything.', 'yet', 'on the other hand', 'on the contrary'],
  ['On the one hand, the city is exciting.', 'on the one hand', 'on the contrary', 'yet'],
  ['On the one hand, I would love to have a dog.', 'on the one hand', 'on the other hand', 'yet'],
  ['On the other hand, a dog needs a lot of time.', 'on the other hand', 'on the one hand', 'on the contrary'],
  ['On the other hand, the tickets are expensive.', 'on the other hand', 'yet', 'on the one hand'],
  ['I am not bored. On the contrary, I am having fun!', 'on the contrary', 'on the one hand', 'yet'],
  ['She is not shy. On the contrary, she talks to everyone.', 'on the contrary', 'yet', 'on the other hand'],
];
const LINK_L1: readonly Choose[] = MEANINGS.map(([text, right, a, b]) => ({
  prompt: `Choisis le sens de « ${right} » dans : « ${text} »`,
  right: capital(LINK_FR[right]),
  wrong: [a, b].map((x) => wrong(capital(LINK_FR[x]), `« ${capital(LINK_FR[x])} » se dit « ${x} » en anglais.`)),
  how: ['Lis la phrase entière et repère le rôle de l’expression.', `Retiens ceci : ${LINK_USE[right]}`],
}));

const OTHER_WHY: Record<string, string> = {
  So: '« So » annonce une conséquence : « donc ». Ici, les idées s’opposent.',
  so: '« so » annonce une conséquence : « donc ». Ici, les idées s’opposent.',
  because: '« because » annonce une cause : « parce que ». Ici, les idées s’opposent.',
  Because: '« Because » annonce une cause : « parce que ». Ce n’est pas le lien entre ces phrases.',
  'for example': '« for example » annonce un exemple. Ici, les idées s’opposent.',
  'For example': '« For example » annonce un exemple. Ce n’est pas le lien entre ces phrases.',
  'on the one hand': LINK_USE['on the one hand'],
  'On the one hand': LINK_USE['on the one hand'],
  'On the contrary': LINK_USE['on the contrary'],
  Yet: LINK_USE.yet,
  'On the other hand': LINK_USE['on the other hand'],
  or: '« or » propose un choix : « ou ». Ici, les idées s’opposent.',
};
/** [phrase à trou, connecteur juste tel qu’écrit, lien, distracteurs]. */
const PICKS: readonly (readonly [string, string, Link, readonly string[]])[] = [
  ['She is only ten, … she plays the piano very well.', 'yet', 'yet', ['so', 'because', 'for example']],
  ['He trained a lot, … he lost the race.', 'yet', 'yet', ['so', 'because', 'on the one hand']],
  ['The water was cold, … we swam in the sea.', 'yet', 'yet', ['so', 'because', 'for example']],
  [
    '…, a phone is useful. On the other hand, it can distract you.',
    'On the one hand',
    'on the one hand',
    ['On the other hand', 'On the contrary', 'So'],
  ],
  [
    '…, walking is free. On the other hand, it is slow.',
    'On the one hand',
    'on the one hand',
    ['On the other hand', 'On the contrary', 'Because'],
  ],
  [
    'On the one hand, city life is exciting. …, it is noisy.',
    'On the other hand',
    'on the other hand',
    ['For example', 'So', 'On the one hand'],
  ],
  [
    'On the one hand, the job is fun. …, the pay is low.',
    'On the other hand',
    'on the other hand',
    ['Because', 'So', 'On the contrary'],
  ],
  [
    'The match was not boring. …, it was very exciting!',
    'On the contrary',
    'on the contrary',
    ['Because', 'Yet', 'On the one hand'],
  ],
  [
    'I don’t dislike maths. …, it is my favourite subject!',
    'On the contrary',
    'on the contrary',
    ['Yet', 'Because', 'On the one hand'],
  ],
];
const LINK_L2: readonly Choose[] = PICKS.map(([text, right, link, others]) => ({
  prompt: `Choisis le connecteur qui convient : « ${text} »`,
  right,
  wrong: others.map((o) => wrong(o, OTHER_WHY[o] ?? LINK_USE[link])),
  how: ['Compare les deux idées : quel lien les unit ?', `Retiens ceci : ${LINK_USE[link]}`],
}));

const BUT = wrong('but', '« but » veut dire « mais ». La consigne demande un autre mot.');
const SO = wrong('so', OTHER_WHY.so ?? '');
const CAUSE = wrong('because', OTHER_WHY.because ?? '');
const HOWEVER = wrong('however', '« however » se place plutôt après un point. Cherche un autre mot.');
const yetWrite = (text: string): Write => ({
  prompt: `Complète avec un seul mot qui veut dire « et pourtant » (pas « but ») : « ${text} »`,
  accepted: ['yet', 'still', 'nevertheless', 'nonetheless'],
  traps: [BUT, SO, CAUSE, HOWEVER],
  how: [`Retiens ceci : ${LINK_USE.yet}`, 'Écris un mot court, placé juste après la virgule.'],
});
const handWrite = (text: string, accepted: readonly string[], link: Link, traps: readonly string[]): Write => ({
  prompt: `Complète l’expression (sens : « ${LINK_FR[link]} ») : « ${text} »`,
  accepted,
  traps: traps.map((t) => wrong(t, `L’expression est figée. ${LINK_USE[link]}`)),
  how: [`Retiens ceci : ${LINK_USE[link]}`, 'Écris seulement le ou les mots qui manquent.'],
});
const LINK_L3: readonly Write[] = [
  yetWrite('It was raining, … we went out.'),
  yetWrite('He is rich, … he is not happy.'),
  yetWrite('The test was long, … I finished it.'),
  handWrite('On the one hand, it is cheap. On the … hand, it is slow.', ['other'], 'on the other hand', [
    'another',
    'second',
  ]),
  handWrite('On the … hand, I love animals. On the other hand, I have no time.', ['one'], 'on the one hand', [
    'first',
    'a',
  ]),
  handWrite('I am not angry. On the …, I am very happy!', ['contrary'], 'on the contrary', ['opposite', 'against']),
  handWrite('It is not difficult. … the contrary, it is easy.', ['on'], 'on the contrary', ['at', 'in']),
  handWrite('On the one hand, the flat is big. … the other hand, it is old.', ['on'], 'on the other hand', [
    'in',
    'at',
  ]),
];

/** Autres connecteurs justes à la même place, acceptés dès qu’aucun mot français n’impose le sens. */
export const ALIKE: Record<Link, readonly string[]> = {
  yet: ['yet', 'and yet', 'still', 'and still', 'even so', 'nevertheless', 'nonetheless', 'though', 'although'],
  'on the one hand': ['On the one hand', 'On one hand', 'On the plus side', 'Admittedly', 'Granted', 'Of course'],
  'on the other hand': [
    'On the other hand',
    'On the other',
    'Then again',
    'At the same time',
    'On the flip side',
    'Conversely',
    'Yet',
    'Still',
    'Even so',
    'Nevertheless',
    'Nonetheless',
  ],
  'on the contrary': [
    'On the contrary',
    'Quite the contrary',
    'Quite the opposite',
    'Just the opposite',
    'Far from it',
    'In fact',
    'Actually',
    'Instead',
    'Rather',
  ],
};
const FREE_TRAPS: Record<Link, readonly string[]> = {
  yet: ['so', 'because', 'or'],
  'on the one hand': ['On the other hand', 'On the contrary', 'In the one hand'],
  'on the other hand': ['On the one hand', 'In the other hand', 'On another hand', 'So'],
  'on the contrary': ['On the one hand', 'In the contrary', 'So'],
};
const free = (text: string, link: Link): Write => ({
  prompt: `Écris le connecteur qui manque, sans « but », « however » ni « whereas » : « ${text} »`,
  accepted: ALIKE[link],
  traps: FREE_TRAPS[link].map((t) => wrong(t, OTHER_WHY[t] ?? `Vérifie le lien et la préposition. ${LINK_USE[link]}`)),
  how: ['Compare les deux idées avant et après le trou.', `Retiens ceci : ${LINK_USE[link]}`],
});
const LINK_L4: readonly Write[] = [
  free('She studied all night, … she failed the test.', 'yet'),
  free('This phone is very old, … it works perfectly.', 'yet'),
  free('…, a big city offers many jobs. On the other hand, life there is expensive.', 'on the one hand'),
  free('…, online games are fun. On the other hand, they take a lot of time.', 'on the one hand'),
  free('On the one hand, I want to travel. …, I will miss my friends.', 'on the other hand'),
  free('On the one hand, the bike is fast. …, it is dangerous in the snow.', 'on the other hand'),
  free('I don’t hate cooking. …, I love it!', 'on the contrary'),
  free('The exercise did not tire me. …, I feel full of energy!', 'on the contrary'),
];

interface Topic {
  readonly title: string;
  /** Les deux côtés d’une même question. */
  readonly pro: string;
  readonly con: string;
}
export const TOPICS: readonly Topic[] = [
  { title: 'A summer job', pro: 'a summer job helps you earn money', con: 'it leaves little time for friends' },
  { title: 'Living in a big city', pro: 'there are many things to do', con: 'the streets are very noisy' },
  { title: 'Social networks', pro: 'they help you stay in touch', con: 'they can waste your evenings' },
];
const SURPRISES = [
  'I was very tired last week, (#) I helped at the food bank.',
  'The weather was awful, (#) many people came to our charity sale.',
  'Emir is the youngest in the team, (#) he is our captain.',
] as const;
const DENIALS = [
  'Some people say teenagers are lazy. That is not true. (#), many of us work hard!',
  'People think volunteering is boring. It isn’t. (#), it is great fun!',
  'My friends thought I would give up. I did not. (#), I carried on!',
] as const;
interface Hole {
  /** Phrase où « (#) » marque le trou. */
  readonly text: string;
  readonly link: Link;
}
const hole = (sentence: string, link: Link): Hole => ({ text: sentence, link });

function linkDocument(rng: Rng): QuestionDraft {
  const topic = rng.pick(TOPICS);
  // Les trois blocs changent de place ; les deux côtés d’une question restent ensemble et dans cet ordre.
  const holes = rng
    .shuffle([
      [hole(`(#), ${topic.pro}.`, 'on the one hand'), hole(`(#), ${topic.con}.`, 'on the other hand')],
      [hole(rng.pick(SURPRISES), 'yet')],
      [hole(rng.pick(DENIALS), 'on the contrary')],
    ])
    .flat();
  const sentences = holes.map((h, i) => h.text.replace('(#)', `(${i + 1})`));
  const gaps = holes.map((h, i) => {
    const [before = '', after = ''] = h.text.split('(#)');
    return gap(`${before}(${i + 1}) `, after, ...ALIKE[h.link]);
  });
  return {
    prompt:
      'Entraînement brevet. Complète le billet avec les connecteurs du programme, sans « but », « however » ni « whereas ».',
    figure: { kind: 'document', title: `Class blog: ${topic.title}`, lines: sentences, credit: WRITTEN },
    answer: story(gaps),
    traps: [],
    hint: 'Pour chaque trou, lis la phrase d’avant : quel lien unit les deux idées ?',
    steps: [
      'Lis le billet en entier avant de répondre.',
      'Repère les deux côtés d’une même question, puis le fait surprenant.',
      'Trouve la phrase niée : le connecteur qui la suit la corrige.',
      `Écris dans l’ordre : **${solutions(gaps)}**`,
    ],
  };
}

const linkSkill: Skill = {
  id: 'a3-opposition',
  title: 'Opposer des idées : yet, on the other hand',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Un **connecteur** relie deux idées et montre leur lien, comme but dans : It is small but strong.',
      'Avant de choisir, demande-toi : est-ce une surprise, deux côtés d’une question ou une idée niée ?',
      'Apprends chaque expression en entier, avec ses petits mots.',
    ],
    source: reference('exprimer une opposition, une concession ou un contraste'),
    sources: [PROG, ESSAY],
  },
  sens: [
    sens(
      'usage',
      'Dans un texte « pour et contre », on the other hand peut ouvrir l’argument opposé.',
      ESSAY,
      'On the other hand, reality TV might set a bad example for young children.',
    ),
  ],
  generate: (rng, level: Level) =>
    pickLevel(level, rng, [
      (r) =>
        choose(r, LINK_L1, 'L’expression ouvre-t-elle, poursuit-elle, surprend-elle ou corrige-t-elle ?', [
          'Lis la phrase entière.',
          'Repère le lien entre les idées.',
        ]),
      (r) =>
        choose(r, LINK_L2, 'Cherche d’abord si la seconde idée surprend, complète ou corrige.', [
          'Lis les deux idées.',
          'Repère leur lien.',
        ]),
      (r) =>
        write(r, LINK_L3, 'Relis le sens demandé et pense à l’expression apprise en entier.', [
          'Associe le sens français à l’expression anglaise.',
          'Écris seulement ce qui manque.',
        ]),
      (r) =>
        write(r, LINK_L4, 'Demande-toi : surprise, premier côté, second côté ou idée niée ?', [
          'Compare les idées autour du trou.',
          'Choisis le connecteur qui montre ce lien.',
        ]),
      linkDocument,
    ]),
};

// ——— 3. Marqueurs de temps ———
type Marker = 'while' | 'as soon as' | 'when' | 'in the meantime' | 'in a couple of days' | 'over the past years';
const MARKER_FR: Record<Marker, string> = {
  while: 'pendant que',
  'as soon as': 'dès que',
  when: 'quand',
  'in the meantime': 'pendant ce temps',
  'in a couple of days': 'dans quelques jours',
  'over the past years': 'ces dernières années',
};
const means = (m: Marker) => `« ${m} » veut dire « ${MARKER_FR[m]} »`;
/** [phrase d’exemple, marqueur, autres sens proposés]. */
const MARKERS: readonly (readonly [string, Marker, Marker, Marker])[] = [
  ['I listen to music while I tidy my room.', 'while', 'as soon as', 'in a couple of days'],
  ['Don’t talk while the film is on.', 'while', 'in the meantime', 'over the past years'],
  ['Call me as soon as you arrive.', 'as soon as', 'while', 'over the past years'],
  ['I’ll show you the photos when you come.', 'when', 'while', 'in the meantime'],
  ['Dinner is at eight. In the meantime, let’s play.', 'in the meantime', 'as soon as', 'in a couple of days'],
  ['The new pool will open in a couple of days.', 'in a couple of days', 'over the past years', 'in the meantime'],
  ['Our town has changed a lot over the past years.', 'over the past years', 'in a couple of days', 'as soon as'],
];
const TIME_L1: readonly Choose[] = MARKERS.map(([text, right, a, b]) => ({
  prompt: `Choisis le sens de « ${right} » dans : « ${text} »`,
  right: capital(MARKER_FR[right]),
  wrong: [a, b].map((x) => wrong(capital(MARKER_FR[x]), `« ${capital(MARKER_FR[x])} » se dit « ${x} ».`)),
  how: ['Lis la phrase et repère à quel moment tout se passe.', `Retiens ceci : ${means(right)}.`],
}));

const cased = (m: Marker, start: boolean) => (start ? capital(m) : m);
/** [phrase à trou, marqueur juste, distracteurs sans autre réponse défendable]. */
const FITS: readonly (readonly [string, Marker, readonly Marker[]])[] = [
  ['I met Emir … I was walking home.', 'while', ['in the meantime', 'in a couple of days', 'over the past years']],
  [
    'She was reading … her brother was playing.',
    'while',
    ['in the meantime', 'in a couple of days', 'over the past years'],
  ],
  [
    'We will start the match … the referee arrives.',
    'as soon as',
    ['in the meantime', 'in a couple of days', 'over the past years'],
  ],
  [
    'I will send you a message … I get the results.',
    'as soon as',
    ['in the meantime', 'in a couple of days', 'over the past years'],
  ],
  ['Our village has grown a lot … .', 'over the past years', ['as soon as', 'while', 'when']],
  ['My exams start … . I am getting ready.', 'in a couple of days', ['over the past years', 'as soon as', 'while']],
  [
    'The pizza will be ready at eight. …, let’s lay the table.',
    'in the meantime',
    ['as soon as', 'while', 'over the past years'],
  ],
  ['The bus leaves at noon. …, we can buy a drink.', 'in the meantime', ['as soon as', 'while', 'over the past years']],
];
const TIME_L2: readonly Choose[] = FITS.map(([text, right, others]) => {
  const start = text.startsWith('…') || text.includes('. …');
  return {
    prompt: `Choisis le marqueur de temps qui convient : « ${text} »`,
    right: cased(right, start),
    wrong: others.map((o) => wrong(cased(o, start), `${capital(means(o))} : ce moment ne va pas avec la phrase.`)),
    how: ['Repère le temps des verbes et l’ordre des faits.', `Retiens ceci : ${means(right)}.`],
  };
});

const marker = (
  text: string,
  sense: string,
  accepted: readonly string[],
  traps: readonly (readonly [string, string])[],
): Write => ({
  prompt: `Écris l’expression anglaise qui veut dire « ${sense} » : « ${text} »`,
  accepted,
  traps: traps.map(([t, why]) => wrong(t, why)),
  how: [`Cherche le marqueur qui veut dire « ${sense} ».`, 'Écris l’expression en entier, sans oublier un mot.'],
});
const SOON: readonly (readonly [string, string])[] = [
  ['as soon', 'Il manque le second « as » : l’expression encadre « soon ».'],
  ['as soon that', 'L’expression se termine par « as », pas par « that ».'],
  ['when', '« when » veut dire « quand ». La consigne insiste : « dès que ».'],
];
const DURING: readonly (readonly [string, string])[] = [
  ['during', '« during » se place devant un nom. Ici, un sujet et un verbe suivent.'],
  ['when', '« when » veut dire « quand », pas « pendant que ».'],
];
const MEANTIME: readonly (readonly [string, string])[] = [
  ['In the same time', 'Cette tournure copie le français. L’expression utilise « meantime ».'],
  ['While', '« While » doit être suivi d’un sujet et d’un verbe.'],
];
const SINCE: readonly (readonly [string, string])[] = [
  ['since a few days', '« since » regarde vers le passé. Ici, le fait est à venir.'],
  ['for a few days', '« for » donne une durée, pas un moment à venir.'],
];
const SOONER = ['as soon as', 'once', 'the moment', 'the minute', 'immediately'];
const WHILE = ['while', 'whilst', 'as'];
const MEANWHILE = [
  'In the meantime',
  'In the mean time',
  'Meanwhile',
  'In the meanwhile',
  'Meantime',
  'At the same time',
  'During this time',
  'During that time',
];
const COUPLE = ['in a couple of days', 'in a few days', 'in a couple days'].flatMap((f) => [
  f,
  `${f} time`,
  `${f}’ time`,
]);
const RECENT = ['over', 'in', 'during'].flatMap((p) =>
  ['the past', 'the last', 'the past few', 'the last few'].map((m) => `${p} ${m} years`),
);
const LATELY = [...RECENT, 'in recent years', 'over recent years', 'these past years', 'these last years'];
const AGO: readonly (readonly [string, string])[] = [
  ['since the past years', '« since » donne un point de départ précis, comme une date.'],
  ['in a couple of years', '« in a couple of years » annonce un moment à venir.'],
];

const TIME_L3: readonly Write[] = [
  marker('Text me … you get home.', 'dès que', SOONER, SOON),
  marker('We will eat … Dad is back.', 'dès que', SOONER, SOON),
  marker('Don’t use your phone … you are cycling.', 'pendant que', WHILE, DURING),
  marker('I did my homework … my sister was cooking.', 'pendant que', WHILE, DURING),
  marker('The show starts at nine. …, you can visit the shop.', 'pendant ce temps', MEANWHILE, MEANTIME),
  marker('Mum was shopping. …, I washed the car.', 'pendant ce temps', MEANWHILE, MEANTIME),
  marker('My cousins will arrive … .', 'dans quelques jours', COUPLE, SINCE),
  marker('Our new library will open … .', 'dans quelques jours', COUPLE, SINCE),
  marker('Our town has changed a lot … .', 'ces dernières années', LATELY, AGO),
  marker('Many shops have closed … .', 'ces dernières années', LATELY, AGO),
];

interface Doing {
  readonly prompt: string;
  readonly accepted: readonly string[];
  readonly traps: readonly (readonly [string, string])[];
  readonly how: readonly [string, string];
}
const WHY_WILL = 'Après ce mot de temps, on ne met pas will : le présent parle déjà du futur.';
const WHY_ING = 'L’action est en cours dans le passé : emploie was ou were, puis le verbe en -ing.';
/** Futur : présent (ou present perfect) après le mot de temps, sujet singulier ; `[avant le trou, après le trou]`. */
const later = (
  [before, after]: readonly [string, string],
  [base, s, participle]: readonly [string, string, string],
  also: readonly string[] = [],
): Doing => ({
  prompt: `Mets le verbe entre parenthèses au temps qui convient (on parle du futur) : « ${before} … (${base}) ${after} »`,
  accepted: [s, `has ${participle}`, `’s ${participle}`, ...also],
  traps: [
    [`will ${base}`, WHY_WILL],
    [`’ll ${base}`, WHY_WILL],
    [base, 'Le sujet est he, she ou un nom seul : ajoute la marque du présent.'],
  ],
  how: ['Repère le mot de temps et le sujet placé après lui.', 'Mets le verbe au présent, sans will.'],
});
/** Passé : action en cours après while. */
const during = (
  [before, after]: readonly [string, string],
  [base, ing, past]: readonly [string, string, string],
  plural: boolean,
): Doing => ({
  prompt: `Mets le verbe entre parenthèses au passé, pour montrer une action en cours : « ${before} … (${base}) ${after} »`,
  accepted: [`${plural ? 'were' : 'was'} ${ing}`],
  traps: [
    [past, WHY_ING],
    [`${plural ? 'was' : 'were'} ${ing}`, 'Accorde le verbe be avec le sujet.'],
    [`${plural ? 'were' : 'was'} ${base}`, WHY_ING],
  ],
  how: ['Repère « while » : l’action dure quand une autre arrive.', 'Choisis was ou were, puis ajoute -ing au verbe.'],
});
const ARRIVE = ['arrive', 'arrives', 'arrived'] as const;
const FINISH = ['finish', 'finishes', 'finished'] as const;
export const TIME_L4: readonly Doing[] = [
  later(['I will text you as soon as my train', 'at the station.'], ARRIVE),
  later(['We will start as soon as Maya', 'here.'], ARRIVE),
  later(['Call me as soon as your lesson', 'today.'], FINISH, ['is finished']),
  later(['He will help us when he', 'his own work.'], FINISH),
  during(['While Tom', 'dinner, the phone rang.'], ['cook', 'cooking', 'cooked'], false),
  during(['While Lisa', 'the wall, a bird flew in.'], ['paint', 'painting', 'painted'], false),
  during(['While my parents', 'TV, the lights went out.'], ['watch', 'watching', 'watched'], true),
  during(['While we', 'outside, it started to snow.'], ['play', 'playing', 'played'], true),
];

function timeVerb(rng: Rng): QuestionDraft {
  const d = rng.pick(TIME_L4);
  return typed(
    d.prompt,
    d.accepted,
    d.traps.map(([t, why]) => wrong(t, why)),
    'Demande-toi d’abord : l’action est-elle à venir, ou déjà en train de se passer dans le passé ?',
    ['Lis la consigne et la phrase en entier.', ...d.how, `Écris : **${at(d.accepted, 0)}**`],
  );
}

const timeMarker = (sense: string, before: string, after: string, accepted: readonly string[]) =>
  line(`Marqueur : « ${sense} »`, before, after, ...accepted);
export const TIME_DOC: readonly (readonly Line[])[] = [
  [
    timeMarker('dès que', 'Please call me ', ' you land.', SOONER),
    timeMarker('dès que', 'I will reply ', ' I read your email.', SOONER),
  ],
  [
    timeMarker('pendant ce temps', 'The concert is on Friday. ', ', I am learning my part.', MEANWHILE),
    timeMarker('dans quelques jours', 'Our exchange partners will be here ', '.', COUPLE),
  ],
  [
    line(
      'Verbe « get » : on parle du futur',
      'I will show you the town when your train ',
      ' here.',
      'gets',
      'has got',
      '’s got',
      'has gotten',
      '’s gotten',
    ),
    line(
      'Verbe « come » : on parle du futur',
      'We will have a party as soon as Emir ',
      ' back.',
      'comes',
      'has come',
      '’s come',
    ),
  ],
  [
    line('Verbe « sleep » : action en cours hier soir', 'While I ', ', someone knocked at the door.', 'was sleeping'),
    line('Verbe « walk » : action en cours hier matin', 'While we ', ' to school, we saw a fox.', 'were walking'),
  ],
];

const timeSkill: Skill = {
  id: 'a3-while-as-soon-as',
  title: 'Situer des actions : while, as soon as',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Un **connecteur** de temps montre quand une action a lieu, comme before dans : Wash before you eat.',
      'Après when ou as soon as, le présent parle du futur, sans will.',
      'Une action qui dure dans le passé se dit avec was ou were et un verbe en -ing.',
    ],
    source: reference('marqueurs temporels plus étendus et subordonnées de temps'),
    sources: [PROG, COND, CLAUSES, BOTH],
  },
  sens: [
    sens(
      'usage',
      'Après when, after ou until, l’anglais emploie souvent le présent pour parler du futur.',
      CLAUSES,
      'In time clauses with words like when, after and until, we often use present tense forms to talk about the future:',
    ),
  ],
  generate: (rng, level: Level) =>
    pickLevel(level, rng, [
      (r) =>
        choose(r, TIME_L1, 'Cherche si les actions se passent ensemble, l’une après l’autre ou plus tard.', [
          'Lis la phrase entière.',
          'Repère le moment des actions.',
        ]),
      (r) =>
        choose(r, TIME_L2, 'Regarde les temps des verbes : passé, présent ou futur ?', [
          'Lis la phrase.',
          'Repère l’ordre des faits.',
        ]),
      (r) =>
        write(r, TIME_L3, 'Pense à la liste des marqueurs de temps : lequel a ce sens ?', [
          'Associe le sens au marqueur anglais.',
          'Écris-le en entier.',
        ]),
      timeVerb,
      (r) =>
        documentTask(r, oneOfEach(r, TIME_DOC), {
          title: 'Messages to an exchange partner',
          prompt: 'Entraînement brevet. Complète chaque message avec le marqueur ou le verbe indiqué dans les notes.',
          hint: 'Pour un verbe, demande-toi s’il parle du futur ou d’une action en cours.',
          how: [
            'Traduis chaque marqueur demandé par l’expression apprise.',
            'Mets le présent pour le futur, was ou were et -ing pour l’action en cours.',
          ],
        }),
    ]),
};

// ——— 4. Anglais britannique et américain ———
export interface Pair {
  readonly br: string;
  readonly us: string;
  readonly fr: string;
  /** Autres écritures justes. */
  readonly usAlso: readonly string[];
  readonly brAlso: readonly string[];
}
const pair = (
  br: string,
  us: string,
  fr: string,
  usAlso: readonly string[] = [],
  brAlso: readonly string[] = [],
): Pair => ({ br, us, fr, usAlso, brAlso });

export const PAIRS: readonly Pair[] = [
  pair('lift', 'elevator', 'ascenseur'),
  pair('pavement', 'sidewalk', 'trottoir', [], ['footpath']),
  pair('flat', 'apartment', 'appartement'),
  pair('trousers', 'pants', 'pantalon'),
  pair('rubbish', 'trash', 'déchets', ['garbage']),
  pair('petrol', 'gas', 'essence', ['gasoline']),
  pair('autumn', 'fall', 'automne'),
  pair('boot', 'trunk', 'coffre de voiture'),
  pair('tap', 'faucet', 'robinet'),
  pair('nappy', 'diaper', 'couche de bébé'),
  pair('cupboard', 'closet', 'placard', [], ['wardrobe']),
  pair('chemist’s', 'drug store', 'pharmacie', ['drugstore', 'pharmacy'], ['chemist', 'chemist’s shop', 'pharmacy']),
];
const usForms = (p: Pair) => [p.us, ...p.usAlso];
const brForms = (p: Pair) => [p.br, ...p.brAlso];
/** [britannique, américain] : écritures différentes d’un même mot. */
export const SPELLINGS: readonly (readonly [string, string])[] = [
  ['theatre', 'theater'],
  ['centre', 'center'],
  ['colour', 'color'],
  ['labour', 'labor'],
  ['catalogue', 'catalog'],
  ['programme', 'program'],
];

const otherPairs = (rng: Rng, not: Pair, n: number) =>
  some(
    rng,
    PAIRS.filter((x) => x !== not),
    n,
  );

function varietyPick(rng: Rng): QuestionDraft {
  const p = rng.pick(PAIRS);
  return qcm(
    rng,
    `Choisis le mot américain pour le britannique « ${p.br} » (${p.fr}).`,
    p.us,
    otherPairs(rng, p, 2).map((o) => ({ label: o.us, why: `« ${o.us} » correspond à « ${o.br} » (${o.fr}).` })),
    {
      hint: 'Élimine les mots américains dont tu connais le sens.',
      steps: [
        'Lis le mot britannique et son sens.',
        `Retiens la paire : « ${p.br} » au Royaume-Uni, « ${p.us} » aux États-Unis.`,
        `Choisis : **${p.us}**`,
      ],
    },
  );
}

function varietyMatch(rng: Rng): QuestionDraft {
  const rows = some(rng, PAIRS, 4);
  const left = rows.map((p) => p.br);
  const right = shuffledOther(
    rng,
    rows.map((p) => p.us),
  );
  return {
    prompt: `Associe chaque mot britannique au mot américain de même sens : ${left.join(', ')}.`,
    answer: { kind: 'match', left, right, pairs: rows.map((p) => right.indexOf(p.us)) },
    traps: [],
    hint: 'Commence par les paires dont tu es sûr.',
    steps: [
      'Cherche le sens de chaque mot britannique.',
      `Retiens les paires : ${rows.map((p) => `${p.br} → ${p.us}`).join(', ')}.`,
      `Associe ainsi : **${rows.map((p) => `${p.br} = ${p.us}`).join(' ; ')}**`,
    ],
  };
}

const WHY_BRITISH = 'C’est le mot britannique de la paire : écris le mot américain.';
const WHY_AMERICAN = 'C’est le mot américain de la paire : écris le mot britannique.';
const US_WRITES: readonly Write[] = PAIRS.map((p) => ({
  prompt: `Écris le mot américain qui correspond au britannique « ${p.br} » (${p.fr}).`,
  accepted: usForms(p),
  traps: [wrong(p.br, WHY_BRITISH)],
  how: ['Repère le mot britannique et son sens.', 'Écris le mot employé aux États-Unis.'],
}));
const BR_WRITES: readonly Write[] = [
  ...PAIRS.map((p) => ({
    prompt: `Écris le mot britannique qui correspond à l’américain « ${p.us} » (${p.fr}).`,
    accepted: brForms(p),
    traps: [wrong(p.us, WHY_AMERICAN)],
    how: [`Retiens le sens : « ${p.us} » veut dire ici « ${p.fr} ».`, 'Écris le mot employé au Royaume-Uni.'] as const,
  })),
  ...SPELLINGS.flatMap(([br, us]) => [
    {
      prompt: `Écris ce mot américain avec l’orthographe britannique : « ${us} »${us === 'program' ? ' (à la télé)' : ''}`,
      accepted: [br],
      traps: [wrong(us, 'C’est l’orthographe américaine.')],
      how: ['Regarde la fin du mot.', 'Applique la fin britannique : -tre, -our, -ogue ou -mme.'] as const,
    },
    {
      prompt: `Écris ce mot britannique avec l’orthographe américaine : « ${br} »`,
      accepted: [us],
      traps: [wrong(br, 'C’est l’orthographe britannique.')],
      how: ['Regarde la fin du mot.', 'Applique la fin américaine, souvent plus courte ou en -ter.'] as const,
    },
  ]),
];

/** Phrase américaine d’un message ; la note demande le mot britannique de même sens. */
interface Spotted {
  readonly us: string;
  readonly sentence: string;
}
export const MESSAGE: readonly (readonly Spotted[])[] = [
  [
    { us: 'elevator', sentence: 'The elevator in our building is broken.' },
    { us: 'apartment', sentence: 'Our new apartment is on the third floor.' },
  ],
  [
    { us: 'sidewalk', sentence: 'Don’t ride your bike on the sidewalk.' },
    { us: 'faucet', sentence: 'Please turn off the faucet.' },
  ],
  [
    { us: 'trash', sentence: 'Take out the trash tonight.' },
    { us: 'closet', sentence: 'Your coat is in the closet.' },
  ],
  [
    { us: 'pants', sentence: 'I need new pants for school.' },
    { us: 'gas', sentence: 'Dad stopped to buy gas.' },
    { us: 'trunk', sentence: 'Put the bags in the trunk.' },
  ],
];
export const pairOf = (us: string): Pair => {
  const p = PAIRS.find((x) => x.us === us);
  if (!p) throw new Error(`mot inconnu : ${us}`);
  return p;
};

function varietyDocument(rng: Rng): QuestionDraft {
  const chosen = some(
    rng,
    MESSAGE.map((g) => rng.pick(g)),
    MESSAGE.length,
  );
  const lines = chosen.map((c) => {
    const p = pairOf(c.us);
    return line(`« ${p.fr} » : trouve le mot du message, puis écris le britannique`, '', '', ...brForms(p));
  });
  return documentTask(
    rng,
    lines,
    {
      title: 'A message from Boston',
      prompt: 'Entraînement brevet. Ce message est en anglais américain. Écris en britannique les mots demandés.',
      hint: 'Retrouve d’abord, dans le message, le mot qui a le sens de la note.',
      how: ['Repère dans le message le mot américain de chaque note.', 'Écris le mot britannique de même sens.'],
    },
    chosen.map((c) => c.sentence),
  );
}

const varietySkill: Skill = {
  id: 'a3-britannique-americain',
  title: 'Anglais britannique et anglais américain',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'L’anglais a des **variétés** : au Royaume-Uni et aux États-Unis, certains mots changent.',
      'L’orthographe change parfois aussi : colour s’écrit color aux États-Unis.',
      'Dans un même texte, garde la même variété.',
    ],
    source: reference('différences lexicales entre anglais britannique et anglais américain'),
    sources: [PROG, BRAM],
  },
  sens: [
    sens(
      'savais-tu',
      'Britanniques et Américains se comprennent, malgré des différences notables entre leurs deux anglais.',
      BRAM,
      'British people and American people can always understand each other – but there are a few notable differences between British English and American English',
    ),
  ],
  generate: (rng, level: Level) =>
    pickLevel(level, rng, [
      varietyPick,
      varietyMatch,
      (r) =>
        write(r, US_WRITES, 'Pense aux paires de mots : quel est le partenaire de ce mot ?', [
          'Repère le sens du mot.',
          'Écris le mot américain.',
        ]),
      (r) =>
        write(r, BR_WRITES, 'Vérifie le sens demandé : mot ou orthographe, et quel pays ?', [
          'Repère la variété demandée.',
          'Écris le mot dans cette variété.',
        ]),
      varietyDocument,
    ]),
};

export const ENGLISH_QUESTIONS_LINKS_3E_CHAPTER: Chapter = {
  id: 'a3-questions-connecteurs',
  subject: 'anglais',
  grade: '3e',
  domain: 'langue',
  title: 'Questions et connecteurs',
  skills: [howSkill, linkSkill, timeSkill, varietySkill],
};
