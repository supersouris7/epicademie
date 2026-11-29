import type { Chapter, Level, QuestionDraft, Sens, Skill, Trap } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice } from '../build.ts';
import { at, de, shuffledOther, some } from './temps.ts';
import { FAITS } from './be-have-faits.ts';

/**
 * Anglais 6e — « Be et have » (lot an-6e-02, docs/adr/0034). Programme d'anglais du collège (arrêté du 5 mai 2025) ;
 * règles et formes : British Council (voir be-have-faits.ts : chaque fait y porte sa source et sa citation).
 * Repasse rp-an-6e-02 : explications guidées (README §3) et « sens » (README §9).
 */
const PROGRAMME = 'Programme d’anglais du collège (arrêté du 5 mai 2025), classe de 6e';
const source = (detail: string, pages: string) => `${PROGRAMME} — ${detail}. Règles : British Council, ${pages}.`;
const ABOUT = 'Écrit pour l’exercice.';

/** Phrase « sens » appuyée sur la citation d’un fait déjà vérifié. */
const sens = (type: Sens['type'], text: string, factId: string): Sens => {
  const fact = FAITS.find((x) => x.id === factId);
  if (!fact) throw new Error(`fait inconnu : ${factId}`);
  return { type, text, source: fact.sourceId, citation: fact.quote };
};

type Pronoun = 'I' | 'you' | 'he' | 'she' | 'it' | 'we' | 'they';
interface Subject {
  /** En début de phrase. */
  readonly text: string;
  /** Au milieu d'une phrase (question). */
  readonly mid: string;
  readonly pronoun: Pronoun;
}
const subject = (text: string, pronoun: Pronoun, mid = text): Subject => ({ text, mid, pronoun });
const I = subject('I', 'I');
const YOU = subject('You', 'you', 'you');
const THEY = subject('They', 'they', 'they');
const PRONOUN_SUBJECTS: readonly Subject[] = [
  I,
  YOU,
  subject('He', 'he', 'he'),
  subject('She', 'she', 'she'),
  subject('We', 'we', 'we'),
  THEY,
];
/** Une seule personne (he, she). */
const ONE: readonly Subject[] = [
  subject('Tom', 'he'),
  subject('Lisa', 'she'),
  subject('My brother', 'he', 'my brother'),
  subject('My sister', 'she', 'my sister'),
];
/** Plusieurs personnes (they). */
const MANY: readonly Subject[] = [
  subject('My parents', 'they', 'my parents'),
  subject('Tom and Ana', 'they'),
  subject('My cousins', 'they', 'my cousins'),
];
const PEOPLE: readonly Subject[] = [...PRONOUN_SUBJECTS, ...ONE, ...MANY];

const isOne = (s: Subject) => s.pronoun === 'he' || s.pronoun === 'she' || s.pronoun === 'it';
const bePresentOf = (p: Pronoun) => (p === 'I' ? 'am' : p === 'he' || p === 'she' || p === 'it' ? 'is' : 'are');
const bePastOf = (p: Pronoun) => (p === 'you' || p === 'we' || p === 'they' ? 'were' : 'was');
const haveOf = (p: Pronoun) => (p === 'he' || p === 'she' || p === 'it' ? 'has' : 'have');

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** « My brother… » : une question posée à la personne qui parle (« your brother ») est aussi correcte. */
const mids = (s: Subject): readonly string[] =>
  s.mid.startsWith('my ') ? [s.mid, s.mid.replace('my ', 'your ')] : [s.mid];
/** Saisies acceptées : avec ou sans ponctuation finale. */
const ended = (forms: readonly string[], end: '.' | '?') =>
  forms.flatMap((f) => (end === '.' ? [f, `${f}.`] : [f, `${f}?`, `${f} ?`]));
/** Une erreur typique reste reconnue avec ou sans ponctuation. */
const endedTraps = (traps: readonly Trap[], end: '.' | '?'): Trap[] =>
  traps.flatMap((t) => ('text' in t ? ended([t.text], end).map((text) => ({ text, why: t.why })) : []));

/** Première bulle : repérer le sujet, ou le remplacer par he, she, they. */
const spot = (s: Subject) =>
  s.text.toLowerCase() === s.pronoun.toLowerCase()
    ? `Repère le sujet : « ${s.text} ».`
    : `Remplace « ${s.text} » par « ${s.pronoun} ».`;

// ——— 1. be au présent ———
/** Fins de phrase valables pour toute personne, au singulier comme au pluriel. */
const STATES = ['at home', 'in the park', 'happy', 'tired', 'in London', 'ready', 'late', 'in the classroom'] as const;
const WHY_AM = '« am » ne va qu’avec I.';
const WHY_IS = '« is » va avec he, she, it (une seule personne ou chose).';
const WHY_ARE = '« are » va avec you, we, they (ou plusieurs personnes).';
const WHY_BARE = '« be » est le nom du verbe : après un sujet au présent, il faut am, is ou are.';
const WHY_FORM: Record<string, string> = { am: WHY_AM, is: WHY_IS, are: WHY_ARE, be: WHY_BARE };
const wrongBe = (s: Subject) => ['am', 'is', 'are'].filter((f) => f !== bePresentOf(s.pronoun));
const whyBeOf = (s: Subject) => WHY_FORM[bePresentOf(s.pronoun) === 'is' ? 'is' : 'are'] ?? WHY_BARE;
const beRule = (s: Subject) =>
  s.pronoun === 'I'
    ? 'Avec I, choisis am.'
    : isOne(s)
      ? 'Avec he, she, it, choisis is.'
      : 'Avec you, we, they, choisis are.';

