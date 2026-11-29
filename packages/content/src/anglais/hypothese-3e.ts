import type { Chapter, Level, QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { at, some } from './temps.ts';
import { cap } from './futur.ts';
import { WRITTEN } from './outils-5e.ts';
import { blank, qcm, sens, typed } from './outils-4e.ts';

/**
 * Anglais 3e — « Hypothèse et regret » (lot an-3e-02, docs/adr/0034). Programme d’anglais du collège (arrêté du
 * 5 mai 2025) ; règles et formes : British Council (voir hypothese-3e-faits.ts).
 */
const PROG = 'anglais-college-2025';
const reference = (detail: string, pages: string) =>
  `Programme d’anglais du collège (arrêté du 5 mai 2025), classe de 3e — ${detail}. Règles : British Council, ${pages}.`;

// ——— Verbes ———
interface VerbForms {
  readonly base: string;
  /** 3e personne du singulier, au présent. */
  readonly s: string;
  readonly past: string;
  readonly participle: string;
}
const v = (base: string, s: string, past: string, participle = past): VerbForms => ({ base, s, past, participle });
const reg = (base: string, s = `${base}s`, past = base.endsWith('e') ? `${base}d` : `${base}ed`) => v(base, s, past);

export const HYPOTHESIS_VERBS: readonly VerbForms[] = [
  // « be » : was ou were, traité à part ; « can » devient could.
  v('be', 'is', 'was', 'been'),
  v('can', 'can', 'could'),
  v('break', 'breaks', 'broke', 'broken'),
  v('buy', 'buys', 'bought'),
  v('come', 'comes', 'came', 'come'),
  v('eat', 'eats', 'ate', 'eaten'),
  v('feel', 'feels', 'felt'),
  v('find', 'finds', 'found'),
  v('forget', 'forgets', 'forgot', 'forgotten'),
  v('meet', 'meets', 'met'),
  v('pay', 'pays', 'paid'),
  v('send', 'sends', 'sent'),
  v('get', 'gets', 'got'),
  v('go', 'goes', 'went', 'gone'),
  v('have', 'has', 'had'),
  v('know', 'knows', 'knew', 'known'),
  v('lose', 'loses', 'lost'),
  v('say', 'says', 'said'),
  v('see', 'sees', 'saw', 'seen'),
  v('sell', 'sells', 'sold'),
  v('speak', 'speaks', 'spoke', 'spoken'),
  v('spend', 'spends', 'spent'),
  v('take', 'takes', 'took', 'taken'),
  v('tell', 'tells', 'told'),
  v('understand', 'understands', 'understood'),
  v('win', 'wins', 'won'),
  v('write', 'writes', 'wrote', 'written'),
  reg('adopt'),
  reg('arrive'),
  reg('ask'),
  reg('book'),
  reg('call'),
  reg('charge'),
  reg('check'),
  reg('cycle'),
  reg('help'),
  reg('invite'),
  reg('join'),
  reg('learn'),
  reg('listen'),
  reg('live'),
  reg('look'),
  reg('love'),
  reg('need'),
  reg('own'),
  reg('play'),
  reg('rain'),
  reg('recycle'),
  reg('revise'),
  reg('save'),
  reg('share'),
  reg('start'),
  reg('stay'),
  reg('train'),
  reg('visit'),
  reg('work'),
  reg('finish', 'finishes'),
  reg('miss', 'misses'),
  reg('watch', 'watches'),
  reg('hurry', 'hurries', 'hurried'),
  reg('study', 'studies', 'studied'),
  reg('try', 'tries', 'tried'),
  reg('stop', 'stops', 'stopped'),
  reg('travel', 'travels', 'travelled'),
  v('catch', 'catches', 'caught'),
  v('leave', 'leaves', 'left'),
  v('swim', 'swims', 'swam', 'swum'),
  v('wear', 'wears', 'wore', 'worn'),
];
const verb = (base: string): VerbForms => {
  const found = HYPOTHESIS_VERBS.find((x) => x.base === base);
  if (!found) throw new Error(`verbe inconnu : ${base}`);
  return found;
};

/** Sujet singulier à la 3e personne : tout sauf I, you, we, they et un groupe « … and … ». */
const third = (s: string) => !/^(i|you|we|they)$|\band\b|^my parents$/i.test(s);

// ——— Hypothèses ———
/** Une moitié de phrase : sujet, verbe, suite (avec son espace initiale). */
interface Half {
  readonly who: string;
  readonly base: string;
  readonly rest: string;
  readonly neg: boolean;
}
const half = (who: string, base: string, rest = '', neg = false): Half => ({
  who,
  base,
  rest: rest ? ` ${rest}` : '',
  neg,
});
const no = (who: string, base: string, rest = ''): Half => half(who, base, rest, true);

type Side = 'cond' | 'result';
interface Idea {
  readonly cond: Half;
  readonly result: Half;
  readonly fr: string;
}
const idea = (cond: Half, result: Half, fr: string): Idea => ({ cond, result, fr });

type Kind = 'first' | 'second';

/** Formes justes d’une moitié ; la première est la forme longue de référence. */
export function forms(kind: Kind, side: Side, h: Half): string[] {
  if (side === 'result') {
    const modal = kind === 'first' ? 'will' : 'would';
    const short = kind === 'first' ? '’ll' : '’d';
    if (!h.neg) return [`${modal} ${h.base}`, `${short} ${h.base}`];
    const contracted = kind === 'first' ? 'won’t' : 'wouldn’t';
    return [`${contracted} ${h.base}`, `${modal} not ${h.base}`, `${short} not ${h.base}`];
  }
  if (kind === 'first') {
    if (!h.neg) return [third(h.who) ? verb(h.base).s : h.base];
    return third(h.who) ? [`doesn’t ${h.base}`, `does not ${h.base}`] : [`don’t ${h.base}`, `do not ${h.base}`];
  }
  if (h.base === 'be') {
    // were est juste partout ; was s’entend avec I, he, she, it (British Council).
    const be = third(h.who) || h.who === 'I' ? ['were', 'was'] : ['were'];
    return h.neg ? be.flatMap((b) => [`${b}n’t`, `${b} not`]) : be;
  }
  return h.neg ? [`didn’t ${h.base}`, `did not ${h.base}`] : [verb(h.base).past];
}

const clause = (kind: Kind, side: Side, h: Half) => `${h.who} ${at(forms(kind, side, h), 0)}${h.rest}`;
/** Nom propre ou I : majuscule gardée au milieu de la phrase. */
const inside = (s: string) =>
  /^(It|You|We|They|The|My|He|She)\b/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
const english = (kind: Kind, i: Idea) =>
  `If ${inside(clause(kind, 'cond', i.cond))}, ${inside(clause(kind, 'result', i.result))}.`;

/** Hypothèses possibles, formes régulières affirmatives (niveaux 1 à 3). */
const FIRST_PLAIN: readonly Idea[] = [
  idea(half('it', 'rain', 'tomorrow'), half('we', 'stay', 'at home'), 'S’il pleut demain, nous resterons à la maison.'),
  idea(
    half('Maya', 'train', 'this week'),
    half('she', 'win', 'the race on Sunday'),
    'Si Maya s’entraîne cette semaine, elle gagnera la course de dimanche.',
  ),
  idea(
    half('the bus', 'arrive', 'early'),
    half('they', 'visit', 'the market'),
    'Si le bus arrive tôt, ils visiteront le marché.',
  ),
  idea(
    half('you', 'help', 'me tonight'),
    half('I', 'finish', 'the poster'),
    'Si tu m’aides ce soir, je finirai l’affiche.',
  ),
  idea(
    half('Tom', 'save', 'his money'),
    half('he', 'buy', 'a camera next month'),
    'Si Tom économise son argent, il achètera un appareil photo le mois prochain.',
  ),
  idea(
    half('we', 'leave', 'now'),
    half('we', 'catch', 'the train'),
    'Si nous partons maintenant, nous aurons le train.',
  ),
  idea(
    half('Emir', 'call', 'tonight'),
    half('I', 'tell', 'him the news'),
    'Si Emir appelle ce soir, je lui annoncerai la nouvelle.',
  ),
  idea(
    half('they', 'join', 'the club next week'),
    half('they', 'meet', 'new people'),
    'S’ils entrent au club la semaine prochaine, ils rencontreront de nouvelles personnes.',
  ),
];

/** Niveau 4 : négation ou orthographe de la 3e personne ; `ask` dit quelle moitié écrire. */
interface Tricky extends Idea {
  readonly ask: Side;
}
const tricky = (ask: Side, cond: Half, result: Half): Tricky => ({ cond, result, fr: '', ask });
const FIRST_TRICKY: readonly Tricky[] = [
  tricky('cond', no('Lisa', 'hurry'), half('she', 'miss', 'the bus')),
  tricky('result', no('it', 'stop', 'raining'), no('we', 'play', 'outside')),
  tricky('cond', half('Emir', 'study', 'tonight'), half('he', 'feel', 'ready tomorrow')),
  tricky('cond', half('Maya', 'go', 'to Dublin'), half('she', 'send', 'a postcard')),
  tricky('result', no('they', 'book', 'today'), no('they', 'get', 'tickets')),
  tricky('cond', half('Tom', 'watch', 'the whole match'), half('he', 'miss', 'dinner')),
  tricky('cond', no('we', 'recycle', 'our bottles'), no('the park', 'stay', 'clean')),
  tricky('cond', half('Lisa', 'try', 'this cake'), half('she', 'love', 'it')),
  tricky('result', half('Tom', 'forget', 'his key'), no('he', 'get', 'in')),
  tricky('cond', no('Emir', 'have', 'his card'), half('he', 'pay', 'in cash')),
];

const SECOND_PLAIN: readonly Idea[] = [
  idea(
    half('I', 'live', 'in London'),
    half('I', 'visit', 'the museums every week'),
    'Si j’habitais à Londres, je visiterais les musées chaque semaine.',
  ),
  idea(
    half('we', 'have', 'a garden'),
    half('we', 'adopt', 'a dog'),
    'Si nous avions un jardin, nous adopterions un chien.',
  ),
  idea(
    half('Maya', 'play', 'in a band'),
    half('she', 'learn', 'the drums'),
    'Si Maya jouait dans un groupe, elle apprendrait la batterie.',
  ),
  idea(
    half('Tom', 'save', 'more money'),
    half('he', 'travel', 'to Canada'),
    'Si Tom économisait davantage, il voyagerait au Canada.',
  ),
  idea(
    half('they', 'start', 'a club'),
    half('they', 'invite', 'the whole class'),
    'S’ils lançaient un club, ils inviteraient toute la classe.',
  ),
  idea(
    half('I', 'have', 'more time'),
    half('I', 'join', 'the drama club'),
    'Si j’avais plus de temps, j’entrerais au club de théâtre.',
  ),
  idea(
    half('Lisa', 'work', 'at a zoo'),
    half('she', 'look', 'after the pandas'),
    'Si Lisa travaillait dans un zoo, elle s’occuperait des pandas.',
  ),
  idea(
    half('we', 'cycle', 'to school'),
    half('we', 'help', 'the planet'),
    'Si nous allions au collège à vélo, nous aiderions la planète.',
  ),
];
const SECOND_TRICKY: readonly Tricky[] = [
  tricky('cond', half('I', 'be', 'you'), no('I', 'go', 'alone')),
  tricky('cond', half('Emir', 'win', 'a lot of money'), half('he', 'buy', 'a boat')),
  tricky('cond', half('Tom', 'know', 'the answer'), half('he', 'tell', 'us')),
  tricky('cond', no('we', 'have', 'homework'), half('we', 'go', 'out')),
  tricky('result', half('Lisa', 'be', 'famous'), no('she', 'forget', 'her friends')),
  tricky('cond', half('they', 'speak', 'Spanish'), half('they', 'help', 'the visitors')),
  tricky('cond', half('I', 'find', 'a wallet'), half('I', 'go', 'to the police')),
  tricky('cond', no('Maya', 'live', 'so far away'), half('she', 'come', 'every day')),
  tricky('cond', no('it', 'be', 'so cold'), half('we', 'swim', 'in the lake')),
  tricky('result', half('we', 'be', 'on the moon'), no('we', 'need', 'umbrellas')),
];

const IDEAS: Readonly<Record<Kind, readonly Idea[]>> = { first: FIRST_PLAIN, second: SECOND_PLAIN };
const TRICKY: Readonly<Record<Kind, readonly Tricky[]>> = { first: FIRST_TRICKY, second: SECOND_TRICKY };

const WHY: Readonly<Record<Kind, Readonly<Record<Side, string>>>> = {
  first: {
    cond: 'Après if, cette hypothèse possible demande le présent simple, pas will.',
    result: 'La conséquence à venir demande will suivi de la base verbale.',
  },
  second: {
    cond: 'Après if, cette situation imaginée demande le prétérit, pas would.',
    result: 'La conséquence imaginée demande would suivi de la base verbale.',
  },
};
const WHY_TENSE: Readonly<Record<Kind, string>> = {
  first: 'La situation est possible, à venir : if + présent, puis will.',
  second: 'La situation est imaginée : if + prétérit, puis would.',
};
const WHY_BARE = 'Après will ou would, le verbe reste à la base verbale : sans to, sans -s.';
const WHY_S = 'Au présent, -s ou does vont seulement avec he, she, it ou un seul nom.';
const WHY_S_MISSING = 'Avec he, she, it ou un seul nom, le présent prend -s ou doesn’t.';

/** Erreurs typiques d’une moitié de phrase. */
function mistakes(kind: Kind, side: Side, h: Half): { text: string; why: string }[] {
  const other: Kind = kind === 'first' ? 'second' : 'first';
  const w = (text: string, why: string) => ({ text, why });
  if (side === 'result') {
    const modal = kind === 'first' ? 'will' : 'would';
    return [
      w(at(forms(other, 'result', h), 0), WHY_TENSE[kind]),
      w(h.neg ? `${modal} not to ${h.base}` : `${modal} to ${h.base}`, WHY_BARE),
      w(at(forms(kind, 'cond', h), 0), WHY[kind].result),
    ];
  }
  const modal = kind === 'first' ? 'will' : 'would';
  const wrong = [
    w(h.neg ? `${modal} not ${h.base}` : `${modal} ${h.base}`, WHY[kind].cond),
    w(at(forms(other, 'cond', h), 0), WHY_TENSE[kind]),
  ];
  if (kind === 'first') {
    if (h.neg) wrong.push(third(h.who) ? w(`don’t ${h.base}`, WHY_S_MISSING) : w(`doesn’t ${h.base}`, WHY_S));
    else if (third(h.who)) wrong.push(w(h.base, WHY_S_MISSING));
  }
  return wrong;
}

const RULE: Readonly<Record<Kind, string>> = {
  first: 'Regarde la place du trou : après **if**, présent simple ; dans l’autre partie, **will**.',
  second: 'Regarde la place du trou : après **if**, prétérit ; dans l’autre partie, **would**.',
};
/** Dernière aide avant la réponse : comment former le verbe, sans négation puis avec. */
const CHECK: Readonly<Record<Kind, Readonly<Record<Side, string>>>> = {
  first: {
    cond: 'Regarde le sujet : avec he, she, it ou un seul nom, mets -s, -es ou -ies.',
    result: 'Écris **will**, puis le verbe sans rien changer.',
  },
  second: {
    cond: 'Mets le verbe au prétérit : -ed ou forme irrégulière ; be devient were.',
    result: 'Écris **would**, puis le verbe sans rien changer.',
  },
};
const NEGATE: Readonly<Record<Kind, Readonly<Record<Side, string>>>> = {
  first: {
    cond: 'Pour dire non, écris don’t ou doesn’t selon le sujet, puis le verbe.',
    result: 'Pour dire non, écris won’t, puis le verbe.',
  },
  second: {
    cond: 'Pour dire non, écris didn’t puis le verbe ; avec be, écris weren’t.',
    result: 'Pour dire non, écris wouldn’t, puis le verbe.',
  },
};
const PLACE_HINT = 'Regarde si le trou est dans la partie qui commence par if. Chaque partie a son temps.';

/** Phrase avec un trou à la place du verbe demandé ; `swap` met la conséquence en premier. */
function gapped(kind: Kind, i: Idea, ask: Side, swap: boolean): string {
  const same = i.cond.who === i.result.who || ['he', 'she', 'they'].includes(i.result.who);
  const cond: Half = swap && same ? { ...i.cond, who: i.result.who } : i.cond;
  const result: Half = swap && same ? { ...i.result, who: i.cond.who } : i.result;
  const part = (side: Side, h: Half) => (side === ask ? `${h.who} …${h.rest}` : clause(kind, side, h));
  return swap
    ? `${cap(part('result', result))} if ${inside(part('cond', cond))}.`
    : `If ${inside(part('cond', cond))}, ${inside(part('result', result))}.`;
}

/** Niveau 1 : retrouver la phrase anglaise juste parmi trois. */
function meaning(rng: Rng, kind: Kind): QuestionDraft {
  const i = rng.pick(IDEAS[kind]);
  const modal = kind === 'first' ? 'will' : 'would';
  const good = english(kind, i);
  // Bon début, mauvaise suite : passé dans une hypothèse possible, will dans une hypothèse imaginée.
  const wrongResult = kind === 'first' ? verb(i.result.base).past : `will ${i.result.base}`;
  const badEnd = `If ${inside(clause(kind, 'cond', i.cond))}, ${inside(i.result.who)} ${wrongResult}${i.result.rest}.`;
  const swapped = `If ${inside(i.cond.who)} ${modal} ${i.cond.base}${i.cond.rest}, ${inside(i.result.who)} ${at(
    forms(kind, 'cond', { ...i.result, neg: false }),
    0,
  )}${i.result.rest}.`;
  return qcm(
    rng,
    `Choisis la phrase anglaise correcte : « ${i.fr} »`,
    good,
    [
      { label: badEnd, why: WHY_TENSE[kind] },
      { label: swapped, why: `Les temps sont inversés : ${modal} ne suit pas if.` },
    ],
    {
      hint: 'Vérifie les deux parties. Quel temps vient après If ? Quel temps vient dans l’autre partie ?',
      steps: [
        `Écarte les phrases qui mettent **${modal}** juste après if.`,
        `Regarde ensuite l’autre partie : cherche **${modal}** devant le verbe.`,
        `Choisis la phrase : **${good}**`,
      ],
    },
  );
}

/** Niveau 2 : choisir la bonne forme parmi quatre. */
function pickForm(rng: Rng, kind: Kind): QuestionDraft {
  const i = rng.pick(IDEAS[kind]);
  const ask: Side = rng.int(0, 1) === 0 ? 'cond' : 'result';
  const h = i[ask];
  const good = at(forms(kind, ask, h), 0);
  const s = verb(h.base);
  const past = s.past;
  const present = third(h.who) ? s.s : h.base;
  const wrong =
    ask === 'cond'
      ? [
          { label: `will ${h.base}`, why: kind === 'first' ? WHY.first.cond : WHY_TENSE.second },
          { label: `would ${h.base}`, why: kind === 'second' ? WHY.second.cond : WHY_TENSE.first },
          kind === 'first' ? { label: past, why: WHY_TENSE.first } : { label: present, why: WHY_TENSE.second },
        ]
      : [
          { label: `${kind === 'first' ? 'would' : 'will'} ${h.base}`, why: WHY_TENSE[kind] },
          { label: past, why: WHY[kind].result },
          { label: `${kind === 'first' ? 'will' : 'would'} ${s.s}`, why: WHY_BARE },
        ];
  const full = english(kind, i);
  return qcm(rng, `Choisis la forme qui complète la phrase : « ${gapped(kind, i, ask, false)} »`, good, wrong, {
    hint: PLACE_HINT,
    steps: ['Repère le mot **if** et la partie qu’il commence.', RULE[kind], `Choisis la forme. Lis : **${full}**`],
  });
}

const ASK: Readonly<Record<Kind, string>> = {
  first: 'On parle de l’avenir. Écris le verbe au présent simple ou avec will',
  second: 'On imagine. Écris le verbe au prétérit ou avec would',
};

/** Niveaux 3 et 4 : écrire la forme. */
function writeForm(rng: Rng, kind: Kind, i: Idea, ask: Side, swap: boolean): QuestionDraft {
  const h = i[ask];
  const accepted = forms(kind, ask, h);
  const verbShown = h.neg ? `not ${h.base}` : h.base;
  const sentence = gapped(kind, i, ask, swap);
  const extra =
    h.base === 'be' && ask === 'cond' ? 'Pour le verbe be, pense à la forme propre aux situations imaginées.' : '';
  return typed(
    `${ASK[kind]} (verbe : ${verbShown}) : « ${sentence} »`,
    accepted,
    mistakes(kind, ask, h),
    extra || PLACE_HINT,
    [
      'Repère le mot **if** et la partie qu’il commence.',
      RULE[kind],
      h.neg ? NEGATE[kind][ask] : CHECK[kind][ask],
      `Écris : **${at(accepted, 0)}**`,
    ],
  );
}

const writePlain = (rng: Rng, kind: Kind) =>
  writeForm(rng, kind, rng.pick(IDEAS[kind]), rng.int(0, 1) === 0 ? 'cond' : 'result', false);

const writeTricky = (rng: Rng, kind: Kind) => {
  const i = rng.pick(TRICKY[kind]);
  return writeForm(rng, kind, i, i.ask, rng.int(0, 1) === 0);
};

/** Phrase d’un document : contexte, trou, moitié demandée. */
interface Line {
  readonly kind: Kind;
  readonly ask: Side;
  readonly note: string;
  readonly before: string;
  readonly after: string;
  readonly h: Half;
}
const line = (kind: Kind, ask: Side, note: string, [before, after]: readonly [string, string], h: Half): Line => ({
  kind,
  ask,
  note,
  before,
  after,
  h,
});

const FIRST_LINES: readonly Line[] = [
  line(
    'first',
    'cond',
    'Dark clouds are possible on Friday.',
    ['If it ', ' on Friday, we will visit the museum.'],
    half('it', 'rain'),
  ),
  line(
    'first',
    'result',
    'The coach plans the next match.',
    ['If Tom trains well, he ', ' on Saturday.'],
    half('he', 'play'),
  ),
  line(
    'first',
    'cond',
    'The tickets are cheap this week.',
    ['If Lisa ', ' today, she will save money.'],
    half('Lisa', 'book'),
  ),
  line(
    'first',
    'result',
    'The bus is often late.',
    ['If the bus is late, we ', ' on time for the show.'],
    no('we', 'arrive'),
  ),
  line(
    'first',
    'cond',
    'Maya may be too tired tonight.',
    ['If she ', ' tired, she will join us online.'],
    no('she', 'feel'),
  ),
  line(
    'first',
    'result',
    'The class wants to raise money.',
    ['If we sell enough cakes, we ', ' a new telescope.'],
    half('we', 'buy'),
  ),
  line(
    'first',
    'cond',
    'Emir might forget the time.',
    ['If he ', ' the time, he will miss the train.'],
    no('he', 'check'),
  ),
  line(
    'first',
    'result',
    'The library closes soon.',
    ['If they hurry, they ', ' the book today.'],
    half('they', 'get'),
  ),
];
const SECOND_LINES: readonly Line[] = [
  line(
    'second',
    'cond',
    'Tom has no bike. He imagines one.',
    ['If Tom ', ' a bike, he would ride to school.'],
    half('Tom', 'have'),
  ),
  line(
    'second',
    'result',
    'Lisa dreams about space.',
    ['If Lisa lived on Mars, she ', ' the stars every night.'],
    half('she', 'watch'),
  ),
  line(
    'second',
    'cond',
    'Our school is not very green.',
    ['If our school ', ' a garden, we would grow vegetables.'],
    half('our school', 'have'),
  ),
  line(
    'second',
    'result',
    'Maya imagines being a journalist.',
    ['If Maya worked for a newspaper, she ', ' the mayor.'],
    half('she', 'interview'),
  ),
  line(
    'second',
    'cond',
    'Emir does not speak Japanese.',
    ['If he ', ' Japanese, he would read manga easily.'],
    half('he', 'speak'),
  ),
  line(
    'second',
    'result',
    'The pupils imagine a world without phones.',
    ['If phones disappeared, people ', ' more.'],
    half('people', 'talk'),
  ),
  line(
    'second',
    'cond',
    'I am not the director.',
    ['If I ', ' the director, I would change the timetable.'],
    half('I', 'be'),
  ),
  line('second', 'result', 'The team imagines a huge budget.', ['If we were rich, we ', ' so hard.'], no('we', 'work')),
];

/** Niveau 5 : un document, quatre phrases ; `kinds` donne la part de chaque type d’hypothèse. */
function documentTask(title: string, lines: readonly Line[], prompt: string, hint: string, how: string) {
  const answers = lines.map((l) => forms(l.kind, l.ask, l.h));
  const parts = [
    ...lines.map((l, i) => `${i === 0 ? '' : `${at(lines, i - 1).after} `}${i + 1}. ${l.before}`),
    at(lines, lines.length - 1).after,
  ];
  return {
    prompt,
    figure: {
      kind: 'document' as const,
      title,
      lines: lines.map((l) => `${l.note} (verbe : ${l.h.neg ? 'not ' : ''}${l.h.base})`),
      credit: WRITTEN,
    },
    answer: { kind: 'cloze' as const, parts, blanks: answers.map((a) => blank(...a)) },
    hint,
    steps: [
      'Lis chaque phrase en entier. Repère la partie qui commence par **if**.',
      how,
      `Écris dans l’ordre : **${answers.map((a) => at(a, 0)).join(' ; ')}**`,
    ],
  } satisfies QuestionDraft;
}

function firstDocument(rng: Rng): QuestionDraft {
  const conds = some(
    rng,
    FIRST_LINES.filter((l) => l.ask === 'cond'),
    2,
  );
  const results = some(
    rng,
    FIRST_LINES.filter((l) => l.ask === 'result'),
    2,
  );
  return documentTask(
    'Plans for the school week',
    rng.shuffle([...conds, ...results]),
    'Lis les notes sur la semaine. Complète chaque phrase avec le verbe indiqué : présent simple ou will.',
    'Pour chaque trou, regarde s’il se trouve dans la partie avec if.',
    'Écris le présent simple après if, et **will** dans l’autre partie.',
  );
}

function secondDocument(rng: Rng): QuestionDraft {
  const pick = (kind: Kind, ask: Side) =>
    rng.pick([...FIRST_LINES, ...SECOND_LINES].filter((l) => l.kind === kind && l.ask === ask));
  const lines = rng.shuffle([
    pick('first', 'cond'),
    pick('first', 'result'),
    pick('second', 'cond'),
    pick('second', 'result'),
  ]);
  return documentTask(
    'Real plans and daydreams',
    lines,
    'Entraînement brevet. Plans possibles et rêves sont mêlés. Complète : présent simple, prétérit, will ou would.',
    'La partie déjà écrite te montre si la phrase est un plan possible ou un rêve.',
    'Lis le verbe déjà écrit : will ou présent, plan possible ; would ou prétérit, rêve. Après if, jamais will ni would.',
  );
}

const firstConditional: Skill = {
  id: 'a3-if-present',
  title: 'Hypothèse possible : if + présent, will',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Une **hypothèse** possible : après **if**, le présent simple ; dans l’autre partie, **will** + base verbale.',
      'Exemple : If it snows, we will make a snowman.',
      'Les deux parties peuvent changer de place.',
    ],
    source: reference('l’hypothèse au présent et au futur', '« Conditionals: zero, first and second »'),
    sources: [PROG, 'cycle4-2020', 'bc-conditionals-first-second', 'bc-time-if-clauses'],
  },
  sens: [
    sens(
      'usage',
      'Avec if et will, tu parles d’une situation future qui te paraît réelle ou possible.',
      'bc-conditionals-first-second',
      'We use the first conditional when we talk about future situations we believe are real or possible.',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return meaning(rng, 'first');
    if (level === 2) return pickForm(rng, 'first');
    if (level === 3) return writePlain(rng, 'first');
    if (level === 4) return writeTricky(rng, 'first');
    return firstDocument(rng);
  },
};

