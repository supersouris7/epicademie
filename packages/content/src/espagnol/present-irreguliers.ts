import type { Chapter, Level, QuestionDraft, Sens, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { ENDINGS, PERSONS, PRONOUN, type Group, type Person } from './present-reguliers-faits.ts';
import { capital, dotted, noAccent, options } from './present-reguliers.ts';
import { PRESENT, VERBES, type Verb } from './present-irreguliers-faits.ts';

/**
 * Espagnol 4e — « Présent irrégulier » (lot es-4e-01, docs/adr/0034). Programme : annexe 9 de l'arrêté du 5 mai 2025,
 * classe de 4e (verbes à diphtongue : poder, empezar, volver ; verbes à alternance : decir, repetir ; verbes
 * irréguliers : ser, estar, ir, tener, hacer, querer, saber, salir, poner, venir, reconocer ; verbes à modifications
 * orthographiques : coger). Formes : Real Academia Española (voir present-irreguliers-faits.ts : chaque fait y porte
 * sa source et sa citation). Une même mécanique pose les cinq niveaux ; chaque notion fournit ses erreurs typiques,
 * ses explications et ses messages d'expert.
 */

const PROGRAMME = 'Programme d’espagnol du collège (arrêté du 5 mai 2025, annexe 9), classe de 4e';

type Wrong = readonly [text: string, why: string];

const present = (v: Verb, p: Person): string => PRESENT[v][p];
const group = (v: Verb): Group => v.slice(-2) as Group;
const stem = (v: Verb): string => v.slice(0, -2);
const regular = (v: Verb, p: Person): string => `${stem(v)}${ENDINGS[group(v)][p]}`;
const sentence = (v: Verb, p: Person, rest: string): string => `${capital(PRONOUN[p])} … ${rest}.`;
const NOSOTROS_VOSOTROS: readonly Person[] = ['nosotros', 'vosotros'];
const isFirstPlural = (p: Person) => NOSOTROS_VOSOTROS.includes(p);

/** Remplace la dernière voyelle `from` du radical par `to` (poder : pod- → pued-). */
const swapVowel = (v: Verb, from: string, to: string): string => {
  const s = stem(v);
  const i = s.lastIndexOf(from);
  return `${s.slice(0, i)}${to}${s.slice(i + 1)}`;
};

interface Pattern {
  /** Verbes de la notion. */
  readonly verbs: readonly Verb[];
  /** Personnes du niveau 1 (les plus simples). */
  readonly first: readonly Person[];
  /** Erreurs typiques propres à la notion, pour la personne demandée. */
  readonly wrongs: (v: Verb, p: Person) => readonly Wrong[];
  /** Deux bulles d'explication entre la lecture de l'infinitif et la réponse. */
  readonly middle: (v: Verb, p: Person) => readonly [string, string];
  readonly hint: string;
}

// ——— Verbes à diphtongue (poder, volver, empezar) ———

const DIPH = { poder: ['o', 'ue'], volver: ['o', 'ue'], empezar: ['e', 'ie'] } as const;
type DiphVerb = keyof typeof DIPH;
const DIPH_PERSONS: readonly Person[] = ['yo', 'tu', 'el', 'ellos'];
const diphStem = (v: DiphVerb) => swapVowel(v, DIPH[v][0], DIPH[v][1]);

const diphtongue: Pattern = {
  verbs: ['poder', 'volver', 'empezar'],
  first: ['yo', 'tu', 'el'],
  wrongs: (v, p) => {
    const [a, b] = DIPH[v as DiphVerb];
    if (DIPH_PERSONS.includes(p))
      return [
        [
          regular(v, p),
          `Il manque la diphtongue : avec « ${PRONOUN[p]} », le « ${a} » du radical devient « ${b} » (« ${present(v, p)} »).`,
        ],
      ];
    return [
      [
        `${diphStem(v as DiphVerb)}${ENDINGS[group(v)][p]}`,
        `Avec « ${PRONOUN[p]} », la voyelle du radical ne change pas : on garde « ${a} » (« ${present(v, p)} »).`,
      ],
    ];
  },
  middle: (v, p) => {
    const [a, b] = DIPH[v as DiphVerb];
    return [
      DIPH_PERSONS.includes(p)
        ? `Vérifie la personne : avec « ${PRONOUN[p]} », le « ${a} » du radical devient « ${b} » : « ${diphStem(v as DiphVerb)}- ».`
        : `Vérifie la personne : avec « ${PRONOUN[p]} », la voyelle ne change pas. Le radical reste « ${stem(v)}- ».`,
      `Ajoute la terminaison de « ${PRONOUN[p]} » : « -${ENDINGS[group(v)][p]} ».`,
    ];
  },
  hint: 'Avec ce sujet, la voyelle du radical change-t-elle ? Souviens-toi des quatre personnes qui changent.',
};

// ——— Verbes à alternance (decir, repetir) ———

const ALT_STEM = { decir: 'dic', repetir: 'repit' } as const;
type AltVerb = keyof typeof ALT_STEM;
const altForm = (v: AltVerb, p: Person) => `${ALT_STEM[v]}${ENDINGS.ir[p]}`;

const alternance: Pattern = {
  verbs: ['decir', 'repetir'],
  first: ['yo', 'tu', 'el'],
  wrongs: (v, p) => {
    const alt = altForm(v as AltVerb, p);
    const right = present(v, p);
    if (DIPH_PERSONS.includes(p))
      return [
        [
          regular(v, p),
          v === 'decir' && p === 'yo'
            ? `Avec « yo », « decir » est un cas à part : on écrit « ${right} », avec un g.`
            : `Il manque l’alternance : avec « ${PRONOUN[p]} », le « e » du radical devient « i » (« ${right} »).`,
        ],
        ...(alt === right
          ? []
          : ([[alt, `Avec « yo », « decir » est un cas à part : on écrit « ${right} », avec un g.`]] as const)),
      ];
    return [[alt, `Avec « ${PRONOUN[p]} », le « e » du radical ne change pas : on garde « e » (« ${right} »).`]];
  },
  middle: (v, p) => [
    DIPH_PERSONS.includes(p)
      ? v === 'decir' && p === 'yo'
        ? 'Vérifie la personne : « yo » est un cas à part pour « decir ». Le radical devient « dig- ».'
        : `Vérifie la personne : avec « ${PRONOUN[p]} », le « e » du radical devient « i » : « ${ALT_STEM[v as AltVerb]}- ».`
      : `Vérifie la personne : avec « ${PRONOUN[p]} », le « e » ne change pas. Le radical reste « ${stem(v)}- ».`,
    `Ajoute la terminaison de « ${PRONOUN[p]} » : « -${ENDINGS.ir[p]} ».`,
  ],
  hint: 'Avec ce sujet, le « e » du radical change-t-il ? Souviens-toi des quatre personnes qui changent.',
};

// ——— Verbes irréguliers ———

const GO_VERBS: readonly Verb[] = ['tener', 'hacer', 'venir', 'salir', 'poner'];
const IE_STEM = { tener: 'tien', venir: 'vien', querer: 'quier' } as const;
const NOTES: Readonly<Record<string, string>> = {
  tener: 'Retiens « tener » : yo prend « -go » (tengo), et le « e » devient « ie » à tú, él, ellos.',
  ir: 'Retiens « ir » : il n’a presque rien de commun avec son infinitif (voy, vas, va, vamos, vais, van).',
  hacer: 'Retiens « hacer » : yo prend « -go » (hago) ; les autres personnes gardent « hac- ».',
  venir: 'Retiens « venir » : yo prend « -go » (vengo), et le « e » devient « ie » à tú, él, ellos.',
  saber: 'Retiens « saber » : seul yo est irrégulier. Il s’écrit « sé », avec un accent.',
  salir: 'Retiens « salir » : yo prend « -go » (salgo) ; les autres personnes gardent « sal- ».',
  poner: 'Retiens « poner » : yo prend « -go » (pongo) ; les autres personnes gardent « pon- ».',
  querer: 'Retiens « querer » : le « e » devient « ie » à yo, tú, él, ellos, mais pas à nosotros ni vosotros.',
};

const irreguliers: Pattern = {
  verbs: ['tener', 'ir', 'hacer', 'venir', 'saber', 'salir', 'poner', 'querer'],
  first: ['yo', 'tu', 'el'],
  wrongs: (v, p) => {
    const right = present(v, p);
    const out: Wrong[] = [];
    if (v !== 'ir')
      out.push([
        regular(v, p),
        `« ${v} » est irrégulier : « ${regular(v, p)} » suit le modèle régulier, alors que la forme juste est « ${right} ».`,
      ]);
    if (GO_VERBS.includes(v) && p !== 'yo')
      out.push([
        `${present(v, 'yo').slice(0, -1)}${ENDINGS[group(v)][p]}`,
        `Le « -g- » n’existe qu’avec « yo » : avec « ${PRONOUN[p]} », on écrit « ${right} ».`,
      ]);
    if (v in IE_STEM && isFirstPlural(p))
      out.push([
        `${IE_STEM[v as keyof typeof IE_STEM]}${ENDINGS[group(v)][p]}`,
        `Avec « ${PRONOUN[p]} », la voyelle du radical ne change pas : on écrit « ${right} ».`,
      ]);
    if ((v === 'tener' || v === 'venir') && p === 'yo')
      out.push([
        `${IE_STEM[v]}go`,
        `Avec « yo », le radical est « ${v === 'tener' ? 'teng' : 'veng'}- », sans diphtongue : « ${right} ».`,
      ]);
    return out;
  },
  middle: (v) => [
    NOTES[v] ?? '',
    `Relis la conjugaison : ${PERSONS.map((q) => `${PRONOUN[q]} ${present(v, q)}`).join(', ')}.`,
  ],
  hint: 'Rappelle-toi la conjugaison de ce verbe irrégulier : cherche la ligne qui va avec le sujet.',
};

// ——— Verbes en -zco ———

const zco: Pattern = {
  verbs: ['reconocer', 'conocer', 'ofrecer', 'agradecer'],
  first: ['yo', 'tu', 'el'],
  wrongs: (v, p) => {
    const right = present(v, p);
    if (p === 'yo')
      return [
        [regular(v, p), `Il manque le « z » : avec « yo », ces verbes prennent « -zco » (« ${right} »).`],
        [
          `${stem(v).slice(0, -1)}zo`,
          `« -zo » ne suffit pas : on écrit « -zco », avec un « z » et un « c » (« ${right} »).`,
        ],
      ];
    return [
      [
        `${present(v, 'yo').slice(0, -1)}${ENDINGS[group(v)][p]}`,
        `Le « -zc- » n’existe qu’avec « yo » : avec « ${PRONOUN[p]} », le verbe est régulier (« ${right} »).`,
      ],
    ];
  },
  middle: (v, p) => [
    p === 'yo'
      ? `Vérifie la personne : « yo » est le cas à part. Remplace « -cer » par « -zco » : « ${present(v, p)} ».`
      : `Vérifie la personne : avec « ${PRONOUN[p]} », le verbe est régulier. Le radical « ${stem(v)}- » ne change pas.`,
    p === 'yo'
      ? `Garde ce « -zco » seulement pour « yo » : les autres personnes sont régulières.`
      : `Ajoute la terminaison de « ${PRONOUN[p]} » : « -${ENDINGS[group(v)][p]} ».`,
  ],
  hint: 'Un seul sujet a la forme spéciale en « -zco » : est-ce celui de la phrase ?',
};

// ——— Modification orthographique (coger) ———

const orthographe: Pattern = {
  verbs: ['coger'],
  first: ['yo', 'tu', 'el'],
  wrongs: (v, p) => {
    const right = present(v, p);
    if (p === 'yo')
      return [[regular(v, p), `Devant le « o » de « yo », le « g » devient « j » : on écrit « ${right} ».`]];
    return [
      [
        `coj${ENDINGS[group(v)][p]}`,
        `Devant « ${ENDINGS[group(v)][p].charAt(0)} », le « g » reste « g » : on écrit « ${right} ».`,
      ],
    ];
  },
  middle: (v, p) => [
    p === 'yo'
      ? 'Vérifie la lettre : devant le « o » de « yo », le « g » s’écrit « j » : « coj- ».'
      : `Vérifie la lettre : devant « ${ENDINGS[group(v)][p].charAt(0)} », on garde le « g » de l’infinitif : « cog- ».`,
    `Ajoute la terminaison de « ${PRONOUN[p]} » : « -${ENDINGS[group(v)][p]} ».`,
  ],
  hint: 'Regarde la lettre qui suit le « g » dans la forme : est-ce « o » ou « e » ?',
};

// ——— Questions ———

const SUBJECTS: readonly { readonly text: string; readonly person: Person; readonly why: string }[] = [
  // « yo » est la forme irrégulière de ces notions : le niveau 4 doit la faire écrire (sujet sous-entendu, comme en espagnol).
  { text: 'Me llamo Clara y', person: 'yo', why: '« Me llamo Clara » : Clara parle d’elle, donc c’est « yo » (je).' },
  { text: 'Soy Javier y', person: 'yo', why: '« Soy Javier » : Javier parle de lui, donc c’est « yo » (je).' },
  { text: 'Clara y yo', person: 'nosotros', why: '« Clara y yo » = nous.' },
  { text: 'Javier y yo', person: 'nosotros', why: '« Javier y yo » = nous.' },
  { text: 'En España, tú y Gonzalo', person: 'vosotros', why: '« tú y Gonzalo » = vous (tutoiement, en Espagne).' },
  { text: 'Inés y Javier', person: 'ellos', why: '« Inés y Javier » = ils.' },
  { text: 'Mi hermano', person: 'el', why: '« Mi hermano » = il.' },
  { text: 'Mis padres', person: 'ellos', why: '« Mis padres » = ils.' },
  { text: 'Usted', person: 'el', why: '« usted » (vous de politesse) se conjugue à la 3e personne du singulier.' },
  { text: 'Ustedes', person: 'ellos', why: '« ustedes » se conjugue à la 3e personne du pluriel.' },
];

interface Message {
  readonly title: string;
  /** Lignes du message (les formes viennent du relevé). */
  readonly lines: readonly string[];
  readonly items: readonly {
    readonly line: number;
    readonly before: string;
    readonly verb: Verb;
    readonly person: Person;
    readonly after: string;
  }[];
}

/** Forme du relevé, pour écrire les messages sans la recopier. */
const f = (v: Verb, p: Person): string => present(v, p);

const MESSAGES: Readonly<Record<string, readonly Message[]>> = {
  diphtongue: [
    {
      title: 'Le message de Clara',
      lines: [
        '¡Hola! Me llamo Clara y tengo doce años.',
        `Hoy ${f('empezar', 'yo')} los deberes a las cinco y ${f('poder', 'yo')} jugar después.`,
        `Mis amigos y yo ${f('volver', 'nosotros')} a casa a pie.`,
      ],
      items: [
        { line: 2, before: 'Clara', verb: 'empezar', person: 'el', after: 'los deberes a las cinco.' },
        { line: 2, before: 'Clara', verb: 'poder', person: 'el', after: 'jugar después.' },
        { line: 3, before: 'Clara y sus amigos', verb: 'volver', person: 'ellos', after: 'a casa a pie.' },
      ],
    },
    {
      title: 'Le message de Javier',
      lines: [
        '¡Buenos días! Me llamo Javier y vivo en Madrid.',
        `${capital(f('volver', 'yo'))} del colegio a las cuatro.`,
        `Mi hermana y yo ${f('empezar', 'nosotros')} la clase de guitarra y ${f('poder', 'nosotros')} tocar una canción.`,
      ],
      items: [
        { line: 2, before: 'Javier', verb: 'volver', person: 'el', after: 'del colegio a las cuatro.' },
        { line: 3, before: 'Javier y su hermana', verb: 'empezar', person: 'ellos', after: 'la clase de guitarra.' },
        { line: 3, before: 'Javier y su hermana', verb: 'poder', person: 'ellos', after: 'tocar una canción.' },
      ],
    },
  ],
  alternance: [
    {
      title: 'Le message d’Inés',
      lines: [
        '¡Hola! Me llamo Inés y estudio español.',
        `Siempre ${f('decir', 'yo')} «buenos días» a mi profesor.`,
        `En clase ${f('repetir', 'nosotros')} las frases y ${f('decir', 'nosotros')} «hola» a los demás.`,
      ],
      items: [
        { line: 2, before: 'Inés', verb: 'decir', person: 'el', after: '«buenos días» a su profesor.' },
        { line: 3, before: 'Inés y sus compañeros', verb: 'repetir', person: 'ellos', after: 'las frases.' },
        { line: 3, before: 'Inés y sus compañeros', verb: 'decir', person: 'ellos', after: '«hola» a los demás.' },
      ],
    },
    {
      title: 'Le message d’Antonio',
      lines: [
        'Buenas tardes, me llamo Antonio.',
        `${capital(f('repetir', 'yo'))} el nombre de cada animal en voz alta.`,
        `Mis primos y yo ${f('repetir', 'nosotros')} la canción y ${f('decir', 'nosotros')} adiós.`,
      ],
      items: [
        { line: 2, before: 'Antonio', verb: 'repetir', person: 'el', after: 'el nombre de cada animal en voz alta.' },
        { line: 3, before: 'Antonio y sus primos', verb: 'repetir', person: 'ellos', after: 'la canción.' },
        { line: 3, before: 'Antonio y sus primos', verb: 'decir', person: 'ellos', after: 'adiós.' },
      ],
    },
  ],
  irreguliers: [
    {
      title: 'Le message de Gonzalo',
      lines: [
        '¡Hola! Me llamo Gonzalo.',
        `${capital(f('salir', 'yo'))} de casa a las ocho y ${f('ir', 'yo')} al colegio.`,
        `Mis amigos y yo ${f('tener', 'nosotros')} clase de música y ${f('hacer', 'nosotros')} un dibujo.`,
      ],
      items: [
        { line: 2, before: 'Gonzalo', verb: 'salir', person: 'el', after: 'de casa a las ocho.' },
        { line: 2, before: 'Gonzalo', verb: 'ir', person: 'el', after: 'al colegio.' },
        { line: 3, before: 'Gonzalo y sus amigos', verb: 'tener', person: 'ellos', after: 'clase de música.' },
        { line: 3, before: 'Gonzalo y sus amigos', verb: 'hacer', person: 'ellos', after: 'un dibujo.' },
      ],
    },
    {
      title: 'Le message d’Alicia',
      lines: [
        '¡Buenas tardes! Me llamo Alicia.',
        `${capital(f('poner', 'yo'))} la mesa y ${f('saber', 'yo')} cocinar un huevo.`,
        `Mi hermano y yo ${f('querer', 'nosotros')} una pizza y ${f('venir', 'nosotros')} a la fiesta.`,
      ],
      items: [
        { line: 2, before: 'Alicia', verb: 'poner', person: 'el', after: 'la mesa.' },
        { line: 2, before: 'Alicia', verb: 'saber', person: 'el', after: 'cocinar un huevo.' },
        { line: 3, before: 'Alicia y su hermano', verb: 'querer', person: 'ellos', after: 'una pizza.' },
        { line: 3, before: 'Alicia y su hermano', verb: 'venir', person: 'ellos', after: 'a la fiesta.' },
      ],
    },
  ],
  zco: [
    {
      title: 'Le message de Clara',
      lines: [
        '¡Hola! Me llamo Clara y vivo en Sevilla.',
        `${capital(f('conocer', 'yo'))} a mucha gente y ${f('reconocer', 'yo')} a mis vecinos por la voz.`,
        `Mis amigos y yo ${f('ofrecer', 'nosotros')} una naranja a Inés y ${f('agradecer', 'nosotros')} su ayuda.`,
      ],
      items: [
        { line: 2, before: 'Clara', verb: 'conocer', person: 'el', after: 'a mucha gente.' },
        { line: 2, before: 'Clara', verb: 'reconocer', person: 'el', after: 'a sus vecinos por la voz.' },
        { line: 3, before: 'Clara y sus amigos', verb: 'ofrecer', person: 'ellos', after: 'una naranja a Inés.' },
        { line: 3, before: 'Clara y sus amigos', verb: 'agradecer', person: 'ellos', after: 'su ayuda.' },
      ],
    },
    {
      title: 'Le message de Javier',
      lines: [
        'Buenas tardes, me llamo Javier.',
        `${capital(f('conocer', 'yo'))} a Inés desde hace dos años y ${f('reconocer', 'yo')} su casa por el jardín.`,
        `Mi hermana y yo ${f('ofrecer', 'nosotros')} un helado a Inés.`,
      ],
      items: [
        { line: 2, before: 'Javier', verb: 'conocer', person: 'el', after: 'a Inés desde hace dos años.' },
        { line: 2, before: 'Javier', verb: 'reconocer', person: 'el', after: 'su casa por el jardín.' },
        { line: 3, before: 'Javier y su hermana', verb: 'ofrecer', person: 'ellos', after: 'un helado a Inés.' },
      ],
    },
  ],
  orthographe: [
    {
      title: 'Le message d’Alicia',
      lines: [
        '¡Hola! Me llamo Alicia y vivo en Valencia.',
        `${capital(f('coger', 'yo'))} el autobús a las ocho.`,
        `Mis amigos y yo ${f('coger', 'nosotros')} un bocadillo y ${f('coger', 'nosotros')} el tren.`,
      ],
      items: [
        { line: 2, before: 'Alicia', verb: 'coger', person: 'el', after: 'el autobús a las ocho.' },
        { line: 3, before: 'Alicia y sus amigos', verb: 'coger', person: 'ellos', after: 'un bocadillo.' },
        { line: 3, before: 'Alicia y sus amigos', verb: 'coger', person: 'ellos', after: 'el tren.' },
      ],
    },
    {
      title: 'Le message de Javier',
      lines: [
        'Buenas tardes, me llamo Javier.',
        `Por la mañana ${f('coger', 'yo')} la mochila y ${f('coger', 'yo')} mi bicicleta.`,
        `Mis primos y yo ${f('coger', 'nosotros')} el metro.`,
      ],
      items: [
        { line: 2, before: 'Javier', verb: 'coger', person: 'el', after: 'la mochila.' },
        { line: 2, before: 'Javier', verb: 'coger', person: 'el', after: 'su bicicleta.' },
        { line: 3, before: 'Javier y sus primos', verb: 'coger', person: 'ellos', after: 'el metro.' },
      ],
    },
  ],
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

/** Formes des autres personnes (erreur de personne), mélangées. */
const otherPersons = (rng: Rng, v: Verb, p: Person, pool: readonly Person[] = PERSONS): Wrong[] =>
  rng
    .shuffle(pool.filter((q) => q !== p && present(v, q) !== present(v, p)))
    .map(
      (q) => [present(v, q), `« ${present(v, q)} » va avec « ${PRONOUN[q]} », pas avec « ${PRONOUN[p]} ».`] as const,
    );

const infinitive = (v: Verb): Wrong => [v, 'C’est l’infinitif : le verbe doit s’accorder avec son sujet.'];

function question(kind: string, pattern: Pattern, rng: Rng, level: Level): QuestionDraft {
  const v = rng.pick(pattern.verbs);
  const { fr, rests } = VERBES[v];
  const rest = rng.pick<string>(rests);
  const steps = (p: Person, right: string): string[] => [
    `Regarde l’infinitif : « ${v} » (${fr}). Repère son radical : « ${stem(v)}- ».`,
    ...pattern.middle(v, p),
    `Écris la forme de « ${PRONOUN[p]} » : **${right}**`,
  ];

  if (level <= 2) {
    const p = rng.pick(level === 1 ? pattern.first : PERSONS);
    const right = present(v, p);
    const typical = distractors(right, pattern.wrongs(v, p), level === 1 ? 1 : 2);
    const others = otherPersons(rng, v, p, level === 1 ? PERSONS.filter((q) => !pattern.first.includes(q)) : PERSONS);
    const wrong = distractors(right, [...typical, ...others, infinitive(v)], level === 1 ? 2 : 3);
    const { answer, traps } = options(rng, right, wrong);
    return {
      prompt: `Choisis la forme du verbe « ${v} » (${fr}) qui complète la phrase : « ${sentence(v, p, rest)} »`,
      answer,
      traps,
      hint: pattern.hint,
      steps: steps(p, right),
    };
  }

  if (level === 3) {
    const p = rng.pick(PERSONS);
    const right = present(v, p);
    return {
      prompt: `Complète la phrase au présent avec le verbe « ${v} » (${fr}) : « ${sentence(v, p, rest)} »`,
      answer: {
        kind: 'cloze',
        parts: [`${capital(PRONOUN[p])} `, ` ${rest}.`],
        blanks: [{ mode: 'text', accepted: [...new Set(right === 'sé' ? [right] : [right, noAccent(right)])] }],
      },
      hint: pattern.hint,
      steps: steps(p, right),
    };
  }

  if (level === 4) {
    const s = rng.pick(SUBJECTS);
    const p = s.person;
    const right = present(v, p);
    const bare = noAccent(right);
    const all = distractors(
      right,
      [
        infinitive(v),
        ...pattern.wrongs(v, p),
        ...PERSONS.filter((q) => present(v, q) !== right).map(
          (q) => [present(v, q), `${s.why} « ${present(v, q)} » va avec « ${PRONOUN[q]} ».`] as const,
        ),
        ...(bare === right ? [] : ([[bare, `Il manque l’accent écrit : on écrit « ${right} ».`]] as const)),
      ],
      99,
    );
    return {
      prompt: `Écris le verbe au présent, avec ses accents : « ${s.text} … (${v}) ${rest}. »`,
      answer: { kind: 'text', accepted: dotted(right) },
      traps: all.map(([text, why]) => ({ text, why })),
      hint: 'Remplace d’abord le sujet par un pronom, puis cherche la forme de ce pronom.',
      steps: [
        `Remplace le sujet par un pronom : ${s.why}`,
        ...pattern.middle(v, p),
        `Écris la forme de « ${PRONOUN[p]} » : **${right}**`,
      ],
    };
  }

  const message = rng.pick(MESSAGES[kind] ?? []);
  const picked = new Set(rng.shuffle(message.items).slice(0, 2));
  const items = message.items.filter((i) => picked.has(i));
  const [a, b] = items as [Message['items'][number], Message['items'][number]];
  return {
    prompt: `Lis le message, puis raconte-le à la 3e personne : complète « ${a.before} … (${a.verb}) ${a.after} » et « ${b.before} … (${b.verb}) ${b.after} »`,
    figure: {
      kind: 'document',
      title: message.title,
      lines: [...message.lines],
      credit: 'Message écrit pour l’exercice.',
    },
    answer: {
      kind: 'cloze',
      parts: [`${a.before} `, ` (${a.verb}) ${a.after} ${b.before} `, ` (${b.verb}) ${b.after}`],
      blanks: items.map((i) => ({ mode: 'text' as const, accepted: [present(i.verb, i.person)] })),
    },
    hint: 'Retrouve dans le message la phrase de chaque verbe, puis change de personne : qui agit maintenant ?',
    steps: [
      ...items.map(
        (i) =>
          `Ligne ${i.line} : cherche « ${i.verb} » ; avec « ${i.before} » (${PRONOUN[i.person]}) : « ${present(i.verb, i.person)} ».`,
      ),
      `Écris : **${items.map((i) => present(i.verb, i.person)).join(' ; ')}**`,
    ],
  };
}

// ——— Notions ———

interface Spec {
  readonly id: string;
  readonly title: string;
  readonly version: number;
  readonly kind: string;
  readonly pattern: Pattern;
  readonly memo: readonly string[];
  readonly detail: string;
  readonly sens: Sens;
}

const skill = ({ id, title, version, kind, pattern, memo, detail, sens }: Spec): Skill => ({
  id,
  title,
  levels: 5,
  version,
  lesson: {
    memo,
    source: `${PROGRAMME} — ${detail}`,
    sources: ['espagnol-college-2025', 'lv-college-2025', ...pattern.verbs.map((v) => `rae-dle-${v}`)],
  },
  sens: [sens],
  generate: (rng, level) => question(kind, pattern, rng, level),
});

const diphtongueSkill = skill({
  id: 'e4-present-diphtongue',
  title: 'Le présent : poder, volver, empezar',
  version: 1,
  kind: 'diphtongue',
  pattern: diphtongue,
  memo: [
    'Dans « poder », « volver » et « empezar », la voyelle du **radical** se change en **diphtongue** (deux voyelles) : o → ue (puedo, vuelvo) et e → ie (empiezo).',
    'Cela arrive à yo, tú, él et ellos. À nosotros et vosotros, rien ne change : podemos, volvéis.',
  ],
  detail: 'Présent de l’indicatif : verbes à diphtongue courants (poder, empezar, volver).',
  sens: {
    type: 'savais-tu',
    text: '« Poder » devient « puedo » : le « o » de l’infinitif se change en « ue ».',
    source: 'rae-dle-poder',
    citation: 'yo | puedo',
  },
});

const alternanceSkill = skill({
  id: 'e4-present-alternance',
  title: 'Le présent : decir, repetir',
  version: 1,
  kind: 'alternance',
  pattern: alternance,
  memo: [
    'Dans « decir » et « repetir », le « e » du **radical** alterne avec « i » à yo, tú, él et ellos : repito, mais repetimos (nosotros).',
    '« decir » a de plus un yo à part : « digo », avec un g.',
  ],
  detail: 'Présent de l’indicatif : verbes à alternance courants (decir, repetir).',
  sens: {
    type: 'savais-tu',
    text: 'Pour dire « je dis », l’espagnol ne dit pas « dico » : il dit « digo ».',
    source: 'rae-dle-decir',
    citation: 'yo | digo',
  },
});

const irreguliersSkill = skill({
  id: 'e4-present-irreguliers',
  title: 'Le présent des verbes irréguliers',
  version: 2,
  kind: 'irreguliers',
  pattern: irreguliers,
  memo: [
    'Un **verbe irrégulier** ne suit pas le modèle régulier : on apprend ses formes. Plusieurs ont un yo en « -go » : tengo, hago, vengo, salgo, pongo.',
    'Autres cas : « saber » fait « sé » (avec accent), « ir » fait « voy, vamos », « querer » fait « quiero » mais « queremos ».',
  ],
  detail: 'Présent de l’indicatif : verbes irréguliers (ir, tener, hacer, querer, saber, salir, poner, venir).',
  sens: {
    type: 'savais-tu',
    text: 'Pour dire « je sais », on écrit « sé », avec un accent.',
    source: 'rae-dle-saber',
    citation: 'yo | sé',
  },
});

const zcoSkill = skill({
  id: 'e4-present-zco',
  title: 'Le présent : les verbes en -zco',
  version: 1,
  kind: 'zco',
  pattern: zco,
  memo: [
    'Des verbes comme « conocer », « reconocer », « ofrecer » et « agradecer » finissent leur forme de yo par « -zco » : conozco, reconozco.',
    'Les autres personnes sont régulières : conoces, conocemos. Au présent, le « -zc- » n’existe qu’à yo.',
  ],
  detail: 'Présent de l’indicatif : verbes irréguliers (reconocer et les verbes en -zco).',
  sens: {
    type: 'savais-tu',
    text: 'On ne dit pas « conoco » : « je connais » se dit « conozco ».',
    source: 'rae-dle-conocer',
    citation: 'yo | conozco',
  },
});

const orthographeSkill = skill({
  id: 'e4-present-orthographe',
  title: 'Le présent de coger',
  version: 1,
  kind: 'orthographe',
  pattern: orthographe,
  memo: [
    'Le verbe « coger » (prendre) a une **modification orthographique** : le « g » de l’infinitif devient « j » devant le « o » de yo : cojo.',
    'Devant « e », on garde le « g » : cogemos, cogéis.',
  ],
  detail: 'Présent de l’indicatif : verbes à modifications orthographiques (coger).',
  sens: {
    type: 'savais-tu',
    text: '« Coger » s’écrit avec un « g », mais « je prends » s’écrit « cojo », avec un « j ».',
    source: 'rae-dle-coger',
    citation: 'yo | cojo',
  },
});

export const PRESENT_IRREGULIERS_SKILLS: readonly Skill[] = [
  diphtongueSkill,
  alternanceSkill,
  irreguliersSkill,
  zcoSkill,
  orthographeSkill,
];

/** Identifiant de chapitre conservé (progression des élèves). */
export const PRESENT_IRREGULIERS_CHAPTER: Chapter = {
  id: 'e4-irreguliers',
  subject: 'espagnol',
  grade: '4e',
  domain: 'langue',
  title: 'Le présent irrégulier',
  skills: PRESENT_IRREGULIERS_SKILLS,
};
