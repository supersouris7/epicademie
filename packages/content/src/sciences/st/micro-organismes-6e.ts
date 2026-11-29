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

const MICROBES = ['une bactérie', 'une levure', 'un micro-champignon de moisissure'] as const;
const VISIBLES = ['un chat', 'un chêne', 'une fourmi', 'un ver de terre', 'une mouche', 'un escargot'] as const;

interface Procede {
  readonly nom: string;
  /** Ce qu'on fait à l'aliment, sans le nom du procédé. */
  readonly geste: string;
  readonly court: string;
  readonly accepte: readonly string[];
}

const PROCEDES: readonly Procede[] = [
  {
    nom: 'la salaison',
    geste: 'On ajoute beaucoup de sel à un aliment pour le garder.',
    court: 'ajouter du sel',
    accepte: ecritures('salaison', 'la salaison', 'une salaison', 'salage', 'le salage'),
  },
  {
    nom: 'la réfrigération',
    geste: 'On garde l’aliment entre 0 et 4 °C.',
    court: 'garder entre 0 et 4 °C',
    accepte: ecritures('réfrigération', 'la réfrigération', 'une réfrigération'),
  },
  {
    nom: 'la congélation',
    geste: 'On garde l’aliment à −20 °C ou moins, pendant des semaines.',
    court: 'garder à −20 °C ou moins',
    accepte: ecritures('congélation', 'la congélation', 'une congélation', 'surgélation', 'la surgélation'),
  },
  {
    nom: 'la pasteurisation',
    geste: 'On chauffe vite sans faire bouillir, puis on refroidit brusquement.',
    court: 'chauffer sans bouillir, refroidir',
    accepte: ecritures('pasteurisation', 'la pasteurisation', 'une pasteurisation'),
  },
  {
    nom: 'la stérilisation',
    geste: 'On chauffe fortement un bocal fermé hermétiquement pour détruire tous les germes vivants.',
    court: 'détruire tous les germes',
    accepte: ecritures('stérilisation', 'la stérilisation', 'une stérilisation', 'appertisation', 'l’appertisation'),
  },
  {
    nom: 'la déshydratation',
    geste: 'On retire une grande partie de l’eau des fruits pour les garder.',
    court: 'retirer de l’eau',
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
    const bon = rng.pick(MICROBES);
    return qcm(rng, {
      prompt: 'Lequel de ces êtres vivants est un micro-organisme ? Choisis.',
      bon,
      faux: rng
        .shuffle(VISIBLES)
        .slice(0, 2)
        .map((a): Faux => [a, `${maj(a)} se voit à l’œil nu : ce n’est pas un micro-organisme.`]),
      hint: 'Cherche un être vivant qu’on ne voit qu’au microscope.',
      pas: ['Pense à la taille de chaque être vivant.', 'Garde celui qu’on observe seulement au microscope.'],
    });
  }
  const p = rng.pick(PROCEDES);
  const autres = rng.shuffle(PROCEDES.filter((q) => q !== p)).slice(0, 2);
  return qcm(rng, {
    prompt: `${p.geste} Quel est ce procédé de conservation ?`,
    bon: p.nom,
    faux: autres.map((q): Faux => [q.nom, `${maj(q.nom)} : ${q.court}. Ici, le geste est différent.`]),
    hint: 'Le nom du procédé ressemble souvent à son geste.',
    pas: ['Relis le geste fait sur l’aliment.', 'Cherche le procédé qui correspond à ce geste.'],
  });
};

const niveau2 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 1);
  if (t === 0) {
    const trois = rng.shuffle(PROCEDES).slice(0, 3);
    return associer(rng, {
      prompt: `Associe chaque procédé à son action : ${trois.map((p) => p.nom).join(' ; ')}.`,
      paires: trois.map((p) => [p.nom, p.court] as const),
      hint: 'Cherche d’abord les procédés qui utilisent le froid ou la chaleur.',
      pas: ['Trie les procédés : froid, chaleur, sel, fumée ou eau.', 'Relie chaque nom à son geste.'],
    });
  }
  const p = rng.pick(PROCEDES);
  const autres = rng.shuffle(PROCEDES.filter((q) => q !== p)).slice(0, 3);
  return qcm(rng, {
    prompt: `Quel geste correspond à ce procédé : ${p.nom} ? Choisis.`,
    bon: p.court,
    faux: autres.map((q): Faux => [q.court, `Ce geste est celui d’un autre procédé : ${q.nom}.`]),
    hint: 'Pense au moyen employé : froid, chaleur, sel, fumée ou eau.',
    pas: ['Lis le nom du procédé.', 'Cherche le geste qui va avec ce nom.'],
  });
};