const secondConditional: Skill = {
  id: 'a3-if-preterit',
  title: 'Hypothèse imaginée : if + prétérit, would',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Pour imaginer, mets après **if** le **prétérit** ; dans l’autre partie, **would** + base verbale.',
      'Exemple : If I had wings, I would fly.',
      'Avec be, **were** est correct à toutes les personnes ; was s’entend aussi avec I, he, she, it.',
    ],
    source: reference('l’hypothèse au prétérit avec would', '« Conditionals: zero, first and second »'),
    sources: [PROG, 'cycle4-2020', 'bc-conditionals-first-second', 'bc-time-if-clauses'],
  },
  sens: [
    sens(
      'usage',
      'Avec if et would, tu imagines une situation impossible ou peu probable, maintenant ou plus tard.',
      'bc-conditionals-first-second',
      'The second conditional is used to imagine present or future situations that are impossible or unlikely in reality.',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return meaning(rng, 'second');
    if (level === 2) return pickForm(rng, 'second');
    if (level === 3) return writePlain(rng, 'second');
    if (level === 4) return writeTricky(rng, 'second');
    return secondDocument(rng);
  },
};

// ——— Souhaits et regrets ———
/** Un fait réel (en anglais) et la phrase en wish à compléter : « wisher wish(es) who … rest ». */
interface Wish {
  readonly fact: string;
  readonly wisher: string;
  readonly who: string;
  readonly base: string;
  readonly rest: string;
  /** Le souhait est à la forme négative. */
  readonly neg: boolean;
}
type Target = readonly [wisher: string, who: string];
const ME: Target = ['I', 'I'];
const wish = (fact: string, [wisher, who]: Target, base: string, rest = '', neg = false): Wish => ({
  fact,
  wisher,
  who,
  base,
  rest: rest ? ` ${rest}` : '',
  neg,
});

