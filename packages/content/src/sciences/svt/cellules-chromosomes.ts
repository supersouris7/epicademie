import type { Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { CELLULE, CHROMOSOME } from './donnees-genetique.ts';
import {
  generer,
  lierG,
  mot,
  nombre,
  ordreG,
  qcmDoc,
  qcmG,
  saisieG,
  surDoc,
  trousG,
  type Modele,
} from './genetique-kit.ts';

// ——— Cellules et chromosomes ———

const NIVEAU1: readonly Modele[] = [
  qcmG(
    'Choisis l’unité de structure fondamentale des êtres vivants.',
    'La cellule',
    [
      ['Le muscle', 'Un muscle est un organe : il est fait de nombreuses cellules.'],
      ['Le squelette', 'Le squelette est formé de nombreux os, eux-mêmes faits de cellules.'],
    ],
    'Elle est plus petite qu’un organe.',
    'Remarque que les organes, comme les muscles, sont construits avec des cellules.',
    'Pense à ce qui construit un organe.',
  ),
  qcmG(
    'Dans quelle partie d’une cellule se trouvent les chromosomes ?',
    'Dans le noyau',
    [
      ['Dans la membrane', 'La membrane entoure la cellule : elle ne contient pas les chromosomes.'],
      ['Dans l’œil de l’être vivant', 'Les chromosomes sont dans chaque cellule, pas dans un organe précis.'],
    ],
    'Cherche la partie arrondie, au cœur de la cellule.',
    'Souviens-toi que le noyau abrite les chromosomes.',
    'Regarde le dessin d’une cellule : repère la partie centrale.',
  ),
  qcmG(
    'Choisis les trois parties d’une cellule.',
    'Un noyau, un cytoplasme et une membrane',
    [
      ['Un cœur, des poumons et un estomac', 'Ce sont des organes : une cellule est bien plus petite.'],
      ['Un os, un muscle et une peau', 'Ce sont des parties du corps, pas des parties d’une cellule.'],
    ],
    'Pense à l’intérieur et au contour de la cellule.',
    'Compare : seule cette liste décrit l’intérieur d’une cellule.',
    'Lis les trois propositions une par une.',
  ),
  qcmG(
    'Combien de paires de chromosomes un être humain possède-t-il ?',
    'Vingt-trois',
    [
      ['Deux', 'Deux paires, c’est bien trop peu pour une cellule humaine.'],
      ['Quarante-six', 'Quarante-six est le nombre de chromosomes, pas de paires.'],
    ],
    'Une paire compte deux chromosomes.',
    'Remarque que 23 paires donnent 46 chromosomes en tout.',
    'Rappelle-toi le nombre à retenir pour l’espèce humaine.',
  ),
  qcmG(
    'Choisis de quoi les chromosomes sont formés.',
    'D’ADN',
    [
      ['Du cytoplasme', 'Le cytoplasme est la matière entre le noyau et la membrane.'],
      ['De la peau', 'La peau est faite de cellules, elle ne forme pas les chromosomes.'],
    ],
    'Pense à ce que contient le noyau, pas à la matière autour.',
    'Souviens-toi que chaque chromosome est formé d’ADN.',
    'Cherche dans la définition du chromosome.',
  ),
  qcmG(
    'Complète la phrase : le noyau d’une cellule contient…',
    'les chromosomes',
    [
      ['des os', 'Les os sont des organes, bien plus grands qu’une cellule.'],
      ['du sang', 'Le sang est un liquide du corps, il n’est pas dans un noyau.'],
    ],
    'Pense au contenu du noyau.',
    'Souviens-toi que les chromosomes sont dans le noyau.',
    'Cherche ce qui est tout petit.',
  ),
];

const NIVEAU2: readonly Modele[] = [
  qcmG(
    'Que contient le noyau d’une cellule humaine ?',
    'Vingt-trois paires de chromosomes',
    [
      ['Un seul chromosome', 'Le noyau contient de nombreux chromosomes, rangés par paires.'],
      ['Des organes en miniature', 'Un organe est fait de cellules, il n’est pas dans un noyau.'],
      ['Seulement du cytoplasme', 'Le cytoplasme est autour du noyau, pas dedans.'],
    ],
    'Pense au nombre de paires de l’espèce humaine.',
    'Remarque que le noyau abrite plusieurs paires de chromosomes.',
    'Lis chaque proposition en pensant au noyau.',
  ),
  qcmG(
    'Quelle phrase décrit un chromosome ?',
    'Un élément du noyau, formé d’ADN, qui renferme des gènes',
    [
      ['Une partie qui entoure la cellule', 'Cette partie est la membrane.'],
      ['Un petit organe qui pompe le sang', 'Ce serait le cœur, bien plus grand qu’une cellule.'],
      ['Une cellule cachée dans le cytoplasme', 'Un chromosome n’est pas une cellule.'],
    ],
    'Pense à ce qu’on trouve dans le noyau.',
    'Compare : seule cette phrase parle d’ADN et de gènes.',
    'Cherche les mots ADN et gènes.',
  ),
  qcmG(
    'Une cellule osseuse et une cellule sanguine sont de types différents. Quelle partie ont-elles en commun ?',
    'Un noyau, un cytoplasme et une membrane',
    [
      ['Un os et du sang', 'Un os et du sang ne sont pas des parties de cellule.'],
      ['Seulement une membrane', 'Une cellule a aussi un noyau et un cytoplasme.'],
      ['Aucune partie commune', 'Les cellules se ressemblent par leur organisation.'],
    ],
    'Pense aux trois parties d’une cellule.',
    'Souviens-toi que ces trois parties se retrouvent dans les cellules.',
    'Pense aux trois parties d’une cellule.',
  ),
  qcmG(
    'Un médecin compte 23 paires de chromosomes dans un noyau. Combien y a-t-il de chromosomes en tout ?',
    '46',
    [
      ['23', 'Tu as compté une seule fois chaque paire.'],
      ['69', 'Tu as multiplié par 3 au lieu de 2.'],
      ['2', 'Deux est le nombre de chromosomes dans une paire, pas dans la cellule.'],
    ],
    'Chaque paire contient deux chromosomes.',
    'Multiplie : une paire compte deux chromosomes.',
    'Compte deux chromosomes par paire.',
  ),
  qcmG(
    'Qu’est-ce qui est le plus grand ?',
    'Un organe',
    [
      ['Une cellule', 'Un organe est fait de nombreuses cellules : il est plus grand.'],
      ['Un noyau', 'Un noyau est une partie d’une cellule.'],
      ['Un chromosome', 'Un chromosome est dans un noyau, lui-même dans une cellule.'],
    ],
    'Pense à ce qui contient tout le reste.',
    'Compare : un organe contient des cellules, qui contiennent des noyaux.',
    'Compare les tailles, de la plus grande à la plus petite.',
  ),
  lierG(
    'Associe chaque mot à ce qu’il désigne',
    [
      ['Cellule', 'unité de structure du vivant'],
      ['Noyau', 'partie qui contient les chromosomes'],
      ['Chromosome', 'élément formé d’ADN qui renferme des gènes'],
    ],
    'Commence par le mot que tu connais le mieux.',
    'Souviens-toi de ce que chaque mot désigne.',
    'Commence par le mot le plus sûr.',
  ),
];

const NIVEAU3: readonly Modele[] = [
  saisieG(
    'Écris le nom de la partie de la cellule qui contient les chromosomes.',
    mot('noyau'),
    [
      ['membrane', 'La membrane entoure la cellule.'],
      ['cytoplasme', 'Le cytoplasme est la matière autour du noyau.'],
    ],
    'Elle est arrondie et se trouve souvent au centre.',
    'Souviens-toi que les chromosomes sont dans le noyau de la cellule.',
    'Pense à la partie arrondie, au centre.',
  ),
  trousG(
    'Complète la phrase.',
    ['Les chromosomes se trouvent dans le ', ' de la cellule et sont formés d’', '.'],
    [['noyau'], ['ADN', 'acide désoxyribonucléique']],
    'Pense à la partie centrale, puis à trois lettres.',
    'Rappelle-toi que le noyau abrite des chromosomes formés d’ADN.',
    'Lis la phrase en entier avant de répondre.',
  ),
  saisieG(
    'Un être humain a 23 paires de chromosomes. Écris le nombre de chromosomes d’un noyau.',
    ['46', 'quarante-six', 'quarante six'],
    [
      ['23', 'Vingt-trois est le nombre de paires, pas de chromosomes.'],
      ['69', 'Chaque paire compte deux chromosomes, pas trois.'],
    ],
    'Une paire compte deux chromosomes.',
    'Multiplie le nombre de paires par deux.',
    'Compte deux chromosomes par paire.',
  ),
  ordreG(
    'Range ces éléments du plus grand au plus petit : cellule, chromosome, organe, noyau.',
    ['organe', 'cellule', 'noyau', 'chromosome'],
    'Un organe contient des cellules.',
    'Compare : chaque élément est contenu dans le précédent.',
    'Commence par l’élément qui contient tous les autres.',
  ),
  saisieG(
    'Écris le mot : les trois parties d’une cellule sont le noyau, la membrane et le…',
    mot('cytoplasme'),
    [
      ['chromosome', 'Un chromosome est dans le noyau : ce n’est pas une partie de la cellule.'],
      ['organe', 'Un organe est fait de cellules.'],
    ],
    'C’est la matière qui remplit la cellule autour du noyau.',
    'Souviens-toi des trois parties : noyau, cytoplasme et membrane.',
    'Cherche la partie qui remplit la cellule.',
  ),
  saisieG(
    'Écris le nom de l’unité de structure fondamentale de la plupart des êtres vivants.',
    mot('cellule', 'cellules'),
    [
      ['organe', 'Un organe est fait de nombreuses cellules.'],
      ['noyau', 'Le noyau est une partie de la cellule.'],
    ],
    'Les organes en sont faits.',
    'Souviens-toi que les êtres vivants sont construits avec des cellules.',
    'Pense à la brique du vivant.',
  ),
];

const ESPECES = ['tarsik', 'vélune', 'brimbo', 'olivane', 'drilou', 'pimbet', 'noryx', 'sabelle'] as const;

const paires: Modele = (rng) => {
  const espece = rng.pick(ESPECES);
  const p = rng.int(4, 20);
  return nombre(
    `Une cellule du ${espece}, un animal imaginaire, contient ${2 * p} chromosomes. Écris le nombre de paires.`,
    p,
    [
      [2 * p, 'Tu as recopié le nombre de chromosomes. Chaque paire en compte deux.'],
      [4 * p, 'Pour trouver les paires, il faut diviser par deux, pas multiplier.'],
    ],
    'Une paire, ce sont deux chromosomes.',
    'Divise le nombre de chromosomes par deux : une paire en compte deux.',
    `${2 * p} ÷ 2`,
    'Cherche combien de chromosomes forment une paire.',
  );
};

const NIVEAU4: readonly Modele[] = [
  paires,
  saisieG(
    'Combien de paires de chromosomes une cellule humaine contient-elle ? Écris le nombre.',
    ['23', 'vingt-trois', 'vingt trois'],
    [
      ['46', 'Quarante-six est le nombre de chromosomes, pas de paires.'],
      ['2', 'Deux est le nombre de chromosomes d’une paire.'],
    ],
    'Une paire contient deux chromosomes.',
    'Souviens-toi : 23 paires, soit 46 chromosomes.',
    'Rappelle-toi le nombre de paires de l’espèce humaine.',
  ),
  lierG(
    'Associe chaque mot à sa description',
    [
      ['Cellule', 'unité de structure fondamentale'],
      ['Noyau', 'contient les chromosomes'],
      ['Cytoplasme', 'matière entre le noyau et la membrane'],
      ['Membrane', 'limite extérieure de la cellule'],
      ['Chromosome', 'élément du noyau formé d’ADN'],
    ],
    'Commence par les mots dont tu es sûr.',
    'Souviens-toi de la place de chaque partie dans la cellule.',
    'Commence par les mots dont tu es sûr.',
  ),
  saisieG(
    'Écris le nom de l’élément du noyau, formé d’ADN, qui renferme les gènes.',
    mot('chromosome', 'chromosomes'),
    [
      ['noyau', 'Le noyau contient cet élément, il n’en fait pas partie.'],
      ['cellule', 'La cellule est bien plus grande que cet élément.'],
    ],
    'Il est rangé par paires.',
    'Souviens-toi que les chromosomes renferment les gènes.',
    'Pense à l’élément rangé par paires.',
  ),
  trousG(
    'Complète la phrase.',
    ['Dans une cellule, le ', ' contient les ', ' formés d’', '.'],
    [['noyau'], ['chromosomes', 'chromosome'], ['ADN', 'acide désoxyribonucléique']],
    'Va du plus grand élément au plus petit.',
    'Rappelle-toi le noyau, les chromosomes et l’ADN.',
    'Lis la phrase en entier avant de répondre.',
  ),
  ordreG(
    'Range du plus grand au plus petit : noyau, organe, ADN, cellule, chromosome.',
    ['organe', 'cellule', 'noyau', 'chromosome', 'ADN'],
    'Chaque élément est dans le précédent.',
    'Compare : le chromosome est formé d’ADN, dans un noyau, dans une cellule.',
    'Commence par l’élément qui contient tous les autres.',
  ),
];

const LETTRES = ['A', 'B', 'C'] as const;

/** Schéma écrit d'une cellule : trois zones décrites sans nom, dans le désordre. */
const schema: Modele = (rng) => {
  const [a = 'A', b = 'B', c = 'C'] = rng.shuffle(LETTRES);
  const zones = [
    { lettre: a, nom: 'la membrane', texte: 'enveloppe très fine qui entoure toute la cellule' },
    { lettre: b, nom: 'le noyau', texte: 'partie arrondie, souvent au centre de la cellule' },
    {
      lettre: c,
      nom: 'le cytoplasme',
      texte: 'matière qui remplit la cellule, entre l’enveloppe et la partie arrondie',
    },
  ] as const;
  const lignes = [...zones]
    .sort((x, y) => x.lettre.localeCompare(y.lettre))
    .map((z) => `Zone ${z.lettre} : ${z.texte}.`);
  const cible = rng.pick([1, 0, 2, 1] as const);
  const prompts = [
    'D’après le schéma, quelle zone est la membrane ?',
    'D’après le schéma, dans quelle zone se trouvent les chromosomes ?',
    'D’après le schéma, quelle zone est le cytoplasme ?',
  ] as const;
  const bonne = zones[cible].lettre;
  const fausses = zones
    .filter((z) => z.lettre !== bonne)
    .map((z) => [`Zone ${z.lettre}`, `La zone ${z.lettre} est ${z.nom} : ce n’est pas la réponse.`] as const);
  return qcmDoc(rng, 'Schéma d’une cellule (légende simplifiée)', lignes, {
    prompt: prompts[cible],
    bonne: `Zone ${bonne}`,
    fausses,
    indice: cible === 1 ? 'Les chromosomes sont dans la partie arrondie.' : 'Compare la description de chaque zone.',
    pourquoi:
      cible === 1
        ? 'Remarque que les chromosomes sont dans le noyau, la partie arrondie.'
        : 'Compare : cette zone correspond à la description de la partie demandée.',
    regarde: 'Lis la description de chaque zone.',
  });
};

/** Fiche d'une espèce imaginaire : écart avec le nombre de chromosomes humain (23 paires, 46 chromosomes). */
const ecartHumain: Modele = (rng) => {
  const espece = rng.pick(ESPECES);
  const plus = rng.int(0, 1) === 1;
  const p = plus ? rng.int(25, 36) : rng.int(10, 21);
  const ecart = Math.abs(2 * p - 46);
  return surDoc(
    'Fiche d’une espèce imaginaire',
    [`Espèce : ${espece}.`, `Nombre de paires de chromosomes dans une cellule : ${p}.`],
    () =>
      nombre(
        `Une cellule humaine a 46 chromosomes. Écris combien de chromosomes ${plus ? 'de plus' : 'de moins'} contient une cellule du ${espece}.`,
        ecart,
        [
          [Math.abs(p - 23), 'Tu as comparé des paires. Il faut d’abord trouver le nombre de chromosomes.'],
          [2 * p, 'Tu as trouvé le total de l’espèce imaginaire. Il reste à le comparer à 46.'],
          [2 * p + 46, 'On cherche un écart : il faut soustraire, pas additionner.'],
        ],
        'Commence par le nombre de chromosomes de l’espèce.',
        'Compare : double le nombre de paires, puis soustrais 46.',
        `2 × ${p} = ${2 * p}, puis ${plus ? `${2 * p} − 46` : `46 − ${2 * p}`}`,
        'Cherche d’abord le nombre de chromosomes du document.',
      ),
  )(rng);
};

const TYPES = ['osseuse', 'sanguine', 'nerveuse'] as const;

/** Texte de presse écrit pour l'exercice : de l'organe à l'ADN. */
const emboitement: Modele = (rng) => {
  const type = rng.pick(TYPES);
  return surDoc(
    'Extrait d’un compte rendu de laboratoire',
    [
      `Une équipe prélève une cellule ${type}.`,
      'Dans son noyau, elle isole des chromosomes.',
      'Chaque chromosome est formé d’ADN.',
    ],
    ordreG(
      'Range ces éléments du plus grand au plus petit : noyau, ADN, chromosome, cellule.',
      ['cellule', 'noyau', 'chromosome', 'ADN'],
      'Chaque élément cité est dans le précédent.',
      'Compare : la cellule contient le noyau, qui contient des chromosomes formés d’ADN.',
      'Suis le texte, du premier élément prélevé jusqu’au dernier.',
    ),
  )(rng);
};

const PARTS = ['la membrane', 'le cytoplasme', 'le noyau'] as const;

/** Deux élèves (inventés) se disputent sur la place des chromosomes. */
const dispute: Modele = (rng) => {
  const [x = 'le noyau', y = 'la membrane'] = rng.shuffle(PARTS);
  const bonne = x === 'le noyau' ? 'Sam a raison' : y === 'le noyau' ? 'Lou a raison' : 'Aucun des deux n’a raison';
  const fausses = [
    ['Sam a raison', 'Sam place les chromosomes ailleurs que dans le noyau.'],
    ['Lou a raison', 'Lou place les chromosomes ailleurs que dans le noyau.'],
    ['Les deux ont raison', 'Les chromosomes ne sont que dans une seule partie de la cellule.'],
    ['Aucun des deux n’a raison', 'L’un des deux cite bien le noyau.'],
  ] as const;
  return qcmDoc(
    rng,
    'Deux élèves débattent',
    [`Sam : « Les chromosomes sont dans ${x}. »`, `Lou : « Ils sont dans ${y}. »`],
    {
      prompt: 'Qui a raison ?',
      bonne,
      fausses: fausses.filter(([t]) => t !== bonne),
      indice: 'Rappelle-toi dans quelle partie sont les chromosomes.',
      pourquoi: 'Compare chaque phrase avec ce que tu sais : les chromosomes sont dans le noyau.',
      regarde: 'Lis les deux phrases une par une.',
    },
  );
};

/** Nombre de chromosomes observé : est-ce une cellule humaine ? */
const observation: Modele = (rng) => {
  const n = rng.pick([44, 46, 46, 48, 50] as const);
  const humain = n === 46;
  const oui = 'Oui : 46 chromosomes font bien 23 paires';
  const non = `Non : ${n} chromosomes ne font pas 23 paires`;
  const peutEtre = 'On ne peut pas savoir : tous les êtres vivants ont autant de chromosomes';
  return qcmDoc(
    rng,
    'Observation au microscope',
    [`Dans le noyau d’une cellule de peau, on compte ${n} chromosomes.`],
    {
      prompt: 'Cette cellule peut-elle être celle d’un être humain ?',
      bonne: humain ? oui : non,
      fausses: [
        humain
          ? [non, 'Le compte est juste : 23 paires donnent 46 chromosomes.']
          : [oui, `Ici, on en compte ${n}, pas 46.`],
        [peutEtre, 'Le nombre de chromosomes dépend de l’espèce : celui de l’être humain est connu.'],
      ],
      indice: 'Un être humain a 23 paires de chromosomes.',
      pourquoi: 'Calcule 23 × 2 puis compare avec le nombre compté.',
      regarde: 'Calcule le nombre de chromosomes d’une cellule humaine.',
    },
  );
};

const NIVEAU5: readonly Modele[] = [schema, ecartHumain, emboitement, dispute, observation];

export const cellulesChromosomes: Skill = {
  id: 'v3-cellules-chromosomes',
  title: 'Cellules et chromosomes',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'savais-tu',
      text: 'L’être humain a vingt-trois paires de chromosomes.',
      source: CHROMOSOME,
      citation: 'L’être humain a vingt-trois paires de chromosomes.',
    },
    {
      type: 'savais-tu',
      text: 'Il existe des cellules nerveuses, osseuses, épithéliales ou sanguines.',
      source: CELLULE,
      citation: 'Une cellule nerveuse, osseuse, épithéliale, sanguine.',
    },
  ],
  lesson: {
    memo: [
      'Les êtres vivants sont faits de **cellules** : chacune a un noyau, un cytoplasme et une membrane.',
      'Dans le noyau, les **chromosomes** sont formés d’**ADN**. L’être humain en a 23 paires, soit 46 chromosomes.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « Nutrition et organisation fonctionnelle à l’échelle de l’organisme, des organes, des tissus et des cellules » ; Dictionnaire de l’Académie française, articles « cellule » et « chromosome ».`,
    sources: [PROGRAMME, CELLULE, CHROMOSOME],
  },
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