const ORDRES: readonly { de: string; etapes: readonly string[] }[] = [
  {
    de: 'pasteuriser du lait',
    etapes: ['Verser le lait cru', 'Chauffer sans faire bouillir', 'Refroidir brusquement', 'Garder le lait au frais'],
  },
  {
    de: 'faire une conserve de haricots',
    etapes: [
      'Mettre les haricots dans un bocal',
      'Fermer le bocal hermétiquement',
      'Chauffer fortement le bocal',
      'Ranger la conserve',
    ],
  },
  {
    de: 'fumer du poisson salé',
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
      pas: ['Cherche le moyen employé pour garder l’aliment.', 'Retrouve le nom du procédé qui l’emploie.'],
    });
  }
  if (t === 1) {
    const suite = rng.pick(ORDRES);
    return ranger(rng, {
      prompt: `Range les étapes pour ${suite.de}, de la première à la dernière.`,
      enOrdre: suite.etapes,
      hint: 'On prépare avant de traiter, et on range à la fin.',
      pas: ['Cherche la préparation de départ.', 'Place le rangement après le traitement.'],
    });
  }
  const { sujet, ...regle } = rng.pick([
    {
      sujet: 'sur le réglage du réfrigérateur',
      parts: ['Le réfrigérateur doit être réglé à + ', ' °C pour conserver les aliments au froid.'],
      trous: [['4', 'quatre']],
    },
    {
      sujet: 'sur la réfrigération',
      parts: ['Pour la réfrigération, garde les aliments entre 0 et ', ' °C.'],
      trous: [['4', 'quatre']],
    },
    {
      sujet: 'sur les aliments crus et cuits',
      parts: ['Il faut conserver les aliments crus ', ' des aliments cuits.'],
      trous: [ecritures('séparément', 'à part')],
    },
    {
      sujet: 'sur les mains',
      parts: ['Après avoir touché des aliments non cuits, je me lave les ', '.'],
      trous: [['mains']],
    },
    {
      sujet: 'sur la consommation',
      parts: ['Avant de manger un produit, je respecte la ', ' limite de consommation.'],
      trous: [['date']],
    },
    {
      sujet: 'sur les plans de travail',
      parts: ['Après avoir préparé des aliments crus, je ', ' les plans de travail.'],
      trous: [ecritures('nettoie', 'lave', 'désinfecte')],
    },
  ]);
  return trous({
    prompt: `Complète la règle ${sujet}.`,
    ...regle,
    hint: 'Pense aux gestes qui limitent les risques en cuisine.',
    pas: ['Imagine la scène dans la cuisine.', 'Écris le mot ou le nombre qui complète la règle.'],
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
    pas: ['Pense à la levure du pain.', 'Distingue les micro-organismes utiles et ceux qui rendent malade.'],
  },
  {
    q: 'Quel procédé détruit totalement les germes vivants du lait ? Choisis.',
    bon: 'la stérilisation',
    faux: [
      ['la réfrigération', 'La réfrigération baisse la température pour conserver : elle ne détruit pas tout.'],
      ['la pasteurisation', 'La pasteurisation vise les bactéries pathogènes, pas tous les germes.'],
      ['la salaison', 'La salaison conserve avec du sel.'],
    ],
    pas: ['Compare les procédés qui utilisent la chaleur.', 'Cherche celui qui ne laisse aucun germe vivant.'],
  },
  {
    q: 'Quel procédé vise à détruire les bactéries pathogènes sans faire bouillir l’aliment ?',
    bon: 'la pasteurisation',
    faux: [
      ['la congélation', 'La congélation utilise le froid, pas un chauffage.'],
      ['le fumage', 'Le fumage utilise la fumée.'],
      ['la déshydratation', 'La déshydratation retire de l’eau.'],
    ],
    pas: ['Repère le procédé qui chauffe.', 'Écarte celui qui demande l’ébullition ou aucun chauffage.'],
  },
  {
    q: 'Pourquoi sépare-t-on les aliments crus des aliments cuits ? Choisis.',
    bon: 'pour éviter que des microbes passent sur les aliments prêts à manger',
    faux: [
      ['pour que les aliments cuits refroidissent plus vite', 'La règle protège contre les microbes.'],
      ['pour que les aliments crus cuisent tout seuls', 'Les aliments crus ne cuisent pas au froid.'],
      ['pour gagner de la place dans la cuisine', 'La raison est liée aux risques de maladie.'],
    ],
    pas: ['Pense à ce qui peut rester sur un aliment cru.', 'Cherche le risque pour l’aliment prêt à manger.'],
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
      pas: ['Trie les procédés selon le moyen employé.', 'Relie chaque procédé à son geste précis.'],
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
    { q: 'La viande reste à −20 °C pendant des semaines.', p: 'la congélation' },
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
    pas: ['Relève ce qu’on fait subir à l’aliment.', 'Donne le nom du procédé qui correspond.'],
  });
};

