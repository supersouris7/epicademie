import type { Chapter, Level, QuestionDraft, Sens, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice } from '../build.ts';
import { at, de, shuffledOther, some } from './temps.ts';
import { FAITS } from './present-simple-faits.ts';

/**
 * Anglais 6e — « Le présent simple » (lot an-6e-01, docs/adr/0034). Programme d'anglais du collège (arrêté du
 * 5 mai 2025) ; règles et formes : British Council (voir present-simple-faits.ts : chaque fait y porte sa source
 * et sa citation). Repasse rp-an-6e-01 : explications guidées (README §3) et « sens » (README §9).
 */
const PROGRAMME = 'Programme d’anglais du collège (arrêté du 5 mai 2025), classe de 6e';
const source = (detail: string) =>
  `${PROGRAMME} — ${detail}. Règles : British Council, LearnEnglish, « Present simple » et « Questions and negatives ».`;

/** Phrase « sens » appuyée sur la citation d’un fait déjà vérifié. */
const sens = (type: Sens['type'], text: string, factId: string): Sens => {
  const fact = FAITS.find((x) => x.id === factId);
  if (!fact) throw new Error(`fait inconnu : ${factId}`);
  return { type, text, source: fact.sourceId, citation: fact.quote };
};

interface Verb {
  readonly base: string;
  /** Forme avec he, she, it. */
  readonly s: string;
  /** Orthographe fausse typique de la 3e personne (verbes en -es, -ies, play, have). */
  readonly bad?: string;
  readonly fr: string;
  readonly obj: string;
  readonly time: string;
  /** 1 : -s ; 2 : -es et play ; 3 : y → ies et have. */
  readonly tier: 1 | 2 | 3;
  /** Verbe suivi d'un complément d'objet : un seul ordre des mots possible. */
  readonly direct?: boolean;
  /** Autres verbes anglais justes quand l'enfant doit retrouver le verbe à partir du français. */
  readonly alt?: readonly string[];
}
type Extra = Partial<Pick<Verb, 'bad' | 'direct' | 'alt'>>;
const verb = (
  tier: Verb['tier'],
  forms: readonly [string, string],
  fr: string,
  rest: readonly [string, string],
  extra: Extra = {},
): Verb => ({ tier, base: forms[0], s: forms[1], fr, obj: rest[0], time: rest[1], ...extra });
const direct = { direct: true };

export const VERBS: readonly Verb[] = [
  verb(1, ['ride', 'rides'], 'faire du vélo', ['a bike', 'after school'], direct),
  verb(1, ['eat', 'eats'], 'manger des fruits', ['fruit', 'every day'], { direct: true, alt: ['have'] }),
  verb(1, ['phone', 'phones'], 'téléphoner à mamie', ['Grandma', 'on Sundays'], {
    direct: true,
    alt: ['call', 'ring'],
  }),
  verb(1, ['live', 'lives'], 'habiter un petit appartement', ['in a small flat', 'in London']),
  verb(1, ['work', 'works'], 'travailler au jardin', ['in the garden', 'every weekend']),
  verb(1, ['sleep', 'sleeps'], 'dormir huit heures', ['eight hours', 'every night']),
  verb(1, ['start', 'starts'], 'commencer l’école', ['school', 'at eight o’clock'], { alt: ['begin'] }),
  verb(1, ['come', 'comes'], 'venir au club', ['to the club', 'on Fridays']),
  verb(2, ['play', 'plays'], 'jouer au foot', ['football', 'on Saturdays'], { bad: 'plaies', direct: true }),
  verb(2, ['brush', 'brushes'], 'brosser le chien', ['the dog', 'every evening'], { bad: 'brushs', direct: true }),
  verb(2, ['finish', 'finishes'], 'finir l’école tôt', ['school', 'early on Fridays'], { bad: 'finishs' }),
  verb(2, ['go', 'goes'], 'aller au parc', ['to the park', 'after school'], { bad: 'gos' }),
  verb(2, ['do', 'does'], 'faire du judo', ['judo', 'on Wednesdays'], {
    bad: 'dos',
    direct: true,
    alt: ['practise', 'practice'],
  }),
  verb(3, ['tidy', 'tidies'], 'ranger la cuisine', ['the kitchen', 'on Sundays'], { bad: 'tidys', direct: true }),
  verb(3, ['study', 'studies'], 'étudier l’anglais', ['English', 'every day'], {
    bad: 'studys',
    direct: true,
    alt: ['learn'],
  }),
  verb(3, ['have', 'has'], 'avoir un cours de musique', ['a music lesson', 'on Mondays'], {
    bad: 'haves',
    direct: true,
  }),
];

interface Subject {
  /** En début de phrase. */
  readonly text: string;
  /** Au milieu d'une phrase (question). */
  readonly mid: string;
  readonly pronoun: 'I' | 'you' | 'he' | 'she' | 'we' | 'they';
}
const subject = (text: string, pronoun: Subject['pronoun'], mid = text): Subject => ({ text, mid, pronoun });
const THIRD: readonly Subject[] = [
  subject('Tom', 'he'),
  subject('Emir', 'he'),
  subject('Lisa', 'she'),
  subject('Ana', 'she'),
  subject('My brother', 'he', 'my brother'),
  subject('My sister', 'she', 'my sister'),
  subject('He', 'he', 'he'),
  subject('She', 'she', 'she'),
];
const PLURAL: readonly Subject[] = [
  subject('My parents', 'they', 'my parents'),
  subject('Tom and Ana', 'they'),
  subject('They', 'they', 'they'),
];
const SPEAKERS: readonly Subject[] = [subject('I', 'I'), subject('You', 'you', 'you'), subject('We', 'we', 'we')];
const OTHERS: readonly Subject[] = [...SPEAKERS, ...PLURAL];
const ALL: readonly Subject[] = [...OTHERS, ...THIRD];