type Time = 'now' | 'before';

/** « have to » se conjugue comme have. */
const lookup = (base: string): [VerbForms, string] => {
  const [head = base, ...tail] = base.split(' ');
  return [verb(head), tail.map((t) => ` ${t}`).join('')];
};

/** Formes justes après wish ; la première est la forme de référence. */
export function wishForms(time: Time, w: Pick<Wish, 'who' | 'base' | 'neg'>): string[] {
  const [forms_, tail] = lookup(w.base);
  if (time === 'before') {
    const pp = `${forms_.participle}${tail}`;
    return w.neg ? [`hadn’t ${pp}`, `had not ${pp}`, `’d not ${pp}`] : [`had ${pp}`, `’d ${pp}`];
  }
  if (w.base === 'be') {
    const be = third(w.who) || w.who === 'I' ? ['were', 'was'] : ['were'];
    return w.neg ? be.flatMap((b) => [`${b}n’t`, `${b} not`]) : be;
  }
  if (w.base === 'can') return w.neg ? ['couldn’t', 'could not'] : ['could'];
  return w.neg ? [`didn’t ${w.base}`, `did not ${w.base}`] : [`${forms_.past}${tail}`];
}

const wishes = (wisher: string) => (third(wisher) ? 'wishes' : 'wish');
const wishSentence = (w: Wish, filled: string) => `${w.wisher} ${wishes(w.wisher)} ${w.who} ${filled}${w.rest}.`;

