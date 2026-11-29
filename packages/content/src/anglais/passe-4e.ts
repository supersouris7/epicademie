import type { Chapter, Level, QuestionDraft, Sens, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { at, de, shuffledOther, some } from './temps.ts';
import { WRITTEN, asked, askedTraps, dotted, dottedTraps, listed } from './outils-5e.ts';
import { cap, coin } from './futur.ts';
import { regularised } from './verbs.ts';
import {
  SINGLES,
  SUBJECTS,
  VERBS,
  blank,
  gap,
  solutions,
  story,
  negated,
  present,
  qcm,
  typed,
  verbOf,
  verbsIn,
  was,
  type Subject,
  type Verb,
} from './outils-4e.ts';

/**
 * Anglais 4e — « Raconter au passé » (lot an-4e-01, docs/adr/0034). Programme d’anglais du collège (arrêté du
 * 5 mai 2025) ; règles et formes : British Council (voir passe-4e-faits.ts) ; verbes irréguliers : verbs.ts.
 */
const PROGRAMME = 'Programme d’anglais du collège (arrêté du 5 mai 2025), classe de 4e';
const source = (detail: string, pages: string) => `${PROGRAMME} — ${detail}. Règles : British Council, ${pages}.`;
const PROG = 'anglais-college-2025';
const WHENS = ['yesterday', 'last week', 'last Saturday', 'two days ago', 'last summer'] as const;

// ——— 1. Prétérit simple ———
const WHY_NOT_PAST = 'Cette forme est au présent : le fait raconté est terminé.';
const WHY_ONGOING = 'am, is ou are puis -ing : l’action se passe maintenant.';
const WHY_IRREGULAR = 'Ce verbe est irrégulier : il ne prend pas -ed au prétérit.';
const WHY_PARTICIPLE = 'C’est le participe passé : il ne s’emploie pas seul pour raconter.';
const WHY_ING_ASKED = 'C’est le prétérit be + ing : la consigne demande le prétérit simple.';
const WHY_BASE = 'Après did ou didn’t, le verbe reste à la base verbale.';
const WHY_DID = 'Au prétérit simple, la négation et la question se construisent avec did.';

const formStep = (v: Verb) =>
  v.irregular
    ? `Retrouve le verbe irrégulier : ${v.base} devient ${v.past}.`
    : `Ajoute la terminaison -ed du passé : ${v.base} devient ${v.past}.`;
const NARRATE = 'Repère le moment indiqué. Le fait est terminé : prends le prétérit simple.';

function simpleSpot(rng: Rng): QuestionDraft {
  const s = rng.pick(SUBJECTS);
  const v = rng.pick(VERBS.filter((x) => x.base !== 'see'));
  const good = `${s.name} ${v.past} ${v.obj}.`;
  return qcm(
    rng,
    `Choisis la phrase au prétérit simple : ${s.name}, « ${v.fr} ».`,
    good,
    [
      { label: `${s.name} ${present(s, v)} ${v.obj}.`, why: WHY_NOT_PAST },
      { label: `${s.name} ${s.plural ? 'are' : 'is'} ${v.ing} ${v.obj}.`, why: WHY_ONGOING },
    ],
    {
      hint: 'Cherche un seul verbe, dans une forme qui raconte un fait terminé.',
      steps: [
        'Lis les trois verbes. Cherche celui qui raconte un fait terminé.',
        formStep(v),
        `Choisis la phrase : **${good}**`,
      ],
    },
  );
}

const IRREGULAR = VERBS.filter((v) => v.irregular);

function simpleChoose(rng: Rng): QuestionDraft {
  const s = rng.pick(SUBJECTS);
  const v = rng.pick(IRREGULAR);
  const when = cap(rng.pick(WHENS));
  const last = v.participle === v.past ? { label: v.ing, why: 'La forme en -ing ne s’emploie pas seule.' } : null;
  return qcm(
    rng,
    `Choisis la forme qui complète le récit : « ${when}, ${s.name} … ${v.obj}. »`,
    v.past,
    [
      { label: present(s, v), why: WHY_NOT_PAST },
      { label: regularised(v.base), why: WHY_IRREGULAR },
      last ?? { label: v.participle, why: WHY_PARTICIPLE },
    ],
    {
      hint: 'Le début de la phrase donne le moment. Ce verbe suit-il la règle habituelle ?',
      steps: [NARRATE, formStep(v), `Complète la phrase : **${when}, ${s.name} ${v.past} ${v.obj}.**`],
    },
  );
}

function simpleType(rng: Rng): QuestionDraft {
  const s = rng.pick(SUBJECTS);
  const v = rng.pick(VERBS);
  const when = cap(rng.pick(WHENS));
  return typed(
    `Écris le verbe « to ${v.base} » au prétérit simple : « ${when}, ${s.name} … ${v.obj}. »`,
    [v.past],
    [
      { text: v.base, why: WHY_NOT_PAST },
      { text: v.s, why: WHY_NOT_PAST },
      { text: regularised(v.base), why: WHY_IRREGULAR },
      { text: v.participle, why: WHY_PARTICIPLE },
      { text: `${was(s)} ${v.ing}`, why: WHY_ING_ASKED },
    ],
    'Demande-toi d’abord si ce verbe est régulier. La forme ne change pas selon la personne.',
    [NARRATE, formStep(v), `Écris la réponse : **${v.past}**`],
  );
}

/** Le sujet repris par son pronom est aussi une réponse juste. */
const subjectsOf = (s: Subject) => [s.name, s.pronoun];
/** Phrase niée ou question, avec le moment au début ou à la fin. */
const timed = (core: string, when: string) => [`${cap(core)} ${when}`, `${cap(when)}, ${core}`, `${cap(when)} ${core}`];

function simpleNegative(rng: Rng, s: Subject, v: Verb, when: string): QuestionDraft {
  const forms = subjectsOf(s).flatMap((n) =>
    negated('did', `${v.base} ${v.obj}`).flatMap((rest) => timed(`${n} ${rest}`, when)),
  );
  const wrong = (middle: string, why: string) => ({ text: `${s.name} ${middle} ${v.obj} ${when}`, why });
  const answer = `${s.name} didn’t ${v.base} ${v.obj} ${when}.`;
  return {
    prompt: `Mets à la forme négative : « ${s.name} ${v.past} ${v.obj} ${when}. »`,
    answer: { kind: 'text', accepted: dotted(forms) },
    traps: dottedTraps([
      wrong(`didn’t ${v.past}`, WHY_BASE),
      wrong(`did not ${v.past}`, WHY_BASE),
      wrong(`not ${v.past}`, WHY_DID),
      s.plural
        ? wrong(`don’t ${v.base}`, 'don’t est au présent : ici, le fait est passé.')
        : wrong(`doesn’t ${v.base}`, 'doesn’t est au présent : ici, le fait est passé.'),
    ]),
    hint: 'Ajoute le petit mot du passé à la forme négative. Que devient alors le verbe ?',
    steps: [
      'Place **didn’t** devant le verbe : le passé passe dans ce mot.',
      `Remets le verbe à la base verbale : ${v.base}.`,
      `Écris la phrase : **${answer}**`,
    ],
  };
}

function simpleQuestion(rng: Rng, s: Subject, v: Verb, when: string): QuestionDraft {
  const forms = subjectsOf(s).flatMap((n) => {
    const core = `${n} ${v.base} ${v.obj}`;
    return [`Did ${core} ${when}`, `${cap(when)}, did ${core}`, `${cap(when)} did ${core}`];
  });
  const wrong = (text: string, why: string) => ({ text: `${text} ${when}`, why });
  const answer = `Did ${s.name} ${v.base} ${v.obj} ${when}?`;
  return {
    prompt: `Transforme en question (réponse : oui ou non) : « ${s.name} ${v.past} ${v.obj} ${when}. »`,
    answer: { kind: 'text', accepted: asked(forms) },
    traps: askedTraps([
      wrong(`Did ${s.name} ${v.past} ${v.obj}`, WHY_BASE),
      wrong(`${cap(v.past)} ${s.name} ${v.obj}`, WHY_DID),
      wrong(`${s.name} ${v.past} ${v.obj}`, 'Dans la question, did se place devant le sujet.'),
    ]),
    hint: 'Commence par le petit mot du passé, puis le sujet. Surveille le verbe.',
    steps: [
      'Place **Did** devant le sujet : le passé passe dans ce mot.',
      `Garde le verbe à la base verbale : ${v.base}.`,
      `Écris la question : **${answer}**`,
    ],
  };
}

function simpleTransform(rng: Rng): QuestionDraft {
  const s = rng.pick(SUBJECTS);
  const v = rng.pick(VERBS.filter((x) => x.base !== 'see'));
  const when = rng.pick(WHENS);
  return coin(rng) ? simpleNegative(rng, s, v, when) : simpleQuestion(rng, s, v, when);
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday'] as const;

function simpleDocument(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const rows = some(rng, VERBS, 3);
  // Au moins une action faite et une action non faite.
  const done = rng.shuffle([true, false, coin(rng)]);
  const answers = rows.map((v, i) => (at(done, i) ? [v.past] : negated('did', v.base)));
  return {
    prompt: `Lis le carnet ${de(s.name)} (yes = fait, no = pas fait). Complète son récit au prétérit simple.`,
    figure: {
      kind: 'document',
      title: `${s.name}’s week in Ireland`,
      lines: rows.map((v, i) => `${at(DAYS, i)} — ${v.base} ${v.obj}: ${at(done, i) ? 'yes' : 'no'}`),
      credit: WRITTEN,
    },
    answer: {
      kind: 'cloze',
      parts: [
        `On Monday, ${s.name} `,
        ` ${at(rows, 0).obj}. On Tuesday, ${s.pronoun} `,
        ` ${at(rows, 1).obj}. On Wednesday, ${s.pronoun} `,
        ` ${at(rows, 2).obj}.`,
      ],
      blanks: answers.map((a) => blank(...a)),
    },
    hint: 'Pour chaque jour, regarde yes ou no. La forme négative a besoin de deux mots.',
    steps: [
      'Pour chaque « yes », mets le verbe au prétérit simple.',
      'Pour chaque « no », écris **didn’t** puis la base verbale.',
      `Retiens les réponses : **${answers.map((a) => at(a, 0)).join(' ; ')}**`,
    ],
  };
}

const sens = (type: Sens['type'], text: string, src: string, citation: string): Sens => ({
  type,
  text,
  source: src,
  citation,
});

const preteritSimple: Skill = {
  id: 'a4-preterit-simple',
  title: 'Le prétérit simple',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Le **prétérit simple** raconte un fait terminé : call → called, go → went (verbe **irrégulier**).',
      'Négation et question : **didn’t** ou **did**, puis la **base verbale**.',
    ],
    source: source('le prétérit simple', '« Past simple »'),
    sources: [PROG, 'bc-past-simple', 'bc-past-continuous-simple', 'british-council-irregular-verbs'],
  },
  sens: [
    sens(
      'usage',
      'En anglais, tu apprends à décrire des activités passées et des expériences personnelles.',
      PROG,
      'Il peut présenter ou décrire des aspects de son environnement quotidien tels que les gens, les lieux, des projets, des habitudes et occupations journalières, des activités passées et des expériences personnelles.',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return simpleSpot(rng);
    if (level === 2) return simpleChoose(rng);
    if (level === 3) return simpleType(rng);
    if (level === 4) return simpleTransform(rng);
    return simpleDocument(rng);
  },
};

// ——— 2. Prétérit be + ing ———
/** Verbes qui décrivent une activité en train de se faire. */
const ACTIVITIES = verbsIn('watch', 'play', 'climb', 'cook', 'paint', 'clean', 'write', 'take', 'eat', 'make', 'build');
const MOMENTS = [
  'At eight o’clock last night',
  'At noon yesterday',
  'At five o’clock yesterday',
  'At this time last Sunday',
] as const;
const WHY_AGREE = 'was avec une seule personne ; were avec plusieurs.';
const WHY_NO_ING = 'Après was ou were, le verbe prend la terminaison -ing.';
const WHY_PRESENT_ING = 'am, is, are parlent de maintenant : ici, le moment est passé.';
const WHY_NO_BE = 'Il manque was ou were devant la forme en -ing.';
const ING_RULE = 'Repère le moment passé. L’action était en train de se faire à ce moment.';
const otherWas = (s: Subject) => (s.plural ? 'was' : 'were');
const agreeStep = (s: Subject) => `Choisis la forme de be au passé : ${was(s)} avec ${s.name}.`;
/** Erreur d’orthographe de la forme en -ing (« writeing », « runing »). */
const badIng = (v: Verb) => `${v.base}ing`;

function ingSpot(rng: Rng): QuestionDraft {
  const s = rng.pick(SUBJECTS);
  const v = rng.pick(ACTIVITIES);
  const good = `${s.name} ${was(s)} ${v.ing} ${v.obj}.`;
  return qcm(
    rng,
    `Choisis la phrase au prétérit be + ing : ${s.name}, « ${v.fr} ».`,
    good,
    [
      { label: `${s.name} ${v.past} ${v.obj}.`, why: 'C’est le prétérit simple : un seul mot pour le verbe.' },
      { label: `${s.name} ${s.plural ? 'are' : 'is'} ${v.ing} ${v.obj}.`, why: WHY_PRESENT_ING },
    ],
    {
      hint: 'Cherche deux mots : un verbe « être » au passé, puis une action en cours.',
      steps: [
        'Cherche les deux morceaux : **be** au passé et la forme en -ing.',
        agreeStep(s),
        `Choisis la phrase : **${good}**`,
      ],
    },
  );
}

function ingChoose(rng: Rng): QuestionDraft {
  const s = rng.pick(SUBJECTS);
  const v = rng.pick(ACTIVITIES);
  const when = rng.pick(MOMENTS);
  const good = `${was(s)} ${v.ing}`;
  return qcm(
    rng,
    `Choisis ce qui complète au prétérit be + ing : « ${when}, ${s.name} … ${v.obj}. »`,
    good,
    [
      { label: `${otherWas(s)} ${v.ing}`, why: WHY_AGREE },
      { label: `${was(s)} ${v.base}`, why: WHY_NO_ING },
      { label: `${s.plural ? 'are' : 'is'} ${v.ing}`, why: WHY_PRESENT_ING },
    ],
    {
      hint: 'Vérifie trois choses : le temps, le nombre de personnes et la fin du verbe.',
      steps: [ING_RULE, agreeStep(s), `Complète avec : **${good}**`],
    },
  );
}

function ingType(rng: Rng): QuestionDraft {
  const s = rng.pick(SUBJECTS);
  const v = rng.pick(ACTIVITIES);
  const when = rng.pick(MOMENTS);
  const good = `${was(s)} ${v.ing}`;
  return typed(
    `Écris le verbe « to ${v.base} » au prétérit be + ing : « ${when}, ${s.name} … ${v.obj}. »`,
    [good],
    [
      { text: `${otherWas(s)} ${v.ing}`, why: WHY_AGREE },
      { text: v.ing, why: WHY_NO_BE },
      { text: `${was(s)} ${v.base}`, why: WHY_NO_ING },
      { text: `${was(s)} ${badIng(v)}`, why: 'Le e final du verbe tombe avant -ing : write devient writing.' },
      { text: `${s.plural ? 'are' : 'is'} ${v.ing}`, why: WHY_PRESENT_ING },
    ],
    'Il faut deux mots : le verbe « être » au passé, puis le verbe avec sa terminaison.',
    [
      ING_RULE,
      agreeStep(s),
      ...(v.base.endsWith('e') ? [`Retiens que le e final tombe avant -ing : ${v.base} devient ${v.ing}.`] : []),
      `Écris les deux mots : **${good}**`,
    ],
  );
}

function ingTransform(rng: Rng): QuestionDraft {
  const s = rng.pick(SUBJECTS);
  const v = rng.pick(ACTIVITIES);
  const said = `${s.name} ${was(s)} ${v.ing} ${v.obj}.`;
  const aux = was(s);
  if (coin(rng)) {
    const forms = subjectsOf(s).flatMap((n) => negated(aux, `${v.ing} ${v.obj}`).map((rest) => `${cap(n)} ${rest}`));
    const answer = `${s.name} ${aux}n’t ${v.ing} ${v.obj}.`;
    return {
      prompt: `Mets à la forme négative : « ${said} »`,
      answer: { kind: 'text', accepted: dotted(forms) },
      traps: dottedTraps([
        { text: `${s.name} didn’t ${v.ing} ${v.obj}`, why: 'Avec be + ing, la négation se place sur be, sans did.' },
        { text: `${s.name} ${aux}n’t ${v.base} ${v.obj}`, why: WHY_NO_ING },
        { text: `${s.name} ${otherWas(s)}n’t ${v.ing} ${v.obj}`, why: WHY_AGREE },
        { text: `${s.name} not ${aux} ${v.ing} ${v.obj}`, why: 'not se place après was ou were.' },
      ]),
      hint: 'Aucun auxiliaire à ajouter : un mot déjà présent porte la négation.',
      steps: [
        'Place la négation juste après **was** ou **were**.',
        `Garde la forme en -ing : ${v.ing}.`,
        `Écris la phrase : **${answer}**`,
      ],
    };
  }
  const forms = subjectsOf(s).map((n) => `${cap(aux)} ${n} ${v.ing} ${v.obj}`);
  const answer = `${cap(aux)} ${s.name} ${v.ing} ${v.obj}?`;
  return {
    prompt: `Transforme en question (réponse : oui ou non) : « ${said} »`,
    answer: { kind: 'text', accepted: asked(forms) },
    traps: askedTraps([
      { text: `Did ${s.name} ${v.ing} ${v.obj}`, why: 'Avec be + ing, be passe devant le sujet, sans did.' },
      { text: `${cap(otherWas(s))} ${s.name} ${v.ing} ${v.obj}`, why: WHY_AGREE },
      { text: `${cap(aux)} ${s.name} ${v.base} ${v.obj}`, why: WHY_NO_ING },
      { text: `${s.name} ${aux} ${v.ing} ${v.obj}`, why: 'Dans la question, was ou were passe devant le sujet.' },
    ]),
    hint: 'Aucun mot à ajouter : change seulement la place d’un mot.',
    steps: [
      'Place **was** ou **were** devant le sujet.',
      `Garde la forme en -ing : ${v.ing}.`,
      `Écris la question : **${answer}**`,
    ],
  };
}

function ingDocument(rng: Rng): QuestionDraft {
  const [first, second] = some(rng, SINGLES, 2) as [Subject, Subject];
  const [a, b, c] = some(rng, ACTIVITIES, 3) as [Verb, Verb, Verb];
  const [time, heures] = rng.pick([
    ['four', 'quatre'],
    ['five', 'cinq'],
    ['six', 'six'],
  ] as const);
  const rows = rng.shuffle([
    { who: first.name, line: `${first.name}: ${a.base} ${a.obj}`, obj: a.obj, accepted: [`was ${a.ing}`] },
    { who: 'The twins', line: `The twins: ${b.base} ${b.obj}`, obj: b.obj, accepted: [`were ${b.ing}`] },
    { who: second.name, line: `${second.name}: NOT ${c.base} ${c.obj}`, obj: c.obj, accepted: negated('was', c.ing) },
  ]);
  return {
    prompt: `Lis les notes prises à ${heures} heures (NOT = ne faisait pas), puis raconte au prétérit be + ing.`,
    figure: {
      kind: 'document',
      title: `Youth club, ${time} o’clock`,
      lines: rows.map((r) => r.line),
      credit: WRITTEN,
    },
    answer: {
      kind: 'cloze',
      parts: [
        // Après la virgule, « the twins » prend une minuscule ; les prénoms ne changent pas.
        `At ${time} o’clock, ${at(rows, 0).who.replace('The ', 'the ')} `,
        ` ${at(rows, 0).obj}. ${at(rows, 1).who} `,
        ` ${at(rows, 1).obj}. ${at(rows, 2).who} `,
        ` ${at(rows, 2).obj}.`,
      ],
      blanks: rows.map((r) => blank(...r.accepted)),
    },
    hint: 'Compte les personnes de chaque ligne. Cherche aussi la ligne avec NOT.',
    steps: [
      'Choisis **was** pour une personne, **were** pour les deux jumeaux.',
      'Ajoute -ing au verbe de chaque ligne ; un e final tombe.',
      'Pour la ligne avec NOT, place la négation après was.',
      `Retiens les réponses : **${rows.map((r) => at(r.accepted, 0)).join(' ; ')}**`,
    ],
  };
}

const preteritIng: Skill = {
  id: 'a4-preterit-be-ing',
  title: 'Le prétérit be + ing',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Le **prétérit be + ing** montre une **action en cours** à un moment du passé.',
      'Forme : **was** ou **were**, puis le verbe en -ing, comme I was reading.',
    ],
    source: source('le prétérit en be + -ing', '« Past continuous », « Past continuous and past simple »'),
    sources: [PROG, 'bc-past-continuous', 'bc-past-continuous-simple'],
  },
  sens: [
    sens(
      'usage',
      'Au début d’une histoire, on emploie très souvent ce temps.',
      'bc-past-continuous',
      'This use of the past continuous is very common at the beginning of a story:',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return ingSpot(rng);
    if (level === 2) return ingChoose(rng);
    if (level === 3) return ingType(rng);
    if (level === 4) return ingTransform(rng);
    return ingDocument(rng);
  },
};

