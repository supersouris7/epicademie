import type { Chapter, Level, QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { SUBJONCTIF, type SubjVerb } from './conjugaisons-3e.generated.ts';
import { CONJUGAISONS } from './conjugaisons.generated.ts';
import { SUBJECTS, capital, de, distractors } from './passe-simple.ts';
import { PERSONS, PRONOUN, type Person } from './present-reguliers-faits.ts';
import { dotted, noAccent, options } from './present-reguliers.ts';

/**
 * Espagnol 3e — « Le subjonctif présent » (lot es-3e-03, docs/adr/0034). Programme : annexe 9 de l'arrêté du 5 mai 2025
 * (verbes réguliers, modifications orthographiques, diphtongue, affaiblissement, irréguliers courants ; « para que » et
 * « cuando » + subjonctif) et cycle 4 de 2020. Données citées : subjonctif-faits.ts.
 */

type Wrong = readonly [text: string, why: string];

const REGULAR = [
  'hablar',
  'cantar',
  'bailar',
  'trabajar',
  'escuchar',
  'estudiar',
  'comer',
  'beber',
  'aprender',
  'escribir',
  'abrir',
  'vivir',
] as const;
type Regular = (typeof REGULAR)[number];

const FR: Readonly<Record<SubjVerb, string>> = {
  hablar: 'parler',
  cantar: 'chanter',
  bailar: 'danser',
  trabajar: 'travailler',
  escuchar: 'écouter',
  estudiar: 'étudier',
  comer: 'manger',
  beber: 'boire',
  aprender: 'apprendre',
  escribir: 'écrire',
  abrir: 'ouvrir',
  vivir: 'vivre',
  proteger: 'protéger',
  coger: 'prendre',
  poder: 'pouvoir',
  volver: 'revenir',
  empezar: 'commencer',
  querer: 'vouloir',
  pedir: 'demander',
  repetir: 'répéter',
  tener: 'avoir',
  saber: 'savoir',
  hacer: 'faire',
  ser: 'être',
  ir: 'aller',
  poner: 'mettre',
  salir: 'sortir',
  venir: 'venir',
  decir: 'dire',
};

const RESTS: Readonly<Record<SubjVerb, string>> = {
  hablar: 'con el profesor',
  cantar: 'en el concierto',
  bailar: 'en la fiesta',
  trabajar: 'en equipo',
  escuchar: 'esta canción',
  estudiar: 'para el examen',
  comer: 'en el jardín',
  beber: 'agua',
  aprender: 'la lección',
  escribir: 'un mensaje',
  abrir: 'la ventana',
  vivir: 'cerca del colegio',
  proteger: 'la naturaleza',
  coger: 'el autobús',
  poder: 'venir a la fiesta',
  volver: 'pronto a casa',
  empezar: 'el trabajo',
  querer: 'jugar al fútbol',
  pedir: 'ayuda',
  repetir: 'la frase',
  tener: 'tiempo libre',
  saber: 'la respuesta',
  hacer: 'los deberes',
  ser: 'feliz',
  ir: 'al museo',
  poner: 'la mesa',
  salir: 'a tiempo',
  venir: 'con nosotros',
  decir: 'la verdad',
};

const IRREGULAR_FAMILY: Readonly<Partial<Record<SubjVerb, string>>> = {
  proteger: 'devant « a », le « g » s’écrit « j » pour garder le même son',
  coger: 'devant « a », le « g » s’écrit « j » pour garder le même son',
  poder: 'le « o » devient « ue », sauf avec « nosotros » et « vosotros »',
  volver: 'le « o » devient « ue », sauf avec « nosotros » et « vosotros »',
  empezar: 'le « e » devient « ie » (sauf « nosotros », « vosotros ») ; « z » devient « c » devant « e »',
  querer: 'le « e » devient « ie », sauf avec « nosotros » et « vosotros »',
  pedir: 'le « e » du radical devient « i » à toutes les personnes',
  repetir: 'le dernier « e » du radical devient « i » à toutes les personnes',
  tener: 'le radical vient de « tengo » : « teng- »',
  saber: 'le radical est à part : « sep- »',
  hacer: 'le radical vient de « hago » : « hag- »',
  ser: 'le radical est à part : « se- »',
  ir: 'le radical est à part : « vay- »',
  poner: 'le radical vient de « pongo » : « pong- »',
  salir: 'le radical vient de « salgo » : « salg- »',
  venir: 'le radical vient de « vengo » : « veng- »',
  decir: 'le radical vient de « digo » : « dig- »',
};
const HARD = Object.keys(IRREGULAR_FAMILY) as SubjVerb[];

const subj = (v: SubjVerb, p: Person): string => SUBJONCTIF[v][p];
const present = (v: Regular, p: Person): string => CONJUGAISONS[v].present[p];
const future = (v: Regular, p: Person): string => CONJUGAISONS[v].futur[p];

const vowel = (v: string) => (v.endsWith('ar') ? 'e' : 'a');
const ENDINGS = {
  e: { yo: 'e', tu: 'es', el: 'e', nosotros: 'emos', vosotros: 'éis', ellos: 'en' },
  a: { yo: 'a', tu: 'as', el: 'a', nosotros: 'amos', vosotros: 'áis', ellos: 'an' },
} as const;
/** Forme fabriquée sans tenir compte de l'irrégularité : radical de l'infinitif + terminaison du subjonctif. */
const naive = (v: SubjVerb, p: Person) => `${v.slice(0, -2)}${ENDINGS[vowel(v)][p]}`;

const ending = (v: SubjVerb, p: Person) => `Termine par « -${ENDINGS[vowel(v)][p]} » avec « ${PRONOUN[p]} ».`;

const SWAP = (v: string) =>
  v.endsWith('ar')
    ? 'Un verbe en -ar prend un « e » au subjonctif.'
    : 'Un verbe en -er ou -ir prend un « a » au subjonctif.';

const indicativeWrong = (v: Regular, p: Person): Wrong => [
  present(v, p),
  `« ${present(v, p)} » est au présent de l’indicatif. ${SWAP(v)}`,
];
const infinitiveWrong = (v: string): Wrong => [v, 'C’est l’infinitif : conjugue le verbe au subjonctif.'];
const personWrong = (v: SubjVerb, p: Person): Wrong[] =>
  PERSONS.filter((q) => subj(v, q) !== subj(v, p)).map(
    (q) => [subj(v, q), `« ${subj(v, q)} » va avec « ${PRONOUN[q]} », pas avec « ${PRONOUN[p]} ».`] as const,
  );
const accentWrong = (right: string): Wrong[] =>
  noAccent(right) === right ? [] : [[noAccent(right), `Il manque l’accent écrit : on écrit « ${right} ».`]];
const naiveWrong = (v: SubjVerb, p: Person): Wrong[] =>
  naive(v, p) === subj(v, p) ? [] : [[naive(v, p), `« ${v} » ne suit pas le modèle simple : ${IRREGULAR_FAMILY[v]}.`]];

const trapsOf = (list: readonly Wrong[]) => list.map(([text, why]) => ({ text, why }));

const typed = (right: string, wrong: readonly Wrong[]) => ({
  answer: { kind: 'text' as const, accepted: dotted(right) },
  traps: trapsOf(distractors(right, wrong, 99)),
});

const blanks = (forms: readonly string[]) => forms.map((f) => ({ mode: 'text' as const, accepted: [f] }));

// ——— 1. Formation ———

const FORM_HINT = 'Regarde la fin de l’infinitif : au subjonctif, la voyelle de la terminaison s’inverse.';

const formSteps = (v: SubjVerb, p: Person): string[] => [
  `Repère le verbe « ${v} » (${FR[v]}) et la fin de son infinitif.`,
  IRREGULAR_FAMILY[v]
    ? `Retiens sa particularité : ${IRREGULAR_FAMILY[v]}.`
    : `Enlève « -${v.slice(-2)} », puis prends la voyelle « ${vowel(v)} ».`,
  `${ending(v, p)} Écris : **${subj(v, p)}**`,
];

const MESSAGES = [
  { who: 'Clara', verbs: ['tener', 'hacer', 'ir'], rests: ['tiempo libre', 'deporte', 'al concierto'] },
  { who: 'Javier', verbs: ['saber', 'poder', 'volver'], rests: ['la respuesta', 'descansar', 'pronto a casa'] },
  { who: 'Inés', verbs: ['venir', 'ser', 'salir'], rests: ['a la fiesta', 'feliz', 'a tiempo'] },
  { who: 'Gonzalo', verbs: ['empezar', 'pedir', 'coger'], rests: ['bien el curso', 'ayuda', 'el tren a tiempo'] },
] as const;

function formation(rng: Rng, level: Level): QuestionDraft {
  if (level === 1 || level === 2) {
    const v = rng.pick(REGULAR);
    const p = rng.pick(level === 1 ? (['yo', 'tu', 'el'] as const) : PERSONS);
    const right = subj(v, p);
    const pool =
      level === 1
        ? [indicativeWrong(v, p), infinitiveWrong(v)]
        : [indicativeWrong(v, p), ...rng.shuffle(personWrong(v, p)), infinitiveWrong(v)];
    const { answer, traps } = options(rng, right, distractors(right, pool, level === 1 ? 2 : 3));
    return {
      prompt: `Choisis le subjonctif présent de « ${v} » (${FR[v]}) : « Ojalá ${PRONOUN[p]} … ${RESTS[v]}. »`,
      answer,
      traps,
      hint: FORM_HINT,
      steps: formSteps(v, p),
    };
  }
  if (level === 3) {
    const v = rng.pick(REGULAR);
    const p = rng.pick(PERSONS);
    return {
      prompt: `Complète au subjonctif présent avec « ${v} » (${FR[v]}), accents compris : « Ojalá ${PRONOUN[p]} … ${RESTS[v]}. »`,
      answer: { kind: 'cloze', parts: [`Ojalá ${PRONOUN[p]} `, ` ${RESTS[v]}.`], blanks: blanks([subj(v, p)]) },
      hint: FORM_HINT,
      steps: formSteps(v, p),
    };
  }
  if (level === 4) {
    const v = rng.pick(HARD);
    const s = rng.pick(SUBJECTS);
    const right = subj(v, s.person);
    return {
      prompt: `Écris le verbe au subjonctif présent, accents compris : « Ojalá ${s.text} … (${v}) ${RESTS[v]}. »`,
      ...typed(right, [...accentWrong(right), ...naiveWrong(v, s.person), ...personWrong(v, s.person)]),
      hint: 'Ce verbe a une particularité : pense à sa première personne du présent, ou à son radical à part.',
      steps: [
        `Remplace le sujet par un pronom : ${s.why}`,
        `Retiens la particularité de « ${v} » : ${IRREGULAR_FAMILY[v]}.`,
        `${ending(v, s.person)} Écris : **${right}**`,
      ],
    };
  }
  const m = rng.pick(MESSAGES);
  const p = rng.pick(['el', 'tu'] as const);
  const forms = m.verbs.map((v) => subj(v, p));
  const lead = p === 'el' ? ` ${m.who} ` : ' tú ';
  const task = p === 'el' ? `souhaite ces choses en parlant ${de(m.who)}` : `souhaite ces choses à ${m.who} (« tú »)`;
  return {
    prompt: `Lis le message, puis ${task}. Complète au subjonctif présent, accents compris.`,
    figure: {
      kind: 'document',
      title: `Le message ${de(m.who)}`,
      lines: [`Soy ${m.who}. Mañana es un día importante.`, 'Necesito tus buenos deseos.'],
      credit: 'Texte écrit pour l’exercice.',
    },
    answer: {
      kind: 'cloze',
      parts: [
        `Ojalá${lead}`,
        ` (${m.verbs[0]}) ${m.rests[0]}. Ojalá${lead}`,
        ` (${m.verbs[1]}) ${m.rests[1]}. Ojalá${lead}`,
        ` (${m.verbs[2]}) ${m.rests[2]}.`,
      ],
      blanks: blanks(forms),
    },
    hint: 'Cherche le sujet de chaque souhait, puis la particularité de chaque verbe.',
    steps: [
      'Repère après chaque « Ojalá » le sujet et le verbe entre parenthèses.',
      'Cherche la particularité de chaque verbe : radical ou voyelle qui change.',
      `Écris : **${forms.join(' ; ')}**`,
    ],
  };
}

// ——— 2. Souhait et ordre ———

const WISH_VERBS = ['cantar', 'bailar', 'comer', 'escribir', 'estudiar', 'trabajar', 'escuchar', 'aprender'] as const;

/** Souhait (« Ojalá… ») contre simple fait ou question. */
function reconnaitreSouhait(rng: Rng): QuestionDraft {
  const v = rng.pick(WISH_VERBS);
  const right = `Ojalá ${subj(v, 'tu')} ${RESTS[v]}.`;
  const now = present(v, 'tu');
  const { answer, traps } = options(rng, right, [
    [`${capital(now)} ${RESTS[v]}.`, 'Cette phrase constate un fait : elle ne souhaite rien.'],
    [`¿${capital(now)} ${RESTS[v]}?`, 'C’est une question : elle demande une information.'],
  ]);
  return {
    prompt: `Choisis la phrase qui exprime un souhait à propos de « ${v} » (${FR[v]}).`,
    answer,
    traps,
    hint: 'Cherche le mot qui veut dire « pourvu que ».',
    steps: [
      'Lis les trois phrases : constat, question ou souhait ?',
      'Repère « Ojalá », qui veut dire « pourvu que ».',
      `Choisis : **${right}**`,
    ],
  };
}

const TRIGGERS = [
  { es: 'Quiero que', fr: 'je veux que' },
  { es: 'Te pido que', fr: 'je te demande de' },
  { es: 'Ojalá', fr: 'pourvu que' },
] as const;

const ORDERS: readonly { readonly v: Regular; readonly fr: string }[] = [
  { v: 'cantar', fr: 'tu chantes au concert' },
  { v: 'comer', fr: 'tu manges au jardin' },
  { v: 'escribir', fr: 'tu écrives un message' },
  { v: 'abrir', fr: 'tu ouvres la fenêtre' },
  { v: 'hablar', fr: 'tu parles avec le professeur' },
  { v: 'beber', fr: 'tu boives de l’eau' },
  { v: 'aprender', fr: 'tu apprennes la leçon' },
  { v: 'bailar', fr: 'tu danses à la fête' },
];

function phraseCorrecte(rng: Rng): QuestionDraft {
  const o = rng.pick(ORDERS);
  const rest = RESTS[o.v];
  const right = `Quiero que ${subj(o.v, 'tu')} ${rest}.`;
  const { answer, traps } = options(rng, right, [
    [`Quiero que ${present(o.v, 'tu')} ${rest}.`, 'Après « quiero que », le verbe se met au subjonctif.'],
    [`Quiero que ${o.v} ${rest}.`, 'Après « que », il faut un verbe conjugué, pas l’infinitif.'],
    [`Quiero que ${future(o.v, 'tu')} ${rest}.`, 'Après « quiero que », on ne met pas le futur.'],
  ]);
  return {
    prompt: `Choisis la phrase correcte pour dire « Je veux que ${o.fr} ».`,
    answer,
    traps,
    hint: 'Regarde le verbe placé après « que » : à quel mode doit-il être ?',
    steps: [
      'Repère « Quiero que » : tu exprimes une volonté.',
      'Cherche après « que » un verbe au subjonctif présent.',
      `Choisis : **${right}**`,
    ],
  };
}

function completerSouhait(rng: Rng): QuestionDraft {
  const v = rng.pick(WISH_VERBS);
  const trigger = rng.pick(TRIGGERS);
  const p = trigger.es === 'Te pido que' ? 'tu' : rng.pick(['tu', 'nosotros', 'ellos'] as const);
  const right = subj(v, p);
  return {
    prompt: `Complète avec « ${v} » (${FR[v]}), accents compris : « ${trigger.es} ${PRONOUN[p]} … ${RESTS[v]}. »`,
    answer: { kind: 'cloze', parts: [`${trigger.es} ${PRONOUN[p]} `, ` ${RESTS[v]}.`], blanks: blanks([right]) },
    hint: 'Après un souhait ou une demande, quel mode vient ensuite ?',
    steps: [
      `Repère « ${trigger.es} » (${trigger.fr}) : le subjonctif suit.`,
      `Prends « ${v} » et la voyelle « ${vowel(v)} » du subjonctif.`,
      `${ending(v, p)} Écris : **${right}**`,
    ],
  };
}

const COMMANDS: readonly SubjVerb[] = ['abrir', 'comer', 'escribir', 'hacer', 'poner', 'venir', 'salir', 'decir'];
const WHO = ['Mamá', 'Papá', 'La profesora', 'El entrenador'] as const;

function rapporterOrdre(rng: Rng): QuestionDraft {
  const v = rng.pick(COMMANDS);
  const who = rng.pick(WHO);
  const order = SUBJONCTIF[v].imperatifTu;
  const rest = RESTS[v];
  const right = subj(v, 'tu');
  return {
    prompt: `${who} te dit : « ${capital(order)} ${rest}. » Écris le verbe qui manque : « ${who} quiere que tú … ${rest}. »`,
    ...typed(right, [
      [order, 'C’est l’impératif de l’ordre direct. Après « quiere que », passe au subjonctif.'],
      [v, 'C’est l’infinitif : après « que », conjugue le verbe.'],
      ...naiveWrong(v, 'tu'),
      [subj(v, 'el'), `« ${subj(v, 'el')} » va avec « él » : ici le sujet est « tú ».`],
    ]),
    hint: 'Retrouve l’infinitif du verbe de l’ordre, puis mets-le au subjonctif avec « tú ».',
    steps: [
      `Repère l’ordre « ${order} » : c’est le verbe « ${v} » (${FR[v]}).`,
      'Remarque « quiere que » : un ordre rapporté passe au subjonctif.',
      `Conjugue avec « tú ». Écris : **${right}**`,
    ],
  };
}

const NOTES = [
  { who: 'la profesora', verbs: ['abrir', 'escribir', 'escuchar'], rests: ['los libros', 'la fecha', 'el diálogo'] },
  { who: 'el entrenador', verbs: ['beber', 'trabajar', 'venir'], rests: ['agua', 'en equipo', 'a tiempo'] },
  { who: 'el director', verbs: ['hacer', 'poner', 'salir'], rests: ['silencio', 'las mochilas aquí', 'sin correr'] },
] as const;

function consignes(rng: Rng): QuestionDraft {
  const n = rng.pick(NOTES);
  const p = rng.pick(['nosotros', 'ellos'] as const);
  const forms = n.verbs.map((v) => subj(v, p));
  const subject = p === 'nosotros' ? 'nosotros' : 'los alumnos';
  const lead = `${capital(n.who)} quiere que ${subject} `;
  return {
    prompt: `Lis les consignes, puis rapporte-les avec « quiere que ${subject} ». Complète, accents compris.`,
    figure: {
      kind: 'document',
      title: `Les consignes : ${n.who}`,
      lines: n.verbs.map((v, i) => `${capital(SUBJONCTIF[v].imperatifVosotros)} ${n.rests[i]}.`),
      credit: 'Texte écrit pour l’exercice.',
    },
    answer: {
      kind: 'cloze',
      parts: [lead, ` ${n.rests[0]}, que `, ` ${n.rests[1]} y que `, ` ${n.rests[2]}.`],
      blanks: blanks(forms),
    },
    hint: 'Retrouve l’infinitif de chaque consigne, puis mets-le au subjonctif pour le bon sujet.',
    steps: [
      `Retrouve les infinitifs : ${n.verbs.map((v) => `« ${v} »`).join(', ')}.`,
      p === 'nosotros'
        ? 'Mets chaque verbe au subjonctif avec « nosotros ».'
        : 'Remplace « los alumnos » par « ellos », puis conjugue chaque verbe.',
      `Écris : **${forms.join(' ; ')}**`,
    ],
  };
}

function souhait(rng: Rng, level: Level): QuestionDraft {
  if (level === 1) return reconnaitreSouhait(rng);
  if (level === 2) return phraseCorrecte(rng);
  if (level === 3) return completerSouhait(rng);
  if (level === 4) return rapporterOrdre(rng);
  return consignes(rng);
}

// ——— 3. Défense ———

const BAN_VERBS = ['hablar', 'cantar', 'bailar', 'comer', 'beber', 'escribir', 'abrir', 'trabajar'] as const;
const IRREGULAR_BANS: readonly SubjVerb[] = [
  'hacer',
  'poner',
  'salir',
  'venir',
  'decir',
  'tener',
  'ser',
  'ir',
  'volver',
  'pedir',
];

const banSteps = (v: SubjVerb, p: 'tu' | 'vosotros'): string[] => [
  `Repère le verbe « ${v} » (${FR[v]}) et la personne « ${PRONOUN[p]} ».`,
  'Pour défendre, commence par « no », puis prends le subjonctif présent.',
  ...(IRREGULAR_FAMILY[v]
    ? [`Retiens sa particularité : ${IRREGULAR_FAMILY[v]}.`, `Écris : **no ${subj(v, p)}**`]
    : [`${ending(v, p)} Écris : **no ${subj(v, p)}**`]),
];
const BAN_HINT = 'Après « no », l’ordre ne garde pas la forme affirmative : pense au subjonctif.';

function choisirDefense(rng: Rng, level: 1 | 2): QuestionDraft {
  const v = rng.pick(BAN_VERBS);
  const right = `¡No ${subj(v, 'tu')}!`;
  const wrong: Wrong[] = [
    [`¡${capital(SUBJONCTIF[v].imperatifTu)}!`, 'C’est un ordre affirmatif : il demande de le faire.'],
    [`No ${present(v, 'tu')}.`, 'C’est un constat (« tu ne le fais pas »), pas un ordre.'],
  ];
  const near: Wrong[] = [
    [`¡No ${present(v, 'tu')}!`, 'La défense emploie le subjonctif, pas le présent de l’indicatif.'],
    [`¡No ${SUBJONCTIF[v].imperatifTu}!`, 'Après « no », on ne garde pas l’impératif affirmatif.'],
    [`¡No ${SUBJONCTIF[v].imperatifVosotros}!`, 'Cette forme s’adresse à plusieurs, et « no » demande le subjonctif.'],
  ];
  const { answer, traps } = options(rng, right, level === 1 ? wrong : near);
  return {
    prompt:
      level === 1
        ? `Choisis la phrase qui interdit à un ami (« tú ») de « ${v} » (${FR[v]}).`
        : `Choisis la seule forme correcte pour dire à un ami (« tú ») de ne pas ${FR[v]}.`,
    answer,
    traps,
    hint: BAN_HINT,
    steps: banSteps(v, 'tu'),
  };
}

/** Complément qui rend chaque ordre naturel (niveau 4). */
const BAN_RESTS: Readonly<Partial<Record<SubjVerb, string>>> = {
  hacer: 'ruido',
  poner: 'los pies aquí',
  salir: 'ahora',
  venir: 'tarde',
  decir: 'eso',
  tener: 'miedo',
  ser: 'así',
  ir: 'allí',
  volver: 'tarde',
  pedir: 'más',
};

function interdire(rng: Rng, v: SubjVerb, p: 'tu' | 'vosotros'): QuestionDraft {
  const order = p === 'tu' ? SUBJONCTIF[v].imperatifTu : SUBJONCTIF[v].imperatifVosotros;
  const right = subj(v, p);
  const rest = BAN_RESTS[v] ? ` ${BAN_RESTS[v]}` : '';
  return {
    prompt: `Transforme l’ordre (à « ${PRONOUN[p]} ») en défense, avec « ${v} » (${FR[v]}), accents compris : « ¡${capital(order)}${rest}! » → « ¡No …${rest}! »`,
    answer: { kind: 'cloze', parts: ['¡No ', `${rest}!`], blanks: blanks([right]) },
    hint: BAN_HINT,
    steps: banSteps(v, p),
  };
}

const PLANS = [
  { who: 'Antonio', verbs: ['comer', 'hablar', 'abrir'], rests: ['en la sala', 'muy fuerte', 'las ventanas'] },
  { who: 'Lucía', verbs: ['beber', 'cantar', 'escribir'], rests: ['aquí', 'en la biblioteca', 'en la mesa'] },
  { who: 'Pablo', verbs: ['salir', 'poner', 'hacer'], rests: ['solo', 'los pies en la silla', 'fotos'] },
  { who: 'Elena', verbs: ['bailar', 'venir', 'decir'], rests: ['en clase', 'tarde', 'mentiras'] },
  { who: 'Marta', verbs: ['trabajar', 'ir', 'volver'], rests: ['de noche', 'sola', 'tarde'] },
  { who: 'Diego', verbs: ['pedir', 'ser', 'tener'], rests: ['más dulces', 'egoísta', 'miedo'] },
] as const;

function interdireProjets(rng: Rng): QuestionDraft {
  const m = rng.pick(PLANS);
  const forms = m.verbs.map((v) => subj(v, 'tu'));
  return {
    prompt: `Lis les projets ${de(m.who)}, puis interdis chaque action (« tú »). Complète, accents compris.`,
    figure: {
      kind: 'document',
      title: `Les projets ${de(m.who)}`,
      lines: m.verbs.map((v, i) => `Voy a ${v} ${m.rests[i]}.`),
      credit: 'Texte écrit pour l’exercice.',
    },
    answer: {
      kind: 'cloze',
      parts: [`${m.who}, ¡no `, ` ${m.rests[0]}! ¡No `, ` ${m.rests[1]}! ¡Y no `, ` ${m.rests[2]}!`],
      blanks: blanks(forms),
    },
    hint: 'Dans le message, « voy a » annonce chaque action : garde l’infinitif et transforme-le.',
    steps: [
      'Repère les trois infinitifs placés après « Voy a ».',
      'Conjugue chaque verbe au subjonctif présent avec « tú ».',
      `Écris : **${forms.join(' ; ')}**`,
    ],
  };
}

function defense(rng: Rng, level: Level): QuestionDraft {
  if (level === 1 || level === 2) return choisirDefense(rng, level);
  if (level === 3) return interdire(rng, rng.pick(BAN_VERBS), 'tu');
  if (level === 4) return interdire(rng, rng.pick(IRREGULAR_BANS), rng.pick(['tu', 'vosotros'] as const));
  return interdireProjets(rng);
}

// ——— 4. Emplois fréquents ———

const MEANINGS: readonly (readonly [es: string, right: string, past: string, other: string, key: string])[] = [
  [
    'Cuando llegues, comeremos.',
    'Quand tu arriveras, nous mangerons.',
    'Quand tu es arrivé, nous avons mangé.',
    'Pour que tu arrives, nous mangerons.',
    'cuando',
  ],
  [
    'Cuando trabajes, aprenderás mucho.',
    'Quand tu travailleras, tu apprendras beaucoup.',
    'Quand tu travaillais, tu apprenais beaucoup.',
    'Il est bon que tu travailles beaucoup.',
    'cuando',
  ],
  [
    'Te lo doy para que lo uses.',
    'Je te le donne pour que tu l’utilises.',
    'Je te l’ai donné et tu l’as utilisé.',
    'Je te le donne quand tu l’utiliseras.',
    'para que',
  ],
  [
    'Hablo despacio para que comprendas.',
    'Je parle lentement pour que tu comprennes.',
    'J’ai parlé lentement et tu as compris.',
    'Je parlerai lentement quand tu comprendras.',
    'para que',
  ],
  [
    'Es bueno que estudies.',
    'C’est bien que tu étudies.',
    'C’était bien quand tu étudiais.',
    'C’est bien : tu étudieras demain.',
    'es bueno que',
  ],
  [
    'Es bueno que bebas agua.',
    'C’est bien que tu boives de l’eau.',
    'C’était bien, tu as bu de l’eau.',
    'Tu boiras de l’eau quand ce sera bon.',
    'es bueno que',
  ],
  [
    'Cuando vuelvas, hablaremos.',
    'Quand tu reviendras, nous parlerons.',
    'Quand tu es revenu, nous avons parlé.',
    'Pour que tu reviennes, nous parlerons.',
    'cuando',
  ],
];
const KEY_FR: Readonly<Record<string, string>> = {
  cuando: '« cuando » + subjonctif annonce un moment à venir',
  'para que': '« para que » veut dire « pour que » : c’est un but',
  'es bueno que': '« es bueno que » veut dire « c’est bien que »',
};

function comprendre(rng: Rng): QuestionDraft {
  const [es, right, past, other, key] = rng.pick(MEANINGS);
  const { answer, traps } = options(rng, right, [
    [past, 'La phrase espagnole ne raconte pas un moment passé.'],
    [other, `Regarde bien le début : ${KEY_FR[key]}.`],
  ]);
  return {
    prompt: `Lis la phrase « ${es} » et choisis son sens.`,
    answer,
    traps,
    hint: 'Cherche le mot de liaison, puis demande-toi si le moment est passé ou à venir.',
    steps: [`Repère « ${key} » dans la phrase.`, `Retiens que ${KEY_FR[key]}.`, `Choisis : **${right}**`],
  };
}

interface Use {
  readonly before: string;
  readonly after: string;
  readonly v: SubjVerb;
  readonly p: Person;
  readonly key: 'cuando' | 'para que' | 'es bueno que';
}
const use = (key: Use['key'], before: string, v: SubjVerb, p: Person, after: string): Use => ({
  key,
  before,
  v,
  p,
  after,
});

const USES: readonly Use[] = [
  use('cuando', 'Cuando tú', 'trabajar', 'tu', 'aquí, hablaremos.'),
  use('cuando', 'Cuando nosotros', 'comer', 'nosotros', 'juntos, cantaremos.'),
  use('cuando', 'Cuando ellos', 'escribir', 'ellos', 'el mensaje, saldremos.'),
  use('para que', 'Hablo despacio para que tú', 'aprender', 'tu', 'la lección.'),
  use('para que', 'Pongo música para que ellos', 'bailar', 'ellos', 'en la fiesta.'),
  use('para que', 'Abro el libro para que nosotros', 'estudiar', 'nosotros', 'juntos.'),
  use('es bueno que', 'Es bueno que tú', 'beber', 'tu', 'agua.'),
  use('es bueno que', 'Es bueno que vosotros', 'escuchar', 'vosotros', 'a los demás.'),
  use('es bueno que', 'Es bueno que ellos', 'cantar', 'ellos', 'en el coro.'),
];

const HARD_USES: readonly Use[] = [
  use('cuando', 'Cuando mi hermano', 'tener', 'el', 'quince años, viajará.'),
  use('cuando', 'Cuando mis padres', 'volver', 'ellos', 'a casa, cenaremos.'),
  use('cuando', 'Cuando Inés y yo', 'poder', 'nosotros', ', iremos al cine.'),
  use('para que', 'Te llamo para que mi abuela', 'saber', 'el', 'la noticia.'),
  use('para que', 'Mamá nos avisa para que Clara y yo', 'coger', 'nosotros', 'el autobús.'),
  use('para que', 'Explico el problema para que mis primos', 'proteger', 'ellos', 'la naturaleza.'),
  use('es bueno que', 'Es bueno que mi hermano', 'pedir', 'el', 'ayuda.'),
  use('es bueno que', 'Es bueno que tus primos', 'hacer', 'ellos', 'deporte.'),
  use('es bueno que', 'Es bueno que usted', 'decir', 'el', 'la verdad.'),
];

const sentenceOf = (u: Use, verb: string) => `${u.before} ${verb}${u.after.startsWith(',') ? '' : ' '}${u.after}`;
const useSteps = (u: Use): string[] => [
  u.key === 'cuando'
    ? 'Repère « cuando » devant un moment à venir : mets le subjonctif.'
    : `Repère « ${u.key} » : le verbe qui suit se met au subjonctif.`,
  `Cherche le sujet : conjugue « ${u.v} » comme avec « ${PRONOUN[u.p]} ».`,
  ...(IRREGULAR_FAMILY[u.v]
    ? [`Retiens sa particularité : ${IRREGULAR_FAMILY[u.v]}.`, `Écris : **${subj(u.v, u.p)}**`]
    : [`${ending(u.v, u.p)} Écris : **${subj(u.v, u.p)}**`]),
];

function choisirEmploi(rng: Rng): QuestionDraft {
  const u = rng.pick(USES);
  const v = u.v as Regular;
  const right = subj(v, u.p);
  const { answer, traps } = options(rng, right, [
    indicativeWrong(v, u.p),
    [future(v, u.p), `Après « ${u.key} », l’espagnol ne met pas le futur.`],
    infinitiveWrong(v),
  ]);
  return {
    prompt: `Choisis la forme de « ${v} » (${FR[v]}) : « ${sentenceOf(u, '…')} »`,
    answer,
    traps,
    hint: 'Regarde le mot de liaison : quel mode réclame-t-il ici ?',
    steps: useSteps(u),
  };
}

function completerEmploi(rng: Rng): QuestionDraft {
  const u = rng.pick(USES);
  return {
    prompt: `Complète avec « ${u.v} » (${FR[u.v]}), accents compris : « ${sentenceOf(u, '…')} »`,
    answer: {
      kind: 'cloze',
      parts: [`${u.before} `, `${u.after.startsWith(',') ? '' : ' '}${u.after}`],
      blanks: blanks([subj(u.v, u.p)]),
    },
    hint: 'Repère le mot de liaison, puis la personne du sujet.',
    steps: useSteps(u),
  };
}

function emploiDifficile(rng: Rng): QuestionDraft {
  const u = rng.pick(HARD_USES);
  const right = subj(u.v, u.p);
  return {
    prompt: `Écris le verbe « ${u.v} » (${FR[u.v]}), accents compris : « ${sentenceOf(u, '…')} »`,
    ...typed(right, [...accentWrong(right), ...naiveWrong(u.v, u.p), ...personWrong(u.v, u.p)]),
    hint: 'Trouve le pronom qui remplace le sujet, puis pense à la particularité du verbe.',
    steps: useSteps(u),
  };
}

const STORIES = [
  {
    who: 'Clara',
    habit: 'trabajar',
    habitRest: 'en el jardín, escucho música',
    next: 'comer',
    nextRest: 'en casa, te llamaré',
    goal: 'venir',
    goalRest: 'a verme',
  },
  {
    who: 'Javier',
    habit: 'estudiar',
    habitRest: 'en casa, bebo agua',
    next: 'escribir',
    nextRest: 'el mensaje, te llamaré',
    goal: 'saber',
    goalRest: 'la noticia',
  },
  {
    who: 'Inés',
    habit: 'cantar',
    habitRest: 'en el coro, soy feliz',
    next: 'abrir',
    nextRest: 'el regalo, te llamaré',
    goal: 'escuchar',
    goalRest: 'mi reacción',
  },
  {
    who: 'Antonio',
    habit: 'comer',
    habitRest: 'en el comedor, hablo mucho',
    next: 'trabajar',
    nextRest: 'en el jardín, abriré la puerta',
    goal: 'poder',
    goalRest: 'entrar',
  },
  {
    who: 'Lucía',
    habit: 'bailar',
    habitRest: 'en la plaza, canto también',
    next: 'estudiar',
    nextRest: 'la lección, grabaré un vídeo',
    goal: 'aprender',
    goalRest: 'conmigo',
  },
  {
    who: 'Pablo',
    habit: 'escribir',
    habitRest: 'un poema, escucho música',
    next: 'cantar',
    nextRest: 'en el concierto, grabaré un vídeo',
    goal: 'poder',
    goalRest: 'verme',
  },
] as const;

/** Niveau 5 : « cuando » d'habitude (indicatif) contre « cuando » à venir et « para que » (subjonctif). */
function recit(rng: Rng): QuestionDraft {
  const s = rng.pick(STORIES);
  const forms = [present(s.habit, 'yo'), subj(s.next, 'yo'), subj(s.goal, 'tu')] as const;
  return {
    prompt: 'Complète le message au présent de l’indicatif ou du subjonctif, un mot par trou, accents compris.',
    figure: {
      kind: 'document',
      title: `Le message ${de(s.who)}`,
      lines: [`Soy ${s.who}.`, 'Primero cuento una costumbre, después mi plan para mañana.'],
      credit: 'Texte écrit pour l’exercice.',
    },
    answer: {
      kind: 'cloze',
      parts: [
        'Siempre, cuando yo ',
        ` (${s.habit}) ${s.habitRest}. Mañana, cuando yo `,
        ` (${s.next}) ${s.nextRest} para que tú `,
        ` (${s.goal}) ${s.goalRest}.`,
      ],
      blanks: blanks(forms),
    },
    hint: 'Une habitude et un moment à venir ne demandent pas le même mode après « cuando ».',
    steps: [
      'Repère « Siempre » : c’est une habitude, garde le présent de l’indicatif.',
      'Repère « Mañana » et « para que » : mets le subjonctif.',
      `Écris : **${forms.join(' ; ')}**`,
    ],
  };
}

function emplois(rng: Rng, level: Level): QuestionDraft {
  if (level === 1) return comprendre(rng);
  if (level === 2) return choisirEmploi(rng);
  if (level === 3) return completerEmploi(rng);
  if (level === 4) return emploiDifficile(rng);
  return recit(rng);
}

// ——— Notions ———

const PROGRAMME =
  'Programme du cycle 4 (2020), en vigueur en 3e ; programme d’espagnol du collège (arrêté du 5 mai 2025, annexe 9), classe de 3e';
const COMMON = ['cycle4-2020', 'espagnol-college-2025', 'lv-college-2025', 'cervantes-pcic-subjuntivo'];
const dle = (verbs: Iterable<string>) => [...new Set(verbs)].map((v) => `rae-dle-subj3e-${v}`);

const formationSkill: Skill = {
  id: 'e3-subjonctif-formation',
  title: 'Le subjonctif présent : la formation',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Au **subjonctif** présent, un verbe en -ar prend « e » (hablar → hable).',
      'Un verbe en -er ou -ir prend « a » (comer → coma, vivir → viva).',
      'Certains verbes changent aussi de **radical** (querer → quiera).',
    ],
    source: `${PROGRAMME} — Le présent du subjonctif : formation.`,
    sources: [...COMMON, ...dle(Object.keys(SUBJONCTIF))],
  },
  sens: [
    {
      type: 'savais-tu',
      text: 'Au subjonctif, « hablar » donne « hable » : le « a » laisse sa place à un « e ».',
      source: 'rae-dle-subj3e-hablar',
      citation: 'yo | hable',
    },
  ],
  generate: formation,
};