const NOW_PLAIN: readonly Wish[] = [
  wish('I don’t have a dog.', ME, 'have', 'a dog'),
  wish('I don’t know the answer.', ME, 'know', 'the answer'),
  wish('I don’t live near the sea.', ME, 'live', 'near the sea'),
  wish('I don’t speak Japanese.', ME, 'speak', 'Japanese'),
  wish('I don’t play an instrument.', ME, 'play', 'an instrument'),
  wish('I can’t swim.', ME, 'can', 'swim'),
  wish('I don’t understand this lesson.', ME, 'understand', 'this lesson'),
  wish('I don’t own a camera.', ME, 'own', 'a camera'),
];
const NOW_TRICKY: readonly Wish[] = [
  wish('He is shy.', ['He', 'he'], 'be', 'more confident'),
  wish('I am short.', ME, 'be', 'taller'),
  wish('We aren’t on holiday.', ['We', 'we'], 'be', 'on holiday'),
  wish('She has to get up very early.', ['She', 'she'], 'have to', 'get up so early', true),
  wish('I live in a noisy street.', ME, 'live', 'in a noisy street', true),
  wish('It rains all the time here.', ['I', 'it'], 'rain', 'so much', true),
  wish('My room is very small.', ['I', 'my room'], 'be', 'bigger'),
  wish('Lisa wears a uniform.', ['Lisa', 'she'], 'wear', 'a uniform', true),
  wish('My brother takes my things.', ['I', 'he'], 'take', 'my things', true),
  wish('Maya doesn’t know how to cook.', ['Maya', 'she'], 'know', 'how to cook'),
];
/** Niveau 5 : la négation n’est pas annoncée, elle se déduit de la situation. */
const NOW_LINES: readonly Wish[] = [
  wish('Emir has to share his bedroom.', ['Emir', 'he'], 'have to', 'share his bedroom', true),
  wish('Maya can’t come to the party.', ['Maya', 'she'], 'can', 'come to the party'),
  wish('Tom is always tired in the morning.', ['Tom', 'he'], 'be', 'so tired in the morning', true),
  wish('Lisa doesn’t have a computer.', ['Lisa', 'she'], 'have', 'a computer'),
  wish('Nina works every Saturday.', ['Nina', 'she'], 'work', 'every Saturday', true),
  wish('Sam doesn’t speak Spanish.', ['Sam', 'he'], 'speak', 'Spanish'),
  wish('The neighbours play loud music at night.', ['I', 'they'], 'play', 'loud music at night', true),
  wish('We don’t have a school radio.', ['We', 'we'], 'have', 'a school radio'),
];

