import type { Chapter, Level, QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { CONJUGAISONS } from './conjugaisons.generated.ts';
import { HABER, PARTICIPES, type ParticipeIrregulier } from './futur-passe-compose-faits.ts';
import {
  PROGRAMME,
  TASKS,
  bubbles,
  message,
  nominal,
  qcm,
  type Conjugation,
  type Task,
  type Wrong,
} from './futur-passe-compose-outils.ts';
import { VERBES, type Verb } from './passe-simple-faits.ts';
import { SUBJECTS, de, distractors } from './passe-simple.ts';
import { PERSONS, PRONOUN, type Person } from './present-reguliers-faits.ts';
import { dotted, matching, options } from './present-reguliers.ts';

/**
 * Espagnol 3e — « Le passé composé » (lot es-3e-01, docs/adr/0034). Programme : cycle 4 de 2020 (expression du
 * passé, en vigueur en 3e) et annexe 9 de l'arrêté du 5 mai 2025 (haber + participes réguliers). Les participes
 * irréguliers les plus courants sont gardés (programme de 2020 ; inventaire A1-A2 du Plan curricular). Données citées :
 * futur-passe-compose-faits.ts. `e3-preterito-perfecto` garde son identifiant (progression des élèves).
 */

const MARKERS = ['Hoy', 'Esta mañana', 'Esta semana'] as const;

type RegVerb = Exclude<Verb, 'hacer' | 'ser' | 'escribir' | 'abrir'>;
const REG: readonly RegVerb[] = [
  'hablar',
  'trabajar',
  'estudiar',
  'cantar',
  'bailar',
  'escuchar',
  'comer',
  'beber',
  'aprender',
  'vivir',
  'tener',
  'estar',
  'ir',
];

const compose = (v: RegVerb, p: Person): string => CONJUGAISONS[v].passeCompose[p];
const participle = (v: RegVerb): string => compose(v, 'yo').slice('he '.length);
const stem = (v: string) => v.slice(0, -2);
/** Participe fabriqué avec la terminaison de l'autre famille. */
const crossed = (v: RegVerb) => (v === 'ir' ? 'ado' : `${stem(v)}${v.endsWith('ar') ? 'ido' : 'ado'}`);
const ending = (v: string) => (v.endsWith('ar') ? '-ado' : '-ido');

const otherTenses = (v: Verb, p: Person): Wrong[] => [
  [CONJUGAISONS[v].present[p], 'C’est le présent : on demande le passé composé, en deux mots.'],
  [CONJUGAISONS[v].passeSimple[p], 'C’est le passé simple : on demande le passé composé, en deux mots.'],
  [CONJUGAISONS[v].futur[p], 'C’est le futur : on demande le passé composé, en deux mots.'],
];

const reguliers: Conjugation<RegVerb> = {
  tense: 'au passé composé',
  verbs: REG,
  fr: (v) => VERBES[v].fr,
  rests: (v) => VERBES[v].rests,
  markers: MARKERS,
  form: compose,
  core: 0,
  far: (v, p) => otherTenses(v, p),
  near: (v, p) => [
    [`${HABER[p]} ${v}`, 'Après « haber », mets le participe passé, pas l’infinitif.'],
    ...(v === 'ir'
      ? []
      : ([[`${HABER[p]} ${crossed(v)}`, `« ${v} » prend la fin ${ending(v)} : « ${participle(v)} ».`]] as const)),
    [participle(v), 'Il manque l’auxiliaire « haber » devant le participe passé.'],
  ],
  steps: (v, p) => [
    `Prends « haber » à la personne « ${PRONOUN[p]} » : « ${HABER[p]} ».`,
    `Enlève « -${v.slice(-2)} » à « ${v} » (${VERBES[v].fr}), puis ajoute « ${ending(v)} ».`,
    'Place les deux mots dans cet ordre : « haber », puis le participe passé.',
  ],
  hint: 'Il faut deux mots : « haber » pour la personne, puis le participe passé du verbe.',
  messages: [
    {
      who: 'Clara',
      intro: '¡Hola! Soy Clara. Te cuento mi día de hoy.',
      items: [
        ['cantar', 'en el coro'],
        ['comer', 'en el jardín'],
        ['estar', 'en el parque'],
      ],
    },
    {
      who: 'Javier',
      intro: '¡Hola! Soy Javier. Te cuento mi semana.',
      items: [
        ['bailar', 'en la plaza'],
        ['beber', 'un zumo'],
        ['ir', 'al estadio'],
      ],
    },
    {
      who: 'Inés',
      intro: '¡Hola! Soy Inés. Te cuento mi tarde.',
      items: [
        ['estudiar', 'en la biblioteca'],
        ['aprender', 'un poema'],
        ['tener', 'una sorpresa'],
      ],
    },
  ],
};

const IRR = Object.keys(PARTICIPES) as ParticipeIrregulier[];
const part = (v: ParticipeIrregulier): string => PARTICIPES[v].participle;
/** Participe construit à tort sur le modèle régulier (« hacer » → « hacido »). */
const regular = (v: ParticipeIrregulier): string => `${stem(v)}ido`;
const regularWhy = (v: ParticipeIrregulier) => `« ${v} » a un participe irrégulier : « ${part(v)} ».`;
const irrForm = (v: ParticipeIrregulier, p: Person) => `${HABER[p]} ${part(v)}`;

const irreguliers: Conjugation<ParticipeIrregulier> = {
  tense: 'au passé composé',
  verbs: IRR,
  fr: (v) => PARTICIPES[v].fr,
  rests: (v) => [PARTICIPES[v].rest],
  markers: MARKERS,
  form: irrForm,
  core: 0,
  far: (v, p) => [[`${HABER[p]} ${regular(v)}`, regularWhy(v)]],
  near: (v, p) => [
    [`${HABER[p]} ${regular(v)}`, regularWhy(v)],
    [`${HABER[p]} ${v}`, 'Après « haber », mets le participe passé, pas l’infinitif.'],
  ],
  steps: (v, p) => [
    `Prends « haber » à la personne « ${PRONOUN[p]} » : « ${HABER[p]} ».`,
    `Retiens le participe passé irrégulier de « ${v} » (${PARTICIPES[v].fr}) : « ${part(v)} ».`,
    'Place les deux mots dans cet ordre : « haber », puis le participe passé.',
  ],
  hint: 'Ce verbe ne suit pas le modèle régulier : rappelle-toi les paires apprises.',
  messages: [
    {
      who: 'Clara',
      intro: '¡Hola! Soy Clara. Te cuento mi mañana.',
      items: [
        ['abrir', 'la ventana'],
        ['poner', 'la mesa'],
        ['hacer', 'una tarta'],
      ],
    },
    {
      who: 'Javier',
      intro: '¡Hola! Soy Javier. Te cuento mi tarde.',
      items: [
        ['volver', 'a casa'],
        ['ver', 'una película'],
        ['escribir', 'un mensaje'],
      ],
    },
    {
      who: 'Inés',
      intro: '¡Hola! Soy Inés. Te cuento lo de hoy.',
      items: [
        ['decir', 'la verdad'],
        ['hacer', 'los deberes'],
        ['ver', 'un partido'],
      ],
    },
  ],
};

function reguliersQuestion(rng: Rng, level: Level): QuestionDraft {
  if (level === 1 || level === 2) return qcm(reguliers, rng, level);
  if (level === 4) return nominal(reguliers, rng);
  if (level === 5) return message(reguliers, rng);
  const v = rng.pick(REG);
  const p = rng.pick(PERSONS);
  const marker = rng.pick(MARKERS);
  const rest = rng.pick(VERBES[v].rests);
  return {
    prompt: `Complète les deux trous avec « ${v} » (${VERBES[v].fr}) au passé composé : « ${marker}, ${PRONOUN[p]} … … ${rest}. »`,
    answer: {
      kind: 'cloze',
      parts: [`${marker}, ${PRONOUN[p]} `, ' ', ` ${rest}.`],
      blanks: [
        { mode: 'text', accepted: [HABER[p]] },
        { mode: 'text', accepted: [participle(v)] },
      ],
    },
    hint: reguliers.hint,
    steps: bubbles(reguliers, v, p),
  };
}

const participleSteps = (v: ParticipeIrregulier): string[] => [
  `Repère le verbe : « ${v} » veut dire « ${PARTICIPES[v].fr} ».`,
  'Pense à la liste des participes passés irréguliers.',
  `Retiens la paire : « ${v} », « ${part(v)} ».`,
  `Réponds : **${part(v)}**`,
];

function irreguliersQuestion(rng: Rng, level: Level): QuestionDraft {
  if (level === 4) return nominal(irreguliers, rng);
  if (level === 5) return message(irreguliers, rng);
  const v = rng.pick(IRR);
  if (level === 1) {
    const { answer, traps } = options(rng, part(v), [
      [regular(v), regularWhy(v)],
      [v, 'C’est l’infinitif, pas le participe passé.'],
    ]);
    return {
      prompt: `Choisis le participe passé de « ${v} » (${PARTICIPES[v].fr}).`,
      answer,
      traps,
      hint: irreguliers.hint,
      steps: participleSteps(v),
    };
  }
  if (level === 2) {
    const three = rng.shuffle(IRR).slice(0, 3);
    return {
      prompt: `Associe les verbes « ${three.join(' », « ')} » à leur participe passé.`,
      answer: matching(
        rng,
        three.map((x) => [x, part(x)] as const),
      ),
      hint: 'Commence par le participe que tu reconnais le mieux.',
      steps: [
        'Lis chaque verbe et cherche son sens.',
        'Cherche le participe passé qui lui ressemble ou que tu connais.',
        `Relie : **${three.map((x) => `${x} → ${part(x)}`).join(' ; ')}**`,
      ],
    };
  }
  const p = rng.pick(PERSONS);
  const marker = rng.pick(MARKERS);
  const rest = PARTICIPES[v].rest;
  return {
    prompt: `Écris le participe passé de « ${v} » (${PARTICIPES[v].fr}) : « ${marker}, ${PRONOUN[p]} ${HABER[p]} … ${rest}. »`,
    answer: {
      kind: 'cloze',
      parts: [`${marker}, ${PRONOUN[p]} ${HABER[p]} `, ` ${rest}.`],
      blanks: [{ mode: 'text', accepted: [part(v)] }],
    },
    hint: irreguliers.hint,
    steps: participleSteps(v),
  };
}

// ——— Passé composé ou passé simple ———

type Past = 'compose' | 'simple';

const MOMENTS: Readonly<Record<Past, readonly string[]>> = {
  compose: ['Hoy', 'Esta mañana', 'Esta semana', 'Este año'],
  simple: ['Ayer', 'La semana pasada', 'El año pasado', 'El sábado pasado'],
};
const NAME: Readonly<Record<Past, string>> = { compose: 'le passé composé', simple: 'le passé simple' };
const REASON: Readonly<Record<Past, string>> = {
  compose: 'c’est aujourd’hui ou une période en cours, donc passé composé',
  simple: 'le moment est fini et précis, donc passé simple',
};
const EMPLOI_HINT = 'Les premiers mots parlent-ils d’aujourd’hui, d’une période en cours ou d’un moment fini ?';
const RULE = 'Suis l’usage d’Espagne.';

const formOf = (verb: string, p: Person, past: Past): string =>
  past === 'compose' ? CONJUGAISONS[verb as Verb].passeCompose[p] : CONJUGAISONS[verb as Verb].passeSimple[p];
const other = (past: Past): Past => (past === 'compose' ? 'simple' : 'compose');

function pastWrongs(verb: string, p: Person, past: Past): readonly Wrong[] {
  return distractors(
    formOf(verb, p, past),
    [
      [formOf(verb, p, other(past)), `C’est ${NAME[other(past)]} : ici, ${REASON[past]}.`],
      [CONJUGAISONS[verb as Verb].present[p], `C’est le présent : ici, ${REASON[past]}.`],
      [CONJUGAISONS[verb as Verb].futur[p], `C’est le futur : ici, ${REASON[past]}.`],
    ],
    3,
  );
}

const pastSteps = (verb: string, p: Person, subject: string, past: Past, moment: string): string[] => [
  `Repère les mots qui disent quand : « ${moment} ».`,
  `Choisis le temps : ${REASON[past]}.`,
  `Conjugue « ${verb} » à la personne « ${PRONOUN[p]} » : le sujet est « ${subject} ».`,
  `Écris : **${formOf(verb, p, past)}**`,
];

function recognise(rng: Rng): QuestionDraft {
  const t = rng.pick(TASKS);
  const past = rng.pick(['compose', 'simple'] as const);
  const moment = rng.pick(MOMENTS[past]);
  const sentence = `${moment} ${t.subject} ${formOf(t.verb, t.person, past)} ${t.after}.`;
  const label: Readonly<Record<Past, string>> = { compose: 'Passé composé', simple: 'Passé simple' };
  const shows =
    past === 'compose'
      ? 'Le verbe est en deux mots : « haber » et un participe passé.'
      : 'Le verbe est en un seul mot et raconte un moment fini.';
  const { answer, traps } = options(rng, label[past], [
    [label[other(past)], shows],
    ['Futur', shows],
  ]);
  return {
    prompt: `Lis la phrase : « ${sentence} » Choisis le temps du verbe.`,
    answer,
    traps,
    hint: 'Compte les mots du verbe, puis regarde les mots de temps.',
    steps: ['Trouve le verbe dans la phrase.', `Compte ses mots. ${shows}`, `Choisis : **${label[past]}**`],
  };
}

function chooseOrWrite(rng: Rng, level: 2 | 3): QuestionDraft {
  const t: Task = rng.pick(TASKS);
  const past = rng.pick(['compose', 'simple'] as const);
  const moment = rng.pick(MOMENTS[past]);
  const right = formOf(t.verb, t.person, past);
  const sentence = `« ${moment} ${t.subject} … (${t.verb}) ${t.after}. »`;
  const base = { hint: EMPLOI_HINT, steps: pastSteps(t.verb, t.person, t.subject, past, moment) };
  if (level === 2) {
    const list = rng.shuffle([right, ...pastWrongs(t.verb, t.person, past).map(([x]) => x)]);
    return {
      ...base,
      prompt: `Choisis la forme du passé qui convient. ${RULE} ${sentence}`,
      answer: {
        kind: 'cloze',
        parts: [`${moment} ${t.subject} `, ` ${t.after}.`],
        blanks: [{ mode: 'list', options: list, correct: list.indexOf(right) }],
      },
    };
  }
  return {
    ...base,
    prompt: `Écris le verbe au passé composé ou au passé simple, accents compris. ${RULE} ${sentence}`,
    answer: { kind: 'text', accepted: dotted(right) },
    traps: pastWrongs(t.verb, t.person, past).map(([text, why]) => ({ text, why })),
  };
}

/** Niveau 4 : verbes irréguliers (passé simple de 4e, participe « hecho ») et sujet à remplacer. */
const HARD: readonly (readonly [Verb, string])[] = [
  ['hacer', 'deporte'],
  ['ir', 'al museo'],
  ['tener', 'un examen'],
  ['estar', 'en el parque'],
];

function irregularChoice(rng: Rng): QuestionDraft {
  const [verb, after] = rng.pick(HARD);
  const s = rng.pick(SUBJECTS);
  const past = rng.pick(['compose', 'simple'] as const);
  const moment = rng.pick(MOMENTS[past]);
  return {
    prompt: `Écris le verbe au passé composé ou au passé simple, accents compris. ${RULE} « ${moment}, ${s.text} … (${verb}) ${after}. »`,
    answer: { kind: 'text', accepted: dotted(formOf(verb, s.person, past)) },
    traps: pastWrongs(verb, s.person, past).map(([text, why]) => ({ text, why })),
    hint: EMPLOI_HINT,
    steps: pastSteps(verb, s.person, s.text, past, moment),
  };
}

const STORIES = [
  { who: 'Clara', before: ['ir', 'al mercado'], today: ['estudiar', 'en casa'] },
  { who: 'Javier', before: ['estar', 'en la playa'], today: ['trabajar', 'en el jardín'] },
  { who: 'Inés', before: ['hacer', 'una tarta'], today: ['cantar', 'en el coro'] },
  { who: 'Antonio', before: ['tener', 'un partido'], today: ['comer', 'en el comedor'] },
] as const;

/** Niveau 5 : un message à « yo » à rapporter, avec les deux temps du passé. */
function story(rng: Rng): QuestionDraft {
  const s = rng.pick(STORIES);
  const p = rng.pick(['el', 'tu'] as const);
  const [[a, afterA], [b, afterB]] = [s.before, s.today];
  const first = formOf(a, p, 'simple');
  const second = formOf(b, p, 'compose');
  const lead = p === 'el' ? `Ayer ${s.who} ` : `${s.who}, ayer tú `;
  const task = p === 'el' ? `raconte-le en parlant ${de(s.who)}` : `redis-le à ${s.who} en disant « tú »`;
  return {
    prompt: `Lis le message, puis ${task}. Complète au passé simple ou au passé composé. ${RULE}`,
    figure: {
      kind: 'document',
      title: `Le message ${de(s.who)}`,
      lines: [`Soy ${s.who}.`, `Ayer yo … (${a}) ${afterA}.`, `Hoy yo … (${b}) ${afterB}.`],
      credit: 'Texte écrit pour l’exercice.',
    },
    answer: {
      kind: 'cloze',
      parts: [lead, ` (${a}) ${afterA}. Hoy `, ` (${b}) ${afterB}.`],
      blanks: [
        { mode: 'text', accepted: [first] },
        { mode: 'text', accepted: [second] },
      ],
    },
    hint: 'Pour chaque trou, regarde le mot de temps, puis demande-toi de qui tu parles.',
    steps: [
      p === 'el'
        ? 'Remplace « yo » par « él / ella », car tu parles de cette personne.'
        : 'Remplace « yo » par « tú », car tu lui parles.',
      `Regarde « Ayer » : mets « ${a} » au passé simple.`,
      `Regarde « Hoy » : mets « ${b} » au passé composé.`,
      `Écris : **${first} ; ${second}**`,
    ],
  };
}

function emploi(rng: Rng, level: Level): QuestionDraft {
  if (level === 1) return recognise(rng);
  if (level === 4) return irregularChoice(rng);
  if (level === 5) return story(rng);
  return chooseOrWrite(rng, level);
}

// ——— Notions ———

const COMMON = ['cycle4-2020', 'espagnol-college-2025', 'lv-college-2025', 'cervantes-pcic-perfecto'];

const reguliersSkill: Skill = {
  id: 'e3-preterito-perfecto',
  title: 'Le passé composé : haber + participe',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Le **passé composé** s’écrit en deux mots : l’**auxiliaire** « haber », puis le **participe passé**.',
      'Haber : he, has, ha, hemos, habéis, han.',
      'Participe régulier : -ado pour les verbes en -ar, -ido pour -er et -ir (hablado, comido).',
    ],
    source: `${PROGRAMME} — Le passé composé : haber au présent + participes réguliers.`,
    sources: [...COMMON, 'rae-dle-haber', ...REG.map((v) => `rae-dle-${v}`)],
  },
  sens: [
    {
      type: 'usage',
      text: 'Pour dire que tu es passé chez un ami, tu peux dire « He estado en tu casa ».',
      source: 'cervantes-pcic-perfecto',
      citation: 'He estado en tu casa',
    },
  ],
  generate: (rng, level) => reguliersQuestion(rng, level),
};

