import type { Chapter, QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice } from '../build.ts';
import { guided } from './famille.ts';
import { FARM, HOBBIES, PETS, SPORTS, WILD } from './gouts-faits.ts';
import type { Word } from './temps-faits.ts';
import { at, pairs, pickEnglish, shuffledOther, some, understand, write } from './temps.ts';

/**
 * Anglais CM1 — « Goûts et capacités » (lot an-cm1-05, repassé : docs/adr/0034). Programme : langues vivantes,
 * cours moyen première année (arrêté du 26 février 2026 : goûts, capacité, loisirs, animaux, réponses courtes). Mots et règles :
 * British Council (voir gouts-faits.ts : chaque fait y porte sa source et sa citation).
 */
const PROGRAMME =
  'Programme de langues vivantes, cours moyen première année (arrêté du 26 février 2026, BO n° 12, annexe 2)';
const source = (detail: string) => `${PROGRAMME} — goûts, capacité, loisirs, réponses courtes. ${detail}`;

/** « de » élidé devant un prénom qui commence par une voyelle. */
const de = (name: string) => (/^[AEIOU]/.test(name) ? `d’${name}` : `de ${name}`);
/** « que » élidé devant un prénom qui commence par une voyelle. */
const que = (name: string) => (/^[AEIOU]/.test(name) ? `qu’${name}` : `que ${name}`);
/** Réponses avec ou sans point final ; le point d’exclamation est juste aussi. */
const full = (forms: readonly string[]) => forms.flatMap((f) => [f, `${f}.`, `${f}!`, `${f} !`]);
const yesNo = (yes: boolean) => (yes ? 'oui' : 'non');

interface Kid {
  readonly name: string;
  readonly he: 'he' | 'she';
}
const KIDS: readonly Kid[] = [
  { name: 'Ana', he: 'she' },
  { name: 'Yuna', he: 'she' },
  { name: 'Lisa', he: 'she' },
  { name: 'Emir', he: 'he' },
  { name: 'Paul', he: 'he' },
  { name: 'Tom', he: 'he' },
];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const otherPronoun = (k: Kid) => (k.he === 'he' ? 'She' : 'He');
/** Le prénom ne suffit pas à choisir « he » ou « she » : l’énoncé le dit. */
const gender = (k: Kid) => `${k.name} est ${k.he === 'he' ? 'un garçon' : 'une fille'}.`;
const PRONOUN_HINT = 'Un garçon : « he ». Une fille : « she ».';

// ——— 1. I like / I don't like ———

/** Choses que l’on aime ou non (mots des exemples du British Council). */
const LIKED: readonly { readonly en: string; readonly fr: string }[] = [
  { en: 'apples', fr: 'les pommes' },
  { en: 'bananas', fr: 'les bananes' },
  { en: 'chocolate', fr: 'le chocolat' },
  { en: 'cats', fr: 'les chats' },
  { en: 'snakes', fr: 'les serpents' },
  { en: 'vegetables', fr: 'les légumes' },
  { en: 'flowers', fr: 'les fleurs' },
];
const SUBJECTS: readonly {
  readonly en: string;
  readonly third: boolean;
  readonly yes: string;
  readonly no: string;
}[] = [
  { en: 'I', third: false, yes: 'J’aime', no: 'Je n’aime pas' },
  { en: 'We', third: false, yes: 'Nous aimons', no: 'Nous n’aimons pas' },
  { en: 'They', third: false, yes: 'Ils aiment', no: 'Ils n’aiment pas' },
  { en: 'He', third: true, yes: 'Il aime', no: 'Il n’aime pas' },
  { en: 'She', third: true, yes: 'Elle aime', no: 'Elle n’aime pas' },
];
const verb = (third: boolean, yes: boolean) => {
  if (yes) return third ? 'likes' : 'like';
  return third ? 'doesn’t like' : 'don’t like';
};
const longForm = (v: string) => v.replace('doesn’t', 'does not').replace('don’t', 'do not');
const whyVerb = (third: boolean) =>
  third
    ? 'Avec he ou she, on dit « likes » ou « doesn’t like ».'
    : 'Avec I, we, they, on dit « like » ou « don’t like ».';

/** Niveaux 1 et 2 : choisir la bonne phrase ou le bon verbe. */
function likeChoice(rng: Rng, level: 1 | 2): QuestionDraft {
  const yes = rng.int(0, 1) === 0;
  const thing = rng.pick(LIKED);
  if (level === 1) {
    const good = `I ${verb(false, yes)} ${thing.en}.`;
    const { answer, traps } = choice(rng, good, [
      {
        label: `I ${verb(false, !yes)} ${thing.en}.`,
        why: yes ? '« don’t » veut dire non : ici, on aime.' : 'Il manque « don’t » : ici, on n’aime pas.',
      },
      { label: `I’ve got ${thing.en}.`, why: '« I’ve got » veut dire « j’ai ». Ici, on parle d’un goût.' },
    ]);
    return {
      prompt: `Comment dis-tu : « ${yes ? 'J’aime' : 'Je n’aime pas'} ${thing.fr} » ?`,
      answer,
      traps,
      hint: 'Cherche le verbe « aimer ». Y a-t-il un « non » dans la phrase en français ?',
      steps: [
        'Cherche le verbe « aimer » : c’est « like ».',
        yes ? 'Regarde la phrase française : elle dit oui.' : 'Regarde « ne… pas » : ajoute « don’t » devant « like ».',
        `Choisis **${good}**`,
      ],
    };
  }
  const s = rng.pick(SUBJECTS);
  const good = verb(s.third, yes);
  const { answer, traps } = choice(rng, good, [
    { label: verb(!s.third, yes), why: whyVerb(s.third) },
    {
      label: verb(s.third, !yes),
      why: yes
        ? 'La phrase en français dit qu’on aime : pas de « don’t » ni de « doesn’t ».'
        : 'La phrase en français dit non.',
    },
    { label: verb(!s.third, !yes), why: `${whyVerb(s.third)} Regarde aussi s’il y a un « non ».` },
  ]);
  return {
    prompt: `Complète : « ${s.en} … ${thing.en}. » (${yes ? s.yes : s.no} ${thing.fr}.)`,
    answer,
    traps,
    hint: 'Deux questions : de qui parle-t-on ? Et est-ce oui ou non ?',
    steps: [
      `Regarde qui est devant : « ${s.en} ».`,
      s.third
        ? `Avec « ${s.en} », prends « likes » ou « doesn’t like ».`
        : `Avec « ${s.en} », prends « like » ou « don’t like ».`,
      `Regarde le français : la phrase dit ${yesNo(yes)}.`,
      `Choisis **${good}**`,
    ],
  };
}

