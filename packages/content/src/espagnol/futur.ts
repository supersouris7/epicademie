import type { Chapter, Level, QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice } from '../build.ts';
import { CONJUGAISONS } from './conjugaisons.generated.ts';
import { FUTUR_IRREGULIERS, type FuturIrregulier } from './futur-passe-compose-faits.ts';
import {
  PROGRAMME,
  TASKS,
  bubbles,
  message,
  nominal,
  qcm,
  type Conjugation,
  type Task,
} from './futur-passe-compose-outils.ts';
import { REGULIERS, VERBES, type Verb } from './passe-simple-faits.ts';
import { de, distractors } from './passe-simple.ts';
import { PRONOUN, type Person } from './present-reguliers-faits.ts';
import { dotted, options } from './present-reguliers.ts';

/**
 * Espagnol 3e — « Le futur » (lot es-3e-01, docs/adr/0034). Programme : cycle 4 de 2020 (expression de l'avenir) et
 * annexe 9 de l'arrêté du 5 mai 2025, classe de 3e (réguliers et tener, poner, hacer). Données citées :
 * futur-passe-compose-faits.ts. `e3-futur` garde son identifiant (progression des élèves).
 */

type RegVerb = Exclude<Verb, 'tener' | 'estar' | 'hacer' | 'ir' | 'ser'>;
const REG = REGULIERS as readonly RegVerb[];
const MARKERS = ['Mañana', 'La semana que viene', 'El año que viene'] as const;
const ENDINGS: Readonly<Record<Person, string>> = {
  yo: 'é',
  tu: 'ás',
  el: 'á',
  nosotros: 'emos',
  vosotros: 'éis',
  ellos: 'án',
};
const SERIES = '-é, -ás, -á, -emos, -éis, -án';

const futur = (v: Verb, p: Person): string => CONJUGAISONS[v].futur[p];
const present = (v: Verb, p: Person): string => CONJUGAISONS[v].present[p];
const past = (v: Verb, p: Person): string => CONJUGAISONS[v].passeSimple[p];
const presentWrong = (form: string) => [form, `« ${form} » est au présent : la consigne demande le futur.`] as const;
const pastWrong = (form: string) => [form, `« ${form} » raconte le passé : ici, l’action est à venir.`] as const;
const infinitiveWrong = (v: string) => [v, 'C’est l’infinitif : ajoute la terminaison du futur.'] as const;

const reguliers: Conjugation<RegVerb> = {
  tense: 'au futur',
  verbs: REG,
  fr: (v) => VERBES[v].fr,
  rests: (v) => VERBES[v].rests,
  markers: MARKERS,
  form: futur,
  core: 1,
  far: (v, p) => [presentWrong(present(v, p)), pastWrong(past(v, p)), infinitiveWrong(v)],
  near: (v, p) => {
    const cut = `${v.slice(0, -2)}${ENDINGS[p]}`;
    return [[cut, `Garde tout l’infinitif « ${v} » avant la terminaison : « ${futur(v, p)} ».`]];
  },
  steps: (v, p) => [
    `Garde l’infinitif en entier : « ${v} » (${VERBES[v].fr}).`,
    `Cherche la terminaison de « ${PRONOUN[p]} » dans la série « ${SERIES} ».`,
    `Ajoute « -${ENDINGS[p]} » à la fin de l’infinitif.`,
  ],
  hint: 'Au futur régulier, rien n’est enlevé à l’infinitif : seule la fin s’ajoute.',
  messages: [
    {
      who: 'Clara',
      intro: '¡Hola! Soy Clara. Te cuento mi próximo sábado.',
      items: [
        ['cantar', 'en el coro'],
        ['comer', 'en el jardín'],
        ['escribir', 'un poema'],
      ],
    },
    {
      who: 'Javier',
      intro: '¡Hola! Soy Javier. Te hablo de la fiesta del pueblo.',
      items: [
        ['bailar', 'en la plaza'],
        ['beber', 'un zumo'],
        ['abrir', 'los regalos'],
      ],
    },
    {
      who: 'Inés',
      intro: '¡Hola! Soy Inés. Te cuento mis planes.',
      items: [
        ['estudiar', 'en la biblioteca'],
        ['aprender', 'una canción'],
        ['escuchar', 'un concierto'],
      ],
    },
  ],
};

