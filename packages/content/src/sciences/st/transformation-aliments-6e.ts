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

// ——— Transformer les aliments par fermentation : pain, yaourt, paramètres d'influence (6e) ———

const FERMENTES = ['du pain au levain', 'un yaourt', 'de la choucroute', 'du fromage'] as const;
const NON_FERMENTES = [
  'de l’eau pure',
  'du sel',
  'une carotte crue',
  'un œuf cru',
  'une pomme entière',
  'du sucre en poudre',
] as const;

const niveau1 = (rng: Rng): QuestionDraft => {
  const bon = rng.pick(FERMENTES);
  return qcm(rng, {
    prompt: `${rng.pick(['Choisis', 'Repère et choisis', 'Observe puis choisis'])} l’aliment obtenu grâce à une fermentation.`,
    bon,
    faux: rng
      .shuffle(NON_FERMENTES)
      .slice(0, 2)
      .map((a): Faux => [a, `Pas ici : aucun micro-organisme n’a transformé cet aliment (${a}).`]),
    hint: 'Cherche un aliment fabriqué, transformé par de tout petits êtres vivants.',
    pas: ['Regarde chaque aliment : a-t-il été transformé ?', 'Garde celui que des micro-organismes ont transformé.'],
  });
};

const DEPARTS: readonly (readonly [string, string])[] = [
  ['le pain', 'pâte de farine et d’eau'],
  ['le yaourt', 'lait avec des ferments lactiques'],
  ['la choucroute', 'chou émincé dans l’eau salée'],
  ['le fromage', 'lait caillé avec de la présure'],
];

const ROLES: readonly {
  q: string;
  bon: string;
  faux: readonly Faux[];
  hint: string;
  pas: [string, string];
}[] = [
  {
    q: 'Dans la fabrication du pain, quel rôle joue la levure ?',
    bon: 'elle fait lever la pâte',
    faux: [
      ['elle fait cuire la pâte', 'La cuisson se fait au four, pas grâce à la levure.'],
      ['elle remplace la farine', 'La pâte contient toujours de la farine.'],
      ['elle empêche la pâte de gonfler', 'C’est l’inverse : la pâte gonfle.'],
    ],
    hint: 'Pense à ce qui change dans la pâte pendant le repos.',
    pas: ['Observe une pâte au repos avec de la levure.', 'Retiens ce qui arrive à son volume.'],
  },
  {
    q: 'Dans la fabrication du yaourt, que font les ferments lactiques au lait ?',
    bon: 'ils le font cailler : il s’épaissit',
    faux: [
      ['ils le transforment en farine', 'La farine vient des céréales, pas du lait.'],
      ['ils le font bouillir', 'Bouillir dépend de la chaleur, pas des ferments.'],
      ['ils le changent en eau pure', 'Le lait devient un aliment plus épais, pas de l’eau.'],
    ],
    hint: 'Pense à ce qui change entre le lait et le yaourt.',
    pas: ['Compare du lait liquide et un yaourt.', 'Cherche le changement que les ferments provoquent.'],
  },
  {
    q: 'Qu’est-ce que la levure qui fait lever le pain ?',
    bon: 'un champignon d’une seule cellule',
    faux: [
      ['une poudre de farine très fine', 'La levure est un être vivant, pas de la farine.'],
      ['un petit animal', 'La levure n’est pas un animal.'],
      ['une graine broyée', 'La levure ne vient pas d’une graine.'],
    ],
    hint: 'La levure est vivante : à quel groupe appartient-elle ?',
    pas: ['Pense à un être vivant minuscule.', 'Rappelle-toi à quel groupe il appartient.'],
  },
];

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const trois = rng.shuffle(DEPARTS).slice(0, 3);
    return associer(rng, {
      prompt: `Associe chaque aliment à ce qui sert à le fabriquer : ${trois.map((p) => p[0]).join(' ; ')}.`,
      paires: trois,
      hint: 'Deux aliments viennent du lait : regarde le détail.',
      pas: ['Repère la matière de départ de chaque aliment.', 'Relie chaque aliment à ce qui le compose au début.'],
    });
  }
  const r = rng.pick(ROLES);
  return qcm(rng, {
    prompt: r.q,
    bon: r.bon,
    faux: r.faux,
    hint: r.hint,
    pas: r.pas,
  });
};