/** Niveau 3 : écrire la phrase (I, we, they). */
function likeWrite(rng: Rng): QuestionDraft {
  const s = rng.pick(SUBJECTS.filter((x) => !x.third));
  const yes = rng.int(0, 1) === 0;
  const thing = rng.pick(LIKED);
  const v = verb(false, yes);
  const good = `${s.en} ${v} ${thing.en}`;
  return {
    prompt: `Écris en anglais, avec « like » et « ${thing.en} » : « ${yes ? s.yes : s.no} ${thing.fr}. »`,
    answer: { kind: 'text', accepted: full(yes ? [good] : [good, `${s.en} ${longForm(v)} ${thing.en}`]) },
    traps: [
      { text: `${s.en} ${verb(false, !yes)} ${thing.en}.`, why: 'Attention : oui et non sont inversés.' },
      { text: `${s.en} ${verb(true, yes)} ${thing.en}.`, why: whyVerb(false) },
      yes
        ? { text: `${s.en} like the ${thing.en}.`, why: 'Pour parler d’un goût en général, pas de « the ».' }
        : { text: `${s.en} not like ${thing.en}.`, why: 'Pour dire non, il faut « don’t » devant « like ».' },
    ],
    hint: 'Écris qui, puis le verbe, puis la chose. Si c’est non, pense à « don’t ».',
    steps: [
      `Commence par la personne : « ${s.en} ».`,
      yes ? 'Ajoute « like » : la phrase dit oui.' : 'Ajoute « don’t like » : la phrase dit non.',
      `Termine avec « ${thing.en} », sans « the ».`,
      `Écris **${good}.**`,
    ],
  };
}

/** Niveau 4 : he et she (négation, question à remettre en ordre, like + -ing). */
function likeThird(rng: Rng): QuestionDraft {
  const form = rng.int(0, 2);
  const s = rng.pick(SUBJECTS.filter((x) => x.third));
  const he = s.en.toLowerCase();
  const thing = rng.pick(LIKED);
  if (form === 0) {
    const good = `${s.en} doesn’t like ${thing.en}`;
    return {
      prompt: `Transforme la phrase pour dire « ${s.no} ${thing.fr} » : « ${s.en} likes ${thing.en}. »`,
      answer: { kind: 'text', accepted: full([good, `${s.en} does not like ${thing.en}`]) },
      traps: [
        { text: `${s.en} don’t like ${thing.en}.`, why: whyVerb(true) },
        { text: `${s.en} doesn’t likes ${thing.en}.`, why: 'Après « doesn’t », « like » perd son s.' },
        { text: `${s.en} not likes ${thing.en}.`, why: 'Il faut « doesn’t » pour dire non.' },
      ],
      hint: 'Un petit mot de la famille de « do » vient devant. Que devient le s de « likes » ?',
      steps: [
        `Garde la personne : « ${s.en} ».`,
        'Place « doesn’t » juste après elle.',
        'Enlève le s de « likes » : il reste « like ».',
        `Écris **${good}.**`,
      ],
    };
  }
  if (form === 1) {
    const right = ['Does', he, 'like', thing.en];
    const items = shuffledOther(rng, right);
    return {
      prompt: `Remets les mots dans l’ordre pour poser une question : ${items.join(' / ')} ?`,
      answer: { kind: 'order', items, correct: right.map((x) => items.indexOf(x)) },
      hint: 'La question commence par le petit mot « Does », puis la personne.',
      steps: [
        'Commence la question par « Does ».',
        `Place ensuite la personne : « ${he} ».`,
        `Ajoute « like », puis « ${thing.en} ».`,
        `Range ainsi : **${right.join(' ')}?**`,
      ],
    };
  }
  const [ing, frIng] = rng.pick([
    ['swimming', 'nager'],
    ['reading', 'lire'],
    ['cooking', 'cuisiner'],
    ['painting', 'peindre'],
    ['dancing', 'danser'],
  ] as const);
  const good = `${s.en} likes ${ing}`;
  const base = ing === 'swimming' ? 'swim' : ing === 'dancing' ? 'dance' : ing.replace(/ing$/, '');
  return {
    prompt: `Écris en anglais, avec « ${ing} » : « ${s.yes} ${frIng}. »`,
    answer: { kind: 'text', accepted: full([good]) },
    traps: [
      { text: `${s.en} like ${ing}.`, why: whyVerb(true) },
      { text: `${s.en} likes ${base}.`, why: `Après « likes », le verbe prend -ing : « ${ing} ».` },
      { text: `${s.en} ${ing}.`, why: 'Il manque le verbe « aimer » : « likes ».' },
    ],
    hint: 'Qui ? Puis le verbe « aimer » (pense au s). Puis le mot en -ing.',
    steps: [
      `Commence par la personne : « ${s.en} ».`,
      'Ajoute « likes », avec un s.',
      `Termine avec l’activité en -ing : « ${ing} ».`,
      `Écris **${good}.**`,
    ],
  };
}

