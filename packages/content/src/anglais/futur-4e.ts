import type { Chapter, Level, QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { at, some } from './temps.ts';
import { WRITTEN, asked, askedTraps, dotted, dottedTraps, listed } from './outils-5e.ts';
import { cap, coin, pairs } from './futur.ts';
import {
  SINGLES,
  SUBJECTS,
  VERBS,
  blank,
  qcm,
  reference4e,
  sens,
  typed,
  verbsIn,
  type Subject,
  type Verb,
} from './outils-4e.ts';

/**
 * Anglais 4e — « Futur et conditionnel » (lot an-4e-03, docs/adr/0034). Programme d’anglais du collège (arrêté du
 * 5 mai 2025) ; règles et formes : British Council (voir futur-4e-faits.ts).
 */
const PROG = 'anglais-college-2025';

// ——— 1. will, be going to, be + ing ———
type Way = 'will' | 'plan' | 'sign' | 'date';
const FORM_NAMES = { will: 'will', going: 'be going to', ing: 'be + ing' } as const;
type Form = keyof typeof FORM_NAMES;
const FORMS: readonly Form[] = ['will', 'going', 'ing'];

/** Une situation en français, et la phrase à construire : sujet, verbe, suite. */
interface Scene {
  readonly way: Way;
  readonly fr: string;
  readonly who: 'I' | 'It' | 'He' | 'She' | 'They';
  readonly base: string;
  readonly ing: string;
  /** Complément (avec son espace initiale), vide si aucun. */
  readonly rest: string;
}
type Forms = readonly [base: string, ing: string];
const scene = (way: Way, fr: string, who: Scene['who'], [base, ing]: Forms, rest = ''): Scene => ({
  way,
  fr,
  who,
  base,
  ing,
  rest: rest ? ` ${rest}` : '',
});

const SCENES: Readonly<Record<Way, readonly Scene[]>> = {
  will: [
    scene('will', 'Le téléphone sonne. Tu décides à l’instant de répondre.', 'I', ['answer', 'answering'], 'the phone'),
    scene('will', 'On frappe. Tu décides à l’instant d’ouvrir la porte.', 'I', ['open', 'opening'], 'the door'),
    scene('will', 'Un ami porte un gros carton. Tu proposes aussitôt ton aide.', 'I', ['help', 'helping'], 'you'),
    scene(
      'will',
      'Un courant d’air arrive. Tu décides à l’instant de fermer.',
      'I',
      ['close', 'closing'],
      'the window',
    ),
    scene('will', 'Le tableau est sale. Tu proposes aussitôt de l’effacer.', 'I', ['clean', 'cleaning'], 'the board'),
    scene('will', 'Ta sœur cherche son sac. Tu proposes aussitôt de chercher.', 'I', ['look', 'looking'], 'for it'),
  ],
  plan: [
    scene('plan', 'Il y a un mois, tu as décidé d’apprendre la guitare.', 'I', ['learn', 'learning'], 'the guitar'),
    scene('plan', 'Hier, tu as décidé de ranger ta chambre ce soir.', 'I', ['tidy', 'tidying'], 'my room'),
    scene('plan', 'Tu as déjà décidé d’entrer au club de théâtre.', 'I', ['join', 'joining'], 'the drama club'),
    scene('plan', 'Tu as décidé depuis longtemps d’économiser pour un vélo.', 'I', ['save', 'saving'], 'for a bike'),
    scene('plan', 'Tu as déjà choisi de lire ce roman cet été.', 'I', ['read', 'reading'], 'this novel'),
    scene('plan', 'La semaine dernière, tu as décidé de repeindre ta chambre.', 'I', ['paint', 'painting'], 'my room'),
  ],
  // Rien n’a encore commencé : « be + ing » (action en cours) serait faux dans ces situations.
  sign: [
    scene('sign', 'Le ciel est tout noir, mais il ne pleut pas encore.', 'It', ['rain', 'raining']),
    scene('sign', 'Ce verre est posé tout au bord de la table. Il ne bouge pas encore.', 'It', ['fall', 'falling']),
    scene('sign', 'Tom gonfle trop son ballon. Le ballon n’a pas encore éclaté.', 'It', ['burst', 'bursting']),
    scene('sign', 'Le nez de Lisa la chatouille, mais elle n’a pas encore éternué.', 'She', ['sneeze', 'sneezing']),
    scene(
      'sign',
      'Le bus part dans une minute et Emir est encore chez lui, très loin de l’arrêt.',
      'He',
      ['miss', 'missing'],
      'the bus',
    ),
  ],
  date: [
    scene('date', 'Maya a confirmé : vous vous voyez samedi à 10 h au musée.', 'I', ['meet', 'meeting'], 'Maya at ten'),
    scene(
      'date',
      'Rendez-vous pris : le dentiste t’attend lundi à 9 h.',
      'I',
      ['see', 'seeing'],
      'the dentist at nine',
    ),
    scene(
      'date',
      'Tout est noté avec Tom : tennis au club vendredi à 16 h.',
      'I',
      ['play', 'playing'],
      'tennis with Tom',
    ),
    scene(
      'date',
      'Ta grand-mère a confirmé le repas chez elle, dimanche à midi.',
      'I',
      ['visit', 'visiting'],
      'my grandma',
    ),
    scene(
      'date',
      'Billets achetés avec ton père : train de 8 h demain.',
      'I',
      ['take', 'taking'],
      'the eight o’clock train',
    ),
    scene('date', 'Le coach a confirmé : réunion avec toi mardi à 17 h.', 'I', ['see', 'seeing'], 'the coach at five'),
  ],
};
const WAYS: readonly Way[] = ['will', 'plan', 'sign', 'date'];
const FORM_OF: Readonly<Record<Way, Form>> = { will: 'will', plan: 'going', sign: 'going', date: 'ing' };
const BE: Readonly<Record<Scene['who'], 'am' | 'is' | 'are'>> = { I: 'am', It: 'is', He: 'is', She: 'is', They: 'are' };
const SHORT = { am: '’m', is: '’s', are: '’re' } as const;

const WHY_DECIDED_NOW = 'Cette décision est prise à l’instant : le cours attend will.';
const WHY_PLANNED = 'Ce projet est décidé avant de parler : le cours attend be going to.';
const WHY_SIGN = 'On voit un signe de ce qui arrive : le cours attend be going to.';
const WHY_DATE = 'Le rendez-vous est organisé : le cours attend be + ing.';
const WHY_WILL_TO = 'Après will, le verbe reste à la base verbale, sans to.';
const WHY_NO_BE = 'Il manque am, is ou are devant la suite du verbe.';
const WHY_ING_BASE = 'Après am, is ou are, cette forme demande -ing.';
const WHY_BY_WAY: Readonly<Record<Way, string>> = {
  will: WHY_DECIDED_NOW,
  plan: WHY_PLANNED,
  sign: WHY_SIGN,
  date: WHY_DATE,
};
const CLUE: Readonly<Record<Way, string>> = {
  will: 'La décision naît au moment où l’on parle : prends **will**.',
  plan: 'La décision est déjà prise avant de parler : prends **be going to**.',
  sign: 'Un signe visible annonce la suite : prends **be going to**.',
  date: 'Une autre personne a confirmé le moment : prends **be + ing**.',
};
const WHEN_HINT = 'Demande-toi quand la décision est née. Cherche aussi un signe visible ou un rendez-vous.';

/** Groupe verbal d’une scène avec la forme donnée ; la première écriture est la forme longue. */
function groups(s: Pick<Scene, 'who' | 'base' | 'ing'>, form: Form): string[] {
  if (form === 'will') return [`will ${s.base}`, `’ll ${s.base}`];
  const be = BE[s.who];
  const tail = form === 'going' ? `going to ${s.base}` : s.ing;
  return [`${be} ${tail}`, `${SHORT[be]} ${tail}`];
}
const sentence = (s: Scene, form: Form) => {
  const group = at(groups(s, form), 1);
  return `${s.who}${group} ${s.rest.trim()}`.trim() + '.';
};

const PLAIN_VERBS = verbsIn('visit', 'watch', 'play', 'climb', 'cook', 'paint', 'clean', 'write', 'take', 'buy', 'see');
const WHY_OTHER_FORM = 'Cette phrase emploie une autre des trois formes du futur.';

function futureSpot(rng: Rng): QuestionDraft {
  const s = rng.pick(SUBJECTS);
  const v = rng.pick(PLAIN_VERBS);
  const form = rng.pick(FORMS);
  const be = s.plural ? 'are' : 'is';
  const say: Readonly<Record<Form, string>> = {
    will: `${s.name} will ${v.base} ${v.obj} on Friday.`,
    going: `${s.name} ${be} going to ${v.base} ${v.obj} on Friday.`,
    ing: `${s.name} ${be} ${v.ing} ${v.obj} on Friday.`,
  };
  const marks: Readonly<Record<Form, string>> = {
    will: 'Cherche le mot will devant la base verbale.',
    going: 'Cherche be, puis going to, puis la base verbale.',
    ing: 'Cherche be puis un verbe en -ing, sans going to.',
  };
  return qcm(
    rng,
    `Choisis la phrase au futur avec ${FORM_NAMES[form]} (« ${v.fr} »).`,
    say[form],
    FORMS.filter((f) => f !== form).map((f) => ({ label: say[f], why: WHY_OTHER_FORM })),
    {
      hint: 'Repère le ou les petits mots placés entre la personne et l’action.',
      steps: [
        'Lis les trois phrases. Regarde les mots placés après le sujet.',
        marks[form],
        `Choisis la phrase : **${say[form]}**`,
      ],
    },
  );
}

function wrongsFor(s: Scene): { label: string; why: string }[] {
  const be = BE[s.who];
  const w = (group: string, why: string) => ({ label: `${s.who}${group}${s.rest}.`, why });
  const toWill = w(` will to ${s.base}`, WHY_WILL_TO);
  switch (s.way) {
    case 'will':
      return [
        w(`${SHORT[be]} going to ${s.base}`, WHY_DECIDED_NOW),
        w(`${SHORT[be]} ${s.ing}`, WHY_DECIDED_NOW),
        toWill,
      ];
    case 'plan':
      return [w(`’ll ${s.base}`, WHY_PLANNED), w(` going to ${s.base}`, WHY_NO_BE), toWill];
    case 'sign':
      return [
        w(`${SHORT[be]} going to ${s.ing}`, 'Après going to, le verbe reste à la base verbale.'),
        w(` going to ${s.base}`, WHY_NO_BE),
        toWill,
      ];
    case 'date':
      return [w(`’ll ${s.base}`, WHY_DATE), w(` ${s.ing}`, WHY_NO_BE), w(`${SHORT[be]} ${s.base}`, WHY_ING_BASE)];
  }
}

function futureChoose(rng: Rng): QuestionDraft {
  const s = rng.pick(SCENES[rng.pick(WAYS)]);
  const good = sentence(s, FORM_OF[s.way]);
  return qcm(rng, `Choisis la phrase qui convient. ${s.fr}`, good, wrongsFor(s), {
    hint: WHEN_HINT,
    steps: [
      'Lis la situation. Cherche quand la décision est née, ou le signe visible.',
      CLUE[s.way],
      `Choisis la phrase : **${good}**`,
    ],
  });
}

const FUTURE_WHEN = ['tomorrow', 'next week', 'next Saturday', 'this evening'] as const;

function futureType(rng: Rng): QuestionDraft {
  const s = rng.pick(SUBJECTS);
  const v = rng.pick(PLAIN_VERBS);
  const form = rng.pick(FORMS);
  const when = rng.pick(FUTURE_WHEN);
  const person = { who: s.plural ? ('They' as const) : ('He' as const), base: v.base, ing: v.ing };
  const accepted = groups(person, form);
  const be = s.plural ? 'are' : 'is';
  return typed(
    `Écris le verbe « to ${v.base} » avec ${FORM_NAMES[form]} : « ${s.name} … ${v.obj} ${when}. »`,
    accepted,
    [
      { text: `will to ${v.base}`, why: WHY_WILL_TO },
      { text: `wills ${v.base}`, why: 'will ne prend jamais de -s.' },
      { text: `going to ${v.base}`, why: WHY_NO_BE },
      { text: v.ing, why: WHY_NO_BE },
      { text: `${be} going to ${v.ing}`, why: 'Après going to, le verbe reste à la base verbale.' },
      ...FORMS.filter((f) => f !== form).map((f) => ({ text: at(groups(person, f), 0), why: WHY_OTHER_FORM })),
    ],
    'Rappelle-toi les mots de la forme demandée. Vérifie ensuite la fin du verbe.',
    [
      `Repère la forme demandée : **${FORM_NAMES[form]}**.`,
      form === 'will'
        ? 'Place will devant la base verbale, sans rien lui ajouter.'
        : `Accorde be avec le sujet : ${be}. Ajoute la suite de la forme.`,
      `Écris la réponse : **${at(accepted, 0)}**`,
    ],
  );
}

function futureDecide(rng: Rng): QuestionDraft {
  const s = rng.pick(SCENES[rng.pick(WAYS)]);
  const main = groups(s, FORM_OF[s.way]);
  // Écrire be + ing pour un projet décidé, ou be going to pour un rendez-vous, reste correct.
  const also = s.way === 'plan' ? groups(s, 'ing') : s.way === 'date' ? groups(s, 'going') : [];
  const accepted = [...main, ...also];
  const wrong = FORMS.map((f) => ({ text: at(groups(s, f), 0), why: WHY_BY_WAY[s.way] }));
  return typed(
    `Lis la situation. ${s.fr} Complète avec will, be going to ou be + ing (to ${s.base}) : « ${s.who} …${s.rest}${s.rest ? '.' : ''} »`,
    accepted,
    [...wrong, { text: `will to ${s.base}`, why: WHY_WILL_TO }, { text: s.ing, why: WHY_NO_BE }],
    WHEN_HINT,
    [
      'Lis la situation. Cherche quand la décision est née, ou le signe visible.',
      CLUE[s.way],
      `Écris la réponse : **${at(main, 0)}**`,
    ],
  );
}

/** Notes en anglais du niveau 5 : indice, début et fin de la phrase à compléter. */
interface Note {
  readonly way: Way;
  readonly line: string;
  readonly before: string;
  readonly after: string;
  readonly base: string;
  readonly ing: string;
}
const note = (way: Way, line: string, [before, after]: readonly [string, string], [base, ing]: Forms): Note => ({
  way,
  line,
  before,
  after,
  base,
  ing,
});
const NOTES: Readonly<Record<Way, readonly Note[]>> = {
  will: [
    note('will', 'The phone is ringing now. Maya decides at once.', ['Wait, I', ' it!'], ['answer', 'answering']),
    note('will', 'Tom drops his books. Maya offers help at once.', ['Oh! I', ' you.'], ['help', 'helping']),
    note('will', 'Someone knocks. Maya decides at once.', ['Sit down, I', ' the door.'], ['open', 'opening']),
  ],
  plan: [
    note('plan', 'Last month, Maya decided to learn Irish.', ['She', ' Irish.'], ['learn', 'learning']),
    note('plan', 'Yesterday, Maya decided to paint her desk.', ['She', ' her desk.'], ['paint', 'painting']),
    note('plan', 'Two weeks ago, Maya decided to join the club.', ['She', ' the club.'], ['join', 'joining']),
  ],
  sign: [
    note('sign', 'It is still dry, but look at those black clouds!', ['It', '.'], ['rain', 'raining']),
    note('sign', 'The pile of boxes is still standing, but it is leaning a lot.', ['It', '.'], ['fall', 'falling']),
    note('sign', 'Look! Kate’s nose is itching, but she hasn’t sneezed yet.', ['She', '.'], ['sneeze', 'sneezing']),
  ],
  date: [
    note('date', 'Confirmed with Sam: museum, Saturday, 10 a.m.', ['She', ' Sam on Saturday.'], ['meet', 'meeting']),
    note('date', 'Booked with the dentist: Monday, 9 a.m.', ['She', ' the dentist on Monday.'], ['see', 'seeing']),
    note(
      'date',
      'Agreed with Leo: tennis, Friday, 4 p.m., sports hall.',
      ['She', ' tennis with Leo.'],
      ['play', 'playing'],
    ),
  ],
};

function futureDocument(rng: Rng): QuestionDraft {
  const notes = rng.shuffle(WAYS).map((w) => rng.pick(NOTES[w]));
  const answers = notes.map((n) => {
    const who = n.before.endsWith('I') ? 'I' : n.before.endsWith('It') ? 'It' : 'She';
    const person = { who, base: n.base, ing: n.ing } as const;
    const main = groups(person, FORM_OF[n.way]);
    const also = n.way === 'plan' ? groups(person, 'ing') : n.way === 'date' ? groups(person, 'going') : [];
    return [...main, ...also];
  });
  const parts = [
    ...notes.map((n, i) => `${i === 0 ? '' : `${at(notes, i - 1).after} `}${i + 1}. ${n.before} `),
    at(notes, notes.length - 1).after,
  ];
  return {
    prompt: `Lis les quatre notes. Complète chaque phrase avec will, be going to ou be + ing. Verbes, dans l’ordre : ${listed(notes.map((n) => n.base))}.`,
    figure: {
      kind: 'document',
      title: 'Maya’s day',
      lines: notes.map((n, i) => `${i + 1}. ${n.line}`),
      credit: WRITTEN,
    },
    answer: { kind: 'cloze', parts, blanks: answers.map((a) => blank(...a)) },
    hint: 'Pour chaque note, cherche une décision soudaine, ancienne, un signe ou un rendez-vous.',
    steps: [
      'Repère la décision prise à l’instant : elle prend **will**.',
      'Mets **be going to** pour une décision ancienne ou un signe visible. Garde **be + ing** pour le rendez-vous.',
      `Retiens les réponses : **${answers.map((a) => at(a, 0)).join(' ; ')}**`,
    ],
  };
}

const future: Skill = {
  id: 'a4-futur-trois-formes',
  title: 'Will, be going to ou be + ing',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      '**Will** sert pour une décision prise à l’instant : I’ll carry it.',
      '**Be going to** sert pour un projet déjà décidé ou un signe visible : It’s going to snow.',
      '**Be + ing** sert pour un rendez-vous organisé : I’m seeing Sam at two.',
    ],
    source: reference4e('les trois formes du futur', '« Future forms », « Talking about the future »'),
    sources: [PROG, 'bc-future-forms', 'bc-talking-future'],
  },
  sens: [
    sens(
      'usage',
      'En anglais, tu apprends à exprimer un projet et ce qu’il faut pour le réussir.',
      PROG,
      'Exprimer une volonté, une intention, exprimer de manière simple un projet et les conditions de sa réussite.',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return futureSpot(rng);
    if (level === 2) return futureChoose(rng);
    if (level === 3) return futureType(rng);
    if (level === 4) return futureDecide(rng);
    return futureDocument(rng);
  },
};