const FERMENTS = ecritures(
  'ferments lactiques',
  'les ferments lactiques',
  'des ferments lactiques',
  'ferment lactique',
  'ferments',
  'des ferments',
  'les ferments',
  'bactéries lactiques',
  'des bactéries lactiques',
  'les bactéries lactiques',
  'bactéries',
  'des bactéries',
  'les bactéries',
);

const SAISIES: readonly { q: string; accepte: readonly string[]; faux: readonly Faux[]; pas: [string, string] }[] = [
  {
    q: 'Écris le nom de la transformation que des micro-organismes réalisent dans la pâte ou le lait.',
    accepte: ecritures('fermentation', 'la fermentation', 'une fermentation'),
    faux: [
      ['cuisson', 'La cuisson utilise la chaleur du four, pas des micro-organismes.'],
      ['digestion', 'La digestion a lieu dans notre corps.'],
    ],
    pas: ['Pense à ce que font les micro-organismes dans l’aliment.', 'Retrouve le mot du mémo qui nomme ce travail.'],
  },
  {
    q: 'Écris le nom du champignon d’une seule cellule qui fait lever la pâte à pain.',
    accepte: ecritures('levure', 'la levure', 'une levure', 'levure de boulanger', 'la levure de boulanger'),
    faux: [
      ['moisissure', 'La moisissure forme des taches : ce n’est pas elle qui fait lever le pain.'],
      ['farine', 'La farine n’est pas un être vivant.'],
    ],
    pas: ['Pense à l’ingrédient vivant de la pâte.', 'Retrouve son nom dans le mémo.'],
  },
  {
    q: 'Écris le nom des micro-organismes qui agissent sur le lait pour faire un yaourt.',
    accepte: FERMENTS,
    faux: [
      ['levure', 'La levure fait lever la pâte à pain, pas le yaourt ici.'],
      ['présure', 'La présure sert à faire cailler le lait pour le fromage.'],
    ],
    pas: ['Pense au lait qui devient yaourt.', 'Retrouve le nom des micro-organismes liés au lait.'],
  },
];

const RECETTES: readonly { de: string; etapes: readonly string[] }[] = [
  {
    de: 'du pain',
    etapes: ['Mélanger farine, eau et levure', 'Pétrir la pâte', 'Laisser la pâte lever', 'Cuire la pâte au four'],
  },
  {
    de: 'des yaourts',
    etapes: [
      'Verser le lait dans les pots',
      'Ajouter les ferments lactiques',
      'Laisser les pots au chaud',
      'Constater que le lait a épaissi',
    ],
  },
  {
    de: 'la choucroute',
    etapes: [
      'Émincer le chou',
      'Mettre le chou avec du sel',
      'Laisser fermenter plusieurs semaines',
      'Goûter la choucroute',
    ],
  },
];