const isThird = (s: Subject) => s.pronoun === 'he' || s.pronoun === 'she';
const formFor = (s: Subject, v: Verb) => (isThird(s) ? v.s : v.base);
const doFor = (s: Subject) => (isThird(s) ? 'does' : 'do');
const dontFor = (s: Subject) => (isThird(s) ? 'doesn’t' : 'don’t');
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const rest = (v: Verb) => `${v.obj} ${v.time}`;
const sentence = (s: Subject, group: string, v: Verb) => `${s.text} ${group} ${rest(v)}.`;
const question = (aux: string, s: Subject, group: string, v: Verb) => `${aux} ${s.mid} ${group} ${rest(v)}?`;
const upTo = (tier: number) => VERBS.filter((v) => v.tier <= tier);
const DIRECT = VERBS.filter((v) => v.direct);
const NOT_HAVE = VERBS.filter((v) => v.base !== 'have');
const coin = (rng: Rng) => rng.int(0, 1) === 0;
/** Éléments à ranger, cités dans leur ordre mélangé : l’énoncé reste distinct sans donner la réponse. */
const listed = (items: readonly string[]) => items.map((w) => `« ${w} »`).join(' · ');

/** Saisies acceptées : phrase avec ou sans point final. */
const dotted = (forms: readonly string[]) => forms.flatMap((f) => [f, `${f}.`]);
/** Questions avec ou sans point d’interrogation (collé ou précédé d’une espace). */
const asked = (forms: readonly string[]) => forms.flatMap((f) => [f, `${f}?`, `${f} ?`]);
/** Une erreur typique reste reconnue avec ou sans point d’interrogation. */
const askedTraps = (traps: readonly { readonly text: string; readonly why: string }[]) =>
  traps.flatMap((t) => asked([t.text]).map((text) => ({ text, why: t.why })));
/** Les deux écritures de la négation : « doesn’t » et « does not ». */
const negations = (s: Subject, after: string) => [`${dontFor(s)} ${after}`, `${doFor(s)} not ${after}`];

const WHY_BASE = 'Avec I, you, we, they (ou plusieurs personnes), le verbe garde sa base verbale, sans -s.';
const WHY_S = 'Avec he, she, it (une seule personne ou chose), le verbe prend -s ou -es.';
const whyForm = (s: Subject) => (isThird(s) ? WHY_S : WHY_BASE);
const WHY_BE = 'Au présent simple, on n’ajoute pas be (am, is, are) devant le verbe.';
const WHY_ING = 'La forme en -ing ne s’emploie pas seule : ici, il faut le présent simple.';
/** Première bulle : qui est le sujet ? */
const look = (s: Subject) =>
  isThird(s)
    ? `Regarde le sujet « ${s.text} » : c’est la 3e personne du singulier.`
    : `Regarde le sujet « ${s.text} » : ce n’est pas he, she ou it.`;
const change = (v: Verb) => `${v.base} → **${v.s}**`;
const ing = (v: Verb) => `${v.base}ing`.replace(/eing$/, 'ing');

/** Comment s'écrit la forme avec he, she, it. */
const spelling = (v: Verb) => {
  if (v.base === 'have') return `Retiens la forme irrégulière : ${change(v)}.`;
  if (v.base === 'do' || v.base === 'go') return `Retiens la forme à part : ${change(v)}.`;
  if (v.s.endsWith('ies')) return `Remplace le y par -ies : ${change(v)}.`;
  if (v.s === `${v.base}es`) return `Ajoute -es à ce verbe : ${change(v)}.`;
  return `Ajoute -s à ce verbe : ${change(v)}.`;
};
const keepBase = (v: Verb) => `Garde la base verbale, sans -s : **${v.base}**.`;
/** Piège « ajoute ou enlève le -s ». */
const swapped = (s: Subject, v: Verb) => ({ label: isThird(s) ? v.base : v.s, why: whyForm(s) });

// ——— 1. Présent simple affirmatif ———
function affirmativeSpot(rng: Rng): QuestionDraft {
  const s = rng.pick(SPEAKERS);
  const v = rng.pick(upTo(2));
  const good = sentence(s, v.base, v);
  const be = s.pronoun === 'I' ? 'am' : 'are';
  const { answer, traps } = choice(rng, good, [
    { label: sentence(s, `${be} ${v.base}`, v), why: WHY_BE },
    { label: sentence(s, ing(v), v), why: WHY_ING },
  ]);
  return {
    prompt: `Choisis la phrase affirmative juste avec « ${s.text} » (habitude : ${v.fr}).`,
    answer,
    traps,
    hint: 'Regarde ce qui suit le sujet : au présent simple, le verbe a-t-il besoin d’un autre mot ou d’une terminaison ?',
    steps: [
      'Lis la consigne : une habitude se dit au présent simple.',
      look(s),
      'Garde la base verbale juste après le sujet, sans am, are ni -ing.',
      `Choisis : **${good}**`,
    ],
  };
}

function affirmativeChoose(rng: Rng): QuestionDraft {
  const s = rng.pick(ALL);
  const v = rng.pick(upTo(2));
  const right = formFor(s, v);
  const be = s.pronoun === 'I' ? 'am' : isThird(s) ? 'is' : 'are';
  const { answer, traps } = choice(rng, right, [
    swapped(s, v),
    { label: `${be} ${v.base}`, why: WHY_BE },
    { label: ing(v), why: WHY_ING },
  ]);
  return {
    prompt: `Complète au présent simple (${v.base}) : « ${s.text} … ${rest(v)}. »`,
    answer,
    traps,
    hint: 'Cherche le sujet : est-ce une seule personne dont on parle, ou non ?',
    steps: [look(s), isThird(s) ? spelling(v) : keepBase(v), `Choisis : **${sentence(s, right, v)}**`],
  };
}

