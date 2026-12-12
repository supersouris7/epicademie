import type { Chapter, Level, QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { de, distractors } from './passe-simple.ts';
import { dotted, matching, options } from './present-reguliers.ts';

/**
 * Espagnol 3e — « Le groupe nominal » (lot es-3e-03, docs/adr/0034). Programme : annexe 9 de l'arrêté du 5 mai 2025
 * (diminutifs -ito et -illo, mots polysémiques, faux amis, « lo » + adjectif) et cycle 4 de 2020.
 * Données citées : groupe-nominal-3e-faits.ts.
 */

type Wrong = readonly [text: string, why: string];

const trapsOf = (right: string, list: readonly Wrong[]) =>
  distractors(right, list, 99).map(([text, why]) => ({ text, why }));
const blanks = (forms: readonly string[]) => forms.map((f) => ({ mode: 'text' as const, accepted: [f] }));
const listBlank = (rng: Rng, right: string, others: readonly string[]) => {
  const list = rng.shuffle([right, ...others]);
  return { mode: 'list' as const, options: list, correct: list.indexOf(right) };
};
const document = (title: string, lines: readonly string[]) => ({
  kind: 'document' as const,
  title,
  lines: [...lines],
  credit: 'Texte écrit pour l’exercice.',
});

// ——— 1. Diminutifs ———

interface Noun {
  readonly es: string;
  readonly fr: string;
  readonly ito: string;
}
const noun = (es: string, fr: string, ito: string): Noun => ({ es, fr, ito });
/** Noms en -o ou -a : la voyelle finale tombe, « -ito » ou « -ita » la remplace. */
const NOUNS: readonly Noun[] = [
  noun('gato', 'un chat', 'gatito'),
  noun('perro', 'un chien', 'perrito'),
  noun('casa', 'une maison', 'casita'),
  noun('mesa', 'une table', 'mesita'),
  noun('hermano', 'un frère', 'hermanito'),
  noun('rama', 'une branche', 'ramita'),
  noun('libro', 'un livre', 'librito'),
  noun('silla', 'une chaise', 'sillita'),
  noun('plato', 'une assiette', 'platito'),
  noun('abuela', 'une grand-mère', 'abuelita'),
];

const nounOf = (es: string): Noun => {
  const found = NOUNS.find((n) => n.es === es);
  if (!found) throw new Error(`nom inconnu : ${es}`);
  return found;
};

const feminine = (n: Noun) => n.es.endsWith('a');
const otherGender = (n: Noun) => `${n.ito.slice(0, -1)}${feminine(n) ? 'o' : 'a'}`;
const GENDER_WHY = 'Le diminutif garde le genre du nom : -ito au masculin, -ita au féminin.';
const DIM_HINT = 'Enlève la voyelle finale, puis ajoute le suffixe au même genre.';

const dimSteps = (n: Noun): string[] => [
  `Regarde la fin de « ${n.es} » (${n.fr}) : « ${n.es.slice(-1)} ».`,
  `Enlève cette voyelle, puis ajoute « -it${n.es.slice(-1)} ».`,
  `Écris : **${n.ito}**`,
];

function sensDiminutif(rng: Rng): QuestionDraft {
  const n = rng.pick(NOUNS.filter((x) => !['abuela', 'hermano'].includes(x.es)));
  const right = `« ${n.es} » en petit, ou avec affection`;
  const { answer, traps } = options(rng, right, [
    [`« ${n.es} » en très grand`, 'Le suffixe « -ito » rapetisse : il ne grandit pas.'],
    [`Plusieurs « ${n.es}s »`, 'Le pluriel se marque par un « s » final, absent ici.'],
  ]);
  return {
    prompt: `Choisis le sens de « ${n.ito} ». (« ${n.es} » : ${n.fr}.)`,
    answer,
    traps,
    hint: 'Observe ce qui a été ajouté à la fin du nom.',
    steps: [
      `Compare « ${n.es} » et « ${n.ito} ».`,
      'Repère le suffixe « -ito » ou « -ita » : il dit « petit » ou l’affection.',
      `Choisis : **${right}**`,
    ],
  };
}

function choisirDiminutif(rng: Rng): QuestionDraft {
  const n = rng.pick(NOUNS);
  const { answer, traps } = options(rng, n.ito, [
    [otherGender(n), GENDER_WHY],
    [`${n.es}${feminine(n) ? 'ita' : 'ito'}`, 'Enlève d’abord la voyelle finale du nom.'],
    [`${n.ito}s`, 'C’est le pluriel : le nom de départ est au singulier.'],
  ]);
  return {
    prompt: `Choisis le diminutif de « ${n.es} » (${n.fr}).`,
    answer,
    traps,
    hint: DIM_HINT,
    steps: dimSteps(n),
  };
}

function ecrireDiminutif(rng: Rng): QuestionDraft {
  const n = rng.pick(NOUNS);
  return {
    prompt: `Écris le diminutif en « -ito » ou « -ita » de « ${n.es} » (${n.fr}).`,
    answer: { kind: 'text', accepted: dotted(n.ito) },
    traps: trapsOf(n.ito, [
      [otherGender(n), GENDER_WHY],
      [`${n.es}${feminine(n) ? 'ita' : 'ito'}`, 'Enlève d’abord la voyelle finale du nom.'],
    ]),
    hint: DIM_HINT,
    steps: dimSteps(n),
  };
}

/** Formes citées par le dictionnaire (articles « -ito » et « -illo ») et pluriels. */
const SPECIAL: readonly {
  readonly base: string;
  readonly fr: string;
  readonly suffix: string;
  readonly form: string;
  readonly rule: string;
  readonly wrong: string;
}[] = [
  {
    base: 'sol',
    fr: 'soleil',
    suffix: '-ito',
    form: 'solecito',
    rule: '« sol » est court et finit par une consonne : il prend « -ecito »',
    wrong: 'solito',
  },
  {
    base: 'corazón',
    fr: 'cœur',
    suffix: '-ito',
    form: 'corazoncito',
    rule: 'après « n », ajoute « -cito » et enlève l’accent',
    wrong: 'corazonito',
  },
  {
    base: 'mujer',
    fr: 'femme',
    suffix: '-ito',
    form: 'mujercita',
    rule: 'après « mujer », ajoute « -cita », au féminin',
    wrong: 'mujerita',
  },
  {
    base: 'árbol',
    fr: 'arbre',
    suffix: '-illo',
    form: 'arbolillo',
    rule: 'ajoute « -illo » ; l’accent du « á » disparaît',
    wrong: 'árbolillo',
  },
  {
    base: 'pan',
    fr: 'pain',
    suffix: '-illo',
    form: 'panecillo',
    rule: '« pan » est très court : il prend « -ecillo »',
    wrong: 'panillo',
  },
  {
    base: 'libro',
    fr: 'livre',
    suffix: '-illo',
    form: 'librillo',
    rule: 'enlève « o », puis ajoute « -illo »',
    wrong: 'libroillo',
  },
  {
    base: 'guapo',
    fr: 'beau',
    suffix: '-illo',
    form: 'guapillo',
    rule: 'enlève « o », puis ajoute « -illo »',
    wrong: 'guapoillo',
  },
  {
    base: 'mentirosa',
    fr: 'menteuse',
    suffix: '-illo',
    form: 'mentirosilla',
    rule: 'enlève « a », puis ajoute « -illa », au féminin',
    wrong: 'mentirosillo',
  },
];

function diminutifSpecial(rng: Rng): QuestionDraft {
  const s = rng.pick(SPECIAL);
  return {
    prompt: `Écris le diminutif de « ${s.base} » (${s.fr}) avec le suffixe « ${s.suffix} » ou sa variante, accents compris.`,
    answer: { kind: 'text', accepted: dotted(s.form) },
    traps: trapsOf(s.form, [[s.wrong, `Pas tout à fait : ${s.rule}.`]]),
    hint: 'Certains mots demandent une lettre de liaison, ou perdent leur accent.',
    steps: [`Regarde comment finit « ${s.base} ».`, `Retiens la règle de ce mot : ${s.rule}.`, `Écris : **${s.form}**`],
  };
}

/** Chaque texte mêle au moins une forme du niveau 4 (variante du suffixe, accent) à des formes régulières. */
const TALES = [
  { who: 'Clara', words: ['gato', 'sol', 'abuela'], lines: ['Mi gato duerme al sol.', 'Mi abuela lo mira.'] },
  {
    who: 'Javier',
    words: ['perro', 'árbol', 'mesa'],
    lines: ['Mi perro juega junto a un árbol.', 'En el jardín hay una mesa.'],
  },
  { who: 'Inés', words: ['hermano', 'pan', 'plato'], lines: ['Mi hermano come pan.', 'El pan está en un plato.'] },
  {
    who: 'Lucía',
    words: ['casa', 'corazón', 'rama'],
    lines: ['En la casa hay un dibujo.', 'Es un corazón con una rama.'],
  },
  { who: 'Pablo', words: ['mesa', 'pan', 'gato'], lines: ['En la mesa hay pan.', 'El gato mira el pan.'] },
  { who: 'Elena', words: ['silla', 'mujer', 'libro'], lines: ['Una mujer está en una silla.', 'Lee un libro.'] },
] as const;

const taleWord = (base: string) => {
  const special = SPECIAL.find((s) => s.base === base && s.suffix === '-ito') ?? SPECIAL.find((s) => s.base === base);
  if (special) {
    const article = special.form.endsWith('a') ? 'una' : 'un';
    return { base, article, suffix: special.suffix, form: special.form };
  }
  const n = nounOf(base);
  return { base, article: feminine(n) ? 'una' : 'un', suffix: '-ito', form: n.ito };
};

function histoireDiminutifs(rng: Rng): QuestionDraft {
  const t = rng.pick(TALES);
  const [a, b, c] = [taleWord(t.words[0]), taleWord(t.words[1]), taleWord(t.words[2])];
  const clue = (w: typeof a) => ` (${w.base}, ${w.suffix})`;
  return {
    prompt: `Lis le texte ${de(t.who)}, puis écris les diminutifs avec le suffixe indiqué ou sa variante, accents compris.`,
    figure: document(`Le texte ${de(t.who)}`, t.lines),
    answer: {
      kind: 'cloze',
      parts: [`Veo ${a.article} `, `${clue(a)}, ${b.article} `, `${clue(b)} y ${c.article} `, `${clue(c)}.`],
      blanks: blanks([a.form, b.form, c.form]),
    },
    hint: 'Attention : certains mots demandent une lettre de liaison, ou perdent leur accent.',
    steps: [
      'Regarde comment finit chaque mot : voyelle ou consonne.',
      'Choisis la forme du suffixe, puis vérifie le genre et l’accent.',
      `Écris : **${a.form} ; ${b.form} ; ${c.form}**`,
    ],
  };
}

function diminutifs(rng: Rng, level: Level): QuestionDraft {
  if (level === 1) return sensDiminutif(rng);
  if (level === 2) return choisirDiminutif(rng);
  if (level === 3) return ecrireDiminutif(rng);
  if (level === 4) return diminutifSpecial(rng);
  return histoireDiminutifs(rng);
}

// ——— 2. Faux amis ———

interface Friend {
  readonly word: string;
  readonly fr: string;
  /** Mot français qui trompe. */
  readonly lookalike: string;
  /** Mauvaise proposition, si elle diffère du mot qui ressemble. */
  readonly french?: string;
  readonly sentence: string;
  readonly good: string;
  readonly bad: string;
}
const friend = (
  word: string,
  fr: string,
  lookalike: string,
  [sentence, good, bad]: readonly [sentence: string, good: string, bad: string],
  french?: string,
): Friend => ({ word, fr, lookalike, sentence, good, bad, ...(french ? { french } : {}) });

const FRIENDS: readonly Friend[] = [
  friend(
    'éxito',
    'succès',
    'exit',
    ['La fiesta fue un éxito.', 'La fête a été un succès.', 'La fête a été une sortie.'],
    'sortie',
  ),
  friend('constipado', 'rhume', 'constipation', ['Tengo un constipado.', 'J’ai un rhume.', 'Je suis constipé.']),
  friend('largo', 'long', 'large', [
    'El pasillo es muy largo.',
    'Le couloir est très long.',
    'Le couloir est très large.',
  ]),
  friend('carpeta', 'chemise à documents', 'carpette', [
    'Guardo las hojas en la carpeta.',
    'Je range les feuilles dans la chemise à documents.',
    'Je range les feuilles sous la carpette.',
  ]),
  friend('subir', 'monter', 'subir', [
    'Vamos a subir la montaña.',
    'Nous allons monter la montagne.',
    'Nous allons subir la montagne.',
  ]),
  friend('salir', 'sortir', 'salir', [
    'Quiero salir de casa.',
    'Je veux sortir de la maison.',
    'Je veux salir la maison.',
  ]),
  friend('estación', 'saison', 'station', [
    'El verano es mi estación favorita.',
    'L’été est ma saison préférée.',
    'L’été est ma station préférée.',
  ]),
  friend('ilusión', 'grande joie', 'illusion', [
    'Me hace ilusión ir al concierto.',
    'Je me réjouis d’aller au concert.',
    'J’ai l’illusion d’aller au concert.',
  ]),
];

const trapWhy = (f: Friend) =>
  f.lookalike === f.word
    ? `En français, « ${f.word} » a un autre sens. Ici, il veut dire « ${f.fr} ».`
    : `« ${f.word} » ressemble à « ${f.lookalike} », mais ici il veut dire « ${f.fr} ».`;
const friendSteps = (f: Friend, answer: string): string[] => [
  `Lis la phrase : « ${f.sentence} »`,
  f.lookalike === f.word
    ? `Repère « ${f.word} » : son sens français te trompe.`
    : `Repère « ${f.word} » : il ressemble à « ${f.lookalike} » mais trompe.`,
  `Retiens son sens, « ${f.fr} ». Réponse : **${answer}**`,
];
const FRIEND_HINT = 'Ce mot ressemble à du français : imagine la scène avant de répondre.';

function sensFauxAmi(rng: Rng): QuestionDraft {
  const f = rng.pick(FRIENDS);
  const other = rng.pick(
    FRIENDS.filter((x) => x.word !== f.word && x.fr !== (f.french ?? f.lookalike) && x.fr !== f.fr),
  );
  const { answer, traps } = options(rng, f.fr, [
    [f.lookalike === f.word ? `${f.lookalike} (comme en français)` : (f.french ?? f.lookalike), trapWhy(f)],
    [other.fr, `« ${other.fr} » correspond à « ${other.word} ».`],
  ]);
  return {
    prompt: `Lis « ${f.sentence} » Choisis le sens de « ${f.word} ».`,
    answer,
    traps,
    hint: FRIEND_HINT,
    steps: friendSteps(f, f.fr),
  };
}

function traduction(rng: Rng): QuestionDraft {
  const f = rng.pick(FRIENDS);
  const others = rng.shuffle(FRIENDS.filter((x) => x.word !== f.word)).slice(0, 2);
  const { answer, traps } = options(rng, f.good, [
    [f.bad, trapWhy(f)],
    ...others.map((o) => [o.good, `Cette phrase traduit « ${o.sentence} »`] as const),
  ]);
  return {
    prompt: `Choisis la bonne traduction de « ${f.sentence} »`,
    answer,
    traps,
    hint: FRIEND_HINT,
    steps: friendSteps(f, f.good),
  };
}

/** Phrases à trou : un seul des mots proposés convient. */
const GAPS = [
  {
    before: 'Para ir arriba, hay que ',
    after: ' la escalera.',
    right: 'subir',
    wrong: ['salir', 'largo'],
    fr: 'monter',
  },
  { before: 'A las ocho voy a ', after: ' de casa.', right: 'salir', wrong: ['subir', 'éxito'], fr: 'sortir' },
  {
    before: 'La película fue un gran ',
    after: ': a todos les gustó.',
    right: 'éxito',
    wrong: ['constipado', 'carpeta'],
    fr: 'succès',
  },
  {
    before: 'Estornudo mucho porque tengo un ',
    after: '.',
    right: 'constipado',
    wrong: ['éxito', 'pasillo'],
    fr: 'rhume',
  },
  {
    before: 'Meto mis dibujos en una ',
    after: '.',
    right: 'carpeta',
    wrong: ['estación', 'ilusión'],
    fr: 'chemise à documents',
  },
  {
    before: 'La primavera es una ',
    after: ' del año.',
    right: 'estación',
    wrong: ['carpeta', 'ilusión'],
    fr: 'saison',
  },
  {
    before: '¡Qué regalo! Me hace mucha ',
    after: '.',
    right: 'ilusión',
    wrong: ['estación', 'carpeta'],
    fr: 'grande joie',
  },
  { before: 'El viaje es muy ', after: ': dura diez horas.', right: 'largo', wrong: ['salir', 'éxito'], fr: 'long' },
] as const;

function motQuiManque(rng: Rng): QuestionDraft {
  const g = rng.pick(GAPS);
  return {
    prompt: `Choisis le mot espagnol qui veut dire « ${g.fr} » dans la phrase.`,
    answer: { kind: 'cloze', parts: [g.before, g.after], blanks: [listBlank(rng, g.right, g.wrong)] },
    hint: 'Pense aux mots qui ressemblent au français mais disent autre chose.',
    steps: [
      `Lis la phrase et cherche l’idée « ${g.fr} ».`,
      'Écarte les mots dont le sens ne va pas avec la scène.',
      `Choisis : **${g.right}**`,
    ],
  };
}

function relier(rng: Rng): QuestionDraft {
  const five = rng.shuffle(FRIENDS).slice(0, 5);
  return {
    prompt: `Associe à leur vrai sens : ${five.map((f) => f.word).join(', ')}. Méfie-toi des ressemblances.`,
    answer: matching(
      rng,
      five.map((f) => [f.word, f.fr] as const),
    ),
    hint: 'Commence par les mots dont tu es sûr, puis traite les autres.',
    steps: [
      'Repère chaque mot qui ressemble à un mot français.',
      'Écarte le sens français trompeur et pense à une phrase espagnole.',
      `Associe : **${five.map((f) => `${f.word} → ${f.fr}`).join(' ; ')}**`,
    ],
  };
}

const MAILS = [
  {
    who: 'Lucía',
    lines: ['Hola: tengo un constipado.', 'No voy a salir hoy.', '¡Pero el concierto fue un éxito!'],
    items: [
      ['Lucía a', 'un rhume', ['une constipation', 'une illusion']],
      ['Aujourd’hui, elle ne va pas', 'sortir', ['salir', 'monter']],
      ['Le concert a été', 'un succès', ['une sortie', 'une illusion']],
    ],
  },
  {
    who: 'Pablo',
    lines: ['Mi estación favorita es el otoño.', 'Me hace ilusión subir a la montaña.', 'El camino es largo.'],
    items: [
      ['L’automne est sa', 'saison préférée', ['station préférée', 'sortie préférée']],
      ['Il se réjouit de', 'monter sur la montagne', ['subir la montagne', 'sortir de la montagne']],
      ['Le chemin est', 'long', ['large', 'sale']],
    ],
  },
  {
    who: 'Elena',
    lines: ['Guardo las fotos en una carpeta.', 'Voy a salir con mis amigos.', 'Me hace ilusión.'],
    items: [
      ['Elle range les photos dans', 'une chemise à documents', ['une carpette', 'une station']],
      ['Avec ses amis, elle va', 'sortir', ['salir', 'monter']],
      ['Cette idée', 'lui fait très plaisir', ['est une illusion', 'est un succès']],
    ],
  },
  {
    who: 'Diego',
    lines: ['El examen fue largo.', 'Después quiero salir.', 'Mi estación favorita es el verano.'],
    items: [
      ['Son contrôle a été', 'long', ['large', 'sale']],
      ['Ensuite, il veut', 'sortir', ['salir', 'monter']],
      ['L’été est sa', 'saison préférée', ['station préférée', 'sortie préférée']],
    ],
  },
  {
    who: 'Marta',
    lines: ['Vamos a subir a la torre.', 'Llevo mi carpeta.', 'Mi dibujo fue un éxito.'],
    items: [
      ['Ils vont', 'monter à la tour', ['subir la tour', 'sortir de la tour']],
      ['Elle emporte', 'sa chemise à documents', ['sa carpette', 'sa station']],
      ['Son dessin a été', 'un succès', ['une sortie', 'une illusion']],
    ],
  },
] as const;

function courriel(rng: Rng): QuestionDraft {
  const m = rng.pick(MAILS);
  const starts = m.items.map(([start]) => start);
  return {
    prompt: `Lis le message ${de(m.who)}, puis complète le résumé en français.`,
    figure: document(`Le message ${de(m.who)}`, m.lines),
    answer: {
      kind: 'cloze',
      parts: [`${starts[0]} `, `. ${starts[1]} `, `. ${starts[2]} `, '.'],
      blanks: m.items.map(([, right, wrong]) => listBlank(rng, right, wrong)),
    },
    hint: 'Chaque phrase du message cache un mot qui ressemble au français.',
    steps: [
      'Repère dans chaque phrase le mot qui ressemble à un mot français.',
      'Remplace-le par son vrai sens, puis relis la scène.',
      `Choisis : **${m.items.map(([, right]) => right).join(' ; ')}**`,
    ],
  };
}

function fauxAmis(rng: Rng, level: Level): QuestionDraft {
  if (level === 1) return sensFauxAmi(rng);
  if (level === 2) return traduction(rng);
  if (level === 3) return motQuiManque(rng);
  if (level === 4) return relier(rng);
  return courriel(rng);
}

// ——— 3. Mots polysémiques ———

interface Sense {
  readonly fr: string;
  readonly es: string;
}
interface Word {
  readonly word: string;
  readonly senses: readonly [Sense, Sense];
}
const word = (w: string, a: readonly [string, string], b: readonly [string, string]): Word => ({
  word: w,
  senses: [
    { fr: a[0], es: a[1] },
    { fr: b[0], es: b[1] },
  ],
});

const WORDS: readonly Word[] = [
  word('muñeca', ['une poupée', 'Mi hermana juega con su muñeca.'], ['le poignet', 'Me duele la muñeca.']),
  word(
    'piso',
    ['un appartement', 'Han alquilado un piso con dos habitaciones.'],
    ['un étage', 'Vivo en el tercer piso.'],
  ),
  word('cuarto', ['une chambre, une pièce', 'Mi cuarto es pequeño.'], ['un quart d’heure', 'Son las dos y cuarto.']),
  word('banco', ['un banc', 'Nos sentamos en un banco del parque.'], ['une banque', 'Mi madre trabaja en un banco.']),
  word(
    'carta',
    ['une lettre', 'Escribo una carta a mi abuelo.'],
    ['le menu d’un restaurant', 'En el restaurante, pedimos la carta.'],
  ),
  word('estación', ['une gare', 'El tren llega a la estación.'], ['une saison', 'El otoño es una estación bonita.']),
];

const blanked = (w: Word, s: Sense) => s.es.replace(w.word, '…');
const POLY_HINT = 'Le même mot change de sens : regarde les autres mots de la phrase.';

function sensEnContexte(rng: Rng): QuestionDraft {
  const w = rng.pick(WORDS);
  const i = rng.pick([0, 1] as const);
  const sense = w.senses[i];
  const sibling = w.senses[i === 0 ? 1 : 0];
  const other = rng.pick(WORDS.filter((x) => x.word !== w.word)).senses[0];
  const { answer, traps } = options(rng, sense.fr, [
    [sibling.fr, `C’est un autre sens de « ${w.word} », mais pas dans cette phrase.`],
    [other.fr, `« ${w.word} » n’a pas ce sens.`],
  ]);
  return {
    prompt: `Lis « ${sense.es} » Choisis le sens de « ${w.word} » ici.`,
    answer,
    traps,
    hint: POLY_HINT,
    steps: [
      `Lis toute la phrase : « ${sense.es} »`,
      `Rappelle-toi que « ${w.word} » a plusieurs sens.`,
      `Garde celui qui va avec la scène : **${sense.fr}**`,
    ],
  };
}

function associerPhrases(rng: Rng): QuestionDraft {
  const [a, b] = rng.shuffle(WORDS) as [Word, Word];
  const senses = [a.senses[0], a.senses[1], b.senses[0]];
  return {
    prompt: `Associe chaque phrase au sens qu’y prend « ${a.word} » ou « ${b.word} ».`,
    answer: matching(
      rng,
      senses.map((s) => [s.es, s.fr] as const),
    ),
    hint: POLY_HINT,
    steps: [
      `Cherche « ${a.word} » et « ${b.word} » dans les phrases.`,
      'Observe les autres mots pour deviner la scène.',
      `Associe : **${senses.map((s) => `« ${s.es.replace(/\.$/, '')} » → ${s.fr}`).join(' ; ')}**`,
    ],
  };
}

function choisirMot(rng: Rng): QuestionDraft {
  const w = rng.pick(WORDS);
  const i = rng.pick([0, 1] as const);
  const sense = w.senses[i];
  const others = rng.shuffle(WORDS.filter((x) => x.word !== w.word)).slice(0, 3);
  const [before, after] = blanked(w, sense).split('…') as [string, string];
  return {
    prompt: `Choisis le mot qui complète la phrase. Indication : ${sense.fr}.`,
    answer: {
      kind: 'cloze',
      parts: [before, after],
      blanks: [
        listBlank(
          rng,
          w.word,
          others.map((o) => o.word),
        ),
      ],
    },
    hint: 'Pense aux mots qui ont deux sens très différents.',
    steps: [
      `Lis la phrase et pense à l’idée « ${sense.fr} ».`,
      'Cherche le mot espagnol qui porte aussi ce sens.',
      `Choisis : **${w.word}**`,
    ],
  };
}

function motCommun(rng: Rng): QuestionDraft {
  const w = rng.pick(WORDS);
  const [a, b] = rng.shuffle(w.senses) as [Sense, Sense];
  return {
    prompt: `Écris le mot unique qui complète les deux phrases : « ${blanked(w, a)} » et « ${blanked(w, b)} »`,
    answer: { kind: 'text', accepted: dotted(w.word) },
    traps: trapsOf(
      w.word,
      WORDS.filter((x) => x.word !== w.word).map(
        (x) => [x.word, `« ${x.word} » ne convient pas aux deux phrases à la fois.`] as const,
      ),
    ),
    hint: 'Le même mot doit avoir un sens dans la première phrase et un autre dans la seconde.',
    steps: [
      'Lis les deux phrases et imagine les deux scènes.',
      'Cherche un mot espagnol à deux sens qui marche partout.',
      `Écris : **${w.word}**`,
    ],
  };
}

const SCENES = [
  { word: 'muñeca', lines: ['—¿Qué te pasa? —Me duele la …', '—¿Y tu hermana? —Juega con su …'] },
  { word: 'piso', lines: ['—¿Dónde vives? —En el tercer …', '—Mis tíos han alquilado un … nuevo.'] },
  { word: 'cuarto', lines: ['—¿Qué hora es? —Son las dos y …', '—Voy a ordenar mi …'] },
  { word: 'banco', lines: ['—Mi padre trabaja en un …', '—Yo le espero sentado en un … del parque.'] },
  { word: 'carta', lines: ['—He recibido una … de mi prima.', '—En el restaurante, el camarero trae la …'] },
  { word: 'estación', lines: ['—El invierno es una … fría.', '—Te espero en la … del tren.'] },
] as const;

function dialogue(rng: Rng): QuestionDraft {
  const s = rng.pick(SCENES);
  return {
    prompt: 'Lis le dialogue. Écris le mot unique qui manque dans les deux répliques.',
    figure: document('Dialogue', s.lines),
    answer: { kind: 'text', accepted: dotted(s.word) },
    traps: trapsOf(
      s.word,
      WORDS.filter((x) => x.word !== s.word).map(
        (x) => [x.word, `« ${x.word} » ne convient pas aux deux répliques à la fois.`] as const,
      ),
    ),
    hint: 'Les deux scènes sont différentes, mais le mot est le même.',
    steps: [
      'Lis chaque réplique et imagine la scène.',
      'Cherche un mot à deux sens qui complète les deux.',
      `Écris : **${s.word}**`,
    ],
  };
}

function polysemie(rng: Rng, level: Level): QuestionDraft {
  if (level === 1) return sensEnContexte(rng);
  if (level === 2) return associerPhrases(rng);
  if (level === 3) return choisirMot(rng);
  if (level === 4) return motCommun(rng);
  return dialogue(rng);
}

// ——— 4. Lo + adjectif ———

interface Adjective {
  readonly ms: string;
  readonly fem: string;
  readonly plural: string;
  /** « ce qui est… » */
  readonly fr: string;
}
const adjective = (ms: string, fem: string, plural: string, fr: string): Adjective => ({ ms, fem, plural, fr });

const ADJECTIVES: readonly Adjective[] = [
  adjective('bueno', 'buena', 'buenos', 'bien'),
  adjective('malo', 'mala', 'malos', 'mauvais'),
  adjective('divertido', 'divertida', 'divertidos', 'amusant'),
  adjective('bonito', 'bonita', 'bonitos', 'joli'),
  adjective('curioso', 'curiosa', 'curiosos', 'curieux'),
  adjective('raro', 'rara', 'raros', 'bizarre'),
  adjective('interesante', 'interesante', 'interesantes', 'intéressant'),
  adjective('importante', 'importante', 'importantes', 'important'),
];

const lo = (a: Adjective) => `lo ${a.ms}`;
const LO_HINT = 'Tu parles d’une idée, pas d’une personne ou d’un objet précis.';
const loSteps = (a: Adjective): string[] => [
  `Repère l’idée à dire : « ce qui est ${a.fr} ».`,
  'Place « lo » devant l’adjectif au masculin singulier.',
  `Réponse : **${lo(a)}**. Retiens que « lo » désigne une idée.`,
];

function sensLo(rng: Rng): QuestionDraft {
  const a = rng.pick(ADJECTIVES);
  const right = `ce qui est ${a.fr}`;
  const { answer, traps } = options(rng, right, [
    [`il est ${a.fr}`, '« Il est » demanderait un verbe : « es ».'],
    [`un garçon ${a.fr}`, 'Pour un garçon, on ne met pas « lo » : « lo » désigne une idée.'],
  ]);
  return {
    prompt: `Choisis le sens de « ${lo(a)} ».`,
    answer,
    traps,
    hint: LO_HINT,
    steps: [
      `Repère « lo » devant « ${a.ms} » (${a.fr}).`,
      'Traduis « lo » + adjectif par « ce qui est… ».',
      `Choisis : **${right}**`,
    ],
  };
}

const TOPICS = [
  { es: 'de las vacaciones', after: 'es el horario.' },
  { es: 'de la fiesta', after: 'es la música.' },
  { es: 'del viaje', after: 'es el paisaje.' },
  { es: 'de las clases', after: 'es el horario.' },
  { es: 'de esta ciudad', after: 'son los parques.' },
] as const;

function choisirLo(rng: Rng): QuestionDraft {
  const a = rng.pick(ADJECTIVES);
  const t = rng.pick(TOPICS.slice(0, 4));
  const right = `Lo ${a.ms}`;
  const { answer, traps } = options(rng, right, [
    [`La ${a.fem}`, '« la » s’accorde avec un nom féminin : ici, aucun nom n’est désigné.'],
    [`Los ${a.plural}`, '« los » désigne plusieurs personnes ou objets, pas une idée.'],
    [`Lo ${a.plural}`, 'Après « lo », l’adjectif reste au masculin singulier.'],
  ]);
  return {
    prompt: `Choisis le début de la phrase (idée : « ce qui est ${a.fr} ») : « … ${t.es} ${t.after} »`,
    answer,
    traps,
    hint: LO_HINT,
    steps: loSteps(a),
  };
}

function ecrireLo(rng: Rng): QuestionDraft {
  const a = rng.pick(ADJECTIVES);
  return {
    prompt: `Écris « ce qui est ${a.fr} » en deux mots, avec l’adjectif « ${a.ms} ».`,
    answer: { kind: 'text', accepted: dotted(lo(a)) },
    traps: trapsOf(lo(a), [
      [`el ${a.ms}`, '« el » désigne une personne ou un objet. Pour une idée, emploie « lo ».'],
      [`la ${a.fem}`, '« la » demande un nom féminin. Pour une idée, emploie « lo ».'],
    ]),
    hint: LO_HINT,
    steps: loSteps(a),
  };
}

/** Piège : un nom féminin ou pluriel suit « de », l'adjectif ne s'accorde pas avec lui. Et « mejor », « peor ». */
const HARDER = [
  { fr: 'le meilleur', word: 'mejor', rest: 'de las vacaciones es la playa.', wrong: 'las mejores' },
  { fr: 'le meilleur', word: 'mejor', rest: 'de la fiesta fue el baile.', wrong: 'la mejor' },
  { fr: 'le pire', word: 'peor', rest: 'del viaje fue la lluvia.', wrong: 'la peor' },
  { fr: 'le pire', word: 'peor', rest: 'de las clases son los exámenes.', wrong: 'los peores' },
  { fr: 'ce qui est beau', word: 'bonito', rest: 'de las montañas es el silencio.', wrong: 'las bonitas' },
  { fr: 'ce qui est curieux', word: 'curioso', rest: 'de estas casas es el color.', wrong: 'las curiosas' },
  { fr: 'ce qui est amusant', word: 'divertido', rest: 'de las fiestas es bailar.', wrong: 'las divertidas' },
  { fr: 'ce qui est mauvais', word: 'malo', rest: 'de la ciudad es el ruido.', wrong: 'la mala' },
] as const;

function loPiege(rng: Rng): QuestionDraft {
  const h = rng.pick(HARDER);
  const right = `lo ${h.word}`;
  const irregular = h.word === 'mejor' || h.word === 'peor';
  const clue = irregular ? `« ${h.fr} »` : `« ${h.fr} », avec l’adjectif « ${h.word} »`;
  return {
    prompt: `Écris les deux mots qui manquent (${clue}) : « … ${h.rest} »`,
    answer: { kind: 'text', accepted: dotted(right) },
    traps: trapsOf(right, [
      [h.wrong, 'N’accorde pas avec le nom qui suit « de » : tu parles d’une idée, avec « lo ».'],
      [`el ${h.word}`, '« el » désigne une personne ou un objet précis. Ici, c’est une idée.'],
    ]),
    hint: 'Le nom placé après « de » ne commande pas l’accord.',
    steps: [
      irregular ? `Retiens que « ${h.fr} » se dit « ${h.word} ».` : `Repère l’idée demandée : « ${h.fr} ».`,
      'Oublie le genre et le nombre du nom placé après « de ».',
      `Écris « lo » et l’adjectif : **${right}**`,
    ],
  };
}

/** L'adjectif se lit dans le texte, accordé : il faut le remettre au masculin singulier. */
const OPINIONS = [
  {
    who: 'Clara',
    title: 'mi pueblo',
    lines: ['Los parques de mi pueblo son muy bonitos.', 'Las motos del sábado son muy malas.'],
    items: [
      ['bonito', 'son los parques'],
      ['malo', 'son las motos'],
    ],
  },
  {
    who: 'Javier',
    title: 'el viaje',
    lines: ['En el viaje vimos unas casas muy raras.', 'Las noches con música fueron divertidas.'],
    items: [
      ['raro', 'fueron las casas'],
      ['divertido', 'fueron las noches'],
    ],
  },
  {
    who: 'Inés',
    title: 'mis clases',
    lines: ['En clase leemos historias muy interesantes.', 'Las reglas del equipo son importantes.'],
    items: [
      ['interesante', 'son las historias'],
      ['importante', 'son las reglas'],
    ],
  },
  {
    who: 'Antonio',
    title: 'las vacaciones',
    lines: ['Las siestas del verano son muy buenas.', 'Mis maletas son muy malas: se rompen.'],
    items: [
      ['bueno', 'son las siestas'],
      ['malo', 'son las maletas'],
    ],
  },
  {
    who: 'Marta',
    title: 'la fiesta',
    lines: ['En la fiesta hay bailes muy divertidos.', 'La comida es muy buena.'],
    items: [
      ['divertido', 'son los bailes'],
      ['bueno', 'es la comida'],
    ],
  },
  {
    who: 'Diego',
    title: 'el museo',
    lines: ['En el museo hay cuadros muy bonitos.', 'Las explicaciones son curiosas.'],
    items: [
      ['bonito', 'son los cuadros'],
      ['curioso', 'son las explicaciones'],
    ],
  },
] as const;

function avis(rng: Rng): QuestionDraft {
  const o = rng.pick(OPINIONS);
  const forms = o.items.map(([adj]) => `lo ${adj}`);
  return {
    prompt: `Lis le texte ${de(o.who)} sur « ${o.title} ». Résume son avis : dans chaque trou, écris « lo » + l’adjectif que le texte emploie pour la chose citée.`,
    figure: document(o.title, o.lines),
    answer: {
      kind: 'cloze',
      parts: ['Para mí, ', ` ${o.items[0][1]}, y `, ` ${o.items[1][1]}.`],
      blanks: blanks(forms),
    },
    hint: 'Dans le texte, l’adjectif s’accorde avec un nom. Après « lo », que devient-il ?',
    steps: [
      'Retrouve dans le texte la chose citée après chaque trou, puis son adjectif.',
      'Mets cet adjectif au masculin singulier et ajoute « lo » devant.',
      `Écris : **${forms.join(' ; ')}**`,
    ],
  };
}

function loAdjectif(rng: Rng, level: Level): QuestionDraft {
  if (level === 1) return sensLo(rng);
  if (level === 2) return choisirLo(rng);
  if (level === 3) return ecrireLo(rng);
  if (level === 4) return loPiege(rng);
  return avis(rng);
}

// ——— Notions ———

const PROGRAMME =
  'Programme du cycle 4 (2020), en vigueur en 3e ; programme d’espagnol du collège (arrêté du 5 mai 2025, annexe 9), classe de 3e';
const COMMON = ['cycle4-2020', 'espagnol-college-2025', 'lv-college-2025'];

const diminutifsSkill: Skill = {
  id: 'e3-diminutifs',
  title: 'Les diminutifs en -ito et -illo',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Un **diminutif** dit « petit » ou montre de l’affection.',
      'Ajoute le **suffixe** -ito ou -illo : niño → niñito, niña → niñita.',
      'Certains mots allongent le suffixe : « pie » donne « piececito ».',
    ],
    source: `${PROGRAMME} — Diminutifs et suffixes -ito, -illo.`,
    sources: [...COMMON, 'rae-dle-suf-ito', 'rae-dle-suf-illo'],
  },
  sens: [
    {
      type: 'savais-tu',
      text: 'Le suffixe « -ito » peut dire la petite taille, mais aussi l’affection.',
      source: 'rae-dle-suf-ito',
      citation: 'Tiene valor diminutivo o afectivo.',
    },
  ],
  generate: diminutifs,
};