// ——— 2. would + base verbale ———
const DREAMS = [
  'In a perfect world',
  'In my dream town',
  'With more free time',
  'With a magic ticket',
  'In an ideal week',
] as const;
/** « Casser une chaise » n’a rien d’une situation que l’on souhaite imaginer. */
const WISHES = VERBS.filter((v) => v.base !== 'break');
const WHY_NOT_PAST = 'Cette forme raconte le passé : ici, on imagine.';
const WHY_NOT_WILL = 'will annonce l’avenir : pour imaginer, le cours attend would.';
const WHY_BASE = 'Après would, le verbe reste à la base verbale, sans to, -s ni -ed.';
const WHY_NO_WOULD = 'Il manque would : sans lui, on n’imagine pas.';
const WOULD_RULE = 'Pour imaginer, place **would** devant la base verbale.';

function wouldSpot(rng: Rng): QuestionDraft {
  const s = rng.pick(SUBJECTS);
  const v = rng.pick(WISHES.filter((x) => x.base !== 'see'));
  const good = `${s.name} would ${v.base} ${v.obj}.`;
  return qcm(
    rng,
    `Choisis la phrase qui imagine une situation : ${s.name}, « ${v.fr} ».`,
    good,
    [
      { label: `${s.name} ${v.past} ${v.obj}.`, why: WHY_NOT_PAST },
      { label: `${s.name} will ${v.base} ${v.obj}.`, why: WHY_NOT_WILL },
    ],
    {
      hint: 'Cherche le petit mot qui correspond à « -rait » en français.',
      steps: ['Lis les trois phrases. Cherche celle qui imagine.', WOULD_RULE, `Choisis la phrase : **${good}**`],
    },
  );
}

