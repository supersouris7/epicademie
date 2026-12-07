import type { Chapter, Level, QuestionDraft, Sens, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice } from '../build.ts';
import { CONJUGAISONS } from './conjugaisons.generated.ts';
import { PERSONS, PRONOUN, type Person } from './present-reguliers-faits.ts';
import { dotted, noAccent, options } from './present-reguliers.ts';
import {
  ENDINGS_IMP,
  IMPARFAIT,
  IRREGULIERS,
  PRESENT_VER,
  REGULIERS,
  VERBES,
  group,
  type Verb,
} from './imparfait-faits.ts';

/**
 * Espagnol 4e — « L'imparfait » (lot es-4e-03, docs/adr/0034). Programme : annexe 9 de l'arrêté du 5 mai 2025, classe de
 * 4e ((A2+) l'imparfait : terminaisons verbales -aba et -ía ; conjugaison de ir, ser et ver). Formes : Real Academia
 * Española ; emplois (description, habitude) : Plan curricular del Instituto Cervantes (voir imparfait-faits.ts : chaque
 * fait y porte sa source et sa citation). Trois notions : les terminaisons des verbes réguliers, ir / ser / ver, l'emploi.
 */

const PROGRAMME = 'Programme d’espagnol du collège (arrêté du 5 mai 2025, annexe 9), classe de 4e';

type Wrong = readonly [text: string, why: string];

const imp = (v: Verb, p: Person): string => IMPARFAIT[v][p];
const stem = (v: Verb): string => v.slice(0, -2);
const present = (v: Verb, p: Person): string =>
  v === 'ver' ? (PRESENT_VER.split(' ')[PERSONS.indexOf(p)] ?? '') : CONJUGAISONS[v].present[p];
/** Forme obtenue en appliquant à tort les terminaisons régulières (ir : « ía », ver : « vía »). */
const regularModel = (v: Verb, p: Person): string => `${stem(v)}${ENDINGS_IMP[group(v)][p]}`;
const isPlural = (p: Person) => p === 'nosotros' || p === 'vosotros' || p === 'ellos';
const sentence = (p: Person, text: string): string => `Antes, ${PRONOUN[p]} … ${text}.`;

/** Complément de la phrase d'exercice, accordé en nombre pour « ser » (attributs sans accord en genre). */
const SER_RESTS: readonly (readonly [string, string])[] = [
  ['muy amable', 'muy amables'],
  ['feliz en esa casa', 'felices en esa casa'],
  ['muy paciente', 'muy pacientes'],
];
const restsFor = (v: Verb, p: Person): readonly string[] =>
  v === 'ser' ? SER_RESTS.map(([s, pl]) => (isPlural(p) ? pl : s)) : VERBES[v].rests;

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

/** Formes de l'imparfait des autres personnes (erreur de personne), mélangées. */
const otherPersons = (rng: Rng, v: Verb, p: Person, pool: readonly Person[] = PERSONS): Wrong[] =>
  rng
    .shuffle(pool.filter((q) => q !== p && imp(v, q) !== imp(v, p)))
    .map((q) => [imp(v, q), `« ${imp(v, q)} » va avec « ${PRONOUN[q]} », pas avec « ${PRONOUN[p]} ».`] as const);

const infinitive = (v: Verb): Wrong => [v, 'C’est l’infinitif : le verbe doit s’accorder avec son sujet.'];
const presentWrong = (v: Verb, p: Person): Wrong => [
  present(v, p),
  `« ${present(v, p)} » est au présent : la phrase parle du passé (« Antes »), il faut l’imparfait.`,
];
const unaccented = (v: Verb, p: Person): readonly Wrong[] =>
  noAccent(imp(v, p)) === imp(v, p)
    ? []
    : [[noAccent(imp(v, p)), `Il manque l’accent écrit : on écrit « ${imp(v, p)} ».`]];

// ——— Sujets du niveau 4 (groupes nominaux à remplacer par un pronom) ———

const SUBJECTS: readonly { readonly text: string; readonly person: Person; readonly why: string }[] = [
  { text: 'Clara y yo', person: 'nosotros', why: '« Clara y yo » = nous.' },
  { text: 'Javier y yo', person: 'nosotros', why: '« Javier y yo » = nous.' },
  { text: 'en España, tú y Gonzalo', person: 'vosotros', why: '« tú y Gonzalo » = vous (tutoiement, en Espagne).' },
  { text: 'Inés y Javier', person: 'ellos', why: '« Inés y Javier » = ils.' },
  { text: 'mi hermano', person: 'el', why: '« Mi hermano » = il.' },
  { text: 'mis padres', person: 'ellos', why: '« Mis padres » = ils.' },
  { text: 'mi abuela', person: 'el', why: '« Mi abuela » = elle.' },
  { text: 'tus primos', person: 'ellos', why: '« Tus primos » = ils.' },
  { text: 'usted', person: 'el', why: '« usted » (vous de politesse) se conjugue à la 3e personne du singulier.' },
  { text: 'ustedes', person: 'ellos', why: '« ustedes » se conjugue à la 3e personne du pluriel.' },
];

// ——— Messages du niveau 5 (document puis récit à la 3e personne) ———

