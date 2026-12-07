import type { Chapter, Level, QuestionDraft, Sens, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { de } from './passe-simple.ts';
import { dotted, matching, options } from './present-reguliers.ts';

/**
 * Espagnol 3e — « Écouter et comprendre » (lot es-3e-05, docs/adr/0034). Programme : annexe 9 de l'arrêté du 5 mai
 * 2025, classe de 3e (documents sonores, opinion justifiée, repères culturels). Faits : comprendre-3e-faits.ts.
 * Aucune question n'est lue à voix haute (ADR 0061) : le document sonore est donné par sa transcription.
 */

const PROGRAMME = 'Programme d’espagnol du collège (arrêté du 5 mai 2025, annexe 9), classe de 3e';
type Wrong = readonly [string, string];
const unique = <T>(list: readonly T[]): T[] => [...new Set(list)];
const bare = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '');
const written = (...forms: readonly string[]) => dotted(...unique(forms.flatMap((f) => [f, bare(f)])));
const doc = (title: string, lines: readonly string[]) => ({
  kind: 'document' as const,
  title,
  lines: [...lines],
  credit: 'Texte écrit pour l’exercice.',
});
const others = <T>(rng: Rng, list: readonly T[], right: T, n: number): T[] =>
  rng.shuffle(list.filter((x) => x !== right)).slice(0, n);
const at = <T>(list: readonly T[], i: number): T => {
  const x = list[i];
  if (x === undefined) throw new Error(`indice ${i} hors liste`);
  return x;
};
const listBlank = (rng: Rng, right: string, wrong: readonly string[]) => {
  const opts = rng.shuffle([right, ...wrong]);
  return { mode: 'list' as const, options: opts, correct: opts.indexOf(right) };
};

// ——— 1. Document sonore ———

interface Word {
  readonly es: string;
  readonly fr: string;
}
const EVENTS: readonly (Word & { readonly theme: string })[] = [
  { es: 'un concierto', fr: 'un concert', theme: 'Un concert' },
  { es: 'una feria del libro', fr: 'un salon du livre', theme: 'Un salon du livre' },
  { es: 'una carrera solidaria', fr: 'une course solidaire', theme: 'Une course solidaire' },
  { es: 'una exposición de fotos', fr: 'une exposition de photos', theme: 'Une exposition de photos' },
  { es: 'un festival de cine', fr: 'un festival de cinéma', theme: 'Un festival de cinéma' },
  { es: 'un mercado de ropa usada', fr: 'un marché de vêtements d’occasion', theme: 'Un marché de vêtements' },
];
const DAYS: readonly Word[] = [
  { es: 'lunes', fr: 'lundi' },
  { es: 'miércoles', fr: 'mercredi' },
  { es: 'viernes', fr: 'vendredi' },
  { es: 'sábado', fr: 'samedi' },
  { es: 'domingo', fr: 'dimanche' },
];
const PLACES: readonly Word[] = [
  { es: 'en la plaza Mayor', fr: 'sur la grand-place' },
  { es: 'en el parque', fr: 'au parc' },
  { es: 'en la biblioteca', fr: 'à la bibliothèque' },
  { es: 'en el instituto', fr: 'au collège' },
  { es: 'en el puerto', fr: 'au port' },
  { es: 'en el museo', fr: 'au musée' },
];
interface Num {
  readonly es: string;
  readonly n: number;
}
const HOURS: readonly Num[] = [
  { es: 'tres', n: 3 },
  { es: 'cuatro', n: 4 },
  { es: 'cinco', n: 5 },
  { es: 'seis', n: 6 },
  { es: 'siete', n: 7 },
  { es: 'ocho', n: 8 },
];
const PRICES: readonly Num[] = [
  { es: 'dos', n: 2 },
  { es: 'tres', n: 3 },
  { es: 'cuatro', n: 4 },
  { es: 'cinco', n: 5 },
  { es: 'seis', n: 6 },
  { es: 'diez', n: 10 },
];
const RADIOS = ['Radio Joven', 'Radio Barrio', 'Radio Instituto', 'Radio Sol'] as const;