function wouldChoose(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const v = rng.pick(WISHES);
  const dream = rng.pick(DREAMS);
  const good = `would ${v.base}`;
  return qcm(
    rng,
    `Choisis ce qui complète au conditionnel : « ${dream}, ${s.name} … ${v.obj}. »`,
    good,
    [
      { label: `would to ${v.base}`, why: WHY_BASE },
      { label: `woulds ${v.base}`, why: 'would ne prend jamais de -s.' },
      { label: `would ${v.s}`, why: WHY_BASE },
    ],
    {
      hint: 'Vérifie la fin du premier mot, puis la forme du verbe.',
      steps: [WOULD_RULE, 'Garde les deux mots sans -s et sans to.', `Complète avec : **${good}**`],
    },
  );
}

function wouldType(rng: Rng): QuestionDraft {
  const s = rng.pick(SUBJECTS);
  const v = rng.pick(WISHES);
  const dream = rng.pick(DREAMS);
  const good = `would ${v.base}`;
  return typed(
    `Écris le verbe « to ${v.base} » avec would : « ${dream}, ${s.name} … ${v.obj}. »`,
    [good, `’d ${v.base}`],
    [
      { text: `would to ${v.base}`, why: WHY_BASE },
      { text: `would ${v.s}`, why: WHY_BASE },
      { text: `would ${v.past}`, why: WHY_BASE },
      { text: `will ${v.base}`, why: WHY_NOT_WILL },
      { text: v.base, why: WHY_NO_WOULD },
      { text: v.past, why: WHY_NOT_PAST },
    ],
    'Il faut deux mots : celui qui imagine, puis le verbe sans rien ajouter.',
    [WOULD_RULE, `Garde la base verbale : ${v.base}.`, `Écris la réponse : **${good}**`],
  );
}