function affirmativeOrder(rng: Rng): QuestionDraft {
  const s = rng.pick(OTHERS);
  const v = rng.pick(DIRECT);
  const words = [s.text, v.base, v.obj, v.time];
  const items = shuffledOther(rng, words);
  return {
    prompt: `Remets la phrase affirmative dans l’ordre (qui, fait quoi, puis quand) : ${listed(items)}.`,
    answer: { kind: 'order', items, correct: words.map((w) => items.indexOf(w)) },
    hint: 'Cherche d’abord qui fait l’action, puis le verbe et ce qui le complète.',
    steps: [
      `Cherche qui fait l’action : « ${s.text} ».`,
      `Place ensuite le verbe « ${v.base} », puis le complément « ${v.obj} ».`,
      `Mets le moment « ${v.time} » à la fin.`,
      `Range ainsi : **${sentence(s, v.base, v)}**`,
    ],
  };
}

function affirmativeTwo(rng: Rng): QuestionDraft {
  const many = rng.pick(PLURAL);
  const one = rng.pick(THIRD.filter((s) => s.text.startsWith('My')));
  const [a, b] = some(rng, VERBS, 2) as [Verb, Verb];
  return {
    prompt: `Complète au présent simple avec « ${a.base} », puis « ${b.base} ».`,
    answer: {
      kind: 'cloze',
      parts: [`${many.text} `, ` ${rest(a)}. ${one.text} `, ` ${rest(b)}.`],
      blanks: [
        { mode: 'text', accepted: [a.base] },
        { mode: 'text', accepted: [b.s] },
      ],
    },
    hint: 'Traite chaque phrase à part : remplace son sujet par he, she ou they.',
    steps: [
      `Regarde « ${many.text} » : c’est they, donc garde la base **${a.base}**.`,
      `Remplace « ${one.text} » par ${one.pronoun} : change la fin du verbe.`,
      spelling(b),
      `Écris : **${a.base}**, puis **${b.s}**.`,
    ],
  };
}

const NAMES = {
  boys: ['Tom', 'Emir', 'Paul'],
  girls: ['Ana', 'Lisa', 'Yuna'],
} as const;
/** Deux enfants inventés : un garçon et une fille, dans un ordre variable. */
const pairOfKids = (rng: Rng) => {
  const girl = subject(rng.pick(NAMES.girls), 'she');
  const boy = subject(rng.pick(NAMES.boys), 'he');
  return rng.shuffle([girl, boy]) as [Subject, Subject];
};
const ABOUT = 'Écrit pour l’exercice.';

function affirmativeMessages(rng: Rng): QuestionDraft {
  const [a, b] = pairOfKids(rng);
  const [shared, onlyA, onlyB, extra] = some(rng, DIRECT, 4) as [Verb, Verb, Verb, Verb];
  const line = (k: Subject, own: Verb) =>
    `${k.text}: ${rng
      .shuffle([shared, own])
      .map((v) => `I ${v.base} ${rest(v)}.`)
      .join(' ')}`;
  // Le complément déjà affiché après « also » ne figure pas dans la liste : elle garde trois choix plausibles.
  const objects = rng.shuffle([shared, onlyB, extra].map((v) => rest(v)));
  return {
    prompt: `Lis les deux messages, puis complète au présent simple : l’activité commune, puis le verbe de l’activité que seul le message ${de(a.text)} annonce.`,
    figure: { kind: 'document', title: 'My week', lines: [line(a, onlyA), line(b, onlyB)], credit: ABOUT },
    answer: {
      kind: 'cloze',
      parts: [`${a.text} and ${b.text} `, ' ', `. ${a.text} also `, ` ${rest(onlyA)}.`],
      blanks: [
        { mode: 'text', accepted: [shared.base] },
        { mode: 'list', options: objects, correct: objects.indexOf(rest(shared)) },
        { mode: 'text', accepted: [onlyA.s] },
      ],
    },
    hint: 'Les deux sujets réunis valent they. Dans la seconde phrase, on ne parle que d’une personne : regarde la fin du verbe.',
    steps: [
      `Cherche la phrase écrite dans les deux messages : « I ${shared.base} ${rest(shared)} ».`,
      `Remplace les deux prénoms par they : garde la base **${shared.base}**.`,
      `Passe à ${a.pronoun} pour la phrase écrite par ${a.text} seulement : ${change(onlyA)}.`,
      `Complète : **${shared.base}**, puis **${rest(shared)}**, puis **${onlyA.s}**.`,
    ],
  };
}

const affirmative: Skill = {
  id: 'a6-present-affirmatif',
  title: 'Le présent simple à la forme affirmative',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Le **présent simple** dit une habitude ou ce qui est vrai : I play football every weekend.',
      'Après le **sujet**, on met la **base verbale** : we work, they live (sans am ni are devant).',
      'Attention : avec he, she, it, le verbe change : she works, he goes, she tidies, he has.',
    ],
    source: source('présent simple, phrases affirmatives'),
    sources: ['anglais-college-2025', 'bc-present-simple', 'bc-present-simple-a1'],
  },
  sens: [
    sens(
      'usage',
      'Le présent simple dit ce qui arrive régulièrement, comme jouer au foot chaque week-end.',
      'habitude',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return affirmativeSpot(rng);
    if (level === 2) return affirmativeChoose(rng);
    if (level === 3) return affirmativeOrder(rng);
    if (level === 4) return affirmativeTwo(rng);
    return affirmativeMessages(rng);
  },
};

