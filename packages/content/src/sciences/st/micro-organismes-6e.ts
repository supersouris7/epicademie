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

// ——— Micro-organismes, conservation des aliments et limitation des risques sanitaires (6e) ———

const MICROBES = [
  ['une bactérie', 'une bactérie est un micro-organisme fait d’une seule cellule'],
  ['une levure', 'la levure est un champignon d’une seule cellule, vu au microscope'],
  ['un micro-champignon de moisissure', 'une moisissure est un champignon microscopique'],
] as const;
const VISIBLES = ['un chat', 'un chêne', 'une fourmi', 'un ver de terre', 'une mouche', 'un escargot'] as const;

interface Procede {
  readonly nom: string;
  /** Ce qu'on fait à l'aliment, sans le nom du procédé. */
  readonly geste: string;
  readonly court: string;
  /** Pourquoi ce geste conserve : la bulle d’explication. */
  readonly pourquoi: string;
  readonly accepte: readonly string[];
}

const PROCEDES: readonly Procede[] = [
  {
    nom: 'la salaison',
    geste: 'On ajoute beaucoup de sel à un aliment pour le garder.',
    court: 'ajouter du sel',
    pourquoi: 'la salaison consiste à saler un aliment pour le conserver',
    accepte: ecritures('salaison', 'la salaison', 'une salaison', 'salage', 'le salage'),
  },
  {
    nom: 'la réfrigération',
    geste: 'On garde l’aliment entre 0 et 4 °C.',
    court: 'garder entre 0 et 4 °C',
    pourquoi: 'la réfrigération abaisse la température, entre 0 et 4 °C, pour conserver',
    accepte: ecritures('réfrigération', 'la réfrigération', 'une réfrigération'),
  },
  {
    nom: 'la congélation',
    geste: 'On garde l’aliment gelé, bien en dessous de 0 °C, pendant des semaines.',
    court: 'garder gelé, bien sous 0 °C',
    pourquoi: 'la congélation garde l’aliment gelé, au froid, pour le conserver',
    accepte: ecritures('congélation', 'la congélation', 'une congélation', 'surgélation', 'la surgélation'),
  },
  {
    nom: 'la pasteurisation',
    geste: 'On chauffe vite sans faire bouillir, puis on refroidit brusquement.',
    court: 'chauffer sans bouillir, refroidir',
    pourquoi: 'la pasteurisation chauffe puis refroidit pour détruire les bactéries pathogènes',
    accepte: ecritures('pasteurisation', 'la pasteurisation', 'une pasteurisation'),
  },
  {
    nom: 'la stérilisation',
    geste: 'On chauffe fortement un bocal fermé hermétiquement pour détruire tous les germes vivants.',
    court: 'détruire tous les germes',
    pourquoi: 'la stérilisation détruit par la chaleur tous les germes vivants',
    accepte: ecritures(
      'stérilisation',
      'la stérilisation',
      'une stérilisation',
      'appertisation',
      'l’appertisation',
      'mise en conserve',
      'la mise en conserve',
      'une mise en conserve',
    ),
  },
  {
    nom: 'la déshydratation',
    geste: 'On retire une grande partie de l’eau des fruits pour les garder.',
    court: 'retirer de l’eau',
    pourquoi: 'la déshydratation réduit l’eau d’un aliment pour le conserver',
    accepte: ecritures(
      'déshydratation',
      'la déshydratation',
      'séchage',
      'le séchage',
      'dessiccation',
      'la dessiccation',
    ),
  },
  {
    nom: 'le fumage',
    geste: 'On expose du poisson à la fumée pour le garder.',
    court: 'exposer à la fumée',
    pourquoi: 'le fumage expose l’aliment à la fumée pour le conserver',
    accepte: ecritures('fumage', 'le fumage', 'un fumage', 'fumaison', 'la fumaison'),
  },
];

const procede = (nom: string): Procede => {
  const p = PROCEDES.find((x) => x.nom === nom);
  if (!p) throw new Error(`Procédé inconnu : ${nom}`);
  return p;
};