function bePresentSpot(rng: Rng): QuestionDraft {
  const s = rng.pick(PRONOUN_SUBJECTS);
  const end = rng.pick(STATES);
  const right = bePresentOf(s.pronoun);
  const { answer, traps } = choice(
    rng,
    right,
    wrongBe(s).map((f) => ({ label: f, why: WHY_FORM[f] ?? WHY_BARE })),
  );
  return {
    prompt: `Complète avec be au présent : « ${s.text} … ${end}. »`,
    answer,
    traps,
    hint: 'Regarde le mot placé devant le trou : chaque sujet a sa forme de be.',
    steps: [spot(s), beRule(s), `Complète : **${s.text} ${right} ${end}.**`],
  };
}

function bePresentMatch(rng: Rng): QuestionDraft {
  const rows = [I, rng.pick(ONE), rng.pick(MANY)];
  const shown = rng.shuffle(rows);
  const ends = some(rng, STATES, 3);
  const left = shown.map((s, i) => `${s.text} … ${at(ends, i)}.`);
  const right = shuffledOther(
    rng,
    shown.map((s) => bePresentOf(s.pronoun)),
  );
  return {
    prompt: `Associe chaque phrase à la forme de be qui la complète : ${left.map((l) => `« ${l} »`).join(' ')}`,
    answer: { kind: 'match', left, right, pairs: shown.map((s) => right.indexOf(bePresentOf(s.pronoun))) },
    hint: 'Pour chaque phrase, demande-toi qui est le sujet : I, he, she ou they ?',
    steps: [
      ...shown.map((s) => {
        const form = bePresentOf(s.pronoun);
        return s === I ? `Pour « I », choisis ${form}.` : `Remplace « ${s.text} » par ${s.pronoun} : choisis ${form}.`;
      }),
      `Associe : **${shown.map((s) => `${s.text} ${bePresentOf(s.pronoun)}`).join(', ')}**`,
    ],
  };
}

function bePresentWrite(rng: Rng): QuestionDraft {
  const s = rng.pick([...ONE, ...MANY]);
  const end = rng.pick(STATES);
  const right = bePresentOf(s.pronoun);
  return {
    prompt: `Écris la forme complète de be au présent : « ${s.text} … ${end}. »`,
    answer: { kind: 'text', accepted: [right] },
    traps: [...wrongBe(s), 'be'].map((text) => ({ text, why: WHY_FORM[text] ?? WHY_BARE })),
    hint: 'Le sujet est un nom : remplace-le par he, she ou they avant de choisir.',
    steps: [spot(s), beRule(s), `Écris : **${s.text} ${right} ${end}.**`],
  };
}

const CONTRACTED: Record<Pronoun, string> = {
  I: '’m',
  you: '’re',
  he: '’s',
  she: '’s',
  it: '’s',
  we: '’re',
  they: '’re',
};
/** Toutes les écritures justes de la phrase négative avec be. */
function beNegatives(s: Subject, end: string): string[] {
  const be = bePresentOf(s.pronoun);
  const out = [`${s.text} ${be} not ${end}`];
  if (be !== 'am') out.push(`${s.text} ${be}n’t ${end}`);
  // Forme courte collée au sujet : tous les pronoms, et les noms au singulier (« My mum’s… »).
  if (PRONOUN_SUBJECTS.includes(s) || isOne(s)) out.push(`${s.text}${CONTRACTED[s.pronoun]} not ${end}`);
  return out;
}
const WHY_BE_DO = 'Be se passe de don’t et doesn’t : on ajoute not après am, is ou are.';
const WHY_NOT_PLACE = 'Dans la négation, not se place après be, pas avant.';

function bePresentNegative(rng: Rng): QuestionDraft {
  const s = rng.pick(PEOPLE);
  const end = rng.pick(STATES);
  const be = bePresentOf(s.pronoun);
  const accepted = beNegatives(s, end);
  const dont = isOne(s) ? 'doesn’t' : 'don’t';
  return {
    prompt: `Écris toute la phrase à la forme négative : « ${s.text} ${be} ${end}. »`,
    answer: { kind: 'text', accepted: ended(accepted, '.') },
    traps: endedTraps(
      [
        { text: `${s.text} ${dont} be ${end}`, why: WHY_BE_DO },
        { text: `${s.text} not ${be} ${end}`, why: WHY_NOT_PLACE },
      ],
      '.',
    ),
    hint: 'Un seul petit mot à ajouter : cherche sa place par rapport à be.',
    steps: [
      `Repère be dans la phrase : « ${be} ».`,
      `Place not juste après « ${be} », sans don’t ni doesn’t.`,
      `Retiens : « ${at(accepted, 1)} » est aussi juste.`,
      `Écris : **${at(accepted, 0)}.**`,
    ],
  };
}

function bePresentQuestion(rng: Rng): QuestionDraft {
  const s = rng.pick([YOU, ...PRONOUN_SUBJECTS.slice(2, 4), THEY, ...ONE, ...MANY]);
  const end = rng.pick(STATES);
  const be = bePresentOf(s.pronoun);
  const accepted = mids(s).map((m) => `${cap(be)} ${m} ${end}`);
  const aux = isOne(s) ? 'Does' : 'Do';
  return {
    prompt: `Transforme en question oui ou non, avec le même sujet : « ${s.text} ${be} ${end}. »`,
    answer: { kind: 'text', accepted: ended(accepted, '?') },
    traps: endedTraps(
      mids(s).flatMap((m) => [
        { text: `${aux} ${m} be ${end}`, why: 'Avec be, la question se pose sans do ni does.' },
        { text: `${cap(at(wrongBe(s), 0))} ${m} ${end}`, why: whyBeOf(s) },
      ]),
      '?',
    ),
    hint: 'Aucun mot à ajouter : change seulement l’ordre de deux éléments.',
    steps: [
      `Repère le sujet « ${s.text} » et le verbe « ${be} ».`,
      `Place « ${cap(be)} » devant le sujet, sans do ni does.`,
      'Termine par un point d’interrogation, car tu poses une question.',
      `Écris : **${at(accepted, 0)}?**`,
    ],
  };
}

const bePresentHard = (rng: Rng) => (rng.int(0, 1) === 0 ? bePresentNegative(rng) : bePresentQuestion(rng));