interface Message {
  readonly title: string;
  readonly lines: readonly string[];
  readonly items: readonly {
    readonly line: number;
    readonly before: string;
    readonly verb: Verb;
    readonly person: Person;
    readonly after: string;
  }[];
}

const f = (v: Verb, p: Person): string => imp(v, p);

const MESSAGES: Readonly<Record<string, readonly Message[]>> = {
  terminaisons: [
    {
      title: 'Le souvenir de Clara',
      lines: [
        '¡Hola! Me llamo Clara. Cuando tenía diez años, mi vida era tranquila.',
        `Mis hermanos y yo ${f('cantar', 'nosotros')} en el coro.`,
        `Mi hermana y yo ${f('aprender', 'nosotros')} canciones en casa de mi abuela.`,
        `Mi familia y yo ${f('vivir', 'nosotros')} en un pueblo pequeño.`,
      ],
      items: [
        { line: 2, before: 'Clara y sus hermanos', verb: 'cantar', person: 'ellos', after: 'en el coro.' },
        {
          line: 3,
          before: 'Clara y su hermana',
          verb: 'aprender',
          person: 'ellos',
          after: 'canciones en casa de su abuela.',
        },
        { line: 4, before: 'Clara y su familia', verb: 'vivir', person: 'ellos', after: 'en un pueblo pequeño.' },
      ],
    },
    {
      title: 'Le souvenir de Javier',
      lines: [
        '¡Buenos días! Me llamo Javier. Esto es lo que hacía de pequeño.',
        `Mis primos y yo ${f('escuchar', 'nosotros')} la radio por la noche.`,
        `Mi hermano y yo ${f('comer', 'nosotros')} en el patio.`,
        `Mis amigos y yo ${f('bailar', 'nosotros')} en la fiesta del pueblo.`,
      ],
      items: [
        {
          line: 2,
          before: 'Javier y sus primos',
          verb: 'escuchar',
          person: 'ellos',
          after: 'la radio por la noche.',
        },
        { line: 3, before: 'Javier y su hermano', verb: 'comer', person: 'ellos', after: 'en el patio.' },
        {
          line: 4,
          before: 'Javier y sus amigos',
          verb: 'bailar',
          person: 'ellos',
          after: 'en la fiesta del pueblo.',
        },
      ],
    },
    {
      title: 'Le souvenir d’Inés',
      lines: [
        '¡Buenas tardes! Me llamo Inés. Así eran mis domingos.',
        `Mis abuelos y yo ${f('hablar', 'nosotros')} por teléfono cada domingo.`,
        `Mi hermana y yo ${f('abrir', 'nosotros')} la ventana por la mañana.`,
        `Mis amigas y yo ${f('beber', 'nosotros')} un zumo después del colegio.`,
      ],
      items: [
        { line: 2, before: 'Inés y sus abuelos', verb: 'hablar', person: 'ellos', after: 'por teléfono cada domingo.' },
        { line: 3, before: 'Inés y su hermana', verb: 'abrir', person: 'ellos', after: 'la ventana por la mañana.' },
        {
          line: 4,
          before: 'Inés y sus amigas',
          verb: 'beber',
          person: 'ellos',
          after: 'un zumo después del colegio.',
        },
      ],
    },
  ],
  irreguliers: [
    {
      title: 'Le souvenir de Clara',
      lines: [
        '¡Hola! Me llamo Clara. Así era mi vida de pequeña.',
        `Mis hermanos y yo ${f('ir', 'nosotros')} al colegio en bici.`,
        `Mi hermana y yo ${f('ser', 'nosotros')} muy pequeñas.`,
        `Por la noche ${f('ver', 'nosotros')} la tele con mis padres.`,
      ],
      items: [
        { line: 2, before: 'Clara y sus hermanos', verb: 'ir', person: 'ellos', after: 'al colegio en bici.' },
        { line: 3, before: 'Clara y su hermana', verb: 'ser', person: 'ellos', after: 'muy pequeñas.' },
        { line: 4, before: 'Clara y su familia', verb: 'ver', person: 'ellos', after: 'la tele por la noche.' },
      ],
    },
    {
      title: 'Le souvenir de Javier',
      lines: [
        '¡Buenos días! Me llamo Javier. Esto es lo que recuerdo.',
        `Mis primos y yo ${f('ir', 'nosotros')} a la playa cada verano.`,
        `Mi hermano y yo ${f('ser', 'nosotros')} muy rápidos.`,
        `Mis amigos y yo ${f('ver', 'nosotros')} un partido los domingos.`,
      ],
      items: [
        { line: 2, before: 'Javier y sus primos', verb: 'ir', person: 'ellos', after: 'a la playa cada verano.' },
        { line: 3, before: 'Javier y su hermano', verb: 'ser', person: 'ellos', after: 'muy rápidos.' },
        { line: 4, before: 'Javier y sus amigos', verb: 'ver', person: 'ellos', after: 'un partido los domingos.' },
      ],
    },
    {
      title: 'Le souvenir d’Inés',
      lines: [
        '¡Buenas tardes! Me llamo Inés. Así eran mis sábados.',
        `Mis abuelos y yo ${f('ir', 'nosotros')} al cine los sábados.`,
        `Mis amigas y yo ${f('ser', 'nosotros')} muy felices en esa casa.`,
        `Mi hermana y yo ${f('ver', 'nosotros')} el mar desde casa.`,
      ],
      items: [
        { line: 2, before: 'Inés y sus abuelos', verb: 'ir', person: 'ellos', after: 'al cine los sábados.' },
        { line: 3, before: 'Inés y sus amigas', verb: 'ser', person: 'ellos', after: 'muy felices en esa casa.' },
        { line: 4, before: 'Inés y su hermana', verb: 'ver', person: 'ellos', after: 'el mar desde casa.' },
      ],
    },
  ],
};