export const BEFORE_PLAIN: readonly Wish[] = [
  wish('I didn’t listen to my coach yesterday.', ME, 'listen', 'to my coach'),
  wish('I didn’t revise for the test last night.', ME, 'revise', 'for the test'),
  wish('I didn’t call my grandma on Sunday.', ME, 'call', 'my grandma'),
  wish('I didn’t save my file this morning.', ME, 'save', 'my file'),
  wish('I didn’t watch the final last Saturday.', ME, 'watch', 'the final'),
  wish('I didn’t join the team last year.', ME, 'join', 'the team'),
  wish('I didn’t check the time this morning.', ME, 'check', 'the time'),
  wish('I didn’t ask for help yesterday.', ME, 'ask', 'for help'),
];
export const BEFORE_TRICKY: readonly Wish[] = [
  wish('I ate too much cake yesterday.', ME, 'eat', 'so much cake', true),
  wish('I didn’t see the concert on Friday.', ME, 'see', 'the concert'),
  wish('I lost my keys this morning.', ME, 'lose', 'my keys', true),
  wish('I didn’t take my coat yesterday.', ME, 'take', 'my coat'),
  wish('I spent all my money last week.', ME, 'spend', 'all my money', true),
  wish('I didn’t write to Maya last summer.', ME, 'write', 'to Maya'),
  wish('I broke a window yesterday.', ME, 'break', 'that window', true),
  wish('I sold my bike last month.', ME, 'sell', 'my bike', true),
  wish('I didn’t buy a ticket on Monday.', ME, 'buy', 'a ticket'),
  wish('I went to bed very late last night.', ME, 'go', 'to bed so late', true),
];

