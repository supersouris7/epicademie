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
        'Demande-toi si cet animal peut fabriquer sa matière sans manger.',
        'Rappelle-toi qu’un animal se nourrit d’autres êtres vivants.',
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
      'Observe qu’un végétal a de la lumière, de l’eau et de l’air.',
      'Rappelle-toi qu’il produit lui-même sa matière avec ces ressources.',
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
      pas: ['Repère qui mange qui dans le texte.', 'Cherche ensuite celui qui produit sans manger personne.'],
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
    pas: ['Sépare les animaux des végétaux dans la liste.', 'Garde celui qui n’a pas besoin de manger.'],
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
      pas: ['Repère le végétal, qui commence la chaîne.', 'Ajoute ensuite chaque mangeur après sa nourriture.'],
    });
  }
  if (t === 1) {
    const p = rng.pick(CHAINES).base;
    return ecrit({
      prompt: `Dans une chaîne alimentaire, ${p.nom} fabrique sa matière à la base. Écris le nom de ce rôle.`,
      accepte: ecritures(
        'producteur primaire',
        'un producteur primaire',
        'le producteur primaire',
        'producteurs primaires',
        'producteur',
        'un producteur',
        'le producteur',
      ),
      faux: [
        ['consommateur', 'Un consommateur mange d’autres êtres vivants : ce végétal ne mange personne.'],
        ['décomposeur', 'Un décomposeur transforme des restes d’êtres morts.'],
      ],
      hint: 'Le végétal est le premier à fabriquer de la matière.',
      pas: ['Pense à ce que le végétal fabrique.', 'Cherche le mot du mémo qui nomme sa place.'],
    });
  }
  const c = rng.pick(CHAINES);
  return trous({
    prompt: `Complète la phrase sur ${c.base.nom}.`,
    parts: [`${maj(c.base.nom)} fabrique de la matière `, ' à partir de matière ', '.'],
    trous: [ecritures('organique', 'végétale'), ecritures('minérale')],
    hint: 'L’une vient des êtres vivants, l’autre non.',
    pas: [
      'Rappelle-toi les deux sortes de matière du mémo.',
      'Place d’abord celle que le végétal fabrique, puis celle qu’il utilise.',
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
    const c = rng.pick(CHAINES);
    const [x = '', y = ''] = c.suite;
    const lignes = rng.shuffle([...phrases(c), `${maj(c.base.nom)} pousse avec de l’eau et de la lumière.`]);
    return ecrit({
      prompt: `${lignes.join(' ')} Écris le nom du producteur primaire.`,
      accepte: c.base.accepte,
      faux: [x, y].map((n): Faux => [n, `${maj(n)} mange un autre être vivant : ce n’est pas le départ.`]),
      hint: 'Cherche celui qui ne mange personne.',
      pas: ['Relève tous ceux qui mangent un autre être vivant.', 'Garde celui qui fabrique sa matière sans manger.'],
    });
  }
  if (t === 1) {
    const chaine = rng.pick(LONGUES);
    const paires = chaine.map((n, i): [string, string] => [n, i === 0 ? PRODUCTION : repas(chaine[i - 1] ?? '')]);
    return associer(rng, {
      prompt: `Associe chaque être vivant à l’origine de sa matière, dans cette chaîne : ${rng.shuffle(chaine).join(', ')}.`,
      paires,
      hint: 'Trouve d’abord le végétal, puis son mangeur.',
      pas: ['Commence par le végétal, au départ de la chaîne.', 'Relie ensuite chaque animal à ce qu’il mange.'],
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
      'Compare comment le végétal et l’animal obtiennent leur matière.',
      'Cherche la raison liée à la fabrication de matière.',
    ],
  });
};

/** Chaînes dont le premier mangeur est un petit animal : les masses du relevé restent réalistes. */
const PETITS: readonly Chaine[] = CHAINES.filter((c) => /chenille|criquet|escargot/.test(c.suite[0] ?? ''));

const niveau5 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(PETITS);
  const [a = '', b = ''] = c.suite;
  const depart = rng.pick([2, 3, 4]);
  const fin = depart + rng.pick([3, 4, 5, 6]);
  const mange = rng.pick([20, 24, 28]);
  const figure = document('Relevé d’élevage et de terrain (inventé)', [
    `Chaîne observée : ${c.base.nom}, puis ${a}, puis ${b}.`,
    `${maj(a)} pèse ${depart} g au début de la semaine.`,
    `Pendant la semaine, cet animal mange ${mange} g de ce végétal.`,
    `À la fin de la semaine, cet animal pèse ${fin} g.`,
  ]);
  const sujet = `Lis le relevé : ${a}, ${depart} g puis ${fin} g, après ${mange} g mangés.`;
  const t = rng.int(0, 3);
  if (t === 0)
    return compter({
      prompt: `${sujet} Calcule la masse gagnée par cet animal.`,
      figure,
      valeur: fin - depart,
      unite: 'g',
      faux: [
        [fin, 'C’est la masse finale : soustrais la masse de départ.'],
        [mange, 'C’est la nourriture mangée : elle n’est pas toute ajoutée au corps.'],
        [fin + depart, 'Pour trouver le gain, on soustrait.'],
      ],
      hint: 'Compare le début et la fin.',
      pas: ['Lis la masse au début et à la fin.', 'Soustrais la masse du début à celle de la fin.'],
    });
  if (t === 1)
    return qcm(rng, {
      prompt: `${sujet} D’où vient surtout la matière gagnée ?`,
      figure,
      bon: 'de la nourriture prise à un autre être vivant',
      faux: [
        ['de la lumière reçue par l’animal', 'Un animal ne fabrique pas sa matière avec la lumière.'],
        ['de rien : elle apparaît seule', 'De la matière ne vient pas de rien.'],
        ['de l’animal qui le mange ensuite', 'Le mangeur ne donne pas de matière à sa proie.'],
      ],
      hint: 'Que fait cet animal pendant la semaine ?',
      pas: ['Cherche dans le relevé ce que l’animal a fait.', 'Relie ce repas à la masse qu’il a gagnée.'],
    });
  if (t === 2)
    return qcm(rng, {
      prompt: `${sujet} On retire du terrain ce végétal : ${c.base.nom}. Qui perd d’abord sa nourriture ?`,
      figure,
      bon: a,
      faux: [
        [b, `${maj(b)} mange ${a} : il est touché ensuite, pas en premier.`],
        ['personne', 'Quelqu’un mange ce végétal : relis la chaîne.'],
      ],
      hint: 'Qui mange directement le végétal ?',
      pas: ['Repère qui mange le végétal dans la chaîne.', 'Choisis l’être vivant directement privé de nourriture.'],
    });
  return qcm(rng, {
    prompt: `${sujet} ${maj(b)} ne mange pas de végétal ici. Pourquoi cet animal dépend-il quand même du végétal ?`,
    figure,
    bon: 'il mange un animal qui a grandi en mangeant ce végétal',
    faux: [
      ['il fabrique lui-même sa matière avec la lumière', 'Un animal ne fabrique pas sa matière ainsi.'],
      ['il n’a besoin d’aucune matière', 'Tout être vivant a besoin de matière pour grandir.'],
      ['le végétal le mange', 'Un végétal ne mange pas d’animaux.'],
    ],
    hint: 'Pense au tout début de la chaîne.',
    pas: ['Suis la chaîne à l’envers depuis cet animal.', 'Cherche qui fabrique la matière au départ.'],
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