// ——— Conjugaison : terminaisons (notion 1) et ir / ser / ver (notion 2) ———

interface Pattern {
  readonly verbs: readonly Verb[];
  /** Personnes du niveau 1 (les plus simples). */
  readonly first: readonly Person[];
  /** Erreurs typiques propres à la notion, pour la personne demandée. */
  readonly wrongs: (v: Verb, p: Person) => readonly Wrong[];
  /** Bulles d'explication entre la lecture de l'infinitif et la réponse (une ou deux). */
  readonly middle: (v: Verb, p: Person) => readonly string[];
  readonly hint: string;
}

const terminaisons: Pattern = {
  verbs: REGULIERS,
  first: ['yo', 'tu', 'ellos'],
  wrongs: (v, p) => {
    const g = group(v);
    const cross = `${stem(v)}${ENDINGS_IMP[g === 'ar' ? 'er' : 'ar'][p]}`;
    return [
      [
        cross,
        g === 'ar'
          ? `« ${v} » finit par -ar : à l’imparfait, il prend « -aba » et non « -ía » (« ${imp(v, p)} »).`
          : `« ${v} » finit par -${g} : à l’imparfait, il prend « -ía » et non « -aba » (« ${imp(v, p)} »).`,
      ],
      presentWrong(v, p),
    ];
  },
  middle: (v, p) => [
    `Enlève cette fin pour garder le radical : « ${stem(v)}- ».`,
    group(v) === 'ar'
      ? `Cherche la terminaison de « ${PRONOUN[p]} » à l’imparfait pour les verbes en -ar : « -${ENDINGS_IMP.ar[p]} ».`
      : `Cherche la terminaison de « ${PRONOUN[p]} » à l’imparfait pour les verbes en -${group(v)} : « -${ENDINGS_IMP[group(v)][p]} ».`,
  ],
  hint: 'Regarde comment finit l’infinitif : -ar, -er ou -ir ? Chaque famille a sa terminaison.',
};

const NOTES: Readonly<Record<string, string>> = {
  ir: 'Retiens « ir » : son imparfait s’écrit « iba, ibas… » ; seul « nosotros » prend un accent (íbamos).',
  ser: 'Retiens « ser » : son imparfait s’écrit « era, eras… » ; seul « nosotros » prend un accent (éramos).',
  ver: 'Retiens « ver » : il garde son « e » et prend « -ía ». Chaque forme a un accent sur le « í ».',
};

const irreguliers: Pattern = {
  verbs: IRREGULIERS,
  first: ['yo', 'tu', 'ellos'],
  wrongs: (v, p) => [
    [
      regularModel(v, p),
      `« ${v} » est irrégulier à l’imparfait : « ${regularModel(v, p)} » suit le modèle régulier, la forme juste est « ${imp(v, p)} ».`,
    ],
    presentWrong(v, p),
  ],
  middle: (v, p) => [
    NOTES[v] ?? '',
    `Relis la conjugaison : ${PERSONS.map((q) => `${PRONOUN[q]} ${imp(v, q)}`).join(', ')}.`,
    `Choisis la ligne de « ${PRONOUN[p]} ».`,
  ],
  hint: 'Ces trois verbes ne suivent pas le modèle régulier : rappelle-toi la conjugaison de ce verbe.',
};