// Les chiffres d’abord : la première réponse acceptée décide du clavier (pavé numérique).
const hourAccepted = (h: Num) =>
  dotted(
    ...[h.n, h.n + 12].flatMap((n) => [`${n}`, `${n} h`, `${n}h`, `${n}:00`, `${n} h 00`, `${n}h00`, `${n} heures`]),
    h.es,
  );
const priceAccepted = (p: Num) =>
  dotted(`${p.n}`, `${p.n} euros`, `${p.n}euros`, `${p.n} €`, `${p.n}€`, p.es, `${p.es} euros`);

interface Announce {
  readonly radio: string;
  readonly event: (typeof EVENTS)[number];
  readonly day: Word;
  readonly place: Word;
  readonly hour: Num;
  readonly price: Num;
}
const announce = (rng: Rng): Announce => ({
  radio: rng.pick(RADIOS),
  event: rng.pick(EVENTS),
  day: rng.pick(DAYS),
  place: rng.pick(PLACES),
  hour: rng.pick(HOURS),
  price: rng.pick(PRICES),
});
const transcript = (a: Announce) => [
  `Buenas tardes, esto es ${a.radio}.`,
  `El ${a.day.es} hay ${a.event.es} ${a.place.es}.`,
  `Empieza a las ${a.hour.es} de la tarde.`,
  `La entrada cuesta ${a.price.es} euros.`,
];
const AUDIO_TITLE = 'Transcripción de un anuncio de radio';
const LISTEN = 'Lis la transcription de l’annonce.';

function documentAudio(rng: Rng, level: Level): QuestionDraft {
  const a = announce(rng);
  if (level === 1) {
    const { answer, traps } = options(
      rng,
      a.event.theme,
      others(rng, EVENTS, a.event, 2).map((e): Wrong => [
        e.theme,
        `L’annonce ne dit pas « ${e.es} » : cherche ce qui suit « hay ».`,
      ]),
    );
    return {
      prompt: `${LISTEN} Choisis son sujet principal.`,
      figure: doc(AUDIO_TITLE, transcript(a)),
      answer,
      traps,
      hint: 'Le sujet est annoncé juste après le mot « hay ».',
      steps: [
        'Regarde la ligne 2 : cherche le mot « hay ».',
        `Lis ce qui suit : « ${a.event.es} » veut dire « ${a.event.fr} ».`,
        `Retiens la réponse : **${a.event.theme}**`,
      ],
    };
  }
  if (level === 2) {
    const asked = rng.pick([
      {
        question: 'Choisis le lieu annoncé.',
        right: a.place,
        list: PLACES,
        clue: 'les mots après le nom de l’activité',
      },
      { question: 'Choisis le jour annoncé.', right: a.day, list: DAYS, clue: 'le mot après « El »' },
    ]);
    const { answer, traps } = options(
      rng,
      asked.right.fr,
      others(rng, asked.list, asked.right, 3).map((w): Wrong => [
        w.fr,
        `Cela se dirait « ${w.es} » : ces mots ne sont pas dans l’annonce.`,
      ]),
    );
    return {
      prompt: `${LISTEN} ${asked.question}`,
      figure: doc(AUDIO_TITLE, transcript(a)),
      answer,
      traps,
      hint: `Cherche à la ligne 2 ${asked.clue}.`,
      steps: [
        'Regarde la ligne 2 de l’annonce.',
        `Repère « ${asked.right.es} » : cela veut dire « ${asked.right.fr} ».`,
        `Retiens la réponse : **${asked.right.fr}**`,
      ],
    };
  }
  if (level === 3) {
    const isHour = rng.int(0, 1) === 0;
    const value = isHour ? a.hour : a.price;
    const other = isHour ? a.price : a.hour;
    return {
      prompt: `${LISTEN} Écris ${isHour ? 'l’heure du début' : 'le prix de l’entrée, en euros'}, en chiffres.`,
      figure: doc(AUDIO_TITLE, transcript(a)),
      answer: { kind: 'text', accepted: isHour ? hourAccepted(value) : priceAccepted(value) },
      traps:
        other.n === value.n
          ? []
          : [{ text: `${other.n}`, why: `${other.n} est ${isHour ? 'le prix' : 'l’heure'} : relis la question.` }],
      hint: isHour ? 'Cherche les mots « a las ».' : 'Cherche le mot « cuesta » (coûte).',
      steps: [
        `Regarde la ligne ${isHour ? 3 : 4} de l’annonce.`,
        `Traduis le nombre : « ${value.es} » vaut ${value.n}.`,
        `Écris : **${value.n}**`,
      ],
    };
  }
  const newHour = rng.pick(HOURS.filter((h) => h.n !== a.hour.n));
  const newPrice = rng.pick(PRICES.filter((p) => p.n !== a.price.n));
  const changes = [
    `Atención, hay un cambio: no empieza a las ${a.hour.es}, sino a las ${newHour.es}.`,
    `Y la entrada ya no cuesta ${a.price.es} euros: ahora cuesta ${newPrice.es}.`,
  ];
  const figure = doc(AUDIO_TITLE, [...transcript(a), ...changes]);
  if (level === 4) {
    const isHour = rng.int(0, 1) === 0;
    const value = isHour ? newHour : newPrice;
    const old = isHour ? a.hour : a.price;
    return {
      prompt: `${LISTEN} Écris ${isHour ? 'la bonne heure du début' : 'le bon prix, en euros'}, en chiffres.`,
      figure,
      answer: { kind: 'text', accepted: isHour ? hourAccepted(value) : priceAccepted(value) },
      traps: [{ text: `${old.n}`, why: 'C’est l’ancienne information : l’annonce la corrige à la fin.' }],
      hint: 'Lis jusqu’au bout : une information change.',
      steps: [
        'Lis les deux dernières lignes : elles annoncent un changement.',
        `Garde la nouvelle information : « ${value.es} » vaut ${value.n}.`,
        `Écris : **${value.n}**`,
      ],
    };
  }
  return {
    prompt: `${LISTEN} Complète ta prise de notes avec les bonnes informations (nombres en chiffres).`,
    figure,
    answer: {
      kind: 'cloze',
      parts: ['Jour : ', ' ; heure du début : ', ' ; prix en euros : ', '.'],
      blanks: [
        listBlank(
          rng,
          a.day.fr,
          others(rng, DAYS, a.day, 3).map((d) => d.fr),
        ),
        { mode: 'text', accepted: hourAccepted(newHour) },
        { mode: 'text', accepted: priceAccepted(newPrice) },
      ],
    },
    hint: 'Note chaque information, puis barre celles que la fin de l’annonce corrige.',
    steps: [
      'Cherche le jour à la ligne 2.',
      'Lis la fin : elle remplace l’heure et le prix.',
      'Écris les nouveaux nombres en chiffres.',
      `Retiens : **${a.day.fr} ; ${newHour.n} ; ${newPrice.n}**`,
    ],
  };
}

