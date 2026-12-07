import type { Chapter, Level, QuestionDraft, Sens, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice } from '../build.ts';
import { CONJUGAISONS } from './conjugaisons.generated.ts';
import { IMPARFAIT } from './imparfait-faits.ts';
import { PERSONS, PRONOUN, type Person } from './present-reguliers-faits.ts';
import { dotted, noAccent, options } from './present-reguliers.ts';
import { ENDINGS_PS, IRREGULIERS, PASSE_SIMPLE, REGULIERS, VERBES, group, type Verb } from './passe-simple-faits.ts';

/**
 * Espagnol 4e — « Le passé simple » (lot es-4e-04, docs/adr/0034). Programme : annexe 9 de l'arrêté du 5 mai 2025,
 * classe de 4e ((A2+) passé simple des verbes réguliers et de tener, ir, ser, estar, hacer). Formes : Real Academia
 * Española ; emploi : Plan curricular del Instituto Cervantes (voir passe-simple-faits.ts : chaque fait y porte sa
 * source et sa citation). Trois notions : les verbes réguliers, les cinq irréguliers, l'emploi (face à l'imparfait,
 * vu au chapitre précédent). `e4-preterito-indefinido` garde son identifiant (progression des élèves).
 */

const PROGRAMME = 'Programme d’espagnol du collège (arrêté du 5 mai 2025, annexe 9), classe de 4e';

type Wrong = readonly [text: string, why: string];