/** Niveau 5 : lire deux messages, répondre par une réponse courte. */
function likeRead(rng: Rng): QuestionDraft {
  const [kid, mate] = some(rng, KIDS, 2) as [Kid, Kid];
  const [a, b] = some(rng, LIKED, 2) as [(typeof LIKED)[number], (typeof LIKED)[number]];
  const yes = rng.int(0, 1) === 0;
  const liked = yes ? a : b;
  const disliked = yes ? b : a;
  // Le camarade pense le contraire : il faut lire la bonne ligne.
  const lines = rng.shuffle([
    `${kid.name}: I like ${liked.en}. I don’t like ${disliked.en}.`,
    `${mate.name}: I like ${disliked.en}. I don’t like ${liked.en}.`,
  ]);
  const good = yes ? `Yes, ${kid.he} does` : `No, ${kid.he} doesn’t`;
  // Le prénom à la place du pronom donne aussi une réponse courte juste.
  const forms = [kid.he, kid.name].flatMap((who) =>
    (yes ? [`${who} does`] : [`${who} doesn’t`, `${who} does not`]).flatMap((end) => [
      `${yes ? 'Yes' : 'No'}, ${end}`,
      `${yes ? 'Yes' : 'No'} ${end}`,
    ]),
  );
  const other = otherPronoun(kid).toLowerCase();
  return {
    prompt: `Lis les messages. ${gender(kid)} Réponds en anglais par une réponse courte : « Does ${kid.name} like ${a.en}? »`,
    figure: { kind: 'document', title: 'My likes', lines, credit: 'Écrit pour l’exercice.' },
    answer: { kind: 'text', accepted: full(forms) },
    traps: [
      {
        text: yes ? `No, ${kid.he} doesn’t.` : `Yes, ${kid.he} does.`,
        why: `Lis la ligne ${de(kid.name)}, pas celle ${de(mate.name)}.`,
      },
      {
        text: yes ? `Yes, ${kid.he} likes.` : `No, ${kid.he} don’t.`,
        why: 'La question commence par « Does » : réponds avec « does » ou « doesn’t ».',
      },
      { text: yes ? `Yes, ${other} does.` : `No, ${other} doesn’t.`, why: `Pour ${kid.name}, on dit « ${kid.he} ».` },
      {
        text: yes ? 'Yes' : 'No',
        why: `Fais une réponse courte complète : Yes ou No, « ${kid.he} », puis does ou doesn’t.`,
      },
    ],
    hint: `Trouve la ligne ${de(kid.name)}. Cherche « ${a.en} » : y a-t-il « don’t » devant « like » ? ${PRONOUN_HINT}`,
    steps: [
      `Lis la ligne ${de(kid.name)} et cherche « ${a.en} ».`,
      `Repère la phrase : « I ${yes ? 'like' : 'don’t like'} ${a.en}. »`,
      `Réponds avec « ${kid.he} », puis « ${yes ? 'does' : 'doesn’t'} ».`,
      `Écris **${good}.**`,
    ],
  };
}

const like: Skill = {
  id: 'acm1-like',
  title: 'I like / I don’t like',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      '**Like** veut dire « aimer » : I like apples ; pour dire non : I **don’t like** snakes.',
      'Avec he ou she, dis **likes** ou **doesn’t like** ; après like, une activité prend -ing : I like swimming.',
      'À la question “Do you like bananas?”, réponds “Yes, I do” ; si elle commence par Does, réponds avec does ou doesn’t.',
    ],
    source: source('Règles : British Council, LearnEnglish Kids, « Like and don’t like » et « Like + ing ».'),
    sources: ['lve-cm-2026', 'bck-like', 'bck-like-ing'],
  },
  sens: [
    {
      type: 'usage',
      text: 'Tu peux interroger en anglais un assistant de langue sur ses goûts et ses loisirs.',
      source: 'lve-c2-2026',
      citation:
        'Lors d’une interview par deux élèves de l’assistant de langue portant sur ses gouts et ses loisirs, un élève A lui pose des questions',
    },
  ],
  generate: (rng, level): QuestionDraft => {
    if (level === 1 || level === 2) return likeChoice(rng, level);
    if (level === 3) return likeWrite(rng);
    if (level === 4) return likeThird(rng);
    return likeRead(rng);
  },
};

// ——— 2. Can / can't ———

/** Actions tirées des exemples du British Council ; `fr` : « sait + infinitif ». */
interface Action {
  readonly en: string;
  readonly fr: string;
  /** L’activité en -ing, après « I like ». */
  readonly ing?: string;
  /** Autres façons justes d’écrire l’action. */
  readonly alt?: readonly string[];
}
const ACTIONS: readonly Action[] = [
  { en: 'swim', ing: 'swimming', fr: 'nager' },
  { en: 'dance', ing: 'dancing', fr: 'danser' },
  { en: 'ride a bike', ing: 'riding a bike', fr: 'faire du vélo', alt: ['ride a bicycle', 'cycle'] },
  { en: 'speak English', ing: 'speaking English', fr: 'parler anglais' },
  { en: 'play the guitar', fr: 'jouer de la guitare', alt: ['play guitar'] },
  { en: 'play the piano', fr: 'jouer du piano', alt: ['play piano'] },
  { en: 'run fast', fr: 'courir vite', alt: ['run quickly'] },
];
const ABLE: readonly { readonly en: string; readonly yes: string; readonly no: string }[] = [
  { en: 'I', yes: 'Je sais', no: 'Je ne sais pas' },
  { en: 'He', yes: 'Il sait', no: 'Il ne sait pas' },
  { en: 'She', yes: 'Elle sait', no: 'Elle ne sait pas' },
  { en: 'We', yes: 'Nous savons', no: 'Nous ne savons pas' },
  { en: 'They', yes: 'Ils savent', no: 'Ils ne savent pas' },
];
const modal = (yes: boolean) => (yes ? 'can' : 'can’t');
const negatives = (subject: string, action: string) =>
  ['can’t', 'cannot', 'can not'].map((n) => `${subject} ${n} ${action}`);