const souhaitSkill: Skill = {
  id: 'e3-subjonctif-souhait',
  title: 'Souhaiter et demander avec le subjonctif',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Après « ojalá » (pourvu que) et « quiero que », mets le **subjonctif**.',
      'Un ordre rapporté aussi : « Mira » devient « Quiere que mires ».',
    ],
    source: `${PROGRAMME} — Le présent du subjonctif : exprimer un souhait, un ordre.`,
    sources: [...COMMON, ...dle([...WISH_VERBS, ...COMMANDS, ...NOTES.flatMap((n) => [...n.verbs])])],
  },
  sens: [
    {
      type: 'usage',
      text: 'Pour souhaiter bonne chance à un ami, tu peux dire « Ojalá que tengas suerte ».',
      source: 'cervantes-pcic-subjuntivo',
      citation: 'Ojalá que tengas suerte.',
    },
  ],
  generate: souhait,
};

const defenseSkill: Skill = {
  id: 'e3-subjonctif-defense',
  title: 'La défense : l’impératif négatif',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Une **défense** dit de ne pas faire quelque chose.',
      'Écris « no » puis le **subjonctif** présent : « ¡Mira! » devient « ¡No mires! ».',
    ],
    source: `${PROGRAMME} — Phrase impérative et présent du subjonctif : la défense.`,
    sources: [...COMMON, ...dle([...BAN_VERBS, ...IRREGULAR_BANS, ...PLANS.flatMap((m) => [...m.verbs])])],
  },
  sens: [
    {
      type: 'usage',
      text: 'Pour retenir un ami, « No te vayas » veut dire « Ne t’en va pas ».',
      source: 'cervantes-pcic-subjuntivo',
      citation: 'No te vayas.',
    },
  ],
  generate: defense,
};