// ——— 2. Opinion ———

const SUBJECTS_OPINION = [
  { es: 'este libro', topic: 'la lectura' },
  { es: 'esta película', topic: 'el cine' },
  { es: 'este videojuego', topic: 'el videojuego' },
  { es: 'este programa', topic: 'la televisión' },
  { es: 'este deporte', topic: 'el deporte' },
  { es: 'esta canción', topic: 'la música' },
] as const;
const NAMES = ['Inés', 'Pablo', 'Lucía', 'Hugo', 'Clara', 'Javier', 'Sofía', 'Mateo'] as const;

type Stance = 'pour' | 'contre' | 'nuance' | 'doute';
const STANCE_LABEL: Readonly<Record<Stance, string>> = {
  pour: 'Un accord',
  contre: 'Un refus',
  nuance: 'Un accord avec une réserve',
  doute: 'Une supposition',
};
const LINES: Readonly<Record<Stance, readonly string[]>> = {
  pour: ['Estoy de acuerdo contigo.', 'Comparto tu opinión.', 'Sí, ¡estupendo!'],
  contre: ['No estoy de acuerdo contigo.', 'No comparto tu opinión.', 'No me gusta nada.'],
  nuance: [
    'De acuerdo, pero no completamente.',
    'Vale, pero no estoy completamente de acuerdo.',
    'Me gusta, pero no siempre.',
  ],
  doute: ['A lo mejor me va a gustar.', 'Quizás sea mejor esperar.', 'A lo mejor tienes razón.'],
};
const STANCE_WHY: Readonly<Record<Stance, string>> = {
  pour: 'La phrase dit « oui » sans réserve.',
  contre: 'La phrase commence par un « no » qui refuse l’avis ou la chose.',
  nuance: 'Le mot « pero » ajoute une limite à l’accord.',
  doute: '« A lo mejor » et « Quizás » veulent dire « peut-être ».',
};