/** Toutes les phrases justes : chaque écriture de l’action, au « oui » ou au « non ». */
const sentences = (subject: string, a: Action, yes: boolean) =>
  [a.en, ...(a.alt ?? [])].flatMap((x) => (yes ? [`${subject} can ${x}`] : negatives(subject, x)));
const WHY_BARE = 'Après « can » ou « can’t », le verbe reste seul : pas de « to », pas de s.';

function canListen(rng: Rng): QuestionDraft {
  const yes = rng.int(0, 1) === 0;
  const i = rng.int(0, ACTIONS.length - 1);
  // Les autres actions dépendent de la bonne : deux phrases entendues n’ont jamais les mêmes propositions.
  const [a, b, c] = [0, 1, 2].map((step) => at(ACTIONS, (i + step) % ACTIONS.length)) as [
    (typeof ACTIONS)[number],
    (typeof ACTIONS)[number],
    (typeof ACTIONS)[number],
  ];
  const say = (y: boolean, x: string) => `${y ? 'Je sais' : 'Je ne sais pas'} ${x}.`;
  const good = say(yes, a.fr);
  const { answer, traps } = choice(rng, good, [
    {
      label: say(!yes, a.fr),
      why: yes ? 'Tu as entendu « can » : c’est oui.' : 'Tu as entendu « can’t » : c’est non.',
    },
    { label: say(yes, b.fr), why: `« ${b.fr} » se dit « ${b.en} ».` },
    { label: say(!yes, c.fr), why: 'Écoute encore : l’action et le « oui ou non » sont différents.' },
  ]);
  return {
    prompt: 'Écoute. Que dit l’enfant ?',
    audio: { text: `I ${modal(yes)} ${a.en}.`, lang: 'en-GB' },
    answer,
    traps,
    hint: 'Écoute si c’est oui ou non, puis l’action à la fin.',
    steps: [
      `Écoute le mot après « I » : c’est « ${modal(yes)} », donc ${yesNo(yes)}.`,
      `Écoute la fin : « ${a.en} » veut dire « ${a.fr} ».`,
      `Choisis **${good}**`,
    ],
  };
}

function canNegative(rng: Rng): QuestionDraft {
  const s = rng.pick(ABLE);
  const a = rng.pick(ACTIONS);
  const good = `${s.en} can’t ${a.en}`;
  return {
    prompt: `Transforme la phrase pour dire « ${s.no} ${a.fr} » : « ${s.en} can ${a.en}. »`,
    answer: { kind: 'text', accepted: full(negatives(s.en, a.en)) },
    traps: [
      { text: `${s.en} don’t can ${a.en}.`, why: 'Pas de « don’t » avec « can » : on écrit « can’t ».' },
      { text: `${s.en} can’t to ${a.en}.`, why: WHY_BARE },
      { text: `${s.en} cant ${a.en}.`, why: 'Il manque l’apostrophe dans « can’t ».' },
    ],
    hint: 'Un seul mot change : celui qui est devant l’action.',
    steps: [
      `Garde la personne : « ${s.en} ».`,
      'Remplace « can » par son contraire, « can’t ».',
      `Garde la fin : « ${a.en} ».`,
      `Écris **${good}.**`,
    ],
  };
}

function canOrder(rng: Rng): QuestionDraft {
  const who = rng.pick(['you', 'she', 'he', 'they']);
  // Actions en plusieurs mots : quatre étiquettes à ranger au moins.
  const a = rng.pick(ACTIONS.filter((x) => x.en.includes(' ')));
  const [first = '', ...rest] = a.en.split(' ');
  const right = ['Can', who, first, rest.join(' ')];
  const items = shuffledOther(rng, right);
  return {
    prompt: `Remets les mots dans l’ordre pour poser une question : ${items.join(' / ')} ?`,
    answer: { kind: 'order', items, correct: right.map((x) => items.indexOf(x)) },
    hint: 'Dans une question, « Can » passe devant la personne.',
    steps: [
      'Commence la question par « Can ».',
      `Place ensuite la personne : « ${who} ».`,
      `Termine avec l’action : « ${a.en} ».`,
      `Range ainsi : **${right.join(' ')}?**`,
    ],
  };
}

function canShort(rng: Rng): QuestionDraft {
  const kid = rng.pick(KIDS);
  const a = rng.pick(ACTIONS);
  const yes = rng.int(0, 1) === 0;
  const good = yes ? `Yes, ${kid.he} can` : `No, ${kid.he} can’t`;
  const forms = [kid.he, kid.name].flatMap((who) =>
    (yes ? ['can'] : ['can’t', 'cannot', 'can not']).flatMap((n) => [
      `${yes ? 'Yes' : 'No'}, ${who} ${n}`,
      `${yes ? 'Yes' : 'No'} ${who} ${n}`,
    ]),
  );
  return {
    prompt: `${gender(kid)} Réponds par une réponse courte (${yes ? 'oui' : 'non'}) : « Can ${kid.name} ${a.en}? »`,
    answer: { kind: 'text', accepted: full(forms) },
    traps: [
      { text: yes ? `No, ${kid.he} can’t.` : `Yes, ${kid.he} can.`, why: 'Regarde entre parenthèses : oui ou non ?' },
      {
        text: yes ? `Yes, ${kid.he} does.` : `No, ${kid.he} doesn’t.`,
        why: 'La question commence par « Can » : réponds avec « can » ou « can’t ».',
      },
      {
        text: yes ? 'Yes' : 'No',
        why: `Fais une réponse courte complète : Yes ou No, « ${kid.he} », puis can ou can’t.`,
      },
    ],
    hint: `Remplace ${kid.name} par le bon petit mot. ${PRONOUN_HINT} Reprends le premier mot de la question.`,
    steps: [
      `Remplace ${kid.name} par « ${kid.he} ».`,
      `Commence par « ${yes ? 'Yes' : 'No'} », puis ajoute « ${kid.he} ${modal(yes)} ».`,
      `Écris **${good}.**`,
    ],
  };
}

