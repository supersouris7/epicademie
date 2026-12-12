import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import {
  associer,
  compter,
  document,
  ecrit,
  ecritures,
  notion,
  qcm,
  ranger,
  trous,
  type Faux,
} from './nutrition-6e-kit.ts';
import { maj } from './outils.ts';

// ——— Origine de la matière des êtres vivants : production primaire et nourriture (6e) ———

/** Végétal à la base d'une chaîne : nom, article et écritures acceptées. */
interface Plante {
  readonly nom: string;
  readonly accepte: readonly string[];
}

const plante = (nom: string, mot: string, ...formes: readonly string[]): Plante => ({
  nom,
  accepte: ecritures(mot, nom, ...formes),
});

const HERBE = plante('l’herbe', 'herbe', 'de l’herbe', 'une herbe', 'les herbes');
const SALADE = plante('la salade', 'salade', 'une salade', 'les salades');
const BLE = plante('le blé', 'blé', 'un blé', 'du blé');
const CHENE = plante('le chêne', 'chêne', 'un chêne', 'les chênes', 'les feuilles du chêne');
const TREFLE = plante('le trèfle', 'trèfle', 'un trèfle', 'du trèfle');
const ORTIE = plante('l’ortie', 'ortie', 'une ortie', 'les orties');

/** Chaînes inventées pour l'exercice : végétal, puis qui le mange, puis qui mange ce dernier. */
interface Chaine {
  readonly base: Plante;
  readonly suite: readonly string[];
}

const CHAINES: readonly Chaine[] = [
  { base: HERBE, suite: ['le lapin', 'le renard'] },
  { base: SALADE, suite: ['l’escargot', 'le hérisson'] },
  { base: BLE, suite: ['le mulot', 'la chouette'] },
  { base: CHENE, suite: ['la chenille', 'la mésange'] },
  { base: TREFLE, suite: ['le criquet', 'la grenouille'] },
  { base: ORTIE, suite: ['la chenille', 'le crapaud'] },
];

/** « mange le lapin », « mange les feuilles du chêne ». */
const repas = (nom: string) => `mange ${nom === 'le chêne' ? 'les feuilles du chêne' : nom}`;
const PRODUCTION = 'fabrique sa matière sans manger';

/** Écritures acceptées du rôle du végétal à la base d'une chaîne. */
const ROLE = ecritures(
  'producteur primaire',
  'un producteur primaire',
  'le producteur primaire',
  'producteurs primaires',
  'productrice primaire',
  'une productrice primaire',
  'la productrice primaire',
  'production primaire',
  'la production primaire',
  'producteur',
  'un producteur',
  'le producteur',
);

const phrases = (c: Chaine) => {
  const [a = '', b = ''] = c.suite;
  return [`${maj(a)} ${repas(c.base.nom)}.`, `${maj(b)} ${repas(a)}.`];
};

const ANIMAUX = [
  'Un lapin',
  'Un escargot',
  'Un mulot',
  'Une mésange',
  'Une grenouille',
  'Un hérisson',
  'Un renard',
  'Une chenille',
] as const;

const niveau1 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const animal = rng.pick(ANIMAUX);
    return qcm(rng, {
      prompt: `${animal} grandit. D’où vient la matière ajoutée à son corps ? Choisis.`,
      bon: 'des êtres vivants qu’il mange',
      faux: [
        ['de la lumière et de l’air seulement', 'C’est ce qui sert à un végétal. Un animal doit manger.'],
        ['de nulle part : elle apparaît seule', 'De la matière ne vient pas de rien : l’animal doit manger.'],
      ],
      hint: 'Pense à ce que fait un animal pour grandir.',
      pas: [
        'Retiens : un animal ne fabrique pas sa matière avec la lumière.',
        'Retiens : il produit sa matière grâce aux êtres vivants qu’il mange.',
      ],
    });
  }
  const p = rng.pick(CHAINES).base;
  return qcm(rng, {
    prompt: `Voici un végétal qui grandit : ${p.nom}. D’où vient sa matière ? Choisis.`,
    bon: 'il la fabrique avec de l’eau, des sels minéraux, un gaz et de la lumière',
    faux: [
      ['il mange des animaux', 'Un végétal ne mange pas d’animaux : il produit sa matière.'],
      ['il mange d’autres végétaux', 'Ce sont des animaux qui mangent des végétaux.'],
    ],
    hint: 'Un végétal ne mange pas.',
    pas: [
      'Retiens : un végétal ne mange pas, il fabrique lui-même sa matière.',
      'Retiens : il utilise pour cela de l’eau, des sels minéraux, un gaz et la lumière.',
    ],
  });
};

