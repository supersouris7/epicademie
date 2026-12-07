import type { Chapter, Level, QuestionDraft, Sens, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { CONJUGAISONS } from './conjugaisons.generated.ts';
import { PRESENT_4E } from './conjugaisons-4e.generated.ts';
import {
  ENCLISE,
  FUTUR_PROCHE,
  GERONDIO_IRREGULIER,
  GERONDIO_REGULIER,
  IMPERATIF_REGULIER,
  TU_IRREGULIER,
  type Enclise,
} from './gerondif-futur-imperatif-faits.ts';
import { PRESENT } from './present-irreguliers-faits.ts';
import { capital, dotted, noAccent, options } from './present-reguliers.ts';
import { PERSONS, PRONOUN, type Person } from './present-reguliers-faits.ts';
import { PRESENT_SER_ESTAR } from './ser-estar-hay-faits.ts';

/**
 * Espagnol 4e — « Gérondif, futur proche, impératif » (lot es-4e-02, docs/adr/0034). Programme : annexe 9 de l'arrêté du
 * 5 mai 2025, classe de 4e (estar + gérondif ; futur proche « Vamos a cantar » ; impératif à la 2e personne du singulier et
 * du pluriel ; enclise avec l'infinitif, le gérondif et l'impératif). Formes : Diccionario panhispánico de dudas (modèles
 * de conjugaison, article « tilde ») ; chaque fait y porte sa source et sa citation (voir gerondif-futur-imperatif-faits.ts).
 */

const PROGRAMME = 'Programme d’espagnol du collège (arrêté du 5 mai 2025, annexe 9), classe de 4e';

type Wrong = readonly [text: string, why: string];

const must = <T>(value: T | undefined): T => {
  if (value === undefined) throw new Error('valeur absente');
  return value;
};
const at = <T>(list: readonly T[], i: number): T => must(list[i]);
const personAt = (forms: string, p: Person): string => at(forms.split(' '), PERSONS.indexOf(p));
/** Forme de « estar », de « ser » ou de « ir » au présent. */
const estar = (p: Person): string => personAt(PRESENT_SER_ESTAR.estar, p);
const ser = (p: Person): string => personAt(PRESENT_SER_ESTAR.ser, p);
const ir = (p: Person): string => PRESENT.ir[p];
const FIRST: readonly Person[] = ['yo', 'tu', 'el'];

/** Sujets des phrases d'exercice : texte espagnol et équivalent français. */
const SUBJECT: Readonly<Record<Person, readonly { readonly es: string; readonly fr: string }[]>> = {
  yo: [{ es: 'yo', fr: 'je' }],
  tu: [{ es: 'tú', fr: 'tu' }],
  el: [
    { es: 'Clara', fr: 'Clara' },
    { es: 'Javier', fr: 'Javier' },
    { es: 'mi hermano', fr: 'mon frère' },
    { es: 'mi profesora', fr: 'ma professeure' },
  ],
  nosotros: [{ es: 'nosotros', fr: 'nous' }],
  vosotros: [{ es: 'vosotros', fr: 'vous' }],
  ellos: [
    { es: 'mis amigos', fr: 'mes amis' },
    { es: 'mis padres', fr: 'mes parents' },
    { es: 'Inés y Javier', fr: 'Inés et Javier' },
  ],
};
const ALLER: Readonly<Record<Person, string>> = {
  yo: 'vais',
  tu: 'vas',
  el: 'va',
  nosotros: 'allons',
  vosotros: 'allez',
  ellos: 'vont',
};

/** Au plus `n` mauvaises réponses distinctes, sans la bonne. */
function distractors(right: string, list: readonly Wrong[], n: number): Wrong[] {
  const seen = new Set<string>([right]);
  const out: Wrong[] = [];
  for (const w of list) {
    if (seen.has(w[0])) continue;
    seen.add(w[0]);
    out.push(w);
  }
  return out.slice(0, n);
}

const stem = (v: string): string => v.slice(0, -2);
/** « X » = pronom, ou « Le sujet est X » quand le sujet est déjà le pronom. */
const who = (text: string, p: Person): string =>
  text.toLowerCase() === PRONOUN[p].toLowerCase() ? `Le sujet est « ${text} ».` : `« ${text} » = ${PRONOUN[p]}.`;
type Group = 'ar' | 'er' | 'ir';
const group = (v: string): Group => v.slice(-2) as Group;

interface Message<I> {
  readonly title: string;
  readonly lines: readonly string[];
  readonly items: readonly I[];
}

const figureOf = (m: Message<unknown>) => ({
  kind: 'document' as const,
  title: m.title,
  lines: [...m.lines],
  credit: 'Texte écrit pour l’exercice.',
});

/** Deux éléments tirés au hasard, dans l'ordre du texte. */
function two<I>(rng: Rng, items: readonly I[]): [I, I] {
  const picked = new Set(rng.shuffle(items).slice(0, 2));
  const [a, b] = items.filter((i) => picked.has(i));
  return [a as I, b as I];
}

// ————————————————————————————————————————————————— estar + gérondif —————————————————————————————————————————————————

const GROUP_END: Readonly<Record<Group, string>> = { ar: 'ando', er: 'iendo', ir: 'iendo' };
/** Gérondif régulier : radical + -ando (-ar) ou -iendo (-er, -ir). */
export const gerundReg = (v: string): string => `${stem(v)}${GROUP_END[group(v)]}`;

interface GItem {
  readonly v: string;
  readonly g: string;
  readonly fr: string;
  readonly rests: readonly string[];
  /** Cas à part (verbes irréguliers) : explication du changement. */
  readonly note?: string;
}

const G_REG: readonly GItem[] = GERONDIO_REGULIER.map((x) => ({ v: x.v, g: gerundReg(x.v), fr: x.fr, rests: x.rests }));
const G_IRR: readonly GItem[] = GERONDIO_IRREGULIER.map((x) => ({
  v: x.v,
  g: x.g,
  fr: x.fr,
  rests: x.rests,
  note: x.note,
}));
const gItem = (v: string): GItem => must([...G_REG, ...G_IRR].find((x) => x.v === v));

const gWrongs = (it: GItem): Wrong[] => {
  const grp = group(it.v);
  const infinitive: Wrong = [it.v, 'C’est l’infinitif : après « estar », il faut le gérondif (-ando ou -iendo).'];
  if (it.note)
    return [
      [gerundReg(it.v), `Ce verbe est à part : on écrit « ${it.g} », pas « ${gerundReg(it.v)} ». ${it.note}`],
      infinitive,
    ];
  return [
    [
      `${stem(it.v)}${grp === 'ar' ? 'iendo' : 'ando'}`,
      grp === 'ar'
        ? 'Les verbes en -ar prennent « -ando », pas « -iendo ».'
        : 'Les verbes en -er et en -ir prennent « -iendo », pas « -ando ».',
    ],
    infinitive,
  ];
};

const gSteps = (it: GItem): string[] => {
  const grp = group(it.v);
  return [
    `Regarde l’infinitif : « ${it.v} » (${it.fr}). Il finit par « -${grp} ».`,
    it.note ? `Repère le cas à part : ${it.note}` : `Enlève « -${grp} » : il reste le radical « ${stem(it.v)}- ».`,
    it.note ? `Écris le gérondif de ce verbe : **${it.g}**` : `Ajoute « -${GROUP_END[grp]} » au radical : **${it.g}**`,
  ];
};

const GERONDIO_MESSAGES: readonly Message<{
  readonly line: number;
  readonly before: string;
  readonly verb: string;
  readonly person: Person;
  readonly after: string;
}>[] = [
  {
    title: 'La foto de Clara',
    lines: [
      'Mira mi foto, soy Clara.',
      'Mi hermano lee un cómic en el sofá.',
      'Mis padres beben un café en la cocina.',
      'Yo escucho música en mi cuarto.',
    ],
    items: [
      { line: 2, before: 'Ahora el hermano de Clara', verb: 'leer', person: 'el', after: 'un cómic en el sofá.' },
      { line: 3, before: 'Ahora los padres de Clara', verb: 'beber', person: 'ellos', after: 'un café en la cocina.' },
      { line: 4, before: 'Ahora Clara', verb: 'escuchar', person: 'el', after: 'música en su cuarto.' },
    ],
  },
  {
    title: 'La fiesta de Javier',
    lines: [
      'Soy Gonzalo y estoy en la fiesta de mi primo Javier.',
      'Inés y Alicia bailan en el patio.',
      'Mi tío pide un helado.',
      'Javier juega al fútbol con sus amigos.',
    ],
    items: [
      { line: 2, before: 'Ahora Inés y Alicia', verb: 'bailar', person: 'ellos', after: 'en el patio.' },
      { line: 3, before: 'Ahora el tío de Gonzalo', verb: 'pedir', person: 'el', after: 'un helado.' },
      { line: 4, before: 'Ahora Javier', verb: 'jugar', person: 'el', after: 'al fútbol con sus amigos.' },
    ],
  },
  {
    title: 'Un mensaje de Alicia',
    lines: [
      'Hola, soy Alicia.',
      'Mi hermana estudia en casa y mi padre hace una tarta.',
      'Mis primos vienen a mi casa.',
    ],
    items: [
      { line: 2, before: 'Ahora la hermana de Alicia', verb: 'estudiar', person: 'el', after: 'en casa.' },
      { line: 2, before: 'Ahora el padre de Alicia', verb: 'hacer', person: 'el', after: 'una tarta.' },
      { line: 3, before: 'Ahora los primos de Alicia', verb: 'venir', person: 'ellos', after: 'a su casa.' },
    ],
  },
];

function gerundQuestion(rng: Rng, level: Level): QuestionDraft {
  if (level === 5) {
    const m = rng.pick(GERONDIO_MESSAGES);
    const [a, b] = two(rng, m.items);
    const form = (i: typeof a) => `${estar(i.person)} ${gItem(i.verb).g}`;
    return {
      prompt: `Lis le texte : il décrit une photo. Dis ce que chacun fait en ce moment : complète « ${a.before} … (${a.verb}) ${a.after} » et « ${b.before} … (${b.verb}) ${b.after} »`,
      figure: figureOf(m),
      answer: {
        kind: 'cloze',
        parts: [`${a.before} `, ` (${a.verb}) ${a.after} ${b.before} `, ` (${b.verb}) ${b.after}`],
        blanks: [a, b].map((i) => ({
          mode: 'text' as const,
          accepted: [...new Set([form(i), noAccent(form(i))])],
        })),
      },
      hint: 'Pour chaque phrase, repère qui agit, puis écris deux mots : « estar » avec ce sujet, et le gérondif.',
      steps: [
        ...[a, b].map(
          (i) =>
            `Ligne ${i.line} : « ${i.before} » = ${PRONOUN[i.person]}, donc « estar » devient « ${estar(i.person)} ». Gérondif de « ${i.verb} » : « ${gItem(i.verb).g} ».`,
        ),
        `Écris : **${form(a)} ; ${form(b)}**`,
      ],
    };
  }

  const p = rng.pick(level === 1 ? FIRST : PERSONS);
  const sub = rng.pick(SUBJECT[p]);
  const it = rng.pick(level === 4 ? G_IRR : G_REG);
  const rest = rng.pick(it.rests);
  const sentence = `Ahora ${sub.es} ${estar(p)} … ${rest}.`;

  if (level === 1) {
    const { answer, traps } = options(rng, it.g, distractors(it.g, gWrongs(it), 2));
    return {
      prompt: `Choisis le gérondif de « ${it.v} » (${it.fr}) qui complète la phrase : « ${sentence} »`,
      answer,
      traps,
      hint: 'Regarde la fin de l’infinitif : -ar, -er ou -ir ? Chaque groupe a sa terminaison de gérondif.',
      steps: gSteps(it),
    };
  }

  if (level === 2) {
    const right = `${estar(p)} ${it.g}`;
    const other = rng.pick(PERSONS.filter((q) => estar(q) !== estar(p)));
    const candidates: Wrong[] = [
      [
        `${estar(other)} ${it.g}`,
        `« ${estar(other)} » va avec « ${PRONOUN[other]} » ; avec « ${PRONOUN[p]} », on écrit « ${estar(p)} ».`,
      ],
      [`${ser(p)} ${it.g}`, 'Pour dire ce qui se passe en ce moment, on emploie « estar », pas « ser ».'],
      [`${estar(p)} ${it.v}`, 'Après « estar », le verbe est au gérondif, pas à l’infinitif.'],
      [
        `${estar(p)} ${gWrongs(it)[0]?.[0] ?? ''}`,
        'La terminaison du gérondif dépend du groupe : -ando (-ar), -iendo (-er, -ir).',
      ],
    ];
    const { answer, traps } = options(rng, right, distractors(right, rng.shuffle(candidates), 3));
    return {
      prompt: `Choisis la forme qui dit ce qui se passe en ce moment : « Ahora ${sub.es} … ${rest}. » (verbe : « ${it.v} », ${it.fr})`,
      answer,
      traps,
      hint: 'Il faut deux mots : une forme de « estar » qui va avec le sujet, puis le gérondif.',
      steps: [
        `Cherche le sujet : ${who(sub.es, p)} Avec lui, « estar » devient « ${estar(p)} ».`,
        `Forme le gérondif de « ${it.v} » (${it.fr}) : radical « ${stem(it.v)}- » + « -${GROUP_END[group(it.v)]} ».`,
        `Écris les deux mots, dans cet ordre : **${right}**`,
      ],
    };
  }

  if (level === 3)
    return {
      prompt: `Complète la phrase avec le gérondif de « ${it.v} » (${it.fr}) : « ${sentence} »`,
      answer: {
        kind: 'cloze',
        parts: [`Ahora ${sub.es} ${estar(p)} `, ` ${rest}.`],
        blanks: [{ mode: 'text', accepted: [it.g] }],
      },
      hint: 'Regarde la fin de l’infinitif : -ar, -er ou -ir ? Chaque groupe a sa terminaison de gérondif.',
      steps: gSteps(it),
    };

  return {
    prompt: `Écris le gérondif : « Ahora ${sub.es} ${estar(p)} … (${it.v}) ${rest}. »`,
    answer: { kind: 'text', accepted: dotted(it.g) },
    traps: distractors(it.g, gWrongs(it), 9).map(([text, why]) => ({ text, why })),
    hint: 'Ce verbe est à part : son radical ou une lettre change avant la terminaison. Laquelle ?',
    steps: gSteps(it),
  };
}

// ——————————————————————————————————————————————————— ir a + infinitif ———————————————————————————————————————————————————

interface FpItem {
  readonly v: string;
  readonly fr: string;
  readonly rests: readonly string[];
}
const FP: readonly FpItem[] = FUTUR_PROCHE;
/** Gérondif d'un verbe du futur proche, pour les erreurs typiques (régulier ; « ver » : viendo). */
const fpGerund = (v: string): string => (v === 'ver' ? 'viendo' : v === 'leer' ? 'leyendo' : gerundReg(v));

const AGENDAS: readonly Message<{
  readonly line: number;
  readonly before: string;
  readonly verb: string;
  readonly person: Person;
  readonly after: string;
}>[] = [
  {
    title: 'Agenda de la familia García — sábado',
    lines: [
      '10:00 — Clara : estudiar la lección',
      '12:00 — Javier y Alicia : hacer una tarta',
      '17:00 — Papá : ver un partido',
    ],
    items: [
      { line: 1, before: 'A las diez, Clara', verb: 'estudiar', person: 'el', after: 'la lección.' },
      { line: 2, before: 'A las doce, Javier y Alicia', verb: 'hacer', person: 'ellos', after: 'una tarta.' },
      { line: 3, before: 'A las cinco, papá', verb: 'ver', person: 'el', after: 'un partido.' },
    ],
  },
  {
    title: 'Planes de Inés para la semana',
    lines: [
      'Lunes — Inés : leer un libro',
      'Martes — Inés y su hermano : escribir una carta',
      'Miércoles — Los primos : bailar en la fiesta',
    ],
    items: [
      { line: 1, before: 'El lunes, Inés', verb: 'leer', person: 'el', after: 'un libro.' },
      { line: 2, before: 'El martes, Inés y su hermano', verb: 'escribir', person: 'ellos', after: 'una carta.' },
      { line: 3, before: 'El miércoles, los primos', verb: 'bailar', person: 'ellos', after: 'en la fiesta.' },
    ],
  },
  {
    title: 'Después del colegio',
    lines: ['Alicia : beber un zumo', 'Gonzalo y su amigo : abrir el regalo', 'La profesora : salir de clase'],
    items: [
      { line: 1, before: 'Mañana, Alicia', verb: 'beber', person: 'el', after: 'un zumo.' },
      { line: 2, before: 'Mañana, Gonzalo y su amigo', verb: 'abrir', person: 'ellos', after: 'el regalo.' },
      { line: 3, before: 'Mañana, la profesora', verb: 'salir', person: 'el', after: 'de clase.' },
    ],
  },
];

/** Sujets du niveau 4 (le sujet est un groupe à remplacer par un pronom ; « yo » reste sous-entendu). */
const FP_SUBJECTS: readonly { readonly text: string; readonly person: Person; readonly fr: string }[] = [
  { text: 'Me llamo Clara y', person: 'yo', fr: 'je' },
  { text: 'Me llamo Javier y', person: 'yo', fr: 'je' },
  { text: 'Clara y yo', person: 'nosotros', fr: 'nous' },
  { text: 'Javier y yo', person: 'nosotros', fr: 'nous' },
  { text: 'Mi hermano', person: 'el', fr: 'mon frère' },
  { text: 'Inés y Javier', person: 'ellos', fr: 'Inés et Javier' },
  { text: 'Mis padres', person: 'ellos', fr: 'mes parents' },
];

function futureQuestion(rng: Rng, level: Level): QuestionDraft {
  if (level === 5) {
    const m = rng.pick(AGENDAS);
    const [a, b] = two(rng, m.items);
    const form = (i: typeof a) => `${ir(i.person)} a ${i.verb}`;
    return {
      prompt: `Lis l’agenda, puis écris ce que chacun va faire : complète « ${a.before} … ${a.after} » et « ${b.before} … ${b.after} »`,
      figure: figureOf(m),
      answer: {
        kind: 'cloze',
        parts: [`${a.before} `, ` ${a.after} ${b.before} `, ` ${b.after}`],
        blanks: [a, b].map((i) => ({ mode: 'text' as const, accepted: [form(i)] })),
      },
      hint: 'Pour chaque ligne, repère qui agit et le verbe de l’agenda, puis écris trois mots : « ir », « a », le verbe.',
      steps: [
        ...[a, b].map(
          (i) =>
            `Ligne ${i.line} : « ${i.before} » = ${PRONOUN[i.person]}, donc « ir » devient « ${ir(i.person)} » : « ${form(i)} ».`,
        ),
        `Écris : **${form(a)} ; ${form(b)}**`,
      ],
    };
  }

  const it = rng.pick(FP);
  const rest = rng.pick(it.rests);
  const verbSteps = (p: Person, subjectText: string, last: string): string[] => [
    `Cherche le sujet : ${who(subjectText, p)} Le verbe « ir » devient « ${ir(p)} ».`,
    `Garde ensuite le petit mot « a » : il ne change jamais.`,
    last,
  ];

  if (level === 4) {
    const s = rng.pick(FP_SUBJECTS);
    const p = s.person;
    const subj = s.text.replace(/ y$/, '');
    const right = `${ir(p)} a ${it.v}`;
    const others = rng
      .shuffle(PERSONS.filter((q) => ir(q) !== ir(p)))
      .map(
        (q) =>
          [
            `${ir(q)} a ${it.v}`,
            `« ${ir(q)} » va avec « ${PRONOUN[q]} » ; « ${subj} » = ${PRONOUN[p]}, donc « ${ir(p)} ».`,
          ] as const,
      );
    const traps = distractors(
      right,
      [
        [`${ir(p)} ${it.v}`, 'Il manque le petit mot « a » entre « ir » et l’infinitif.'],
        [`${ir(p)} a ${fpGerund(it.v)}`, 'Après « ir a », le verbe reste à l’infinitif : on ne le transforme pas.'],
        ...others,
      ],
      9,
    );
    return {
      prompt: `Écris, avec « ir a », ce que ${s.fr} ${ALLER[p]} faire : « ${s.text} mañana … ${rest}. » (verbe : « ${it.v} », ${it.fr})`,
      answer: { kind: 'text', accepted: dotted(right) },
      traps: traps.map(([text, why]) => ({ text, why })),
      hint: 'Remplace d’abord le sujet par un pronom, puis écris trois mots : « ir », « a », le verbe à l’infinitif.',
      steps: verbSteps(p, subj, `Écris les trois mots : **${right}**`),
    };
  }

  const p = rng.pick(level === 1 ? FIRST : PERSONS);
  const sub = rng.pick(SUBJECT[p]);
  const frSentence = `${capital(sub.fr)} ${ALLER[p]} ${it.fr}`;
  const right = `${ir(p)} a ${it.v}`;

  if (level <= 2) {
    const candidates: Wrong[] =
      level === 1
        ? [
            [
              `${estar(p)} ${fpGerund(it.v)}`,
              'C’est « estar » + gérondif : une action qui se passe en ce moment, pas une action à venir.',
            ],
            [`${ir(p)} ${it.v}`, 'Il manque le petit mot « a » entre « ir » et l’infinitif.'],
          ]
        : rng.shuffle([
            [
              `${ir(rng.pick(PERSONS.filter((q) => ir(q) !== ir(p))))} a ${it.v}`,
              `Cette forme de « ir » ne va pas avec « ${PRONOUN[p]} » : on écrit « ${ir(p)} ».`,
            ],
            [`${ir(p)} ${it.v}`, 'Il manque le petit mot « a » entre « ir » et l’infinitif.'],
            [`${estar(p)} a ${it.v}`, 'Pour dire « aller », on emploie « ir », pas « estar ».'],
            [`${ir(p)} a ${fpGerund(it.v)}`, 'Après « ir a », le verbe reste à l’infinitif : pas de gérondif.'],
          ] as Wrong[]);
    const { answer, traps } = options(rng, right, distractors(right, candidates, level === 1 ? 2 : 3));
    return {
      prompt: `Choisis la forme espagnole qui veut dire « ${frSentence} » : « ${sub.es} … ${rest}. »`,
      answer,
      traps,
      hint: 'Cherche le verbe « aller » en espagnol, puis ce qui le relie au verbe à l’infinitif.',
      steps: [
        `Cherche le sujet : ${who(sub.es, p)} Le verbe « ir » devient « ${ir(p)} ».`,
        'Ajoute le petit mot « a », puis le verbe à l’infinitif : il ne change pas.',
        `Écris les trois mots : **${right}**`,
      ],
    };
  }

  return {
    prompt: `Complète avec la bonne forme de « ir » (« ${frSentence} ») : « Mañana ${sub.es} … a ${it.v} ${rest}. »`,
    answer: {
      kind: 'cloze',
      parts: [`Mañana ${sub.es} `, ` a ${it.v} ${rest}.`],
      blanks: [{ mode: 'text', accepted: [ir(p)] }],
    },
    hint: 'Seul « ir » change : cherche sa forme pour ce sujet.',
    steps: [
      `Cherche le sujet : ${who(sub.es, p)} Seul « ir » se conjugue.`,
      `Garde « a ${it.v} » tel quel : le petit mot « a » et l’infinitif ne changent pas.`,
      `Écris la forme de « ir » pour « ${PRONOUN[p]} » : **${ir(p)}**`,
    ],
  };
}

// ————————————————————————————————————————————————————— L'impératif —————————————————————————————————————————————————————

const TABLES: Readonly<Record<string, { readonly present: Readonly<Record<string, string>> } | undefined>> = {
  ...CONJUGAISONS,
  ...PRESENT_4E,
};
const presentOf = (v: string, p: Person): string =>
  TABLES[v]?.present[p] ??
  (PRESENT as Readonly<Record<string, Readonly<Record<Person, string>> | undefined>>)[v]?.[p] ??
  '';
/** Présent de « vosotros » des verbes réguliers. */
const presentVos = (v: string): string => `${stem(v)}${{ ar: 'áis', er: 'éis', ir: 'ís' }[group(v)]}`;

interface ImpItem {
  readonly v: string;
  readonly tu: string;
  readonly vos: string;
  readonly fr: string;
  readonly rests: readonly string[];
}
const IMP_REG: readonly ImpItem[] = IMPERATIF_REGULIER;
const IMP_IRR: readonly ImpItem[] = TU_IRREGULIER;

const TO = { tu: 'à un seul élève (tú)', vos: 'à toute la classe (vosotros)' } as const;
const ADDRESS = { tu: ['Inés', 'Javier', 'Alicia', 'Gonzalo'], vos: ['Todos'] } as const;

const IMP_MESSAGES: readonly Message<{
  readonly line: number;
  readonly addr: string;
  readonly number: 'tu' | 'vos';
  readonly verb: string;
  readonly after: string;
}>[] = [
  {
    title: 'Nota de la profesora Ana para mañana',
    lines: [
      'Inés : leer el texto en voz alta.',
      'Gonzalo : venir a la pizarra.',
      'Todos los alumnos (vosotros) : cantar la canción.',
    ],
    items: [
      { line: 1, addr: 'Inés', number: 'tu', verb: 'leer', after: 'el texto en voz alta.' },
      { line: 2, addr: 'Gonzalo', number: 'tu', verb: 'venir', after: 'a la pizarra.' },
      { line: 3, addr: 'Todos', number: 'vos', verb: 'cantar', after: 'la canción.' },
    ],
  },
  {
    title: 'Nota del profesor Luis para el lunes',
    lines: [
      'Javier : escribir la frase.',
      'Alicia : salir al patio.',
      'Todos los alumnos (vosotros) : estudiar la lección.',
    ],
    items: [
      { line: 1, addr: 'Javier', number: 'tu', verb: 'escribir', after: 'la frase.' },
      { line: 2, addr: 'Alicia', number: 'tu', verb: 'salir', after: 'al patio.' },
      { line: 3, addr: 'Todos', number: 'vos', verb: 'estudiar', after: 'la lección.' },
    ],
  },
  {
    title: 'Nota de la profesora Marta',
    lines: [
      'Clara : hablar más alto.',
      'Antonio : poner el libro en la mesa.',
      'Todos los alumnos (vosotros) : tener cuidado.',
    ],
    items: [
      { line: 1, addr: 'Clara', number: 'tu', verb: 'hablar', after: 'más alto.' },
      { line: 2, addr: 'Antonio', number: 'tu', verb: 'poner', after: 'el libro en la mesa.' },
      { line: 3, addr: 'Todos', number: 'vos', verb: 'tener', after: 'cuidado.' },
    ],
  },
];
const impItem = (v: string): ImpItem => must([...IMP_REG, ...IMP_IRR].find((x) => x.v === v));

function impQuestion(rng: Rng, level: Level): QuestionDraft {
  if (level === 5) {
    const m = rng.pick(IMP_MESSAGES);
    const [a, b] = two(rng, m.items);
    const form = (i: typeof a) => impItem(i.verb)[i.number];
    return {
      prompt: `Lis la note de la professeure, puis écris ses consignes : complète « ${a.addr}, … (${a.verb}) ${a.after} » et « ${b.addr}, … (${b.verb}) ${b.after} »`,
      figure: figureOf(m),
      answer: {
        kind: 'cloze',
        parts: [`${a.addr}, `, ` (${a.verb}) ${a.after} ${b.addr}, `, ` (${b.verb}) ${b.after}`],
        blanks: [a, b].map((i) => ({ mode: 'text' as const, accepted: [form(i)] })),
      },
      hint: 'Pour chaque ligne, regarde à qui parle la professeure : un élève (tú) ou toute la classe (vosotros).',
      steps: [
        ...[a, b].map(
          (i) =>
            `Ligne ${i.line} : « ${i.addr} » = ${i.number === 'tu' ? 'un seul élève (tú)' : 'toute la classe (vosotros)'}. Impératif de « ${i.verb} » : « ${form(i)} ».`,
        ),
        `Écris : **${form(a)} ; ${form(b)}**`,
      ],
    };
  }

  const number = rng.pick(['tu', 'vos'] as const);
  const to = TO[number];
  const addr = rng.pick(ADDRESS[number]);
  const other = number === 'tu' ? 'vos' : 'tu';

  if (level === 4) {
    const it = rng.pick(IMP_IRR);
    const rest = rng.pick(it.rests);
    const right = it[number];
    const regular = presentOf(it.v, 'el');
    const traps = distractors(
      right,
      number === 'tu'
        ? [
            [regular, `C’est la forme régulière : « ${it.v} » est à part, on écrit « ${it.tu} ».`],
            [it.v, 'C’est l’infinitif : pour donner un ordre, il faut l’impératif.'],
            [it.vos, 'C’est la forme de « vosotros » (plusieurs élèves). Ici, on parle à un seul élève.'],
          ]
        : [
            [it.tu, 'C’est la forme de « tú » (un seul élève). Ici, on parle à toute la classe.'],
            [it.v, 'C’est l’infinitif : pour donner un ordre, il faut l’impératif.'],
            [
              presentOf(it.v, 'vosotros'),
              'C’est le présent. Pour un ordre à « vosotros », on remplace le « r » final de l’infinitif par « d ».',
            ],
          ],
      9,
    );
    return {
      prompt: `Écris la consigne de la professeure ${to} : « ${addr}, … (${it.v}) ${rest}. »`,
      answer: { kind: 'text', accepted: dotted(right) },
      traps: traps.map(([text, why]) => ({ text, why })),
      hint:
        number === 'tu'
          ? 'Ce verbe a un impératif de « tú » à part : il est plus court que l’infinitif.'
          : 'Pour « vosotros », pars de l’infinitif : remplace le « r » final par « d ».',
      steps: [
        `Regarde à qui parle la professeure : ${to}. Le verbe est « ${it.v} » (${it.fr}).`,
        number === 'tu'
          ? `Rappelle-toi le cas à part de ce verbe : « ${it.v} » n’a pas la forme de « él », il a une forme plus courte.`
          : `Enlève le « r » de « ${it.v} » et mets un « d » à la place.`,
        `Écris la consigne : **${right}**`,
      ],
    };
  }

  const it = rng.pick(IMP_REG);
  const rest = rng.pick(it.rests);
  const right = it[number];
  const steps = [
    `Regarde à qui parle la professeure : ${to}. Le verbe est « ${it.v} » (${it.fr}).`,
    number === 'tu'
      ? `Pour « tú », prends la forme de « él » du présent : « ${presentOf(it.v, 'el')} ».`
      : `Pour « vosotros », enlève le « r » de « ${it.v} » et mets un « d » à la place.`,
    `Écris la consigne : **${right}**`,
  ];
  const hint =
    number === 'tu'
      ? 'Un ordre à « tú » ressemble à la forme de « él » au présent.'
      : 'Un ordre à « vosotros » se fait avec l’infinitif, dont on change la dernière lettre.';

  if (level === 3)
    return {
      prompt: `Complète la consigne de la professeure ${to} : « ${addr}, … (${it.v}) ${rest}. »`,
      answer: { kind: 'cloze', parts: [`${addr}, `, ` ${rest}.`], blanks: [{ mode: 'text', accepted: [right] }] },
      hint,
      steps,
    };

  const candidates: Wrong[] = [
    [
      it[other],
      number === 'tu'
        ? 'C’est la forme de « vosotros » (plusieurs élèves). Ici, on parle à un seul élève.'
        : 'C’est la forme de « tú » (un seul élève). Ici, on parle à toute la classe.',
    ],
    [it.v, 'C’est l’infinitif : pour donner un ordre, il faut l’impératif.'],
    [
      number === 'tu' ? presentOf(it.v, 'tu') : presentVos(it.v),
      'C’est le présent : il dit ce qu’on fait, il ne donne pas d’ordre.',
    ],
  ];
  const { answer, traps } = options(
    rng,
    right,
    distractors(right, level === 1 ? [must(candidates[1]), must(candidates[0])] : candidates, level === 1 ? 2 : 3),
  );
  return {
    prompt:
      level === 1
        ? `La professeure parle ${to}. Choisis sa consigne : « … ${rest}. » (verbe : « ${it.v} », ${it.fr})`
        : `Choisis la consigne que la professeure donne ${to} : « … ${rest}. » (verbe : « ${it.v} », ${it.fr})`,
    answer,
    traps,
    hint,
    steps,
  };
}

// ——————————————————————————————————————————————————————— L'enclise ———————————————————————————————————————————————————————

const hasTilde = (e: Enclise): boolean => noAccent(e.result) !== e.result;
const PLAIN = ENCLISE.filter((e) => !hasTilde(e));
const TILDED = ENCLISE.filter(hasTilde);
const MONO = PLAIN.filter((e) => e.kind === 'imperatif');

const KIND_NAME: Readonly<Record<Enclise['kind'], string>> = {
  imperatif: 'à l’impératif',
  infinitif: 'à l’infinitif',
  gerondif: 'au gérondif',
};

const ePrompt = (e: Enclise) => `« ${e.fr} » (verbe : « ${e.v} »)`;
const eWrongs = (e: Enclise): Wrong[] => [
  [`${e.base} ${e.pron}`, 'Le pronom se colle au verbe : on écrit un seul mot, sans espace.'],
  [`${e.base}-${e.pron}`, 'En espagnol, on ne met pas de trait d’union : le pronom se colle directement.'],
  [`${e.pron} ${e.base}`, 'Le pronom ne se met pas devant ce verbe : on le colle à la fin.'],
];

const ENCLISE_MESSAGES: readonly Message<{
  readonly line: number;
  readonly before: string;
  readonly base: string;
  readonly obj: string;
  readonly result: string;
}>[] = [
  {
    title: 'La lista de Clara',
    lines: ['1. Cierra la puerta.', '2. Voy a coger el autobús.', '3. Estoy mirando la tele.'],
    items: [
      { line: 1, before: '', base: 'cierra', obj: 'la puerta', result: 'ciérrala' },
      { line: 2, before: 'Voy a ', base: 'coger', obj: 'el autobús', result: 'cogerlo' },
      { line: 3, before: 'Estoy ', base: 'mirando', obj: 'la tele', result: 'mirándola' },
    ],
  },
  {
    title: 'Las tareas de Javier',
    lines: ['1. Borra la pizarra.', '2. Voy a mirar la foto.', '3. Estoy cerrando el libro.'],
    items: [
      { line: 1, before: '', base: 'borra', obj: 'la pizarra', result: 'bórrala' },
      { line: 2, before: 'Voy a ', base: 'mirar', obj: 'la foto', result: 'mirarla' },
      { line: 3, before: 'Estoy ', base: 'cerrando', obj: 'el libro', result: 'cerrándolo' },
    ],
  },
  {
    title: 'Una nota de Alicia',
    lines: ['1. Coge el libro.', '2. Voy a cerrar la ventana.', '3. Estoy borrando la pizarra.'],
    items: [
      { line: 1, before: '', base: 'coge', obj: 'el libro', result: 'cógelo' },
      { line: 2, before: 'Voy a ', base: 'cerrar', obj: 'la ventana', result: 'cerrarla' },
      { line: 3, before: 'Estoy ', base: 'borrando', obj: 'la pizarra', result: 'borrándola' },
    ],
  },
];

function encliseQuestion(rng: Rng, level: Level): QuestionDraft {
  if (level === 5) {
    const m = rng.pick(ENCLISE_MESSAGES);
    const [a, b] = two(rng, m.items);
    return {
      prompt: `Lis la liste, puis remplace le complément par un pronom collé au verbe : complète la ligne ${a.line} et la ligne ${b.line}`,
      figure: figureOf(m),
      answer: {
        kind: 'cloze',
        parts: [`Línea ${a.line} : « ${a.before}`, `. » ; línea ${b.line} : « ${b.before}`, '. »'],
        blanks: [a, b].map((i) => ({ mode: 'text' as const, accepted: [i.result] })),
      },
      hint: 'Pour chaque ligne, choisis le pronom (« lo » ou « la ») d’après le complément, colle-le au verbe, puis vérifie la tilde.',
      steps: [
        ...[a, b].map(
          (i) => `Ligne ${i.line} : « ${i.obj} » est remplacé par le pronom, collé à « ${i.base} » : « ${i.result} ».`,
        ),
        `Écris : **${a.result} ; ${b.result}**`,
      ],
    };
  }

  const e = rng.pick(level === 1 ? MONO : level === 4 ? TILDED : PLAIN);
  const steps: string[] = [
    `Regarde le verbe : « ${e.base} » ${KIND_NAME[e.kind]}, et le pronom « ${e.pron} ».`,
    'Colle le pronom à la fin du verbe : un seul mot, sans espace ni trait d’union.',
    `Écris le mot : **${e.result}**`,
  ];

  if (level <= 2) {
    const { answer, traps } = options(rng, e.result, distractors(e.result, eWrongs(e), level === 1 ? 2 : 3));
    return {
      prompt: `Choisis comment s’écrit ${ePrompt(e)} en espagnol :`,
      answer,
      traps,
      hint: 'Où se place le pronom, et combien de mots faut-il écrire ?',
      steps,
    };
  }

  if (level === 3)
    return {
      prompt: `Écris en un seul mot : « ${e.base} » + « ${e.pron} » (${e.fr}).`,
      answer: { kind: 'text', accepted: dotted(e.result) },
      traps: eWrongs(e).map(([text, why]) => ({ text, why })),
      hint: 'Le pronom se colle à la fin du verbe, sans rien changer d’autre.',
      steps,
    };

  return {
    prompt: `Écris en un seul mot, avec son accent écrit : « ${e.base} » + « ${e.pron} » (${e.fr}).`,
    answer: { kind: 'text', accepted: dotted(e.result) },
    traps: [
      [
        noAccent(e.result),
        'Il manque la tilde : le mot est une esdrújula, donc l’accent écrit est obligatoire.',
      ] as const,
      ...eWrongs(e),
    ].map(([text, why]) => ({ text, why })),
    hint: 'Compte les syllabes en partant de la fin : où se trouve la syllabe forte du verbe ?',
    steps: [
      must(steps[0]),
      'Colle le pronom, puis compte : la syllabe forte du verbe est maintenant la 3e en partant de la fin.',
      `Un mot esdrújula prend toujours une tilde sur cette syllabe : **${e.result}**`,
    ],
  };
}

// ——— Notions ———

interface Spec {
  readonly id: string;
  readonly title: string;
  readonly generate: (rng: Rng, level: Level) => QuestionDraft;
  readonly memo: readonly string[];
  readonly detail: string;
  readonly sources: readonly string[];
  readonly sens: Sens;
}

const skill = ({ id, title, generate, memo, detail, sources, sens }: Spec): Skill => ({
  id,
  title,
  levels: 5,
  version: 1,
  lesson: {
    memo,
    source: `${PROGRAMME} — ${detail}`,
    sources: ['espagnol-college-2025', 'lv-college-2025', ...sources],
  },
  sens: [sens],
  generate,
});

const gerondifSkill = skill({
  id: 'e4-estar-gerondio',
  title: 'Estar + gérondif',
  generate: gerundQuestion,
  memo: [
    'Avec « estar » + **gérondif**, on dit ce qu’on fait en ce moment : estoy hablando, está comiendo.',
    'Le gérondif se forme sur le **radical** : -ar donne -ando, -er et -ir donnent -iendo.',
    'Quelques verbes sont à part : decir donne diciendo, pedir pidiendo, dormir durmiendo, venir viniendo, leer leyendo.',
  ],
  detail: 'Le gérondif : estar + gérondif.',
  sources: ['rae-dpd-modelos-conjugacion', 'rae-dle-estar'],
  sens: {
    type: 'savais-tu',
    text: 'Le gérondif de « decir » (dire) est « diciendo », pas « deciendo ».',
    source: 'rae-dpd-modelos-conjugacion',
    citation: 'diciendo',
  },
});

const futurSkill = skill({
  id: 'e4-ir-a-infinitivo',
  title: 'Ir a + infinitif (futur proche)',
  generate: futureQuestion,
  memo: [
    'Pour dire ce qu’on va faire bientôt, on emploie le **futur proche** : « ir » + « a » + **infinitif** (voy a jugar, vamos a cantar).',
    'Seul « ir » se conjugue : voy, vas, va, vamos, vais, van. Le petit mot « a » et l’infinitif ne changent jamais.',
  ],
  detail: 'Le futur proche : Vamos a cantar una canción.',
  sources: ['rae-dle-ir'],
  sens: {
    type: 'savais-tu',
    text: 'Pour dire « nous allons chanter », l’espagnol dit « vamos a cantar ».',
    source: 'espagnol-college-2025',
    citation: 'Vamos a cantar una canción',
  },
});

const imperatifSkill = skill({
  id: 'e4-imperativo',
  title: 'L’impératif (tú, vosotros)',
  generate: impQuestion,
  memo: [
    'L’**impératif** sert à donner un ordre ou une consigne. À « tú », on prend la forme de « él » du présent : escucha, repite, abre.',
    'À « vosotros », on remplace le « r » de l’**infinitif** par « d » : escuchad, repetid, abrid.',
    'Six verbes ont un « tú » à part, plus court : decir (di), hacer (haz), poner, salir, tener, venir.',
  ],
  detail: 'L’impératif à la 2e personne du singulier et du pluriel.',
  sources: ['rae-dpd-modelos-conjugacion'],
  sens: {
    type: 'savais-tu',
    text: 'À un ami, « fais-le ! » commence par « haz » : « hacer » a un impératif à part.',
    source: 'rae-dpd-modelos-conjugacion',
    citation: 'haz (hacé), haced',
  },
});

const encliseSkill = skill({
  id: 'e4-enclisis',
  title: 'L’enclise',
  generate: encliseQuestion,
  memo: [
    'L’**enclise** : le **pronom complément** (me, te, lo, la, le) se colle à la fin du verbe, à l’impératif, à l’infinitif et au gérondif : dime, cantarlo.',
    'Si le mot obtenu est une **esdrújula**, il prend une **tilde** : cuenta + lo = cuéntalo ; pensando + lo = pensándolo.',
    'Avec un seul pronom, le gérondif prend toujours une tilde ; l’infinitif et l’impératif d’une syllabe (dime, hazlo) n’en prennent en général pas.',
  ],
  detail: 'L’enclise : infinitif / gérondif / impératif.',
  sources: ['rae-dpd-tilde'],
  sens: {
    type: 'savais-tu',
    text: 'En espagnol, « dame » et « dime » sont des verbes avec un pronom collé à la fin.',
    source: 'espagnol-college-2025',
    citation: 'Pronoms personnels compléments en position d’enclise (dame, dime, dile, bórralo)',
  },
});

export const GERONDIF_FUTUR_IMPERATIF_SKILLS: readonly Skill[] = [
  gerondifSkill,
  futurSkill,
  imperatifSkill,
  encliseSkill,
];

export const GERONDIF_FUTUR_IMPERATIF_CHAPTER: Chapter = {
  id: 'e4-gerondif-futur-imperatif',
  subject: 'espagnol',
  grade: '4e',
  domain: 'langue',
  title: 'Gérondif, futur proche, impératif',
  skills: GERONDIF_FUTUR_IMPERATIF_SKILLS,
};