function conjugation(kind: string, pattern: Pattern, rng: Rng, level: Level): QuestionDraft {
  const v = rng.pick(pattern.verbs);
  const { fr } = VERBES[v];
  const steps = (p: Person, right: string): string[] => {
    const middle = pattern.middle(v, p).filter((s) => s.length > 0);
    return [
      `Regarde l’infinitif : « ${v} » (${fr}). Il finit par « -${group(v)} ».`,
      ...middle.slice(0, middle.length > 2 ? 2 : middle.length),
      `Écris la forme de « ${PRONOUN[p]} » : **${right}**`,
    ].slice(0, 4);
  };

  if (level <= 2) {
    const p = rng.pick(level === 1 ? pattern.first : PERSONS);
    const rest = rng.pick(restsFor(v, p));
    const right = imp(v, p);
    const typical = distractors(right, pattern.wrongs(v, p), level === 1 ? 1 : 2);
    const others = otherPersons(rng, v, p, level === 1 ? PERSONS.filter((q) => !pattern.first.includes(q)) : PERSONS);
    const wrong = distractors(right, [...typical, ...others, infinitive(v)], level === 1 ? 2 : 3);
    const { answer, traps } = options(rng, right, wrong);
    return {
      prompt: `Choisis la forme du verbe « ${v} » (${fr}) qui complète la phrase à l’imparfait : « ${sentence(p, rest)} »`,
      answer,
      traps,
      hint: pattern.hint,
      steps: steps(p, right),
    };
  }

  if (level === 3) {
    const p = rng.pick(PERSONS);
    const rest = rng.pick(restsFor(v, p));
    const right = imp(v, p);
    return {
      prompt: `Complète la phrase à l’imparfait avec le verbe « ${v} » (${fr}) : « ${sentence(p, rest)} »`,
      answer: {
        kind: 'cloze',
        parts: [`Antes, ${PRONOUN[p]} `, ` ${rest}.`],
        blanks: [{ mode: 'text', accepted: [...new Set([right, noAccent(right)])] }],
      },
      hint: pattern.hint,
      steps: steps(p, right),
    };
  }

  if (level === 4) {
    const s = rng.pick(SUBJECTS);
    const p = s.person;
    const rest = rng.pick(restsFor(v, p));
    const right = imp(v, p);
    const all = distractors(
      right,
      [
        infinitive(v),
        ...pattern.wrongs(v, p),
        ...unaccented(v, p),
        ...PERSONS.filter((q) => imp(v, q) !== right).map(
          (q) => [imp(v, q), `${s.why} « ${imp(v, q)} » va avec « ${PRONOUN[q]} ».`] as const,
        ),
      ],
      99,
    );
    return {
      prompt: `Écris le verbe à l’imparfait, avec ses accents : « Antes, ${s.text} … (${v}) ${rest}. »`,
      answer: { kind: 'text', accepted: dotted(right) },
      traps: all.map(([text, why]) => ({ text, why })),
      hint: 'Remplace d’abord le sujet par un pronom, puis cherche la forme de ce pronom.',
      steps: [`Remplace le sujet par un pronom : ${s.why}`, ...steps(p, right).slice(1)].slice(0, 4),
    };
  }

  const message = rng.pick(MESSAGES[kind] ?? []);
  const picked = new Set(rng.shuffle(message.items).slice(0, 2));
  const items = message.items.filter((i) => picked.has(i));
  const [a, b] = items as [Message['items'][number], Message['items'][number]];
  return {
    prompt: `Lis le souvenir, puis raconte-le à la 3e personne : complète « ${a.before} … (${a.verb}) ${a.after} » et « ${b.before} … (${b.verb}) ${b.after} »`,
    figure: {
      kind: 'document',
      title: message.title,
      lines: [...message.lines],
      credit: 'Texte écrit pour l’exercice.',
    },
    answer: {
      kind: 'cloze',
      parts: [`${a.before} `, ` (${a.verb}) ${a.after} ${b.before} `, ` (${b.verb}) ${b.after}`],
      blanks: items.map((i) => ({ mode: 'text' as const, accepted: [imp(i.verb, i.person)] })),
    },
    hint: 'Retrouve dans le texte la phrase de chaque verbe, puis change de personne : qui agit maintenant ?',
    steps: [
      ...items.map(
        (i) =>
          `Cherche « ${i.verb} » à la ligne ${i.line} ; avec « ${i.before} » (${PRONOUN[i.person]}), écris « ${imp(i.verb, i.person)} ».`,
      ),
      `Écris : **${items.map((i) => imp(i.verb, i.person)).join(' ; ')}**`,
    ],
  };
}

// ——— Emploi (notion 3) : description et habitude ———

type Kind = 'description' | 'habitude';

interface Phrase {
  readonly es: string;
  readonly fr: string;
  readonly kind: Kind;
  /** Phrase typique, reconnaissable sans ambiguïté (niveau 1). */
  readonly typical: boolean;
}

const PHRASES: readonly Phrase[] = [
  { es: 'Mi madre era alta.', fr: 'Ma mère était grande.', kind: 'description', typical: true },
  { es: 'El pueblo era pequeño.', fr: 'Le village était petit.', kind: 'description', typical: true },
  { es: 'Mi profesora era muy amable.', fr: 'Ma professeure était très aimable.', kind: 'description', typical: true },
  { es: 'Era invierno.', fr: 'C’était l’hiver.', kind: 'description', typical: false },
  { es: 'Eran las cinco.', fr: 'Il était cinq heures.', kind: 'description', typical: false },
  { es: 'Eran las ocho de la mañana.', fr: 'Il était huit heures du matin.', kind: 'description', typical: false },
  {
    es: 'La casa de mis abuelos era grande.',
    fr: 'La maison de mes grands-parents était grande.',
    kind: 'description',
    typical: false,
  },
  { es: 'El mar era azul.', fr: 'La mer était bleue.', kind: 'description', typical: false },
  { es: 'Iba todos los días al colegio.', fr: 'J’allais à l’école tous les jours.', kind: 'habitude', typical: true },
  { es: 'Cada verano íbamos a la playa.', fr: 'Chaque été, nous allions à la plage.', kind: 'habitude', typical: true },
  {
    es: 'Los domingos comíamos en casa de mis abuelos.',
    fr: 'Le dimanche, nous mangions chez mes grands-parents.',
    kind: 'habitude',
    typical: true,
  },
  {
    es: 'Por la tarde escuchaba música en mi cuarto.',
    fr: 'L’après-midi, j’écoutais de la musique dans ma chambre.',
    kind: 'habitude',
    typical: false,
  },
  {
    es: 'Los sábados bailábamos en la fiesta del pueblo.',
    fr: 'Le samedi, nous dansions à la fête du village.',
    kind: 'habitude',
    typical: false,
  },
  {
    es: 'Cada noche veíamos la tele con mis padres.',
    fr: 'Chaque soir, nous regardions la télé avec mes parents.',
    kind: 'habitude',
    typical: false,
  },
  {
    es: 'Todos los días mi abuela cantaba en el patio.',
    fr: 'Tous les jours, ma grand-mère chantait dans la cour.',
    kind: 'habitude',
    typical: false,
  },
  {
    es: 'Todas las mañanas abría la ventana.',
    fr: 'Tous les matins, j’ouvrais la fenêtre.',
    kind: 'habitude',
    typical: false,
  },
];