// ——— 3. Choisir entre les deux ———
interface Scene {
  readonly verb: Verb;
  /** À l’imparfait, après le prénom. */
  readonly fr: string;
}
const scene = (base: string, fr: string): Scene => ({ verb: verbOf(base), fr });
const SCENES: readonly Scene[] = [
  scene('watch', 'regardait le match'),
  scene('play', 'jouait au hockey'),
  scene('cook', 'préparait le dîner'),
  scene('paint', 'peignait une affiche'),
  scene('clean', 'nettoyait la cuisine'),
  scene('write', 'écrivait une carte postale'),
  scene('make', 'fabriquait une maquette'),
  scene('build', 'construisait un robot'),
  scene('eat', 'mangeait un sandwich'),
];
/** Évènement soudain : sujet, formes et sens français. */
interface Event {
  readonly who: string;
  readonly base: string;
  readonly past: string;
  readonly ing: string;
  readonly tail: string;
  readonly fr: string;
}
const event = (who: string, forms: readonly [string, string, string], tail: string, fr: string): Event => ({
  who,
  base: forms[0],
  past: forms[1],
  ing: forms[2],
  tail,
  fr,
});
const REGULAR_EVENTS: readonly Event[] = [
  event('a friend', ['arrive', 'arrived', 'arriving'], '', 'un ami est arrivé'),
  event('the dog', ['bark', 'barked', 'barking'], '', 'le chien a aboyé'),
  event('the alarm', ['start', 'started', 'starting'], '', 'l’alarme s’est déclenchée'),
  event('the music', ['stop', 'stopped', 'stopping'], '', 'la musique s’est arrêtée'),
];
const irregularEvent = (who: string, base: 'go' | 'come' | 'leave', ing: string, tail: string, fr: string): Event => {
  const past = { go: 'went', come: 'came', leave: 'left' }[base];
  return event(who, [base, past, ing], tail, fr);
};
const IRREGULAR_EVENTS: readonly Event[] = [
  irregularEvent('the lights', 'go', 'going', ' out', 'la lumière s’est éteinte'),
  irregularEvent('the teacher', 'come', 'coming', ' in', 'le professeur est entré'),
  irregularEvent('the bus', 'leave', 'leaving', '', 'le bus est parti'),
];
const eventWas = (e: Event) => (e.who === 'the lights' ? 'were' : 'was');
const CHOOSE_RULE = 'Cherche l’action longue : elle prend **be + ing**, car elle était déjà commencée.';
const SHORT_RULE = 'Cherche le fait soudain : il prend le **prétérit simple**.';
const WHY_SWAP = 'Les temps sont inversés : l’action longue prend be + ing, le fait soudain le prétérit simple.';
const WHY_BOTH_SIMPLE = 'Deux prétérits simples ne montrent pas que la première action était déjà en cours.';
const WHY_BOTH_ING = 'Le fait soudain interrompt l’action : il se met au prétérit simple.';