const subjectsOf = (s: Subject) => [s.name, s.pronoun];

function wouldNegative(s: Subject, v: Verb): QuestionDraft {
  const rest = `${v.base} ${v.obj}`;
  const forms = subjectsOf(s).flatMap((n) => [
    ...['wouldn’t', 'would not'].map((m) => `${n} ${m} ${rest}`),
    `${n}’d not ${rest}`,
  ]);
  const answer = `${s.name} wouldn’t ${rest}.`;
  const wrong = (middle: string, why: string) => ({ text: `${s.name} ${middle} ${v.obj}`, why });
  return {
    prompt: `Mets à la forme négative : « ${s.name} would ${rest}. »`,
    answer: { kind: 'text', accepted: dotted(forms.map(cap)) },
    traps: dottedTraps([
      wrong(`doesn’t would ${v.base}`, 'would porte lui-même la négation : ni do ni does.'),
      wrong(`not would ${v.base}`, 'not se place après would.'),
      wrong(`wouldn’t to ${v.base}`, WHY_BASE),
      wrong(`won’t ${v.base}`, WHY_NOT_WILL),
    ]),
    hint: 'Aucun auxiliaire à ajouter. Où se place le mot qui dit non ?',
    steps: [
      'Place la négation juste après would : **would not** ou **wouldn’t**.',
      `Garde le verbe à la base verbale : ${v.base}.`,
      `Écris la phrase : **${answer}**`,
    ],
  };
}