/** Niveau 5 de la 4e notion : faits d’aujourd’hui et faits passés mêlés. */
const MIXED_NOW: readonly Wish[] = [
  wish('Right now, Emir can’t drive.', ['Emir', 'he'], 'can', 'drive'),
  wish('These days, Tom has to share his desk.', ['Tom', 'he'], 'have to', 'share his desk', true),
  wish('At the moment, Lisa doesn’t speak Italian.', ['Lisa', 'she'], 'speak', 'Italian'),
  wish('Maya lives far from her school now.', ['Maya', 'she'], 'live', 'far from her school', true),
  wish('Sam is very shy at the moment.', ['Sam', 'he'], 'be', 'so shy', true),
  wish('Nina doesn’t have a quiet room now.', ['Nina', 'she'], 'have', 'a quiet room'),
];
const MIXED_BEFORE: readonly Wish[] = [
  wish('Yesterday, Ana missed the bus.', ['Ana', 'she'], 'miss', 'the bus', true),
  wish('Last night, Leo didn’t charge his phone.', ['Leo', 'he'], 'charge', 'his phone'),
  wish('On Monday, Ben lost his wallet.', ['Ben', 'he'], 'lose', 'his wallet', true),
  wish('Last weekend, Kate didn’t see her friends.', ['Kate', 'she'], 'see', 'her friends'),
  wish('Yesterday, Max spent all his pocket money.', ['Max', 'he'], 'spend', 'all his pocket money', true),
  wish('During the trip last June, Zoe didn’t take photos.', ['Zoe', 'she'], 'take', 'photos'),
];

/** Sens d’une phrase : [phrase, bon sens, [faux sens, motif] × 2]. */
type Wrong = readonly [label: string, why: string];
type Meaning = readonly [line: string, right: string, first: Wrong, second: Wrong];
const told = (line: string, right: string, past: string, plan: string): Meaning => [
  line,
  right,
  [past, 'Après wish, le prétérit ne raconte pas le passé : il dit un souhait sur le présent.'],
  [plan, 'wish dit un souhait contraire à la réalité, pas un projet.'],
];
const NOW_MEANINGS: readonly Meaning[] = [
  told(
    'I wish I lived near the sea.',
    'J’aimerais habiter près de la mer.',
    'J’habitais près de la mer.',
    'Je vais habiter près de la mer.',
  ),
  told('I wish I had a bike.', 'J’aimerais avoir un vélo.', 'J’avais un vélo.', 'Je vais avoir un vélo.'),
  told('I wish I spoke Chinese.', 'J’aimerais parler chinois.', 'Je parlais chinois.', 'Je vais parler chinois.'),
  told('I wish I could fly.', 'J’aimerais pouvoir voler.', 'Je pouvais voler.', 'Je vais pouvoir voler.'),
  told('I wish I played the piano.', 'J’aimerais jouer du piano.', 'Je jouais du piano.', 'Je vais jouer du piano.'),
  told(
    'I wish I knew her name.',
    'J’aimerais connaître son nom.',
    'Je connaissais son nom.',
    'Je vais connaître son nom.',
  ),
  told(
    'I wish we had more holidays.',
    'J’aimerais que nous ayons plus de vacances.',
    'Nous avions plus de vacances.',
    'Nous allons avoir plus de vacances.',
  ),
];
const regretted = (line: string, right: string, done: string, plan: string): Meaning => [
  line,
  right,
  [done, 'wish + past perfect dit le contraire de ce qui s’est passé.'],
  [plan, 'Le past perfect parle du passé, pas de l’avenir.'],
];
const BEFORE_MEANINGS: readonly Meaning[] = [
  regretted(
    'I wish I had taken my umbrella.',
    'Je regrette de ne pas avoir pris mon parapluie.',
    'J’ai pris mon parapluie, et c’est tant mieux.',
    'J’aimerais prendre mon parapluie demain.',
  ),
  regretted(
    'I wish I had seen that film.',
    'Je regrette de ne pas avoir vu ce film.',
    'J’ai vu ce film, et c’est tant mieux.',
    'J’aimerais voir ce film demain.',
  ),
  regretted(
    'I wish I hadn’t said that.',
    'Je regrette d’avoir dit ça.',
    'Je n’ai pas dit ça, et c’est tant mieux.',
    'J’aimerais ne pas dire ça demain.',
  ),
  regretted(
    'I wish I had called Tom.',
    'Je regrette de ne pas avoir appelé Tom.',
    'J’ai appelé Tom, et c’est tant mieux.',
    'J’aimerais appeler Tom demain.',
  ),
  regretted(
    'I wish I hadn’t sold my guitar.',
    'Je regrette d’avoir vendu ma guitare.',
    'J’ai gardé ma guitare, et c’est tant mieux.',
    'J’aimerais ne pas vendre ma guitare demain.',
  ),
  regretted(
    'I wish I had learnt this lesson.',
    'Je regrette de ne pas avoir appris cette leçon.',
    'J’ai appris cette leçon, et c’est tant mieux.',
    'J’aimerais apprendre cette leçon demain.',
  ),
  regretted(
    'I wish I hadn’t eaten so much.',
    'Je regrette d’avoir tant mangé.',
    'J’ai peu mangé, et c’est tant mieux.',
    'J’aimerais ne pas tant manger demain.',
  ),
];