const GIRLS = ['Ana', 'Lisa', 'Yuna'] as const;
const BOYS = ['Tom', 'Emir', 'Paul'] as const;
interface Kid {
  readonly name: string;
  readonly pronoun: 'he' | 'she';
}
const pickKid = (rng: Rng): Kid =>
  rng.int(0, 1) === 0 ? { name: rng.pick(GIRLS), pronoun: 'she' } : { name: rng.pick(BOYS), pronoun: 'he' };
const person = (k: Kid) => (k.pronoun === 'he' ? 'ce garçon' : 'cette fille');
const NEGATED_BE = ['isn’t', 'is not', '’s not'];

const TOWNS = ['Leeds', 'York', 'Bristol', 'Oxford'] as const;
const FEELINGS = ['shy', 'sporty', 'noisy', 'tall'] as const;

function bePresentDocument(rng: Rng): QuestionDraft {
  const k = pickKid(rng);
  const town = rng.pick(TOWNS);
  const feeling = rng.pick(FEELINGS);
  const age = rng.pick(['ten', 'eleven', 'twelve'] as const);
  const He = cap(k.pronoun);
  const his = k.pronoun === 'he' ? 'His' : 'Her';
  return {
    prompt: `Lis le message ${de(k.name)}, puis présente ${person(k)} : be au présent (une fois à la forme négative), et « live » au présent simple.`,
    figure: {
      kind: 'document',
      title: `${k.name}’s message`,
      lines: [`Hi! I am ${k.name}. I am ${age}.`, `I am not ${feeling}.`, `My friends are funny. I live in ${town}.`],
      credit: ABOUT,
    },
    answer: {
      kind: 'cloze',
      parts: [`${k.name} `, ` ${age}. ${He} `, ` ${feeling}. ${his} friends `, ` funny. ${He} `, ` in ${town}.`],
      blanks: [
        { mode: 'text', accepted: ['is', '’s'] },
        { mode: 'text', accepted: NEGATED_BE },
        { mode: 'text', accepted: ['are'] },
        { mode: 'text', accepted: ['lives'] },
      ],
    },
    hint: 'Le message dit I ; toi, tu parles d’une autre personne. Pour chaque trou, cherche d’abord le sujet.',
    steps: [
      `Pour ${k.name} puis ${He}, prends is ; garde not dans la phrase négative.`,
      `Remplace « ${his} friends » par they : choisis are.`,
      'Ajoute -s à live : tu parles d’une seule personne.',
      'Écris : **is, isn’t, are, lives**.',
    ],
  };
}

const bePresent: Skill = {
  id: 'a6-be-present',
  title: 'Be au présent',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      '**Be** veut dire « être » : I **am** ; he, she, it **is** ; you, we, they **are**.',
      'Pour la **négation**, place not après be : She isn’t late, I’m not late.',
      'Pour la question, place be devant le **sujet** : Are you ready?',
    ],
    source: source('auxiliaire be au présent', 'LearnEnglish Kids, « Present simple, verb to be »'),
    sources: ['anglais-college-2025', 'bck-present-be', 'bc-questions-negatives'],
  },
  sens: [sens('usage', 'Be au présent sert à parler d’une situation ou d’un état d’aujourd’hui.', 'be-emploi')],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return bePresentSpot(rng);
    if (level === 2) return bePresentMatch(rng);
    if (level === 3) return bePresentWrite(rng);
    if (level === 4) return bePresentHard(rng);
    return bePresentDocument(rng);
  },
};

// ——— 2. have ———
/** Choses au singulier : chaque phrase a une négation et une question régulières. */
const THINGS = [
  'a dog',
  'a new bike',
  'a sister',
  'a brother',
  'a pet rabbit',
  'a computer',
  'a blue bag',
  'a big garden',
] as const;
/** « My parents have a sister » serait absurde : pas de frère ni de sœur pour des parents. */
const thingsFor = (s: Subject) => (s.text === 'My parents' ? THINGS.filter((t) => !/sister|brother/.test(t)) : THINGS);
const WHY_HAVE = '« have » va avec I, you, we, they (ou plusieurs personnes).';
const WHY_HAS = '« has » va avec he, she, it (une seule personne ou chose).';
const whyHave = (s: Subject) => (haveOf(s.pronoun) === 'has' ? WHY_HAS : WHY_HAVE);
const otherHave = (s: Subject) => (haveOf(s.pronoun) === 'has' ? 'have' : 'has');
const WHY_NOT_BE = 'Pour dire « avoir », on prend have ou has, pas be (am, is, are).';
const WHY_GOT = 'Avec got, il faut toujours have ou has devant.';
const haveRule = (s: Subject) =>
  haveOf(s.pronoun) === 'has' ? 'Avec he, she, it, choisis has.' : 'Avec I, you, we, they, choisis have.';

function haveSpot(rng: Rng): QuestionDraft {
  const s = rng.pick(PRONOUN_SUBJECTS);
  const thing = rng.pick(thingsFor(s));
  const right = haveOf(s.pronoun);
  const { answer, traps } = choice(rng, right, [
    { label: otherHave(s), why: whyHave(s) },
    { label: bePresentOf(s.pronoun), why: WHY_NOT_BE },
  ]);
  return {
    prompt: `Complète avec le verbe « avoir » au présent : « ${s.text} … ${thing}. »`,
    answer,
    traps,
    hint: 'Il s’agit du verbe « avoir » : regarde le sujet devant le trou.',
    steps: [spot(s), haveRule(s), `Complète : **${s.text} ${right} ${thing}.**`],
  };
}