function wouldQuestion(s: Subject, v: Verb): QuestionDraft {
  const forms = subjectsOf(s).map((n) => `Would ${n} ${v.base} ${v.obj}`);
  const wrong = (text: string, why: string) => ({ text, why });
  const answer = `Would ${s.name} ${v.base} ${v.obj}?`;
  return {
    prompt: `Transforme en question (réponse : oui ou non) : « ${s.name} would ${v.base} ${v.obj}. »`,
    answer: { kind: 'text', accepted: asked(forms) },
    traps: askedTraps([
      wrong(`Does ${s.name} would ${v.base} ${v.obj}`, 'would pose la question lui-même : ni do ni does.'),
      wrong(`Would ${s.name} to ${v.base} ${v.obj}`, WHY_BASE),
      wrong(`${s.name} would ${v.base} ${v.obj}`, 'Dans la question, would passe devant le sujet.'),
      wrong(`Will ${s.name} ${v.base} ${v.obj}`, WHY_NOT_WILL),
    ]),
    hint: 'Aucun mot à ajouter : change seulement l’ordre de deux éléments.',
    steps: [
      'Place **Would** devant le sujet.',
      `Garde le verbe à la base verbale : ${v.base}.`,
      `Écris la question : **${answer}**`,
    ],
  };
}

function wouldTransform(rng: Rng): QuestionDraft {
  const s = rng.pick(SUBJECTS);
  const v = rng.pick(WISHES);
  return coin(rng) ? wouldNegative(s, v) : wouldQuestion(s, v);
}

function wouldDocument(rng: Rng): QuestionDraft {
  const s = rng.pick(SINGLES);
  const rows = some(rng, WISHES, 4);
  const done = [...rng.shuffle([true, false, coin(rng)]), coin(rng)];
  const word = (yes: boolean) => (yes ? 'yes' : 'no');
  const group = (i: number) =>
    at(done, i) ? [`would ${at(rows, i).base}`, `’d ${at(rows, i).base}`] : wouldNot(at(rows, i).base);
  const last = at(done, 3);
  const answers = [group(0), group(1), group(2), ['Would'], [last ? 'Yes' : 'No'], last ? ['would'] : wouldNot('')];
  const q = at(rows, 3);
  return {
    prompt: `Lis le sondage (yes = oui, no = non). Complète avec would ou wouldn’t, puis la question et sa réponse courte. Verbes des trois premières phrases : ${listed(rows.slice(0, 3).map((v) => v.base))}.`,
    figure: {
      kind: 'document',
      title: `${s.name}’s perfect week`,
      lines: rows.map((v) => `${v.base} ${v.obj}: ${word(at(done, rows.indexOf(v)))}`),
      credit: WRITTEN,
    },
    answer: {
      kind: 'cloze',
      parts: [
        `In a perfect week, ${s.name} `,
        ` ${at(rows, 0).obj}. ${cap(s.pronoun)} `,
        ` ${at(rows, 1).obj}. ${cap(s.pronoun)} `,
        ` ${at(rows, 2).obj}. « `,
        ` ${s.pronoun} ${q.base} ${q.obj}? » « `,
        `, ${s.pronoun} `,
        `. »`,
      ],
      blanks: answers.map((a) => blank(...a)),
    },
    hint: 'Retrouve chaque verbe sur sa ligne. La question commence par le mot qui imagine.',
    steps: [
      'Écris would et le verbe pour « yes ». Écris wouldn’t et le verbe pour « no ».',
      'Commence la question par **Would**. Reprends Yes ou No, puis would ou wouldn’t.',
      `Retiens les réponses : **${answers.map((a) => at(a, 0)).join(' ; ')}**`,
    ],
  };
}
/** Formes négatives de would, suivies du verbe s’il y en a un. */
function wouldNot(base: string): string[] {
  const rest = base ? ` ${base}` : '';
  return [`wouldn’t${rest}`, `would not${rest}`, ...(base ? [`’d not${rest}`] : [])];
}