const WISH_RULE: Readonly<Record<Time, string>> = {
  now: 'Pour changer le présent, mets le **prétérit** après wish.',
  before: 'Pour regretter un fait passé, mets **had** + **participe passé** après wish.',
};
const WISH_HINT: Readonly<Record<Time, string>> = {
  now: 'Le souhait contredit la situation. Après wish, le verbe ne reste pas au présent.',
  before: 'Le fait est déjà fini. Quel temps de ta leçon sert à regretter un fait passé ?',
};

function wishMeaning(rng: Rng, time: Time): QuestionDraft {
  const [text, right, ...wrong] = rng.pick(time === 'now' ? NOW_MEANINGS : BEFORE_MEANINGS);
  return qcm(
    rng,
    `Choisis le sens de la phrase : « ${text} »`,
    right,
    wrong.map(([label, why]) => ({ label, why })),
    {
      hint: 'Regarde la forme du verbe après wish. La phrase dit-elle ce qui est vrai ?',
      steps: [
        'Lis le mot **wish** : la phrase ne décrit pas la réalité.',
        time === 'now'
          ? 'Regarde le verbe au prétérit : il parle de maintenant.'
          : 'Repère **had** + participe passé : la phrase parle d’avant.',
        `Choisis le sens : **${right}**`,
      ],
    },
  );
}

const WHY_REAL: Readonly<Record<Time, string>> = {
  now: 'Après wish, ne garde pas le présent : mets le prétérit.',
  before: 'have reste lié au présent : après wish, ce regret demande had.',
};
const WHY_MODAL: Readonly<Record<Time, string>> = {
  now: 'Ici, on attend le prétérit après wish : ni will ni would.',
  before: 'Ici, on attend had et le participe passé : ni will ni would.',
};
const WHY_TIME_NOW = 'had + participe passé regrette le passé ; la situation est ici présente.';
const WHY_TIME_BEFORE = 'Le prétérit seul vise le présent ; ce fait est déjà passé.';
const WHY_OPPOSITE = 'Ce souhait répète la situation : on veut le contraire.';
const WHY_PARTICIPLE = 'Après had, il faut le participe passé, la troisième forme.';

/** Niveau 2 : choisir la phrase parmi quatre. */
function wishPick(rng: Rng, time: Time): QuestionDraft {
  const w = rng.pick(time === 'now' ? NOW_PLAIN : BEFORE_PLAIN);
  const [f] = lookup(w.base);
  const say = (group: string) => wishSentence(w, group);
  const good = say(at(wishForms(time, w), 0));
  const opposite = say(at(wishForms(time, { ...w, neg: true }), 0));
  const wrong =
    time === 'now'
      ? [
          { label: say(f.base), why: WHY_REAL.now },
          { label: say(`will ${able(f.base)}`), why: WHY_MODAL.now },
          { label: opposite, why: WHY_OPPOSITE },
        ]
      : [
          { label: say(f.past), why: WHY_TIME_BEFORE },
          { label: say(`have ${f.participle}`), why: WHY_REAL.before },
          { label: opposite, why: WHY_OPPOSITE },
        ];
  return qcm(
    rng,
    `Choisis la phrase qui dit ton ${time === 'now' ? 'souhait' : 'regret'}. Fait : « ${w.fact} »`,
    good,
    wrong,
    {
      hint: WISH_HINT[time],
      steps: ['Lis le fait. Cherche ce qu’on voudrait à la place.', WISH_RULE[time], `Choisis : **${good}**`],
    },
  );
}

/** « can » ne suit ni will ni would : l’erreur plausible passe par « be able to ». */
const able = (base: string) => (base === 'can' ? 'be able to' : base);

function wishMistakes(time: Time, w: Wish): { text: string; why: string }[] {
  const [f, tail] = lookup(w.base);
  const e = (text: string, why: string) => ({ text, why });
  const present =
    w.base === 'be'
      ? third(w.who)
        ? 'is'
        : w.who === 'I'
          ? 'am'
          : 'are'
      : third(w.who) && w.base !== 'can'
        ? `${f.s}${tail}`
        : w.base;
  const opposite = e(at(wishForms(time, { ...w, neg: !w.neg }), 0), WHY_OPPOSITE);
  if (time === 'now') {
    const real =
      w.neg && w.base !== 'be' && w.base !== 'can' ? `${third(w.who) ? 'doesn’t' : 'don’t'} ${w.base}` : present;
    return [
      e(real, WHY_REAL.now),
      e(`${w.neg ? 'wouldn’t' : 'will'} ${able(w.base)}`, WHY_MODAL.now),
      ...(w.base === 'can' ? [] : [e(at(wishForms('before', w), 0), WHY_TIME_NOW)]),
      opposite,
    ];
  }
  const not = w.neg ? 'hadn’t' : 'had';
  return [
    e(at(wishForms('now', w), 0), WHY_TIME_BEFORE),
    e(`${w.neg ? 'haven’t' : 'have'} ${f.participle}`, WHY_REAL.before),
    e(`${w.neg ? 'wouldn’t' : 'would'} have ${f.participle}`, WHY_MODAL.before),
    ...(f.past === f.participle ? [] : [e(`${not} ${f.past}`, WHY_PARTICIPLE)]),
    e(`${not} ${w.base}`, WHY_PARTICIPLE),
    opposite,
  ];
}