const irr = (v: FuturIrregulier) => FUTUR_IRREGULIERS[v];
const presentOf: Readonly<Record<FuturIrregulier, Readonly<Record<Person, string>>>> = {
  tener: CONJUGAISONS.tener.present,
  hacer: CONJUGAISONS.hacer.present,
  poner: { yo: 'pongo', tu: 'pones', el: 'pone', nosotros: 'ponemos', vosotros: 'ponéis', ellos: 'ponen' },
};
/** Radicaux fautifs fréquents : la voyelle tombe mais le « d » manque, ou le « c » reste. */
const HALF: Readonly<Record<FuturIrregulier, readonly [string, string]>> = {
  tener: ['tenr', 'Il manque le « d » : le radical du futur est « tendr- ».'],
  poner: ['ponr', 'Il manque le « d » : le radical du futur est « pondr- ».'],
  hacer: ['hacr', 'Le « c » disparaît aussi : le radical du futur est « har- ».'],
};

const irreguliers: Conjugation<FuturIrregulier> = {
  tense: 'au futur',
  verbs: ['tener', 'poner', 'hacer'],
  fr: (v) => irr(v).fr,
  rests: (v) =>
    ({
      tener: ['un examen', 'mucho trabajo', 'una sorpresa'],
      poner: ['la mesa', 'música en la fiesta', 'los libros en la mochila'],
      hacer: ['los deberes', 'una tarta', 'deporte'],
    })[v],
  markers: MARKERS,
  form: (v, p) => irr(v).forms[p],
  core: 1,
  far: (v, p) => [
    [`${v}${ENDINGS[p]}`, `« ${v} » est irrégulier au futur : son radical devient « ${irr(v).stem}- ».`],
    presentWrong(presentOf[v][p]),
    infinitiveWrong(v),
  ],
  near: (v, p) => [
    [`${v}${ENDINGS[p]}`, `« ${v} » est irrégulier au futur : son radical devient « ${irr(v).stem}- ».`],
    [`${HALF[v][0]}${ENDINGS[p]}`, HALF[v][1]],
  ],
  steps: (v, p) => [
    `Repère le verbe : « ${v} » (${irr(v).fr}) change de radical au futur.`,
    `Retiens le radical de « ${v} » au futur : « ${irr(v).stem}- ».`,
    `Ajoute la terminaison de « ${PRONOUN[p]} » : « -${ENDINGS[p]} ».`,
  ],
  hint: 'Ce verbe ne garde pas son infinitif : cherche d’abord son radical du futur.',
  messages: [
    {
      who: 'Clara',
      intro: '¡Hola! Soy Clara. Te cuento mi fiesta de mañana.',
      items: [
        ['hacer', 'una tarta'],
        ['poner', 'música'],
        ['tener', 'una sorpresa'],
      ],
    },
    {
      who: 'Javier',
      intro: '¡Hola! Soy Javier. Te hablo del lunes que viene.',
      items: [
        ['tener', 'un examen'],
        ['hacer', 'deporte'],
        ['poner', 'la mesa'],
      ],
    },
    {
      who: 'Inés',
      intro: '¡Hola! Soy Inés. Te cuento mi próxima semana.',
      items: [
        ['poner', 'carteles en el colegio'],
        ['tener', 'mucho trabajo'],
        ['hacer', 'un pastel'],
      ],
    },
  ],
};

function conjugation<V extends string>(c: Conjugation<V>, rng: Rng, level: Level): QuestionDraft {
  if (level === 1 || level === 2) return qcm(c, rng, level);
  if (level === 4) return nominal(c, rng);
  if (level === 5) return message(c, rng);
  const v = rng.pick(c.verbs);
  const p = rng.pick(['yo', 'tu', 'el', 'nosotros', 'vosotros', 'ellos'] as const);
  const marker = rng.pick(c.markers);
  const rest = rng.pick(c.rests(v));
  return {
    prompt: `Complète au futur avec « ${v} » (${c.fr(v)}), accents compris : « ${marker}, ${PRONOUN[p]} … ${rest}. »`,
    answer: {
      kind: 'cloze',
      parts: [`${marker}, ${PRONOUN[p]} `, ` ${rest}.`],
      blanks: [{ mode: 'text', accepted: [c.form(v, p)] }],
    },
    hint: c.hint,
    steps: bubbles(c, v, p),
  };
}

// ——— Emploi : passé, aujourd'hui, avenir ———

type Time = 'passe' | 'maintenant' | 'avenir';

const TIME_LABEL: Readonly<Record<Time, string>> = {
  passe: 'C’est déjà passé',
  maintenant: 'Cela se passe maintenant',
  avenir: 'C’est à venir',
};