const niveau3 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    const s = rng.pick(SAISIES);
    return ecrit({
      prompt: s.q,
      accepte: s.accepte,
      faux: s.faux,
      hint: 'Un mot du mémo répond à cette question.',
      pas: s.pas,
    });
  }
  if (t === 1) {
    const recette = rng.pick(RECETTES);
    return ranger(rng, {
      prompt: `Range les étapes pour préparer ${recette.de}, de la première à la dernière.`,
      enOrdre: recette.etapes,
      hint: 'Prépare d’abord, attends ensuite, termine après.',
      pas: ['Cherche l’étape qui prépare les ingrédients.', 'Place l’attente avant le résultat final.'],
    });
  }
  const { sujet, ...phrase } = rng.pick([
    {
      sujet: 'sur le pain et le yaourt',
      parts: ['Dans le pain, la ', ' fait lever la pâte. Les ferments liés au lait du yaourt sont dits ', '.'],
      trous: [['levure'], ecritures('lactiques', 'lactique')],
    },
    {
      sujet: 'sur la transformation du pain',
      parts: ['Une transformation par des micro-organismes est une ', '. Pour le pain, la ', ' est vivante.'],
      trous: [ecritures('fermentation'), ['levure']],
    },
    {
      sujet: 'sur le yaourt',
      parts: ['Le yaourt vient du ', ', grâce à des ferments ', '.'],
      trous: [['lait'], ecritures('lactiques')],
    },
  ]);
  return trous({
    prompt: `Complète la phrase ${sujet}.`,
    ...phrase,
    hint: 'Pense aux deux exemples : le pain et le yaourt.',
    pas: ['Relis la phrase et repère l’aliment dont elle parle.', 'Place le mot qui manque à chaque trou.'],
  });
};

interface Parametre {
  readonly nom: string;
  readonly accepte: readonly string[];
  readonly a: string;
  readonly b: string;
}

const PARAMETRES: readonly Parametre[] = [
  {
    nom: 'la température',
    accepte: ecritures('température', 'la température', 'de la température', 'chaleur', 'la chaleur'),
    a: 'posé à 25 °C',
    b: 'posé à 5 °C',
  },
  {
    nom: 'la durée',
    accepte: ecritures('durée', 'la durée', 'de la durée', 'temps', 'le temps', 'la durée d’attente'),
    a: 'observé après 20 minutes',
    b: 'observé après 2 heures',
  },
  {
    nom: 'la quantité de levure',
    accepte: ecritures(
      'quantité de levure',
      'la quantité de levure',
      'de la quantité de levure',
      'levure',
      'la levure',
      'dose de levure',
      'la dose de levure',
      'masse de levure',
      'la masse de levure',
    ),
    a: 'préparé avec 5 g de levure',
    b: 'préparé avec 15 g de levure',
  },
  {
    nom: 'la quantité de sucre',
    accepte: ecritures(
      'quantité de sucre',
      'la quantité de sucre',
      'de la quantité de sucre',
      'sucre',
      'le sucre',
      'dose de sucre',
      'la dose de sucre',
      'masse de sucre',
      'la masse de sucre',
    ),
    a: 'préparé sans sucre',
    b: 'préparé avec 10 g de sucre',
  },
];