/** Niveau 5 : lire deux messages, puis écrire ce qu’un enfant sait ou ne sait pas faire. */
function canRead(rng: Rng): QuestionDraft {
  const [kid, mate] = some(rng, KIDS, 2) as [Kid, Kid];
  const [a, b] = some(rng, ACTIONS, 2) as [(typeof ACTIONS)[number], (typeof ACTIONS)[number]];
  const yes = rng.int(0, 1) === 0;
  const lines = rng.shuffle([
    `${kid.name}: I can ${a.en}. I can’t ${b.en}.`,
    `${mate.name}: I can ${b.en}. I can’t ${a.en}.`,
  ]);
  const action = yes ? a : b;
  const wrong = yes ? b : a;
  const pronoun = cap(kid.he);
  const good = `${pronoun} ${modal(yes)} ${action.en}`;
  return {
    prompt: `Lis les messages. Qu’est-ce ${que(kid.name)} ${yes ? 'sait' : 'ne sait pas'} faire ? Écris une phrase avec « ${pronoun} ».`,
    figure: { kind: 'document', title: 'What can you do?', lines, credit: 'Écrit pour l’exercice.' },
    answer: { kind: 'text', accepted: full(sentences(pronoun, action, yes)) },
    traps: [
      {
        text: `${pronoun} ${modal(yes)} ${wrong.en}.`,
        why: `Cette action est ${yes ? 'écrite après « can’t »' : 'écrite après « can »'} sur la ligne ${de(kid.name)}.`,
      },
      { text: `${otherPronoun(kid)} ${modal(yes)} ${action.en}.`, why: `Pour ${kid.name}, on dit « ${pronoun} ».` },
      { text: `${pronoun} ${modal(!yes)} ${action.en}.`, why: `Ici il faut « ${modal(yes)} ».` },
      { text: `I ${modal(yes)} ${action.en}.`, why: `Tu parles ${de(kid.name)} : remplace « I » par « ${pronoun} ».` },
    ],
    hint: `Trouve la ligne ${de(kid.name)}. Cherche le mot « ${modal(yes)} ».`,
    steps: [
      `Lis la ligne ${de(kid.name)} et cherche « ${modal(yes)} ».`,
      `Repère l’action écrite juste après : « ${action.en} ».`,
      `Remplace « I » par « ${pronoun} » et garde « ${modal(yes)} ».`,
      `Écris **${good}.**`,
    ],
  };
}

const can: Skill = {
  id: 'acm1-can',
  title: 'Can / can’t : savoir faire',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      '**Can** dit que tu sais faire : I can sing ; **can’t** dit non : he can’t cook.',
      'Après « can », le verbe reste seul : pas de « to », pas de s ; « can » ne change jamais.',
      'À la question “Can you sing?”, réponds “Yes, I can” ou “No, I can’t”.',
    ],
    source: source('Règles : British Council, LearnEnglish Kids, « Can and can’t » ; LearnEnglish, « Can, could ».'),
    sources: ['lve-cm-2026', 'bck-can', 'bc-can-could'],
  },
  sens: [
    {
      type: 'usage',
      text: 'Avec « can » et « can’t », tu peux parler en anglais de ce que tu sais faire aujourd’hui.',
      source: 'bck-can',
      citation: "We can use can and can't to talk about abilities in the present.",
    },
  ],
  generate: (rng, level): QuestionDraft => {
    if (level === 1) {
      const s = rng.pick(ABLE.slice(0, 3));
      const a = rng.pick(ACTIONS.slice(0, 4));
      const yes = rng.int(0, 1) === 0;
      const good = `${s.en} ${modal(yes)} ${a.en}.`;
      const { answer, traps } = choice(rng, good, [
        { label: `${s.en} ${modal(!yes)} ${a.en}.`, why: yes ? '« can’t » veut dire non.' : '« can » veut dire oui.' },
        {
          label: `${s.en} ${s.en === 'I' ? 'like' : 'likes'} ${a.ing}.`,
          why: '« like » parle d’un goût. Ici, on parle de savoir faire.',
        },
      ]);
      return {
        prompt: `Comment dit-on : « ${yes ? s.yes : s.no} ${a.fr} » ?`,
        answer,
        traps,
        hint: 'Il faut le petit mot de « savoir faire ». Est-ce oui ou non ?',
        steps: [
          `Regarde la phrase française : elle dit ${yesNo(yes)}.`,
          `Cherche « ${modal(yes)} » : il veut dire « ${yes ? 'savoir' : 'ne pas savoir'} faire ».`,
          `Choisis **${good}**`,
        ],
      };
    }
    if (level === 2) {
      if (rng.int(0, 1) === 0) return canListen(rng);
      const s = rng.pick(ABLE);
      const a = rng.pick(ACTIONS);
      const yes = rng.int(0, 1) === 0;
      const good = modal(yes);
      const { answer, traps } = choice(rng, good, [
        { label: modal(!yes), why: yes ? 'La phrase dit oui : « can ».' : 'La phrase dit non : « can’t ».' },
        { label: `${good}s`, why: '« can » ne prend jamais de s, même avec he ou she.' },
        { label: `${good} to`, why: WHY_BARE },
      ]);
      return {
        prompt: `Complète : « ${s.en} … ${a.en}. » (${yes ? s.yes : s.no} ${a.fr}.)`,
        answer,
        traps,
        hint: 'Oui ou non ? Et souviens-toi : ce petit mot ne change jamais.',
        steps: [
          `Regarde la phrase française : elle dit ${yesNo(yes)}.`,
          'Garde le petit mot seul : pas de s, pas de « to ».',
          `Choisis **${good}**`,
        ],
      };
    }
    if (level === 3) {
      const s = rng.pick(ABLE);
      const a = rng.pick(ACTIONS);
      const yes = rng.int(0, 1) === 0;
      const good = `${s.en} ${modal(yes)} ${a.en}`;
      return {
        prompt: `Écris en anglais, avec « ${a.en} » : « ${yes ? s.yes : s.no} ${a.fr}. »`,
        answer: { kind: 'text', accepted: full(sentences(s.en, a, yes)) },
        traps: [
          { text: `${s.en} ${modal(!yes)} ${a.en}.`, why: 'Attention : oui et non sont inversés.' },
          { text: `${s.en} ${modal(yes)} to ${a.en}.`, why: WHY_BARE },
          { text: `${s.en} ${modal(yes)}s ${a.en}.`, why: '« can » ne prend jamais de s.' },
        ],
        hint: 'Dans l’ordre : qui, « can » ou « can’t », puis l’action.',
        steps: [
          `Commence par la personne : « ${s.en} ».`,
          `Ajoute « ${modal(yes)} », car la phrase dit ${yesNo(yes)}.`,
          `Termine avec « ${a.en} », sans « to ».`,
          `Écris **${good}.**`,
        ],
      };
    }
    if (level === 4) {
      const form = rng.int(0, 2);
      return form === 0 ? canNegative(rng) : form === 1 ? canOrder(rng) : canShort(rng);
    }
    return canRead(rng);
  },
};