interface Phrase {
  readonly es: string;
  readonly fr: string;
  readonly time: Time;
  readonly when: string;
}
const phrase = (time: Time, when: string, es: string, fr: string): Phrase => ({ time, when, es, fr });

const PHRASES: readonly Phrase[] = [
  phrase('avenir', 'Mañana', 'Mañana iré al museo.', 'Demain, j’irai au musée.'),
  phrase(
    'avenir',
    'La semana que viene',
    'La semana que viene tendré un examen.',
    'La semaine prochaine, j’aurai un contrôle.',
  ),
  phrase(
    'avenir',
    'El año que viene',
    'El año que viene estudiaremos mucho.',
    'L’an prochain, nous étudierons beaucoup.',
  ),
  phrase('avenir', 'Mañana', 'Mañana mi abuela hará una tarta.', 'Demain, ma grand-mère fera un gâteau.'),
  phrase('avenir', 'Mañana', 'Mañana pondré la mesa.', 'Demain, je mettrai la table.'),
  phrase(
    'avenir',
    'La semana que viene',
    'La semana que viene cantaré en el coro.',
    'La semaine prochaine, je chanterai dans la chorale.',
  ),
  phrase('passe', 'Ayer', 'Ayer fui al museo.', 'Hier, je suis allé au musée.'),
  phrase('passe', 'Ayer', 'Ayer comimos en el jardín.', 'Hier, nous avons mangé au jardin.'),
  phrase('passe', 'El año pasado', 'El año pasado estudié mucho.', 'L’an dernier, j’ai beaucoup étudié.'),
  phrase('maintenant', 'Ahora', 'Ahora voy al colegio.', 'Maintenant, je vais à l’école.'),
  phrase('maintenant', 'Ahora', 'Ahora comemos en el jardín.', 'Maintenant, nous mangeons au jardin.'),
  phrase('maintenant', 'Ahora', 'Ahora escribo una carta.', 'Maintenant, j’écris une lettre.'),
];
const ofTime = (t: Time) => PHRASES.filter((p) => p.time === t);
const WHY: Readonly<Record<Time, string>> = {
  passe: 'Cette phrase parle d’un moment fini.',
  maintenant: 'Cette phrase parle d’aujourd’hui : « Ahora » veut dire « maintenant ».',
  avenir: 'Cette phrase annonce quelque chose qui n’est pas encore arrivé.',
};
const TIMES: readonly Time[] = ['passe', 'maintenant', 'avenir'];

function reconnaitre(rng: Rng): QuestionDraft {
  const ph = rng.pick(PHRASES);
  const { answer, traps } = choice(
    rng,
    TIME_LABEL[ph.time],
    TIMES.filter((t) => t !== ph.time).map((t) => ({ label: TIME_LABEL[t], why: WHY[ph.time] })),
  );
  return {
    prompt: `Lis la phrase : « ${ph.es} » Choisis le moment dont elle parle.`,
    answer,
    traps,
    hint: 'Cherche les mots qui disent quand, puis regarde la fin du verbe.',
    steps: [
      `Lis la phrase : « ${ph.es} » (${ph.fr})`,
      `Repère « ${ph.when} » au début de la phrase.`,
      `Choisis : **${TIME_LABEL[ph.time]}**`,
    ],
  };
}

function distinguer(rng: Rng): QuestionDraft {
  const right = rng.pick(ofTime('avenir'));
  const others = [...rng.shuffle(ofTime('passe')).slice(0, 2), rng.pick(ofTime('maintenant'))];
  const { answer, traps } = options(
    rng,
    right.es,
    others.map((o) => [o.es, WHY[o.time]] as const),
  );
  return {
    prompt: 'Choisis la phrase qui parle de l’avenir.',
    answer,
    traps,
    hint: 'Écarte ce qui est fini et ce qui se passe aujourd’hui.',
    steps: [
      'Lis les quatre phrases et cherche les mots qui disent quand.',
      `Écarte les trois autres. Garde « ${right.when} » : le moment n’est pas encore arrivé.`,
      `Choisis : **${right.es}** (${right.fr})`,
    ],
  };
}

const MOMENTS = {
  maintenant: ['Ahora', 'En este momento'],
  avenir: ['Mañana', 'La semana que viene', 'El año que viene'],
} as const;
type Wanted = keyof typeof MOMENTS;
const REASON: Readonly<Record<Wanted, string>> = {
  maintenant: 'une action de maintenant se met au présent',
  avenir: 'une action à venir se met au futur',
};
const TASK_HINT = 'Les premiers mots parlent-ils d’aujourd’hui ou de plus tard ?';