interface Fill {
  readonly before: string;
  readonly after: string;
  readonly meaning: string;
  readonly accepted: readonly string[];
  readonly traps: readonly Wrong[];
}
const FILLS: readonly Fill[] = [
  {
    before: 'No estoy de acuerdo ',
    after: '.',
    meaning: 'Je ne suis pas d’accord avec toi.',
    accepted: ['contigo'],
    traps: [['con tú', 'En espagnol, « avec toi » s’écrit en un seul mot.']],
  },
  {
    before: 'Para ',
    after: ', el deporte es importante.',
    meaning: 'Pour moi, le sport est important.',
    accepted: ['mí'],
    traps: [
      ['yo', 'Après « para », on n’emploie pas « yo ».'],
      ['mi', '« mi » veut dire « mon » : ici, écris « mí » avec l’accent.'],
    ],
  },
  {
    before: 'No comparto tu ',
    after: '.',
    meaning: 'Je ne partage pas ton avis.',
    accepted: ['opinión', 'opinion', 'punto de vista', 'parecer'],
    traps: [['opinar', '« opinar » est un verbe : il faut ici un nom.']],
  },
  {
    before: 'Estoy de ',
    after: ' contigo.',
    meaning: 'Je suis d’accord avec toi.',
    accepted: ['acuerdo'],
    traps: [['acordar', '« acordar » est un verbe : l’expression utilise un nom.']],
  },
  {
    before: 'A lo ',
    after: ', tienes razón.',
    meaning: 'Peut-être que tu as raison.',
    accepted: ['mejor'],
    traps: [['bueno', 'L’expression figée emploie le comparatif de « bueno ».']],
  },
  {
    before: 'Prefiero leer ',
    after: ' es más tranquilo.',
    meaning: 'Je préfère lire parce que c’est plus calme.',
    accepted: ['porque', 'ya que', 'pues', 'puesto que'],
    traps: [['por qué', '« por qué » sert à poser une question.']],
  },
  {
    before: 'Me gusta, ',
    after: ' es caro.',
    meaning: 'Ça me plaît, mais c’est cher.',
    accepted: ['pero', 'mas', 'aunque', 'sin embargo'],
    traps: [['perro', '« perro » veut dire « chien » : un seul « r » ici.']],
  },
];

const CONNECTORS: readonly (readonly [string, string])[] = [
  ['además', 'ajouter une idée'],
  ['por ejemplo', 'donner un exemple'],
  ['pero', 'opposer une idée'],
  ['porque', 'donner la raison'],
  ['así', 'dire la conséquence'],
  ['para mí', 'annoncer son avis'],
  ['a lo mejor', 'faire une supposition'],
];