const KIND_LABEL: Readonly<Record<Kind | 'unique' | 'maintenant', string>> = {
  description: 'Une description : comment étaient une personne, un lieu ou le temps',
  habitude: 'Une habitude : ce qu’on faisait souvent',
  unique: 'Un événement précis, arrivé une seule fois',
  maintenant: 'Une action qui se passe maintenant',
};

const whyWrong = (right: Kind, wrong: Kind | 'unique' | 'maintenant', ph: Phrase): string => {
  if (wrong === 'maintenant')
    return 'La phrase est au passé (imparfait) : elle ne parle pas d’une action en train de se faire.';
  if (wrong === 'unique')
    return right === 'description'
      ? `« ${ph.es} » dit comment c’était, pas ce qui s’est passé une seule fois.`
      : `« ${ph.es} » dit ce qu’on faisait souvent, pas ce qui s’est passé une seule fois.`;
  return wrong === 'description'
    ? `« ${ph.es} » ne dit pas comment c’était : elle dit ce qu’on faisait souvent.`
    : `« ${ph.es} » ne dit pas ce qu’on faisait souvent : elle dit comment c’était.`;
};

interface Task {
  readonly before: string;
  readonly verb: Verb;
  readonly person: Person;
  readonly after: string;
  readonly kind: Kind;
  /** Le sujet en français, pour l'explication. */
  readonly who: string;
}

const TASKS: readonly Task[] = [
  { before: 'El pueblo', verb: 'ser', person: 'el', after: 'pequeño.', kind: 'description', who: 'le village' },
  {
    before: 'Mi profesora',
    verb: 'ser',
    person: 'el',
    after: 'muy amable.',
    kind: 'description',
    who: 'ma professeure',
  },
  {
    before: 'Mis abuelos',
    verb: 'ser',
    person: 'ellos',
    after: 'muy simpáticos.',
    kind: 'description',
    who: 'mes grands-parents',
  },
  {
    before: 'Mi hermano y yo',
    verb: 'ser',
    person: 'nosotros',
    after: 'muy pequeños.',
    kind: 'description',
    who: 'mon frère et moi',
  },
  { before: 'El mar', verb: 'ser', person: 'el', after: 'azul.', kind: 'description', who: 'la mer' },
  {
    before: 'Mis primos',
    verb: 'ser',
    person: 'ellos',
    after: 'muy rápidos.',
    kind: 'description',
    who: 'mes cousins',
  },
  { before: 'Todos los días, yo', verb: 'ir', person: 'yo', after: 'al colegio.', kind: 'habitude', who: 'je' },
  {
    before: 'Cada verano, nosotros',
    verb: 'ir',
    person: 'nosotros',
    after: 'a la playa.',
    kind: 'habitude',
    who: 'nous',
  },
  {
    before: 'Los domingos, mis abuelos',
    verb: 'comer',
    person: 'ellos',
    after: 'con nosotros.',
    kind: 'habitude',
    who: 'mes grands-parents',
  },
  {
    before: 'Por la tarde, mi abuela',
    verb: 'cantar',
    person: 'el',
    after: 'en el patio.',
    kind: 'habitude',
    who: 'ma grand-mère',
  },
  {
    before: 'Cada noche, mi hermano y yo',
    verb: 'ver',
    person: 'nosotros',
    after: 'la tele.',
    kind: 'habitude',
    who: 'mon frère et moi',
  },
  { before: 'Todas las mañanas, yo', verb: 'abrir', person: 'yo', after: 'la ventana.', kind: 'habitude', who: 'je' },
  {
    before: 'Los sábados, mis amigos',
    verb: 'bailar',
    person: 'ellos',
    after: 'en la fiesta.',
    kind: 'habitude',
    who: 'mes amis',
  },
  { before: 'Cada día, tú', verb: 'escuchar', person: 'tu', after: 'la radio.', kind: 'habitude', who: 'toi' },
];

const KIND_GOAL: Readonly<Record<Kind, string>> = {
  description: 'décrire comment c’était',
  habitude: 'dire une habitude du passé',
};