const niveau1 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const [bon, pourquoi] = rng.pick(MICROBES);
    return qcm(rng, {
      prompt: 'Lequel de ces êtres vivants est un micro-organisme ? Choisis.',
      bon,
      faux: rng
        .shuffle(VISIBLES)
        .slice(0, 2)
        .map((a): Faux => [a, `${maj(a)} se voit à l’œil nu : ce n’est pas un micro-organisme.`]),
      hint: 'Cherche un être vivant qu’on ne voit qu’au microscope.',
      pas: [`Retiens : ${pourquoi}.`, 'Compare : les deux autres êtres vivants se voient à l’œil nu.'],
    });
  }
  const p = rng.pick(PROCEDES);
  const autres = rng.shuffle(PROCEDES.filter((q) => q !== p)).slice(0, 2);
  return qcm(rng, {
    prompt: `${p.geste} Quel est ce procédé de conservation ?`,
    bon: p.nom,
    faux: autres.map((q): Faux => [q.nom, `${maj(q.nom)} : ${q.court}. Ici, le geste est différent.`]),
    hint: 'Le nom du procédé ressemble souvent à son geste.',
    pas: [`Retiens : ${p.pourquoi}.`, 'Compare ce geste avec ceux des autres procédés proposés.'],
  });
};

/** Le pourquoi des sept procédés, rangés par moyen employé : la correction des associations. */
const MOYENS: readonly [string, string] = [
  'Retiens : réfrigération et congélation conservent par le froid. La pasteurisation et la stérilisation chauffent pour détruire des microbes.',
  'Retiens : la salaison emploie le sel, le fumage la fumée. La déshydratation retire de l’eau.',
];

const niveau2 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 1);
  if (t === 0) {
    const trois = rng.shuffle(PROCEDES).slice(0, 3);
    return associer(rng, {
      prompt: `Associe chaque procédé à son action : ${trois.map((p) => p.nom).join(' ; ')}.`,
      paires: trois.map((p) => [p.nom, p.court] as const),
      hint: 'Cherche d’abord les procédés qui utilisent le froid ou la chaleur.',
      pas: MOYENS,
    });
  }
  const p = rng.pick(PROCEDES);
  const autres = rng.shuffle(PROCEDES.filter((q) => q !== p)).slice(0, 3);
  return qcm(rng, {
    prompt: `Quel geste correspond à ce procédé : ${p.nom} ? Choisis.`,
    bon: p.court,
    faux: autres.map((q): Faux => [q.court, `Ce geste est celui d’un autre procédé : ${q.nom}.`]),
    hint: 'Pense au moyen employé : froid, chaleur, sel, fumée ou eau.',
    pas: [`Retiens : ${p.pourquoi}.`, 'Cherche le geste qui produit cet effet.'],
  });
};

const ORDRES: readonly { de: string; etapes: readonly string[]; pas: [string, string] }[] = [
  {
    de: 'pasteuriser du lait',
    pas: [
      'Retiens : la chaleur détruit les bactéries pathogènes du lait cru.',
      'Place le refroidissement brusque juste après le chauffage, puis le rangement au frais.',
    ],
    etapes: ['Verser le lait cru', 'Chauffer sans faire bouillir', 'Refroidir brusquement', 'Garder le lait au frais'],
  },
  {
    de: 'faire une conserve de haricots',
    pas: [
      'Retiens : le bocal doit être bien fermé avant le chauffage qui détruit les germes.',
      'Place le rangement après le chauffage.',
    ],
    etapes: [
      'Mettre les haricots dans un bocal',
      'Fermer le bocal hermétiquement',
      'Chauffer fortement le bocal',
      'Ranger la conserve',
    ],
  },
  {
    de: 'fumer du poisson salé',
    pas: [
      'Retiens : le sel et la fumée servent à conserver le poisson.',
      'Suis la recette : préparer, saler, fumer, puis ranger au frais.',
    ],
    etapes: [
      'Préparer les tranches de poisson',
      'Saler les tranches',
      'Exposer les tranches à la fumée',
      'Ranger le poisson fumé au frais',
    ],
  },
];