function haveRecognise(rng: Rng): QuestionDraft {
  const s = rng.pick([...ONE, ...MANY, ...PRONOUN_SUBJECTS]);
  const thing = rng.pick(thingsFor(s));
  const has = haveOf(s.pronoun);
  const good = `${s.text} ${has} got ${thing}.`;
  const { answer, traps } = choice(rng, good, [
    { label: `${s.text} ${otherHave(s)} got ${thing}.`, why: whyHave(s) },
    { label: `${s.text} ${bePresentOf(s.pronoun)} got ${thing}.`, why: WHY_NOT_BE },
    { label: `${s.text} got ${has} ${thing}.`, why: 'L’ordre est : sujet, have ou has, puis got.' },
  ]);
  return {
    prompt: `Choisis la phrase juste avec « got », pour « ${s.text} » et « ${thing} ».`,
    answer,
    traps,
    hint: 'Deux contrôles : le verbe placé avant got, puis son accord avec le sujet.',
    steps: [spot(s), haveRule(s), 'Garde cet ordre : sujet, have ou has, puis got.', `Choisis : **${good}**`],
  };
}

function haveWrite(rng: Rng): QuestionDraft {
  const s = rng.pick([...ONE, ...MANY]);
  const thing = rng.pick(thingsFor(s));
  const right = haveOf(s.pronoun);
  return {
    prompt: `Écris en anglais le verbe « avoir » au présent : « ${s.text} … ${thing}. »`,
    // « Tom’s got » : forme courte collée au sujet, juste aussi.
    answer: {
      kind: 'text',
      accepted: [right, `${right} got`, ...(right === 'has' ? ['’s got'] : ['’ve got'])],
    },
    traps: [
      { text: otherHave(s), why: whyHave(s) },
      { text: bePresentOf(s.pronoun), why: WHY_NOT_BE },
      { text: 'got', why: WHY_GOT },
      { text: 'haves', why: 'La 3e personne de have est irrégulière : on n’ajoute pas -s à have.' },
    ],
    hint: 'Remplace le sujet par he, she ou they, puis choisis la forme de « avoir ».',
    steps: [spot(s), haveRule(s), `Écris : **${s.text} ${right} ${thing}.**`],
  };
}

/** Négations justes : avec do ou does (le plus courant), avec got, et la forme sans do. */
function haveNegatives(s: Subject, thing: string): string[] {
  const has = haveOf(s.pronoun);
  const aux = has === 'has' ? 'does' : 'do';
  const bare = thing.replace(/^a /, '');
  const heads = [`${s.text} ${aux}n’t have`, `${s.text} ${aux} not have`];
  heads.push(`${s.text} ${has}n’t got`, `${s.text} ${has} not got`, `${s.text} ${has}n’t`, `${s.text} ${has} not`);
  if (PRONOUN_SUBJECTS.includes(s) || isOne(s)) heads.push(`${s.text}${has === 'has' ? '’s' : '’ve'} not got`);
  const none = [`${s.text} ${has} no ${bare}`, `${s.text} ${has} got no ${bare}`];
  if (PRONOUN_SUBJECTS.includes(s) || isOne(s)) none.push(`${s.text}${has === 'has' ? '’s' : '’ve'} got no ${bare}`);
  return [...heads.map((h) => `${h} ${thing}`), ...none];
}

function haveNegative(rng: Rng): QuestionDraft {
  const s = rng.pick(PEOPLE);
  const thing = rng.pick(thingsFor(s));
  const has = haveOf(s.pronoun);
  const aux = has === 'has' ? 'doesn’t' : 'don’t';
  const accepted = haveNegatives(s, thing);
  return {
    prompt: `Écris toute la phrase à la forme négative : « ${s.text} ${has} ${thing}. »`,
    answer: { kind: 'text', accepted: ended(accepted, '.') },
    traps: endedTraps(
      [
        {
          text: `${s.text} ${aux} has ${thing}`,
          why: 'Après don’t ou doesn’t, on revient à « have », la base verbale.',
        },
        {
          text: `${s.text} ${has === 'has' ? 'don’t' : 'doesn’t'} have ${thing}`,
          why: '« don’t » va avec I, you, we, they ; « doesn’t » avec he, she, it.',
        },
        { text: `${s.text} ${bePresentOf(s.pronoun)} not ${thing}`, why: WHY_NOT_BE },
      ],
      '.',
    ),
    hint: 'Deux constructions sont possibles : avec un auxiliaire devant le verbe, ou avec got.',
    steps: [
      spot(s),
      `Remplace « ${has} » par « ${aux} have » : utilise la base verbale.`,
      `Autre choix : place not après ${has}, avant got.`,
      `Écris : **${at(accepted, 0)}.**`,
    ],
  };
}

function haveQuestion(rng: Rng): QuestionDraft {
  const s = rng.pick([YOU, ...PRONOUN_SUBJECTS.slice(2, 4), THEY, ...ONE, ...MANY]);
  const thing = rng.pick(thingsFor(s));
  const has = haveOf(s.pronoun);
  const aux = has === 'has' ? 'Does' : 'Do';
  const accepted = mids(s).flatMap((m) => [
    `${aux} ${m} have ${thing}`,
    `${cap(has)} ${m} got ${thing}`,
    `${cap(has)} ${m} ${thing}`,
  ]);
  return {
    prompt: `Transforme en question oui ou non, avec le même sujet : « ${s.text} ${has} ${thing}. »`,
    answer: { kind: 'text', accepted: ended(accepted, '?') },
    traps: endedTraps(
      mids(s).flatMap((m) => [
        { text: `${aux} ${m} has ${thing}`, why: 'Après do ou does, on revient à « have », la base verbale.' },
        {
          text: `${aux === 'Do' ? 'Does' : 'Do'} ${m} have ${thing}`,
          why: '« Does » va avec he, she, it ; « Do » avec les autres.',
        },
        { text: `${cap(bePresentOf(s.pronoun))} ${m} ${thing}`, why: WHY_NOT_BE },
      ]),
      '?',
    ),
    hint: 'Deux débuts possibles : un auxiliaire accordé avec le sujet, ou le verbe « avoir », avec got après le sujet.',
    steps: [
      spot(s),
      `Place « ${aux} » devant le sujet, puis écris « have ».`,
      `Autre choix : place « ${cap(has)} » devant le sujet, puis got.`,
      `Écris : **${at(accepted, 0)}?**`,
    ],
  };
}