// ——— 2. 3e personne du singulier ———
const thirdTraps = (v: Verb) => [
  { text: v.base, why: WHY_S },
  ...(v.bad ? [{ text: v.bad, why: `Vérifie l’orthographe. ${spelling(v)}` }] : []),
];

function thirdSpot(rng: Rng): QuestionDraft {
  const s = rng.pick(THIRD);
  const v = rng.pick(upTo(1));
  const good = sentence(s, v.s, v);
  const { answer, traps } = choice(rng, good, [
    { label: sentence(s, v.base, v), why: WHY_S },
    { label: sentence(s, ing(v), v), why: WHY_ING },
  ]);
  return {
    prompt: `Choisis la phrase juste au présent simple avec « ${s.text} » (activité : ${v.fr}).`,
    answer,
    traps,
    hint: 'Une seule personne dont on parle : regarde la fin du verbe.',
    steps: [look(s), spelling(v), `Choisis : **${good}**`],
  };
}

function thirdRecognise(rng: Rng): QuestionDraft {
  const s = rng.pick(THIRD);
  const v = rng.pick(VERBS.filter((x) => x.bad));
  const { answer, traps } = choice(rng, v.s, [
    { label: v.base, why: WHY_S },
    { label: v.bad ?? '', why: `Vérifie l’orthographe. ${spelling(v)}` },
    { label: ing(v), why: WHY_ING },
  ]);
  return {
    prompt: `Choisis la bonne forme (${v.base}) : « ${s.text} … ${rest(v)}. »`,
    answer,
    traps,
    hint: 'Deux choses à vérifier : la personne, puis l’orthographe de la fin du verbe.',
    steps: [look(s), spelling(v), `Choisis : **${sentence(s, v.s, v)}**`],
  };
}

function thirdWrite(rng: Rng, s: Subject, v: Verb): QuestionDraft {
  const right = formFor(s, v);
  return {
    prompt: `Écris le verbe « ${v.base} » au présent simple : « ${s.text} … ${rest(v)}. »`,
    answer: { kind: 'text', accepted: [right] },
    traps: isThird(s) ? thirdTraps(v) : [{ text: v.s, why: WHY_BASE }],
    hint: 'Remplace le sujet par he, she ou they. Faut-il changer la fin du verbe ? Comment ?',
    steps: [look(s), isThird(s) ? spelling(v) : keepBase(v), `Écris : **${right}**.`],
  };
}

/** Niveau 4 : verbes en -es, -ies, have ; un sujet pluriel parfois, pour ne pas ajouter -s partout. */
function thirdHard(rng: Rng): QuestionDraft {
  const s = rng.int(0, 3) === 0 ? rng.pick(PLURAL) : rng.pick(THIRD);
  return thirdWrite(rng, s, rng.pick(VERBS.filter((v) => v.tier > 1)));
}

function thirdPresent(rng: Rng): QuestionDraft {
  const kid = rng.pick(pairOfKids(rng));
  // Les phrases à compléter suivent l’ordre du message.
  const rows = rng.shuffle([
    rng.pick(VERBS.filter((v) => v.tier === 1)),
    ...some(
      rng,
      VERBS.filter((v) => v.tier > 1),
      2,
    ),
  ]);
  const He = cap(kid.pronoun);
  return {
    prompt: `Lis le message ${de(kid.text)}, puis présente ${kid.pronoun === 'he' ? 'ce garçon' : 'cette fille'} à la classe, au présent simple.`,
    figure: {
      kind: 'document',
      title: `${kid.text}’s message`,
      lines: rows.map((v) => `I ${v.base} ${rest(v)}.`),
      credit: ABOUT,
    },
    answer: {
      kind: 'cloze',
      parts: [
        `${kid.text} `,
        ` ${rest(at(rows, 0))}. ${He} `,
        ` ${rest(at(rows, 1))}. ${He} also `,
        ` ${rest(at(rows, 2))}.`,
      ],
      blanks: rows.map((v) => ({ mode: 'text' as const, accepted: [v.s] })),
    },
    hint: 'Retrouve chaque ligne grâce à la fin de la phrase. Puis passe de I à he ou she.',
    steps: [
      `Passe de I à ${kid.pronoun} : tu parles maintenant de ${kid.text}.`,
      'Mets chaque verbe à la 3e personne du singulier.',
      `Vérifie chaque forme : ${rows.map(change).join(', ')}.`,
      `Écris : **${rows.map((v) => v.s).join(', ')}**.`,
    ],
  };
}