const would: Skill = {
  id: 'a4-would',
  title: 'Would : imaginer',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      '**Would** sert à imaginer : I would live by the sea. Il se contracte en ’d.',
      'Après would vient la **base verbale** ; la négation est **wouldn’t**.',
    ],
    source: reference4e('l’expression du conditionnel avec would', '« will and would »'),
    sources: [PROG, 'bc-will-would'],
  },
  sens: [
    sens(
      'savais-tu',
      'En anglais, would sert aussi à parler d’une situation que l’on imagine.',
      'bc-will-would',
      'We use would to make hypotheses: when we imagine a situation:',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return wouldSpot(rng);
    if (level === 2) return wouldChoose(rng);
    if (level === 3) return wouldType(rng);
    if (level === 4) return wouldTransform(rng);
    return wouldDocument(rng);
  },
};

// ——— 3. offres et demandes polies ———
/** Une demande : action en anglais et en français. */
interface Ask {
  readonly base: string;
  readonly rest: string;
  readonly fr: string;
}
const ask = (base: string, rest: string, fr: string): Ask => ({ base, rest, fr });
const ASKS: readonly Ask[] = [
  ask('open', 'the window', 'ouvrir la fenêtre'),
  ask('close', 'the door', 'fermer la porte'),
  ask('repeat', 'the question', 'répéter la question'),
  ask('help', 'me', 'm’aider'),
  ask('pass', 'the salt', 'passer le sel'),
  ask('wait', 'a minute', 'attendre une minute'),
  ask('show', 'me the map', 'me montrer la carte'),
  ask('spell', 'your name', 'épeler ton nom'),
];
const full = (a: Ask) => `${a.base} ${a.rest}`;
const WHY_ORDER = 'C’est un ordre : une demande polie pose une question.';
const WHY_STATEMENT = 'Cette phrase affirme : elle ne demande rien.';
const POLITE_RULE = 'Pour demander poliment, commence par **Could you** ou **Would you**.';

function politeSpot(rng: Rng): QuestionDraft {
  const a = rng.pick(ASKS);
  const good = `Could you ${full(a)}, please?`;
  return qcm(
    rng,
    `Choisis la demande polie pour obtenir ceci : « ${a.fr} ».`,
    good,
    [
      { label: `${cap(full(a))}!`, why: WHY_ORDER },
      { label: `You ${full(a)}.`, why: WHY_STATEMENT },
    ],
    {
      hint: 'Cherche une question qui laisse le choix à la personne.',
      steps: [
        'Lis les trois phrases. Élimine l’ordre et la simple affirmation.',
        POLITE_RULE,
        `Choisis la demande : **${good}**`,
      ],
    },
  );
}

type Kind = 'offer' | 'help' | 'request' | 'invite' | 'want' | 'doit';
const ACTS: Readonly<Record<Kind, readonly (readonly [string, string])[]>> = {
  offer: [
    ['Offrir un sandwich', 'Would you like a sandwich?'],
    ['Offrir de l’eau', 'Would you like some water?'],
    ['Offrir un thé', 'Would you like a cup of tea?'],
  ],
  help: [
    ['Proposer ton aide', 'Can I help you?'],
    ['Proposer de prendre un manteau', 'Can I take your coat?'],
    ['Proposer de porter une valise', 'Can I carry your suitcase?'],
  ],
  request: [
    ['Demander de répéter', 'Could you repeat, please?'],
    ['Demander d’ouvrir la porte', 'Could you open the door, please?'],
    ['Demander de parler plus fort', 'Could you speak up, please?'],
  ],
  invite: [
    ['Inviter à ta fête', 'Would you like to come to my party?'],
    ['Inviter au cinéma', 'Would you like to go to the cinema?'],
    ['Inviter à jouer avec vous', 'Would you like to play with us?'],
  ],
  want: [
    ['Commander un billet', 'I’d like a ticket, please.'],
    ['Dire que tu voudrais un jus', 'I’d like a juice, please.'],
    ['Dire que tu voudrais une carte', 'I’d like a map, please.'],
  ],
  doit: [
    ['Promettre ton aide pour le sac', 'I’ll carry your bag.'],
    ['Annoncer que tu fais la vaisselle', 'I’ll do the dishes for you.'],
    ['Annoncer que tu prépares le thé', 'I’ll make the tea for you.'],
  ],
};
const KINDS: readonly Kind[] = ['offer', 'help', 'request', 'invite', 'want', 'doit'];

function politeMatch(rng: Rng): QuestionDraft {
  const rows = some(rng, KINDS, 3).map((k) => rng.pick(ACTS[k]));
  return {
    prompt: `Associe chaque intention à la phrase polie : ${listed(rows.map((r) => r[0]))}.`,
    answer: pairs(rng, rows),
    traps: [],
    hint: 'Regarde le début de chaque phrase, puis le verbe ou la chose nommée.',
    steps: [
      'Lis les intentions. Cherche qui agira : toi ou l’autre.',
      'Repère Would you like pour offrir ou inviter. Repère Could you pour demander.',
      `Associe dans l’ordre : **${rows.map((r) => r[1].replace(/[.?]$/, '')).join(' ; ')}**`,
    ],
  };
}