const sceneFr = (s: Subject, c: Scene, e: Event) => `${s.name} ${c.fr} quand ${e.fr}.`;

function chooseSpot(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const c = rng.pick(SCENES);
  const e = rng.pick([...REGULAR_EVENTS, ...IRREGULAR_EVENTS]);
  const line = `${s.name} was ${c.verb.ing} ${c.verb.obj} when ${e.who} ${e.past}${e.tail}.`;
  const good = `« ${s.name} was ${c.verb.ing} ${c.verb.obj} »`;
  return qcm(
    rng,
    `Choisis l’action qui était déjà en cours : « ${line} »`,
    good,
    [
      { label: `« ${e.who} ${e.past}${e.tail} »`, why: 'Ce verbe est au prétérit simple : c’est le fait soudain.' },
      {
        label: 'Les deux ont commencé au même instant.',
        why: 'Les deux temps sont différents : une action était déjà commencée.',
      },
    ],
    {
      hint: 'Regarde la forme des deux verbes. Lequel montre une action qui dure ?',
      steps: [
        'Repère les deux verbes de la phrase.',
        'Cherche celui formé avec **was** et -ing : cette action avait déjà commencé.',
        `Choisis : **${good}**`,
      ],
    },
  );
}

function chooseQcm(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const c = rng.pick(SCENES);
  const e = rng.pick([...REGULAR_EVENTS, ...IRREGULAR_EVENTS]);
  const say = (long: string, short: string) => `${s.name} ${long} ${c.verb.obj} when ${e.who} ${short}${e.tail}.`;
  const good = say(`was ${c.verb.ing}`, e.past);
  return qcm(
    rng,
    `Choisis la phrase anglaise qui veut dire : « ${sceneFr(s, c, e)} »`,
    good,
    [
      { label: say(c.verb.past, `${eventWas(e)} ${e.ing}`), why: WHY_SWAP },
      { label: say(c.verb.past, e.past), why: WHY_BOTH_SIMPLE },
      { label: say(`was ${c.verb.ing}`, `${eventWas(e)} ${e.ing}`), why: WHY_BOTH_ING },
    ],
    {
      hint: 'En français, une action dure et l’autre survient. Donne un temps à chacune.',
      steps: [CHOOSE_RULE, SHORT_RULE, `Choisis : **${good}**`],
    },
  );
}