const taskForm = (t: Task, w: Wanted): string =>
  w === 'avenir' ? futur(t.verb as Verb, t.person) : present(t.verb as Verb, t.person);

function taskWrongs(t: Task, w: Wanted) {
  const other: Wanted = w === 'avenir' ? 'maintenant' : 'avenir';
  const right = taskForm(t, w);
  return distractors(
    right,
    [
      [
        taskForm(t, other),
        w === 'avenir'
          ? 'C’est le présent : ici, la consigne demande le futur pour une action à venir.'
          : 'C’est le futur : ici, une action de maintenant se met au présent.',
      ],
      [past(t.verb as Verb, t.person), `C’est le passé simple : ici, ${REASON[w]}.`],
    ],
    2,
  );
}

const taskSteps = (t: Task, w: Wanted, moment: string): string[] => [
  `Repère les mots qui disent quand : « ${moment} ».`,
  `Choisis le temps : ${REASON[w]}.`,
  `Conjugue « ${t.verb} » à la personne « ${PRONOUN[t.person]} » : le sujet est « ${t.subject} ».`,
  `Écris : **${taskForm(t, w)}**`,
];

const RULE = 'Mets le présent pour maintenant, le futur pour plus tard, en un seul mot.';

function choisir(rng: Rng, level: 3 | 4): QuestionDraft {
  const t = rng.pick(TASKS);
  const w = rng.pick(['maintenant', 'avenir'] as const);
  const moment = rng.pick(MOMENTS[w]);
  const right = taskForm(t, w);
  const sentence = `« ${moment} ${t.subject} … (${t.verb}) ${t.after}. »`;
  const base = { hint: TASK_HINT, steps: taskSteps(t, w, moment) };
  if (level === 3) {
    const list = rng.shuffle([right, ...taskWrongs(t, w).map(([x]) => x)]);
    return {
      ...base,
      prompt: `Choisis la bonne forme. ${RULE} ${sentence}`,
      answer: {
        kind: 'cloze',
        parts: [`${moment} ${t.subject} `, ` ${t.after}.`],
        blanks: [{ mode: 'list', options: list, correct: list.indexOf(right) }],
      },
    };
  }
  return {
    ...base,
    prompt: `Écris le verbe, accents compris. ${RULE} ${sentence}`,
    answer: { kind: 'text', accepted: dotted(right) },
    traps: taskWrongs(t, w).map(([text, why]) => ({ text, why })),
  };
}

const STORIES = [
  { who: 'Clara', verbs: ['cantar', 'estudiar', 'bailar'], after: ['en el coro', 'en casa', 'en la fiesta'] },
  { who: 'Javier', verbs: ['trabajar', 'comer', 'escuchar'], after: ['en el jardín', 'en la cocina', 'un concierto'] },
  { who: 'Inés', verbs: ['escribir', 'beber', 'abrir'], after: ['una carta', 'un zumo', 'los regalos'] },
  { who: 'Antonio', verbs: ['comer', 'cantar', 'trabajar'], after: ['en el comedor', 'una canción', 'en la tienda'] },
] as const;

/** Niveau 5 : hier, maintenant, demain dans un même message à rapporter (passé simple vu en 4e). */
function recit(rng: Rng): QuestionDraft {
  const s = rng.pick(STORIES);
  const p = rng.pick(['el', 'tu'] as const);
  const [a, b, c] = s.verbs;
  const forms = [past(a, p), present(b, p), futur(c, p)] as const;
  const lead = p === 'el' ? `Ayer ${s.who} ` : `${s.who}, ayer tú `;
  const task = p === 'el' ? `raconte-le en parlant ${de(s.who)}` : `redis-le à ${s.who} en disant « tú »`;
  return {
    prompt: `Lis le message, puis ${task}. Complète au passé simple, au présent ou au futur : un mot par trou, accents compris.`,
    figure: {
      kind: 'document',
      title: `Le message ${de(s.who)}`,
      lines: [
        `Soy ${s.who}.`,
        `Ayer ${past(a, 'yo')} ${s.after[0]}.`,
        `Ahora ${present(b, 'yo')} ${s.after[1]}.`,
        `Mañana ${futur(c, 'yo')} ${s.after[2]}.`,
      ],
      credit: 'Texte écrit pour l’exercice.',
    },
    answer: {
      kind: 'cloze',
      parts: [lead, ` (${a}) ${s.after[0]}. Ahora `, ` (${b}) ${s.after[1]}. Mañana `, ` (${c}) ${s.after[2]}.`],
      blanks: forms.map((f) => ({ mode: 'text' as const, accepted: [f] })),
    },
    hint: 'Pour chaque trou, regarde le mot de temps, puis demande-toi de qui tu parles.',
    steps: [
      p === 'el'
        ? 'Remplace « yo » par « él / ella », car tu parles de cette personne.'
        : 'Remplace « yo » par « tú », car tu lui parles.',
      'Regarde « Ayer », « Ahora », « Mañana » : trouve le temps de chaque phrase.',
      `Conjugue « ${a} » au passé simple, « ${b} » au présent, « ${c} » au futur.`,
      `Écris : **${forms.join(' ; ')}**`,
    ],
  };
}

