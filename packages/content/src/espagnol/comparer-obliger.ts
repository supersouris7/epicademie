import type { Chapter, Level, QuestionDraft, Rich, Sens, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { CONJUGAISONS } from './conjugaisons.generated.ts';
import { PERSONS, PRONOUN, type Person } from './present-reguliers-faits.ts';
import { dotted, options } from './present-reguliers.ts';

/**
 * Espagnol 4e — « Comparer et obliger » (lot es-4e-05, docs/adr/0034). Programme : annexe 9 de l'arrêté du 5 mai 2025,
 * classe de 4e (comparatifs et irréguliers mayor / menor ; hay que ; tener que ; vouvoiement ; apocope des adjectifs).
 * Chaque règle et sa citation : comparer-obliger-faits.ts. Formes verbales : conjugaisons.generated.ts (RAE).
 */

const PROGRAMME = 'Programme d’espagnol du collège (arrêté du 5 mai 2025, annexe 9), classe de 4e';

type Wrong = readonly [text: string, why: string];
type Verb = keyof typeof CONJUGAISONS;

const form = (v: Verb, p: Person): string => CONJUGAISONS[v].present[p];
const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const TEXTE = 'Texte écrit pour l’exercice.';

const qcm = (
  rng: Rng,
  prompt: string,
  [right, wrong]: readonly [string, readonly Wrong[]],
  hint: string,
  steps: Rich[],
) => {
  const { answer, traps } = options(rng, right, wrong);
  return { prompt, answer, traps, hint, steps } satisfies QuestionDraft;
};

const written = (
  prompt: string,
  accepted: readonly string[],
  wrong: readonly Wrong[],
  hint: string,
  steps: Rich[],
): QuestionDraft => {
  const ok = dotted(...accepted);
  const seen = new Set(ok.map((a) => a.toLowerCase()));
  const traps = wrong.flatMap(([text, why]) => {
    if (seen.has(text.toLowerCase())) return [];
    seen.add(text.toLowerCase());
    return [{ text, why }];
  });
  return { prompt, answer: { kind: 'text', accepted: ok }, traps, hint, steps };
};

const cloze = (
  prompt: string,
  parts: readonly string[],
  blanks: readonly (readonly string[])[],
  hint: string,
  steps: Rich[],
): QuestionDraft => ({
  prompt,
  answer: { kind: 'cloze', parts: [...parts], blanks: blanks.map((accepted) => ({ mode: 'text', accepted })) },
  hint,
  steps,
});

// ——— 1. Comparatifs : más … que, menos … que ———

interface Thing {
  readonly es: string;
  readonly f: boolean;
  readonly v: number;
}

interface Scale {
  readonly verb: 'mide' | 'cuesta' | 'pesa';
  readonly unit: string;
  /** Adjectif de la grande valeur, puis de la petite (masculins en -o). */
  readonly up: string;
  readonly down: string;
  readonly pairs: readonly (readonly [Thing, Thing])[];
}

const thing = (es: string, v: number, f = false): Thing => ({ es, f, v });

const SCALES: readonly Scale[] = [
  {
    verb: 'mide',
    unit: 'centímetros',
    up: 'alto',
    down: 'bajo',
    pairs: [
      [thing('Pablo', 172), thing('Lucía', 160, true)],
      [thing('Inés', 168, true), thing('Javier', 155)],
      [thing('Antonio', 175), thing('Gonzalo', 163)],
      [thing('Clara', 158, true), thing('Elena', 149, true)],
    ],
  },
  {
    verb: 'cuesta',
    unit: 'euros',
    up: 'caro',
    down: 'barato',
    pairs: [
      [thing('la mochila', 30, true), thing('el estuche', 8)],
      [thing('el libro', 15), thing('la revista', 4, true)],
      [thing('la bici', 120, true), thing('el monopatín', 45)],
      [thing('el abrigo', 60), thing('la gorra', 9, true)],
    ],
  },
  {
    verb: 'pesa',
    unit: 'kilos',
    up: 'pesado',
    down: 'ligero',
    pairs: [
      [thing('el perro', 20), thing('la gata', 4, true)],
      [thing('la maleta', 18, true), thing('el bolso', 2)],
      [thing('el baúl', 25), thing('la caja', 6, true)],
    ],
  },
];

const agreed = (adj: string, f: boolean): string => (f ? `${adj.slice(0, -1)}a` : adj);
const ADJ_FR: Readonly<Record<string, string>> = {
  alto: 'grand',
  bajo: 'petit',
  caro: 'cher',
  barato: 'bon marché',
  pesado: 'lourd',
  ligero: 'léger',
};

interface Comparison {
  readonly data: string;
  readonly subject: Thing;
  readonly other: Thing;
  readonly adj: string;
  readonly more: boolean;
  readonly word: 'más' | 'menos';
}

function comparison(rng: Rng, opposite: boolean): Comparison {
  const scale = rng.pick(SCALES);
  const pair = rng.pick(scale.pairs);
  const [subject, other] = rng.int(0, 1) === 0 ? pair : ([pair[1], pair[0]] as const);
  const useDown = opposite && rng.int(0, 1) === 0;
  const adj = useDown ? scale.down : scale.up;
  const more = subject.v > other.v !== useDown;
  const line = (t: Thing) => `${cap(t.es)} ${scale.verb} ${t.v} ${scale.unit}.`;
  return {
    data: `${line(pair[0])} ${line(pair[1])}`,
    subject,
    other,
    adj,
    more,
    word: more ? 'más' : 'menos',
  };
}

const compareSteps = (c: Comparison, result: string): Rich[] => [
  `Compare les nombres de « ${c.subject.es} » (${c.subject.v}) et de « ${c.other.es} » (${c.other.v}).`,
  `Cherche le sens de « ${c.adj} » : ${ADJ_FR[c.adj]}. Dis si « ${c.subject.es} » l’est plus ou moins.`,
  `Place « ${c.word} » devant l’adjectif, puis « que » devant le second.`,
  `Écris : **${result}**`,
];

const wrongDirection = (c: Comparison): string =>
  `Relis les nombres : « ${c.subject.es} » est ${c.more ? 'plus' : 'moins'} ${ADJ_FR[c.adj]} que « ${c.other.es} ».`;
const NEEDS_QUE = 'Après « más » ou « menos », le second élément comparé est introduit par « que ».';

/** Messages du niveau 5 : la narratrice compare des proches à elle-même. */
const FAMILIES: readonly {
  readonly name: string;
  readonly height: number;
  readonly others: readonly Thing[];
  readonly intro: readonly string[];
}[] = [
  {
    name: 'Clara',
    height: 160,
    others: [
      thing('Mi hermano Javier', 175),
      thing('Mi hermana Inés', 150, true),
      thing('Mi primo Gonzalo', 168),
      thing('Mi prima Elena', 154, true),
    ],
    intro: ['¡Hola! Soy Clara y mido 160 centímetros.'],
  },
  {
    name: 'Lucía',
    height: 165,
    others: [
      thing('Mi padre', 180),
      thing('Mi madre', 170, true),
      thing('Mi hermano Pablo', 140),
      thing('Mi hermana Clara', 132, true),
    ],
    intro: ['¡Buenos días! Me llamo Lucía y mido 165 centímetros.'],
  },
];

function comparatifs(rng: Rng, level: Level): QuestionDraft {
  if (level <= 2) {
    const c = comparison(rng, level === 2);
    const other = c.more ? 'menos' : 'más';
    const wrong: Wrong[] = [
      [`${other} … que`, wrongDirection(c)],
      [`${c.word} … de`, `Ici on compare deux éléments : on n’emploie pas « de ». ${NEEDS_QUE}`],
    ];
    if (level === 2) wrong.push([`${c.word} … como`, `« como » ne suit pas « más » ni « menos ». ${NEEDS_QUE}`]);
    return qcm(
      rng,
      `Lis : « ${c.data} » Choisis les mots qui complètent : « ${cap(c.subject.es)} es … ${agreed(c.adj, c.subject.f)} … ${c.other.es}. »`,
      [`${c.word} … que`, wrong],
      'Compare d’abord les deux nombres, puis regarde le sens de l’adjectif.',
      compareSteps(c, `${c.word} … que`),
    );
  }
  if (level === 3) {
    const c = comparison(rng, true);
    return cloze(
      `Lis : « ${c.data} » Écris les deux mots qui manquent : « ${cap(c.subject.es)} es … ${agreed(c.adj, c.subject.f)} … ${c.other.es}. »`,
      [`${cap(c.subject.es)} es `, ` ${agreed(c.adj, c.subject.f)} `, ` ${c.other.es}.`],
      [[c.word], ['que']],
      'Un mot dit « plus » ou « moins ». L’autre introduit le second élément.',
      compareSteps(c, `${c.word} … que`),
    );
  }
  if (level === 4) {
    const c = comparison(rng, true);
    const adj = agreed(c.adj, c.subject.f);
    const start = `${cap(c.subject.es)} es`;
    const right = `${start} ${c.word} ${adj} que ${c.other.es}`;
    const wrongAgreement = agreed(c.adj, !c.subject.f);
    return written(
      `Lis : « ${c.data} » Écris une phrase qui compare « ${c.subject.es} » à « ${c.other.es} » avec « es », « más » ou « menos », et « ${c.adj} ».`,
      [right],
      [
        [
          `${start} ${c.word} ${wrongAgreement} que ${c.other.es}`,
          `L’adjectif s’accorde avec « ${c.subject.es} » : « ${adj} ».`,
        ],
        [`${start} ${c.more ? 'menos' : 'más'} ${adj} que ${c.other.es}`, wrongDirection(c)],
        [`${start} ${c.word} ${adj} de ${c.other.es}`, NEEDS_QUE],
      ],
      'Commence par le premier élément cité, et accorde l’adjectif avec lui.',
      [
        `Compare les nombres : « ${c.subject.es} » (${c.subject.v}) et « ${c.other.es} » (${c.other.v}).`,
        `Choisis « ${c.word} » devant l’adjectif.`,
        `Accorde « ${c.adj} » avec « ${c.subject.es} » : « ${adj} ».`,
        `Écris : **${right}.**`,
      ],
    );
  }
  const family = rng.pick(FAMILIES);
  const [a, b] = rng.shuffle(family.others) as [Thing, Thing];
  const make = (t: Thing) => {
    const down = rng.int(0, 1) === 0;
    const adj = down ? 'bajo' : 'alto';
    return { t, adj: agreed(adj, t.f), word: t.v > family.height !== down ? 'más' : 'menos' };
  };
  const [x, y] = [make(a), make(b)];
  return {
    ...cloze(
      `Lis le message. Tu es ${family.name} : compare avec toi. Complète « ${x.t.es} es … ${x.adj} que … » et « ${y.t.es} es … ${y.adj} que … ».`,
      [`${x.t.es} es `, ` ${x.adj} que `, `. ${y.t.es} es `, ` ${y.adj} que `, '.'],
      [[x.word], ['yo'], [y.word], ['yo']],
      'Compare chaque taille avec la tienne. Après « que », cherche le pronom qui veut dire « moi ».',
      [
        `Repère ta taille (${family.height}), puis celles de « ${x.t.es} » (${x.t.v}) et « ${y.t.es} » (${y.t.v}).`,
        'Choisis « más » ou « menos » selon l’adjectif de chaque phrase.',
        'Après « que », écris le pronom sujet « yo », et non « mí ».',
        `Écris : **${x.word}, yo ; ${y.word}, yo**`,
      ],
    ),
    figure: {
      kind: 'document',
      title: `Le message de ${family.name}`,
      lines: [...family.intro, ...family.others.map((o) => `${o.es} mide ${o.v} centímetros.`)],
      credit: TEXTE,
    },
  };
}

// ——— 2. mayor / menor ———

interface Child {
  readonly name: string;
  readonly age: number;
}

const FIRST_NAMES = ['Ana', 'Luis', 'Marta', 'Diego', 'Sofía', 'Hugo', 'Elena', 'Pablo'] as const;

function twoChildren(rng: Rng): readonly [Child, Child] {
  const [a, b] = rng.shuffle(FIRST_NAMES) as unknown as [string, string];
  const young = rng.int(6, 12);
  const old = young + rng.int(2, 6);
  const swap = rng.int(0, 1) === 0;
  return [
    { name: a, age: swap ? young : old },
    { name: b, age: swap ? old : young },
  ];
}

const ageWord = (a: number, b: number): 'mayor' | 'menor' => (a > b ? 'mayor' : 'menor');
const opposite = (w: 'mayor' | 'menor'): 'mayor' | 'menor' => (w === 'mayor' ? 'menor' : 'mayor');
const MEANING = { mayor: 'plus âgé', menor: 'plus jeune' } as const;
const NO_MAS = (w: string) => `« ${w} » compare déjà à lui seul : devant « que », on n’ajoute pas « más ».`;

/** Familles du niveau 5 : enfants du plus âgé au plus jeune. */
const SIBLINGS: readonly (readonly [string, string, string, string])[] = [
  ['Ana', 'Luis', 'Marta', 'Diego'],
  ['Sofía', 'Hugo', 'Elena', 'Pablo'],
  ['Inés', 'Javier', 'Clara', 'Antonio'],
];

function mayorMenor(rng: Rng, level: Level): QuestionDraft {
  if (level <= 3) {
    const [a, b] = twoChildren(rng);
    const w = ageWord(a.age, b.age);
    const data = `${a.name} tiene ${a.age} años. ${b.name} tiene ${b.age} años.`;
    const steps = (result: string): Rich[] => [
      `Compare les âges : ${a.name} a ${a.age} ans, ${b.name} a ${b.age} ans.`,
      `Dis si ${a.name} a plus ou moins d’années que ${b.name}.`,
      `Choisis le mot qui veut dire « ${MEANING[w]} ».`,
      `Écris : **${result}**`,
    ];
    const hint = 'Compare les deux âges, puis pense aux deux comparatifs qui ne prennent ni « más » ni « menos ».';
    if (level === 3)
      return cloze(
        `Lis : « ${data} » Écris le comparatif irrégulier, en un seul mot.`,
        [`${a.name} es `, ` que ${b.name}.`],
        [[w]],
        hint,
        steps(w),
      );
    const que = level === 2 ? ' que' : '';
    const wrong: Wrong[] = [
      [`${opposite(w)}${que}`, `« ${opposite(w)} » veut dire « ${MEANING[opposite(w)]} » : relis les âges.`],
      [`más ${w}${que}`, NO_MAS(w)],
    ];
    if (level === 2) wrong.push([`${w} de`, `Le second élément comparé est introduit par « que », pas par « de ».`]);
    return qcm(
      rng,
      `Lis : « ${data} » Choisis ce qui complète : « ${a.name} es …${level === 2 ? '' : ' que'} ${b.name}. »`,
      [`${w}${que}`, wrong],
      hint,
      steps(`${w}${que}`),
    );
  }
  if (level === 4) {
    const group = rng.pick([
      { es: 'Mis primos', fr: 'mes cousins' },
      { es: 'Mis hermanas', fr: 'mes sœurs' },
      { es: 'Mis amigos', fr: 'mes amis' },
      { es: 'Mis vecinas', fr: 'mes voisines' },
    ]);
    const mine = rng.int(11, 14);
    const older = rng.int(0, 1) === 0;
    const theirs = older ? mine + rng.int(2, 5) : mine - rng.int(2, 5);
    const w = older ? 'mayor' : 'menor';
    const right = `${w}es`;
    return written(
      `Lis : « Yo tengo ${mine} años. ${group.es} tienen ${theirs} años. » Écris le comparatif irrégulier, accordé : « ${group.es} son … que yo. »`,
      [right],
      [
        [w, `« ${group.es} » est au pluriel : le comparatif prend « -es ».`],
        [`más ${right}`, NO_MAS(right)],
        [`${opposite(w)}es`, `« ${opposite(w)}es » veut dire « ${MEANING[opposite(w)]}s » : relis les âges.`],
      ],
      'Compare les âges, puis regarde si le sujet désigne une ou plusieurs personnes.',
      [
        `Compare les âges : ${group.fr} ont ${theirs} ans, toi ${mine} ans.`,
        `Choisis le comparatif qui veut dire « ${MEANING[w]} ».`,
        'Mets-le au pluriel, car le sujet désigne plusieurs personnes.',
        `Écris : **${right}**`,
      ],
    );
  }
  const names = rng.pick(SIBLINGS);
  const base = rng.int(5, 7);
  const ages = [base + 9, base + 6, base + 3, base];
  const youngest = rng.int(0, 1) === 0;
  const target = youngest ? 3 : 0;
  const rank = youngest ? 'menor' : 'mayor';
  const pairAbove = rng.int(0, 1) === 0;
  const group = pairAbove ? [0, 1] : [2, 3];
  const compared = pairAbove ? rng.pick([2, 3]) : rng.pick([0, 1]);
  const w = pairAbove ? 'mayores' : 'menores';
  const lines = rng.shuffle(names.map((n, i) => `${n} tiene ${ages[i]} años.`));
  return {
    ...cloze(
      `Lis les âges. Complète avec « mayor » ou « menor » : parle de ${names[target]}, puis compare « ${names[group[0] ?? 0]} y ${names[group[1] ?? 1]} » à ${names[compared]}.`,
      [
        `${names[target]} es ${youngest ? 'el hijo' : 'la hija'} `,
        ` de la familia. ${names[group[0] ?? 0]} y ${names[group[1] ?? 1]} son `,
        ` que ${names[compared]}.`,
      ],
      [[rank], [w]],
      'Classe d’abord les âges. La seconde phrase parle de deux personnes.',
      [
        'Range les quatre enfants du plus âgé au plus jeune.',
        `Cherche ${names[target]} : « mayor » pour l’aîné (le plus âgé), « menor » pour le plus jeune.`,
        `Compare ensuite les deux enfants cités à ${names[compared]}, puis mets le comparatif au pluriel.`,
        `Écris : **${rank} ; ${w}**`,
      ],
    ),
    figure: { kind: 'document', title: 'Los hijos de la familia', lines, credit: TEXTE },
  };
}

// ——— 3. hay que + infinitif ———

interface Duty {
  readonly inf: Verb;
  readonly rest: string;
  readonly fr: string;
  /** Pronom complément qui remplace `rest` au niveau 5 (compléments directs seulement). */
  readonly pronoun?: 'lo' | 'la' | 'los' | 'las';
  readonly object?: string;
}

const DUTIES: readonly Duty[] = [
  { inf: 'estudiar', rest: 'para el examen', fr: 'étudier pour l’examen' },
  { inf: 'beber', rest: 'agua', fr: 'boire de l’eau' },
  { inf: 'escuchar', rest: 'al profesor', fr: 'écouter le professeur' },
  { inf: 'hablar', rest: 'bajo en la biblioteca', fr: 'parler bas à la bibliothèque' },
  { inf: 'comer', rest: 'fruta', fr: 'manger des fruits' },
  { inf: 'leer', rest: 'el texto', fr: 'lire le texte', pronoun: 'lo', object: 'El texto es importante.' },
  { inf: 'escribir', rest: 'la fecha', fr: 'écrire la date', pronoun: 'la', object: 'La fecha no está.' },
  {
    inf: 'abrir',
    rest: 'las ventanas',
    fr: 'ouvrir les fenêtres',
    pronoun: 'las',
    object: 'Las ventanas están cerradas.',
  },
  {
    inf: 'aprender',
    rest: 'los verbos',
    fr: 'apprendre les verbes',
    pronoun: 'los',
    object: 'Los verbos son difíciles.',
  },
  { inf: 'trabajar', rest: 'en equipo', fr: 'travailler en équipe' },
];

const third = (v: Verb): string => form(v, 'el');
const hayWrong = (d: Duty): Wrong => [
  `Hay que ${third(d.inf)} ${d.rest}`,
  `Après « hay que », le verbe reste à l’infinitif : « ${d.inf} ».`,
];

function hayQue(rng: Rng, level: Level): QuestionDraft {
  const d = rng.pick(DUTIES);
  const sentence = `Hay que ${d.inf} ${d.rest}`;
  const steps = (result: string): Rich[] => [
    'Repère que l’obligation ne vise personne en particulier.',
    'Écris d’abord « hay », puis le petit mot « que ».',
    `Garde le verbe à l’infinitif : « ${d.inf} ».`,
    `Écris : **${result}**`,
  ];
  const hint = 'L’expression utilise le verbe « haber » et reste la même, quelle que soit la personne.';
  if (level === 1)
    return qcm(
      rng,
      `Choisis la phrase qui veut dire « Il faut ${d.fr} ».`,
      [
        `${sentence}.`,
        [
          [`Hay ${d.inf} ${d.rest}.`, 'Il manque « que » entre « hay » et le verbe.'],
          [`${hayWrong(d)[0]}.`, hayWrong(d)[1]],
        ],
      ],
      hint,
      steps(sentence),
    );
  if (level === 2)
    return qcm(
      rng,
      `Choisis ce qui complète pour dire « il faut ${d.fr} » : « … ${d.inf} ${d.rest}. »`,
      [
        'Hay que',
        [
          ['Hay', '« hay » seul veut dire « il y a » : pour l’obligation, ajoute « que ».'],
          ['Hay de', 'L’obligation impersonnelle se construit avec « que », pas avec « de ».'],
          ['Han que', 'Dans cette expression, « haber » reste à la forme impersonnelle : il ne se met pas au pluriel.'],
        ],
      ],
      hint,
      steps('Hay que'),
    );
  if (level === 3)
    return cloze(
      `Écris les deux mots, avec « haber », qui veulent dire « il faut » : « … ${d.inf} ${d.rest}. »`,
      ['', ` ${d.inf} ${d.rest}.`],
      [['Hay que']],
      'Pense à la forme impersonnelle de « haber », suivie d’un petit mot.',
      steps('Hay que'),
    );
  if (level === 4) {
    const p = rng.pick(['tu', 'el', 'nosotros', 'ellos'] as const);
    const personal = `${cap(form('tener', p))} que ${d.inf} ${d.rest}`;
    return written(
      `Réécris la phrase avec « haber », pour que l’obligation ne vise personne : « ${personal}. »`,
      [sentence],
      [
        [`Hay ${d.inf} ${d.rest}`, 'Il manque « que » entre « hay » et le verbe.'],
        hayWrong(d),
        [personal, 'Cette phrase vise encore une personne : emploie « haber ».'],
      ],
      'Remplace le début de la phrase, mais garde l’infinitif et la suite.',
      [
        `Repère le début qui désigne une personne : « ${cap(form('tener', p))} que ».`,
        'Remplace-le par la forme impersonnelle de « haber », suivie de « que ».',
        `Recopie la suite sans la changer : « ${d.inf} ${d.rest} ».`,
        `Écris : **${sentence}.**`,
      ],
    );
  }
  const withPronoun = DUTIES.filter((x) => x.pronoun);
  const [a, b] = rng.shuffle(withPronoun) as [Duty, Duty];
  const answer = (x: Duty) => `hay que ${x.inf}${x.pronoun}`;
  return {
    ...cloze(
      `Lis la note. Complète avec « hay que » et un pronom à la place du nom : « ${a.inf} » puis « ${b.inf} ».`,
      [`${a.object} Entonces, `, `. ${b.object} Entonces, `, '.'],
      [[answer(a)], [answer(b)]],
      'Regarde le genre et le nombre du nom. Le pronom ne va pas devant l’expression.',
      [
        'Écris « hay que » : l’obligation ne vise personne.',
        `Choisis le pronom (lo, la, los, las) selon le nom : « ${a.pronoun} », puis « ${b.pronoun} ».`,
        `Colle le pronom à l’infinitif : « ${a.inf}${a.pronoun} », « ${b.inf}${b.pronoun} ».`,
        `Écris : **${answer(a)} ; ${answer(b)}**`,
      ],
    ),
    figure: { kind: 'document', title: 'Nota para la clase', lines: [a.object ?? '', b.object ?? ''], credit: TEXTE },
  };
}

// ——— 4. tener que + infinitif ———

/** Sujets du niveau 4 : groupes à remplacer par un pronom. */
const SUBJECTS: readonly {
  readonly text: string;
  readonly person: Person;
  readonly why: string;
  /** Pronom à afficher quand « él » ou « ellos » ne convient pas. */
  readonly who?: string;
}[] = [
  { text: 'Clara y yo', person: 'nosotros', why: '« Clara y yo » = nous.' },
  { text: 'Mi hermano y yo', person: 'nosotros', why: '« Mi hermano y yo » = nous.' },
  { text: 'Tú y Gonzalo', person: 'vosotros', why: '« Tú y Gonzalo » = vous (tutoiement, en Espagne).' },
  { text: 'Inés y Javier', person: 'ellos', why: '« Inés y Javier » = ils.' },
  { text: 'Mis padres', person: 'ellos', why: '« Mis padres » = ils.' },
  { text: 'Mi abuela', person: 'el', why: '« Mi abuela » = elle.', who: 'ella' },
  { text: 'Usted', person: 'el', why: '« Usted » se conjugue à la 3e personne du singulier.', who: 'usted' },
  { text: 'Ustedes', person: 'ellos', why: '« Ustedes » se conjugue à la 3e personne du pluriel.', who: 'ustedes' },
];

const AGENDAS: readonly { readonly name: string; readonly items: readonly Duty[] }[] = [
  { name: 'Clara', items: DUTIES.slice(0, 4) },
  { name: 'Javier', items: DUTIES.slice(4, 8) },
  { name: 'Inés', items: [DUTIES[8], DUTIES[9], DUTIES[0], DUTIES[5]] as Duty[] },
];

/** Complément à la première personne, sans pronom ni possessif à changer à la troisième. */
const YO_PHRASE = (d: Duty): string => `Tengo que ${d.inf} ${d.rest}.`;

const DUTY_FR: Readonly<Record<Person, string>> = {
  yo: 'je dois',
  tu: 'tu dois',
  el: 'il doit',
  nosotros: 'nous devons',
  vosotros: 'vous devez',
  ellos: 'ils doivent',
};

const tenerQue = (p: Person) => `${form('tener', p)} que`;
const tenerWrongs = (rng: Rng, p: Person, who: string = PRONOUN[p]): Wrong[] => {
  const q = rng.pick(PERSONS.filter((x) => x !== p));
  return [
    [tenerQue(q), `« ${form('tener', q)} » va avec « ${PRONOUN[q]} », pas avec « ${who} ».`],
    [form('tener', p), `Il manque « que » : sans lui, « tener » veut dire « avoir ».`],
    ['hay que', `« hay que » ne vise personne : ici, c’est « ${who} » qui doit agir.`],
  ];
};

function tener(rng: Rng, level: Level): QuestionDraft {
  const d = rng.pick(DUTIES);
  const steps = (
    p: Person,
    result: string,
    first = `Repère qui doit agir : « ${PRONOUN[p]} ».`,
    who: string = PRONOUN[p],
  ): Rich[] => [
    first,
    `Conjugue « tener » au présent avec « ${who} » : « ${form('tener', p)} ».`,
    `Ajoute « que », puis laisse « ${d.inf} » à l’infinitif.`,
    `Écris : **${result}**`,
  ];
  const hint = 'Cherche la forme de « tener » qui va avec le sujet, puis n’oublie pas le petit mot avant l’infinitif.';
  if (level === 1) {
    const p = rng.pick(['yo', 'tu'] as const);
    const right = `${cap(tenerQue(p))} ${d.inf} ${d.rest}.`;
    return qcm(
      rng,
      `Choisis la phrase qui veut dire « ${cap(DUTY_FR[p])} ${d.fr} ».`,
      [
        right,
        [
          [`${cap(form('tener', p))} ${d.inf} ${d.rest}.`, 'Il manque « que » entre « tener » et l’infinitif.'],
          [`Hay que ${d.inf} ${d.rest}.`, '« Hay que » veut dire « il faut » : il ne désigne personne.'],
        ],
      ],
      hint,
      steps(p, right.slice(0, -1)),
    );
  }
  if (level === 2) {
    const p = rng.pick(PERSONS);
    return qcm(
      rng,
      `Choisis ce qui complète pour dire une obligation : « ${cap(PRONOUN[p])} … ${d.inf} ${d.rest}. »`,
      [tenerQue(p), tenerWrongs(rng, p)],
      hint,
      steps(p, tenerQue(p)),
    );
  }
  if (level === 3) {
    const p = rng.pick(PERSONS);
    return cloze(
      `Écris les deux mots, avec « tener », pour dire une obligation : « ${cap(PRONOUN[p])} … ${d.inf} ${d.rest}. »`,
      [`${cap(PRONOUN[p])} `, ` ${d.inf} ${d.rest}.`],
      [[tenerQue(p)]],
      hint,
      steps(p, tenerQue(p)),
    );
  }
  if (level === 4) {
    const s = rng.pick(SUBJECTS);
    const right = tenerQue(s.person);
    const who = s.who ?? PRONOUN[s.person];
    const spain = s.person === 'vosotros' ? 'En Espagne, tu tutoies. ' : '';
    return written(
      `${spain}Écris les deux mots, avec « tener », pour dire une obligation : « ${s.text} … ${d.inf} ${d.rest}. »`,
      [right],
      tenerWrongs(rng, s.person, who),
      'Remplace d’abord le sujet par un pronom.',
      steps(s.person, right, `Remplace le sujet par un pronom : ${s.why}`, who),
    );
  }
  const agenda = rng.pick(AGENDAS);
  const [a, b] = rng.shuffle(agenda.items) as [Duty, Duty];
  const right = tenerQue('el');
  return {
    ...cloze(
      `Lis le message de ${agenda.name}. Avec « tener que », raconte ses devoirs : « … ${a.rest} » et « … ${b.rest} ».`,
      [`${agenda.name} `, ` ${a.rest}. También `, ` ${b.rest}.`],
      [[`${right} ${a.inf}`], [`${right} ${b.inf}`]],
      'Le message dit « je » ; toi, tu parles de la personne qui l’a écrit.',
      [
        `Cherche dans le message les phrases avec « ${a.rest} » et « ${b.rest} ».`,
        `Passe à la 3e personne : « ${form('tener', 'yo')} » devient « ${form('tener', 'el')} ».`,
        'Garde « que » et l’infinitif de chaque verbe.',
        `Écris : **${right} ${a.inf} ; ${right} ${b.inf}**`,
      ],
    ),
    figure: {
      kind: 'document',
      title: `El mensaje de ${agenda.name}`,
      lines: agenda.items.map(YO_PHRASE),
      credit: TEXTE,
    },
  };
}

// ——— 5. usted / ustedes ———

interface Situation {
  readonly who: string;
  readonly vocative: string;
  readonly plural: boolean;
}

const SITUATIONS: readonly Situation[] = [
  { who: 'à la directrice du collège', vocative: 'Señora directora', plural: false },
  { who: 'à un vendeur que tu ne connais pas', vocative: 'Señor', plural: false },
  { who: 'à une voisine âgée, avec politesse', vocative: 'Señora', plural: false },
  { who: 'au médecin, avec politesse', vocative: 'Doctor', plural: false },
  { who: 'à deux inconnus dans la rue', vocative: 'Señores', plural: true },
  { who: 'à deux clientes d’un magasin, avec politesse', vocative: 'Señoras', plural: true },
  { who: 'aux parents d’un camarade, avec politesse', vocative: 'Señores García', plural: true },
];

const REGULARS: readonly Verb[] = ['hablar', 'trabajar', 'estudiar', 'comer', 'beber', 'vivir', 'escribir'];
const IRREGULARS: readonly Verb[] = ['tener', 'ir', 'ser', 'estar', 'poder', 'querer'];

const VERB_REST: Readonly<Partial<Record<Verb, string>>> = {
  hablar: 'francés',
  trabajar: 'aquí',
  estudiar: 'inglés',
  comer: 'fruta',
  beber: 'agua',
  vivir: 'en Sevilla',
  escribir: 'mensajes',
  tener: 'tiempo',
  ir: 'al museo',
  ser: 'de Madrid',
  estar: 'bien',
  poder: 'ayudar',
  querer: 'agua',
};

/** Attribut accordé : « de Madrid » ne varie pas, aucun autre cas. */
const restOf = (v: Verb): string => VERB_REST[v] ?? '';

const addressWord = (s: Situation) => (s.plural ? 'ustedes' : 'usted');
const addressPerson = (s: Situation): Person => (s.plural ? 'ellos' : 'el');

const verbWrongs = (v: Verb, s: Situation): Wrong[] => {
  const informal: Person = s.plural ? 'vosotros' : 'tu';
  const otherNumber: Person = s.plural ? 'el' : 'ellos';
  return [
    [form(v, informal), `« ${form(v, informal)} » tutoie : avec le vouvoiement, le verbe est à la 3e personne.`],
    [
      form(v, otherNumber),
      s.plural
        ? `« ${form(v, otherNumber)} » s’adresse à une seule personne : ici, tu parles à plusieurs personnes.`
        : `« ${form(v, otherNumber)} » s’adresse à plusieurs personnes : ici, il n’y en a qu’une.`,
    ],
  ];
};

const DOCS: readonly {
  readonly title: string;
  readonly lines: readonly string[];
  readonly vocative: string;
  readonly plural: boolean;
  readonly items: readonly (readonly [before: string, verb: Verb, after: string])[];
}[] = [
  {
    title: 'Un message à ton professeur',
    lines: ['Tu écris à ton professeur, M. Ruiz.', 'Tu le vouvoies.'],
    vocative: 'Señor Ruiz',
    plural: false,
    items: [
      ['¿', 'tener', 'tiempo mañana?'],
      ['¿', 'poder', 'explicar el ejercicio?'],
      ['¿', 'estar', 'en el colegio el lunes?'],
    ],
  },
  {
    title: 'Dans un musée, deux visiteurs inconnus',
    lines: ['Tu parles à deux adultes que tu ne connais pas.', 'Tu les vouvoies.'],
    vocative: 'Señores',
    plural: true,
    items: [
      ['¿', 'querer', 'un plano?'],
      ['¿', 'hablar', 'español?'],
      ['¿', 'ir', 'a la sala dos?'],
    ],
  },
  {
    title: 'Au marché, une vendeuse',
    lines: ['Tu parles à une vendeuse que tu ne connais pas.', 'Tu la vouvoies.'],
    vocative: 'Señora',
    plural: false,
    items: [
      ['¿', 'tener', 'naranjas?'],
      ['¿', 'trabajar', 'los sábados?'],
      ['¿', 'vivir', 'cerca de aquí?'],
    ],
  },
];

const withPronoun = (v: Verb, s: Situation): string[] => {
  const f = form(v, addressPerson(s));
  return [f, `${f} ${addressWord(s)}`, `${addressWord(s)} ${f}`];
};

function vouvoiement(rng: Rng, level: Level): QuestionDraft {
  const s = rng.pick(SITUATIONS);
  const word = addressWord(s);
  const p = addressPerson(s);
  const count = s.plural ? 'plusieurs personnes' : 'une seule personne';
  if (level === 1) {
    const wrong: Wrong[] = [
      [s.plural ? 'usted' : 'ustedes', `Compte les personnes : ici, tu parles à ${count}.`],
      [
        s.plural ? 'vosotros' : 'tú',
        `« ${s.plural ? 'vosotros' : 'tú'} » sert à tutoyer : ici, tu restes poli et tu vouvoies.`,
      ],
    ];
    return qcm(
      rng,
      `En Espagne, tu parles ${s.who}. Choisis le mot pour dire « vous » avec politesse.`,
      [word, wrong],
      'Compte les personnes, puis pense au vouvoiement.',
      [
        'Repère la politesse : tu dois vouvoyer.',
        `Compte les personnes : ${count}.`,
        'Choisis le singulier pour une personne, le pluriel pour plusieurs.',
        `Choisis : **${word}**`,
      ],
    );
  }
  const v = rng.pick(level === 4 ? IRREGULARS : REGULARS);
  const right = form(v, p);
  const steps = (first: string): Rich[] => [
    first,
    `Rappelle-toi : « ${word} » prend le verbe à la 3e personne du ${s.plural ? 'pluriel' : 'singulier'}.`,
    `Conjugue « ${v} » à cette personne.`,
    `Écris : **${right}**`,
  ];
  const hint = 'Même si « usted » veut dire « vous », le verbe se conjugue comme avec « él » ou « ellos ».';
  if (level === 2) {
    const wrong = verbWrongs(v, s);
    const third = form(v, s.plural ? 'tu' : 'vosotros');
    wrong.push([third, `« ${third} » tutoie : ce n’est pas la forme du vouvoiement.`]);
    return qcm(
      rng,
      `Choisis la forme de « ${v} » qui complète : « ${s.vocative}, ¿${word} … ${restOf(v)}? »`,
      [right, wrong],
      hint,
      steps(`Repère le sujet : « ${word} ».`),
    );
  }
  if (level === 3)
    return cloze(
      `Écris la forme de « ${v} » au présent : « ${s.vocative}, ¿${word} … ${restOf(v)}? »`,
      [`${s.vocative}, ¿${word} `, ` ${restOf(v)}?`],
      [[right]],
      hint,
      steps(`Repère le sujet : « ${word} ».`),
    );
  if (level === 4) {
    const informal = form(v, s.plural ? 'vosotros' : 'tu');
    return written(
      `Tu parles ${s.who}, en Espagne. Écris le verbe au vouvoiement : « ${s.vocative}, ¿${informal} ${restOf(v)}? »`,
      withPronoun(v, s),
      verbWrongs(v, s),
      'Le verbe donné tutoie. Compte les personnes avant de choisir la 3e personne.',
      [
        `Compte les personnes : ${count}.`,
        `Reconnais le verbe « ${v} » dans la forme « ${informal} ».`,
        `Conjugue-le comme avec « ${word} », à la 3e personne.`,
        `Écris : **${right}**`,
      ],
    );
  }
  const doc = rng.pick(DOCS);
  const target: Situation = { who: '', vocative: doc.vocative, plural: doc.plural };
  const [a, b] = rng.shuffle(doc.items) as [(typeof doc.items)[number], (typeof doc.items)[number]];
  return {
    ...cloze(
      `Lis la situation. Vouvoie « ${doc.vocative} » : conjugue « ${a[1]} » (« … ${a[2]} ») et « ${b[1]} » (« … ${b[2]} »).`,
      [`${doc.vocative}, ${a[0]}`, ` ${a[2]} ${b[0]}`, ` ${b[2]}`],
      [withPronoun(a[1], target), withPronoun(b[1], target)],
      'Compte d’abord les personnes à qui tu parles. Le verbe se met à la 3e personne.',
      [
        'Lis la situation et compte les personnes.',
        `Prends la 3e personne du ${doc.plural ? 'pluriel' : 'singulier'}.`,
        `Conjugue « ${a[1]} » puis « ${b[1]} ».`,
        `Écris : **${form(a[1], addressPerson(target))} ; ${form(b[1], addressPerson(target))}**`,
      ],
    ),
    figure: { kind: 'document', title: doc.title, lines: [...doc.lines], credit: TEXTE },
  };
}

// ——— 6. Apocope des adjectifs ———

interface Adj {
  readonly full: 'bueno' | 'malo' | 'primero' | 'tercero' | 'grande' | 'alguno' | 'ninguno';
  readonly short: string;
  readonly fem: string;
}

const ADJ: Readonly<Record<Adj['full'], Adj>> = {
  bueno: { full: 'bueno', short: 'buen', fem: 'buena' },
  malo: { full: 'malo', short: 'mal', fem: 'mala' },
  primero: { full: 'primero', short: 'primer', fem: 'primera' },
  tercero: { full: 'tercero', short: 'tercer', fem: 'tercera' },
  grande: { full: 'grande', short: 'gran', fem: 'grande' },
  alguno: { full: 'alguno', short: 'algún', fem: 'alguna' },
  ninguno: { full: 'ninguno', short: 'ningún', fem: 'ninguna' },
};

interface Slot {
  readonly adj: Adj['full'];
  readonly before: string;
  readonly after: string;
  readonly fem: boolean;
  /** Adjectif placé après le nom : forme complète. */
  readonly postposed?: boolean;
}

const slot = (adj: Adj['full'], before: string, after: string, fem = false, postposed = false): Slot => ({
  adj,
  before,
  after,
  fem,
  postposed,
});

const MASC: readonly Slot[] = [
  slot('bueno', 'Es un', 'libro.'),
  slot('bueno', 'Hoy hace un', 'día.'),
  slot('malo', 'Es un', 'momento.'),
  slot('malo', 'Hoy es un', 'día.'),
  slot('primero', 'Vivo en el', 'piso.'),
  slot('primero', 'Es mi', 'viaje a España.'),
  slot('tercero', 'Es el', 'ejercicio.'),
  slot('tercero', 'Vivimos en el', 'piso.'),
];

const FEM: readonly Slot[] = [
  slot('bueno', 'Es una', 'película.', true),
  slot('bueno', 'Es una', 'noticia.', true),
  slot('malo', 'Es una', 'idea.', true),
  slot('primero', 'Es la', 'vez.', true),
  slot('tercero', 'Es la', 'lección.', true),
];

const HARD: readonly Slot[] = [
  slot('grande', 'Es una', 'idea.', true),
  slot('grande', 'Es un', 'amigo.'),
  slot('grande', 'Madrid es una ciudad', '.', true, true),
  slot('grande', 'Tengo un perro', '.', false, true),
  slot('bueno', 'Es un libro muy', '.', false, true),
  slot('malo', 'Es un tiempo muy', '.', false, true),
  slot('alguno', '¿Tienes', 'problema?'),
  slot('alguno', '¿Hay', 'museo por aquí?'),
  slot('ninguno', 'No tengo', 'hermano.'),
  slot('ninguno', 'No veo', 'autobús.'),
  slot('primero', 'Es la', 'semana de clase.', true),
  slot('tercero', 'Es mi', 'viaje.'),
];

const solve = (s: Slot): string => {
  const a = ADJ[s.adj];
  if (s.postposed) return s.fem ? a.fem : a.full;
  if (s.adj === 'grande') return a.short;
  return s.fem ? a.fem : a.short;
};

const reason = (s: Slot): string => {
  if (s.postposed) return 'L’adjectif est après le nom : il garde sa forme complète.';
  if (s.adj === 'grande') return 'Devant un nom singulier, masculin ou féminin, « grande » se raccourcit.';
  return s.fem
    ? 'Le nom est féminin : l’adjectif garde sa forme féminine complète.'
    : 'L’adjectif est devant un nom masculin singulier : il se raccourcit.';
};

const sentenceOf = (s: Slot, middle: string): string => `${s.before} ${middle}${s.after === '.' ? '' : ' '}${s.after}`;

const apocopeSteps = (s: Slot): Rich[] => [
  s.postposed ? 'Regarde la place : l’adjectif suit le nom.' : 'Regarde la place : l’adjectif précède le nom.',
  `Cherche le genre du nom : ${s.fem ? 'féminin' : 'masculin'}.`,
  `Applique la règle. ${reason(s)}`,
  `Écris : **${solve(s)}**`,
];

const apocopeWrongs = (s: Slot): Wrong[] => {
  const a = ADJ[s.adj];
  const right = solve(s);
  return [...new Set([a.full, a.short, a.fem])]
    .filter((x) => x !== right)
    .map((x) => [x, `« ${x} » ne convient pas ici. ${reason(s)}`] as const);
};

const APOCOPE_HINT = 'Regarde deux choses : la place de l’adjectif, et le genre du nom qu’il décrit.';

const NOTES: readonly { readonly title: string; readonly slots: readonly Slot[] }[] = [
  {
    title: 'La postal de Inés',
    slots: [
      slot('primero', 'Es mi', 'viaje a Sevilla.'),
      slot('grande', 'Es una', 'ciudad.', true),
      slot('bueno', 'Hace muy', 'tiempo.'),
    ],
  },
  {
    title: 'El mensaje de Javier',
    slots: [
      slot('malo', 'Hoy es un', 'día.'),
      slot('ninguno', 'No tengo', 'libro.'),
      slot('primero', 'Es la', 'vez.', true),
    ],
  },
  {
    title: 'La nota de Clara',
    slots: [
      slot('tercero', 'Vivo en el', 'piso.'),
      slot('alguno', '¿Tienes', 'amigo aquí?'),
      slot('bueno', 'Mi barrio es muy', '.', false, true),
    ],
  },
];

function apocope(rng: Rng, level: Level): QuestionDraft {
  if (level === 1) {
    const s = rng.pick(MASC);
    const a = ADJ[s.adj];
    const right = solve(s);
    return qcm(
      rng,
      `Choisis la forme de « ${a.full} » qui complète : « ${sentenceOf(s, '…')} »`,
      [
        right,
        [
          [a.full, `Devant un nom masculin singulier, « ${a.full} » se raccourcit.`],
          [a.fem, `« ${a.fem} » est féminin, mais le nom est masculin.`],
        ],
      ],
      APOCOPE_HINT,
      apocopeSteps(s),
    );
  }
  if (level <= 3) {
    const s = rng.pick([...MASC, ...FEM]);
    const a = ADJ[s.adj];
    const right = solve(s);
    const prompt = `de « ${a.full} » : « ${sentenceOf(s, '…')} »`;
    if (level === 2) {
      const wrong = [...apocopeWrongs(s), [`${a.full}s`, 'Le nom est au singulier : pas de « s ».'] as const];
      return qcm(rng, `Choisis la forme ${prompt}`, [right, wrong], APOCOPE_HINT, apocopeSteps(s));
    }
    return cloze(`Écris la forme ${prompt}`, [`${s.before} `, ` ${s.after}`], [[right]], APOCOPE_HINT, apocopeSteps(s));
  }
  if (level === 4) {
    const s = rng.pick(HARD);
    return written(
      `Écris la forme de « ${s.adj} » qui complète : « ${sentenceOf(s, '…')} »`,
      [solve(s)],
      apocopeWrongs(s),
      APOCOPE_HINT,
      apocopeSteps(s),
    );
  }
  const note = rng.pick(NOTES);
  const order = rng.shuffle(note.slots);
  const [a, b, c] = order as [Slot, Slot, Slot];
  const gap = (x: Slot) => (x.after === '.' ? x.after : ` ${x.after}`);
  const parts = [`${a.before} `, `${gap(a)} ${b.before} `, `${gap(b)} ${c.before} `, gap(c)];
  return {
    ...cloze(
      `Lis « ${note.title} », puis complète avec ${order.map((x) => `« ${x.adj} »`).join(', ')}, à la bonne forme.`,
      parts,
      order.map((x) => [solve(x)]),
      'Pour chaque trou, regarde la place de l’adjectif et le genre du nom.',
      [
        'Repère pour chaque trou le nom que l’adjectif décrit.',
        'Regarde si l’adjectif est avant ou après ce nom.',
        'Raccourcis-le seulement si la règle le demande.',
        `Écris : **${order.map(solve).join(' ; ')}**`,
      ],
    ),
    figure: {
      kind: 'document',
      title: note.title,
      lines: order.map((x) => `${sentenceOf(x, '…')} (${x.adj})`),
      credit: TEXTE,
    },
  };
}

// ——— Notions ———

const verbSources = (verbs: readonly Verb[]): string[] => verbs.map((v) => `rae-dle-${v}`);

const notion = (
  { id, title, detail }: { readonly id: string; readonly title: string; readonly detail: string },
  memo: readonly string[],
  sources: readonly string[],
  sens: Sens,
  generate: (rng: Rng, level: Level) => QuestionDraft,
): Skill => ({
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

export const COMPARER_OBLIGER_SKILLS: readonly Skill[] = [
  notion(
    {
      id: 'e4-comparatifs',
      title: 'Comparer avec más … que et menos … que',
      detail: 'Comparatifs de supériorité et d’infériorité (más/menos alto que yo).',
    },
    [
      'Le **comparatif** compare deux éléments : « más » (plus) ou « menos » (moins), puis l’**adjectif**, puis « que ».',
      'L’adjectif s’accorde avec le premier élément : « Lucía es menos alta que Pablo. »',
    ],
    ['rae-dpd-mas', 'rae-dpd-menos', 'cervantes-pcic-gramatica-a1-a2'],
    {
      type: 'usage',
      text: 'Avec « más alto que yo », tu peux dire qu’un ami est plus grand que toi.',
      source: 'espagnol-college-2025',
      citation: '(más/menos alto que yo)',
    },
    comparatifs,
  ),
  notion(
    {
      id: 'e4-mayor-menor',
      title: 'Les comparatifs mayor et menor',
      detail: 'Comparatifs irréguliers (mayor, menor).',
    },
    [
      '« Mayor » et « menor » sont des **comparatifs** tout faits : plus âgé (ou plus grand) et plus jeune (ou plus petit).',
      'Ils se passent de « más » : « Ana es mayor que Luis. » Au pluriel, ajoute « -es » : « mayores ».',
    ],
    ['rae-dpd-mayor', 'rae-dpd-menor', 'rae-dpd-grande', 'cervantes-pcic-gramatica-a1-a2'],
    {
      type: 'usage',
      text: 'Pour présenter ta famille, tu peux dire « mi hermano mayor » ou « mi hermano menor ».',
      source: 'espagnol-college-2025',
      citation: 'mi hermano mayor/menor',
    },
    mayorMenor,
  ),
  notion(
    { id: 'e4-hay-que', title: 'Hay que : l’obligation impersonnelle', detail: 'Obligation impersonnelle (hay que).' },
    [
      'L’**obligation impersonnelle** dit qu’il faut faire quelque chose, sans désigner personne : « hay que » + **infinitif**.',
      '« Hay que » ne change pas avec la personne ; un pronom se colle à l’infinitif (**enclise**) : « Hay que hacerlo. »',
    ],
    ['rae-dle-haber', 'cervantes-pcic-gramatica-a1-a2', ...verbSources([...new Set(DUTIES.map((d) => d.inf))])],
    {
      type: 'usage',
      text: 'Pour dire qu’il faut partir avant deux heures : « Hay que salir antes de las dos ».',
      source: 'espagnol-college-2025',
      citation: 'Hay que salir antes de las dos.',
    },
    hayQue,
  ),
  notion(
    {
      id: 'e4-tener-que',
      title: 'Tener que : l’obligation personnelle',
      detail: 'Obligation personnelle (tener que).',
    },
    [
      'L’**obligation personnelle** dit qui doit agir : « tener » conjugué + « que » + **infinitif**.',
      'Seul « tener » change avec le sujet : « Tengo que estudiar », « Tenemos que estudiar ».',
    ],
    ['rae-dpd-tener', ...verbSources(['tener', ...new Set(DUTIES.map((d) => d.inf))])],
    {
      type: 'usage',
      text: '« Tengo que irme » : la phrase utile pour dire que tu dois partir.',
      source: 'espagnol-college-2025',
      citation: 'Tengo que irme.',
    },
    tener,
  ),
  notion(
    {
      id: 'e4-usted-ustedes',
      title: 'Le vouvoiement : usted et ustedes',
      detail: 'Le vouvoiement singulier (consolidation de usted / ustedes).',
    },
    [
      'Le **vouvoiement** utilise « usted » pour une personne et « ustedes » pour plusieurs.',
      'Le verbe se met à la 3e personne : « usted habla », « ustedes hablan ».',
    ],
    ['rae-dpd-usted', 'rae-dpd-vosotros', ...verbSources([...REGULARS, ...IRREGULARS])],
    {
      type: 'savais-tu',
      text: 'En Amérique comme en Espagne, « usted » est la forme polie pour s’adresser à une personne.',
      source: 'rae-dpd-usted',
      citation:
        'el singular usted es la forma empleada en la norma culta de América y de España para el tratamiento formal',
    },
    vouvoiement,
  ),
  notion(
    { id: 'e4-apocope', title: 'L’apocope des adjectifs', detail: 'Apocope des adjectifs.' },
    [
      'L’**apocope** raccourcit un **adjectif** placé devant un nom : « un buen libro », mais « un libro bueno ».',
      'Bueno, malo, primero, tercero, alguno et ninguno raccourcissent au masculin singulier. « Grande » devient « gran » aussi au féminin.',
    ],
    [
      'rae-dpd-bueno',
      'rae-dpd-malo',
      'rae-dpd-grande',
      'rae-dpd-primero',
      'rae-dpd-tercero',
      'rae-dpd-alguno',
      'rae-dpd-ninguno',
    ],
    {
      type: 'savais-tu',
      text: 'Devant un nom singulier, « grande » devient « gran » : on dit « mi gran amigo ».',
      source: 'rae-dpd-grande',
      citation: 'Se apocopa en la forma gran cuando precede a un sustantivo singular, masculino o femenino',
    },
    apocope,
  ),
];

export const COMPARER_OBLIGER_CHAPTER: Chapter = {
  id: 'e4-comparer-obliger',
  subject: 'espagnol',
  grade: '4e',
  domain: 'langue',
  title: 'Comparer et obliger',
  skills: COMPARER_OBLIGER_SKILLS,
};