function opinion(rng: Rng, level: Level): QuestionDraft {
  if (level === 1 || level === 2) {
    const stances: readonly Stance[] =
      level === 1 ? ['pour', 'contre', 'doute'] : ['pour', 'contre', 'nuance', 'doute'];
    const stance = rng.pick(stances);
    const line = rng.pick(LINES[stance]);
    const who = rng.pick(NAMES);
    const topic = rng.pick(SUBJECTS_OPINION);
    const { answer, traps } = options(
      rng,
      STANCE_LABEL[stance],
      stances.filter((x) => x !== stance).map((x): Wrong => [STANCE_LABEL[x], STANCE_WHY[stance]]),
    );
    return {
      prompt: `On parle de « ${topic.topic} ». ${who} répond : « ${line} » Choisis ce qu’exprime sa réponse.`,
      answer,
      traps,
      hint: 'Cherche les petits mots : « no », « pero », « a lo mejor », « quizás ».',
      steps: [
        `Lis la réponse : « ${line} »`,
        `Cherche l’indice : ${STANCE_WHY[stance].toLowerCase()}`,
        `Choisis : **${STANCE_LABEL[stance]}**`,
      ],
    };
  }
  if (level === 3) {
    const f = rng.pick(FILLS);
    const who = rng.pick(NAMES);
    const right = at(f.accepted, 0);
    return {
      prompt: `Complète la phrase ${de(who)} qui veut dire : « ${f.meaning} » Écris les accents.`,
      answer: {
        kind: 'cloze',
        parts: [f.before, f.after],
        blanks: [{ mode: 'text', accepted: [...f.accepted] }],
      },
      traps: f.traps.map(([text, why]) => ({ text, why })),
      hint: 'Repense aux expressions toutes faites pour donner son avis.',
      steps: [
        `Lis le sens français : « ${f.meaning} »`,
        'Cherche le morceau qui manque dans l’expression espagnole.',
        `Écris : **${right}**`,
      ],
    };
  }
  if (level === 4) {
    const five = rng.shuffle(CONNECTORS).slice(0, 5);
    return {
      prompt: `Associe chaque expression à son rôle dans un avis : ${five.map(([es]) => es).join(' ; ')}.`,
      answer: matching(rng, five),
      hint: 'Commence par les expressions que tu connais, puis procède par élimination.',
      steps: [
        'Relie d’abord les expressions que tu connais bien.',
        'Place ensuite les autres : chaque rôle sert une seule fois.',
        `Vérifie : **${five.map(([es, fr]) => `${es} = ${fr}`).join(' ; ')}**`,
      ],
    };
  }
  const topic = rng.pick(SUBJECTS_OPINION);
  const names = rng.shuffle(NAMES).slice(0, 3);
  const REASONS = {
    pour: ['porque me lo paso muy bien', 'porque aprendo muchas cosas'],
    contre: ['porque me aburro mucho', 'porque pierdo el tiempo'],
    nuance: ['me interesa, pero a veces me cansa', 'tiene cosas buenas, pero cuesta mucho'],
  } as const;
  const order = rng.shuffle(['pour', 'contre', 'nuance'] as const);
  const OPENINGS = {
    pour: `Para mí, ${topic.es} vale la pena,`,
    contre: 'A mí no me gusta nada,',
    nuance: 'Depende:',
  };
  const lines = order.map((st, i) => `${at(names, i)} : ${OPENINGS[st]} ${rng.pick(REASONS[st])}.`);
  const LABELS = { pour: 'plutôt pour', contre: 'plutôt contre', nuance: 'avis partagé' } as const;
  return {
    prompt: `Lis le débat sur « ${topic.es} ». Choisis la position de chaque personne.`,
    figure: doc('Un debate en clase', [`Profesor : ¿Qué pensáis de ${topic.es}?`, ...lines]),
    answer: {
      kind: 'cloze',
      parts: [`${at(names, 0)} : `, ` ; ${at(names, 1)} : `, ` ; ${at(names, 2)} : `, '.'],
      blanks: order.map((st) => {
        const opts = Object.values(LABELS);
        return { mode: 'list' as const, options: [...opts], correct: opts.indexOf(LABELS[st]) };
      }),
    },
    hint: 'Lis chaque phrase jusqu’au bout : la raison confirme la position.',
    steps: [
      'Repère les « no » et les « pero » de chaque réplique.',
      'Lis la raison : est-elle positive, négative ou les deux ?',
      'Choisis une position pour chaque personne.',
      `Retiens : **${order.map((st, i) => `${at(names, i)} ${LABELS[st]}`).join(' ; ')}**`,
    ],
  };
}

// ——— 3. Repères culturels ———