const irreguliersSkill: Skill = {
  id: 'e3-participes-irreguliers',
  title: 'Les participes passés irréguliers',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Certains **participes passés** sont irréguliers : apprends-les par paires.',
      'hacer → hecho, decir → dicho, escribir → escrito, abrir → abierto.',
      'poner → puesto, volver → vuelto, ver → visto.',
    ],
    source: `${PROGRAMME} — Participes passés irréguliers courants.`,
    sources: [...COMMON, ...IRR.filter((v) => v !== 'ver').map((v) => PARTICIPES[v].source), 'rae-dle-haber'],
  },
  sens: [
    {
      type: 'savais-tu',
      text: '« Hecho », « escrito » et « visto » sont des participes qui ne suivent pas le modèle.',
      source: 'cervantes-pcic-perfecto',
      citation: 'hecho, escrito, visto',
    },
  ],
  generate: (rng, level) => irreguliersQuestion(rng, level),
};

const emploiSkill: Skill = {
  id: 'e3-perfecto-o-indefinido',
  title: 'Passé composé ou passé simple ?',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'En Espagne, le **passé composé** va avec aujourd’hui ou une période en cours : hoy, esta mañana, este año.',
      'Le **passé simple** va avec un moment fini : ayer, la semana pasada, el año pasado.',
    ],
    source: `${PROGRAMME} — Passé composé ou passé simple.`,
    sources: [
      ...COMMON,
      'cervantes-pcic-indefinido',
      ...[...new Set([...TASKS.map((t) => t.verb), ...HARD.map(([v]) => v)])].flatMap((v) => [
        `rae-dle-${v}`,
        `rae-dle-passe-simple-${v}`,
      ]),
    ],
  },
  sens: [
    {
      type: 'usage',
      text: 'Le passé composé sert à dire une action passée qui compte encore aujourd’hui.',
      source: 'cervantes-pcic-perfecto',
      citation: 'Acción pasada con relevancia continuada hasta el presente',
    },
  ],
  generate: (rng, level) => emploi(rng, level),
};

export const PASSE_COMPOSE_SKILLS: readonly Skill[] = [reguliersSkill, irreguliersSkill, emploiSkill];

export const PASSE_COMPOSE_CHAPTER: Chapter = {
  id: 'e3-passe-compose',
  subject: 'espagnol',
  grade: '3e',
  domain: 'langue',
  title: 'Le passé composé',
  skills: PASSE_COMPOSE_SKILLS,
};