const emploisSkill: Skill = {
  id: 'e3-subjonctif-emplois',
  title: 'Le subjonctif : cuando, para que, es bueno que',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Mets le **subjonctif** après « para que » (pour que) et « es bueno que ».',
      'Après « cuando » (quand) pour un moment à venir aussi : « Cuando llegues ».',
      'Pour une habitude, garde l’indicatif : « Cuando llego, como ».',
    ],
    source: `${PROGRAMME} — Subordonnées de but (para que) et temporelle (cuando + subjonctif).`,
    sources: [
      ...COMMON,
      ...dle([...USES, ...HARD_USES].map((u) => u.v)),
      ...dle(STORIES.flatMap((s) => [s.next, s.goal])),
      ...STORIES.map((s) => `rae-dle-${s.habit}`),
    ],
  },
  sens: [
    {
      type: 'usage',
      text: 'En donnant un objet : « Te lo doy para que lo uses » (pour que tu l’utilises).',
      source: 'cervantes-pcic-subjuntivo',
      citation: 'Te lo doy para que lo uses.',
    },
  ],
  generate: emplois,
};

export const SUBJONCTIF_SKILLS: readonly Skill[] = [formationSkill, souhaitSkill, defenseSkill, emploisSkill];

export const SUBJONCTIF_CHAPTER: Chapter = {
  id: 'e3-subjonctif',
  subject: 'espagnol',
  grade: '3e',
  domain: 'langue',
  title: 'Le subjonctif présent',
  skills: SUBJONCTIF_SKILLS,
};