const VOCABULAIRE: readonly (readonly [string, string])[] = [
  ['la levure', 'champignon d’une seule cellule'],
  ['le levain', 'pâte déjà fermentée'],
  ['les ferments lactiques', 'agissent sur le lait'],
  ['la saumure', 'eau fortement salée'],
  ['la choucroute', 'chou fermenté'],
  ['la fermentation', 'transformation par des micro-organismes'],
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 3);
  if (t === 0) {
    const p = rng.pick(PARAMETRES);
    const [x, y] = rng.shuffle([p.a, p.b]) as [string, string];
    return ecrit({
      prompt: `Deux bols de pâte sont identiques, sauf un point. L’un est ${x}, l’autre ${y}. Écris le paramètre testé.`,
      accepte: p.accepte,
      faux: PARAMETRES.filter((q) => q !== p).map((q): Faux => [
        q.accepte[0] ?? '',
        `Ici, les deux bols sont identiques sur ce point : ce n’est pas ${q.nom} qui change.`,
      ]),
      hint: 'Compare les deux bols mot à mot.',
      pas: ['Repère ce qui est différent entre les deux bols.', 'Donne le nom de ce qui change.'],
    });
  }
  if (t === 1) {
    const choisies = rng.shuffle(VOCABULAIRE).slice(0, 5);
    return associer(rng, {
      prompt: `Associe les cinq mots à leur description : ${choisies.map((p) => p[0]).join(' ; ')}.`,
      paires: choisies,
      hint: 'Commence par les mots liés à un aliment précis.',
      pas: ['Classe les mots : êtres vivants, mélanges et transformations.', 'Relie chaque mot à sa description.'],
    });
  }
  if (t === 2) {
    const p = rng.pick(PARAMETRES);
    const autre = rng.pick(PARAMETRES.filter((q) => q !== p));
    return qcm(rng, {
      prompt: `On veut savoir si ${p.nom} change la levée du pain. Quel montage permet de conclure ?`,
      bon: `deux bols où seul change ce paramètre : ${p.nom}`,
      faux: [
        [`deux bols où changent ${p.nom} et ${autre.nom}`, 'Deux paramètres changent : on ne sait pas lequel agit.'],
        [`deux bols où seul change ce paramètre : ${autre.nom}`, `Ce montage teste ${autre.nom}, pas ${p.nom}.`],
        ['deux bols exactement identiques', 'Rien ne change : on ne peut rien comparer.'],
      ],
      hint: 'Un seul paramètre doit changer.',
      pas: [
        'Compte les différences entre les deux bols de chaque montage.',
        'Garde le montage qui change seulement ce qu’on étudie.',
      ],
    });
  }
  return qcm(rng, {
    prompt: `${rng.pick(['Un gâteau', 'Un biscuit', 'Un cake', 'Un quatre-quarts'])} gonfle avec de la levure chimique. Choisis la phrase juste.`,
    bon: 'la levure chimique est une substance, pas un être vivant',
    faux: [
      [
        'la levure chimique est un champignon vivant',
        'La levure chimique dégage un gaz à la chaleur : ce n’est pas un être vivant.',
      ],
      [
        'la levure chimique est la même chose qu’un ferment lactique',
        'Les ferments lactiques sont des micro-organismes du lait.',
      ],
      ['la levure chimique est une sorte de farine', 'La farine vient des céréales.'],
    ],
    hint: 'Compare les deux « levures » du boulanger et du pâtissier.',
    pas: ['Distingue la levure de boulanger et la levure chimique.', 'Rappelle-toi qu’une seule des deux est vivante.'],
  });
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const depart = rng.pick([90, 100, 110]);
  const froid = depart + rng.pick([5, 10]);
  const chaud = depart + rng.pick([60, 70, 80, 90]);
  const sans = depart + rng.pick([0, 2]);
  const figure = document('Essai sur la pâte à pain (mesures inventées)', [
    `Trois pâtes de ${depart} mL au départ, observées après 1 heure.`,
    `Pâte 1 : avec levure, au froid (5 °C) : ${froid} mL.`,
    `Pâte 2 : avec levure, au chaud (25 °C) : ${chaud} mL.`,
    `Pâte 3 : sans levure, au chaud (25 °C) : ${sans} mL.`,
  ]);
  const sujet = `Lis l’essai : départ ${depart} mL, 1 : ${froid}, 2 : ${chaud}, 3 : ${sans} mL.`;
  const t = rng.int(0, 4);
  if (t === 0)
    return compter({
      prompt: `${sujet} Calcule de combien de mL la pâte 2 a augmenté.`,
      figure,
      valeur: chaud - depart,
      unite: 'mL',
      faux: [
        [chaud, 'C’est le volume final : soustrais le volume de départ.'],
        [chaud + depart, 'Pour trouver l’augmentation, on soustrait.'],
        [chaud - froid, 'Tu as comparé avec la pâte 1 : compare avec le départ.'],
      ],
      hint: 'Compare le volume final au volume de départ.',
      pas: ['Lis le volume de départ et celui de la pâte 2.', 'Soustrais le volume de départ au volume final.'],
    });
  if (t === 1)
    return compter({
      prompt: `${sujet} Calcule l’écart de volume final entre la pâte 2 et la pâte 1.`,
      figure,
      valeur: chaud - froid,
      unite: 'mL',
      faux: [
        [chaud - depart, 'C’est l’augmentation de la pâte 2 seule.'],
        [chaud + froid, 'Un écart se calcule par une soustraction.'],
        [chaud - sans, 'Tu as comparé avec la pâte 3 : on demande la pâte 1.'],
      ],
      hint: 'Les deux volumes à comparer sont ceux après 1 heure.',
      pas: ['Repère les volumes finaux des pâtes 1 et 2.', 'Soustrais le plus petit au plus grand.'],
    });
  if (t === 2)
    return qcm(rng, {
      prompt: `${sujet} Quel paramètre la comparaison des pâtes 1 et 2 étudie-t-elle ?`,
      figure,
      bon: 'la température',
      faux: [
        ['la présence de levure', 'Les pâtes 1 et 2 contiennent toutes les deux de la levure.'],
        ['le volume de départ', 'Toutes les pâtes ont le même volume au départ.'],
        ['la durée', 'Les deux pâtes sont observées après 1 heure.'],
      ],
      hint: 'Cherche l’unique différence entre ces deux pâtes.',
      pas: ['Compare les conditions des pâtes 1 et 2.', 'Garde la seule condition qui change.'],
    });
  if (t === 3)
    return qcm(rng, {
      prompt: `${sujet} Que montre la comparaison des pâtes 2 et 3 ?`,
      figure,
      bon: 'dans cet essai, la pâte lève nettement avec de la levure',
      faux: [
        ['la pâte lève autant sans levure qu’avec', 'La pâte 3 a bien moins gonflé que la pâte 2.'],
        ['le froid fait lever la pâte plus vite', 'Les pâtes 2 et 3 sont à la même température.'],
        ['la levure empêche la pâte de gonfler', 'La pâte avec levure a le plus grand volume.'],
      ],
      hint: 'Les deux pâtes ne diffèrent que par un ingrédient.',
      pas: ['Repère l’unique différence entre les pâtes 2 et 3.', 'Compare ensuite leurs volumes finaux.'],
    });
  return qcm(rng, {
    prompt: `${sujet} Quelle comparaison mélange deux paramètres et ne permet pas de conclure ?`,
    figure,
    bon: 'pâte 1 et pâte 3',
    faux: [
      ['pâte 1 et pâte 2', 'Seule la température change entre ces deux pâtes.'],
      ['pâte 2 et pâte 3', 'Seule la présence de levure change entre ces deux pâtes.'],
    ],
    hint: 'Compte les différences pour chaque paire de pâtes.',
    pas: ['Compte les conditions qui changent pour chaque paire.', 'Choisis la paire où deux conditions changent.'],
  });
};