const twoBlanks = (long: string, short: string, steps: readonly string[]) => [
  ...steps,
  `Écris les réponses : **${long} ; ${short}**`,
];

function chooseGaps(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const c = rng.pick(SCENES);
  const e = rng.pick(REGULAR_EVENTS);
  const long = `was ${c.verb.ing}`;
  return {
    prompt: `Complète avec « to ${c.verb.base} » puis « to ${e.base} » : « ${sceneFr(s, c, e)} »`,
    answer: {
      kind: 'cloze',
      parts: [`${s.name} `, ` ${c.verb.obj} when ${e.who} `, `${e.tail}.`],
      blanks: [blank(long), blank(e.past)],
    },
    hint: 'Le premier trou demande deux mots, le second un seul.',
    steps: twoBlanks(long, e.past, [CHOOSE_RULE, SHORT_RULE]),
  };
}

function chooseWhile(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const c = rng.pick(SCENES);
  const e = rng.pick(IRREGULAR_EVENTS);
  const long = `was ${c.verb.ing}`;
  const first = coin(rng);
  const parts = first
    ? [`While ${s.name} `, ` (${c.verb.base}) ${c.verb.obj}, ${e.who} `, ` (${e.base})${e.tail}.`]
    : [`${cap(e.who)} `, ` (${e.base})${e.tail} while ${s.name} `, ` (${c.verb.base}) ${c.verb.obj}.`];
  const values = first ? [long, e.past] : [e.past, long];
  return {
    prompt: `Complète la phrase qui commence par « ${at(parts, 0).trim()} » : l’action « to ${c.verb.base} » durait, le fait « to ${e.base} » l’a interrompue.`,
    answer: { kind: 'cloze', parts, blanks: values.map((v) => blank(v)) },
    hint: 'Le mot « while » annonce l’action qui durait. Attention aux verbes irréguliers.',
    steps: twoBlanks(long, e.past, ['Repère l’action placée après **while** : mets-la en **be + ing**.', SHORT_RULE]),
  };
}