const haveHard = (rng: Rng) => (rng.int(0, 1) === 0 ? haveNegative(rng) : haveQuestion(rng));

const PETS = ['rabbit', 'dog', 'cat', 'hamster'] as const;

function haveDocument(rng: Rng): QuestionDraft {
  const k = pickKid(rng);
  const [yes, no] = some(rng, PETS, 2) as [string, string];
  const He = cap(k.pronoun);
  const his = k.pronoun === 'he' ? 'His' : 'Her';
  return {
    prompt: `Lis le message ${de(k.name)}, puis présente ${person(k)} : « have got » (une fois à la forme négative), puis « feed » (nourrir) au présent simple.`,
    figure: {
      kind: 'document',
      title: `${k.name}’s pets`,
      lines: [
        `I have got a ${yes}.`,
        `I haven’t got a ${no}.`,
        'My parents have got a big garden.',
        `I feed my ${yes} every day.`,
      ],
      credit: ABOUT,
    },
    answer: {
      kind: 'cloze',
      parts: [
        `${k.name} `,
        ` got a ${yes}. ${He} `,
        ` got a ${no}. ${his} parents `,
        ` got a big garden. ${He} `,
        ` the ${yes} every day.`,
      ],
      blanks: [
        { mode: 'text', accepted: ['has', '’s'] },
        { mode: 'text', accepted: ['hasn’t', 'has not', '’s not'] },
        { mode: 'text', accepted: ['have', '’ve'] },
        { mode: 'text', accepted: ['feeds'] },
      ],
    },
    hint: 'Le message dit I ; toi, tu parles d’autres personnes. Cherche le sujet de chaque trou.',
    steps: [
      `Pour « ${k.name} » et « ${He} », mets has devant got, avec not si besoin.`,
      `Remplace « ${his} parents » par they : choisis have.`,
      'Ajoute -s à feed : tu parles d’une seule personne.',
      'Écris : **has, hasn’t, have, feeds**.',
    ],
  };
}

const have: Skill = {
  id: 'a6-have',
  title: 'Have et has : avoir',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      '**Have** veut dire « avoir » : I, you, we, they have ; he, she, it **has**.',
      '**Have got** veut souvent dire la même chose : She has got a bike = She has a bike.',
      'Pour dire non : She doesn’t have a bike ; pour demander : Does she have a bike?',
    ],
    source: source('auxiliaire have au présent', '« have got » et « Questions and negatives »'),
    sources: ['anglais-college-2025', 'bck-have-got', 'bc-have-got', 'bc-questions-negatives'],
  },
  sens: [
    sens('usage', 'Avec have got, tu parles de tes affaires, de ta famille et des parties du corps.', 'have-emploi'),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return haveSpot(rng);
    if (level === 2) return haveRecognise(rng);
    if (level === 3) return haveWrite(rng);
    if (level === 4) return haveHard(rng);
    return haveDocument(rng);
  },
};

// ——— 3. was / were ———
const PAST_TIMES = ['yesterday', 'last week', 'last Saturday'] as const;
const PAST_ENDS = [
  'at home',
  'in the park',
  'happy',
  'tired',
  'in London',
  'late',
  'at school',
  'at the beach',
] as const;
const WHY_WAS = '« was » va avec I, he, she, it (une seule personne ou chose).';
const WHY_WERE = '« were » va avec you, we, they (ou plusieurs personnes).';
const WHY_PRESENT = 'Le moment est passé : am, is et are sont au présent, il faut le prétérit.';
const pastRule = (s: Subject) =>
  bePastOf(s.pronoun) === 'was' ? 'Avec I, he, she, it, choisis was.' : 'Avec you, we, they, choisis were.';
const seePast = (time: string) => `Repère « ${time} » : on parle du passé.`;
const whyPast = (s: Subject) => (bePastOf(s.pronoun) === 'was' ? WHY_WAS : WHY_WERE);
const otherPast = (s: Subject) => (bePastOf(s.pronoun) === 'was' ? 'were' : 'was');

function pastSpot(rng: Rng): QuestionDraft {
  const s = rng.pick(PRONOUN_SUBJECTS);
  const end = rng.pick(PAST_ENDS);
  const time = rng.pick(PAST_TIMES);
  const right = bePastOf(s.pronoun);
  const { answer, traps } = choice(rng, right, [
    { label: otherPast(s), why: whyPast(s) },
    { label: bePresentOf(s.pronoun), why: WHY_PRESENT },
  ]);
  return {
    prompt: `Complète au passé : « ${s.text} … ${end} ${time}. »`,
    answer,
    traps,
    hint: 'Repère le moment à la fin de la phrase, puis le sujet au début.',
    steps: [seePast(time), spot(s), pastRule(s), `Complète : **${s.text} ${right} ${end} ${time}.**`],
  };
}

function pastRecognise(rng: Rng): QuestionDraft {
  const s = rng.pick([...ONE, ...MANY, ...PRONOUN_SUBJECTS]);
  const end = rng.pick(PAST_ENDS);
  const time = rng.pick(PAST_TIMES);
  const say = (form: string) => `${s.text} ${form} ${end} ${time}.`;
  const good = say(bePastOf(s.pronoun));
  const { answer, traps } = choice(rng, good, [
    { label: say(otherPast(s)), why: whyPast(s) },
    { label: say(bePresentOf(s.pronoun)), why: WHY_PRESENT },
    { label: say('be'), why: 'Après le sujet, « be » doit être conjugué.' },
  ]);
  return {
    prompt: `Choisis la phrase qui raconte bien le passé avec « ${s.text} » (${time}).`,
    answer,
    traps,
    hint: 'La bonne phrase a un verbe au passé, accordé avec le sujet.',
    steps: [seePast(time), spot(s), pastRule(s), `Choisis : **${good}**`],
  };
}