// ——— 3. Sports et loisirs ———

const pickWord = (list: readonly Word[], en: readonly string[]) => list.filter((w) => en.includes(w.en));

/** Autres réponses justes à la saisie d’un sport ou d’un loisir. */
const MORE: Readonly<Record<string, readonly string[]>> = {
  cycling: ['biking'],
  'horse riding': ['horseback riding'],
  'ride a bike': ['ride a bicycle', 'ride my bike', 'cycle', 'go cycling', 'cycling', 'go biking', 'biking'],
  'go rollerblading': ['rollerblading', 'rollerblade', 'go roller skating', 'go roller-skating', 'roller skate'],
  'go skateboarding': ['skateboarding', 'skateboard'],
  'go fishing': ['fishing', 'fish'],
  'watch TV': ['watch the television'],
  'play on the computer': ['play on a computer', 'play computer games'],
  budgie: ['parakeet'],
  'play a board game': ['play board games'],
  'play an instrument': ['play a musical instrument'],
  'paint a picture': ['paint a painting'],
};
const withMore = (w: Word): Word => ({ ...w, alt: [...(w.alt ?? []), ...(MORE[w.en] ?? [])] });
/** Un verbe de loisir s’écrit aussi avec « to » devant (jamais devant une forme en -ing). */
const withTo = (w: Word): Word => {
  const more = withMore(w);
  return {
    ...more,
    alt: [
      ...(more.alt ?? []),
      ...[w.en, ...(more.alt ?? [])].filter((n) => !/^\w+ing\b/.test(n)).map((n) => `to ${n}`),
    ],
  };
};

/** Sports dont le nom français diffère du nom anglais : les autres ne demandent rien à apprendre. */
const LEARNT = SPORTS.filter((w) => w.fr !== `le ${w.en}`);
/** Questions de vocabulaire communes : explication guidée ; une association se corrige en deux temps. */
function explained(q: QuestionDraft, list: readonly Word[], think: string): QuestionDraft {
  const a = q.answer;
  if (a.kind !== 'match') return guided(q, list, think);
  const solved = a.left.map((l, i) => `${l} = ${at(a.right, at(a.pairs, i))}`);
  const half = Math.ceil(solved.length / 2);
  return {
    ...q,
    steps: [
      'Commence par le mot anglais que tu connais le mieux.',
      `Relie ces paires : **${solved.slice(0, half).join(' ; ')}**.`,
      `Relie enfin les autres : **${solved.slice(half).join(' ; ')}**.`,
    ],
  };
}

/** Saisie d’un nom en un ou plusieurs mots ; `note` complète l’indice. */
function writeName(rng: Rng, list: readonly Word[], kind: string, think: string, note = ''): QuestionDraft {
  const q = explained(write(rng, list, kind), list, think);
  const good = q.answer.kind === 'text' ? (q.answer.accepted[0] ?? '') : '';
  const count = good.split(' ').length;
  return {
    ...q,
    hint: `La réponse commence par « ${good.slice(0, 1)} » et s’écrit en ${count} mot${count > 1 ? 's' : ''}.${note}`,
  };
}

function hobbyRead(rng: Rng): QuestionDraft {
  const [kid, mate] = some(rng, KIDS, 2) as [Kid, Kid];
  const [a, b] = some(rng, pickWord(SPORTS, ['swimming', 'cycling', 'sailing', 'rowing', 'judo', 'tennis']), 2) as [
    Word,
    Word,
  ];
  const lines = rng.shuffle([
    `${kid.name}: I like ${a.en}. I don’t like ${b.en}.`,
    `${mate.name}: I like ${b.en}. I don’t like ${a.en}.`,
  ]);
  const yes = rng.int(0, 1) === 0;
  const sport = yes ? a : b;
  const pronoun = cap(kid.he);
  const v = verb(true, yes);
  const good = `${pronoun} ${v} ${sport.en}`;
  return {
    prompt: `Lis les messages. Écris une phrase avec « ${pronoun} » sur le sport ${que(kid.name)} ${yes ? 'aime' : 'n’aime pas'}.`,
    figure: { kind: 'document', title: 'Sports', lines, credit: 'Écrit pour l’exercice.' },
    answer: { kind: 'text', accepted: full(yes ? [good] : [good, `${pronoun} does not like ${sport.en}`]) },
    traps: [
      {
        text: `${pronoun} ${v} ${(yes ? b : a).en}.`,
        why: `Ce sport est dans l’autre phrase de la ligne ${de(kid.name)}.`,
      },
      { text: `${pronoun} ${verb(false, yes)} ${sport.en}.`, why: whyVerb(true) },
      { text: `I ${verb(false, yes)} ${sport.en}.`, why: `Tu parles ${de(kid.name)} : commence par « ${pronoun} ».` },
    ],
    hint: `Trouve la ligne ${de(kid.name)}. Pense au s quand tu parles d’une autre personne.`,
    steps: [
      `Lis la ligne ${de(kid.name)} et cherche « I ${verb(false, yes)} ».`,
      `Repère le sport écrit juste après : « ${sport.en} ».`,
      `Remplace « I ${verb(false, yes)} » par « ${pronoun} ${v} ».`,
      `Écris **${good}.**`,
    ],
  };
}