const THEN: readonly { readonly base: string; readonly past: string; readonly tail: string; readonly fr: string }[] = [
  { base: 'take', past: 'took', tail: 'a photo', fr: 'a pris une photo' },
  { base: 'go', past: 'went', tail: 'home', fr: 'a pris le chemin de la maison' },
  { base: 'call', past: 'called', tail: 'a friend', fr: 'a appelé un ami' },
  { base: 'shout', past: 'shouted', tail: '« Look! »', fr: 'a crié « Regardez ! »' },
  { base: 'run', past: 'ran', tail: 'outside', fr: 'a couru dehors' },
];

function chooseStory(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const c = rng.pick(SCENES);
  const e = rng.pick([...REGULAR_EVENTS, ...IRREGULAR_EVENTS]);
  const then = rng.pick(THEN);
  const long = `was ${c.verb.ing}`;
  return {
    prompt: `Lis le plan de l’histoire ${de(s.name)}, puis raconte-la en anglais. Choisis le bon temps pour chaque verbe.`,
    figure: {
      kind: 'document',
      title: 'Story plan',
      lines: [`Décor : ${s.name} ${c.fr}.`, `Soudain : ${e.fr}.`, `Ensuite : ${s.name} ${then.fr}.`],
      credit: WRITTEN,
    },
    answer: {
      kind: 'cloze',
      parts: [
        `${s.name} `,
        ` (${c.verb.base}) ${c.verb.obj} when ${e.who} `,
        ` (${e.base})${e.tail}. Then ${s.pronoun} `,
        ` (${then.base}) ${then.tail}.`,
      ],
      blanks: [blank(long), blank(e.past), blank(then.past)],
    },
    hint: 'Le décor dure. Les deux autres faits se suivent et sont courts.',
    steps: [
      'Mets le décor en **be + ing** : il avait déjà commencé.',
      'Mets le fait soudain et la suite au **prétérit simple**.',
      `Retiens les réponses : **${long} ; ${e.past} ; ${then.past}**`,
    ],
  };
}