function pastWrite(rng: Rng): QuestionDraft {
  const s = rng.pick(PEOPLE);
  const end = rng.pick(PAST_ENDS);
  const time = rng.pick(PAST_TIMES);
  const right = bePastOf(s.pronoun);
  return {
    prompt: `Écris be au prétérit : « ${s.text} … ${end} ${time}. »`,
    answer: { kind: 'text', accepted: [right] },
    traps: [
      { text: otherPast(s), why: whyPast(s) },
      { text: bePresentOf(s.pronoun), why: WHY_PRESENT },
    ],
    hint: 'Deux formes existent au passé : le choix dépend du sujet.',
    steps: [seePast(time), spot(s), pastRule(s), `Écris : **${s.text} ${right} ${end} ${time}.**`],
  };
}

function pastNegative(rng: Rng): QuestionDraft {
  const s = rng.pick(PEOPLE);
  const end = rng.pick(PAST_ENDS);
  const time = rng.pick(PAST_TIMES);
  const be = bePastOf(s.pronoun);
  const accepted = [`${s.text} ${be}n’t ${end} ${time}`, `${s.text} ${be} not ${end} ${time}`];
  // Le moment placé en tête de phrase est juste aussi.
  const timeFirst = [`${be}n’t`, `${be} not`].flatMap((n) =>
    [', ', ' '].map((sep) => `${cap(time)}${sep}${s.mid} ${n} ${end}`),
  );
  return {
    prompt: `Écris toute la phrase à la forme négative : « ${s.text} ${be} ${end} ${time}. »`,
    answer: { kind: 'text', accepted: ended([...accepted, ...timeFirst], '.') },
    traps: endedTraps(
      [
        { text: `${s.text} didn’t be ${end} ${time}`, why: 'Be se passe de did : on ajoute not après was ou were.' },
        { text: `${s.text} ${otherPast(s)}n’t ${end} ${time}`, why: whyPast(s) },
        { text: `${s.text} not ${be} ${end} ${time}`, why: WHY_NOT_PLACE },
      ],
      '.',
    ),
    hint: 'Garde le même temps : un seul petit mot à ajouter, au bon endroit.',
    steps: [
      `Repère « ${be} » : la phrase reste au passé.`,
      `Place not juste après « ${be} », sans did.`,
      `Retiens : « ${be}n’t » est la forme courte.`,
      `Écris : **${at(accepted, 0)}.**`,
    ],
  };
}

function pastQuestion(rng: Rng): QuestionDraft {
  const s = rng.pick([YOU, ...PRONOUN_SUBJECTS.slice(2, 4), THEY, ...ONE, ...MANY]);
  const end = rng.pick(PAST_ENDS);
  const time = rng.pick(PAST_TIMES);
  const be = bePastOf(s.pronoun);
  const accepted = mids(s).map((m) => `${cap(be)} ${m} ${end} ${time}`);
  return {
    prompt: `Transforme en question oui ou non, avec le même sujet : « ${s.text} ${be} ${end} ${time}. »`,
    answer: { kind: 'text', accepted: ended(accepted, '?') },
    traps: endedTraps(
      mids(s).flatMap((m) => [
        { text: `Did ${m} be ${end} ${time}`, why: 'Avec be, la question se pose sans did.' },
        { text: `${cap(otherPast(s))} ${m} ${end} ${time}`, why: whyPast(s) },
      ]),
      '?',
    ),
    hint: 'Aucun mot à ajouter : change l’ordre du sujet et du verbe.',
    steps: [
      `Repère le sujet « ${s.text} » et le verbe « ${be} ».`,
      `Place « ${cap(be)} » devant le sujet, sans did.`,
      'Garde la fin de la phrase, puis ajoute un point d’interrogation.',
      `Écris : **${at(accepted, 0)}?**`,
    ],
  };
}

const pastHard = (rng: Rng) => (rng.int(0, 1) === 0 ? pastNegative(rng) : pastQuestion(rng));

const CITIES = ['London', 'Dublin', 'Glasgow', 'Cardiff'] as const;

function pastDocument(rng: Rng): QuestionDraft {
  const k = pickKid(rng);
  const city = rng.pick(CITIES);
  const feeling = rng.pick(['bored', 'sad', 'cold'] as const);
  const He = cap(k.pronoun);
  const his = k.pronoun === 'he' ? 'His' : 'Her';
  return {
    prompt: `Lis le journal ${de(k.name)} (écrit hier soir et aujourd’hui), puis raconte avec be : attention au moment de chaque phrase.`,
    figure: {
      kind: 'document',
      title: `${k.name}’s diary`,
      lines: [
        `Monday: I am in ${city} with my cousins. We are happy.`,
        `I am not ${feeling}.`,
        'Tuesday: I am at home. My cousins are at school.',
      ],
      credit: ABOUT,
    },
    answer: {
      kind: 'cloze',
      parts: [
        `Today is Tuesday. Yesterday, ${k.name} `,
        ` in ${city}. ${his} cousins `,
        ` with ${k.pronoun === 'he' ? 'him' : 'her'}. ${He} `,
        ` ${feeling}. Today, ${k.pronoun} `,
        ' at home.',
      ],
      blanks: [
        { mode: 'text', accepted: ['was'] },
        { mode: 'text', accepted: ['were'] },
        { mode: 'text', accepted: ['wasn’t', 'was not'] },
        { mode: 'text', accepted: ['is', '’s'] },
      ],
    },
    hint: 'Pour chaque trou : quel jour ? puis quel sujet ? Un des trous reprend une phrase avec « not ».',
    steps: [
      `Pour lundi, mets le passé : was pour ${k.name}, were pour les cousins.`,
      'Pour « I am not », garde not après was.',
      'Pour aujourd’hui, garde le présent : is.',
      'Écris : **was, were, wasn’t, is**.',
    ],
  };
}