const thirdPerson: Skill = {
  id: 'a6-present-3e-personne',
  title: 'Le présent simple avec he, she, it',
  levels: 5,
  version: 3,
  lesson: {
    memo: [
      'Avec la **3e personne du singulier** (he, she, it), ajoute -s ou -es : she works, he goes.',
      'Parfois le y devient i (he tidies), mais play donne plays.',
      'Retiens aussi : have → has, do → does.',
    ],
    source: source('présent simple, 3e personne du singulier'),
    sources: ['anglais-college-2025', 'bc-present-simple', 'bc-present-simple-a1'],
  },
  sens: [
    sens(
      'usage',
      'Pour dire ce que fait quelqu’un avec he ou she, on ajoute -s au verbe : She works in London.',
      'troisieme-s',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return thirdSpot(rng);
    if (level === 2) return thirdRecognise(rng);
    if (level === 3) return thirdWrite(rng, rng.pick(THIRD), rng.pick(upTo(1)));
    if (level === 4) return thirdHard(rng);
    return thirdPresent(rng);
  },
};

// ——— 3. Négation ———
const WHY_NOT = 'Au présent simple, « not » ne suffit pas : on emploie don’t ou doesn’t devant le verbe.';
const WHY_DONT = '« don’t » va avec I, you, we, they (ou plusieurs personnes).';
const WHY_DOESNT = '« doesn’t » va avec he, she, it (une seule personne ou chose).';
const whyAux = (s: Subject) => (isThird(s) ? WHY_DOESNT : WHY_DONT);
const auxStep = (s: Subject) =>
  isThird(s) ? 'Prends **doesn’t** : il va avec he, she, it.' : 'Prends **don’t** : il va avec I, you, we, they.';
const WHY_NO_S = 'Après don’t, doesn’t, do ou does, le verbe reste à la base : on n’y ajoute pas de -s.';

function negativeSpot(rng: Rng): QuestionDraft {
  const s = rng.pick(SPEAKERS);
  // « do » est écarté : le distracteur « I do not judo » ressemblerait à la bonne négation.
  const v = rng.pick(upTo(2).filter((x) => x.base !== 'do'));
  const good = sentence(s, `don’t ${v.base}`, v);
  const { answer, traps } = choice(rng, good, [
    { label: sentence(s, `not ${v.base}`, v), why: WHY_NOT },
    { label: sentence(s, `${v.base} not`, v), why: WHY_NOT },
  ]);
  return {
    prompt: `Choisis la phrase négative juste avec « ${s.text} » (activité : ${v.fr}).`,
    answer,
    traps,
    hint: 'En anglais, la négation du présent simple demande un petit mot de plus, avant le verbe.',
    steps: [look(s), 'Place **don’t** après le sujet, devant la base verbale.', `Choisis : **${good}**`],
  };
}

function negativeChoose(rng: Rng): QuestionDraft {
  const s = rng.pick(ALL);
  const v = rng.pick(upTo(2));
  const right = dontFor(s);
  const be = s.pronoun === 'I' ? 'am not' : isThird(s) ? 'isn’t' : 'aren’t';
  const { answer, traps } = choice(rng, right, [
    { label: isThird(s) ? 'don’t' : 'doesn’t', why: whyAux(s) },
    { label: be, why: 'La négation de be ne sert pas avec un autre verbe : il faut don’t ou doesn’t.' },
    { label: 'not', why: WHY_NOT },
  ]);
  return {
    prompt: `Complète la phrase négative : « ${s.text} … ${v.base} ${rest(v)}. »`,
    answer,
    traps,
    hint: 'Regarde le sujet : de combien de personnes parle-t-on, et lesquelles ?',
    steps: [look(s), auxStep(s), `Complète : **${sentence(s, `${right} ${v.base}`, v)}**`],
  };
}

function negativeGap(rng: Rng): QuestionDraft {
  const s = rng.pick(ALL);
  const v = rng.pick(NOT_HAVE);
  const accepted = negations(s, v.base);
  const wrongAux = isThird(s) ? 'don’t' : 'doesn’t';
  return {
    prompt: `Mets à la forme négative, avec don’t ou doesn’t : « ${sentence(s, formFor(s, v), v)} » → « ${s.text} … ${rest(v)}. »`,
    answer: { kind: 'text', accepted },
    traps: [
      { text: `${wrongAux} ${v.base}`, why: whyAux(s) },
      { text: `${dontFor(s)} ${v.s}`, why: WHY_NO_S },
      { text: `not ${v.base}`, why: WHY_NOT },
    ],
    hint: 'Il faut deux éléments : le petit mot de la négation qui va avec le sujet, puis le verbe.',
    steps: [look(s), auxStep(s), keepBase(v), `Écris : **${at(accepted, 0)}**.`],
  };
}

function negativeWrite(rng: Rng): QuestionDraft {
  const s = rng.pick([...THIRD, ...PLURAL]);
  const v = rng.pick(VERBS);
  const have = v.base === 'have';
  const groups = [
    ...negations(s, v.base),
    // Avec have, les formes sans do, avec ou sans got, sont aussi correctes (British Council).
    ...(have ? (isThird(s) ? ['hasn’t', 'has not'] : ['haven’t', 'have not']).flatMap((f) => [f, `${f} got`]) : []),
  ];
  const full = (group: string) => `${s.text} ${group} ${rest(v)}`;
  return {
    prompt: `Écris toute la phrase à la forme négative, avec don’t ou doesn’t : « ${sentence(s, formFor(s, v), v)} »`,
    answer: { kind: 'text', accepted: dotted(groups.map(full)) },
    // La saisie sans point final reçoit la même explication.
    traps: [
      { text: full(`${isThird(s) ? 'don’t' : 'doesn’t'} ${v.base}`), why: whyAux(s) },
      { text: full(`${dontFor(s)} ${v.s}`), why: WHY_NO_S },
      { text: full(`not ${formFor(s, v)}`), why: WHY_NOT },
    ].flatMap((t) => dotted([t.text]).map((text) => ({ text, why: t.why }))),
    hint: 'Garde le sujet et la fin de la phrase. Entre les deux : la négation, puis le verbe sans -s.',
    steps: [look(s), auxStep(s), keepBase(v), `Écris : **${full(at(groups, 0))}.**`],
  };
}

function negativeSurvey(rng: Rng): QuestionDraft {
  const columns = pairOfKids(rng);
  // L’enfant qui dit yes est tiré au sort, à part de l’ordre des colonnes.
  const [a, b] = rng.shuffle(columns) as [Subject, Subject];
  const [one, none, all] = some(rng, NOT_HAVE, 3) as [Verb, Verb, Verb];
  const yesKids: ReadonlyMap<Verb, readonly Subject[]> = new Map([
    [one, [a]],
    [none, []],
    [all, [a, b]],
  ]);
  const row = (v: Verb) =>
    `${v.base} ${rest(v)} — ${columns.map((k) => `${k.text}: ${yesKids.get(v)?.includes(k) ? 'yes' : 'no'}`).join(' — ')}`;
  const lines = rng.shuffle([one, none, all].map(row));
  const no = negations(b, one.base);
  const both = ['don’t', 'do not'].map((n) => `${n} ${none.base}`);
  // L’ordre des trois phrases change d’une fois à l’autre.
  const asks = rng.shuffle([
    { about: `sur ${a.text}`, start: `${a.text} `, v: one, accepted: [one.s] },
    { about: `sur ${b.text}`, start: `${b.text} `, v: one, accepted: no },
    { about: 'sur les deux enfants', start: `${a.text} and ${b.text} `, v: none, accepted: both },
  ]);
  const [x, y, z] = asks as [(typeof asks)[number], (typeof asks)[number], (typeof asks)[number]];
  return {
    prompt: `Lis l’enquête (yes = oui, no = non). Complète au présent simple la phrase ${x.about}, puis ${y.about}, puis ${z.about}. Pour dire non : don’t ou doesn’t.`,
    figure: { kind: 'document', title: 'Class survey', lines, credit: ABOUT },
    answer: {
      kind: 'cloze',
      parts: [x.start, ` ${rest(x.v)}. ${y.start}`, ` ${rest(y.v)}. ${z.start}`, ` ${rest(z.v)}.`],
      blanks: asks.map((q) => ({ mode: 'text' as const, accepted: q.accepted })),
    },
    hint: 'Pour chaque trou : lis la bonne ligne, yes ou no, puis compte les personnes du sujet.',
    steps: [
      `Cherche la ligne « ${one.base} » : ${a.text} dit yes, ${b.text} dit no.`,
      `Écris **${one.s}** pour ${a.text}, puis **${at(no, 0)}** pour ${b.text}.`,
      `Cherche la ligne « ${none.base} » : les deux disent no, donc **${at(both, 0)}**.`,
      `Écris dans l’ordre : **${asks.map((q) => q.accepted[0]).join(', ')}**.`,
    ],
  };
}

const negative: Skill = {
  id: 'a6-present-negation',
  title: 'La négation : don’t et doesn’t',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'La **négation** au présent simple utilise un **auxiliaire** : **don’t** (do not) avec I, you, we, they.',
      'Avec he, she, it : **doesn’t** (does not). Le verbe reste à la base : she doesn’t live here.',
    ],
    source: source('présent simple, phrases négatives'),
    sources: ['anglais-college-2025', 'bc-present-simple', 'bc-questions-negatives', 'bc-have-got'],
  },
  sens: [
    sens(
      'savais-tu',
      'En anglais, « don’t » est la forme courte de « do not » : I don’t like football.',
      'negation-contraction',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return negativeSpot(rng);
    if (level === 2) return negativeChoose(rng);
    if (level === 3) return negativeGap(rng);
    if (level === 4) return negativeWrite(rng);
    return negativeSurvey(rng);
  },
};