const niveau3 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    const p = rng.pick(PROCEDES);
    return ecrit({
      prompt: `${p.geste} Écris le nom de ce procédé.`,
      accepte: p.accepte,
      faux: rng
        .shuffle(PROCEDES.filter((q) => q !== p))
        .slice(0, 3)
        .map((q): Faux => [q.accepte[0] ?? '', `${maj(q.nom)} : ${q.court}. Ce n’est pas le geste décrit.`]),
      hint: 'Repère le moyen employé : froid, chaleur, sel, fumée ou eau.',
      pas: [`Retiens : ${p.pourquoi}.`, 'Retrouve le nom du procédé qui agit ainsi.'],
    });
  }
  if (t === 1) {
    const suite = rng.pick(ORDRES);
    return ranger(rng, {
      prompt: `Range les étapes pour ${suite.de}, de la première à la dernière.`,
      enOrdre: suite.etapes,
      hint: 'On prépare avant de traiter, et on range à la fin.',
      pas: suite.pas,
    });
  }
  const { sujet, pourquoi, ...regle } = rng.pick([
    {
      sujet: 'sur le réglage du réfrigérateur',
      pourquoi: 'le froid conserve les aliments, avec une température assez basse',
      parts: ['Le réfrigérateur doit être réglé à + ', ' °C pour conserver les aliments au froid.'],
      trous: [['4', 'quatre']],
    },
    {
      sujet: 'sur la réfrigération',
      pourquoi: 'la réfrigération abaisse la température pour conserver les aliments',
      parts: ['Pour la réfrigération, garde les aliments entre 0 et ', ' °C.'],
      trous: [['4', 'quatre']],
    },
    {
      sujet: 'sur les aliments crus et cuits',
      pourquoi: 'cette règle limite les risques de maladie liés aux aliments',
      parts: ['Il faut conserver les aliments crus ', ' des aliments cuits.'],
      trous: [ecritures('séparément', 'à part', 'séparés', 'séparées', 'loin', 'à l’écart')],
    },
    {
      sujet: 'sur les mains',
      pourquoi: 'se laver après des aliments non cuits limite les risques de maladie',
      parts: ['Après avoir touché des aliments non cuits, je me lave les ', '.'],
      trous: [['mains']],
    },
    {
      sujet: 'sur la consommation',
      pourquoi: 'respecter la limite indiquée sur le produit réduit les risques de maladie',
      parts: ['Avant de manger un produit, je respecte la ', ' limite de consommation.'],
      trous: [['date']],
    },
    {
      sujet: 'sur les plans de travail',
      pourquoi: 'nettoyer après des aliments crus limite les risques de maladie',
      parts: ['Après avoir préparé des aliments crus, je ', ' les plans de travail.'],
      trous: [ecritures('nettoie', 'lave', 'désinfecte')],
    },
  ]);
  return trous({
    prompt: `Complète la règle ${sujet}.`,
    ...regle,
    hint: 'Pense aux gestes qui limitent les risques en cuisine.',
    pas: [`Retiens : ${pourquoi}.`, 'Écris le mot ou le nombre qui complète la règle.'],
  });
};