export const transformationAliments = notion({
  id: 'v6-transformation-aliments',
  title: 'Transformer les aliments par fermentation',
  memo: [
    'Dans une **fermentation**, des **micro-organismes** transforment un aliment.',
    'La **levure** fait lever la pâte à pain ; les **ferments lactiques** agissent sur le lait du yaourt.',
    'Pour étudier un **facteur**, aussi appelé paramètre, change-le seul entre deux essais, par exemple la température.',
  ],
  faits: [
    'fermentation-programme',
    'pain-yaourt',
    'fermentation',
    'pasteur',
    'levure',
    'levure-chimique',
    'levain',
    'yaourt',
    'ferments-lactiques',
    'choucroute',
    'saumure',
    'fromage',
    'boulanger',
  ],
  sens: [
    {
      type: 'histoire',
      text: 'Pasteur a démontré que la fermentation est toujours le fait d’êtres vivants.',
      source: 'cnrtl-fermentation',
      citation: "Pasteur (...) démontra que la fermentation est toujours le fait d'êtres vivants",
    },
    {
      type: 'metier',
      text: 'Le verbe « boulanger » veut dire pétrir la pâte et la faire cuire pour en faire du pain.',
      source: 'cnrtl-boulanger',
      citation: 'Pétrir la pâte et la faire cuire pour en faire du pain',
    },
  ],
  niveaux: [niveau1, niveau2, niveau3, niveau4, niveau5],
});