/** Formules à retrouver au début d’une phrase polie. */
const REQUEST_STARTS = ['Could you', 'Would you'];
const HELP_STARTS = ['Can I', 'May I', 'Shall I', 'Could I', 'Should I'];
const WHY_LESS_POLITE = 'Cette question est moins polie : le cours attend could ou would.';
const WHY_WHO_ACTS = 'Cette formule demande à l’autre d’agir : ici, c’est toi qui proposes.';
const WHY_I_ACT = 'Cette formule parle de ton action : ici, l’autre doit agir.';
const WHY_TASTE = 'Do you like demande les goûts : ce n’est ni une offre ni une invitation.';

function politeType(rng: Rng): QuestionDraft {
  const kind = rng.int(0, 2);
  if (kind === 0) {
    const what = rng.pick([
      'a sandwich',
      'some water',
      'a cup of tea',
      'to join us',
      'to see my photos',
      'to come to my party',
    ]);
    return typed(
      `Écris les deux mots qui manquent pour proposer ou inviter poliment : « … like ${what}? »`,
      ['Would you'],
      [
        { text: 'Do you', why: WHY_TASTE },
        { text: 'You would', why: 'Dans la question, would passe devant you.' },
        { text: 'Would I', why: 'Ici, tu t’adresses à l’autre : la question demande you.' },
      ],
      'Pense à la formule qui propose avec douceur. La personne vient en deuxième.',
      [
        'Repère le mot like : la question propose ou invite.',
        'Commence par **would**, puis la personne à qui tu parles.',
        'Écris la réponse : **Would you**',
      ],
    );
  }
  if (kind === 1) {
    const a = rng.pick(ASKS);
    return typed(
      `Écris les deux mots d’une demande très polie : « … ${full(a)}, please? »`,
      REQUEST_STARTS,
      [
        { text: 'Can you', why: WHY_LESS_POLITE },
        { text: 'Will you', why: WHY_LESS_POLITE },
        { text: 'Can I', why: WHY_I_ACT },
        { text: 'You could', why: 'Dans la question, could passe devant you.' },
      ],
      'L’autre doit agir. Choisis un modal poli, puis la personne.',
      [
        'Repère qui doit agir : la personne à qui tu parles.',
        'Place **could** ou **would** devant **you**.',
        'Écris la réponse : **Could you**',
      ],
    );
  }
  const help = rng.pick(['carry your bag', 'take your coat', 'help you', 'open the door for you', 'hold your books']);
  return typed(
    `Écris les deux mots pour proposer ton aide : « … ${help}? »`,
    HELP_STARTS,
    [
      { text: 'Can you', why: WHY_WHO_ACTS },
      { text: 'Could you', why: WHY_WHO_ACTS },
      { text: 'Would you', why: WHY_WHO_ACTS },
      { text: 'I can', why: 'Dans la question, le modal passe devant I.' },
    ],
    'C’est toi qui agis. Le modal vient avant la personne.',
    ['Repère qui va agir : toi.', 'Place **can** devant **I** pour proposer.', 'Écris la réponse : **Can I**'],
  );
}

/** « …, please? » : virgule, ordre et point d’interrogation tolérés. */
const polite = (starts: readonly string[], core: string) =>
  starts.flatMap((s) => [
    `${s} ${core}, please`,
    `${s} ${core} please`,
    `${s} please ${core}`,
    `${s}, please, ${core}`,
    `Please ${s} ${core}`,
    `Please, ${s} ${core}`,
  ]);

const DRINKS: readonly string[] = ['a cup of tea', 'some water'];

function politeRewrite(rng: Rng): QuestionDraft {
  const kind = rng.int(0, 2);
  if (kind === 0) {
    const a = rng.pick(ASKS.filter((x) => x.base !== 'spell'));
    const core = full(a);
    const answer = `Could you ${core}, please?`;
    return {
      prompt: `Transforme cet ordre en demande polie, avec could ou would et please : « ${cap(core)}. »`,
      answer: { kind: 'text', accepted: asked(polite(['Could you', 'Would you'], core)) },
      traps: askedTraps([
        { text: `Could you to ${core}, please`, why: 'Après could ou would, le verbe reste sans to.' },
        { text: `You could ${core}, please`, why: 'Dans la question, could passe devant you.' },
        { text: `${cap(core)}, please`, why: 'please ne suffit pas : la consigne demande could ou would.' },
      ]),
      hint: 'Commence par le modal, puis la personne. Place le mot de politesse.',
      steps: [POLITE_RULE, 'Garde le verbe à la base verbale. Ajoute please.', `Écris la demande : **${answer}**`],
    };
  }
  if (kind === 1) {
    const thing = rng.pick(['a sandwich', 'a cup of tea', 'some water', 'an apple', 'some cake', 'a biscuit']);
    const answer = `Would you like ${thing}?`;
    return {
      prompt: `Écris la question complète avec would pour offrir poliment « ${thing} » à ton invité.`,
      answer: {
        kind: 'text',
        accepted: asked(
          ['', ' to have', DRINKS.includes(thing) ? ' to drink' : ' to eat'].map((m) => `Would you like${m} ${thing}`),
        ),
      },
      traps: askedTraps([
        { text: `Do you want ${thing}`, why: 'Question directe : la consigne demande would.' },
        { text: `Would you ${thing}`, why: 'Il manque le verbe like après would you.' },
        { text: `Do you like ${thing}`, why: 'Do you like demande les goûts : ce n’est pas une offre.' },
        { text: `Would you like to ${thing}`, why: 'to se place devant un verbe, pas devant une chose.' },
      ]),
      hint: 'Pense à la question qui propose une chose. Trois mots viennent avant elle.',
      steps: [
        'Commence par **Would you like**.',
        'Ajoute ensuite la chose proposée.',
        `Écris la question : **${answer}**`,
      ],
    };
  }
  const act = rng.pick([
    'come with us',
    'join our team',
    'play with us',
    'visit my town',
    'watch the match',
    'meet my friends',
  ]);
  const answer = `Would you like to ${act}?`;
  return {
    prompt: `Écris la question complète avec would pour inviter poliment un camarade : « ${cap(act)}. »`,
    answer: { kind: 'text', accepted: asked([`Would you like to ${act}`]) },
    traps: askedTraps([
      { text: `Would you like ${act}`, why: 'Il manque to devant le verbe.' },
      { text: `Do you like to ${act}`, why: 'Do you like demande les goûts : ce n’est pas une invitation.' },
      { text: `You would like to ${act}`, why: 'Dans la question, would passe devant you.' },
    ]),
    hint: 'Pense à la question qui invite. N’oublie pas le petit mot devant le verbe.',
    steps: [
      'Commence par **Would you like to**.',
      'Ajoute le verbe à la base verbale et la suite.',
      `Écris la question : **${answer}**`,
    ],
  };
}