const chooseTense: Skill = {
  id: 'a4-choisir-passe',
  title: 'Prétérit simple ou be + ing',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Action longue déjà commencée : **prétérit be + ing** ; fait soudain : **prétérit simple**.',
      'Exemple : I was reading when the bell rang.',
    ],
    source: source(
      'choisir entre le prétérit simple et le prétérit en be + -ing',
      '« Past continuous and past simple »',
    ),
    sources: [PROG, 'bc-past-continuous-simple', 'bc-past-continuous', 'british-council-irregular-verbs'],
  },
  sens: [
    sens(
      'usage',
      'Avec ces deux temps, tu racontes qu’une action en interrompt une autre.',
      'bc-past-continuous-simple',
      'We often use these tenses to show an action interrupting another action.',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return chooseSpot(rng);
    if (level === 2) return chooseQcm(rng);
    if (level === 3) return chooseGaps(rng);
    if (level === 4) return chooseWhile(rng);
    return chooseStory(rng);
  },
};

// ——— 4. Marqueurs : ago, when, while ———
interface Span {
  readonly en: string;
  readonly digits: string;
  readonly fr: string;
}
const span = (en: string, digits: string, fr: string): Span => ({ en, digits, fr });
const SPANS: readonly Span[] = [
  span('two days', '2 days', 'deux jours'),
  span('three weeks', '3 weeks', 'trois semaines'),
  span('five months', '5 months', 'cinq mois'),
  span('ten years', '10 years', 'dix ans'),
  span('four hours', '4 hours', 'quatre heures'),
  span('six days', '6 days', 'six jours'),
  span('a week', 'one week', 'une semaine'),
  span('an hour', 'one hour', 'une heure'),
];
const WHY_ORDER = 'ago se place après la durée, jamais avant.';
const WHY_SINCE = 'since indique un point de départ : il ne veut pas dire « il y a ».';
const WHY_FOR = 'for dit combien de temps dure une action : il ne veut pas dire « il y a ».';
const AGO_RULE = 'Écris d’abord la durée, puis place **ago** juste après.';