/** Phrases du niveau 4 : l'heure et la saison d'un souvenir (« ser » s'accorde avec l'heure), ou « nosotros ». */
const HEURES: readonly { readonly text: string; readonly plural: boolean }[] = [
  { text: 'la una de la tarde', plural: false },
  ...['dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once'].map((n) => ({
    text: `las ${n} de la tarde`,
    plural: true,
  })),
  { text: 'las doce de la noche', plural: true },
];
const SAISONS = ['invierno', 'verano', 'otoño', 'primavera'] as const;
const NOUS: readonly string[] = ['Mi hermano y yo', 'Mis primos y yo', 'Clara y yo', 'Mis amigas y yo'];
const NOUS_REST: readonly string[] = ['muy pequeños', 'muy felices', 'muy rápidos'];

interface Text {
  readonly title: string;
  readonly habit: readonly { readonly es: string; readonly fr: string }[];
  readonly desc: readonly { readonly es: string; readonly fr: string }[];
}

/** Textes du niveau 5 : une seule ligne d'un genre, trois de l'autre. */
const TEXTS: readonly Text[] = [
  {
    title: 'Le village de Clara',
    desc: [
      { es: 'El pueblo de mi abuela era pequeño.', fr: 'Le village de ma grand-mère était petit.' },
      { es: 'La casa era blanca.', fr: 'La maison était blanche.' },
      { es: 'Era verano.', fr: 'C’était l’été.' },
    ],
    habit: [
      {
        es: 'Todos los días iba al río con mis primos.',
        fr: 'Tous les jours, j’allais à la rivière avec mes cousins.',
      },
    ],
  },
  {
    title: 'Le collège de Javier',
    desc: [
      { es: 'Mi colegio era muy grande.', fr: 'Mon école était très grande.' },
      { es: 'Mi profesora de música era muy amable.', fr: 'Ma professeure de musique était très aimable.' },
      { es: 'Eran las ocho de la mañana.', fr: 'Il était huit heures du matin.' },
    ],
    habit: [
      { es: 'Cada mañana escuchaba música en el autobús.', fr: 'Chaque matin, j’écoutais de la musique dans le bus.' },
    ],
  },
  {
    title: 'Les vacances d’Inés',
    desc: [{ es: 'Era agosto.', fr: 'C’était août.' }],
    habit: [
      { es: 'Cada verano íbamos a la playa.', fr: 'Chaque été, nous allions à la plage.' },
      { es: 'Por la mañana bailábamos en la arena.', fr: 'Le matin, nous dansions sur le sable.' },
      { es: 'Por la noche veíamos las estrellas.', fr: 'Le soir, nous regardions les étoiles.' },
    ],
  },
  {
    title: 'Les dimanches d’Antonio',
    desc: [{ es: 'La casa de mis abuelos era muy grande.', fr: 'La maison de mes grands-parents était très grande.' }],
    habit: [
      {
        es: 'Los domingos comíamos en casa de mis abuelos.',
        fr: 'Le dimanche, nous mangions chez mes grands-parents.',
      },
      { es: 'Después de comer, mi abuelo cantaba.', fr: 'Après le repas, mon grand-père chantait.' },
      { es: 'Por la tarde veíamos la tele.', fr: 'L’après-midi, nous regardions la télé.' },
    ],
  },
];

function emploiChoix(rng: Rng, level: Level): QuestionDraft {
  const pool = PHRASES.filter((p) => level === 2 || p.typical);
  const ph = rng.pick(pool);
  const wrongKinds: readonly (Kind | 'unique' | 'maintenant')[] =
    level === 1
      ? [ph.kind === 'description' ? 'habitude' : 'description', 'maintenant']
      : [ph.kind === 'description' ? 'habitude' : 'description', 'unique', 'maintenant'];
  const { answer, traps } = choice(
    rng,
    KIND_LABEL[ph.kind],
    wrongKinds.map((k) => ({ label: KIND_LABEL[k], why: whyWrong(ph.kind, k, ph) })),
  );
  return {
    prompt: `Lis la phrase : « ${ph.es} » Choisis ce qu’elle exprime.`,
    answer,
    traps,
    hint:
      ph.kind === 'description'
        ? 'Demande-toi : la phrase dit-elle comment était quelque chose, ou ce qu’on faisait ?'
        : 'Demande-toi : la phrase dit-elle ce qu’on faisait souvent, ou comment était quelque chose ?',
    steps: [
      `Lis la phrase : « ${ph.es} » (${ph.fr})`,
      'Repère ce qu’elle raconte : un état (comment c’était) ou une action qui se répète ?',
      'Rappelle-toi : l’imparfait décrit les personnes, les lieux et le temps, et dit les habitudes.',
      `Choisis : **${KIND_LABEL[ph.kind]}**`,
    ],
  };
}