type Theme = 'colomb' | 'engagement' | 'lettres' | 'avant';
const THEME_LABEL: Readonly<Record<Theme, string>> = {
  colomb: 'Le voyage de Christophe Colomb en 1492',
  engagement: 'Une forme d’engagement',
  lettres: 'Un prix Nobel de littérature',
  avant: 'L’Amérique avant l’arrivée de Colomb',
};
const THEMED: readonly (readonly [name: string, theme: Theme, why: string])[] = [
  ['la plage de Guanahani', 'colomb', 'Colomb y débarque le 12 octobre 1492.'],
  ['le port de Palos', 'colomb', 'Colomb part de ce port.'],
  ['Eufrosina Cruz', 'engagement', 'C’est une figure connue de l’engagement.'],
  ['las Cholitas escaladoras', 'engagement', 'Ce sont des figures connues de l’engagement.'],
  [
    'les Brigades internationales',
    'engagement',
    'Leurs volontaires ont soutenu les Républicains pendant la guerre civile.',
  ],
  ['Rigoberta Menchú', 'engagement', 'C’est une figure de l’engagement, prix Nobel de la paix.'],
  ['Pablo Neruda', 'lettres', 'Il a reçu le prix Nobel de littérature.'],
  ['Gabriela Mistral', 'lettres', 'Elle a reçu le prix Nobel de littérature.'],
  ['Gabriel García Márquez', 'lettres', 'Il a reçu le prix Nobel de littérature.'],
  ['Machu Picchu', 'avant', 'Ce site vient d’une culture d’avant l’arrivée des Espagnols.'],
  ['l’Empire maya', 'avant', 'Cet empire date d’avant l’arrivée de Colomb.'],
  ['l’Empire inca', 'avant', 'Cet empire date d’avant l’arrivée de Colomb.'],
];
/** Un écrivain peut aussi s'être engagé : ces deux thèmes ne sont jamais proposés ensemble. */
const rivals = (t: Theme): Theme[] =>
  (Object.keys(THEME_LABEL) as Theme[]).filter(
    (x) => x !== t && !(t === 'lettres' && x === 'engagement') && !(t === 'engagement' && x === 'lettres'),
  );

interface Clue {
  /** Question posée, et indice en espagnol pour le récit du niveau 5. */
  readonly question: string;
  readonly story: string;
  readonly right: string;
  readonly wrong: readonly string[];
  readonly accepted: readonly string[];
  /** Le fait à retenir, montré dans l'explication. */
  readonly why: string;
}
const clue = (
  question: string,
  [story, why]: readonly [string, string],
  right: string,
  wrong: readonly string[],
  ...more: string[]
): Clue => ({
  question,
  story,
  why,
  right,
  wrong,
  accepted: written(right, ...more),
});

export const CLUES: readonly Clue[] = [
  clue(
    'l’année du débarquement de Christophe Colomb à Guanahani',
    [
      '¿En qué año llegaron por primera vez a América los barcos que venían de España?',
      'Colomb débarque en Amérique le 12 octobre 1492.',
    ],
    '1492',
    ['1592', '1812', '1936'],
    'en 1492',
  ),
  clue(
    'le nom du port d’où Christophe Colomb est parti un 3 août',
    ['El gran viaje a América empezó un 3 de agosto. ¿En qué puerto?', 'Le 3 août, Colomb part du port de Palos.'],
    'Palos',
    ['Guanahani', 'Cádiz', 'Barcelona'],
    'Palos de la Frontera',
    'port de Palos',
    'le port de Palos',
  ),
  clue(
    'le nom de la plage où Christophe Colomb a débarqué le 12 octobre 1492',
    [
      'El 12 de octubre, los viajeros pisaron una playa. ¿Cómo se llama?',
      'Le 12 octobre 1492, Colomb débarque sur une plage de Guanahani.',
    ],
    'Guanahani',
    ['Palos', 'Machu Picchu', 'Valencia'],
    'Guanahaní',
  ),
  clue(
    'le nom du navigateur qui a débarqué à Guanahani en 1492',
    [
      '¿Qué navegante dirigió el primer viaje de España a América?',
      'Christophe Colomb s’appelle « Cristóbal Colón » en espagnol.',
    ],
    'Cristóbal Colón',
    ['Simón Bolívar', 'Pablo Neruda', 'Emiliano Zapata'],
    'Colón',
    'Christophe Colomb',
    'Colomb',
  ),
  clue(
    'le nom de la femme engagée qui a reçu le prix Nobel de la paix',
    [
      'Una mujer comprometida recibió el premio Nobel de la Paz. ¿Quién?',
      'Rigoberta Menchú, figure de l’engagement, a reçu ce prix.',
    ],
    'Rigoberta Menchú',
    ['Gabriela Mistral', 'Eufrosina Cruz', 'Frida Kahlo'],
    'Menchú',
    'Rigoberta Menchú Tum',
  ),
  clue(
    'le surnom donné au couple de souverains lié à la Reconquête',
    [
      'Dos soberanos son personajes de la Reconquista. ¿Quiénes?',
      'Les « Reyes Católicos » (Rois Catholiques) sont des personnages de la Reconquête.',
    ],
    'los Reyes Católicos',
    ['los Brigadistas', 'los aztecas', 'las Cholitas'],
    'Reyes Católicos',
    'les Rois Catholiques',
    'Rois Catholiques',
  ),
  clue(
    'le nom des brigades de volontaires venus soutenir les Républicains pendant la guerre civile espagnole',
    [
      'Voluntarios de varios países ayudaron a los republicanos. ¿Cómo se llaman sus Brigadas?',
      'Les Brigades internationales ont soutenu les Républicains.',
    ],
    'Brigadas Internacionales',
    ['Cholitas escaladoras', 'Reyes Católicos', 'rebeldes nacionalistas'],
    'las Brigadas Internacionales',
    'Internacionales',
    'Brigades internationales',
    'les Brigades internationales',
    'internationales',
  ),
];
const MATCHES: readonly (readonly [string, string])[] = [
  ['Palos', 'port de départ de Colomb'],
  ['Guanahani', 'plage du débarquement de Colomb'],
  ['Rigoberta Menchú', 'prix Nobel de la paix'],
  ['Pablo Neruda', 'prix Nobel de littérature'],
  ['Machu Picchu', 'culture préhispanique'],
  ['les Brigades internationales', 'volontaires de la guerre civile espagnole'],
  ['les Rois Catholiques', 'personnages de la Reconquête'],
];