const THINK_SPORT = 'Retrouve ce sport dans la liste de la leçon.';
const THINK_HOBBY = 'Retrouve ce loisir dans la liste de la leçon.';

const sports: Skill = {
  id: 'acm1-sports-loisirs',
  title: 'Les sports et les loisirs',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Sports : swimming = natation ; cycling = cyclisme ; horse riding = équitation ; sailing = voile ; rowing = aviron ; table tennis = tennis de table ; basketball = basket ; volleyball = volley.',
      '**Loisirs** : watch TV = regarder la télé ; read a book = lire un livre ; listen to music = écouter de la musique ; write an email = écrire un e-mail ; ride a bike = faire du vélo ; go rollerblading = faire du roller ; go skateboarding = faire du skate ; go fishing = aller à la pêche ; play on the computer = jouer sur l’ordinateur ; play a board game = jouer à un jeu de société ; play an instrument = jouer d’un instrument ; paint a picture = peindre un tableau.',
      'Pour dire que tu aimes un sport, écris : I like swimming.',
    ],
    source: source('Mots : British Council, « Sports flashcards » et « Free time activities flashcards ».'),
    sources: ['lve-cm-2026', 'bck-flashcards-sports', 'bck-flashcards-free-time', 'bck-like', 'bck-like-ing'],
  },
  sens: [
    {
      type: 'usage',
      text: 'Dans le programme d’un tournoi en anglais, tu peux repérer les sports prévus chaque jour.',
      source: 'lve-c2-2026',
      citation:
        'À la lecture du programme d’un tournoi sportif, l’élève repère les sports concernés chaque jour par une épreuve.',
    },
  ],
  generate: (rng, level): QuestionDraft => {
    if (level === 1) {
      const list = pickWord(SPORTS, ['swimming', 'cycling', 'horse riding', 'sailing', 'table tennis', 'rowing']);
      return explained(
        pickEnglish(rng, list, 'un sport', 'Imagine ce sport. Quel mot anglais as-tu entendu en classe ?'),
        list,
        THINK_SPORT,
      );
    }
    if (level === 2) {
      if (rng.int(0, 2) === 0) {
        const w = rng.pick(LEARNT);
        const { answer, traps } = choice(
          rng,
          w.fr,
          some(
            rng,
            LEARNT.filter((x) => x !== w),
            3,
          ).map((o) => ({ label: o.fr, why: `« ${o.fr} » se dit « ${o.en} ».` })),
        );
        return {
          prompt: 'Écoute. De quel sport parle-t-on ?',
          audio: { text: `I like ${w.en}.`, lang: 'en-GB' },
          answer,
          traps,
          hint: 'Écoute bien la fin de la phrase.',
          steps: [
            'Écoute les mots placés après « I like ».',
            `Repère le sport entendu : « ${w.en} ».`,
            `Choisis **${w.fr}**.`,
          ],
        };
      }
      return rng.int(0, 1) === 0
        ? explained(understand(rng, LEARNT, 'un sport'), LEARNT, THINK_SPORT)
        : explained(understand(rng, HOBBIES, 'un loisir'), HOBBIES, THINK_HOBBY);
    }
    if (level === 3) return writeName(rng, LEARNT.map(withMore), 'un sport', THINK_SPORT);
    if (level === 4)
      return rng.int(0, 2) === 0
        ? explained(pairs(rng, HOBBIES, 5), HOBBIES, THINK_HOBBY)
        : writeName(rng, HOBBIES.map(withTo), 'un loisir', THINK_HOBBY);
    return hobbyRead(rng);
  },
};

// ——— 4. Les animaux ———

/** Mots à écrire : l’article est accepté (« le chat » → cat, a cat, the cat). */
const withArticle = (w: Word): Word => ({
  ...w,
  alt: [
    ...(w.alt ?? []),
    ...[w.en, ...(w.alt ?? [])].flatMap((n) => [`${/^[aeio]/.test(n) ? 'an' : 'a'} ${n}`, `the ${n}`]),
  ],
});
const COMMON = [...PETS, ...FARM, ...pickWord(WILD, ['lion', 'tiger', 'elephant', 'giraffe', 'monkey', 'shark'])];

/** Niveau 4 : une phrase entière avec « I’ve got », sans aide. */
function petSentence(rng: Rng): QuestionDraft {
  const w = rng.pick(PETS);
  const good = `I’ve got a ${w.en}`;
  const names = [w.en, ...(withMore(w).alt ?? [])];
  return {
    prompt: `Écris en anglais, avec « got » : « J’ai ${w.fr.replace(/^la /, 'une ').replace(/^le /, 'un ')}. »`,
    answer: { kind: 'text', accepted: full(names.flatMap((n) => [`I’ve got a ${n}`, `I have got a ${n}`])) },
    traps: [
      { text: `I got a ${w.en}.`, why: '« I got » parle du passé. Pour « j’ai », écris « I’ve got ».' },
      { text: `I’ve got ${w.en}.`, why: 'Il manque « a » devant l’animal.' },
      { text: `I’s got a ${w.en}.`, why: 'Avec « I », on prend « have » : « I’ve got ».' },
      { text: `I’ve got a ${w.typo}.`, why: `Presque ! L’animal s’écrit « ${w.en} ».` },
    ],
    hint: 'Commence par « I », puis « avoir » en deux mots courts, puis « a » et l’animal.',
    steps: [
      'Commence par « I’ve got » : cela veut dire « j’ai ».',
      `Ajoute « a », puis l’animal : « ${w.en} ».`,
      `Écris **${good}.**`,
    ],
  };
}