function emploi(rng: Rng, level: Level): QuestionDraft {
  if (level === 1) return reconnaitre(rng);
  if (level === 2) return distinguer(rng);
  if (level === 5) return recit(rng);
  return choisir(rng, level);
}

// ——— Notions ———

const COMMON = ['cycle4-2020', 'espagnol-college-2025', 'lv-college-2025', 'cervantes-pcic-futuro'];

const reguliersSkill: Skill = {
  id: 'e3-futur',
  title: 'Le futur des verbes réguliers',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Au **futur**, garde l’**infinitif** en entier et ajoute la **terminaison**.',
      `Elle est la même pour -ar, -er et -ir : ${SERIES}.`,
      'Exemple : hablar → hablaré (je parlerai).',
    ],
    source: `${PROGRAMME} — Le futur simple : verbes réguliers.`,
    sources: [...COMMON, ...REG.map((v) => `rae-dle-${v}`)],
  },
  sens: [
    {
      type: 'savais-tu',
      text: '« Je chanterai » tient en un seul mot en espagnol : « cantaré ».',
      source: 'rae-dle-cantar',
      citation: 'yo | cantaré',
    },
  ],
  generate: (rng, level) => conjugation(reguliers, rng, level),
};

const irreguliersSkill: Skill = {
  id: 'e3-futur-irreguliers',
  title: 'Le futur de tener, poner et hacer',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Tener, poner et hacer sont des **verbes irréguliers** : leur **radical** change au **futur**.',
      'Retiens : tener → tendr-, poner → pondr-, hacer → har-.',
      `Leur **terminaison** reste celle des réguliers : ${SERIES}.`,
    ],
    source: `${PROGRAMME} — Le futur simple : irréguliers tener, poner, hacer.`,
    sources: [...COMMON, 'rae-dle-tener', 'rae-dle-poner', 'rae-dle-hacer'],
  },
  sens: [
    {
      type: 'savais-tu',
      text: 'Au futur, un « d » apparaît dans « tener » et « poner ».',
      source: 'cervantes-pcic-futuro',
      citation: 'Interposición de –d–: tener, poner, salir…',
    },
  ],
  generate: (rng, level) => conjugation(irreguliers, rng, level),
};

const emploiSkill: Skill = {
  id: 'e3-futur-emploi',
  title: 'Le futur : parler de ce qui vient',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Le **futur** sert à dire ce qui se passera plus tard (« Iré mañana »).',
      'Repère les mots de temps : « ahora » (maintenant), « mañana » (demain), « ayer » (hier).',
    ],
    source: `${PROGRAMME} — Le futur : emploi (actions à venir).`,
    sources: [
      ...COMMON,
      'cervantes-pcic-indefinido',
      ...[...new Set([...TASKS.map((t) => t.verb), ...STORIES.flatMap((s) => [...s.verbs])])].flatMap((v) => [
        `rae-dle-${v}`,
        `rae-dle-passe-simple-${v}`,
      ]),
    ],
  },
  sens: [
    {
      type: 'usage',
      text: 'Pour annoncer « j’irai demain », tu peux dire « Iré mañana ».',
      source: 'cervantes-pcic-futuro',
      citation: 'Iré mañana.',
    },
  ],
  generate: (rng, level) => emploi(rng, level),
};

export const FUTUR_SKILLS: readonly Skill[] = [reguliersSkill, irreguliersSkill, emploiSkill];

export const FUTUR_CHAPTER: Chapter = {
  id: 'e3-futur',
  subject: 'espagnol',
  grade: '3e',
  domain: 'langue',
  title: 'Le futur',
  skills: FUTUR_SKILLS,
};