const niveau2 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CHAINES);
  const [a = '', b = ''] = c.suite;
  if (rng.int(0, 1) === 0) {
    return associer(rng, {
      prompt: `${phrases(c).join(' ')} Associe chaque être vivant à l’origine de sa matière.`,
      paires: [
        [c.base.nom, PRODUCTION],
        [a, repas(c.base.nom)],
        [b, repas(a)],
      ],
      hint: 'Un seul des trois ne mange personne.',
      pas: [
        `Retiens : ${c.base.nom} est un végétal, qui fabrique sa matière sans manger.`,
        'Retiens : chaque animal tire sa matière de ce qu’il mange.',
      ],
    });
  }
  const autres = rng.shuffle(CHAINES.filter((x) => x !== c)).slice(0, 1);
  const animaux = [...c.suite, ...autres.flatMap((x) => x.suite.slice(0, 1))].filter((n, i, l) => l.indexOf(n) === i);
  const faux = [...animaux, 'la fouine'].slice(0, 3);
  return qcm(rng, {
    prompt: `Quel être vivant produit sa matière à partir de matière minérale ? Choisis.`,
    bon: c.base.nom,
    faux: faux.map((n): Faux => [
      n,
      `${maj(n)} est un animal : il produit sa matière en mangeant d’autres êtres vivants.`,
    ]),
    hint: 'Cherche le végétal.',
    pas: [
      `Retiens : ${c.base.nom} est un végétal, capable d’utiliser la matière minérale.`,
      'Compare : les animaux, eux, doivent manger d’autres êtres vivants.',
    ],
  });
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    const c = rng.pick(CHAINES);
    return ranger(rng, {
      prompt: `${rng.shuffle(phrases(c)).join(' ')} Range la chaîne alimentaire en partant du végétal.`,
      enOrdre: [c.base.nom, ...c.suite],
      hint: 'Le premier de la chaîne ne mange personne.',
      pas: [
        `Retiens : la chaîne commence par ${c.base.nom}, qui fabrique sa matière sans manger.`,
        'Place ensuite chaque animal après sa nourriture, car sa matière en vient.',
      ],
    });
  }
  if (t === 1) {
    const p = rng.pick(CHAINES).base;
    return ecrit({
      prompt: `Dans une chaîne alimentaire, ${p.nom} fabrique sa matière à la base. Écris le nom de ce rôle.`,
      accepte: ROLE,
      faux: [
        ['consommateur', 'Un consommateur mange d’autres êtres vivants : ce végétal ne mange personne.'],
        ['décomposeur', 'Un décomposeur transforme des restes d’êtres morts.'],
      ],
      hint: 'Le végétal est le premier à fabriquer de la matière.',
      pas: [
        'Retiens : ce végétal produit de la matière sans manger personne.',
        'Retiens : il le fait au départ de la chaîne, d’où le mot « primaire ».',
      ],
    });
  }
  const c = rng.pick(CHAINES);
  return trous({
    prompt: `Complète la phrase sur ${c.base.nom}.`,
    parts: [`${maj(c.base.nom)} fabrique de la matière `, ' à partir de matière ', '.'],
    trous: [ecritures('organique', 'végétale'), ecritures('minérale')],
    hint: 'L’une vient des êtres vivants, l’autre non.',
    pas: [
      'Retiens : la matière organique est fabriquée par les êtres vivants, comme ce végétal.',
      'Retiens : l’eau et les sels minéraux qu’il utilise sont de la matière minérale.',
    ],
  });
};