const AFFIRMATIONS: readonly { q: string; bon: string; faux: readonly Faux[]; pas: [string, string] }[] = [
  {
    q: 'Un élève dit : « Tous les micro-organismes rendent malade. » Choisis la bonne réponse.',
    bon: 'non : certains servent à fabriquer du pain ou du yaourt',
    faux: [
      ['oui : aucun micro-organisme n’est utile', 'La levure et les ferments lactiques sont utiles.'],
      ['oui : les micro-organismes sont tous pathogènes', 'Seuls certains sont pathogènes.'],
      ['non : les micro-organismes ne sont pas vivants', 'Ce sont des êtres vivants.'],
    ],
    pas: [
      'Retiens : la levure et les ferments lactiques sont utiles pour le pain et le yaourt.',
      'Retiens : seuls les micro-organismes pathogènes peuvent provoquer une maladie.',
    ],
  },
  {
    q: 'Quel procédé détruit totalement les germes vivants du lait ? Choisis.',
    bon: 'la stérilisation',
    faux: [
      ['la réfrigération', 'La réfrigération baisse la température pour conserver : elle ne détruit pas tout.'],
      ['la pasteurisation', 'La pasteurisation vise les bactéries pathogènes, pas tous les germes.'],
      ['la salaison', 'La salaison conserve avec du sel.'],
    ],
    pas: [
      'Retiens : la stérilisation chauffe assez pour détruire totalement les germes vivants.',
      'Compare : la pasteurisation, elle, vise les bactéries pathogènes.',
    ],
  },
  {
    q: 'Quel procédé vise à détruire les bactéries pathogènes sans faire bouillir l’aliment ?',
    bon: 'la pasteurisation',
    faux: [
      ['la congélation', 'La congélation utilise le froid, pas un chauffage.'],
      ['le fumage', 'Le fumage utilise la fumée.'],
      ['la déshydratation', 'La déshydratation retire de l’eau.'],
    ],
    pas: [
      'Retiens : la pasteurisation chauffe vite sans faire bouillir, puis refroidit brusquement.',
      'Retiens : ce traitement détruit les bactéries pathogènes.',
    ],
  },
  {
    q: 'Pourquoi sépare-t-on les aliments crus des aliments cuits ? Choisis.',
    bon: 'pour éviter que des microbes passent sur les aliments prêts à manger',
    faux: [
      ['pour que les aliments cuits refroidissent plus vite', 'La règle protège contre les microbes.'],
      ['pour que les aliments crus cuisent tout seuls', 'Les aliments crus ne cuisent pas au froid.'],
      ['pour gagner de la place dans la cuisine', 'La raison est liée aux risques de maladie.'],
    ],
    pas: [
      'Retiens : séparer les aliments crus des cuits limite les risques de maladie.',
      'Cherche la raison qui protège les aliments prêts à manger.',
    ],
  },
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    const cinq = rng.shuffle(PROCEDES).slice(0, 5);
    return associer(rng, {
      prompt: `Associe les cinq procédés à leur action : ${cinq.map((p) => p.nom).join(' ; ')}.`,
      paires: cinq.map((p) => [p.nom, p.court] as const),
      hint: 'Sépare d’abord les procédés au froid et à la chaleur.',
      pas: MOYENS,
    });
  }
  if (t === 1) {
    const a = rng.pick(AFFIRMATIONS);
    return qcm(rng, {
      prompt: a.q,
      bon: a.bon,
      faux: a.faux,
      hint: 'Relis chaque proposition jusqu’au bout.',
      pas: a.pas,
    });
  }
  const cas = rng.pick([
    { q: 'La morue est recouverte de gros sel avant le voyage.', p: 'la salaison' },
    { q: 'Le lait cru est porté à une chaleur sans ébullition, puis refroidi d’un coup.', p: 'la pasteurisation' },
    {
      q: 'Des haricots sont chauffés dans un bocal hermétiquement clos pour des mois de conservation.',
      p: 'la stérilisation',
    },
    { q: 'Des abricots perdent leur eau dans un four doux avant d’être rangés.', p: 'la déshydratation' },
    { q: 'Des filets de poisson passent des heures dans la fumée.', p: 'le fumage' },
    { q: 'La viande reste gelée pendant des semaines.', p: 'la congélation' },
    { q: 'La crème reste à + 3 °C jusqu’au repas.', p: 'la réfrigération' },
  ]);
  const p = procede(cas.p);
  return ecrit({
    prompt: `${cas.q} Écris le nom du procédé de conservation.`,
    accepte: p.accepte,
    faux: PROCEDES.filter((q) => q !== p).map((q): Faux => [
      q.accepte[0] ?? '',
      `${maj(q.nom)} : ${q.court}. La scène décrit un autre geste.`,
    ]),
    hint: 'Repère le moyen employé dans la scène.',
    pas: [`Retiens : ${p.pourquoi}.`, 'Compare avec la scène, puis donne ce nom.'],
  });
};