function petRead(rng: Rng): QuestionDraft {
  const [kid, mate] = some(rng, KIDS, 2) as [Kid, Kid];
  const [mine, loved, theirs] = some(
    rng,
    pickWord(PETS, ['cat', 'dog', 'rabbit', 'hamster', 'goldfish', 'parrot', 'lizard']),
    3,
  ) as [Word, Word, Word];
  // « loved » : l’animal aimé n’est pas celui que l’enfant possède.
  const lines = rng
    .shuffle([
      `${kid.name}: I like ${loved.en}s. I’ve got a ${mine.en}.`,
      `${mate.name}: I like ${mine.en}s. I’ve got a ${theirs.en}.`,
    ])
    .map((l) => l.replace('goldfishs', 'goldfish'));
  const pronoun = cap(kid.he);
  const good = `${pronoun}’s got a ${mine.en}`;
  return {
    prompt: `Lis les messages. Quel animal ${kid.name} a-t-${kid.he === 'he' ? 'il' : 'elle'} ? Écris une phrase : « ${pronoun}’s got a … ».`,
    figure: { kind: 'document', title: 'My pet', lines, credit: 'Écrit pour l’exercice.' },
    answer: {
      kind: 'text',
      accepted: full(
        [mine.en, ...(withMore(mine).alt ?? [])].flatMap((n) => [
          `${pronoun}’s got a ${n}`,
          `${pronoun} has got a ${n}`,
        ]),
      ),
    },
    traps: [
      {
        text: `${pronoun}’s got a ${loved.en}.`,
        why: `${kid.name} aime cet animal (« I like »), mais ce n’est pas celui ${kid.he === 'he' ? 'qu’il' : 'qu’elle'} dit avoir. Cherche « I’ve got ».`,
      },
      { text: `${pronoun}’s got a ${theirs.en}.`, why: `C’est l’animal ${de(mate.name)}.` },
      { text: `${otherPronoun(kid)}’s got a ${mine.en}.`, why: `Pour ${kid.name}, on dit « ${pronoun} ».` },
      { text: mine.en, why: `Presque : fais la phrase entière, « ${pronoun}’s got a … ».` },
    ],
    hint: `Sur la ligne ${de(kid.name)}, cherche « I’ve got » : cela veut dire « j’ai ».`,
    steps: [
      `Lis la ligne ${de(kid.name)} et cherche « I’ve got ».`,
      `Repère l’animal écrit après : « ${mine.en} ».`,
      `Remplace « I’ve got » par « ${pronoun}’s got ».`,
      `Écris **${good}.**`,
    ],
  };
}

const THINK_ANIMAL = 'Pense à l’animal, puis à son nom anglais.';
const ALL_ANIMALS = [...PETS, ...FARM, ...WILD];

const animals: Skill = {
  id: 'acm1-animaux',
  title: 'Les animaux',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      '**Animal de compagnie** : cat = chat ; dog = chien ; rabbit = lapin ; goldfish = poisson rouge.',
      'Autres : cow = vache ; horse = cheval ; sheep = mouton ; pig = cochon ; goat = chèvre ; tiger = tigre ; monkey = singe ; whale = baleine.',
      '« I’ve got a cow » veut dire « j’ai une vache » ; pour un garçon, écris « He’s got », pour une fille, « She’s got ».',
    ],
    source: source(
      'Mots : British Council, « Pets », « Farm animals », « Wild animals » et « Sea animals flashcards ».',
    ),
    sources: [
      'lve-cm-2026',
      'bck-flashcards-pets',
      'bck-flashcards-farm',
      'bck-flashcards-wild',
      'bck-flashcards-sea',
      'bck-have-got',
      'bck-like',
    ],
  },
  sens: [
    {
      type: 'usage',
      text: 'Sur une affiche pour protéger les animaux, tu peux nommer en anglais les animaux de compagnie.',
      source: 'lve-c2-2026',
      citation:
        "En se fondant sur une affiche ou le prospectus d’une association de protection des animaux (RSPCA), l'élève utilise une expression simple pour désigner les animaux de compagnie qui y figurent",
    },
  ],
  generate: (rng, level): QuestionDraft => {
    if (level === 1) {
      const list = pickWord(COMMON, ['cat', 'dog', 'rabbit', 'cow', 'horse', 'pig', 'sheep']);
      return explained(
        pickEnglish(
          rng,
          list,
          'un animal',
          'Imagine cet animal. Quel mot anglais as-tu entendu en classe ou en chanson ?',
        ),
        list,
        THINK_ANIMAL,
      );
    }
    if (level === 2)
      return explained(understand(rng, rng.pick([PETS, FARM, WILD]), 'un animal'), ALL_ANIMALS, THINK_ANIMAL);
    if (level === 3)
      return writeName(
        rng,
        // Un nom écrit comme en français (lion, hamster) serait donné par l’énoncé.
        COMMON.filter((w) => w.fr !== `le ${w.en}`).map((w) => withArticle(withMore(w))),
        'un animal',
        THINK_ANIMAL,
        ' Tu peux ajouter l’article devant.',
      );
    if (level === 4) return rng.int(0, 1) === 0 ? explained(pairs(rng, WILD, 5), WILD, THINK_ANIMAL) : petSentence(rng);
    return petRead(rng);
  },
};

export const ENGLISH_TASTES_CHAPTER: Chapter = {
  id: 'acm1-gouts-capacites',
  subject: 'anglais',
  grade: 'cm1',
  domain: 'langue',
  title: 'Goûts et capacités',
  skills: [like, can, sports, animals],
};
