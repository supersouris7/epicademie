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

/** Pourquoi chacun est un aliment fermenté. */
const ORIGINES: Readonly<Record<(typeof FERMENTES)[number], string>> = {
  'du pain au levain': 'le levain est une pâte déjà fermentée, qui fait lever le pain',
  'un yaourt': 'des ferments lactiques, des micro-organismes, transforment le lait en yaourt',
  'de la choucroute': 'la choucroute est du chou qui a fermenté dans une saumure',
  'du fromage': 'le fromage vient d’une fermentation du lait caillé, c’est-à-dire épaissi',
};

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
    pas: [`Retiens : ${ORIGINES[bon]}.`, 'Compare : les autres aliments proposés n’ont pas fermenté.'],
  });
};

/** Aliment, matière de départ et explication ; les plus difficiles d’abord. */
const DEPARTS: readonly (readonly [string, string, string])[] = [
  [
    'le fromage',
    'lait caillé avec de la présure',
    'la présure agit sur le lait pour le faire cailler, c’est-à-dire s’épaissir',
  ],
  ['la choucroute', 'chou émincé dans l’eau salée', 'le chou de la choucroute fermente dans une eau très salée'],
  ['le yaourt', 'lait avec des ferments lactiques', 'les ferments lactiques sont des micro-organismes liés au lait'],
  ['le pain', 'pâte de farine et d’eau', 'le pain vient d’une pâte que l’on fait lever puis cuire'],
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
    pas: [
      'Retiens : la levure est un champignon capable de fermentation.',
      'Observe : au repos, une pâte avec de la levure gonfle.',
    ],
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
    pas: [
      'Retiens : les ferments lactiques sont des micro-organismes qui transforment le lait.',
      'Retiens : le lait caille alors, c’est-à-dire qu’il s’épaissit.',
    ],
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
    pas: [
      'Retiens : la levure est vivante, c’est un champignon unicellulaire.',
      'Retiens : « unicellulaire » veut dire fait d’une seule cellule.',
    ],
  },
];

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const trois = rng.shuffle(DEPARTS).slice(0, 3);
    const [premier = '', second = ''] = DEPARTS.filter((d) => trois.includes(d)).map((d) => d[2]);
    return associer(rng, {
      prompt: `Associe chaque aliment à ce qui sert à le fabriquer : ${trois.map((p) => p[0]).join(' ; ')}.`,
      paires: trois.map(([aliment, depart]) => [aliment, depart] as const),
      hint: 'Deux aliments viennent du lait : regarde le détail.',
      pas: [`Retiens : ${premier}.`, `Retiens : ${second}.`],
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
  'ferment',
  'un ferment',
  'le ferment',
  'bactérie lactique',
  'une bactérie lactique',
  'la bactérie lactique',
  'bactérie',
  'une bactérie',
  'la bactérie',
);

const SAISIES: readonly { q: string; accepte: readonly string[]; faux: readonly Faux[]; pas: [string, string] }[] = [
  {
    q: 'Écris le nom de la transformation que des micro-organismes réalisent dans la pâte ou le lait.',
    accepte: ecritures('fermentation', 'la fermentation', 'une fermentation'),
    faux: [
      ['cuisson', 'La cuisson utilise la chaleur du four, pas des micro-organismes.'],
      ['digestion', 'La digestion a lieu dans notre corps.'],
    ],
    pas: [
      'Retiens : des micro-organismes vivants changent la pâte ou le lait en un autre aliment.',
      'Retrouve le mot qui nomme cette transformation.',
    ],
  },
  {
    q: 'Écris le nom du champignon d’une seule cellule qui fait lever la pâte à pain.',
    accepte: ecritures(
      'levure',
      'la levure',
      'une levure',
      'levure de boulanger',
      'la levure de boulanger',
      'levure boulangère',
      'la levure boulangère',
      'levure du boulanger',
      'la levure du boulanger',
    ),
    faux: [
      ['moisissure', 'La moisissure forme des taches : ce n’est pas elle qui fait lever le pain.'],
      ['farine', 'La farine n’est pas un être vivant.'],
    ],
    pas: [
      'Retiens : ce champignon fermente et fait lever la pâte du pain.',
      'Écarte la moisissure et la farine, puis donne son nom.',
    ],
  },
  {
    q: 'Écris le nom des micro-organismes qui agissent sur le lait pour faire un yaourt.',
    accepte: FERMENTS,
    faux: [
      ['levure', 'La levure fait lever la pâte à pain, pas le yaourt ici.'],
      ['présure', 'La présure sert à faire cailler le lait pour le fromage.'],
    ],
    pas: [
      'Retiens : ces micro-organismes font cailler le lait, qui s’épaissit.',
      'Retiens : leur nom complet dit qu’ils sont lactiques, c’est-à-dire liés au lait.',
    ],
  },
];

const RECETTES: readonly { de: string; etapes: readonly string[]; pas: [string, string] }[] = [
  {
    de: 'du pain',
    pas: [
      'Retiens : la levure fait lever la pâte avant la cuisson.',
      'Place le mélange et le pétrissage avant ce repos.',
    ],
    etapes: ['Mélanger farine, eau et levure', 'Pétrir la pâte', 'Laisser la pâte lever', 'Cuire la pâte au four'],
  },
  {
    de: 'des yaourts',
    pas: [
      'Retiens : les ferments sont mélangés au lait pour agir dans chaque pot.',
      'Place l’attente au chaud avant de constater que le lait a caillé, donc épaissi.',
    ],
    etapes: [
      'Ajouter les ferments au lait et mélanger',
      'Verser le mélange dans les pots',
      'Laisser les pots au chaud',
      'Constater que le lait a épaissi',
    ],
  },
  {
    de: 'la choucroute',
    pas: [
      'Retiens : le chou fermente dans l’eau salée, et cela demande du temps.',
      'Place la découpe et le sel avant cette longue attente.',
    ],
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
      pas: recette.pas,
    });
  }
  const { sujet, pas, ...phrase } = rng.pick<{
    sujet: string;
    pas: [string, string];
    parts: string[];
    trous: string[][];
  }>([
    {
      sujet: 'sur le pain et le yaourt',
      pas: [
        'Retiens : la levure est le champignon qui fait lever la pâte.',
        'Retiens : « lactique » veut dire lié au lait.',
      ],
      parts: ['Dans le pain, la ', ' fait lever la pâte. Les ferments liés au lait du yaourt sont dits ', '.'],
      trous: [['levure'], ecritures('lactiques', 'lactique')],
    },
    {
      sujet: 'sur la transformation du pain',
      pas: [
        'Retiens : une fermentation est une transformation faite par des micro-organismes.',
        'Retiens : la levure est un champignon, donc un être vivant.',
      ],
      parts: ['Une transformation par des micro-organismes est une ', '. Pour le pain, la ', ' est vivante.'],
      trous: [ecritures('fermentation'), ['levure']],
    },
    {
      sujet: 'sur le yaourt',
      pas: [
        'Retiens : le yaourt est un aliment fait avec du lait.',
        'Retiens : ses ferments sont liés au lait, d’où leur nom.',
      ],
      parts: ['Le yaourt vient du ', ', grâce à des ferments ', '.'],
      trous: [['lait'], ecritures('lactiques')],
    },
  ]);
  return trous({
    prompt: `Complète la phrase ${sujet}.`,
    ...phrase,
    hint: 'Pense aux deux exemples : le pain et le yaourt.',
    pas,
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
    accepte: ecritures(
      'température',
      'la température',
      'de la température',
      'chaleur',
      'la chaleur',
      'froid',
      'le froid',
      'du froid',
    ),
    a: 'posé à 25 °C',
    b: 'posé à 5 °C',
  },
  {
    nom: 'la durée',
    accepte: ecritures(
      'durée',
      'la durée',
      'de la durée',
      'temps',
      'le temps',
      'la durée d’attente',
      'temps d’attente',
      'le temps d’attente',
      'durée de levée',
      'la durée de levée',
      'temps de levée',
      'le temps de levée',
    ),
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

/** Mot, description et explication. */
const VOCABULAIRE: readonly (readonly [string, string, string])[] = [
  ['le levain', 'pâte déjà fermentée', 'le levain est un morceau de pâte fermentée qui fait lever une autre pâte'],
  ['la saumure', 'eau fortement salée', 'la saumure est le liquide très salé où fermente la choucroute'],
  [
    'les ferments lactiques',
    'agissent sur le lait',
    '« lactique » renvoie au lait, que ces micro-organismes font cailler',
  ],
  ['la levure', 'champignon d’une seule cellule', 'la levure est vivante : ce champignon fait lever la pâte'],
  ['la choucroute', 'chou fermenté', 'la choucroute est du chou qui a fermenté'],
  [
    'la fermentation',
    'transformation par des micro-organismes',
    'une fermentation change un aliment grâce à des êtres vivants',
  ],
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
      pas: [
        'Retiens : si un seul point change entre deux essais, on peut étudier son effet.',
        `Observe : ici, seule ${p.nom} change entre les deux bols.`,
      ],
    });
  }
  if (t === 1) {
    const choisies = rng.shuffle(VOCABULAIRE).slice(0, 5);
    const [premier = '', second = ''] = VOCABULAIRE.filter((v) => choisies.includes(v)).map((v) => v[2]);
    return associer(rng, {
      prompt: `Associe les cinq mots à leur description : ${choisies.map((p) => p[0]).join(' ; ')}.`,
      paires: choisies.map(([mot, description]) => [mot, description] as const),
      hint: 'Commence par les mots liés à un aliment précis.',
      pas: [`Retiens : ${premier}.`, `Retiens : ${second}.`],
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
        'Retiens : si deux choses changent, on ignore laquelle agit sur la levée.',
        'Garde le montage qui change seulement ce qu’on étudie.',
      ],
    });
  }
  return qcm(rng, {
    prompt: `${rng.pick(['Un gâteau', 'Un biscuit', 'Un cake', 'Un quatre-quarts'])} gonfle avec de la levure chimique. Choisis la phrase juste.`,
    bon: 'la levure chimique est une poudre, pas un champignon vivant',
    faux: [
      [
        'la levure chimique est un champignon vivant',
        'La levure chimique est une poudre : c’est la levure du boulanger qui est un champignon.',
      ],
      [
        'la levure chimique est la même chose qu’un ferment lactique',
        'Les ferments lactiques sont des micro-organismes du lait.',
      ],
      ['la levure chimique est une sorte de farine', 'La farine vient des céréales.'],
    ],
    hint: 'Compare les deux « levures » du boulanger et du pâtissier.',
    pas: [
      'Retiens : la levure chimique est une poudre qui sert à faire lever la pâte.',
      'Compare : la levure du boulanger, elle, est un champignon vivant.',
    ],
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
  const sujet = `Départ ${depart} mL. Après 1 h : pâte 1 (levure, 5 °C) ${froid} mL ; pâte 2 (levure, 25 °C) ${chaud} mL ; pâte 3 (sans levure, 25 °C) ${sans} mL.`;
  const t = rng.int(0, 4);
  if (t === 0)
    return compter({
      prompt: `${sujet} Quel écart de volume, en mL, montre l’effet de la levure seule ?`,
      figure,
      valeur: chaud - sans,
      unite: 'mL',
      faux: [
        [chaud - depart, 'C’est l’augmentation de la pâte 2 : compare deux pâtes qui diffèrent par la levure.'],
        [chaud - froid, 'Entre les pâtes 1 et 2, seule la température change.'],
        [chaud + sans, 'Un écart se calcule par une soustraction.'],
      ],
      hint: 'Choisis d’abord les deux pâtes à comparer.',
      pas: [
        'Retiens : les pâtes 2 et 3 diffèrent seulement par la levure.',
        'Soustrais le volume de la pâte 3 à celui de la pâte 2.',
      ],
    });
  if (t === 1)
    return compter({
      prompt: `${sujet} Quel écart de volume, en mL, montre l’effet de la température seule ?`,
      figure,
      valeur: chaud - froid,
      unite: 'mL',
      faux: [
        [chaud - depart, 'C’est l’augmentation de la pâte 2 seule.'],
        [chaud - sans, 'Entre les pâtes 2 et 3, c’est la levure qui change.'],
        [chaud + froid, 'Un écart se calcule par une soustraction.'],
      ],
      hint: 'Choisis d’abord les deux pâtes à comparer.',
      pas: [
        'Retiens : les pâtes 1 et 2 diffèrent seulement par la température.',
        'Soustrais le volume de la pâte 1 à celui de la pâte 2.',
      ],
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
      pas: [
        'Observe : les pâtes 1 et 2 ont la même levure et la même durée.',
        'Garde la seule condition qui change, car elle explique l’écart.',
      ],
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
      pas: [
        'Observe : seule la levure change entre les pâtes 2 et 3.',
        'Compare : la pâte avec levure a bien plus gonflé.',
      ],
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
    pas: [
      'Observe : de la pâte 1 à la pâte 3, la levure et la température changent.',
      'Retiens : avec deux changements, on ignore lequel agit.',
    ],
  });
};

export const transformationAliments = notion({
  id: 'v6-transformation-aliments',
  title: 'Transformer les aliments par fermentation',
  memo: [
    'Dans une **fermentation**, des **micro-organismes** transforment un aliment.',
    'La **levure** fait lever la pâte à pain ; les **ferments lactiques** font **cailler** le lait du yaourt.',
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
    'ferments-vivants',
    'ferments-caillage',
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
