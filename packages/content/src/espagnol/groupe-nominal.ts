import type { Chapter, Level, QuestionDraft, Sens, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { capital, matching, noAccent, options } from './present-reguliers.ts';

/**
 * Espagnol 5e — « Le groupe nominal » (lot es-5e-04, docs/adr/0034). Programme : annexe 9 de l'arrêté du 5 mai 2025
 * (accords de genre et de nombre ; articles ; possessifs de la 1re et de la 2e personne du singulier ; démonstratifs
 * este / esta / estos / estas ; absence de déterminant devant les pays). Règles : Instituto Cervantes, Plan curricular
 * (voir groupe-nominal-faits.ts : chaque fait y porte sa source et sa citation).
 */

// ——— Vocabulaire ———

type Gender = 'm' | 'f';
interface Noun {
  readonly es: string;
  readonly fr: string;
  readonly g: Gender;
  /** Pluriel (absent quand le texte officiel ne le donne pas). */
  readonly pl?: string;
  /** Explication ciblée quand on se trompe de genre ou de forme. */
  readonly note?: string;
}

const noun = (es: string, fr: string, g: Gender, pl?: string, note?: string): Noun => ({ es, fr, g, pl, note });

/** Noms réguliers : masculin en -o, féminin en -a, pluriel en -s. */
const REGULAR: readonly Noun[] = [
  noun('cuaderno', 'cahier', 'm', 'cuadernos'),
  noun('libro', 'livre', 'm', 'libros'),
  noun('bolígrafo', 'stylo', 'm', 'bolígrafos'),
  noun('perro', 'chien', 'm', 'perros'),
  noun('gato', 'chat', 'm', 'gatos'),
  noun('amigo', 'ami', 'm', 'amigos'),
  noun('hermano', 'frère', 'm', 'hermanos'),
  noun('primo', 'cousin', 'm', 'primos'),
  noun('pizarra', 'tableau', 'f', 'pizarras'),
  noun('mesa', 'table', 'f', 'mesas'),
  noun('silla', 'chaise', 'f', 'sillas'),
  noun('ventana', 'fenêtre', 'f', 'ventanas'),
  noun('mochila', 'sac à dos', 'f', 'mochilas'),
  noun('puerta', 'porte', 'f', 'puertas'),
  noun('casa', 'maison', 'f', 'casas'),
  noun('amiga', 'amie', 'f', 'amigas'),
  noun('hermana', 'sœur', 'f', 'hermanas'),
  noun('prima', 'cousine', 'f', 'primas'),
];

/** Genre à apprendre avec le mot (programme et Cervantes). */
const EXCEPTIONS: readonly Noun[] = [
  noun('día', 'jour', 'm', 'días', '« día » finit par -a, mais c’est un nom masculin : el día.'),
  noun('mano', 'main', 'f', 'manos', '« mano » finit par -o, mais c’est un nom féminin : la mano.'),
  noun('problema', 'problème', 'm', 'problemas', 'Les noms en -ma sont masculins : el problema, el tema.'),
  noun('tema', 'sujet', 'm', 'temas', 'Les noms en -ma sont masculins : el problema, el tema.'),
  noun('foto', 'photo', 'f', 'fotos', '« foto » vient de « fotografía » (féminin) : on dit la foto.'),
  noun('moto', 'moto', 'f', 'motos', '« moto » vient de « motocicleta » (féminin) : on dit la moto.'),
  noun('coche', 'voiture', 'm', 'coches', '« coche » finit par -e : le genre s’apprend avec le mot (el coche).'),
];

const CONSONANT_NOTE = 'Un nom qui finit par une consonne ne montre pas son genre : apprends l’article avec le mot.';
/** Noms terminés par une consonne dont le genre est donné par un texte officiel. */
const CONSONANTS: readonly Noun[] = [
  noun('árbol', 'arbre', 'm', 'árboles', CONSONANT_NOTE),
  noun('profesor', 'professeur', 'm', 'profesores', CONSONANT_NOTE),
  noun('lápiz', 'crayon', 'm', 'lápices', CONSONANT_NOTE),
  noun('corazón', 'cœur', 'm', undefined, CONSONANT_NOTE),
  noun('catedral', 'cathédrale', 'f', undefined, CONSONANT_NOTE),
  noun('solución', 'solution', 'f', undefined, CONSONANT_NOTE),
];

interface PluralNoun {
  readonly es: string;
  readonly fr: string;
  readonly pl: string;
  /** Règle ou particularité à rappeler. */
  readonly note: string;
}
const pluralNoun = (es: string, fr: string, pl: string, note: string): PluralNoun => ({ es, fr, pl, note });
const AFTER_CONSONANT = 'Après une consonne, on ajoute -es.';
/** Noms en consonne dont le pluriel est donné par un texte officiel. */
const PLURAL_CONSONANTS: readonly PluralNoun[] = [
  pluralNoun('árbol', 'arbre', 'árboles', AFTER_CONSONANT),
  pluralNoun('pared', 'mur', 'paredes', AFTER_CONSONANT),
  pluralNoun('profesor', 'professeur', 'profesores', AFTER_CONSONANT),
  pluralNoun('tenedor', 'fourchette', 'tenedores', AFTER_CONSONANT),
];
/** Pluriels à particularité d'écriture (niveau 4). */
const PLURAL_SPECIAL: readonly PluralNoun[] = [
  pluralNoun('lápiz', 'crayon', 'lápices', 'Le z devient c devant -es : lápiz → lápices.'),
  pluralNoun('país', 'pays', 'países', 'On ajoute -es et l’accent écrit reste : país → países.'),
];

const plural = (n: { readonly pl?: string }): string => n.pl ?? '';
/** Noms dont on connaît le genre ET le pluriel. */
const WITH_PLURAL: readonly Noun[] = [...REGULAR, ...EXCEPTIONS, ...CONSONANTS].filter((n) => n.pl !== undefined);
/** Tous les noms dont on connaît le genre. */
const ALL_NOUNS: readonly Noun[] = [...REGULAR, ...EXCEPTIONS, ...CONSONANTS];
const IRREGULAR_NOUNS: readonly Noun[] = [...EXCEPTIONS, ...CONSONANTS];

const GENDER_NAME: Readonly<Record<Gender, string>> = { m: 'masculin', f: 'féminin' };
/** Suffixe de la dernière lettre, pour guider l'enfant. */
const endingOf = (n: Noun): string => (/[oa]$/.test(n.es) ? `-${n.es.slice(-1)}` : '');

type Num = 's' | 'p';
const wordOf = (n: Noun, num: Num): string => (num === 's' ? n.es : plural(n));
const numName = (num: Num) => (num === 's' ? 'singulier' : 'pluriel');

/** Variantes acceptées : avec ou sans accent écrit (la notion ne porte pas sur les accents). */
const lenient = (...forms: readonly string[]): string[] => [...new Set(forms.flatMap((f) => [f, noAccent(f)]))];

interface Typed {
  readonly text: string;
  readonly why: string;
}
/** Pièges de saisie : sans doublon, sans la bonne réponse. */
const trapsOf = (accepted: readonly string[], list: readonly Typed[]): Typed[] => {
  const ok = new Set(accepted.map((a) => a.toLowerCase()));
  return list.filter((t, i) => !ok.has(t.text.toLowerCase()) && list.findIndex((u) => u.text === t.text) === i);
};

// ——— Documents (niveau 5) ———

interface Item {
  readonly line: number;
  readonly before: string;
  readonly after: string;
  readonly accepted: readonly string[];
  readonly why: string;
}
interface Scene {
  readonly title: string;
  readonly lines: readonly string[];
  readonly items: readonly Item[];
}
const item = (line: number, before: string, after: string, accepted: readonly string[], why: string): Item => ({
  line,
  before,
  after,
  accepted,
  why,
});

/** Pas d'espace avant la ponctuation ni après « ¿ ». */
const sentence = (s: Pick<Item, 'before' | 'after'>): string => {
  const start = s.before === '' || s.before === '¿' ? s.before : `${s.before} `;
  return `${start}…${/^[?!.,]/.test(s.after) ? '' : ' '}${s.after}`;
};

/** Fin de la phrase précédente : pas d'espace avant la ponctuation. */
const tail = (after: string): string => (after === '' ? '' : /^[?!.,]/.test(after) ? after : ` ${after}`);
const start = (before: string): string => (before === '' ? '' : `${before} `);

const answerStep = (verb: string, value: string) => `${verb} **${value}**.`;

/** Texte à trous sur un document : trois phrases à compléter. */
function document(
  rng: Rng,
  scene: Scene,
  instruction: string,
  hint: string,
  required?: (i: Item) => boolean,
): QuestionDraft {
  const shuffled = rng.shuffle(scene.items);
  const first = required ? shuffled.find(required) : undefined;
  const picked = new Set(first ? [first, ...shuffled.filter((i) => i !== first).slice(0, 2)] : shuffled.slice(0, 3));
  const items = scene.items.filter((i) => picked.has(i));
  return {
    prompt: `${instruction} ${items.map((i) => `« ${sentence(i)} »`).join(' ')}`,
    figure: { kind: 'document', title: scene.title, lines: [...scene.lines], credit: 'Texte écrit pour l’exercice.' },
    answer: {
      kind: 'cloze',
      parts: [
        ...items.map((i, k) =>
          k === 0 ? start(i.before) : `${tail(items[k - 1]?.after ?? '')}${i.before ? ` ${i.before}` : ''} `,
        ),
        `${/^[?!.,]/.test(items.at(-1)?.after ?? '') ? '' : ' '}${items.at(-1)?.after ?? ''}`,
      ],
      blanks: items.map((i) => ({ mode: 'text' as const, accepted: [...i.accepted] })),
    },
    hint,
    steps: [
      ...items.map((i) => `Regarde la ligne ${i.line} : ${i.why}`),
      answerStep('Écris', items.map((i) => i.accepted[0] ?? '').join(' ; ')),
    ],
  };
}

// ——— Genre et nombre ———

const PEOPLE: readonly (readonly [Noun, Noun])[] = [
  [noun('amigo', 'ami', 'm'), noun('amiga', 'amie', 'f')],
  [noun('hermano', 'frère', 'm'), noun('hermana', 'sœur', 'f')],
  [noun('primo', 'cousin', 'm'), noun('prima', 'cousine', 'f')],
  [noun('vecino', 'voisin', 'm'), noun('vecina', 'voisine', 'f')],
  [noun('profesor', 'professeur', 'm'), noun('profesora', 'professeure', 'f')],
];

const GN_WHY_VOWEL = 'Après une voyelle, on ajoute seulement -s.';

function genderChoice(rng: Rng): QuestionDraft {
  const g: Gender = rng.pick(['m', 'f'] as const);
  const other: Gender = g === 'm' ? 'f' : 'm';
  const good = rng.pick(REGULAR.filter((n) => n.g === g));
  const bad = rng.shuffle(REGULAR.filter((n) => n.g === other)).slice(0, 2);
  const { answer, traps } = options(
    rng,
    good.es,
    bad.map((n) => [n.es, `« ${n.es} » finit par ${endingOf(n)} : c’est un nom ${GENDER_NAME[n.g]}.`]),
  );
  const shown = rng.shuffle([good, ...bad]);
  return {
    prompt: `Choisis le nom ${GENDER_NAME[g]} : ${shown.map((n) => `« ${n.es} » (${n.fr})`).join(', ')}.`,
    answer,
    traps,
    hint: 'Regarde la dernière lettre de chaque mot.',
    steps: [
      'Regarde la dernière lettre de chaque nom.',
      'Retiens : un nom en -o est masculin, un nom en -a est féminin.',
      answerStep('Choisis', good.es),
    ],
  };
}

function pluralChoice(rng: Rng): QuestionDraft {
  const x = rng.pick(REGULAR);
  const pl = plural(x);
  const { answer, traps } = options(rng, pl, [
    [`${x.es}es`, GN_WHY_VOWEL],
    [x.es, 'Le mot ne change pas : il manque la marque du pluriel.'],
  ]);
  return {
    prompt: `Choisis le pluriel de « ${x.es} » (${x.fr}).`,
    answer,
    traps,
    hint: 'Regarde la dernière lettre : est-ce une voyelle ou une consonne ?',
    steps: [
      `Regarde la fin de « ${x.es} » : c’est une voyelle.`,
      'Retiens : après une voyelle, on ajoute -s.',
      answerStep('Choisis', pl),
    ],
  };
}

function pluralOptions4(rng: Rng): QuestionDraft {
  const x = rng.pick(PLURAL_CONSONANTS);
  const gender = x.es === 'pared' ? 'f' : 'm';
  const wrong: readonly (readonly [string, string])[] = [
    [`${x.es}s`, 'Après une consonne, il faut -es, pas seulement -s.'],
    [x.es, 'Le mot ne change pas : il manque la marque du pluriel.'],
    [`${x.es}${gender === 'm' ? 'os' : 'as'}`, 'On n’ajoute pas -os ou -as après une consonne : on ajoute -es.'],
  ];
  const { answer, traps } = options(rng, x.pl, wrong);
  return {
    prompt: `Choisis le pluriel de « ${x.es} » (${x.fr}).`,
    answer,
    traps,
    hint: 'Ce nom finit par une consonne : quelle terminaison faut-il ajouter ?',
    steps: [
      `Regarde la fin de « ${x.es} » : c’est une consonne.`,
      `Retiens la règle : ${x.note}`,
      answerStep('Choisis', x.pl),
    ],
  };
}

function pluralMatch(rng: Rng): QuestionDraft {
  const vowel = rng.pick(REGULAR);
  const cons = rng.shuffle(PLURAL_CONSONANTS).slice(0, 2);
  const pairs: [string, string][] = [[vowel.es, plural(vowel)], ...cons.map((c): [string, string] => [c.es, c.pl])];
  const shuffled = rng.shuffle(pairs);
  return {
    prompt: `Associe chaque nom à son pluriel : ${shuffled.map(([a]) => a).join(', ')}.`,
    answer: matching(rng, shuffled),
    hint: 'Commence par le nom qui finit par une voyelle.',
    steps: [
      'Regarde la fin de chaque nom : voyelle ou consonne ?',
      'Retiens : après une voyelle, -s ; après une consonne, -es.',
      answerStep('Associe', shuffled.map(([a, b]) => `${a} → ${b}`).join(' ; ')),
    ],
  };
}

function writePlural(rng: Rng): QuestionDraft {
  const pool = [...REGULAR.map((n) => ({ es: n.es, fr: n.fr, pl: plural(n) })), ...PLURAL_CONSONANTS];
  const x = rng.pick(pool);
  const accepted = lenient(x.pl);
  return {
    prompt: `Écris le pluriel de « ${x.es} » (${x.fr}).`,
    answer: { kind: 'text', accepted },
    traps: trapsOf(accepted, [
      { text: x.es, why: 'C’est le singulier : il faut écrire le pluriel.' },
      { text: `${x.es}s`, why: 'Après une consonne, on ajoute -es.' },
      { text: `${x.es}es`, why: GN_WHY_VOWEL },
    ]),
    hint: 'Regarde la dernière lettre : voyelle ou consonne ?',
    steps: [
      `Regarde la dernière lettre de « ${x.es} ».`,
      'Choisis la marque : -s après une voyelle, -es après une consonne.',
      answerStep('Écris', x.pl),
    ],
  };
}

function writeFeminine(rng: Rng): QuestionDraft {
  const [m, f] = rng.pick(PEOPLE);
  const accepted = [f.es];
  return {
    prompt: `Écris le féminin de « ${m.es} » (${m.fr}).`,
    answer: { kind: 'text', accepted },
    traps: trapsOf(accepted, [
      { text: m.es, why: 'C’est le masculin : il faut écrire le féminin.' },
      { text: `${m.es}s`, why: 'Ce serait le pluriel masculin : on cherche le féminin singulier.' },
    ]),
    hint: 'Regarde la fin du mot masculin : -o ou une consonne ?',
    steps: [
      `Regarde la fin de « ${m.es} ».`,
      'Retiens : -o devient -a ; après une consonne, on ajoute -a.',
      answerStep('Écris', f.es),
    ],
  };
}

const PEOPLE_NAMES: readonly (readonly [string, Gender])[] = [
  ['Inés', 'f'],
  ['Javier', 'm'],
  ['Clara', 'f'],
  ['Gonzalo', 'm'],
  ['Alicia', 'f'],
  ['Antonio', 'm'],
];
const ARTIST_WORDS = ['artista', 'pianista'] as const;

/** Écrire l'article défini d'un nom au genre difficile, ou d'un nom de personne invariable. */
function genderMaster(rng: Rng): QuestionDraft {
  if (rng.int(0, 3) === 0) {
    const [name, g] = rng.pick(PEOPLE_NAMES);
    const w = rng.pick(ARTIST_WORDS);
    const good = g === 'm' ? 'el' : 'la';
    const other = g === 'm' ? 'la' : 'el';
    const accepted = [good];
    return {
      prompt: `Écris l’article défini qui manque : « ¿Quién es … ${w}? Es ${name}. »`,
      answer: { kind: 'text', accepted },
      traps: trapsOf(accepted, [
        {
          text: other,
          why: `« ${w} » ne change pas : c’est l’article qui montre le genre. Ici, ${name} est ${g === 'm' ? 'un garçon' : 'une fille'}.`,
        },
      ]),
      hint: 'Le nom ne change pas pour un garçon ou une fille : qu’est-ce qui change ?',
      steps: [
        `Regarde le prénom : ${name} est ${g === 'm' ? 'un garçon' : 'une fille'}.`,
        `Retiens : le nom « ${w} » est le même ; seul l’article change (el / la).`,
        answerStep('Écris', good),
      ],
    };
  }
  const x = rng.pick(IRREGULAR_NOUNS);
  const good = x.g === 'm' ? 'el' : 'la';
  const other = x.g === 'm' ? 'la' : 'el';
  const accepted = [good];
  return {
    prompt: `Écris l’article défini qui manque : « … ${x.es} » (${x.fr}).`,
    answer: { kind: 'text', accepted },
    traps: trapsOf(accepted, [{ text: other, why: x.note ?? `« ${x.es} » est ${GENDER_NAME[x.g]}.` }]),
    hint: 'La fin du mot ne suffit pas toujours : rappelle-toi le mot appris avec son article.',
    steps: [`Regarde le mot « ${x.es} » : sa fin peut tromper.`, x.note ?? CONSONANT_NOTE, answerStep('Écris', good)],
  };
}

function pluralMaster(rng: Rng): QuestionDraft {
  const x = rng.pick(PLURAL_SPECIAL);
  const accepted = lenient(x.pl);
  return {
    prompt: `Écris le pluriel de « ${x.es} » (${x.fr}) : « Tengo dos … »`,
    answer: { kind: 'text', accepted: accepted.flatMap((a) => [a, `${a}.`]) },
    traps: trapsOf(accepted, [
      { text: x.es, why: 'C’est le singulier : il faut écrire le pluriel.' },
      { text: `${x.es}s`, why: x.note },
      { text: `${x.es}es`, why: x.note },
    ]),
    hint: 'Regarde bien la fin du mot : une particularité d’écriture peut changer la lettre finale.',
    steps: [`Regarde la fin de « ${x.es} ».`, `Retiens : ${x.note}`, answerStep('Écris', x.pl)],
  };
}

/** Pluriels à piège (consonne finale, z → c, accent) : chaque tirage du niveau 5 en contient un. */
const TRAP_PLURALS: ReadonlySet<string> = new Set(['lápices', 'árboles', 'países']);

const plural3 = (x: Noun, line: number, before: string, why: string = GN_WHY_VOWEL) =>
  item(line, before, `(${x.es}).`, lenient(plural(x)), `« ${x.es} » : ${why}`);

const word = (es: string): Noun => {
  const found = WITH_PLURAL.find((x) => x.es === es);
  if (!found) throw new Error(`nom inconnu : ${es}`);
  return found;
};
const GENRE_SCENES: readonly Scene[] = [
  {
    title: 'La clase de Inés',
    lines: [
      'Inés : En mi clase hay una mesa, una silla y una pizarra.',
      'Inés : Mi lápiz y mi cuaderno están en la mochila.',
      'Inés : En el jardín del instituto hay un árbol.',
    ],
    items: [
      plural3(word('mesa'), 1, 'En la clase de Javier hay cuatro'),
      plural3(word('silla'), 1, 'Javier tiene seis'),
      plural3(word('lápiz'), 2, 'En su mochila hay dos', '« lápiz » finit par z : le z devient c devant -es.'),
      plural3(word('cuaderno'), 2, 'Y tiene tres'),
      plural3(word('árbol'), 3, 'En el jardín hay cinco', '« árbol » finit par une consonne : on ajoute -es.'),
    ],
  },
  {
    title: 'El instituto de Javier',
    lines: [
      'Javier : En mi aula hay una ventana y una puerta.',
      'Javier : Mi profesor habla de un país cada semana.',
      'Javier : En la pared hay una foto de un día de fiesta.',
    ],
    items: [
      plural3(word('ventana'), 1, 'En otra aula hay tres'),
      plural3(word('puerta'), 1, 'En el instituto hay muchas'),
      item(
        2,
        'Mi clase estudia cuatro',
        '(país).',
        lenient('países'),
        '« país » finit par une consonne : on ajoute -es et l’accent reste.',
      ),
      plural3(word('foto'), 3, 'En la pared hay seis'),
      plural3(word('día'), 3, 'La semana tiene siete'),
    ],
  },
];

function genreNombre(rng: Rng, level: Level): QuestionDraft {
  if (level === 1) return rng.int(0, 1) === 0 ? genderChoice(rng) : pluralChoice(rng);
  if (level === 2) return rng.int(0, 1) === 0 ? pluralOptions4(rng) : pluralMatch(rng);
  if (level === 3) return rng.int(0, 2) === 0 ? writeFeminine(rng) : writePlural(rng);
  if (level === 4) return rng.int(0, 1) === 0 ? genderMaster(rng) : pluralMaster(rng);
  return document(
    rng,
    rng.pick(GENRE_SCENES),
    'Lis le document, puis écris le nom entre parenthèses au pluriel :',
    'Regarde la fin de chaque nom : voyelle, consonne, ou écriture particulière ?',
    (i) => TRAP_PLURALS.has(i.accepted[0] ?? ''),
  );
}

// ——— Déterminants : formes ———

interface Forms {
  readonly ms: string;
  readonly fs: string;
  readonly mp: string;
  readonly fp: string;
}
const formOf = (f: Forms, g: Gender, num: Num): string => f[`${g}${num}` as keyof Forms];
const ALL_FORMS = (f: Forms): readonly string[] => [f.ms, f.fs, f.mp, f.fp];
const FORM_INFO = (f: Forms): Record<string, string> => ({
  [f.ms]: 'un nom masculin singulier',
  [f.fs]: 'un nom féminin singulier',
  [f.mp]: 'un nom masculin pluriel',
  [f.fp]: 'un nom féminin pluriel',
});
const nounInfo = (g: Gender, num: Num) => `un nom ${GENDER_NAME[g]} ${numName(num)}`;

const DEFINITE: Forms = { ms: 'el', fs: 'la', mp: 'los', fp: 'las' };
const INDEFINITE: Forms = { ms: 'un', fs: 'una', mp: 'unos', fp: 'unas' };
const DEMONSTRATIVE: Forms = { ms: 'este', fs: 'esta', mp: 'estos', fp: 'estas' };

interface Drawn {
  readonly noun: Noun;
  readonly num: Num;
  readonly word: string;
}
function pickNoun(rng: Rng, pool: readonly Noun[], num: Num | 'any'): Drawn {
  const wanted: Num = num === 'any' ? rng.pick(['s', 'p'] as const) : num;
  const candidates = wanted === 'p' ? pool.filter((x) => x.pl !== undefined) : pool;
  const x = rng.pick(candidates);
  return { noun: x, num: wanted, word: wordOf(x, wanted) };
}

const whyForm = (forms: Forms, shown: string, p: Drawn): string => {
  const info = FORM_INFO(forms)[shown];
  return `« ${shown} » s’emploie devant ${info}, mais « ${p.word} » est ${nounInfo(p.noun.g, p.num)}.`;
};

/** Pièges de saisie : les trois autres formes. */
const otherForms = (forms: Forms, p: Drawn, note?: string): Typed[] => {
  const good = formOf(forms, p.noun.g, p.num);
  return ALL_FORMS(forms)
    .filter((f) => f !== good)
    .map((f) => ({
      text: f,
      why:
        note && FORM_INFO(forms)[f]?.includes(GENDER_NAME[p.noun.g]) === false
          ? `${note} ${whyForm(forms, f, p)}`
          : whyForm(forms, f, p),
    }));
};

const GLOSS = (x: Noun) => `${x.es} = ${x.fr}`;

/** Niveau 1 : trois formes, nom singulier en -o / -a. */
function formsLevel1(rng: Rng, forms: Forms, instruction: string, hintText: string): QuestionDraft {
  const p = pickNoun(rng, REGULAR, 's');
  const good = formOf(forms, p.noun.g, 's');
  const otherG: Gender = p.noun.g === 'm' ? 'f' : 'm';
  const wrongs = [formOf(forms, otherG, 's'), formOf(forms, p.noun.g, 'p')];
  const { answer, traps } = options(
    rng,
    good,
    wrongs.map((w) => [w, whyForm(forms, w, p)]),
  );
  return {
    prompt: `${instruction} « … ${p.word} » (${p.noun.fr}).`,
    answer,
    traps,
    hint: hintText,
    steps: [
      `Regarde la fin de « ${p.word} » : ${endingOf(p.noun)}.`,
      `Retiens : ${endingOf(p.noun) === '-o' ? 'un nom en -o est masculin' : 'un nom en -a est féminin'}, ici au singulier. Avec ${nounInfo(p.noun.g, 's')}, on emploie « ${good} ».`,
      answerStep('Choisis', good),
    ],
  };
}

/** Niveau 2 : les quatre formes, nom au singulier ou au pluriel. */
function formsLevel2(rng: Rng, forms: Forms, instruction: string, hintText: string): QuestionDraft {
  const p = pickNoun(rng, REGULAR, 'any');
  const good = formOf(forms, p.noun.g, p.num);
  const { answer, traps } = options(
    rng,
    good,
    ALL_FORMS(forms)
      .filter((f) => f !== good)
      .map((f) => [f, whyForm(forms, f, p)] as const),
  );
  return {
    prompt: `${instruction} « … ${p.word} » (${GLOSS(p.noun)}).`,
    answer,
    traps,
    hint: hintText,
    steps: [
      `Regarde la fin de « ${p.word} » : ${p.num === 'p' ? 'le -s final marque le pluriel' : 'pas de -s final, donc un singulier'}.`,
      `Cherche le genre : -o masculin, -a féminin. Ici : ${nounInfo(p.noun.g, p.num)}, donc « ${good} ».`,
      answerStep('Choisis', good),
    ],
  };
}

/** Niveau 3 : écrire la forme, noms réguliers. */
function formsLevel3(rng: Rng, forms: Forms, instruction: string, hintText: string): QuestionDraft {
  const p = pickNoun(rng, REGULAR, 'any');
  const good = formOf(forms, p.noun.g, p.num);
  const accepted = [good];
  return {
    prompt: `${instruction} « … ${p.word} » (${GLOSS(p.noun)}).`,
    answer: { kind: 'text', accepted },
    traps: trapsOf(accepted, otherForms(forms, p)),
    hint: hintText,
    steps: [
      `Regarde la fin de « ${p.word} » : singulier ou pluriel ?`,
      `Cherche le genre : -o masculin, -a féminin. Ici : ${nounInfo(p.noun.g, p.num)}, donc « ${good} ».`,
      answerStep('Écris', good),
    ],
  };
}

/** Niveau 4 : noms au genre difficile, en saisie dans une courte phrase. */
function formsLevel4(rng: Rng, forms: Forms, instruction: string, hintText: string): QuestionDraft {
  const p = pickNoun(rng, [...EXCEPTIONS, ...CONSONANTS], 'any');
  const good = formOf(forms, p.noun.g, p.num);
  const accepted = [good];
  return {
    prompt: `${instruction} « … ${p.word} » (${GLOSS(p.noun)}).`,
    answer: { kind: 'text', accepted },
    traps: trapsOf(accepted, otherForms(forms, p, p.noun.note)),
    hint: hintText,
    steps: [
      `Regarde le mot « ${p.word} » : sa fin peut tromper.`,
      `${p.noun.note ?? CONSONANT_NOTE} Ici : ${nounInfo(p.noun.g, p.num)}, donc « ${good} ».`,
      answerStep('Écris', good),
    ],
  };
}

// ——— Articles ———

type Kind = 'def' | 'indef';
const KIND_TEXT: Readonly<Record<Kind, string>> = {
  def: 'l’article défini (le, la, les)',
  indef: 'l’article indéfini (un, une, des)',
};
const FORMS_OF: Readonly<Record<Kind, Forms>> = { def: DEFINITE, indef: INDEFINITE };

function articleLevel(rng: Rng, level: 1 | 2 | 3 | 4): QuestionDraft {
  const kind = rng.pick(['def', 'indef'] as const);
  const forms = FORMS_OF[kind];
  const instruction = (verb: string) => `${verb} ${KIND_TEXT[kind]} qui complète :`;
  if (level === 1)
    return formsLevel1(rng, forms, instruction('Choisis'), 'Regarde la dernière lettre du nom : -o ou -a ?');
  if (level === 2)
    return formsLevel2(
      rng,
      forms,
      instruction('Choisis'),
      'Regarde deux choses : le genre du nom et son nombre (-s final).',
    );
  if (level === 3) return formsLevel3(rng, forms, instruction('Écris'), 'Regarde le genre du nom, puis son nombre.');
  return formsLevel4(
    rng,
    forms,
    instruction('Écris'),
    'Ne te fie pas seulement à la fin du mot : rappelle-toi le mot avec son article.',
  );
}

interface Mention {
  readonly first: string;
  readonly noun: Noun;
  readonly rest: string;
}
const mention = (noun_: Noun, rest: string): Mention => ({ first: INDEFINITE[`${noun_.g}s`], noun: noun_, rest });
const MENTIONS: readonly (readonly [string, Mention])[] = [
  ['Tengo', mention(word('perro'), 'se llama Toby.')],
  ['Tengo', mention(word('gato'), 'duerme mucho.')],
  ['En mi mochila hay', mention(word('cuaderno'), 'es azul.')],
  ['En mi mochila hay', mention(word('libro'), 'es de aventuras.')],
  ['Inés tiene', mention(word('amiga'), 'se llama Clara.')],
  ['Javier tiene', mention(word('hermana'), 'se llama Alicia.')],
  ['En la clase hay', mention(word('mesa'), 'es nueva.')],
  ['En el jardín hay', mention(word('árbol'), 'es muy alto.')],
];

function mentionMaster(rng: Rng): QuestionDraft {
  const [start, m] = rng.pick(MENTIONS);
  const second = DEFINITE[`${m.noun.g}s`];
  return {
    prompt: `Complète avec l’article qui convient : « ${start} … ${m.noun.es}. … ${m.noun.es} ${m.rest} »`,
    answer: {
      kind: 'cloze',
      parts: [`${start} `, ` ${m.noun.es}. `, ` ${m.noun.es} ${m.rest}`],
      blanks: [
        { mode: 'text', accepted: [m.first] },
        { mode: 'text', accepted: [capital(second), second] },
      ],
    },
    hint: 'Une chose est-elle nouvelle dans la phrase, ou déjà citée ?',
    steps: [
      'Observe la 1re phrase : on présente une chose nouvelle, donc un article indéfini.',
      'Observe la 2e phrase : on reprend la même chose, donc un article défini.',
      answerStep('Écris', `${m.first} ; ${capital(second)}`),
    ],
  };
}

const ARTICLES_SCENES: readonly Scene[] = [
  {
    title: 'La mochila de Inés',
    lines: [
      'Inés : En mi mochila hay cuadernos, dos libros y tres fotos.',
      'Inés : Mi hermana tiene once años y es simpática.',
      'Inés : Los libros son de mi amigo Javier.',
    ],
    items: [
      item(
        1,
        'Inés tiene',
        'libro de aventuras. (indéfini)',
        ['un'],
        'on demande l’article indéfini ; « libro » est masculin singulier.',
      ),
      item(
        1,
        '',
        'mochila de Inés es verde. (défini)',
        ['La'],
        'on demande l’article défini ; « mochila » est féminin.',
      ),
      item(
        3,
        '',
        'amigo de Inés se llama Javier. (défini)',
        ['El'],
        'on demande l’article défini ; « amigo » est masculin.',
      ),
      item(
        1,
        'En la mochila hay',
        'fotos. (indéfini)',
        ['unas'],
        '« foto » est féminin, même avec -o ; « fotos » est pluriel : « unas ».',
      ),
      item(2, '', 'hermana de Inés es simpática. (défini)', ['La'], '« hermana » est féminin singulier : « la ».'),
    ],
  },
  {
    title: 'El día de Javier',
    lines: [
      'Javier : Hoy es lunes y tengo muchos problemas de matemáticas.',
      'Javier : Mi profesor explica dos temas nuevos y enseña fotos de Lima.',
      'Javier : Yo levanto mi mano para hacer preguntas.',
    ],
    items: [
      item(
        1,
        'Para Javier, el lunes es',
        'día difícil. (indéfini)',
        ['un'],
        '« día » est masculin, même avec -a : « un día ».',
      ),
      item(
        1,
        '',
        'problemas de Javier son difíciles. (défini)',
        ['Los'],
        '« problema » est masculin : au pluriel, « los problemas ».',
      ),
      item(3, 'Javier levanta', 'mano. (défini)', ['la'], '« mano » est féminin, même avec -o : « la mano ».'),
      item(
        2,
        '',
        'temas de la clase son largos. (défini)',
        ['Los'],
        '« tema » est masculin : au pluriel, « los temas ».',
      ),
      item(2, '', 'fotos son de Lima. (défini)', ['Las'], '« foto » est féminin, même avec -o : « las fotos ».'),
    ],
  },
];

function articles(rng: Rng, level: Level): QuestionDraft {
  if (level === 4 && rng.int(0, 2) === 0) return mentionMaster(rng);
  if (level !== 5) return articleLevel(rng, level);
  return document(
    rng,
    rng.pick(ARTICLES_SCENES),
    'Lis le document, puis complète avec l’article demandé entre parenthèses (défini : el, la, los, las ; indéfini : un, una, unos, unas) :',
    'Pour chaque nom, cherche son genre (attention aux exceptions), puis son nombre.',
  );
}

// ——— Possessifs ———

type Owner = 'moi' | 'toi';
const POSS: Readonly<Record<Owner, { readonly s: string; readonly p: string }>> = {
  moi: { s: 'mi', p: 'mis' },
  toi: { s: 'tu', p: 'tus' },
};
const posOf = (o: Owner, num: Num) => POSS[o][num];
const OWNER_NAME: Readonly<Record<Owner, string>> = { moi: 'à moi', toi: 'à toi' };
const POSS_ALL = ['mi', 'mis', 'tu', 'tus'] as const;
const possWhy = (form: string, num: Num, owner: Owner, word: string): string => {
  const formOwner: Owner = form.startsWith('m') ? 'moi' : 'toi';
  const formNum: Num = form.endsWith('s') ? 'p' : 's';
  const parts: string[] = [];
  if (formOwner !== owner) parts.push(`« ${form} » dit « ${OWNER_NAME[formOwner]} »`);
  if (formNum !== num) parts.push(`« ${form} » va avec un nom ${numName(formNum)}, et « ${word} » est ${numName(num)}`);
  return `${parts.join(' ; ')}.`;
};

function possessifQuestion(rng: Rng, level: 1 | 2 | 3): QuestionDraft {
  const owner = rng.pick(['moi', 'toi'] as const);
  const pool = ALL_NOUNS.filter((x) => REGULAR.includes(x) || EXCEPTIONS.includes(x));
  const p = level === 1 ? pickNoun(rng, REGULAR, 's') : pickNoun(rng, pool, 'any');
  const good = posOf(owner, p.num);
  const base = `le possessif qui dit « ${OWNER_NAME[owner]} » : « … ${p.word} » (${GLOSS(p.noun)}).`;
  const steps = [
    `Regarde à qui est la chose : « ${OWNER_NAME[owner]} ».`,
    `Regarde le nom : ${numName(p.num)}, donc le possessif ${p.num === 's' ? 'ne prend pas de -s' : 'prend un -s'}.`,
    answerStep(level === 3 ? 'Écris' : 'Choisis', good),
  ];
  if (level === 3) {
    const accepted = [good];
    return {
      prompt: `Écris ${base}`,
      answer: { kind: 'text', accepted },
      traps: trapsOf(
        accepted,
        POSS_ALL.filter((f) => f !== good).map((f) => ({ text: f, why: possWhy(f, p.num, owner, p.word) })),
      ),
      hint: 'Deux choses à regarder : à qui est la chose, et le nom est-il au pluriel ?',
      steps,
    };
  }
  const wrong =
    level === 1 ? [posOf(owner === 'moi' ? 'toi' : 'moi', 's'), posOf(owner, 'p')] : POSS_ALL.filter((f) => f !== good);
  const { answer, traps } = options(
    rng,
    good,
    wrong.map((f) => [f, possWhy(f, p.num, owner, p.word)] as const),
  );
  return {
    prompt: `Choisis ${base}`,
    answer,
    traps,
    hint: 'Deux choses à regarder : à qui est la chose, et le nom est-il au pluriel ?',
    steps,
  };
}

const NAME_PAIRS: readonly (readonly [string, string])[] = [
  ['Inés', 'Javier'],
  ['Javier', 'Clara'],
  ['Clara', 'Gonzalo'],
  ['Gonzalo', 'Alicia'],
  ['Alicia', 'Antonio'],
  ['Antonio', 'Inés'],
];

function possessifContext(rng: Rng): QuestionDraft {
  const [speaker, listener] = rng.pick(NAME_PAIRS);
  const owner = rng.pick(['moi', 'toi'] as const);
  const p = pickNoun(rng, [...REGULAR, ...EXCEPTIONS], 'any');
  const good = posOf(owner, p.num);
  const verb = p.num === 's' ? 'está' : 'están';
  const shape = rng.int(0, 1) === 0 ? `¿Dónde ${verb} … ${p.word}?` : `Aquí ${verb} … ${p.word}.`;
  const who = owner === 'moi' ? speaker : listener;
  const accepted = [good];
  return {
    prompt: `Écris le possessif qui manque : ${speaker} parle à ${listener} de ce qui est à ${who}. « ${shape} »`,
    answer: { kind: 'text', accepted },
    traps: trapsOf(accepted, [
      ...POSS_ALL.filter((f) => f !== good).map((f) => ({ text: f, why: possWhy(f, p.num, owner, p.word) })),
      {
        text: owner === 'moi' ? 'mí' : 'tú',
        why:
          owner === 'moi'
            ? 'Avec un accent, « mí » est un autre mot (pronom) : le possessif s’écrit « mi ».'
            : 'Avec un accent, « tú » veut dire « toi » (pronom) : le possessif s’écrit « tu ».',
      },
    ]),
    hint: `Demande-toi qui parle et à qui : ce qui est à ${who} est-il « à moi » ou « à toi » pour ${speaker} ?`,
    steps: [
      `Regarde qui parle : ${speaker}. Regarde à qui : ${listener}.`,
      `Cherche à qui est la chose : à ${who}, donc « ${OWNER_NAME[owner]} » pour ${speaker}.`,
      answerStep('Écris', good),
    ],
  };
}

const POSS_SCENES: readonly Scene[] = [
  {
    title: 'Inés et Javier en clase',
    lines: [
      'Inés y Javier están en clase.',
      'Inés tiene dos libros y un cuaderno.',
      'Javier tiene una mochila y tres lápices.',
    ],
    items: [
      item(
        3,
        'Inés dice a Javier :',
        'mochila es muy grande.',
        ['tu'],
        'la mochila est à Javier, à qui Inés parle : « tu ».',
      ),
      item(
        2,
        'Javier dice a Inés : ¿Dónde están',
        'libros?',
        ['tus'],
        'les livres sont à Inés, à qui Javier parle, et « libros » est pluriel : « tus ».',
      ),
      item(2, 'Inés dice a Javier :', 'cuaderno es nuevo.', ['mi'], 'le cahier est à Inés, qui parle : « mi ».'),
      item(
        3,
        'Javier dice a Inés : Tengo',
        'lápices en la mochila.',
        ['mis'],
        'les crayons sont à Javier, qui parle, et « lápices » est pluriel : « mis ».',
      ),
    ],
  },
  {
    title: 'Clara y Gonzalo en el parque',
    lines: [
      'Clara y Gonzalo están en el parque.',
      'Clara tiene un perro y dos amigas.',
      'Gonzalo tiene un gato y una bicicleta.',
    ],
    items: [
      item(
        2,
        'Gonzalo dice a Clara : ¿Cómo se llama',
        'perro?',
        ['tu'],
        'le chien est à Clara, à qui Gonzalo parle : « tu ».',
      ),
      item(
        3,
        'Clara dice a Gonzalo : ¿Dónde está',
        'bicicleta?',
        ['tu'],
        'la bicyclette est à Gonzalo, à qui Clara parle : « tu ».',
      ),
      item(
        2,
        'Clara dice a Gonzalo :',
        'amigas están aquí.',
        ['mis'],
        'les amies sont à Clara, qui parle, et « amigas » est pluriel : « mis ».',
      ),
      item(3, 'Gonzalo dice a Clara :', 'gato duerme.', ['mi'], 'le chat est à Gonzalo, qui parle : « mi ».'),
    ],
  },
];

function possessifs(rng: Rng, level: Level): QuestionDraft {
  if (level <= 3) return possessifQuestion(rng, level as 1 | 2 | 3);
  if (level === 4) return possessifContext(rng);
  return document(
    rng,
    rng.pick(POSS_SCENES),
    'Lis le document, puis complète avec mi, mis, tu ou tus :',
    'Cherche dans le document à qui est la chose, puis regarde si le nom est au pluriel.',
  );
}

// ——— Démonstratifs ———

const DEM_INSTRUCTION = 'le démonstratif (ce, cette, ces) qui complète :';

const DEM_SCENES: readonly Scene[] = [
  {
    title: 'En la tienda',
    lines: [
      'Inés : ¡Qué bonito! Hay cuadernos, mochilas y libros.',
      'Javier : Yo necesito bolígrafos para el instituto.',
      'Inés : Y mira, ¡hay sillas de colores!',
    ],
    items: [
      item(1, 'Inés dice : Me gusta', 'cuaderno.', ['este'], '« cuaderno » est masculin singulier : « este ».'),
      item(1, 'Inés dice : Me gusta', 'mochila.', ['esta'], '« mochila » est féminin singulier : « esta ».'),
      item(2, 'Javier dice : Quiero', 'bolígrafos.', ['estos'], '« bolígrafos » est masculin pluriel : « estos ».'),
      item(3, 'Inés dice : Mira', 'sillas.', ['estas'], '« sillas » est féminin pluriel : « estas ».'),
      item(1, 'Javier dice : Me gusta', 'libro.', ['este'], '« libro » est masculin singulier : « este ».'),
    ],
  },
  {
    title: 'En el instituto',
    lines: [
      'Clara : Hoy es mi cumpleaños y tenemos problemas de matemáticas.',
      'Clara : El profesor explica temas nuevos y enseña fotos.',
      'Clara : Escribo mucho y… ¡ay, mi mano!',
    ],
    items: [
      item(1, '', 'problema es difícil.', ['Este'], '« problema » est masculin : « este ».'),
      item(2, 'Me gusta', 'tema.', ['este'], '« tema » est masculin : « este ».'),
      item(2, 'Mira', 'foto.', ['esta'], '« foto » est féminin : « esta ».'),
      item(1, '', 'día es especial para Clara.', ['Este'], '« día » est masculin : « este ».'),
      item(3, 'Clara dice : Me duele', 'mano.', ['esta'], '« mano » est féminin, même avec -o : « esta ».'),
    ],
  },
];

function demonstratifs(rng: Rng, level: Level): QuestionDraft {
  const hint = 'Regarde le genre du nom, puis son nombre.';
  if (level === 1)
    return formsLevel1(
      rng,
      DEMONSTRATIVE,
      `Choisis ${DEM_INSTRUCTION}`,
      'Regarde la dernière lettre du nom : -o ou -a ?',
    );
  if (level === 2) return formsLevel2(rng, DEMONSTRATIVE, `Choisis ${DEM_INSTRUCTION}`, hint);
  if (level === 3) return formsLevel3(rng, DEMONSTRATIVE, `Écris ${DEM_INSTRUCTION}`, hint);
  if (level === 4)
    return formsLevel4(
      rng,
      DEMONSTRATIVE,
      `Écris ${DEM_INSTRUCTION}`,
      'Ne te fie pas seulement à la fin du mot : rappelle-toi son article.',
    );
  return document(
    rng,
    rng.pick(DEM_SCENES),
    'Lis le document, puis complète avec este, esta, estos ou estas :',
    'Regarde le genre et le nombre de chaque nom.',
  );
}

// ——— Pays sans article ———

interface Place {
  readonly name: string;
  readonly fr: string;
  readonly g: Gender;
  readonly kind: 'pays' | 'continent' | 'région';
}
const place = (name: string, fr: string, g: Gender, kind: Place['kind'] = 'pays'): Place => ({ name, fr, g, kind });
const COUNTRIES: readonly Place[] = [
  place('España', 'l’Espagne', 'f'),
  place('Francia', 'la France', 'f'),
  place('Italia', 'l’Italie', 'f'),
  place('México', 'le Mexique', 'm'),
  place('Chile', 'le Chili', 'm'),
  place('Colombia', 'la Colombie', 'f'),
  place('Bolivia', 'la Bolivie', 'f'),
  place('Alemania', 'l’Allemagne', 'f'),
  place('Marruecos', 'le Maroc', 'm'),
  place('Inglaterra', 'l’Angleterre', 'f'),
  place('Grecia', 'la Grèce', 'f'),
  place('Suiza', 'la Suisse', 'f'),
];
const CONTINENTS: readonly Place[] = [
  place('Europa', 'l’Europe', 'f', 'continent'),
  place('África', 'l’Afrique', 'f', 'continent'),
  place('Asia', 'l’Asie', 'f', 'continent'),
  place('América', 'l’Amérique', 'f', 'continent'),
];
const REGIONS: readonly Place[] = [
  place('Andalucía', 'l’Andalousie', 'f', 'région'),
  place('Cataluña', 'la Catalogne', 'f', 'région'),
];
const WITHOUT_ARTICLE: readonly Place[] = [...COUNTRIES, ...CONTINENTS, ...REGIONS];

interface WithArticle {
  readonly written: string;
  readonly fr: string;
  readonly why: string;
}
const WITH_ARTICLE: readonly WithArticle[] = [
  { written: 'El Salvador', fr: 'le Salvador', why: '« El Salvador » est l’exception : ce nom garde son article.' },
  { written: 'las Baleares', fr: 'les Baléares', why: 'Ce nom de région s’emploie avec l’article : « las Baleares ».' },
  {
    written: 'las islas Canarias',
    fr: 'les îles Canaries',
    why: 'Ce nom de région s’emploie avec l’article : « las islas Canarias ».',
  },
];

const FRAMES = [{ before: 'Mi primo vive en' }, { before: 'Soy de' }, { before: 'Mis abuelos viven en' }] as const;
const frameText = (f: (typeof FRAMES)[number]) => `${f.before} …`;
const articleOf = (g: Gender, defined: boolean) => (defined ? (g === 'f' ? 'la' : 'el') : g === 'f' ? 'una' : 'un');

function placeLevel(rng: Rng, level: 1 | 2): QuestionDraft {
  const p = rng.pick(level === 1 ? COUNTRIES : WITHOUT_ARTICLE);
  const frame = rng.pick(FRAMES);
  const wrongG: Gender = p.g === 'f' ? 'm' : 'f';
  const wrong: [string, string][] = [
    [
      `${articleOf(p.g, true)} ${p.name}`,
      'Le français met souvent un article (« la France », « le Mexique »), mais l’espagnol n’en met pas.',
    ],
    [
      `${articleOf(p.g, false)} ${p.name}`,
      'On n’emploie pas non plus l’article indéfini devant un pays, un continent ou une région.',
    ],
    [`${articleOf(wrongG, true)} ${p.name}`, 'Pas d’article du tout devant ce nom.'],
  ];
  const { answer, traps } = options(rng, p.name, level === 1 ? wrong.slice(0, 2) : wrong);
  return {
    prompt: `Choisis le groupe qui complète : « ${frameText(frame)} » (${p.fr}).`,
    answer,
    traps,
    hint: 'Les noms de pays se disent-ils avec un article en espagnol ?',
    steps: [
      `Regarde le nom : « ${p.name} » est ${p.kind === 'pays' ? 'un pays' : p.kind === 'continent' ? 'un continent' : 'une région'}.`,
      'Retiens : devant un pays, un continent ou une région, pas d’article.',
      answerStep('Choisis', p.name),
    ],
  };
}

function placeWrite(rng: Rng): QuestionDraft {
  const p = rng.pick([...COUNTRIES, ...CONTINENTS]);
  const frame = rng.pick(FRAMES);
  const accepted = lenient(p.name);
  return {
    prompt: `Écris le nom qui complète, sans article : « ${frameText(frame)} » (${p.fr}).`,
    answer: { kind: 'text', accepted },
    traps: trapsOf(accepted, [
      { text: `${articleOf(p.g, true)} ${p.name}`, why: 'Il ne faut pas d’article : on écrit seulement le nom.' },
      {
        text: `${articleOf(p.g === 'f' ? 'm' : 'f', true)} ${p.name}`,
        why: 'Il ne faut pas d’article : on écrit seulement le nom.',
      },
    ]),
    hint: 'Écris seulement le nom du lieu, sans petit mot devant.',
    steps: [
      `Regarde le mot français : « ${p.fr} » est ${p.kind === 'pays' ? 'un pays' : 'un continent'}.`,
      'Retiens : pas d’article devant un pays ou un continent.',
      answerStep('Écris', p.name),
    ],
  };
}

function placeMaster(rng: Rng): QuestionDraft {
  const frame = rng.pick(FRAMES);
  if (rng.int(0, 2) === 0) {
    const e = rng.pick(WITH_ARTICLE);
    const bare = e.written.replace(/^(El|las) /, '');
    const accepted = lenient(e.written);
    return {
      prompt: `Écris le nom avec son article s’il en faut un : « ${frameText(frame)} » (${e.fr}).`,
      answer: { kind: 'text', accepted },
      traps: trapsOf(accepted, [{ text: bare, why: e.why }]),
      hint: 'Certains noms de lieux gardent leur article : rappelle-toi les exceptions.',
      steps: [
        `Regarde le nom français : « ${e.fr} ».`,
        `Retiens l’exception. ${e.why}`,
        answerStep('Écris', e.written),
      ],
    };
  }
  const p = rng.pick(WITHOUT_ARTICLE);
  const accepted = lenient(p.name);
  return {
    prompt: `Écris le nom avec son article s’il en faut un : « ${frameText(frame)} » (${p.fr}).`,
    answer: { kind: 'text', accepted },
    traps: trapsOf(accepted, [
      { text: `${articleOf(p.g, true)} ${p.name}`, why: 'Devant ce nom, pas d’article.' },
      { text: `${articleOf(p.g === 'f' ? 'm' : 'f', true)} ${p.name}`, why: 'Devant ce nom, pas d’article.' },
    ]),
    hint: 'Pense aux exceptions, mais ne mets pas d’article quand ce n’en est pas une.',
    steps: [
      `Regarde le nom français : « ${p.fr} ».`,
      'Cherche si c’est une exception (El Salvador, las Baleares…) : ce n’est pas le cas ici.',
      answerStep('Écris', p.name),
    ],
  };
}

const NAME_SCENES: readonly Scene[] = [
  {
    title: 'La famille de Clara (en français)',
    lines: [
      'Clara : Je m’appelle Clara et je suis de Séville.',
      'Clara : Séville est la capitale de l’Andalousie, dans le sud de l’Espagne.',
      'Clara : Mon oncle vit au Mexique et ma cousine vit en France.',
    ],
    items: [
      item(
        2,
        'Sevilla es la capital de',
        '.',
        lenient('Andalucía'),
        'Séville est la capitale de l’Andalousie : « Andalucía », sans article devant une région.',
      ),
      item(
        2,
        'Sevilla está en el sur de',
        '.',
        ['España'],
        'Séville est dans le sud de l’Espagne : « España », sans article devant un pays.',
      ),
      item(3, 'El tío de Clara vive en', '.', lenient('México'), 'l’oncle vit au Mexique : « México », sans article.'),
      item(3, 'La prima de Clara vive en', '.', ['Francia'], 'la cousine vit en France : « Francia », sans article.'),
    ],
  },
  {
    title: 'La famille de Javier (en français)',
    lines: [
      'Javier : Ma grand-mère est du Salvador, un pays d’Amérique.',
      'Javier : Mon grand-père vit au Portugal et mon cousin vit au Maroc.',
      'Javier : Mes amis voyagent en Europe.',
    ],
    items: [
      item(
        1,
        'La abuela de Javier es de',
        '.',
        lenient('El Salvador'),
        'c’est l’exception : « El Salvador » garde son article.',
      ),
      item(
        1,
        'El Salvador es un país de',
        '.',
        lenient('América'),
        'l’Amérique est un continent : « América », sans article.',
      ),
      item(
        2,
        'El abuelo de Javier vive en',
        '.',
        ['Portugal'],
        'le grand-père vit au Portugal : « Portugal », sans article.',
      ),
      item(
        2,
        'El primo de Javier vive en',
        '.',
        ['Marruecos'],
        'le cousin vit au Maroc : « Marruecos », sans article.',
      ),
      item(
        3,
        'Los amigos de Javier viajan por',
        '.',
        ['Europa'],
        'l’Europe est un continent : « Europa », sans article.',
      ),
    ],
  },
];

function paysSansArticle(rng: Rng, level: Level): QuestionDraft {
  if (level === 1 || level === 2) return placeLevel(rng, level);
  if (level === 3) return placeWrite(rng);
  if (level === 4) return placeMaster(rng);
  return document(
    rng,
    rng.pick(NAME_SCENES),
    'Lis le document en français, puis écris en espagnol le nom du lieu (avec son article seulement s’il en faut un) :',
    'Trouve le lieu dans le document, traduis-le, puis demande-toi s’il garde un article.',
  );
}

// ——— Notions ———

const PROGRAMME = 'Programme d’espagnol du collège (arrêté du 5 mai 2025, annexe 9), classe de 5e';
interface Spec {
  readonly id: string;
  readonly title: string;
  readonly memo: readonly string[];
  readonly detail: string;
  readonly sens: Sens;
  readonly generate: (rng: Rng, level: Level) => QuestionDraft;
}

const skill = ({ id, title, memo, detail, sens, generate }: Spec): Skill => ({
  id,
  title,
  levels: 5,
  version: 1,
  lesson: {
    memo,
    source: `${PROGRAMME} — ${detail}`,
    sources: ['espagnol-college-2025', 'lv-college-2025', 'cervantes-pcic-gramatica-a1-a2'],
  },
  sens: [sens],
  generate,
});

const genreNombreSkill = skill({
  id: 'e5-genre-nombre',
  title: 'Genre et nombre des noms',
  memo: [
    'Un nom a un **genre** : -o en général masculin (el libro), -a en général féminin (la casa), avec des exceptions : el día, la mano.',
    'Il a aussi un **nombre** : après une voyelle on ajoute -s (mesa → mesas), après une consonne -es (árbol → árboles).',
  ],
  detail: 'Accords de genre et de nombre ; genre de noms courants et pluriel.',
  sens: {
    type: 'savais-tu',
    text: '« El artista » ou « la artista » : le nom ne change pas, seul l’article change.',
    source: 'cervantes-pcic-gramatica-a1-a2',
    citation: 'el / la artista',
  },
  generate: genreNombre,
});

const articlesSkill = skill({
  id: 'e5-articles',
  title: 'Les articles définis et indéfinis',
  memo: [
    'L’**article défini** (el, la, los, las) désigne une chose précise ou déjà citée : « El libro es azul. »',
    'L’**article indéfini** (un, una, unos, unas) présente une chose nouvelle : « Tengo un libro. » Il s’accorde avec le nom en genre et en nombre.',
  ],
  detail: 'Articles définis (el/la/los/las) ; articles indéfinis (un/una, unos/unas).',
  sens: {
    type: 'usage',
    text: 'Pour présenter un objet nouveau, tu dis « Tengo un libro » avec « un » ou « una ».',
    source: 'cervantes-pcic-gramatica-a1-a2',
    citation: 'Tengo un libro.',
  },
  generate: articles,
});

const possessifsSkill = skill({
  id: 'e5-possessifs',
  title: 'Les possessifs : mi, tu',
  memo: [
    'Le **possessif** se place devant le nom, sans article : « mi libro » (mon livre), « tu libro » (ton livre).',
    'Il prend un -s si le nom est au pluriel : « mis libros », « tus libros ». « tu » (ton) n’a pas d’accent ; « tú » veut dire « toi ».',
  ],
  detail: 'Possessifs (première et deuxième personnes du singulier).',
  sens: {
    type: 'usage',
    text: 'Pour parler de ce qui est à toi ou à moi, tu emploies « mi », « mis », « tu » ou « tus ».',
    source: 'cervantes-pcic-gramatica-a1-a2',
    citation: 'mi, mis, tu, tus',
  },
  generate: possessifs,
});

const demonstratifsSkill = skill({
  id: 'e5-demonstratifs',
  title: 'Les démonstratifs : este, esta, estos, estas',
  memo: [
    'Le **démonstratif** montre une chose proche de celui qui parle : este libro (ce livre), esta casa (cette maison).',
    'Il s’accorde avec le nom : este (masculin), esta (féminin), estos et estas au pluriel. On ne met pas d’article devant.',
  ],
  detail: 'Quelques déterminants démonstratifs (este/esta/estos/estas).',
  sens: {
    type: 'usage',
    text: 'Avec « este libro », tu montres un livre proche de toi et de celui qui t’écoute.',
    source: 'cervantes-pcic-gramatica-a1-a2',
    citation: 'Cercanía respecto al hablante y al oyente',
  },
  generate: demonstratifs,
});

const paysSkill = skill({
  id: 'e5-pays-sans-article',
  title: 'Les pays, sans article',
  memo: [
    'Devant un pays, un continent ou une région, on n’emploie pas d’article : « Vivo en España », « Soy de Italia », « en Europa ».',
    'Attention, le français dit « l’Espagne » : en espagnol, pas de « la ». Exceptions à retenir : El Salvador, las Baleares, las islas Canarias.',
  ],
  detail: 'Absence de déterminant devant les noms de continents, pays et régions.',
  sens: {
    type: 'savais-tu',
    text: 'On dit « España » sans article, mais « El Salvador » garde le sien.',
    source: 'cervantes-pcic-gramatica-a1-a2',
    citation: 'Excepción: El Salvador',
  },
  generate: paysSansArticle,
});

export const GROUPE_NOMINAL_SKILLS: readonly Skill[] = [
  genreNombreSkill,
  articlesSkill,
  possessifsSkill,
  demonstratifsSkill,
  paysSkill,
];

export const GROUPE_NOMINAL_CHAPTER: Chapter = {
  id: 'e5-groupe-nominal',
  subject: 'espagnol',
  grade: '5e',
  domain: 'langue',
  title: 'Le groupe nominal',
  skills: GROUPE_NOMINAL_SKILLS,
};