function culture(rng: Rng, level: Level): QuestionDraft {
  if (level === 1) {
    const [name, theme, why] = rng.pick(THEMED);
    const { answer, traps } = options(
      rng,
      THEME_LABEL[theme],
      rng
        .shuffle(rivals(theme))
        .slice(0, 2)
        .map((t): Wrong => [
          THEME_LABEL[t],
          `Ce thème ne convient pas : ${name} se rattache à « ${THEME_LABEL[theme]} ».`,
        ]),
    );
    return {
      prompt: `Choisis le thème qui va avec ${name}.`,
      answer,
      traps,
      hint: 'Demande-toi : est-ce un lieu, un peuple, une personne qui écrit ou qui agit ?',
      steps: [`Repère le nom : ${name}.`, `Retiens ce fait. ${why}`, `Choisis : **${THEME_LABEL[theme]}**`],
    };
  }
  if (level === 2 || level === 3) {
    const c = rng.pick(CLUES);
    const steps = [
      'Repère les mots importants de la question : qui, quoi, quand.',
      `Retiens ce fait. ${c.why}`,
      `${level === 2 ? 'Choisis' : 'Écris'} : **${c.right}**`,
    ];
    if (level === 3) {
      return {
        prompt: `Écris ${c.question}.`,
        answer: { kind: 'text', accepted: [...c.accepted] },
        traps: c.wrong.map((w) => ({ text: w, why: `« ${w} » n’est pas la réponse : relis les mots de la question.` })),
        hint: 'Pense à ce que tu as vu sur 1492, la Reconquête et l’engagement.',
        steps,
      };
    }
    const { answer, traps } = options(
      rng,
      c.right,
      c.wrong.map((w): Wrong => [w, `« ${w} » n’est pas la réponse : relis les mots de la question.`]),
    );
    return {
      prompt: `Choisis ${c.question}.`,
      answer,
      traps,
      hint: 'Élimine d’abord les réponses d’une autre époque.',
      steps,
    };
  }
  if (level === 4) {
    const five = rng.shuffle(MATCHES).slice(0, 5);
    return {
      prompt: `Associe chaque repère à sa définition : ${five.map(([n]) => n).join(' ; ')}.`,
      answer: matching(rng, five),
      hint: 'Sépare d’abord les lieux, les personnes et les peuples.',
      steps: [
        'Trie les repères : lieux d’un côté, personnes ou groupes de l’autre.',
        'Relie ceux que tu connais, puis termine par élimination.',
        `Vérifie : **${five.map(([n, d]) => `${n} = ${d}`).join(' ; ')}**`,
      ],
    };
  }
  const three = rng.shuffle(CLUES).slice(0, 3);
  return {
    prompt: 'Lis les trois énigmes en espagnol. Écris la réponse à chacune.',
    figure: doc(
      'Tres enigmas',
      three.map((c) => c.story),
    ),
    answer: {
      kind: 'cloze',
      parts: ['Énigme 1 : ', ' ; énigme 2 : ', ' ; énigme 3 : ', '.'],
      blanks: three.map((c) => ({ mode: 'text' as const, accepted: [...c.accepted] })),
    },
    hint: 'Repère dans chaque ligne les dates, les lieux et les actions.',
    steps: [
      'Traduis chaque énigme : cherche « puerto », « playa », « premio » ou « año ».',
      'Relie chaque indice à un repère que tu connais.',
      'Écris une réponse par énigme, dans l’ordre.',
      `Retiens : **${three.map((c) => c.right).join(' ; ')}**`,
    ],
  };
}