const ETAGERES = ['la porte', 'l’étagère du haut', 'l’étagère du milieu', 'le bac du bas'] as const;

const niveau5 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 3);
  if (t <= 1) {
    const chaude = rng.int(0, 3);
    const mauvaise = rng.pick([7, 8, 9]);
    const temps = ETAGERES.map((_, i) => (i === chaude ? mauvaise : rng.pick([2, 3, 4])));
    const figure = document('Relevé des températures du réfrigérateur (inventé)', [
      ...ETAGERES.map((e, i) => `${maj(e)} : + ${temps[i]} °C.`),
      'Règle : la température doit être suffisamment basse, soit + 4 °C au plus.',
    ]);
    const sujet = `Lis le relevé : ${ETAGERES.map((e, i) => `${e} ${temps[i]} °C`).join(', ')}. Règle : + 4 °C au plus.`;
    if (t === 0)
      return qcm(rng, {
        prompt: `${sujet} Quelle zone dépasse la règle ?`,
        figure,
        bon: ETAGERES[chaude] ?? '',
        faux: ETAGERES.filter((_, i) => i !== chaude).map((e): Faux => [e, `${maj(e)} respecte la règle de + 4 °C.`]),
        hint: 'Compare chaque température à la limite.',
        pas: ['Lis chaque température du relevé.', 'Cherche celle qui est plus haute que la limite.'],
      });
    return compter({
      prompt: `${sujet} Calcule de combien de degrés la zone trop chaude dépasse la limite.`,
      figure,
      valeur: mauvaise - 4,
      unite: '°C',
      faux: [
        [mauvaise, 'C’est la température mesurée : soustrais la limite.'],
        [mauvaise + 4, 'Pour un dépassement, on soustrait.'],
      ],
      hint: 'Repère la température la plus haute, puis compare avec la limite.',
      pas: ['Trouve la zone qui dépasse la limite.', 'Soustrais la limite à sa température.'],
    });
  }
  const froid = rng.pick([3, 4, 5, 6]);
  const chaud = froid + rng.pick([25, 30, 35, 40]);
  const figure = document('Colonies de microbes comptées après trois jours (essai inventé)', [
    'Deux boîtes identiques reçoivent le même échantillon d’aliment.',
    `Boîte A, gardée à + 4 °C : ${froid} colonies.`,
    `Boîte B, gardée à + 25 °C : ${chaud} colonies.`,
    'Dans cet essai, on compte les taches visibles, appelées colonies.',
  ]);
  const sujet = `Lis l’essai : à + 4 °C, ${froid} colonies ; à + 25 °C, ${chaud} colonies.`;
  if (t === 2)
    return compter({
      prompt: `${sujet} Combien de colonies de plus la boîte B contient-elle ?`,
      figure,
      valeur: chaud - froid,
      unite: 'colonies',
      faux: [
        [chaud, 'C’est le total de la boîte B : retire celui de la boîte A.'],
        [chaud + froid, 'Pour comparer deux boîtes, on soustrait.'],
      ],
      hint: 'Compare le nombre de colonies des deux boîtes.',
      pas: ['Lis le nombre de colonies de chaque boîte.', 'Soustrais le nombre de la boîte A à celui de la boîte B.'],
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
      'Compare le nombre de colonies des deux boîtes.',
      'Garde la conclusion qui ne va pas plus loin que les chiffres.',
    ],
  });
};

export const microOrganismes = notion({
  id: 'v6-micro-organismes',
  title: 'Micro-organismes et conservation des aliments',
  memo: [
    'Un **micro-organisme** est visible seulement au microscope : certains servent à fabriquer des aliments, d’autres sont **pathogènes**.',
    'La **salaison**, la **réfrigération** ou la **stérilisation** conservent les aliments et limitent les risques.',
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
