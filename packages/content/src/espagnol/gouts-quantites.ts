import type { Chapter, Level, QuestionDraft, Sens, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { capital, dotted, options } from './present-reguliers.ts';

/**
 * Espagnol 5e — « Goûts et quantités » (lot es-5e-05, docs/adr/0034). Programme : annexe 9 de l'arrêté du 5 mai 2025
 * (exprimer ses goûts : me gusta, no me gusta nada ; quantificateurs poco/mucho ; nombres ordinaux). Règles : Real
 * Academia Española et Instituto Cervantes (voir gouts-quantites-faits.ts : chaque fait y porte sa source et sa citation).
 */

const PROGRAMME = 'Programme d’espagnol du collège (arrêté du 5 mai 2025, annexe 9), classe de 5e';
const cap = (s: string) => (/^\p{L}/u.test(s) ? capital(s) : s);
const answerStep = (value: string) => `Réponse : **${value}**`;
const at = <T>(list: readonly T[], i: number): T => {
  const x = list[i];
  if (x === undefined) throw new Error(`indice ${i} hors liste`);
  return x;
};

/** Élément d'un document à compléter : la phrase se lit « before … after ». */
interface DocItem {
  readonly line: number;
  readonly before: string;
  readonly after: string;
  /** Réponses acceptées ; la première est la référence. */
  readonly accepted: readonly string[];
  readonly why: string;
}
interface Scene<T extends DocItem> {
  readonly title: string;
  readonly lines: readonly string[];
  readonly items: readonly T[];
}

/** Pas d'espace après « ¿ » ni avant la ponctuation. */
const sentence = (s: Pick<DocItem, 'before' | 'after'>) => {
  const start = s.before === '' || s.before.endsWith('¿') ? s.before : `${s.before} `;
  return `${start}…${/^[?!.,]/.test(s.after) ? '' : ' '}${s.after}`;
};

/** Texte à trous sur un document : trois phrases à compléter. */
function document<T extends DocItem>(
  rng: Rng,
  scene: Scene<T>,
  instruction: string,
  hint: string,
  credit = 'Texte écrit pour l’exercice.',
): QuestionDraft {
  const picked = new Set(rng.shuffle(scene.items).slice(0, 3));
  const items = scene.items.filter((i) => picked.has(i));
  const shown = (i: T) => (i.before === '' || i.before === '¿' ? capital(at(i.accepted, 0)) : at(i.accepted, 0));
  return {
    prompt: `${instruction} ${items.map((i) => `« ${sentence(i)} »`).join(' ')}`,
    figure: { kind: 'document', title: scene.title, lines: [...scene.lines], credit },
    answer: {
      kind: 'cloze',
      parts: [
        ...items.map((i, k) => `${k === 0 ? '' : ` ${items[k - 1]?.after ?? ''} `}${i.before} `),
        ` ${items.at(-1)?.after ?? ''}`,
      ],
      blanks: items.map((i) => ({ mode: 'text' as const, accepted: [...i.accepted] })),
    },
    hint,
    steps: [...items.map((i) => `Ligne ${i.line} : ${i.why}`), answerStep(items.map(shown).join(' ; '))],
  };
}

// ——— 1. Gustar ———

type Kind = 'sing' | 'plur' | 'inf';
interface Liked {
  readonly es: string;
  readonly fr: string;
  readonly kind: Kind;
}
const liked = (kind: Kind, es: string, fr: string): Liked => ({ kind, es, fr });

// Genres attestés par le programme (faits « programme-aliments », « programme-animaux », « programme-lieux »).
const SING: readonly Liked[] = [
  liked('sing', 'el pescado', 'le poisson'),
  liked('sing', 'el queso', 'le fromage'),
  liked('sing', 'la sopa', 'la soupe'),
  liked('sing', 'el pan', 'le pain'),
  liked('sing', 'la paella', 'la paella'),
  liked('sing', 'el cine', 'le cinéma'),
  liked('sing', 'la piscina', 'la piscine'),
  liked('sing', 'el parque', 'le parc'),
  liked('sing', 'el postre', 'le dessert'),
];
const PLUR: readonly Liked[] = [
  liked('plur', 'las verduras', 'les légumes'),
  liked('plur', 'los gatos', 'les chats'),
  liked('plur', 'los perros', 'les chiens'),
  liked('plur', 'los caballos', 'les chevaux'),
  liked('plur', 'las naranjas', 'les oranges'),
  liked('plur', 'los pájaros', 'les oiseaux'),
  liked('plur', 'las bebidas', 'les boissons'),
];
const INF: readonly Liked[] = [
  liked('inf', 'nadar', 'nager'),
  liked('inf', 'leer', 'lire'),
  liked('inf', 'cantar', 'chanter'),
  liked('inf', 'ver una película', 'regarder un film'),
  liked('inf', 'tocar la guitarra', 'jouer de la guitare'),
  liked('inf', 'pasear en bici', 'faire du vélo'),
  liked('inf', 'montar a caballo', 'faire du cheval'),
];

const verbOf = (k: Kind) => (k === 'plur' ? 'gustan' : 'gusta');
const otherVerb = (k: Kind) => (k === 'plur' ? 'gusta' : 'gustan');

type Pron = 'me' | 'te' | 'le';
interface Who {
  readonly pron: Pron;
  readonly name?: string;
}
const NAMES = ['Inés', 'Javier', 'Clara', 'Pablo', 'Lucía', 'Hugo'] as const;
const who = (rng: Rng, prons: readonly Pron[]): Who => {
  const pron = rng.pick(prons);
  return pron === 'le' ? { pron, name: rng.pick(NAMES) } : { pron };
};
const frWho = (w: Who) => (w.pron === 'me' ? 'J’aime' : w.pron === 'te' ? 'Tu aimes' : `${w.name ?? ''} aime`);
const frSentence = (w: Who, item: Liked) => `${frWho(w)} ${item.fr}.`;
const headOf = (w: Who, neg = false) => `${w.name ? `A ${w.name} ` : ''}${neg ? 'no ' : ''}`;

const PRON_WHY: Readonly<Record<Pron, string>> = {
  me: '« me » veut dire « moi » : c’est toi qui aimes.',
  te: '« te » veut dire « toi » : c’est la personne à qui tu parles qui aime.',
  le: '« le » veut dire « lui » ou « elle » : c’est une autre personne qui aime.',
};
const KIND_WHY: Readonly<Record<Kind, string>> = {
  sing: 'La chose aimée est seule : on écrit « gusta ».',
  plur: 'Les choses aimées sont plusieurs : on écrit « gustan ».',
  inf: 'Un verbe à l’infinitif compte pour une seule chose : on écrit « gusta ».',
};
const numberStep = (item: Liked) =>
  item.kind === 'inf'
    ? `Regarde « ${item.es} » : c’est un verbe à l’infinitif, donc « gusta ».`
    : `Regarde « ${item.es} » : ${item.kind === 'sing' ? 'un seul élément, donc « gusta »' : 'plusieurs éléments, donc « gustan »'}.`;

const WRONG_NUMBER: Readonly<Record<Kind, (item: Liked) => string>> = {
  sing: (i) => `« gustan » s’emploie avec un nom pluriel ; ici « ${i.es} » est singulier.`,
  plur: (i) => `« gusta » s’emploie avec une seule chose ; ici « ${i.es} » est pluriel.`,
  inf: (i) => `Un verbe à l’infinitif compte pour une seule chose : « ${i.es} » demande « gusta ».`,
};
const CONJUGATED: Readonly<Record<Pron, string>> = { me: 'gusto', te: 'gustas', le: 'gusta' };
const WRONG_SUBJECT = (p: Pron, item: Liked) =>
  p === 'le'
    ? `Il manque « le » : sans lui, on ne dit pas qui aime (« ${item.es} »).`
    : `« ${CONJUGATED[p]} » dit que c’est toi le sujet. Avec « gustar », le verbe suit la chose aimée : « ${item.es} ».`;

/** Une scène de dialogue : l'élève écrit « le gusta », « te gustan »… */
interface GustarItem extends DocItem {
  readonly accepted: readonly [string];
}
const gd = (line: number, before: string, after: string, pron: Pron, kind: Kind): GustarItem => ({
  line,
  before,
  after,
  accepted: [`${pron} ${verbOf(kind)}`],
  why: `repère celui qui aime. ${PRON_WHY[pron]} ${KIND_WHY[kind]}`,
});

const GUSTAR_SCENES: readonly Scene<GustarItem>[] = [
  {
    title: 'Los gustos de Inés y Javier',
    lines: [
      'Inés : Me gustan los caballos.',
      'Inés : Me gusta montar a caballo.',
      'Javier : A mí no me gustan los caballos.',
      'Javier : Me gusta mucho la piscina.',
    ],
    items: [
      gd(1, 'A Inés', 'los caballos.', 'le', 'plur'),
      gd(2, 'A Inés', 'montar a caballo.', 'le', 'inf'),
      gd(3, 'A Javier no', 'los caballos.', 'le', 'plur'),
      gd(4, 'A Javier', 'mucho la piscina.', 'le', 'sing'),
    ],
  },
  {
    title: 'Una pregunta para Clara',
    lines: [
      'Pablo : Clara, ¿qué piensas de las verduras?',
      'Clara : Las verduras me gustan mucho.',
      'Pablo : ¿Y de bailar?',
      'Clara : Bailar no me gusta nada.',
    ],
    items: [
      gd(1, 'Clara, ¿', 'las verduras?', 'te', 'plur'),
      gd(2, 'A Clara', 'mucho las verduras.', 'le', 'plur'),
      gd(3, '¿', 'bailar?', 'te', 'inf'),
      gd(4, 'A Clara no', 'nada bailar.', 'le', 'inf'),
    ],
  },
  {
    title: 'En la cocina',
    lines: [
      'Hugo : Me gusta el queso.',
      'Hugo : No me gusta la sopa.',
      'Lucía : A mí me gustan las naranjas.',
      'Lucía : Me gusta cantar.',
    ],
    items: [
      gd(1, 'A Hugo', 'el queso.', 'le', 'sing'),
      gd(2, 'A Hugo no', 'la sopa.', 'le', 'sing'),
      gd(3, 'A Lucía', 'las naranjas.', 'le', 'plur'),
      gd(4, 'A Lucía', 'cantar.', 'le', 'inf'),
    ],
  },
];

function gustarQuestion(rng: Rng, level: Level): QuestionDraft {
  if (level === 1) {
    const item = rng.pick([...SING, ...PLUR]);
    const w: Who = { pron: 'me' };
    const right = verbOf(item.kind);
    const { answer, traps } = options(rng, right, [
      [otherVerb(item.kind), WRONG_NUMBER[item.kind](item)],
      ['gusto', WRONG_SUBJECT('me', item)],
    ]);
    return {
      prompt: `Choisis le mot qui complète la phrase : « ${capital(`${headOf(w)}me ___ ${item.es}.`)} »`,
      answer,
      traps,
      hint: 'Cherche la chose aimée, après le trou : est-elle seule ou en plusieurs exemplaires ?',
      steps: [`Cherche la chose aimée : « ${item.es} ».`, numberStep(item), answerStep(right)],
    };
  }
  if (level === 2 || level === 3) {
    const item = rng.pick([...SING, ...PLUR]);
    const w = who(rng, ['me', 'te', 'le']);
    const head = headOf(w);
    const right = verbOf(item.kind);
    const steps = [`Trouve celui qui aime : ${PRON_WHY[w.pron]}`, numberStep(item), answerStep(`${w.pron} ${right}`)];
    if (level === 3) {
      return {
        prompt: `Complète la phrase espagnole qui traduit « ${frSentence(w, item)} »`,
        answer: {
          kind: 'cloze',
          parts: [head, ' ', ` ${item.es}.`],
          blanks: [
            { mode: 'text', accepted: [w.pron] },
            { mode: 'text', accepted: [right] },
          ],
        },
        hint: 'Le petit mot dit qui aime ; le verbe suit la chose aimée.',
        steps,
      };
    }
    const others = (['me', 'te', 'le'] as const).filter((p) => p !== w.pron);
    const { answer, traps } = options(rng, `${w.pron} ${right}`, [
      [`${w.pron} ${otherVerb(item.kind)}`, WRONG_NUMBER[item.kind](item)],
      [`${rng.pick(others)} ${right}`, `Ce n’est pas le bon petit mot : ${PRON_WHY[w.pron]}`],
      [w.pron === 'le' ? right : CONJUGATED[w.pron], WRONG_SUBJECT(w.pron, item)],
    ]);
    return {
      prompt: `Choisis la bonne traduction de « ${frSentence(w, item)} » : « ${cap(`${head}___ ${item.es}.`)} »`,
      answer,
      traps,
      hint: 'Pense à deux choses : qui aime, et si la chose aimée est seule ou non.',
      steps,
    };
  }
  if (level === 4) {
    const item = rng.pick([...SING, ...PLUR, ...INF]);
    const w = who(rng, ['me', 'te', 'le']);
    const neg = w.pron !== 'te' && rng.int(0, 2) === 0;
    const mucho = rng.int(0, 1) === 0 ? 'mucho ' : '';
    const question = w.pron === 'te' && rng.int(0, 1) === 0;
    const right = verbOf(item.kind);
    const body = `${headOf(w, neg)}${w.pron} ___ ${mucho}${item.es}`;
    const text = question ? `¿${capital(body)}?` : `${capital(body)}.`;
    return {
      prompt: `Écris le verbe « gustar » qui manque : « ${text} »`,
      answer: { kind: 'text', accepted: dotted(right) },
      traps: [
        { text: otherVerb(item.kind), why: WRONG_NUMBER[item.kind](item) },
        ...(w.pron === 'le' ? [] : [{ text: CONJUGATED[w.pron], why: WRONG_SUBJECT(w.pron, item) }]),
      ],
      hint: 'Laisse « mucho » ou « no » de côté : cherche la chose aimée et compte-la.',
      steps: [`Cherche la chose aimée : « ${item.es} ».`, numberStep(item), answerStep(right)],
    };
  }
  return document(
    rng,
    rng.pick(GUSTAR_SCENES),
    'Lis le document, puis complète avec « me », « te » ou « le » et « gusta » ou « gustan » :',
    'Pour chaque phrase, trouve qui aime, puis regarde si la chose aimée est seule.',
  );
}

// ——— 2. Muy ou mucho ———

type Role = 'adj' | 'adv' | 'verbe' | 'comparatif';
interface Degree {
  readonly before: string;
  readonly after: string;
  /** Mot observé après (ou avant) le trou. */
  readonly word: string;
  readonly role: Role;
}
const deg = (role: Role, before: string, word: string, after: string): Degree => ({
  role,
  before,
  word,
  after: after === '' ? `${word}.` : `${word} ${after}`,
});
const GOOD: Readonly<Record<Role, 'muy' | 'mucho'>> = { adj: 'muy', adv: 'muy', verbe: 'mucho', comparatif: 'mucho' };
const ROLE_RULE: Readonly<Record<Role, string>> = {
  adj: 'Devant un adjectif, on emploie « muy ».',
  adv: 'Devant un adverbe, on emploie « muy ».',
  verbe: 'Après un verbe, on emploie « mucho ».',
  comparatif: 'Devant « más », « menos », « mejor » ou « peor », on garde « mucho ».',
};
const ROLE_NAME: Readonly<Record<Role, string>> = {
  adj: 'un adjectif (il décrit)',
  adv: 'un adverbe (il précise)',
  verbe: 'un verbe (une action)',
  comparatif: 'un mot de comparaison',
};

const ADJECTIVES: readonly Degree[] = [
  deg('adj', 'Mi hermana es', 'simpática', ''),
  deg('adj', 'La sopa está', 'caliente', ''),
  deg('adj', 'Mi casa es', 'grande', ''),
  deg('adj', 'El parque es', 'bonito', ''),
  deg('adj', 'Este examen es', 'difícil', ''),
  deg('adj', 'Tu perro es', 'listo', ''),
];
const VERBS: readonly Degree[] = [
  { role: 'verbe', before: 'Mi hermano come', word: 'come', after: '.' },
  { role: 'verbe', before: 'Inés estudia', word: 'estudia', after: 'en casa.' },
  { role: 'verbe', before: 'Los alumnos bailan', word: 'bailan', after: 'en la fiesta.' },
  { role: 'verbe', before: 'Mi gato duerme', word: 'duerme', after: '.' },
  { role: 'verbe', before: 'Javier habla', word: 'habla', after: 'con sus amigos.' },
  { role: 'verbe', before: 'Me gusta', word: 'gusta', after: 'el cine.' },
  { role: 'verbe', before: 'Mi abuela lee', word: 'lee', after: 'por la noche.' },
];
const ADVERBS: readonly Degree[] = [
  deg('adv', 'Javier canta', 'bien', ''),
  deg('adv', 'La piscina está', 'cerca', ''),
  deg('adv', 'Inés se levanta', 'temprano', ''),
  deg('adv', 'Mi abuela vive', 'lejos', ''),
  deg('adv', 'El coche va', 'despacio', ''),
];
const COMPARATIVES: readonly Degree[] = [
  deg('comparatif', 'Mi hermano es', 'más alto que yo', ''),
  deg('comparatif', 'Hoy hace', 'más calor que ayer', ''),
  deg('comparatif', 'Tú juegas', 'mejor que yo', ''),
  deg('comparatif', 'Este tren es', 'más rápido', ''),
  deg('comparatif', 'Mi casa es', 'más pequeña', ''),
  deg('comparatif', 'Clara canta', 'peor que Pablo', ''),
];
// Phrases à deux trous (niveau 3) : réponse du premier trou, puis du second.
interface Pair {
  readonly before: string;
  readonly mid: string;
  readonly after: string;
  readonly first: 'muy' | 'mucho';
  readonly second: 'muy' | 'mucho';
  readonly why: readonly [string, string];
}
const pair = (
  before: string,
  mid: string,
  after: string,
  [first, second]: readonly ['muy' | 'mucho', 'muy' | 'mucho'],
  roles: readonly [Role, Role],
): Pair => ({
  before,
  mid,
  after,
  first,
  second,
  why: [ROLE_RULE[roles[0]], ROLE_RULE[roles[1]]],
});
const PAIRS: readonly Pair[] = [
  pair('Mi primo juega', 'y es', 'rápido.', ['mucho', 'muy'], ['verbe', 'adj']),
  pair('Clara lee', 'y es', 'lista.', ['mucho', 'muy'], ['verbe', 'adj']),
  pair('El perro corre', 'y vive', 'cerca.', ['mucho', 'muy'], ['verbe', 'adv']),
  pair('Mis amigos bailan', 'y cantan', 'bien.', ['mucho', 'muy'], ['verbe', 'adv']),
  pair('Mi abuelo come', 'pero está', 'delgado.', ['mucho', 'muy'], ['verbe', 'adj']),
  pair('La profesora es', 'amable y explica', 'bien.', ['muy', 'muy'], ['adj', 'adv']),
  pair('Pablo habla', 'y es', 'simpático.', ['mucho', 'muy'], ['verbe', 'adj']),
  pair('Mi hermana estudia', 'y está', 'contenta.', ['mucho', 'muy'], ['verbe', 'adj']),
];

const degSentence = (d: Degree) => `${d.before} …${/^[.,]/.test(d.after) ? '' : ' '}${d.after}`;
const degWhy = (d: Degree, text: string): string => {
  if (text === GOOD[d.role]) return ROLE_RULE[d.role];
  if (text === 'muy')
    return `« muy » ne s’emploie pas ici : « ${d.word} » est ${ROLE_NAME[d.role]}. ${ROLE_RULE[d.role]}`;
  if (text === 'mucho')
    return `« mucho » ne s’emploie pas ici : « ${d.word} » est ${ROLE_NAME[d.role]}. ${ROLE_RULE[d.role]}`;
  return `« ${text} » s’accorde avec un nom (« muchos amigos »), pas avec « ${d.word} ». ${ROLE_RULE[d.role]}`;
};
const degSteps = (d: Degree) => [
  `Observe le mot « ${d.word.split(' ')[0] ?? d.word} » : c’est ${ROLE_NAME[d.role]}.`,
  `Retiens la règle. ${ROLE_RULE[d.role]}`,
  answerStep(GOOD[d.role]),
];

interface DegreeItem extends DocItem {
  readonly accepted: readonly [string];
}
const dg = (line: number, role: Role, before: string, word: string, after: string): DegreeItem => ({
  line,
  before,
  after,
  accepted: [GOOD[role]],
  why: `observe « ${word} » : c’est ${ROLE_NAME[role]}. ${ROLE_RULE[role]}`,
});
const MUY_SCENES: readonly Scene<DegreeItem>[] = [
  {
    title: 'Le collège de Léo',
    lines: [
      'Léo : Mon collège est très grand.',
      'Léo : Le midi, je mange beaucoup à la cantine.',
      'Léo : Ma salle de classe est très près du gymnase.',
      'Léo : Ma sœur est beaucoup plus petite que moi.',
    ],
    items: [
      dg(1, 'adj', 'El colegio de Leo es', 'grande', 'grande.'),
      dg(2, 'verbe', 'Leo come', 'come', 'en la cantina.'),
      dg(3, 'adv', 'Su clase está', 'cerca', 'cerca del gimnasio.'),
      dg(4, 'comparatif', 'Su hermana es', 'más pequeña', 'más pequeña que él.'),
    ],
  },
  {
    title: 'Un día de fiesta',
    lines: [
      'Nina : Mon cousin chante très bien.',
      'Nina : Ma tante danse beaucoup.',
      'Nina : La maison est très jolie.',
      'Nina : Mon frère est beaucoup plus grand que moi.',
    ],
    items: [
      dg(1, 'adv', 'El primo de Nina canta', 'bien', 'bien.'),
      dg(2, 'verbe', 'Su tía baila', 'baila', 'en la fiesta.'),
      dg(3, 'adj', 'La casa es', 'bonita', 'bonita.'),
      dg(4, 'comparatif', 'Su hermano es', 'más alto', 'más alto que ella.'),
    ],
  },
];

function muyMuchoQuestion(rng: Rng, level: Level): QuestionDraft {
  if (level === 1 || level === 2) {
    const d = rng.pick(level === 1 ? [...ADJECTIVES, ...VERBS] : [...ADJECTIVES, ...VERBS, ...ADVERBS]);
    const good = GOOD[d.role];
    const pool = level === 1 ? ['muy', 'mucho', 'muchos'] : ['muy', 'mucho', 'mucha', 'muchos'];
    const { answer, traps } = options(
      rng,
      good,
      pool.filter((p) => p !== good).map((p) => [p, degWhy(d, p)] as const),
    );
    return {
      prompt: `Choisis le mot qui complète la phrase : « ${degSentence(d)} »`,
      answer,
      traps,
      hint: 'Regarde le mot à côté du trou : décrit-il, précise-t-il, ou est-ce une action ?',
      steps: degSteps(d),
    };
  }
  if (level === 3) {
    const p = rng.pick(PAIRS);
    return {
      prompt: `Complète la phrase avec « muy » ou « mucho » : « ${p.before} … ${p.mid} … ${p.after} »`,
      answer: {
        kind: 'cloze',
        parts: [`${p.before} `, ` ${p.mid} `, ` ${p.after}`],
        blanks: [
          { mode: 'text', accepted: [p.first] },
          { mode: 'text', accepted: [p.second] },
        ],
      },
      hint: 'Pour chaque trou, regarde le mot qui le suit ou qui le précède.',
      steps: [`Premier trou : ${p.why[0]}`, `Second trou : ${p.why[1]}`, answerStep(`${p.first} ; ${p.second}`)],
    };
  }
  if (level === 4) {
    const d = rng.pick([...COMPARATIVES, ...COMPARATIVES, ...ADVERBS, ...ADJECTIVES, ...VERBS]);
    const good = GOOD[d.role];
    const bad = good === 'muy' ? 'mucho' : 'muy';
    return {
      prompt: `Écris le mot espagnol qui manque (en français : « très » ou « beaucoup ») : « ${degSentence(d)} »`,
      answer: { kind: 'text', accepted: [good] },
      traps: [{ text: bad, why: degWhy(d, bad) }],
      hint: 'Cherche le mot qui suit le trou, et rappelle-toi les mots de comparaison.',
      steps: degSteps(d),
    };
  }
  return document(
    rng,
    rng.pick(MUY_SCENES),
    'Lis le document, puis complète avec « muy » ou « mucho » :',
    'Dans chaque phrase, regarde le mot qui suit le trou.',
  );
}

// ——— 3. Poco ou mucho : les quantificateurs ———

type Gender = 'm' | 'f';
type Qty = 'mucho' | 'poco';
interface Quantity {
  readonly qty: Qty;
  readonly gender: Gender;
  readonly plural: boolean;
  readonly before: string;
  readonly noun: string;
  readonly after: string;
  /** Traduction française de la phrase. */
  readonly fr: string;
}
const FORMS: Readonly<Record<Qty, Readonly<Record<string, string>>>> = {
  mucho: { ms: 'mucho', fs: 'mucha', mp: 'muchos', fp: 'muchas' },
  poco: { ms: 'poco', fs: 'poca', mp: 'pocos', fp: 'pocas' },
};
const keyOf = (g: Gender, plural: boolean) => `${g}${plural ? 'p' : 's'}`;
const formOf = (q: Quantity) => FORMS[q.qty][keyOf(q.gender, q.plural)] ?? '';
const gnName = (g: Gender, plural: boolean) =>
  `${g === 'm' ? 'masculin' : 'féminin'} ${plural ? 'pluriel' : 'singulier'}`;
const qty = (
  q: Qty,
  g: Gender,
  plural: boolean,
  [before, noun, after]: readonly [string, string, string],
  fr: string,
): Quantity => ({ qty: q, gender: g, plural, before, noun, after, fr });

// Genres attestés par le programme, le dictionnaire ou le plan curricular (faits « programme-* », « mucho-* »).
const QUANTITIES: readonly Quantity[] = [
  qty('mucho', 'm', false, ['En la nevera hay', 'queso', '.'], 'Dans le frigo, il y a beaucoup de fromage.'),
  qty('mucho', 'm', false, ['Mi hermano come', 'pan', '.'], 'Mon frère mange beaucoup de pain.'),
  qty('mucho', 'm', false, ['Como', 'pescado', 'los domingos.'], 'Je mange beaucoup de poisson le dimanche.'),
  qty('mucho', 'f', false, ['En la mesa hay', 'sopa', '.'], 'Sur la table, il y a beaucoup de soupe.'),
  qty('mucho', 'f', false, ['Compro', 'fruta', 'en el mercado.'], 'J’achète beaucoup de fruits au marché.'),
  qty('mucho', 'f', false, ['Como', 'carne', 'en casa.'], 'Je mange beaucoup de viande à la maison.'),
  qty('mucho', 'm', true, ['Tengo', 'amigos', '.'], 'J’ai beaucoup d’amis.'),
  qty('mucho', 'm', true, ['Hay', 'gatos', 'en el parque.'], 'Il y a beaucoup de chats dans le parc.'),
  qty('mucho', 'm', true, ['En mi clase hay', 'cuadernos', '.'], 'Dans ma classe, il y a beaucoup de cahiers.'),
  qty('mucho', 'f', true, ['Hay', 'naranjas', 'en la mesa.'], 'Il y a beaucoup d’oranges sur la table.'),
  qty('mucho', 'f', true, ['En mi casa hay', 'ventanas', '.'], 'Dans ma maison, il y a beaucoup de fenêtres.'),
  qty('mucho', 'f', true, ['Compra', 'verduras', 'cada semana.'], 'Elle achète beaucoup de légumes chaque semaine.'),
  qty('poco', 'm', false, ['En la nevera hay', 'queso', '.'], 'Dans le frigo, il y a peu de fromage.'),
  qty('poco', 'm', false, ['En la cesta hay', 'pan', '.'], 'Dans le panier, il y a peu de pain.'),
  qty('poco', 'f', false, ['En la olla hay', 'sopa', '.'], 'Dans la marmite, il y a peu de soupe.'),
  qty('poco', 'f', false, ['Comemos', 'carne', 'en verano.'], 'Nous mangeons peu de viande en été.'),
  qty('poco', 'm', true, ['Hay', 'platos', 'en la mesa.'], 'Il y a peu d’assiettes sur la table.'),
  qty('poco', 'm', true, ['Tengo', 'amigos', 'en este barrio.'], 'J’ai peu d’amis dans ce quartier.'),
  qty('poco', 'f', true, ['Hay', 'tiendas', 'cerca de mi casa.'], 'Il y a peu de magasins près de chez moi.'),
  qty('poco', 'f', true, ['En el patio hay', 'puertas', '.'], 'Dans la cour, il y a peu de portes.'),
];
// Cas moins fréquents (niveau 4) : noms féminins qui commencent par « a » tonique, états de « tener ».
const HARD: readonly Quantity[] = [
  qty('mucho', 'f', false, ['Bebo', 'agua', 'cuando hace calor.'], 'Je bois beaucoup d’eau quand il fait chaud.'),
  qty('poco', 'f', false, ['En el vaso hay', 'agua', '.'], 'Dans le verre, il y a peu d’eau.'),
  qty('mucho', 'f', false, ['Tengo', 'hambre', 'por la mañana.'], 'J’ai très faim le matin.'),
  qty('poco', 'f', false, ['Con este calor, bebo', 'agua', '.'], 'Avec cette chaleur, je bois peu d’eau.'),
  qty('mucho', 'f', false, ['Tienen', 'sed', 'después del partido.'], 'Ils ont très soif après le match.'),
  qty('mucho', 'm', false, ['Tengo', 'frío', 'en invierno.'], 'J’ai très froid en hiver.'),
  qty('mucho', 'm', false, ['Hoy tengo', 'calor', '.'], 'Aujourd’hui, j’ai très chaud.'),
  qty('mucho', 'm', false, ['Hace', 'calor', 'en la playa.'], 'Il fait très chaud à la plage.'),
];

const quantityWhy = (q: Quantity, text: string): string => {
  const known = Object.entries(FORMS[q.qty]).find(([, f]) => f === text);
  if (known)
    return `« ${text} » va avec un nom ${gnName(known[0].startsWith('m') ? 'm' : 'f', known[0].endsWith('p'))} ; ici « ${q.noun} » est ${gnName(q.gender, q.plural)}.`;
  return `« ${text} » dit le contraire : ici il faut « ${q.qty} » (${q.qty === 'mucho' ? 'beaucoup' : 'peu'}).`;
};
const quantitySteps = (q: Quantity): string[] => [
  `Cherche le nom après le trou : « ${q.noun} ».`,
  `Observe-le : il est ${gnName(q.gender, q.plural)}.`,
  `Choisis « ${q.qty} » (${q.qty === 'mucho' ? 'beaucoup' : 'peu'}), accordé avec le nom.`,
  answerStep(formOf(q)),
];

interface QuantityItem extends DocItem {
  readonly accepted: readonly [string];
}
const qd = (line: number, q: Quantity): QuantityItem => ({
  line,
  before: q.before,
  after: `${q.noun}${q.after === '.' ? '.' : ` ${q.after}`}`,
  accepted: [formOf(q)],
  why: `cherche le nom « ${q.noun} » (${gnName(q.gender, q.plural)}) et la quantité (${q.qty === 'mucho' ? 'beaucoup' : 'peu'}) : « ${formOf(q)} ».`,
});
const QUANTITY_SCENES: readonly Scene<QuantityItem>[] = [
  {
    title: 'Le collège de Léo',
    lines: [
      'Léo : Dans mon collège, il y a beaucoup d’élèves.',
      'Léo : Il y a peu de salles de sport.',
      'Léo : À la cantine, il y a beaucoup de pain.',
      'Léo : Mais il y a peu de fromage.',
    ],
    items: [
      qd(1, qty('mucho', 'm', true, ['En el colegio hay', 'alumnos', '.'], '')),
      qd(2, qty('poco', 'f', true, ['Hay', 'salas', 'de deporte.'], '')),
      qd(3, qty('mucho', 'm', false, ['En la cantina hay', 'pan', '.'], '')),
      qd(4, qty('poco', 'm', false, ['Pero hay', 'queso', '.'], '')),
    ],
  },
  {
    title: 'La fête chez Nina',
    lines: [
      'Nina : Dans la cuisine, il y a beaucoup de fruits.',
      'Nina : Dans le salon, il y a peu de chaises.',
      'Nina : J’ai beaucoup d’amis qui viennent.',
      'Nina : Il y a peu de soupe, mais beaucoup d’oranges.',
    ],
    items: [
      qd(1, qty('mucho', 'f', false, ['En la cocina hay', 'fruta', '.'], '')),
      qd(2, qty('poco', 'f', true, ['En el salón hay', 'sillas', '.'], '')),
      qd(3, qty('mucho', 'm', true, ['Nina tiene', 'amigos', 'en la fiesta.'], '')),
      qd(4, qty('poco', 'f', false, ['Hay', 'sopa', '.'], '')),
      qd(4, qty('mucho', 'f', true, ['Pero hay', 'naranjas', '.'], '')),
    ],
  },
];

function quantityQuestion(rng: Rng, level: Level): QuestionDraft {
  const kindOf = (q: Quantity) => q.fr;
  if (level === 1 || level === 2) {
    const pool = QUANTITIES.filter((q) => q.qty === 'mucho' && (level === 2 || !(q.gender === 'f' && q.plural)));
    const q = rng.pick(pool);
    const wanted = level === 1 ? ['ms', 'fs', 'mp'] : ['ms', 'fs', 'mp', 'fp'];
    const right = formOf(q);
    const { answer, traps } = options(
      rng,
      right,
      wanted
        .map((k) => FORMS.mucho[k] ?? '')
        .filter((f) => f !== right)
        .map((f) => [f, quantityWhy(q, f)] as const),
    );
    return {
      prompt: `Choisis la bonne forme de « mucho » : « ${q.before} … ${q.noun}${q.after === '.' ? '.' : ` ${q.after}`} » (${kindOf(q)})`,
      answer,
      traps,
      hint: 'Cherche le nom après le trou : est-il masculin ou féminin, seul ou pluriel ?',
      steps: quantitySteps(q),
    };
  }
  if (level === 3) {
    const q = rng.pick(QUANTITIES);
    return {
      prompt: `Complète avec « mucho » ou « poco » à la bonne forme : « ${q.before} … ${q.noun}${q.after === '.' ? '.' : ` ${q.after}`} » (${kindOf(q)})`,
      answer: {
        kind: 'cloze',
        parts: [`${q.before} `, ` ${q.noun}${q.after === '.' ? '.' : ` ${q.after}`}`],
        blanks: [{ mode: 'text', accepted: [formOf(q)] }],
      },
      hint: 'Beaucoup ou peu ? Puis accorde avec le nom qui suit.',
      steps: quantitySteps(q),
    };
  }
  if (level === 4) {
    const q = rng.pick(HARD);
    const traps = [
      ...(q.qty === 'mucho'
        ? [
            {
              text: 'muy',
              why: '« muy » ne se met pas devant un nom : avec « hambre », « sed », « frío » ou « calor », on dit « mucho ».',
            },
          ]
        : []),
      {
        text: (q.gender === 'm' ? FORMS[q.qty].fs : FORMS[q.qty].ms) ?? '',
        why: `Le nom « ${q.noun} » est ${gnName(q.gender, q.plural)} : on accorde le quantificateur avec lui.`,
      },
    ];
    return {
      prompt: `Écris le mot qui manque (beaucoup ou peu), à la bonne forme : « ${q.before} … ${q.noun}${q.after === '.' ? '.' : ` ${q.after}`} » (${kindOf(q)})`,
      answer: { kind: 'text', accepted: [formOf(q)] },
      traps,
      hint: 'Le français dit « très » : en espagnol, avec hambre, sed, frío ou calor, on écrit « mucho » (accordé avec le nom).',
      steps: quantitySteps(q),
    };
  }
  return document(
    rng,
    rng.pick(QUANTITY_SCENES),
    'Lis le document, puis complète avec « mucho » ou « poco » à la bonne forme :',
    'Cherche la quantité dans le texte (beaucoup ou peu), puis accorde avec le nom.',
  );
}

// ——— 4. Les nombres ordinaux ———

interface Ordinal {
  readonly n: number;
  readonly m: string;
  readonly f: string;
  readonly apocope?: string;
  readonly fr: string;
  /** Écritures également justes. */
  readonly alt?: readonly string[];
}
const ord = (
  n: number,
  [m, f]: readonly [string, string],
  fr: string,
  apocope?: string,
  alt?: readonly string[],
): Ordinal => ({
  n,
  m,
  f,
  fr,
  ...(apocope ? { apocope } : {}),
  ...(alt ? { alt } : {}),
});
const ORDINALS: readonly Ordinal[] = [
  ord(1, ['primero', 'primera'], 'premier', 'primer'),
  ord(2, ['segundo', 'segunda'], 'deuxième'),
  ord(3, ['tercero', 'tercera'], 'troisième', 'tercer'),
  ord(4, ['cuarto', 'cuarta'], 'quatrième'),
  ord(5, ['quinto', 'quinta'], 'cinquième'),
  ord(6, ['sexto', 'sexta'], 'sixième'),
  ord(7, ['séptimo', 'séptima'], 'septième', undefined, ['septimo', 'sétimo']),
  ord(8, ['octavo', 'octava'], 'huitième'),
  ord(9, ['noveno', 'novena'], 'neuvième'),
  ord(10, ['décimo', 'décima'], 'dixième', undefined, ['decimo']),
];
const FIRST_FIVE = ORDINALS.slice(0, 5);
const ordAt = (n: number): Ordinal => at(ORDINALS, n - 1);
const mark = (n: number, g: Gender) => `${n}.${g === 'm' ? 'º' : 'ª'}`;
const ordForm = (o: Ordinal, g: Gender, plural: boolean, beforeNoun: boolean): string => {
  const base = g === 'f' ? o.f : beforeNoun && !plural && o.apocope ? o.apocope : o.m;
  return plural ? `${base}s` : base;
};
const ordAccepted = (o: Ordinal, g: Gender, plural: boolean, beforeNoun: boolean): string[] => {
  const main = ordForm(o, g, plural, beforeNoun);
  const alts = (o.alt ?? []).map((a) => (g === 'f' ? a.replace(/o$/, 'a') : a)).map((a) => (plural ? `${a}s` : a));
  return [main, ...alts];
};

interface Frame {
  readonly before: string;
  readonly noun: string;
  readonly after: string;
  readonly gender: Gender;
  readonly plural: boolean;
}
const frame = (before: string, noun: string, after: string, gender: Gender, plural: boolean): Frame => ({
  before,
  noun,
  after,
  gender,
  plural,
});
// Genres attestés par le programme (faits « programme-maison », « programme-aliments », « programme-piso »).
const FRAMES: readonly Frame[] = [
  frame('Vivo en el', 'piso', '.', 'm', false),
  frame('Mi abuelo vive en el', 'piso', 'de la calle.', 'm', false),
  frame('Hoy es el', 'día', 'de las vacaciones.', 'm', false),
  frame('Entro por la', 'puerta', '.', 'f', false),
  frame('Mira la', 'ventana', 'de la derecha.', 'f', false),
  frame('Vivimos en la', 'casa', 'de la calle.', 'f', false),
  frame('Son los', 'días', 'de las vacaciones.', 'm', true),
  frame('Leo los', 'platos', 'del menú.', 'm', true),
  frame('Son las', 'puertas', 'del pasillo.', 'f', true),
  frame('Pinto las', 'ventanas', 'de la casa.', 'f', true),
];
const frameText = (f: Frame) => `${f.before} … ${f.noun}${f.after === '.' ? '.' : ` ${f.after}`}`;
const ordGn = (g: Gender, plural: boolean) =>
  `${g === 'm' ? 'masculin' : 'féminin'} ${plural ? 'pluriel' : 'singulier'}`;

const ordinalWhy = (o: Ordinal, text: string, f: Frame): string => {
  if (o.apocope && text === o.m && f.gender === 'm' && !f.plural)
    return `Devant un nom masculin singulier, « ${o.m} » devient « ${o.apocope} » (apocope).`;
  if (text === o.f && f.gender === 'm')
    return `« ${text} » est féminin ; « ${f.noun} » est ${ordGn(f.gender, f.plural)}.`;
  if (text === o.m && f.gender === 'f')
    return `« ${text} » est masculin ; « ${f.noun} » est ${ordGn(f.gender, f.plural)}.`;
  if (f.plural && !text.endsWith('s')) return `« ${f.noun} » est pluriel : l’ordinal prend un « s ».`;
  return `« ${text} » ne s’accorde pas avec « ${f.noun} » (${ordGn(f.gender, f.plural)}).`;
};

interface OrdItem extends DocItem {
  readonly accepted: readonly string[];
}
const od = (
  line: number,
  [before, after]: readonly [string, string],
  [o, g]: readonly [Ordinal, Gender],
  why: string,
  beforeNoun = false,
): OrdItem => ({
  line,
  before,
  after,
  accepted: ordAccepted(o, g, false, beforeNoun),
  why,
});
const FLOOR = 'cherche le numéro de l’étage dans la ligne ; « el piso » est masculin.';
const ORD_SCENES: readonly Scene<OrdItem>[] = [
  {
    title: 'El edificio de Marta',
    lines: [
      'Piso 1 : la panadería',
      'Piso 2 : la biblioteca',
      'Piso 3 : el dentista',
      'Piso 4 : la casa de Marta',
      'Piso 5 : el gimnasio',
    ],
    items: [
      od(
        1,
        ['La panadería está en el', 'piso.'],
        [ordAt(1), 'm'],
        `${FLOOR} Devant « piso », « primero » devient « primer ».`,
        true,
      ),
      od(2, ['La biblioteca está en el', 'piso.'], [ordAt(2), 'm'], `${FLOOR} Le 2 se dit « segundo ».`, true),
      od(
        3,
        ['El dentista está en el', 'piso.'],
        [ordAt(3), 'm'],
        `${FLOOR} Devant « piso », « tercero » devient « tercer ».`,
        true,
      ),
      od(4, ['Marta vive en el', 'piso.'], [ordAt(4), 'm'], `${FLOOR} Le 4 se dit « cuarto ».`, true),
      od(5, ['El gimnasio está en el', 'piso.'], [ordAt(5), 'm'], `${FLOOR} Le 5 se dit « quinto ».`, true),
    ],
  },
  {
    title: 'La carrera de la clase',
    lines: ['1.º Hugo', '2.ª Lucía', '3.º Pablo', '4.ª Marta', '5.º Clara'],
    items: [
      od(1, ['Hugo es el', '.'], [ordAt(1), 'm'], 'repère le rang de Hugo. Sans nom après, on garde « primero ».'),
      od(2, ['Lucía es la', '.'], [ordAt(2), 'f'], 'repère le rang de Lucía. Elle est une fille : « segunda ».'),
      od(3, ['Pablo es el', '.'], [ordAt(3), 'm'], 'repère le rang de Pablo. Sans nom après, on garde « tercero ».'),
      od(4, ['Marta es la', '.'], [ordAt(4), 'f'], 'repère le rang de Marta. Elle est une fille : « cuarta ».'),
      od(5, ['Clara es la', '.'], [ordAt(5), 'f'], 'repère le rang de Clara. Elle est une fille : « quinta ».'),
    ],
  },
  {
    title: 'Menú del día',
    lines: ['Plato 1 : la sopa', 'Plato 2 : el pescado', 'Postre : la fruta'],
    items: [
      od(
        1,
        ['El', 'plato es la sopa.'],
        [ordAt(1), 'm'],
        'repère le rang de la sopa. Devant « plato », « primero » devient « primer ».',
        true,
      ),
      od(
        2,
        ['El', 'plato es el pescado.'],
        [ordAt(2), 'm'],
        'repère le rang du pescado. Le 2 se dit « segundo ».',
        true,
      ),
      od(
        1,
        ['En el menú, la sopa es de', '.'],
        [ordAt(1), 'm'],
        'repère le rang de la sopa. Sans nom après, on garde « primero ».',
      ),
      od(
        2,
        ['En el menú, el pescado es de', '.'],
        [ordAt(2), 'm'],
        'repère le rang du pescado. Sans nom après, on garde « segundo ».',
      ),
    ],
  },
];

function ordinalQuestion(rng: Rng, level: Level): QuestionDraft {
  if (level === 1) {
    const o = rng.pick(ORDINALS.slice(0, 3));
    const form = rng.pick([o.m, o.f]);
    const { answer, traps } = options(
      rng,
      o.fr,
      ORDINALS.slice(0, 3)
        .filter((x) => x.n !== o.n)
        .map((x) => [x.fr, `« ${form} » ne veut pas dire « ${x.fr} » : il dit le rang ${o.n}.`] as const),
    );
    return {
      prompt: `Choisis le sens de « ${form} » :`,
      answer,
      traps,
      hint: 'Pense à l’ordre : 1, 2, 3.',
      steps: [`Repère le mot : « ${form} ».`, `Retiens-le : c’est le rang ${o.n}.`, answerStep(o.fr)],
    };
  }
  if (level === 2) {
    const picked = [...rng.shuffle(FIRST_FIVE).slice(0, 3)].sort((x, y) => x.n - y.n);
    // Colonne de droite dans l'ordre des rangs ; colonne de gauche mélangée (jamais déjà alignée).
    let left = rng.shuffle(picked);
    while (left.every((o, i) => o === picked[i])) left = rng.shuffle(picked);
    const words = left.map((o) => (o.n % 2 === 0 ? o.m : o.f));
    return {
      prompt: `Associe chaque ordinal espagnol à son sens en français : ${words.map((w) => `« ${w} »`).join(', ')}.`,
      answer: {
        kind: 'match',
        left: words,
        right: picked.map((o) => o.fr),
        pairs: left.map((o) => picked.indexOf(o)),
      },
      hint: 'Classe-les dans ta tête de 1 à 5, sans te soucier de -o ou -a.',
      steps: [
        'Repère la racine de chaque mot : prim-, segund-, tercer-, cuart-, quint-.',
        'Retiens que la fin -o ou -a ne change pas le rang.',
        answerStep(left.map((o, i) => `${words[i] ?? ''} = ${o.fr}`).join(' ; ')),
      ],
    };
  }
  if (level === 3) {
    const f = rng.pick(FRAMES);
    const pool = f.gender === 'm' && !f.plural ? [ordAt(2), ordAt(4), ordAt(5)] : FIRST_FIVE;
    const o = rng.pick(pool);
    const accepted = ordAccepted(o, f.gender, f.plural, true);
    return {
      prompt: `Écris l’ordinal qui complète la phrase : « ${frameText(f)} » (${mark(o.n, f.gender)})`,
      answer: { kind: 'text', accepted: dotted(...accepted) },
      traps: [
        ...(f.gender === 'm'
          ? [
              {
                text: ordForm(o, 'f', f.plural, false),
                why: `« ${f.noun} » est ${ordGn(f.gender, f.plural)} : on ne met pas la forme féminine.`,
              },
            ]
          : [
              {
                text: ordForm(o, 'm', f.plural, false),
                why: `« ${f.noun} » est ${ordGn(f.gender, f.plural)} : on ne met pas la forme masculine.`,
              },
            ]),
        ...(f.plural
          ? [{ text: ordForm(o, f.gender, false, false), why: `« ${f.noun} » est pluriel : l’ordinal prend un « s ».` }]
          : []),
      ],
      hint: 'Regarde le nom après le trou : masculin ou féminin, seul ou pluriel ?',
      steps: [
        `Repère le rang : ${mark(o.n, f.gender)}, c’est « ${o.m} » au masculin.`,
        `Observe le nom « ${f.noun} » : ${ordGn(f.gender, f.plural)}.`,
        `Accorde l’ordinal avec lui.`,
        answerStep(ordForm(o, f.gender, f.plural, true)),
      ],
    };
  }
  if (level === 4) {
    const apo = rng.int(0, 1) === 0;
    const o = apo ? rng.pick([ordAt(1), ordAt(3)]) : rng.pick(FIRST_FIVE);
    const f = apo ? rng.pick(FRAMES.filter((x) => x.gender === 'm' && !x.plural)) : rng.pick(FRAMES);
    const good = ordForm(o, f.gender, f.plural, true);
    const accepted = ordAccepted(o, f.gender, f.plural, true);
    const traps = [o.m, o.f, `${o.m}s`]
      .filter((t) => !accepted.includes(t))
      .slice(0, 2)
      .map((t) => ({ text: t, why: ordinalWhy(o, t, f) }));
    return {
      prompt: `Écris l’ordinal qui complète la phrase : « ${frameText(f)} » (${mark(o.n, f.gender)})`,
      answer: { kind: 'text', accepted: dotted(...accepted) },
      traps,
      hint: 'Regarde le nom après le trou : devant lui, certains ordinaux raccourcissent.',
      steps: [
        `Repère le rang : ${mark(o.n, f.gender)}, c’est « ${o.m} » au masculin.`,
        `Observe le nom « ${f.noun} » : ${ordGn(f.gender, f.plural)}.`,
        o.apocope && f.gender === 'm' && !f.plural
          ? `Raccourcis : devant un nom masculin singulier, « ${o.m} » devient « ${o.apocope} ».`
          : 'Accorde l’ordinal avec le nom, sans raccourcir.',
        answerStep(good),
      ],
    };
  }
  return document(
    rng,
    rng.pick(ORD_SCENES),
    'Lis le document, puis écris l’ordinal qui convient :',
    'Cherche le rang dans le document, puis regarde si un nom masculin suit.',
  );
}

// ——— Notions ———

const SENS_PCIC = 'cervantes-pcic-gramatica-a1-a2';
interface Spec {
  readonly id: string;
  readonly title: string;
  readonly memo: readonly string[];
  readonly detail: string;
  readonly sources: readonly string[];
  readonly sens: readonly Sens[];
  readonly generate: (rng: Rng, level: Level) => QuestionDraft;
}
const skill = ({ id, title, memo, detail, sources, sens, generate }: Spec): Skill => ({
  id,
  title,
  levels: 5,
  version: 1,
  lesson: {
    memo,
    source: `${PROGRAMME} — ${detail}`,
    sources: ['espagnol-college-2025', 'lv-college-2025', ...sources],
  },
  sens,
  generate,
});

const gustar = skill({
  id: 'e5-gustar',
  title: 'Gustar : dire ce qu’on aime',
  memo: [
    '« gustar » veut dire « plaire » : la chose aimée est le **sujet**. On écrit « Me gustan los helados » (plusieurs) mais « Me gusta la música » (une seule).',
    'Un petit mot dit qui aime : me (moi), te (toi), le (lui, elle) : « A Inés le gusta dibujar ». Pour dire non : « no me gusta ».',
    'Avec un **infinitif**, on écrit toujours « gusta » : « Me gusta dibujar ».',
  ],
  detail: 'Exprimer ses goûts et préférences (me gusta, no me gusta nada).',
  sources: [SENS_PCIC],
  sens: [
    {
      type: 'usage',
      text: '« Me gusta… » te sert à dire simplement ce que tu aimes à quelqu’un qui parle espagnol.',
      source: 'espagnol-college-2025',
      citation: 'Exprimer simplement ses gouts et préférences',
    },
  ],
  generate: gustarQuestion,
});

const muyMucho = skill({
  id: 'e5-muy-mucho',
  title: 'Muy ou mucho : dire « très » et « beaucoup »',
  memo: [
    '« muy » veut dire « très » : il se met devant un adjectif ou un **adverbe**, et il ne change jamais : « muy alto », « muy mal ».',
    '« mucho » veut dire « beaucoup » : il se met après un verbe : « Duerme mucho ».',
    'Devant « más », « menos », « mejor » ou « peor », on garde « mucho » : « mucho más fuerte ».',
  ],
  detail: 'Intensifier un adjectif, un adverbe ou un verbe (muy, mucho) ; comparatifs de supériorité et d’infériorité.',
  sources: ['rae-dpd-mucho', SENS_PCIC],
  sens: [
    {
      type: 'savais-tu',
      text: 'Devant un adjectif, « mucho » perd sa fin et devient « muy » : on dit « muy grave ».',
      source: 'rae-dpd-mucho',
      citation: 'toma la forma apocopada muy cuando precede a un adjetivo o a un adverbio',
    },
  ],
  generate: muyMuchoQuestion,
});

const pocoMucho = skill({
  id: 'e5-poco-mucho',
  title: 'Poco et mucho : dire « peu » et « beaucoup » de quelque chose',
  memo: [
    'Devant un nom, « mucho » (beaucoup de) et « poco » (peu de) sont des **quantificateurs** : ils s’accordent avec le nom.',
    'Ils ont quatre formes : mucho, mucha, muchos, muchas ; poco, poca, pocos, pocas : « mucha leche », « pocos juguetes ».',
    'Avec « hambre », « sed », « frío », « calor », on emploie aussi mucho ou poco, et non « muy ».',
  ],
  detail: 'Quantificateurs : poco/poca/pocos/pocas, mucho/mucha/muchos/muchas.',
  sources: ['rae-dpd-mucho', 'rae-dle-poco', SENS_PCIC],
  sens: [
    {
      type: 'usage',
      text: 'Tu peux dire « Tengo muchos amigos » : « mucho » s’accorde avec le nom, comme un adjectif.',
      source: SENS_PCIC,
      citation: 'Variación de género y número Hace mucho calor. Tengo muchos amigos.',
    },
  ],
  generate: quantityQuestion,
});

const ordinaux = skill({
  id: 'e5-ordinaux',
  title: 'Les nombres ordinaux : premier, deuxième…',
  memo: [
    'Un **ordinal** dit le rang : primero (1.º), segundo, tercero, cuarto, quinto… Il s’accorde avec le nom : primera, segundos.',
    'Devant un nom masculin singulier, primero et tercero se raccourcissent (**apocope**) : « el primer coche », « el tercer coche ».',
    'Sans nom après, on garde la forme entière : « Es el primero ».',
  ],
  detail: 'Nombres ordinaux (primero, segundo) ; apocope des adjectifs.',
  sources: ['rae-dpd-ordinales', SENS_PCIC],
  sens: [
    {
      type: 'usage',
      text: 'Les ordinaux te servent à dire l’étage où tu habites : « Vivo en el primer piso ».',
      source: 'rae-dpd-ordinales',
      citation: 'Vivo en el primer piso',
    },
  ],
  generate: ordinalQuestion,
});

export const GOUTS_QUANTITES_SKILLS: readonly Skill[] = [gustar, muyMucho, pocoMucho, ordinaux];

export const GOUTS_QUANTITES_CHAPTER: Chapter = {
  id: 'e5-gouts-quantites',
  subject: 'espagnol',
  grade: '5e',
  domain: 'langue',
  title: 'Goûts et quantités',
  skills: GOUTS_QUANTITES_SKILLS,
};