/** Chaînes à cinq maillons, inventées pour l'exercice. */
const LONGUES: readonly (readonly string[])[] = [
  ['le blé', 'le criquet', 'la grenouille', 'la couleuvre', 'la buse'],
  ['le trèfle', 'le criquet', 'le lézard', 'la couleuvre', 'la buse'],
  ['l’herbe', 'la sauterelle', 'la grenouille', 'la couleuvre', 'le héron'],
  ['le chêne', 'la chenille', 'la mésange', 'la belette', 'le renard'],
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    const chaine = rng.pick(LONGUES);
    const [, ...mangeurs] = chaine;
    const lignes = rng.shuffle(mangeurs.map((n, i) => `${maj(n)} ${repas(chaine[i] ?? '')}.`));
    return ecrit({
      prompt: `${lignes.join(' ')} Écris le rôle de celui qui ne mange personne dans cette chaîne.`,
      accepte: ROLE,
      faux: [
        ...mangeurs.map((n): Faux => [
          n,
          `${maj(n)} mange un autre être vivant : ce n’est pas lui qui produit la matière au départ.`,
        ]),
        ['consommateur', 'Un consommateur mange d’autres êtres vivants.'],
        ['décomposeur', 'Un décomposeur transforme des restes d’êtres morts.'],
      ],
      hint: 'Cherche le seul être de la chaîne qui ne mange personne.',
      pas: [
        'Observe : chaque animal cité mange un autre être vivant.',
        'Retiens : seul le végétal fabrique sa matière sans manger, au départ de la chaîne.',
      ],
    });
  }
  if (t === 1) {
    const chaine = rng.pick(LONGUES);
    const paires = chaine.map((n, i): [string, string] => [n, i === 0 ? PRODUCTION : repas(chaine[i - 1] ?? '')]);
    return associer(rng, {
      prompt: `Associe chaque être vivant à l’origine de sa matière, dans cette chaîne : ${rng.shuffle(chaine).join(', ')}.`,
      paires,
      hint: 'Trouve d’abord le végétal, puis son mangeur.',
      pas: [
        `Retiens : ${chaine[0]} est un végétal, qui fabrique sa matière sans manger.`,
        'Retiens : chaque animal produit sa matière avec ce qu’il mange.',
      ],
    });
  }
  const c = rng.pick(CHAINES);
  const [a = ''] = c.suite;
  return qcm(rng, {
    prompt: `Chaîne : ${c.base.nom}, puis ${a}. Pourquoi ce végétal est-il à la base ? Choisis.`,
    bon: 'ce végétal produit sa matière sans manger d’autres êtres vivants',
    faux: [
      ['ce végétal est le plus grand de la chaîne', 'La taille ne dit pas qui commence une chaîne.'],
      ['ce végétal mange les animaux les plus petits', 'Un végétal ne mange pas d’animaux.'],
      ['les animaux fabriquent sa matière à sa place', 'C’est le végétal qui fabrique sa propre matière.'],
    ],
    hint: 'Pense à l’origine de sa matière.',
    pas: [
      'Retiens : ce végétal fabrique sa matière avec de la matière minérale.',
      'Compare : les animaux, eux, doivent manger d’autres êtres vivants.',
    ],
  });
};

/** Élevages d’escargots inventés (masses réalistes) : végétal donné, animal, puis qui mange cet animal. */
const ELEVAGES = [
  { base: SALADE, a: 'l’escargot', b: 'le hérisson' },
  { base: ORTIE, a: 'l’escargot', b: 'le crapaud' },
] as const;