const fauxAmisSkill: Skill = {
  id: 'e3-faux-amis',
  title: 'Les faux amis',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Un **faux ami** ressemble à un mot français mais change de sens.',
      'Exemple : « subir » veut dire monter, et non endurer.',
    ],
    source: `${PROGRAMME} — Faux-amis (la estación, hacer ilusión).`,
    sources: [
      ...COMMON,
      ...['exito', 'constipado', 'largo', 'carpeta', 'subir', 'sens-salir', 'estacion', 'ilusion'].map(
        (id) => `rae-dle-${id}`,
      ),
    ],
  },
  sens: [
    {
      type: 'savais-tu',
      text: 'En espagnol, « un constipado » désigne un rhume.',
      source: 'rae-dle-constipado',
      citation: 'catarro',
    },
  ],
  generate: fauxAmis,
};

const polysemieSkill: Skill = {
  id: 'e3-mots-polysemiques',
  title: 'Les mots à plusieurs sens',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Un **mot polysémique** a plusieurs sens.',
      'La phrase t’aide à choisir : « sierra » est une scie ou une chaîne de montagnes.',
    ],
    source: `${PROGRAMME} — Mots polysémiques (la muñeca, el piso, el cuarto).`,
    sources: [
      ...COMMON,
      ...['muneco', 'piso', 'cuarto', 'banco', 'carta', 'estacion', 'sierra'].map((id) => `rae-dle-${id}`),
    ],
  },
  sens: [
    {
      type: 'savais-tu',
      text: 'En espagnol, « muñeca » peut désigner une partie du corps : le poignet.',
      source: 'rae-dle-muneco',
      citation: 'Parte del cuerpo humano en donde se articula la mano con el antebrazo.',
    },
  ],
  generate: polysemie,
};