const WISH_ASK: Readonly<Record<Time, string>> = {
  now: 'Écris le verbe au prétérit',
  before: 'Écris le verbe avec had et le participe passé',
};

const WISH_CHECK: Readonly<Record<Time, string>> = {
  now: 'Cherche le prétérit du verbe ; be devient were et can devient could.',
  before: 'Écris had, puis la troisième forme du verbe.',
};
const WISH_NEGATE: Readonly<Record<Time, string>> = {
  now: 'Pour dire non, écris didn’t, puis le verbe.',
  before: 'Pour dire non, écris hadn’t, puis la troisième forme du verbe.',
};

/** Niveaux 3 et 4 : écrire la forme. */
function wishWrite(rng: Rng, time: Time, list: readonly Wish[]): QuestionDraft {
  const w = rng.pick(list);
  const accepted = wishForms(time, w);
  const verbShown = w.neg ? `not ${w.base}` : w.base;
  return typed(
    `${WISH_ASK[time]} (verbe : ${verbShown}). Fait : « ${w.fact} » Phrase : « ${wishSentence(w, '…')} »`,
    accepted,
    wishMistakes(time, w),
    WISH_HINT[time],
    [
      'Lis le fait. Cherche ce qu’on voudrait à la place.',
      WISH_RULE[time],
      w.neg ? WISH_NEGATE[time] : WISH_CHECK[time],
      `Écris : **${at(accepted, 0)}**`,
    ],
  );
}

interface Entry extends Wish {
  readonly time: Time;
}
const timed = (time: Time, list: readonly Wish[]): Entry[] => list.map((w) => ({ ...w, time }));

function wishDocument(
  title: string,
  entries: readonly Entry[],
  prompt: string,
  hint: string,
  how: string,
): QuestionDraft {
  const answers = entries.map((w) => wishForms(w.time, w));
  const start = (w: Entry, i: number) => `${i + 1}. ${w.wisher} ${wishes(w.wisher)} ${w.who} `;
  const end = (w: Entry) => `${w.rest}.`;
  const blanks = entries.map((_, i) => blank(...at(answers, i)));
  const parts = [
    ...entries.map((w, i) => `${i === 0 ? '' : `${end(at(entries, i - 1))} `}${start(w, i)}`),
    end(at(entries, entries.length - 1)),
  ];
  return {
    prompt,
    figure: {
      kind: 'document',
      title,
      lines: entries.map((w) => `${w.fact} (verbe : ${w.base})`),
      credit: WRITTEN,
    },
    answer: { kind: 'cloze', parts, blanks },
    hint,
    steps: [
      'Lis chaque fait. Cherche ce que la personne voudrait à la place.',
      how,
      `Écris dans l’ordre : **${answers.map((a) => at(a, 0)).join(' ; ')}**`,
    ],
  };
}

const presentDocument = (rng: Rng) =>
  wishDocument(
    'Wishes from the school magazine',
    timed('now', some(rng, NOW_LINES, 4)),
    'Entraînement brevet. Chacun voudrait l’inverse de sa situation. Complète au prétérit, avec une négation si nécessaire.',
    'Regarde chaque fait. Le souhait doit-il affirmer ou nier ?',
    'Mets le **prétérit** après wish. Inverse chaque fait : oui devient non, non devient oui.',
  );

const mixedDocument = (rng: Rng) =>
  wishDocument(
    'Wishes and regrets',
    rng.shuffle([...timed('now', some(rng, MIXED_NOW, 2)), ...timed('before', some(rng, MIXED_BEFORE, 2))]),
    'Entraînement brevet. Chacun voudrait l’inverse des faits. Complète au prétérit ou au past perfect, négation comprise.',
    'Cherche pour chaque fait s’il dure encore ou s’il est terminé.',
    'Choisis le **prétérit** pour aujourd’hui, le **past perfect** pour un fait passé. Puis inverse chaque fait.',
  );

const wishPresent: Skill = {
  id: 'a3-wish-preterit',
  title: 'Souhait présent : I wish + prétérit',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      '**I wish** + **prétérit** dit ce que tu voudrais différent maintenant : I wish I knew his name.',
      'Après wish, can devient could, et **were** s’emploie même avec he : he wishes he were here.',
      'Avec he, she ou un prénom, écris wishes.',
    ],
    source: reference('le prétérit pour un souhait ou un regret', '« Wishes: wish and if only »'),
    sources: [PROG, 'bc-wish-if-only'],
  },
  sens: [
    sens(
      'usage',
      'Avec wish, tu peux dire ce que tu aimerais changer dans une situation d’aujourd’hui.',
      'bc-wish-if-only',
      'We can use wish/if only + a past form to talk about a present situation we would like to be different.',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return wishMeaning(rng, 'now');
    if (level === 2) return wishPick(rng, 'now');
    if (level === 3) return wishWrite(rng, 'now', NOW_PLAIN);
    if (level === 4) return wishWrite(rng, 'now', NOW_TRICKY);
    return presentDocument(rng);
  },
};

const wishPast: Skill = {
  id: 'a3-wish-past-perfect',
  title: 'Regret : I wish + past perfect',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      '**I wish** + **past perfect** exprime un **regret** sur un fait passé : I wish I had slept more.',
      'Forme-le avec had + **participe passé**, pour toutes les personnes.',
      'Pour regretter ce que tu as fait, emploie hadn’t : I wish I hadn’t shouted.',
    ],
    source: reference('le past perfect, pour le regret', '« Wishes: wish and if only », « Past perfect »'),
    sources: [PROG, 'bc-wish-if-only', 'bc-past-perfect', 'british-council-irregular-verbs'],
  },
  sens: [
    sens(
      'usage',
      'Avec I wish et had, tu peux dire ce que tu aimerais changer dans le passé.',
      'bc-wish-if-only',
      'We can use wish/if only + a past perfect form to talk about something we would like to change about the past.',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return wishMeaning(rng, 'before');
    if (level === 2) return wishPick(rng, 'before');
    if (level === 3) return wishWrite(rng, 'before', BEFORE_PLAIN);
    if (level === 4) return wishWrite(rng, 'before', BEFORE_TRICKY);
    return mixedDocument(rng);
  },
};

export const ENGLISH_HYPOTHESIS_3E_CHAPTER: Chapter = {
  id: 'a3-hypothese-regret',
  subject: 'anglais',
  grade: '3e',
  domain: 'langue',
  title: 'Hypothèse et regret',
  skills: [firstConditional, secondConditional, wishPresent, wishPast],
};