const niveau5 = (rng: Rng): QuestionDraft => {
  const e = rng.pick(ELEVAGES);
  const { a, b } = e;
  const vegetal = e.base.nom;
  const depart = rng.pick([8, 9, 10]);
  const fin = depart + rng.pick([2, 3, 4]);
  const mange = rng.pick([20, 24, 28]);
  const temoin = depart - rng.pick([1, 2]);
  const figure = document('Relevé d’élevage et de terrain (inventé)', [
    `Chaîne observée : ${vegetal}, puis ${a}, puis ${b}.`,
    `Deux animaux semblables restent à la lumière pendant une semaine, avec de l’eau.`,
    `Animal 1 : ${depart} g au début, ${fin} g à la fin ; il a mangé ${mange} g de végétal.`,
    `Animal 2 : ${depart} g au début, ${temoin} g à la fin ; il n’a rien mangé.`,
  ]);
  const sujet = `Animal 1 : ${depart} g puis ${fin} g, avec ${mange} g mangés. Animal 2 : ${depart} g puis ${temoin} g, sans manger.`;
  const t = rng.int(0, 3);
  if (t === 0)
    return compter({
      prompt: `${sujet} Quelle masse de nourriture de l’animal 1 ne se retrouve pas dans la masse gagnée ?`,
      figure,
      valeur: mange - (fin - depart),
      unite: 'g',
      faux: [
        [fin - depart, 'C’est la masse gagnée : retire-la de la masse mangée.'],
        [mange, 'C’est toute la nourriture : une partie se retrouve dans la masse gagnée.'],
        [mange + (fin - depart), 'Pour trouver ce qui reste, on soustrait.'],
      ],
      hint: 'Compare ce qui est mangé avec ce qui est gagné.',
      pas: [
        'Calcule la masse gagnée, puis retire-la de la masse mangée.',
        'Retiens : ici, toute la nourriture mangée n’est pas ajoutée au corps.',
      ],
    });
  if (t === 1)
    return qcm(rng, {
      prompt: `${sujet} Les deux sont à la lumière. Que montre cette comparaison ?`,
      figure,
      bon: 'la lumière ne suffit pas : ici, il faut manger pour gagner de la matière',
      faux: [
        ['la lumière suffit à l’animal pour grandir', 'L’animal 2 a de la lumière, mais sa masse n’augmente pas.'],
        ['manger fait perdre de la matière', 'L’animal 1 a mangé et sa masse a augmenté.'],
        ['la nourriture ne change rien', 'Les deux animaux n’évoluent pas de la même façon.'],
      ],
      hint: 'Cherche la seule différence entre les deux animaux.',
      pas: [
        'Observe : seule la nourriture change, et seul l’animal nourri gagne de la masse.',
        'Retiens : un animal produit sa matière avec ce qu’il mange.',
      ],
    });
  if (t === 2)
    return qcm(rng, {
      prompt: `Sur le terrain, ${b} mange ${a}, qui mange ${vegetal}. Si ce végétal disparaît, quelle suite est logique ?`,
      figure,
      bon: `${a} manque de nourriture, puis ${b} risque d’en manquer`,
      faux: [
        [`seul ${a} est concerné`, `${maj(b)} mange ${a} : il dépend aussi du végétal.`],
        [`${b} manque de nourriture, mais pas ${a}`, `C’est ${a} qui mange directement le végétal.`],
        ['les animaux fabriquent leur matière avec la lumière', 'Un animal produit sa matière en mangeant.'],
      ],
      hint: 'Suis la chaîne depuis son départ.',
      pas: [
        `Retiens : le dernier mangeur tire sa matière de ${a}, nourri par le végétal.`,
        'Suis la chaîne dans l’ordre, du végétal jusqu’au dernier animal.',
      ],
    });
  return qcm(rng, {
    prompt: `Sur le terrain, ${b} mange ${a}, qui mange ${vegetal}. D’où vient, au départ, la matière de ce dernier mangeur ?`,
    figure,
    bon: `de la matière fabriquée par ${vegetal}`,
    faux: [
      [`de la lumière reçue par ${b}`, 'Un animal ne fabrique pas sa matière avec la lumière.'],
      [`de la matière que ${a} fabrique sans manger`, `${maj(a)} doit manger pour produire sa matière.`],
      ['de nulle part : elle apparaît seule', 'De la matière ne vient pas de rien.'],
    ],
    hint: 'Remonte la chaîne jusqu’au bout.',
    pas: [
      `Suis la chaîne : ${b} mange ${a}, et ${a} mange le végétal.`,
      'Retiens : seul le végétal fabrique sa matière à partir de matière minérale.',
    ],
  });
};

export const origineMatiere = notion({
  id: 'v6-origine-matiere',
  title: 'L’origine de la matière des êtres vivants',
  memo: [
    'Le végétal fabrique de la **matière organique** à partir de **matière minérale** : c’est un **producteur primaire**.',
    'Un animal produit sa matière en mangeant d’autres êtres vivants.',
    'La matière d’un mangeur remonte donc, maillon après maillon, jusqu’à un végétal.',
  ],
  faits: ['production-primaire', 'animaux-matiere', 'autotrophe', 'heterotrophe', 'photosynthese'],
  version: 2,
  sens: [
    {
      type: 'savais-tu',
      text: 'La plupart des animaux utilisent de la matière produite par des végétaux ou par des animaux.',
      source: 'academie-heterotrophe',
      citation:
        'utilisent les matières organiques produites par les végétaux chlorophylliens ou par des animaux. La plupart des animaux sont hétérotrophes.',
    },
  ],
  niveaux: [niveau1, niveau2, niveau3, niveau4, niveau5],
});