function politeDocument(rng: Rng): QuestionDraft {
  const place = rng.pick(['a café in Galway', 'a tea room in York', 'a snack bar in Dublin']);
  const drink = rng.pick(['a hot chocolate', 'an orange juice', 'a cup of tea', 'a lemonade']);
  const [verb, thing] = rng.pick([
    ['see', 'the menu'],
    ['read', 'the menu'],
    ['have', 'some bread'],
    ['try', 'the apple pie'],
    ['taste', 'the soup'],
    ['choose', 'a cake'],
    ['sit', 'near the window'],
  ] as const);
  const bring = rng.pick(['bring some water', 'pass the sugar', 'show us the cakes']);
  const take = rng.pick(['take your coat', 'carry your bag', 'open the window for you']);
  const gaps = [
    {
      line: `The waiter offers Maya ${drink}.`,
      before: 'Waiter: « ',
      after: ` ${drink}? »`,
      accepted: ['Would you like'],
    },
    {
      line: `Maya says what she wants, politely: verb « ${verb} ».`,
      before: 'Maya: « No, thank you. I ',
      after: ` ${thing}, please. »`,
      accepted: ['would like', '’d like', 'would love', '’d love'].map((w) => `${w} to ${verb}`),
    },
    {
      line: 'Maya asks the waiter for a favour, very politely.',
      before: 'Maya: « ',
      after: ` ${bring}, please? »`,
      accepted: REQUEST_STARTS,
    },
    {
      line: 'The waiter offers to help.',
      before: 'Waiter: « ',
      after: ` ${take}? »`,
      accepted: HELP_STARTS,
    },
  ];
  const parts = [
    ...gaps.map((g, i) => `${i === 0 ? '' : `${at(gaps, i - 1).after} `}${g.before}`),
    at(gaps, gaps.length - 1).after,
  ];
  return {
    prompt: 'Lis la scène, puis complète chaque réplique polie avec les mots qui manquent.',
    figure: {
      kind: 'document',
      title: `At ${place}`,
      lines: gaps.map((g) => g.line),
      credit: WRITTEN,
    },
    answer: { kind: 'cloze', parts, blanks: gaps.map((g) => blank(...g.accepted)) },
    hint: 'Cherche qui agit dans chaque réplique : offre, souhait, demande ou aide ?',
    steps: [
      'Repère qui agit : le serveur propose, Maya souhaite ou demande.',
      'Pense à like pour offrir ou souhaiter. Choisis could you ou can I selon qui agit.',
      `Retiens les réponses : **${gaps.map((g) => at(g.accepted, 0)).join(' ; ')}**`,
    ],
  };
}

const politeness: Skill = {
  id: 'a4-politesse',
  title: 'Offrir et demander poliment',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Pour une **demande polie**, dis Could you ou Would you, avec la base verbale.',
      'Pour une **offre**, dis Would you like ou Can I.',
      'Devant un verbe, would you like prend to.',
    ],
    source: reference4e('les formules de politesse', '« Requests, offers and invitations », « will and would »'),
    sources: [PROG, 'bc-requests-offers', 'bc-will-would', 'bc-can-could'],
  },
  sens: [
    sens(
      'usage',
      'Les formules polies t’aident à saluer, remercier ou ouvrir un échange en anglais.',
      PROG,
      'Utiliser les principales formules de politesse et d’adresse pour interpeler, saluer, remercier, prendre congé, ouvrir ou clore un échange, y compris à l’écrit.',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return politeSpot(rng);
    if (level === 2) return politeMatch(rng);
    if (level === 3) return politeType(rng);
    if (level === 4) return politeRewrite(rng);
    return politeDocument(rng);
  },
};

export const ENGLISH_FUTURE_4E_CHAPTER: Chapter = {
  id: 'a4-futur-conditionnel',
  subject: 'anglais',
  grade: '4e',
  domain: 'langue',
  title: 'Futur et conditionnel',
  skills: [future, would, politeness],
};