/** Zones sans position réelle : le relevé inventé n’enseigne pas où se trouve le froid dans un réfrigérateur. */
const ZONES = ['la zone A', 'la zone B', 'la zone C', 'la zone D'] as const;

/** Essai à conclure ou rangement à décider : le calcul ou le relevé sert toujours une règle de la notion. */
const frigo = (rng: Rng, t: number): QuestionDraft => {
  const [chaude = 0, autre = 1, froide = 2, cuite = 3] = rng.shuffle<number>([0, 1, 2, 3]);
  // Pour compter : 1 ou 3 zones trop chaudes, afin que les compter ne donne jamais la bonne réponse.
  const chaudes = t === 0 ? [chaude, autre] : rng.pick([[chaude], [chaude, autre, froide]]);
  const temps = ZONES.map((_, i) => (chaudes.includes(i) ? rng.pick([7, 8, 9]) : rng.pick([2, 3, 4])));
  const releve = ZONES.map((e, i) => `${e} ${temps[i]} °C`).join(', ');
  const figure = document('Relevé des températures du réfrigérateur (inventé)', [
    ...ZONES.map((e, i) => `${maj(e)} : + ${temps[i]} °C.`),
    ...(t === 0 ? [`Un plat cuit est rangé ici : ${ZONES[cuite]}.`] : []),
  ]);
  if (t === 0) {
    const nom = (i: number) => ZONES[i] ?? '';
    return qcm(rng, {
      prompt: `Relevé : ${releve}. Le plat cuit occupe ${nom(cuite)}. Où ranger de la viande crue ?`,
      figure,
      bon: nom(froide),
      faux: [
        [nom(cuite), 'Le plat cuit y est : les aliments crus se gardent séparément des cuits.'],
        [nom(chaude), `Cette zone est à + ${temps[chaude]} °C : elle est trop chaude.`],
        [nom(autre), `Cette zone est à + ${temps[autre]} °C : elle est trop chaude.`],
      ],
      hint: 'Respecte deux règles à la fois.',
      pas: [
        'Retiens : au-dessus de + 4 °C, la zone est trop chaude pour conserver la viande.',
        'Retiens : garder le cru séparé du cuit limite les risques de maladie.',
      ],
    });
  }
  const bonnes = ZONES.length - chaudes.length;
  return compter({
    prompt: `Relevé : ${releve}. Combien de zones respectent la température demandée pour un réfrigérateur ?`,
    figure,
    valeur: bonnes,
    unite: bonnes === 1 ? 'zone' : 'zones',
    faux: [
      [chaudes.length, 'Tu as compté les zones trop chaudes : compte celles qui respectent la règle.'],
      [ZONES.length, 'Toutes ne respectent pas la limite de + 4 °C.'],
    ],
    hint: 'Retrouve la température du mémo : elle est elle-même autorisée.',
    pas: [
      'Retiens : la réfrigération conserve si la température reste assez basse, à + 4 °C au plus.',
      `Compte les zones qui ne dépassent pas + 4 °C dans le relevé : ${releve}.`,
    ],
  });
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 4);
  if (t <= 1) return frigo(rng, t);
  const froid = rng.pick([3, 4, 5, 6]);
  const chaud = froid + rng.pick([25, 30, 35, 40]);
  const figure = document('Colonies de microbes comptées après trois jours (essai inventé)', [
    'Deux boîtes identiques reçoivent le même échantillon d’aliment.',
    `Boîte A, gardée à + 4 °C : ${froid} colonies.`,
    `Boîte B, gardée à + 25 °C : ${chaud} colonies.`,
    'Dans cet essai, on compte les taches visibles, appelées colonies.',
  ]);
  const sujet = `Essai : à + 4 °C, ${froid} colonies ; à + 25 °C, ${chaud} colonies.`;
  if (t === 2)
    return qcm(rng, {
      prompt: `${sujet} Un élève conclut : « Le froid détruit tous les microbes. » Quelle observation le contredit ?`,
      figure,
      bon: 'au froid, il y a encore des colonies',
      faux: [
        ['au chaud, il y a plus de colonies', 'C’est vrai, mais cela ne dit pas si le froid détruit tout.'],
        ['les deux boîtes ont le même échantillon', 'C’est la préparation de l’essai, pas un résultat.'],
        ['on attend trois jours', 'La durée ne montre pas ce que le froid a détruit.'],
      ],
      hint: 'Le mot « tous » est important.',
      pas: [
        'Retiens : si le froid détruisait tout, la boîte au froid serait vide.',
        'Compare cette idée avec le nombre compté dans la boîte A.',
      ],
    });
  if (t === 3)
    return qcm(rng, {
      prompt: `${sujet} On veut maintenant tester l’effet du sel. Quelle boîte comparer avec la boîte B ?`,
      figure,
      bon: 'le même aliment salé, gardé à + 25 °C',
      faux: [
        ['le même aliment salé, gardé à + 4 °C', 'Le sel et la température changent : on ne saura pas lequel agit.'],
        ['le même aliment sans sel, gardé à + 25 °C', 'Rien ne change par rapport à B : le sel n’est pas testé.'],
        ['le même aliment sans sel, gardé à + 4 °C', 'Ce montage reprend A : il teste la température.'],
      ],
      hint: 'Une seule condition doit changer.',
      pas: [
        'Retiens : pour connaître l’effet du sel, seul le sel doit changer.',
        'Garde la même température que la boîte B.',
      ],
    });
  return qcm(rng, {
    prompt: `${sujet} Que montre cet essai sur la conservation au froid ?`,
    figure,
    bon: 'ici, le froid limite le développement des microbes',
    faux: [
      ['le froid détruit tous les microbes', 'La boîte au froid contient encore des colonies.'],
      ['le froid fait apparaître plus de microbes', 'La boîte au froid a le moins de colonies.'],
      ['la température ne change rien', 'L’écart entre les deux boîtes est grand.'],
    ],
    hint: 'Compare les deux boîtes sans dépasser les mesures.',
    pas: [
      'Observe : la seule différence est la température, et la boîte au froid a moins de colonies.',
      'Garde la conclusion qui ne va pas plus loin que les chiffres.',
    ],
  });
};