const past: Skill = {
  id: 'a6-be-preterit',
  title: 'Was et were : be au passé',
  levels: 5,
  version: 3,
  lesson: {
    memo: [
      'Le **prétérit** de be raconte le passé : I, he, she, it **was** ; you, we, they **were**.',
      'Pour la **négation**, écris wasn’t ou weren’t.',
      'Pour la question, place was ou were devant le **sujet** : Were you tired?',
    ],
    source: source('(A1+) was / were', 'LearnEnglish Kids, « Past simple, verb to be »'),
    sources: ['anglais-college-2025', 'bck-past-be', 'bc-questions-negatives'],
  },
  sens: [sens('usage', 'Was et were servent à parler d’une situation ou d’un état du passé.', 'passe-emploi')],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return pastSpot(rng);
    if (level === 2) return pastRecognise(rng);
    if (level === 3) return pastWrite(rng);
    if (level === 4) return pastHard(rng);
    return pastDocument(rng);
  },
};

// ——— 4. There was / There were ———
interface Place {
  readonly one: string;
  readonly many: string;
  readonly where: string;
}
const thing = (one: string, many: string, where: string): Place => ({ one, many, where });
const PLACES: readonly Place[] = [
  thing('park', 'parks', 'in the town'),
  thing('shop', 'shops', 'in the street'),
  thing('dog', 'dogs', 'in the garden'),
  thing('chair', 'chairs', 'in the room'),
  thing('boat', 'boats', 'on the lake'),
  thing('cinema', 'cinemas', 'near the station'),
  thing('poster', 'posters', 'on the wall'),
];
const NUMBERS = ['two', 'three', 'four', 'five'] as const;
const WHY_THERE_WAS = '« there was » annonce une seule chose.';
const WHY_THERE_WERE = '« there were » annonce plusieurs choses.';
const whyThere = (plural: boolean) => (plural ? WHY_THERE_WERE : WHY_THERE_WAS);
const countRule = (plural: boolean, what: string) =>
  plural
    ? `Compte « ${what} » : plusieurs, donc choisis were.`
    : `Compte « ${what} » : une seule chose, donc choisis was.`;
const wasFor = (plural: boolean) => (plural ? 'were' : 'was');
const isFor = (plural: boolean) => (plural ? 'are' : 'is');
const group = (rng: Rng, p: Place, plural: boolean) => (plural ? `${rng.pick(NUMBERS)} ${p.many}` : `a ${p.one}`);

function thereSpot(rng: Rng): QuestionDraft {
  const p = rng.pick(PLACES);
  const plural = rng.int(0, 1) === 0;
  const what = group(rng, p, plural);
  const right = wasFor(plural);
  const { answer, traps } = choice(rng, right, [
    { label: wasFor(!plural), why: whyThere(plural) },
    { label: isFor(plural), why: WHY_PRESENT },
  ]);
  return {
    prompt: `Complète au passé : « Yesterday, there … ${what} ${p.where}. »`,
    answer,
    traps,
    hint: 'Regarde ce qui suit le trou : combien de choses ? Et le moment au début de la phrase ?',
    steps: [
      'Repère « Yesterday » : on parle du passé.',
      countRule(plural, what),
      `Complète : **Yesterday, there ${right} ${what} ${p.where}.**`,
    ],
  };
}

function thereMatch(rng: Rng): QuestionDraft {
  const kinds = some(
    rng,
    [
      { past: false, plural: false },
      { past: false, plural: true },
      { past: true, plural: false },
      { past: true, plural: true },
    ],
    3,
  );
  const places = some(rng, PLACES, 3);
  const rows = kinds.map((k, i) => {
    const p = at(places, i);
    const verb = k.past ? wasFor(k.plural) : isFor(k.plural);
    return {
      left: `… ${group(rng, p, k.plural)} ${p.where} ${k.past ? 'yesterday' : 'now'}.`,
      right: `There ${verb}`,
    };
  });
  const left = rows.map((r) => r.left);
  const right = shuffledOther(
    rng,
    rows.map((r) => r.right),
  );
  return {
    prompt: `Associe chaque fin de phrase à son début : ${left.map((l) => `« ${l} »`).join(' ')}`,
    answer: { kind: 'match', left, right, pairs: rows.map((r) => right.indexOf(r.right)) },
    hint: 'Pour chaque ligne, pose deux questions : maintenant ou hier ? une seule chose ou plusieurs ?',
    steps: [
      'Lis la fin : « now » demande le présent, « yesterday » le passé.',
      'Compte ensuite : pour une seule chose, choisis is ou was.',
      'Pour plusieurs choses, choisis are ou were.',
      `Associe : **${rows.map((r) => `${r.right} ${r.left.replace('… ', '').replace('.', '')}`).join(' ; ')}**`,
    ],
  };
}

function thereWrite(rng: Rng): QuestionDraft {
  const p = rng.pick(PLACES);
  const plural = rng.int(0, 1) === 0;
  const what = group(rng, p, plural);
  const time = rng.pick(['Yesterday', 'Last week', 'Last Sunday'] as const);
  const right = wasFor(plural);
  return {
    prompt: `Écris le verbe be qui convient : « ${time}, there … ${what} ${p.where}. »`,
    answer: { kind: 'text', accepted: [right] },
    traps: [
      { text: wasFor(!plural), why: whyThere(plural) },
      { text: isFor(plural), why: WHY_PRESENT },
    ],
    hint: 'Le moment indique le temps ; le nom qui suit indique le nombre.',
    steps: [
      `Repère « ${time} » : on parle du passé.`,
      countRule(plural, what),
      `Écris : **${time}, there ${right} ${what} ${p.where}.**`,
    ],
  };
}