function emploiSaisie(rng: Rng): QuestionDraft {
  const t = rng.pick(TASKS);
  const right = imp(t.verb, t.person);
  return {
    prompt: `Complète à l’imparfait pour ${KIND_GOAL[t.kind]} : « ${t.before} … (${t.verb}) ${t.after} »`,
    answer: {
      kind: 'cloze',
      parts: [`${t.before} `, ` ${t.after}`],
      blanks: [{ mode: 'text', accepted: [...new Set([right, noAccent(right)])] }],
    },
    hint: `Cherche le verbe « ${t.verb} » à l’imparfait, à la personne qui va avec le sujet.`,
    steps: [
      `Lis la phrase : elle sert à ${KIND_GOAL[t.kind]}.`,
      `Repère le sujet : « ${t.who} » se dit avec « ${PRONOUN[t.person]} ».`,
      `Mets « ${t.verb} » (${VERBES[t.verb].fr}) à l’imparfait, à la personne de « ${PRONOUN[t.person]} ».`,
      `Écris : **${right}**`,
    ],
  };
}

function emploiHeure(rng: Rng): QuestionDraft {
  const variant = rng.pick(['heure', 'saison', 'nous'] as const);
  if (variant === 'nous') {
    const subject = rng.pick(NOUS);
    const rest = rng.pick(NOUS_REST);
    const right = imp('ser', 'nosotros');
    return {
      prompt: `Écris le verbe à l’imparfait, avec son accent, pour décrire comment c’était : « ${subject} … (ser) ${rest}. »`,
      answer: { kind: 'text', accepted: dotted(right) },
      traps: [
        { text: noAccent(right), why: `Il manque l’accent écrit : on écrit « ${right} ».` },
        { text: imp('ser', 'ellos'), why: `« ${subject} » = nous : « ${imp('ser', 'ellos')} » va avec « ellos ».` },
        { text: imp('ser', 'el'), why: `« ${subject} » = nous : « ${imp('ser', 'el')} » va avec « él ».` },
        { text: 'ser', why: 'C’est l’infinitif : le verbe doit s’accorder avec son sujet.' },
      ],
      hint: 'Remplace le sujet par un pronom, puis cherche la forme de « ser » qui va avec lui.',
      steps: [
        `Remplace le sujet par un pronom : « ${subject} » = nous.`,
        'Rappelle-toi la forme de « ser » à l’imparfait avec « nosotros ».',
        'Vérifie l’accent : cette forme en porte un.',
        `Écris : **${right}**`,
      ],
    };
  }
  const plural = variant === 'heure' ? rng.pick(HEURES) : { text: rng.pick(SAISONS), plural: false };
  const right = plural.plural ? imp('ser', 'ellos') : imp('ser', 'el');
  const wrong = plural.plural ? imp('ser', 'el') : imp('ser', 'ellos');
  const what = variant === 'heure' ? 'l’heure' : 'la saison';
  return {
    prompt: `Écris le verbe à l’imparfait pour dire ${what} dans un souvenir : « … (ser) ${plural.text}. »`,
    answer: { kind: 'text', accepted: dotted(right) },
    traps: [
      {
        text: wrong,
        why: plural.plural
          ? `« ${plural.text} » compte plusieurs heures : le verbe se met au pluriel.`
          : `« ${plural.text} » est un seul mot : le verbe reste au singulier.`,
      },
      { text: 'ser', why: 'C’est l’infinitif : il faut conjuguer le verbe à l’imparfait.' },
    ],
    hint: 'Regarde ce qui suit le verbe : y a-t-il une seule chose ou plusieurs ?',
    steps: [
      `Lis la phrase : elle dit ${what} d’un souvenir.`,
      `Regarde ce qui suit le verbe : « ${plural.text} » est ${plural.plural ? 'au pluriel (plusieurs heures)' : 'au singulier (un seul)'}.`,
      'Fais s’accorder « ser » avec lui : une seule chose, singulier ; plusieurs, pluriel.',
      `Écris : **${right}**`,
    ],
  };
}

function emploiTexte(rng: Rng): QuestionDraft {
  const text = rng.pick(TEXTS);
  const asked: Kind = text.habit.length === 1 ? 'habitude' : 'description';
  const rightLine = (asked === 'habitude' ? text.habit : text.desc)[0];
  if (!rightLine) throw new Error(`texte sans ligne attendue : ${text.title}`);
  const others = asked === 'habitude' ? text.desc : text.habit;
  const lines = rng.shuffle([rightLine, ...others]);
  const labels = lines.map((_, i) => `Ligne ${i + 1}`);
  const correct = lines.indexOf(rightLine);
  const traps = lines.flatMap((l, i) =>
    i === correct
      ? []
      : [
          {
            option: i,
            why:
              asked === 'habitude'
                ? `La ligne ${i + 1} (« ${l.fr} ») dit comment c’était, pas ce qu’on faisait souvent.`
                : `La ligne ${i + 1} (« ${l.fr} ») dit ce qu’on faisait souvent, pas comment c’était.`,
          },
        ],
  );
  return {
    prompt:
      asked === 'habitude'
        ? 'Lis le texte, puis choisis la ligne qui dit une habitude du passé.'
        : 'Lis le texte, puis choisis la ligne qui décrit comment c’était (et non une habitude).',
    figure: {
      kind: 'document',
      title: text.title,
      lines: lines.map((l) => l.es),
      credit: 'Texte écrit pour l’exercice.',
    },
    answer: { kind: 'choice', options: labels, correct },
    traps,
    hint:
      asked === 'habitude'
        ? 'Trois lignes disent comment c’était. Une seule dit ce qu’on faisait souvent.'
        : 'Trois lignes disent ce qu’on faisait souvent. Une seule dit comment c’était.',
    steps: [
      'Lis chaque ligne et comprends ce qu’elle dit.',
      'Pour chaque ligne, demande-toi : dit-elle comment c’était, ou ce qu’on faisait souvent ?',
      `Repère la ligne ${correct + 1} : « ${rightLine.es} » (${rightLine.fr})`,
      `Choisis : **Ligne ${correct + 1}**`,
    ],
  };
}