// ——— 4. Questions avec do et does ———
const WHY_DO = '« Do » ouvre la question avec I, you, we, they (ou plusieurs personnes).';
const WHY_DOES = '« Does » ouvre la question avec he, she, it (une seule personne ou chose).';
const whyDo = (s: Subject) => (isThird(s) ? WHY_DOES : WHY_DO);
const goesWith = (s: Subject) => (isThird(s) ? 'il va avec he, she, it' : 'il va avec I, you, we, they');
const doStep = (s: Subject) => `Commence par **${cap(doFor(s))}** : ${goesWith(s)}.`;
const WHY_INVERT = 'Au présent simple, on ne déplace pas le verbe devant le sujet : on commence par Do ou Does.';
const ASKABLE: readonly Subject[] = [subject('You', 'you', 'you'), ...THIRD.slice(0, 6), ...PLURAL.slice(0, 2)];

function questionSpot(rng: Rng): QuestionDraft {
  const s = rng.pick(ASKABLE);
  const v = rng.pick(upTo(2).filter((x) => x.base !== 'do'));
  const aux = cap(doFor(s));
  const good = question(aux, s, v.base, v);
  const { answer, traps } = choice(rng, good, [
    { label: question(cap(v.base), s, '', v).replace('  ', ' '), why: WHY_INVERT },
    { label: question(isThird(s) ? 'Do' : 'Does', s, v.base, v), why: whyDo(s) },
  ]);
  return {
    prompt: `Choisis la question juste à propos de « ${s.mid} » (activité : ${v.fr}).`,
    answer,
    traps,
    hint: 'Une question commence par un petit mot qui dépend du sujet ; le verbe vient après le sujet.',
    steps: [look(s), doStep(s), 'Place ensuite le sujet, puis la base verbale.', `Choisis : **${good}**`],
  };
}

const ANSWERERS: readonly { readonly s: Subject; readonly reply: string }[] = [
  { s: subject('You', 'you', 'you'), reply: 'Yes, I do.' },
  { s: subject('Tom', 'he'), reply: 'Yes, he does.' },
  { s: subject('Lisa', 'she'), reply: 'Yes, she does.' },
  { s: subject('My parents', 'they', 'your parents'), reply: 'Yes, they do.' },
];