function agoSpot(rng: Rng): QuestionDraft {
  const d = rng.pick(SPANS);
  const good = `${d.en} ago`;
  return qcm(
    rng,
    `Choisis comment dire « il y a ${d.fr} ».`,
    good,
    [
      { label: `ago ${d.en}`, why: WHY_ORDER },
      { label: `since ${d.en}`, why: WHY_SINCE },
    ],
    {
      hint: 'Repère le petit mot du « il y a » et sa place par rapport à la durée.',
      steps: ['Cherche le mot anglais qui compte en arrière : **ago**.', AGO_RULE, `Choisis : **${good}**`],
    },
  );
}

const EVENT_PHRASES: readonly (readonly [string, string])[] = [
  ['the bus left', 'le bus est parti'],
  ['a friend arrived', 'un ami est arrivé'],
  ['the dog barked', 'le chien a aboyé'],
  ['the teacher came in', 'le professeur est entré'],
];
const ACTION_PHRASES: readonly (readonly [string, string])[] = [
  ['I was reading', 'je lisais'],
  ['Tom was cooking', 'Tom cuisinait'],
  ['we were playing', 'nous jouions'],
  ['Lisa was painting', 'Lisa peignait'],
];

function markerMatch(rng: Rng): QuestionDraft {
  const d = rng.pick(SPANS);
  const [e, a] = [rng.pick(EVENT_PHRASES), rng.pick(ACTION_PHRASES)];
  const rows: (readonly [string, string])[] = [
    [`${d.en} ago`, `il y a ${d.fr}`],
    [`when ${e[0]}`, `quand ${e[1]}`],
    [`while ${a[0]}`, `pendant que ${a[1]}`],
  ];
  const left = rows.map((r) => r[0]);
  const right = shuffledOther(
    rng,
    rows.map((r) => r[1]),
  );
  return {
    prompt: `Associe chaque groupe anglais à son sens : ${listed(left)}.`,
    answer: { kind: 'match', left, right, pairs: rows.map((r) => right.indexOf(r[1])) },
    hint: 'Commence par le groupe qui contient une durée. Puis compare les deux autres débuts.',
    steps: [
      'Repère **ago** après une durée : il veut dire « il y a ».',
      'Sépare **when** (quand) et **while** (pendant que).',
      `Retiens les paires : **${rows.map((r) => `${r[0]} = ${r[1]}`).join(' ; ')}**`,
    ],
  };
}

interface Linked {
  readonly word: 'when' | 'while' | 'ago';
  readonly fr: string;
  readonly en: string;
  readonly accepted: readonly string[];
}

function linked(rng: Rng): Linked {
  const word = rng.pick(['ago', 'when', 'while'] as const);
  if (word === 'ago') {
    const d = rng.pick(SPANS);
    const who = rng.pick(SINGLES);
    return {
      word,
      fr: `J’ai vu ${who.name} il y a ${d.fr}.`,
      en: `I saw ${who.name} ${d.en} … .`,
      accepted: ['ago'],
    };
  }
  const [a, e] = [rng.pick(ACTION_PHRASES), rng.pick(EVENT_PHRASES)];
  if (word === 'when')
    return {
      word,
      fr: `${cap(a[1])} quand ${e[1]}.`,
      en: `${cap(a[0])} … ${e[0]}.`,
      accepted: ['when', 'as'],
    };
  return {
    word,
    fr: `${cap(e[1])} pendant que ${a[1]}.`,
    en: `${cap(e[0])} … ${a[0]}.`,
    accepted: ['while', 'whilst', 'as'],
  };
}

const LINK_RULES: Record<Linked['word'], string> = {
  ago: 'Place après la durée le mot qui veut dire « il y a » : **ago**.',
  when: 'Traduis « quand », devant un fait soudain, par **when**.',
  while: 'Traduis « pendant que », devant une action en cours, par **while**.',
};
const LINK_TRAPS: Record<Linked['word'], readonly (readonly [string, string])[]> = {
  ago: [
    ['since', WHY_SINCE],
    ['for', WHY_FOR],
    ['before', 'before veut dire « avant » ou « auparavant », pas « il y a ».'],
  ],
  when: [
    ['while', 'while veut dire « pendant que » : ici, le sens est « quand ».'],
    ['ago', 'ago suit une durée : il ne relie pas deux faits.'],
  ],
  while: [
    ['during', 'during se place devant un nom, pas devant un sujet suivi d’un verbe.'],
    ['when', 'when veut dire « quand ». Pour « pendant que », il existe un mot plus précis.'],
    ['ago', 'ago suit une durée : il ne relie pas deux faits.'],
  ],
};