function emploi(rng: Rng, level: Level): QuestionDraft {
  if (level <= 2) return emploiChoix(rng, level);
  if (level === 3) return emploiSaisie(rng);
  if (level === 4) return emploiHeure(rng);
  return emploiTexte(rng);
}

// ——— Notions ———

interface Spec {
  readonly id: string;
  readonly title: string;
  readonly kind: string;
  readonly pattern: Pattern;
  readonly memo: readonly string[];
  readonly detail: string;
  readonly sens: Sens;
}

const impSource = (v: Verb) => `rae-dle-imparfait-${v}`;

const conjugationSkill = ({ id, title, kind, pattern, memo, detail, sens }: Spec): Skill => ({
  id,
  title,
  levels: 5,
  version: 1,
  lesson: {
    memo,
    source: `${PROGRAMME} — ${detail}`,
    sources: ['espagnol-college-2025', 'lv-college-2025', ...pattern.verbs.map(impSource)],
  },
  sens: [sens],
  generate: (rng, level) => conjugation(kind, pattern, rng, level),
});

const terminaisonsSkill = conjugationSkill({
  id: 'e4-imparfait-terminaisons',
  title: 'L’imparfait : les terminaisons -aba et -ía',
  kind: 'terminaisons',
  pattern: terminaisons,
  memo: [
    'L’**imparfait** est un temps du passé : enlève la fin de l’**infinitif**, puis ajoute la **terminaison** -aba, -abas, -aba, -ábamos, -abais, -aban pour les verbes en -ar.',
    'Les verbes en -er et en -ir prennent -ía, -ías, -ía, -íamos, -íais, -ían (comer → comía).',
  ],
  detail: 'L’imparfait : terminaisons verbales -aba et -ía (verbes réguliers).',
  sens: {
    type: 'savais-tu',
    text: '« Je chantais » se dit « cantaba » : le « -aba » marque l’imparfait des verbes en -ar.',
    source: 'rae-dle-imparfait-cantar',
    citation: 'yo | cantaba',
  },
});

const irreguliersSkill = conjugationSkill({
  id: 'e4-imparfait-ir-ser-ver',
  title: 'L’imparfait de ir, ser et ver',
  kind: 'irreguliers',
  pattern: irreguliers,
  memo: [
    'Trois **verbes irréguliers** ont un imparfait à part : ir (iba), ser (era) et ver (veía).',
    'Ne leur applique pas les terminaisons régulières. Retiens bien leurs accents : íbamos, éramos, veíamos.',
  ],
  detail: 'L’imparfait : conjugaison de ir, ser et ver.',
  sens: {
    type: 'savais-tu',
    text: 'Pour dire « j’étais », l’espagnol dit « era » : c’est une forme du verbe « ser ».',
    source: 'rae-dle-imparfait-ser',
    citation: 'yo | era',
  },
});

const emploiSkill: Skill = {
  id: 'e4-imparfait-emploi',
  title: 'L’imparfait : décrire et dire une habitude',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'L’**imparfait** sert à décrire dans le passé : comment étaient une personne, un lieu, le temps ou l’heure (« Mi madre era alta »).',
      'Il sert aussi à dire une habitude : ce qu’on faisait souvent (« Iba todos los días al colegio »).',
      'Pour l’heure, « ser » s’accorde avec elle : une seule heure, singulier ; plusieurs, pluriel.',
    ],
    source: `${PROGRAMME} — L’imparfait : emploi (description et habitude dans le passé).`,
    sources: [
      'espagnol-college-2025',
      'lv-college-2025',
      'cervantes-pcic-imperfecto',
      ...[...new Set(TASKS.map((t) => t.verb))].map(impSource),
      impSource('ser'),
    ],
  },
  sens: [
    {
      type: 'usage',
      text: 'Pour dire « j’allais à l’école tous les jours », on écrit « iba todos los días al colegio ».',
      source: 'cervantes-pcic-imperfecto',
      citation: 'Iba todos los días al colegio.',
    },
  ],
  generate: (rng, level) => emploi(rng, level),
};

export const IMPARFAIT_SKILLS: readonly Skill[] = [terminaisonsSkill, irreguliersSkill, emploiSkill];

export const IMPARFAIT_CHAPTER: Chapter = {
  id: 'e4-imparfait',
  subject: 'espagnol',
  grade: '4e',
  domain: 'langue',
  title: 'L’imparfait',
  skills: IMPARFAIT_SKILLS,
};