function questionRecognise(rng: Rng): QuestionDraft {
  if (coin(rng)) {
    const people = some(rng, ANSWERERS, 3);
    const verbs = some(rng, upTo(2), 3);
    const left = people.map((p, i) => question(cap(doFor(p.s)), p.s, at(verbs, i).base, at(verbs, i)));
    const right = shuffledOther(
      rng,
      people.map((p) => p.reply),
    );
    return {
      prompt: `Associe chaque question à sa réponse courte : ${left.join(' ')}`,
      answer: { kind: 'match', left, right, pairs: people.map((p) => right.indexOf(p.reply)) },
      hint: 'Qui répond, ou de qui parle-t-on ? La réponse reprend ce sujet sous forme de pronom.',
      steps: [
        'Regarde le sujet de chaque question.',
        `Trouve le pronom de réponse : ${people.map((p) => `${p.s.mid} → ${p.reply.split(' ')[1]}`).join(', ')}.`,
        'Garde ensuite do ou does, comme dans la question.',
        `Associe : **${people.map((p) => `${p.s.mid} → ${p.reply.replace(/\.$/, '')}`).join(' ; ')}**`,
      ],
    };
  }
  const s = rng.pick(ASKABLE);
  const v = rng.pick(upTo(2));
  const right = cap(doFor(s));
  const { answer, traps } = choice(rng, right, [
    { label: isThird(s) ? 'Do' : 'Does', why: whyDo(s) },
    { label: 'Is', why: '« Is » vient de be : avec un autre verbe, la question prend Do ou Does.' },
    { label: 'Are', why: '« Are » vient de be : avec un autre verbe, la question prend Do ou Does.' },
  ]);
  return {
    prompt: `Complète la question : « … ${s.mid} ${v.base} ${rest(v)}? »`,
    answer,
    traps,
    hint: 'Regarde le sujet, placé juste après le trou, et le verbe qui suit.',
    steps: [look(s), doStep(s), `Complète : **${question(right, s, v.base, v)}**`],
  };
}

function questionOrder(rng: Rng): QuestionDraft {
  const s = rng.pick(ASKABLE);
  // « do » est écarté : il ferait doublon avec « Do » parmi les mots à ranger.
  // « phone » aussi : « Does Grandma phone my sister…? » serait une seconde question juste.
  const v = rng.pick(DIRECT.filter((x) => x.base !== 'do' && x.base !== 'phone'));
  const words = [cap(doFor(s)), s.mid, v.base, v.obj, v.time];
  const items = shuffledOther(rng, words);
  return {
    prompt: `Remets la question dans l’ordre : ${listed(items)}.`,
    answer: { kind: 'order', items, correct: words.map((w) => items.indexOf(w)) },
    hint: 'Après le premier petit mot, demande-toi : qui ? fait quoi ?',
    steps: [
      doStep(s),
      `Place ensuite le sujet « ${s.mid} », puis le verbe « ${v.base} ».`,
      `Ajoute le complément « ${v.obj} », puis le moment « ${v.time} ».`,
      `Range ainsi : **${question(cap(doFor(s)), s, v.base, v)}**`,
    ],
  };
}

/** Question avec un mot interrogatif : le complément demandé disparaît de la question. */
const WH: readonly {
  readonly base: string;
  /** Écritures justes du mot interrogatif ; la première est celle de la consigne. */
  readonly whs: readonly [string, ...string[]];
  /** Fins de question justes ; la première est la plus complète. */
  readonly keeps: readonly [string, ...string[]];
  readonly asks: string;
}[] = [
  { base: 'live', whs: ['Where'], keeps: [''], asks: 'le lieu' },
  { base: 'go', whs: ['Where'], keeps: [' after school', ''], asks: 'le lieu' },
  { base: 'start', whs: ['What time', 'At what time'], keeps: [' school'], asks: 'l’heure' },
];

/** « My brother… » : la question posée à la personne qui parle (« your brother ») est aussi correcte. */
const mids = (s: Subject): readonly Subject[] =>
  s.mid.startsWith('my ') ? [s, { ...s, mid: s.mid.replace('my ', 'your ') }] : [s];

function questionWh(rng: Rng): QuestionDraft {
  const s = rng.pick([...THIRD.slice(0, 6), ...PLURAL]);
  const w = rng.pick(WH);
  const v = VERBS.find((x) => x.base === w.base) ?? at(VERBS, 0);
  const statement = w.base === 'live' ? `${s.text} ${formFor(s, v)} in London.` : sentence(s, formFor(s, v), v);
  const [wh] = w.whs;
  /** Toutes les écritures d’une question : mot interrogatif et fin de phrase. */
  const build = (to: Subject, aux: string, form: string) =>
    w.whs.flatMap((start) => w.keeps.map((keep) => `${start} ${aux} ${to.mid} ${form}${keep}`));
  const wrong = (texts: readonly string[], why: string) => texts.map((text) => ({ text, why }));
  const good = at(build(s, doFor(s), v.base), 0);
  return {
    prompt: `Pose la question avec « ${wh} » pour demander ${w.asks} : « ${statement} »`,
    answer: { kind: 'text', accepted: asked(mids(s).flatMap((to) => build(to, doFor(s), v.base))) },
    traps: askedTraps(
      mids(s).flatMap((to) => [
        ...wrong(build(to, isThird(s) ? 'do' : 'does', v.base), whyDo(s)),
        ...wrong(build(to, doFor(s), v.s), WHY_NO_S),
        ...wrong(
          w.keeps.map((keep) => `${wh} ${to.mid} ${formFor(s, v)}${keep}`),
          'Après le mot interrogatif, il faut do ou does.',
        ),
      ]),
    ),
    hint: 'Ordre : le mot interrogatif, le petit mot de la question, le sujet, puis le verbe.',
    steps: [
      `Place le mot interrogatif **${wh}** en premier.`,
      `Mets ensuite **${doFor(s)}** : ${goesWith(s)}.`,
      `Ajoute le sujet, puis la base verbale « ${v.base} ».`,
      `Écris : **${good}?**`,
    ],
  };
}