export const microOrganismes = notion({
  id: 'v6-micro-organismes',
  title: 'Micro-organismes et conservation des aliments',
  memo: [
    'Un **micro-organisme** est visible seulement au microscope : certains servent à fabriquer des aliments, d’autres sont **pathogènes**.',
    'Pour conserver : **salaison** (sel) ; **réfrigération** ou congélation (froid) ; pasteurisation ou **stérilisation** (chaleur) ; fumage (fumée) ; déshydratation (eau retirée).',
    'En cuisine : mains lavées, aliments crus séparés des cuits et réfrigérateur à + 4 °C.',
  ],
  faits: [
    'micro-organisme',
    'bacterie',
    'levure',
    'moisissure',
    'pathogene',
    'conservation-programme',
    'salaison',
    'refrigeration',
    'congelateur',
    'pasteurisation',
    'lait-sterilise',
    'appertisation',
    'appert',
    'deshydratation',
    'fumage',
    'froid-reglage',
    'mains',
    'separer',
    'dates',
    'nettoyer',
  ],
  sens: [
    {
      type: 'histoire',
      text: 'L’appertisation porte le nom d’Appert, l’inventeur français de ce procédé de conservation.',
      source: 'cnrtl-appertisation',
      citation: 'dér. du nom propre Appert (Nicolas-François vers 1750-1841) inventeur français de ce procédé',
    },
    {
      type: 'usage',
      text: 'En cuisine, on se lave les mains après avoir manipulé des aliments non cuits.',
      source: 'spf-listeriose',
      citation: 'Se laver les mains après la manipulation d’aliments non cuits',
    },
  ],
  niveaux: [niveau1, niveau2, niveau3, niveau4, niveau5],
});