function thereTransform(rng: Rng): QuestionDraft {
  const p = rng.pick(PLACES);
  const plural = rng.int(0, 1) === 0;
  const be = wasFor(plural);
  const start = `there ${be} ${plural ? 'some' : 'a'} ${plural ? p.many : p.one} ${p.where}`;
  const statement = `${cap(start)}.`;
  if (rng.int(0, 1) === 0) {
    const any = plural ? `any ${p.many}` : `a ${p.one}`;
    const accepted = [
      `There ${be}n’t ${any} ${p.where}`,
      `There ${be} not ${any} ${p.where}`,
      `There ${be} no ${plural ? p.many : p.one} ${p.where}`,
      // Pluriel sans déterminant : correct aussi, même si « any » est la forme attendue.
      ...(plural ? [`There ${be}n’t ${p.many} ${p.where}`, `There ${be} not ${p.many} ${p.where}`] : []),
    ];
    return {
      prompt: `Écris toute la phrase à la forme négative : « ${statement} »`,
      answer: { kind: 'text', accepted: ended(accepted, '.') },
      traps: endedTraps(
        [
          { text: `There ${wasFor(!plural)}n’t ${any} ${p.where}`, why: whyThere(plural) },
          { text: `There didn’t be ${any} ${p.where}`, why: 'Be se passe de did : on ajoute not après was ou were.' },
          ...(plural
            ? [{ text: `There weren’t some ${p.many} ${p.where}`, why: 'Dans la négation, « some » devient « any ».' }]
            : []),
        ],
        '.',
      ),
      hint: 'Ajoute la négation après be. Vérifie aussi le petit mot placé devant le nom.',
      steps: [
        `Repère « there ${be} » : la phrase reste au passé.`,
        `Place not juste après « ${be} ».`,
        plural ? 'Remplace « some » par « any » devant le pluriel.' : 'Garde « a » devant le nom au singulier.',
        `Écris : **${at(accepted, 0)}.**`,
      ],
    };
  }
  const accepted = (plural ? [`any ${p.many}`, `some ${p.many}`, p.many] : [`a ${p.one}`]).map(
    (group) => `${cap(be)} there ${group} ${p.where}`,
  );
  return {
    prompt: `Transforme en question (réponse attendue : oui ou non) : « ${statement} »`,
    answer: { kind: 'text', accepted: ended(accepted, '?') },
    traps: endedTraps(
      [
        {
          text: `${cap(wasFor(!plural))} there ${plural ? `any ${p.many}` : `a ${p.one}`} ${p.where}`,
          why: whyThere(plural),
        },
        { text: `Did there be ${plural ? `any ${p.many}` : `a ${p.one}`} ${p.where}`, why: 'Avec be, pas de did.' },
      ],
      '?',
    ),
    hint: 'Change l’ordre des deux premiers mots. Dans une question, regarde aussi le mot devant le nom.',
    steps: [
      `Repère les mots « there ${be} » au début.`,
      `Place « ${cap(be)} » devant there, sans did.`,
      plural
        ? 'Remplace « some » par « any », plus courant dans une question.'
        : 'Garde « a » devant le nom au singulier.',
      `Écris : **${at(accepted, 0)}?**`,
    ],
  };
}

function thereDocument(rng: Rng): QuestionDraft {
  const [one, many, none] = some(rng, PLACES.slice(0, 2).concat(PLACES.slice(5, 6)), 3) as [Place, Place, Place];
  const n = rng.pick(NUMBERS);
  const year = rng.pick(['1990', '2000', '2010'] as const);
  return {
    prompt: `Lis le dépliant sur ${year} et aujourd’hui, puis complète le texte avec be (une fois à la forme négative).`,
    figure: {
      kind: 'document',
      title: 'Our town',
      lines: [`${year}: one ${one.one}, ${n} ${many.many}, no ${none.one}.`, `Today: one ${none.one}.`],
      credit: ABOUT,
    },
    answer: {
      kind: 'cloze',
      parts: [
        `In ${year}, there `,
        ` a ${one.one}. There `,
        ` ${n} ${many.many}. There `,
        ` a ${none.one}. Today, there `,
        ` a ${none.one}.`,
      ],
      blanks: [
        { mode: 'text', accepted: ['was'] },
        { mode: 'text', accepted: ['were'] },
        { mode: 'text', accepted: ['wasn’t', 'was not'] },
        { mode: 'text', accepted: ['is', '’s'] },
      ],
    },
    hint: 'Pour chaque trou : quelle année ? combien ? Le mot « no » du dépliant devient une négation du verbe.',
    steps: [
      `Pour ${year}, mets le passé : was (une chose) ou were (plusieurs).`,
      `Pour « no ${none.one} », mets was à la forme négative.`,
      'Pour « Today », garde le présent : is.',
      'Écris : **was, were, wasn’t, is**.',
    ],
  };
}

const thereWas: Skill = {
  id: 'a6-there-was-were',
  title: 'There was et there were',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      '**There was** et **there were** veulent dire « il y avait » : there was a park, there were two shops.',
      'Pour l’**accord**, mets was devant une chose, were devant plusieurs ; au présent, **there is**, **there are**.',
      'Pour dire non : There wasn’t a park ; pour demander : Was there a park?',
    ],
    source: source(
      'accord there is / there are et (A1+) was / were',
      '« Using there is and there are » et « it and there as dummy subjects »',
    ),
    sources: ['anglais-college-2025', 'bc-there-is', 'bc-there-dummy', 'bck-past-be'],
  },
  sens: [
    sens(
      'usage',
      'Avec there, tu peux dire un nombre, par exemple combien de personnes étaient à une réunion.',
      'there-quantite',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return thereSpot(rng);
    if (level === 2) return thereMatch(rng);
    if (level === 3) return thereWrite(rng);
    if (level === 4) return thereTransform(rng);
    return thereDocument(rng);
  },
};

export const ENGLISH_BE_HAVE_CHAPTER: Chapter = {
  id: 'a6-be-preterit',
  subject: 'anglais',
  grade: '6e',
  domain: 'langue',
  title: 'Be et have',
  skills: [bePresent, have, past, thereWas],
};