const ps = (v: Verb, p: Person): string => PASSE_SIMPLE[v][p];
const stem = (v: Verb): string => v.slice(0, -2);
const present = (v: Verb, p: Person): string => CONJUGAISONS[v].present[p];
const isPlural = (p: Person) => p === 'nosotros' || p === 'vosotros' || p === 'ellos';
const de = (name: string) => (/^[AEIOUÉ]/.test(name) ? `d’${name}` : `de ${name}`);
const capital = (word: string) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`;
const MARKERS = ['Ayer', 'El sábado pasado', 'El otro día'] as const;

const SER_RESTS: readonly (readonly [string, string])[] = [
  ['muy amable', 'muy amables'],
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

const otherPersons = (rng: Rng, v: Verb, p: Person, pool: readonly Person[] = PERSONS): Wrong[] =>
  rng
    .shuffle(pool.filter((q) => q !== p && ps(v, q) !== ps(v, p)))
    .map((q) => [ps(v, q), `« ${ps(v, q)} » va avec « ${PRONOUN[q]} », pas avec « ${PRONOUN[p]} ».`] as const);

const infinitive = (v: Verb): Wrong => [v, 'C’est l’infinitif : le verbe doit s’accorder avec son sujet.'];
const presentWrong = (v: Verb, p: Person): Wrong => [
  present(v, p),
  `« ${present(v, p)} » est au présent : la phrase raconte un moment passé.`,
];
/** Sans son accent, une forme peut devenir une autre forme (« habló » → « hablo », présent). */
const unaccented = (v: Verb, p: Person): readonly Wrong[] =>
  noAccent(ps(v, p)) === ps(v, p)
    ? []
    : [[noAccent(ps(v, p)), `Il manque l’accent écrit : au passé simple, on écrit « ${ps(v, p)} ».`]];

interface Pattern {
  readonly verbs: readonly Verb[];
  /** Erreurs typiques propres à la notion, pour la personne demandée. */
  readonly wrongs: (v: Verb, p: Person) => readonly Wrong[];
  /** Deux bulles d'explication entre la lecture de l'infinitif et la réponse. */
  readonly middle: (v: Verb, p: Person) => readonly [string, string];
  readonly opening: (v: Verb) => string;
  readonly hint: string;
}

const reguliers: Pattern = {
  verbs: REGULIERS,
  wrongs: (v, p) => {
    const g = group(v);
    const cross = `${stem(v)}${ENDINGS_PS[g === 'ar' ? 'er' : 'ar'][p]}`;
    return [
      [cross, `« ${v} » finit par -${g} : cette terminaison est celle d’une autre famille de verbes.`],
      presentWrong(v, p),
      [IMPARFAIT[v as keyof typeof IMPARFAIT][p], 'C’est l’imparfait : on demande ici le passé simple.'],
    ];
  },
  opening: (v) => `Regarde l’infinitif : « ${v} » (${VERBES[v].fr}). Il finit par « -${group(v)} ».`,
  middle: (v, p) => [
    `Enlève « -${group(v)} » à « ${v} » pour garder le radical : « ${stem(v)}- ».`,
    `Ajoute la terminaison de « ${PRONOUN[p]} » pour les verbes en -${group(v)} : « -${ENDINGS_PS[group(v)][p]} ».`,
  ],
  hint: 'Regarde la fin de l’infinitif : les verbes en -ar d’un côté, en -er et -ir de l’autre.',
};

/** Erreurs propres aux irréguliers : modèle régulier, accent de trop, imparfait de « ir » et « ser ». */
function irregularWrongs(v: Verb, p: Person): readonly Wrong[] {
  const right = ps(v, p);
  const list: Wrong[] = [];
  if (v === 'ir' || v === 'ser') {
    const imp = IMPARFAIT[v][p];
    list.push([imp, `« ${imp} » est l’imparfait de « ${v} » : on demande ici le passé simple.`]);
  } else {
    const model = `${stem(v)}${ENDINGS_PS[group(v)][p]}`;
    if (model !== present(v, p))
      list.push([model, `« ${v} » est irrégulier au passé simple : son radical change (« ${right} »).`]);
  }
  if (v === 'hacer' && p === 'el') list.push(['hico', 'Devant « o », le « c » devient « z » : on écrit « hizo ».']);
  if (p === 'yo' || p === 'el') {
    const accented = right.replace(/[aeio]$/, (c) => ({ a: 'á', e: 'é', i: 'í', o: 'ó' })[c] ?? c);
    list.push([accented, `Pas d’accent écrit ici : on écrit « ${right} ».`]);
  }
  list.push(presentWrong(v, p));
  return list;
}

const NOTES: Readonly<Record<string, string>> = {
  tener: 'Retiens le nouveau radical de « tener » : « tuv- ».',
  estar: 'Retiens le nouveau radical de « estar » : « estuv- ».',
  hacer: 'Retiens le radical de « hacer » : « hic- », qui s’écrit « hiz- » devant « o ».',
  ir: 'Retiens que « ir » est complètement irrégulier : il partage ses formes avec « ser ».',
  ser: 'Retiens que « ser » est complètement irrégulier : il partage ses formes avec « ir ».',
};

const irreguliers: Pattern = {
  verbs: IRREGULIERS,
  wrongs: irregularWrongs,
  opening: (v) => `Repère le verbe : « ${v} » (${VERBES[v].fr}) est irrégulier au passé simple.`,
  middle: (v, p) => [
    NOTES[v] ?? '',
    v === 'ir' || v === 'ser'
      ? `Cherche la forme de « ${PRONOUN[p]} » dans la série « fui, fuiste, fue, fuimos, fuisteis, fueron ».`
      : `Ajoute la fin de « ${PRONOUN[p]} » dans la série « -e, -iste, -o, -imos, -isteis, -ieron ».`,
  ],
  hint: 'Ce verbe ne suit pas le modèle régulier : rappelle-toi son radical ou sa série à part.',
};

// ——— Sujets du niveau 4 (groupes nominaux à remplacer par un pronom) ———

const SUBJECTS: readonly { readonly text: string; readonly person: Person; readonly why: string }[] = [
  { text: 'Clara y yo', person: 'nosotros', why: '« Clara y yo » = nous.' },
  { text: 'Javier y yo', person: 'nosotros', why: '« Javier y yo » = nous.' },
  { text: 'tú y Gonzalo (en España)', person: 'vosotros', why: '« tú y Gonzalo » = vous (en tutoyant, en Espagne).' },
  { text: 'Inés y Javier', person: 'ellos', why: '« Inés y Javier » = ils.' },
  { text: 'mi hermano', person: 'el', why: '« Mi hermano » = il.' },
  { text: 'mis padres', person: 'ellos', why: '« Mis padres » = ils.' },
  { text: 'mi abuela', person: 'el', why: '« Mi abuela » = elle.' },
  { text: 'tus primos', person: 'ellos', why: '« Tus primos » = ils.' },
  { text: 'usted', person: 'el', why: '« usted » (vous de politesse) se conjugue comme « él ».' },
  { text: 'ustedes', person: 'ellos', why: '« ustedes » se conjugue comme « ellos ».' },
];

// ——— Messages du niveau 5 (message à « yo » : parler de la personne, ou lui parler) ———

/** Complément dans le message (`rest`), puis quand on parle de la personne (`el`) ou qu'on lui parle (`tu`). */
interface Item {
  readonly verb: Verb;
  readonly rest: string;
  readonly el: string;
  readonly tu: string;
}

interface Message {
  readonly who: string;
  readonly intro: string;
  readonly items: readonly Item[];
}

const same = (verb: Verb, rest: string): Item => ({ verb, rest, el: rest, tu: rest });

const MESSAGES: Readonly<Record<'reguliers' | 'irreguliers', readonly Message[]>> = {
  reguliers: [
    {
      who: 'Clara',
      intro: '¡Hola! Soy Clara. Te cuento mi sábado.',
      items: [
        same('cantar', 'en el coro'),
        same('comer', 'en el jardín'),
        { verb: 'escribir', rest: 'a mi abuela', el: 'a su abuela', tu: 'a tu abuela' },
      ],
    },
    {
      who: 'Javier',
      intro: '¡Hola! Soy Javier. Te cuento la fiesta de mi pueblo.',
      items: [same('bailar', 'en la plaza'), same('beber', 'un zumo'), same('abrir', 'los regalos')],
    },
    {
      who: 'Inés',
      intro: '¡Hola! Soy Inés. Te cuento mi tarde de ayer.',
      items: [same('estudiar', 'en la biblioteca'), same('aprender', 'un poema'), same('escuchar', 'un concierto')],
    },
  ],
  irreguliers: [
    {
      who: 'Clara',
      intro: '¡Hola! Soy Clara. Te cuento mi sábado.',
      items: [same('ir', 'al mercado'), same('hacer', 'una tarta'), same('estar', 'en el parque')],
    },
    {
      who: 'Javier',
      intro: '¡Hola! Soy Javier. Te cuento un día especial.',
      items: [same('tener', 'un partido'), same('ser', 'el capitán'), same('ir', 'al estadio')],
    },
    {
      who: 'Inés',
      intro: '¡Hola! Soy Inés. Te cuento mi domingo.',
      items: [
        same('estar', 'en casa de los abuelos'),
        { verb: 'hacer', rest: 'mis deberes', el: 'sus deberes', tu: 'tus deberes' },
        same('tener', 'una sorpresa'),
      ],
    },
  ],
};

function conjugation(kind: 'reguliers' | 'irreguliers', rng: Rng, level: Level): QuestionDraft {
  const pattern = kind === 'reguliers' ? reguliers : irreguliers;
  const v = rng.pick(pattern.verbs);
  const { fr } = VERBES[v];
  const steps = (p: Person, right: string): string[] => [
    pattern.opening(v),
    ...pattern.middle(v, p),
    `Écris la forme de « ${PRONOUN[p]} » : **${right}**`,
  ];

  if (level <= 2) {
    const first: readonly Person[] = ['yo', 'tu', 'ellos'];
    const p = rng.pick(level === 1 ? first : PERSONS);
    const marker = rng.pick(MARKERS);
    const rest = rng.pick(restsFor(v, p));
    const right = ps(v, p);
    const typical = distractors(right, pattern.wrongs(v, p), level === 1 ? 1 : 2);
    const others = otherPersons(rng, v, p, level === 1 ? PERSONS.filter((q) => !first.includes(q)) : PERSONS);
    const wrong = distractors(right, [...typical, ...others, infinitive(v)], level === 1 ? 2 : 3);
    const { answer, traps } = options(rng, right, wrong);
    return {
      prompt: `Choisis la forme du verbe « ${v} » (${fr}) au passé simple : « ${marker}, ${PRONOUN[p]} … ${rest}. »`,
      answer,
      traps,
      hint: pattern.hint,
      steps: steps(p, right),
    };
  }

  if (level === 3) {
    const p = rng.pick(PERSONS);
    const marker = rng.pick(MARKERS);
    const rest = rng.pick(restsFor(v, p));
    const right = ps(v, p);
    return {
      prompt: `Complète au passé simple avec « ${v} » (${fr}), accents compris : « ${marker}, ${PRONOUN[p]} … ${rest}. »`,
      answer: {
        kind: 'cloze',
        parts: [`${marker}, ${PRONOUN[p]} `, ` ${rest}.`],
        blanks: [{ mode: 'text', accepted: [right] }],
      },
      hint: pattern.hint,
      steps: steps(p, right),
    };
  }

  if (level === 4) {
    const s = rng.pick(SUBJECTS);
    const p = s.person;
    const marker = rng.pick(MARKERS);
    const rest = rng.pick(restsFor(v, p));
    const right = ps(v, p);
    const all = distractors(
      right,
      [
        infinitive(v),
        ...unaccented(v, p),
        ...pattern.wrongs(v, p),
        ...PERSONS.map((q) => [ps(v, q), `${s.why} « ${ps(v, q)} » va avec « ${PRONOUN[q]} ».`] as const),
      ],
      99,
    );
    return {
      prompt: `Écris le verbe au passé simple, accents compris : « ${marker}, ${s.text} … (${v}) ${rest}. »`,
      answer: { kind: 'text', accepted: dotted(right) },
      traps: all.map(([text, why]) => ({ text, why })),
      hint: 'Remplace d’abord le sujet par un pronom, puis cherche la forme de ce pronom.',
      steps: [`Remplace le sujet par un pronom : ${s.why}`, ...steps(p, right).slice(1)],
    };
  }

  const message = rng.pick(MESSAGES[kind]);
  const p = rng.pick(['el', 'tu'] as const);
  const forms = message.items.map((i) => ps(i.verb, p));
  const [x, y, z] = message.items as readonly [Item, Item, Item];
  const lead = p === 'el' ? `${message.who} ` : `${message.who}, ¿`;
  const [end, next] = p === 'el' ? ['.', ' También '] : ['?', ' ¿Y '];
  const task =
    p === 'el' ? `raconte ce que ${message.who} a fait` : `pose des questions à ${message.who} en disant « tú »`;
  return {
    prompt: `Lis le message de ${message.who}, puis ${task}. Complète au passé simple, accents compris.`,
    figure: {
      kind: 'document',
      title: `Le message ${de(message.who)}`,
      lines: [message.intro, ...message.items.map((i) => `${capital(ps(i.verb, 'yo'))} ${i.rest}.`)],
      credit: 'Texte écrit pour l’exercice.',
    },
    answer: {
      kind: 'cloze',
      parts: [
        lead,
        ` (${x.verb}) ${x[p]}${end}${next}`,
        ` (${y.verb}) ${y[p]}${end}${next}`,
        ` (${z.verb}) ${z[p]}${end}`,
      ],
      blanks: forms.map((f) => ({ mode: 'text' as const, accepted: [f] })),
    },
    hint: 'Dans le message, la personne dit « yo ». Parles-tu d’elle, ou lui parles-tu ?',
    steps: [
      'Repère dans le message les trois actions : elles sont écrites avec « yo ».',
      p === 'el'
        ? 'Remplace « yo » par « él / ella », car tu parles de cette personne.'
        : 'Remplace « yo » par « tú », car tu lui parles.',
      'Mets chaque verbe au passé simple à cette personne.',
      `Écris : **${forms.join(' ; ')}**`,
    ],
  };
}

// ——— Emploi (notion 3) : un moment précis (passé simple) face à l'habitude et à la description (imparfait) ———

type Use = 'precis' | 'habitude' | 'description' | 'maintenant';

interface Phrase {
  readonly es: string;
  readonly fr: string;
  readonly use: Use;
  /** Mots qui disent quand (absents des descriptions). */
  readonly when?: string;
}

const PHRASES: readonly Phrase[] = [
  { es: 'Ayer fui al cine.', fr: 'Hier, je suis allé au cinéma.', use: 'precis', when: 'Ayer' },
  {
    es: 'El sábado pasado comimos en el jardín.',
    fr: 'Samedi dernier, nous avons mangé au jardin.',
    use: 'precis',
    when: 'El sábado pasado',
  },
  { es: 'Ayer mi abuela hizo una tarta.', fr: 'Hier, ma grand-mère a fait un gâteau.', use: 'precis', when: 'Ayer' },
  {
    es: 'El lunes pasado tuve un examen.',
    fr: 'Lundi dernier, j’ai eu un contrôle.',
    use: 'precis',
    when: 'El lunes pasado',
  },
  { es: 'Anoche escribí una carta.', fr: 'Hier soir, j’ai écrit une lettre.', use: 'precis', when: 'Anoche' },
  {
    es: 'Ayer a las cinco abrí la puerta.',
    fr: 'Hier à cinq heures, j’ai ouvert la porte.',
    use: 'precis',
    when: 'Ayer a las cinco',
  },
  {
    es: 'Antes, iba al cine todos los sábados.',
    fr: 'Avant, j’allais au cinéma tous les samedis.',
    use: 'habitude',
    when: 'todos los sábados',
  },
  {
    es: 'Cada verano íbamos a la playa.',
    fr: 'Chaque été, nous allions à la plage.',
    use: 'habitude',
    when: 'Cada verano',
  },
  {
    es: 'Todos los días comíamos en casa.',
    fr: 'Tous les jours, nous mangions à la maison.',
    use: 'habitude',
    when: 'Todos los días',
  },
  { es: 'El pueblo era pequeño.', fr: 'Le village était petit.', use: 'description' },
  { es: 'Mi madre era alta.', fr: 'Ma mère était grande.', use: 'description' },
  { es: 'La casa era muy bonita.', fr: 'La maison était très jolie.', use: 'description' },
  { es: 'Ahora voy al colegio.', fr: 'Maintenant, je vais à l’école.', use: 'maintenant', when: 'Ahora' },
  { es: 'Ahora comemos en el jardín.', fr: 'Maintenant, nous mangeons au jardin.', use: 'maintenant', when: 'Ahora' },
  { es: 'Ahora escribo una carta.', fr: 'Maintenant, j’écris une lettre.', use: 'maintenant', when: 'Ahora' },
];
const WHEN_SHOWS: Readonly<Record<Use, string>> = {
  precis: 'un moment précis',
  habitude: 'une répétition dans le passé',
  description: 'une description',
  maintenant: 'que cela se passe aujourd’hui',
};
const ofUse = (use: Use) => PHRASES.filter((p) => p.use === use);

const USE_LABEL: Readonly<Record<Use, string>> = {
  precis: 'Une action passée, à un moment précis',
  habitude: 'Une habitude du passé',
  description: 'Une description : comment c’était',
  maintenant: 'Une action qui se passe maintenant',
};

const USE_WHY: Readonly<Record<Use, string>> = {
  precis: 'Cette phrase situe une action à un moment précis du passé.',
  habitude: 'Cette phrase dit ce qu’on faisait souvent.',
  description: 'Cette phrase dit comment était une personne ou un lieu.',
  maintenant: 'Cette phrase parle d’aujourd’hui : « Ahora » veut dire « maintenant ».',
};

function emploiReconnaitre(rng: Rng): QuestionDraft {
  const ph = rng.pick([...ofUse('precis'), ...ofUse('habitude'), ...ofUse('maintenant')]);
  const wrong = (['precis', 'habitude', 'maintenant'] as const).filter((u) => u !== ph.use);
  const { answer, traps } = choice(
    rng,
    USE_LABEL[ph.use],
    wrong.map((u) => ({ label: USE_LABEL[u], why: USE_WHY[ph.use] })),
  );
  return {
    prompt: `Lis la phrase : « ${ph.es} » Choisis ce qu’elle raconte.`,
    answer,
    traps,
    hint: 'Cherche le mot qui dit quand : un moment précis, une répétition ou aujourd’hui ?',
    steps: [
      `Lis la phrase : « ${ph.es} » (${ph.fr})`,
      `Repère « ${ph.when} » : cela montre ${WHEN_SHOWS[ph.use]}.`,
      `Choisis : **${USE_LABEL[ph.use]}**`,
    ],
  };
}

function emploiDistinguer(rng: Rng): QuestionDraft {
  const right = rng.pick(ofUse('precis'));
  const others = (['habitude', 'description', 'maintenant'] as const).map((u) => rng.pick(ofUse(u)));
  const { answer, traps } = choice(
    rng,
    right.es,
    others.map((o) => ({ label: o.es, why: USE_WHY[o.use] })),
  );
  return {
    prompt: 'Choisis la phrase qui raconte une action passée à un moment précis.',
    answer,
    traps,
    hint: 'Écarte ce qui se répète, ce qui décrit et ce qui se passe aujourd’hui.',
    steps: [
      'Lis les quatre phrases et cherche les mots qui disent quand.',
      'Écarte la répétition, la description et la phrase avec « Ahora ».',
      `Garde « ${right.when} » : c’est un moment précis. Choisis : **${right.es}** (${right.fr})`,
    ],
  };
}

interface Task {
  readonly subject: string;
  readonly verb: Verb & keyof typeof IMPARFAIT;
  readonly person: Person;
  readonly after: string;
}

/** Phrases à deux temps possibles : seul le repère de temps décide. */
const TASKS: readonly Task[] = [
  { subject: 'yo', verb: 'ir', person: 'yo', after: 'a casa de mi primo en bici' },
  { subject: 'nosotros', verb: 'comer', person: 'nosotros', after: 'en el jardín' },
  { subject: 'mi abuela', verb: 'cantar', person: 'el', after: 'en el patio' },
  { subject: 'mis amigos', verb: 'bailar', person: 'ellos', after: 'en la plaza' },
  { subject: 'tú', verb: 'escuchar', person: 'tu', after: 'la radio' },
  { subject: 'mi hermano', verb: 'beber', person: 'el', after: 'un zumo' },
  { subject: 'yo', verb: 'abrir', person: 'yo', after: 'la ventana' },
  { subject: 'mis padres', verb: 'trabajar', person: 'ellos', after: 'en el jardín' },
];

const MOMENTS = {
  precis: ['Ayer', 'El sábado pasado', 'Anoche'],
  habitude: ['Antes, todos los días,', 'Antes, cada semana,', 'Antes, todos los sábados,'],
} as const;
type Tense = keyof typeof MOMENTS;

const TENSE_NAME: Readonly<Record<Tense, string>> = { precis: 'le passé simple', habitude: 'l’imparfait' };
const TENSE_REASON: Readonly<Record<Tense, string>> = {
  precis: 'un moment précis appelle le passé simple',
  habitude: 'une habitude du passé appelle l’imparfait',
};

const formFor = (t: Task, tense: Tense): string =>
  tense === 'precis' ? ps(t.verb, t.person) : IMPARFAIT[t.verb][t.person];
const otherTense = (tense: Tense): Tense => (tense === 'precis' ? 'habitude' : 'precis');

/** Erreurs du choix de temps : l'autre temps du passé, puis le présent. */
function tenseWrongs(t: Task, tense: Tense): readonly Wrong[] {
  const right = formFor(t, tense);
  return distractors(
    right,
    [
      [formFor(t, otherTense(tense)), `C’est ${TENSE_NAME[otherTense(tense)]} : ici, ${TENSE_REASON[tense]}.`],
      [present(t.verb, t.person), `C’est le présent : ici, ${TENSE_REASON[tense]}.`],
    ],
    2,
  );
}

const emploiSteps = (t: Task, tense: Tense, moment: string): string[] => [
  `Repère les mots qui disent quand : « ${moment.replace(/,$/, '')} ».`,
  `Choisis le temps : ${TENSE_REASON[tense]}.`,
  `Conjugue « ${t.verb} » comme avec « ${PRONOUN[t.person]} » : le sujet est « ${t.subject} ».`,
  `Écris : **${formFor(t, tense)}**`,
];

const EMPLOI_HINT = 'Les premiers mots disent-ils un moment précis, ou une action qui se répétait ?';

/** Phrase dont le repère décide du temps ; une forme commune au présent (« comimos » ≠ « comemos ») reste distincte. */
function emploiChoisir(rng: Rng): QuestionDraft {
  const t = rng.pick(TASKS);
  const tense = rng.pick(['precis', 'habitude'] as const);
  const moment = rng.pick(MOMENTS[tense]);
  const right = formFor(t, tense);
  const list = rng.shuffle([right, ...tenseWrongs(t, tense).map(([w]) => w)]);
  return {
    prompt: `Choisis le temps qui convient : « ${moment} ${t.subject} … (${t.verb}) ${t.after}. »`,
    answer: {
      kind: 'cloze',
      parts: [`${moment} ${t.subject} `, ` ${t.after}.`],
      blanks: [{ mode: 'list', options: list, correct: list.indexOf(right) }],
    },
    hint: EMPLOI_HINT,
    steps: emploiSteps(t, tense, moment),
  };
}

function emploiEcrire(rng: Rng): QuestionDraft {
  const t = rng.pick(TASKS);
  const tense = rng.pick(['precis', 'habitude'] as const);
  const moment = rng.pick(MOMENTS[tense]);
  const right = formFor(t, tense);
  return {
    prompt: `Écris le verbe au passé simple ou à l’imparfait, accents compris : « ${moment} ${t.subject} … (${t.verb}) ${t.after}. »`,
    answer: { kind: 'text', accepted: dotted(right) },
    traps: tenseWrongs(t, tense).map(([text, why]) => ({ text, why })),
    hint: EMPLOI_HINT,
    steps: emploiSteps(t, tense, moment),
  };
}

interface Story {
  readonly who: string;
  readonly intro: string;
  readonly habit: Task;
  readonly event: Task;
}

const STORIES: readonly Story[] = [
  {
    who: 'Clara',
    intro: 'Soy Clara. Te hablo de mi colegio.',
    habit: { subject: 'yo', verb: 'ir', person: 'yo', after: 'al colegio en bici' },
    event: { subject: 'yo', verb: 'ir', person: 'yo', after: 'al colegio en autobús' },
  },
  {
    who: 'Javier',
    intro: 'Soy Javier. Te hablo de mis comidas.',
    habit: { subject: 'yo', verb: 'comer', person: 'yo', after: 'en casa' },
    event: { subject: 'yo', verb: 'comer', person: 'yo', after: 'en el comedor' },
  },
  {
    who: 'Inés',
    intro: 'Soy Inés. Te hablo de mis tardes.',
    habit: { subject: 'yo', verb: 'estudiar', person: 'yo', after: 'en la biblioteca' },
    event: { subject: 'yo', verb: 'bailar', person: 'yo', after: 'en una fiesta' },
  },
  {
    who: 'Antonio',
    intro: 'Soy Antonio. Te hablo de mi música.',
    habit: { subject: 'yo', verb: 'escuchar', person: 'yo', after: 'la radio' },
    event: { subject: 'yo', verb: 'cantar', person: 'yo', after: 'en un concierto' },
  },
];

/** Niveau 5 : un récit à « yo » à raconter à la 3e personne, avec les deux temps. */
function emploiRecit(rng: Rng): QuestionDraft {
  const s = rng.pick(STORIES);
  const habit: Task = { ...s.habit, person: 'el' };
  const event: Task = { ...s.event, person: 'el' };
  const habitMoment = 'Antes, todos los días,';
  const eventMoment = rng.pick(['Pero ayer', 'Pero el lunes pasado']);
  const habitRight = formFor(habit, 'habitude');
  const eventRight = formFor(event, 'precis');
  return {
    prompt: `Lis le message, puis raconte-le en parlant ${de(s.who)}. Complète au passé simple ou à l’imparfait, accents compris.`,
    figure: {
      kind: 'document',
      title: `Le message ${de(s.who)}`,
      lines: [
        s.intro,
        `${habitMoment} yo … (${habit.verb}) ${habit.after}.`,
        `${eventMoment} yo … (${event.verb}) ${event.after}.`,
      ],
      credit: 'Texte écrit pour l’exercice.',
    },
    answer: {
      kind: 'cloze',
      parts: [`${habitMoment} ${s.who} `, ` ${habit.after}. ${eventMoment} `, ` ${event.after}.`],
      blanks: [
        { mode: 'text', accepted: [habitRight] },
        { mode: 'text', accepted: [eventRight] },
      ],
    },
    hint: 'Pour chaque trou, regarde les mots de temps, puis demande-toi de qui tu parles.',
    steps: [
      `Remplace « yo » par « él / ella », car tu parles ${de(s.who)}.`,
      `Regarde « todos los días » : c’est une habitude, mets « ${habit.verb} » à l’imparfait.`,
      `Regarde « ${eventMoment.replace('Pero ', '')} » : c’est un moment précis, mets « ${event.verb} » au passé simple.`,
      `Écris : **${habitRight} ; ${eventRight}**`,
    ],
  };
}

function emploi(rng: Rng, level: Level): QuestionDraft {
  if (level === 1) return emploiReconnaitre(rng);
  if (level === 2) return emploiDistinguer(rng);
  if (level === 3) return emploiChoisir(rng);
  if (level === 4) return emploiEcrire(rng);
  return emploiRecit(rng);
}

// ——— Notions ———

const psSource = (v: Verb) => `rae-dle-passe-simple-${v}`;

interface Spec {
  readonly id: string;
  readonly version: number;
  readonly title: string;
  readonly kind: 'reguliers' | 'irreguliers';
  readonly memo: readonly string[];
  readonly detail: string;
  readonly sens: Sens;
}

const conjugationSkill = ({ id, version, title, kind, memo, detail, sens }: Spec): Skill => ({
  id,
  title,
  levels: 5,
  version,
  lesson: {
    memo,
    source: `${PROGRAMME} — ${detail}`,
    sources: [
      'espagnol-college-2025',
      'lv-college-2025',
      'cervantes-pcic-indefinido',
      ...(kind === 'reguliers' ? REGULIERS : IRREGULIERS).map(psSource),
    ],
  },
  sens: [sens],
  generate: (rng, level) => conjugation(kind, rng, level),
});

const reguliersSkill = conjugationSkill({
  id: 'e4-preterito-indefinido',
  version: 2,
  title: 'Le passé simple des verbes réguliers',
  kind: 'reguliers',
  memo: [
    'Au **passé simple**, enlève la fin de l’**infinitif**, puis ajoute la **terminaison**.',
    'Verbes en -ar : -é, -aste, -ó, -amos, -asteis, -aron.',
    'Verbes en -er et -ir : -í, -iste, -ió, -imos, -isteis, -ieron (comer → comí).',
  ],
  detail: 'Le passé simple des verbes réguliers en -ar, -er et -ir.',
  sens: {
    type: 'savais-tu',
    text: '« J’ai chanté » peut se dire « canté » : un seul mot en espagnol, au passé simple.',
    source: psSource('cantar'),
    citation: 'yo | canté',
  },
});

const irreguliersSkill = conjugationSkill({
  id: 'e4-passe-simple-irreguliers',
  version: 1,
  title: 'Le passé simple de tener, estar, hacer, ir et ser',
  kind: 'irreguliers',
  memo: [
    'Trois **verbes irréguliers** changent de **radical** : tener (tuv-), estar (estuv-), hacer (hic-, hiz- devant « o »).',
    'Leurs terminaisons, sans accent : -e, -iste, -o, -imos, -isteis, -ieron.',
    'Ir et ser ont les mêmes formes : fui, fuiste, fue, fuimos, fuisteis, fueron.',
  ],
  detail: 'Le passé simple de verbes irréguliers courants : tener, ir, ser, estar, hacer.',
  sens: {
    type: 'savais-tu',
    text: '« J’ai eu » peut se dire « tuve » : au passé simple, « tener » change de radical.',
    source: psSource('tener'),
    citation: 'yo | tuve',
  },
});

const emploiSkill: Skill = {
  id: 'e4-passe-simple-emploi',
  title: 'Le passé simple : raconter un moment précis',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Le **passé simple** raconte une action passée, à un moment précis (« Ayer escribí una carta »).',
      'Pour une habitude ou une description, garde l’**imparfait** (« Antes, escribía cartas »).',
      'Repère les mots de temps : « ayer » n’annonce pas la même chose que « todos los días ».',
    ],
    source: `${PROGRAMME} — Le passé simple : emploi (moment précis), face à l’imparfait.`,
    sources: [
      'espagnol-college-2025',
      'lv-college-2025',
      'cervantes-pcic-indefinido',
      'cervantes-pcic-imperfecto',
      ...[...new Set([...TASKS, ...STORIES.map((s) => s.event)].map((t) => t.verb)), 'escribir' as const].flatMap(
        (v) => [psSource(v), `rae-dle-imparfait-${v}`],
      ),
    ],
  },
  sens: [
    {
      type: 'usage',
      text: 'Pour raconter « je suis allé chez lui », tu peux dire « fui a su casa ».',
      source: 'cervantes-pcic-indefinido',
      citation: 'Fui a su casa',
    },
  ],
  generate: (rng, level) => emploi(rng, level),
};

export const PASSE_SIMPLE_SKILLS: readonly Skill[] = [reguliersSkill, irreguliersSkill, emploiSkill];

export const PASSE_SIMPLE_CHAPTER: Chapter = {
  id: 'e4-passe',
  subject: 'espagnol',
  grade: '4e',
  domain: 'langue',
  title: 'Le passé simple',
  skills: PASSE_SIMPLE_SKILLS,
};