// ——— Notions ———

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
  lesson: { memo, source: `${PROGRAMME} — ${detail}`, sources: ['espagnol-college-2025', ...sources] },
  sens,
  generate,
});

export const COMPRENDRE_3E_SKILLS: readonly Skill[] = [
  skill({
    id: 'e3-document-audio',
    title: 'Comprendre un document sonore',
    memo: [
      'Repère d’abord le sujet, puis le jour, le lieu, l’heure et le prix.',
      'Ici, tu lis la **transcription** : le texte écrit de ce qui est dit à la radio.',
      'Lis jusqu’au bout : « no a las tres, sino a las cinco » corrige une heure.',
    ],
    detail: 'Compréhension de l’oral : points principaux d’une annonce radiophonique, prise de notes.',
    sources: [],
    sens: [
      {
        type: 'usage',
        text: 'Ça sert à saisir l’essentiel d’un bulletin d’information à la radio, si le débit est assez lent.',
        source: 'espagnol-college-2025',
        citation:
          'Il peut comprendre les points principaux de bulletins d’information radiophoniques ou de programmes télévisés sur des sujets familiers si le débit est assez lent',
      },
    ],
    generate: documentAudio,
  }),
  skill({
    id: 'e3-opinion',
    title: 'Comprendre et exprimer une opinion',
    memo: [
      'Annonce ton avis avec « Para mí », puis justifie avec « porque ».',
      'Dis ton accord avec « Estoy de acuerdo contigo », ton désaccord avec « No comparto tu opinión ».',
      'Pour nuancer, ajoute « pero » ; pour supposer, dis « A lo mejor ».',
    ],
    detail: 'Exprimer et justifier une opinion, accord ou désaccord avec nuance.',
    sources: [],
    sens: [
      {
        type: 'usage',
        text: 'Donner ses raisons sert à écrire une critique simple d’un film ou d’un livre.',
        source: 'espagnol-college-2025',
        citation:
          'Il peut donner des raisons simples pour justifier un point de vue, par exemple pour rédiger une critique simple sur un film, un livre ou un programme télévisé',
      },
    ],
    generate: opinion,
  }),
  skill({
    id: 'e3-reperes-culturels',
    title: 'Repères culturels : 1492 et l’engagement',
    memo: [
      'En 1492, Christophe Colomb part de Palos et débarque à Guanahani, en Amérique.',
      'Parmi les figures de l’engagement : Rigoberta Menchú, prix Nobel de la paix, et Eufrosina Cruz.',
      'Un repère **préhispanique**, comme Machu Picchu, date d’avant l’arrivée des Espagnols.',
    ],
    detail: 'Repères culturels de 3e : axe 5 (formes de l’engagement) et axe 6 (1492).',
    sources: ['cervantes-pcic-referentes-culturales'],
    sens: [
      {
        type: 'histoire',
        text: 'Le 12 octobre 1492, le débarquement de Colomb a profondément marqué l’histoire du monde.',
        source: 'espagnol-college-2025',
        citation: 'Le 12 octobre 1492 a profondément marqué l’histoire universelle.',
      },
    ],
    generate: culture,
  }),
];

export const COMPRENDRE_3E_CHAPTER: Chapter = {
  id: 'e3-ecouter-comprendre',
  subject: 'espagnol',
  grade: '3e',
  domain: 'langue',
  title: 'Écouter et comprendre',
  skills: COMPRENDRE_3E_SKILLS,
};