function markerWord(rng: Rng): QuestionDraft {
  const q = linked(rng);
  return typed(
    `Écris le mot anglais qui manque pour dire « ${q.fr} » : « ${q.en} »`,
    q.accepted,
    LINK_TRAPS[q.word].map(([text, why]) => ({ text, why })),
    'Compare la phrase française et la phrase anglaise : quel petit mot n’est pas encore traduit ?',
    [
      'Lis la phrase française et repère le mot qui parle du temps.',
      LINK_RULES[q.word],
      `Écris le mot : **${at(q.accepted, 0)}**`,
    ],
  );
}

function agoType(rng: Rng): QuestionDraft {
  const d = rng.pick(SPANS);
  const verb = rng.pick(['visited Dublin', 'met the coach', 'bought this map', 'saw that film', 'climbed this hill']);
  const good = `${d.en} ago`;
  return typed(
    `Écris en anglais la fin de la phrase : « I ${verb} … » (il y a ${d.fr}).`,
    // « a week », « an hour » : en chiffre aussi (« 1 week ago »).
    [good, `${d.digits} ago`, `${d.digits.replace('one ', '1 ')} ago`],
    [
      { text: `ago ${d.en}`, why: WHY_ORDER },
      { text: `since ${d.en}`, why: WHY_SINCE },
      { text: `for ${d.en}`, why: WHY_FOR },
      { text: `${d.en} before`, why: 'before veut dire « auparavant » : pour « il y a », il faut un autre mot.' },
      { text: `there is ${d.en}`, why: '« il y a » devant une durée passée ne se traduit pas par there is.' },
    ],
    'La durée vient d’abord. Le mot qui compte en arrière se place ensuite.',
    ['Traduis la durée en anglais.', AGO_RULE, `Écris la réponse : **${good}**`],
  );
}

const NUMBERS = ['', '', 'two', 'three', 'four'] as const;
const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;

function markerDiary(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const n = rng.int(2, 4);
  const today = rng.int(n, WEEK.length - 1);
  const day = at(WEEK, today - n);
  const v = rng.pick(['visited the castle', 'saw the lake', 'climbed the tower', 'met the guide']);
  const [e, a] = [rng.pick(EVENT_PHRASES), rng.pick(ACTION_PHRASES.filter((x) => x[0] !== 'we were playing'))];
  const ago = `${at(NUMBERS, n)} days ago`;
  const rows = rng.shuffle([
    { sense: 'il y a', gap: gap(`${s.name} ${v} `, ' (il y a … jours).', ago, `${n} days ago`) },
    { sense: 'quand', gap: gap(`${cap(a[0])} `, ` (quand) ${e[0]}.`, 'when', 'as') },
    {
      sense: 'pendant que',
      gap: gap('I took a photo ', ' (pendant que) the others were talking.', 'while', 'whilst', 'as'),
    },
  ]);
  const gaps = rows.map((r) => r.gap);
  return {
    prompt: `Lis le carnet, puis complète les phrases. Sens attendus, dans l’ordre : ${rows.map((r) => r.sense).join(', ')}.`,
    figure: {
      kind: 'document',
      title: 'Travel diary',
      lines: [`Today is ${at(WEEK, today)}.`, `${day}: ${s.name} ${v}.`],
      credit: WRITTEN,
    },
    answer: story(gaps),
    hint: 'Compte les jours entre la date du carnet et aujourd’hui. Écris la durée avant le mot du passé.',
    steps: [
      `Compte les jours de ${day} à ${at(WEEK, today)} : il y en a ${n}.`,
      'Place **ago** après la durée. Choisis le mot qui traduit chaque parenthèse.',
      `Retiens les réponses : **${solutions(gaps)}**`,
    ],
  };
}

const markers: Skill = {
  id: 'a4-marqueurs-passe',
  title: 'Les marqueurs ago, when, while',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      '**Ago** suit une durée et veut dire « il y a » : twenty years ago.',
      '**When** veut dire « quand » ; **while** veut dire « pendant que » et annonce une action en cours.',
    ],
    source: source(
      'situer dans le temps avec ago, when et while',
      '« Past simple », « Past continuous and past simple »',
    ),
    sources: [PROG, 'bc-past-simple', 'bc-past-continuous-simple'],
  },
  sens: [
    sens(
      'usage',
      'Ces petits mots t’aident à situer avec précision un fait dans le temps.',
      PROG,
      'Situer avec précision dans le temps, en mobilisant une gamme variée de marqueurs temporels',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return agoSpot(rng);
    if (level === 2) return markerMatch(rng);
    if (level === 3) return markerWord(rng);
    if (level === 4) return agoType(rng);
    return markerDiary(rng);
  },
};

export const ENGLISH_PAST_4E_CHAPTER: Chapter = {
  id: 'a4-passe',
  subject: 'anglais',
  grade: '4e',
  domain: 'langue',
  title: 'Raconter au passé',
  skills: [preteritSimple, preteritIng, chooseTense, markers],
};