function questionTransform(rng: Rng): QuestionDraft {
  if (rng.int(0, 2) === 0) return questionWh(rng);
  const s = rng.pick([...THIRD, ...PLURAL]);
  const v = rng.pick(VERBS);
  const build = (to: Subject, aux: string, form: string) => `${aux} ${to.mid} ${form} ${rest(v)}`;
  const good = build(s, cap(doFor(s)), v.base);
  // Avec have, la question sans do est aussi correcte (British Council, « Questions and negatives »).
  const accepted = mids(s).flatMap((to) => [
    build(to, cap(doFor(s)), v.base),
    ...(v.base === 'have'
      ? ['', 'got '].map((got) => `${isThird(s) ? 'Has' : 'Have'} ${to.mid} ${got}${rest(v)}`)
      : []),
  ]);
  return {
    prompt: `Transforme en question (réponse attendue : oui ou non) : « ${sentence(s, formFor(s, v), v)} »`,
    answer: { kind: 'text', accepted: asked(accepted) },
    traps: askedTraps(
      mids(s)
        .flatMap((to) => [
          { text: build(to, isThird(s) ? 'Do' : 'Does', v.base), why: whyDo(s) },
          { text: build(to, cap(doFor(s)), v.s), why: WHY_NO_S },
          { text: `${cap(formFor(s, v))} ${to.mid} ${rest(v)}`, why: WHY_INVERT },
        ])
        .filter((t) => v.base !== 'have' || t.why !== WHY_INVERT),
    ),
    hint: 'Commence par le petit mot qui va avec le sujet, puis vérifie la fin du verbe.',
    steps: [look(s), doStep(s), `Ajoute le sujet, puis la base verbale « ${v.base} ».`, `Écris : **${good}?**`],
  };
}

function questionInterview(rng: Rng): QuestionDraft {
  const [kid, mate] = pairOfKids(rng);
  const [yes, no, extra] = some(rng, NOT_HAVE, 3) as [Verb, Verb, Verb];
  const says = (v: Verb, does: boolean) => `I ${does ? '' : 'don’t '}${v.base} ${rest(v)}.`;
  const message = (k: Subject, parts: readonly string[]) => `${k.text}: ${rng.shuffle(parts).join(' ')}`;
  // L’autre enfant dit le contraire : il faut lire le bon message.
  const lines = rng.shuffle([
    message(kid, [says(yes, true), says(no, false), says(extra, true)]),
    message(mate, [says(yes, false), says(no, true)]),
  ]);
  const rows = rng.shuffle([
    { v: yes, does: true },
    { v: no, does: false },
  ]);
  const [first, second] = rows as [(typeof rows)[number], (typeof rows)[number]];
  const word = (does: boolean) => (does ? 'Yes' : 'No');
  const reply = (does: boolean) => (does ? ['does'] : ['doesn’t', 'does not']);
  const answerList = (does: boolean) => ({ mode: 'list' as const, options: ['Yes', 'No'], correct: does ? 0 : 1 });
  const He = kid.pronoun;
  return {
    prompt: `Lis les messages. Tu poses deux questions sur ${kid.text} : d’abord sur « ${first.v.fr} », puis sur « ${second.v.fr} ». Complète les questions et les réponses courtes.`,
    figure: { kind: 'document', title: 'About us', lines, credit: ABOUT },
    answer: {
      kind: 'cloze',
      parts: [
        '« ',
        ` ${kid.text} ${first.v.base} ${rest(first.v)}? » « `,
        `, ${He} `,
        '. » « ',
        ` ${kid.text} `,
        ` ${rest(second.v)}? » « `,
        `, ${He} `,
        '. »',
      ],
      blanks: [
        { mode: 'text', accepted: ['Does'] },
        answerList(first.does),
        { mode: 'text', accepted: reply(first.does) },
        { mode: 'text', accepted: ['Does'] },
        { mode: 'text', accepted: [second.v.base, ...(second.v.alt ?? [])] },
        answerList(second.does),
        { mode: 'text', accepted: reply(second.does) },
      ],
    },
    hint: `Lis seulement le message ${de(kid.text)}. La réponse courte reprend le petit mot de la question, pas le verbe.`,
    steps: [
      `Commence chaque question par **Does** : tu parles d’une seule personne.`,
      `Écris ensuite la base du verbe : « ${second.v.fr} » se dit **${second.v.base}**.`,
      `Cherche chez ${kid.text} : « don’t » donne No, doesn’t ; sinon Yes, does.`,
      `Complète : **Does, ${word(first.does)}, ${reply(first.does)[0]} ; Does, ${second.v.base}, ${word(second.does)}, ${reply(second.does)[0]}**`,
    ],
  };
}

const questions: Skill = {
  id: 'a6-present-questions',
  title: 'Les questions avec do et does',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Question : **Do** (ou **Does** avec he, she, it), le **sujet**, la **base verbale** : Does he speak English?',
      'La **réponse courte** reprend le même petit mot, comme dans « Yes, he does ».',
      'Place le **mot interrogatif** (where, what time) avant do ou does.',
    ],
    source: source('présent simple, phrases interrogatives'),
    sources: [
      'anglais-college-2025',
      'bc-present-simple',
      'bc-present-simple-a1',
      'bc-questions-negatives',
      'bc-have-got',
    ],
  },
  sens: [
    sens(
      'usage',
      'Avec « do », tu peux demander à un camarade ce qu’il aime faire pendant son temps libre.',
      'programme-poser-questions',
    ),
  ],
  generate: (rng, level: Level): QuestionDraft => {
    if (level === 1) return questionSpot(rng);
    if (level === 2) return questionRecognise(rng);
    if (level === 3) return questionOrder(rng);
    if (level === 4) return questionTransform(rng);
    return questionInterview(rng);
  },
};

export const ENGLISH_PRESENT_SIMPLE_CHAPTER: Chapter = {
  id: 'a6-present-simple',
  subject: 'anglais',
  grade: '6e',
  domain: 'langue',
  title: 'Le présent simple',
  skills: [affirmative, thirdPerson, negative, questions],
};