const loSkill: Skill = {
  id: 'e3-lo-adjectif',
  title: 'Lo + adjectif',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'L’**article neutre** « lo » devant un **adjectif** désigne une idée : « lo bueno », ce qui est bien.',
      'L’adjectif reste au masculin singulier, même avant « de las vacaciones ».',
    ],
    source: `${PROGRAMME} — La substantivation de l’adjectif avec lo.`,
    sources: [...COMMON, 'rae-dle-art-el', 'cervantes-pcic-neutro-lo'],
  },
  sens: [
    {
      type: 'usage',
      text: 'Pour donner ton avis, tu peux commencer par « Lo bueno de estar aquí… ».',
      source: 'rae-dle-art-el',
      citation: 'Lo bueno de estar aquí.',
    },
  ],
  generate: loAdjectif,
};

export const GROUPE_NOMINAL_3E_SKILLS: readonly Skill[] = [diminutifsSkill, fauxAmisSkill, polysemieSkill, loSkill];

export const GROUPE_NOMINAL_3E_CHAPTER: Chapter = {
  id: 'e3-groupe-nominal',
  subject: 'espagnol',
  grade: '3e',
  domain: 'langue',
  title: 'Le groupe nominal',
  skills: GROUPE_NOMINAL_3E_SKILLS,
};
