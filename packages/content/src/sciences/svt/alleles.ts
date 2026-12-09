import type { Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { DREPANO } from './donnees-genetique.ts';
import { generer, lierG, mot, nombre, qcmDoc, qcmG, saisieG, trousG, type Modele } from './genetique-kit.ts';

// ——— Allèles ———

const NIVEAU1: readonly Modele[] = [
  qcmG(
    'Choisis ce qu’est un allèle.',
    'Une version possible d’un gène',
    [
      ['Un type de cellule', 'Un allèle est une version d’un gène, pas une cellule.'],
      ['Un chromosome entier', 'Un chromosome renferme de nombreux gènes.'],
    ],
    'Pense à la définition du mot.',
    'Souviens-toi qu’un allèle est une version possible d’un gène.',
    'Pense au mot « version ».',
  ),
  qcmG(
    'Complète la phrase : pour un gène donné, une cellule humaine a…',
    'deux copies : une sur chaque chromosome de la paire',
    [
      ['une seule copie', 'Les chromosomes vont par paires : il y a une copie sur chacun.'],
      ['vingt-trois copies', 'Vingt-trois est le nombre de paires de chromosomes, pas de copies d’un gène.'],
    ],
    'Pense aux paires de chromosomes.',
    'Remarque que chaque gène est présent sur les deux chromosomes de la paire.',
    'Pense aux chromosomes rangés par paires.',
  ),
  qcmG(
    'Complète la phrase : deux allèles d’un même gène sont…',
    'deux versions du même gène',
    [
      ['deux gènes très différents', 'Deux allèles sont deux versions d’un seul gène.'],
      ['deux cellules voisines', 'Un allèle n’est pas une cellule.'],
    ],
    'Pense à une même instruction écrite de deux façons.',
    'Souviens-toi que les allèles sont des versions du même gène.',
    'Pense au mot « version ».',
  ),
  qcmG(
    'Complète la phrase : un allèle muté est…',
    'une version du gène dont l’ADN a changé',
    [
      ['un chromosome en trop', 'Un allèle est une version d’un gène, pas un chromosome.'],
      ['une cellule malade', 'Un allèle n’est pas une cellule.'],
    ],
    'Pense à la mutation.',
    'Souviens-toi qu’un allèle muté vient d’un changement dans l’ADN du gène.',
    'Pense à ce qu’est une mutation.',
  ),
  qcmG(
    'Pour la drépanocytose, une personne a reçu un seul allèle muté. Choisis ce que l’on dit d’elle.',
    'Elle est porteuse saine',
    [
      ['Elle est contagieuse', 'Une maladie génétique ne s’attrape pas par contact.'],
      ['Elle est certainement malade', 'Un seul allèle muté ne rend pas malade pour cette maladie.'],
    ],
    'Elle n’est pas malade.',
    'Souviens-toi qu’un seul allèle muté rend porteur sain.',
    'Pense au mot « sain ».',
  ),
  qcmG(
    'Un enfant reçoit deux allèles d’un gène. D’où viennent-ils ?',
    'Un de chaque parent',
    [
      ['Tous les deux de la mère', 'Chaque parent transmet un allèle.'],
      ['Tous les deux du père', 'Chaque parent transmet un allèle.'],
    ],
    'Pense à l’hérédité.',
    'Remarque que chaque parent transmet un des deux allèles.',
    'Pense aux deux parents.',
  ),
];

const NIVEAU2: readonly Modele[] = [
  qcmG(
    'Deux plantes ont le même gène de la couleur des pétales, mais pas le même allèle. Que peut-on dire ?',
    'C’est le même gène, avec des versions différentes',
    [
      ['Ce sont deux gènes différents', 'Les deux plantes ont bien le même gène.'],
      ['Leurs chromosomes sont en nombre différent', 'Le nombre de chromosomes ne dépend pas de l’allèle.'],
      ['Leur ADN est identique', 'Deux allèles différents ont un ADN légèrement différent.'],
    ],
    'Pense au mot « version ».',
    'Compare : même gène, mais allèle différent.',
    'Pense au mot « version ».',
  ),
  qcmG(
    'Pourquoi une cellule humaine a-t-elle deux allèles d’un même gène ?',
    'Il y en a un sur chacun des deux chromosomes de la paire',
    [
      [
        'Elle copie le gène pour le garder en réserve',
        'Le gène n’est pas copié en réserve : il est sur les deux chromosomes.',
      ],
      ['Les deux viennent toujours du même parent', 'Chaque parent transmet un allèle.'],
      ['L’un est dans le noyau, l’autre dans la membrane', 'Les gènes sont tous dans le noyau.'],
    ],
    'Pense aux paires de chromosomes.',
    'Remarque que les chromosomes vont par paires : un allèle sur chacun.',
    'Pense aux 23 paires de chromosomes.',
  ),
  qcmG(
    'Qu’est-ce qu’un porteur sain ?',
    'Une personne qui a reçu un seul allèle muté et qui n’est pas malade',
    [
      ['Une personne malade sans aucun allèle muté', 'Sans allèle muté, la maladie ne se déclare pas.'],
      ['Une personne qui a reçu deux allèles mutés', 'Avec deux allèles mutés, la maladie se déclare.'],
      ['Une personne qui n’a aucun allèle muté', 'Sans allèle muté, la personne n’est pas porteuse.'],
    ],
    'Pense à un seul allèle muté.',
    'Souviens-toi : un seul allèle muté, donc pas malade.',
    'Pense au nombre d’allèles mutés.',
  ),
  qcmG(
    'Pour la drépanocytose, que doit-il se passer pour qu’un enfant soit malade ?',
    'Chaque parent lui transmet l’allèle muté',
    [
      [
        'Un seul parent lui transmet l’allèle muté',
        'Un seul allèle muté ne suffit pas : l’enfant est alors porteur sain.',
      ],
      ['Il a été en contact avec une personne malade', 'Cette maladie ne s’attrape pas.'],
      ['Aucun parent ne lui transmet d’allèle muté', 'Sans allèle muté, la maladie ne se déclare pas.'],
    ],
    'Pense au nombre d’allèles mutés reçus.',
    'Remarque que la maladie se déclare si l’enfant reçoit l’allèle muté des deux parents.',
    'Compte les allèles mutés reçus.',
  ),
  qcmG(
    'Un allèle est une version possible de quoi ?',
    'D’un gène',
    [
      ['D’une cellule', 'Les cellules ne se présentent pas en allèles.'],
      ['D’un chromosome entier', 'Un allèle est la version d’un seul gène.'],
      ['D’un organe', 'Un organe est fait de cellules.'],
    ],
    'Pense au sens du mot.',
    'Souviens-toi qu’un allèle est une version d’un gène.',
    'Pense à la définition d’un allèle.',
  ),
  lierG(
    'Associe chaque mot à ce qu’il désigne',
    [
      ['Allèle', 'version possible d’un gène'],
      ['Allèle muté', 'version dont l’ADN a changé'],
      ['Porteur sain', 'personne qui a reçu un seul allèle muté'],
    ],
    'Commence par le mot le plus familier.',
    'Souviens-toi du sens de chaque mot.',
    'Commence par le mot que tu connais le mieux.',
  ),
];

const NIVEAU3: readonly Modele[] = [
  saisieG(
    'Écris le mot : version possible d’un gène.',
    mot('allèle', 'allèles'),
    [
      ['mutation', 'Une mutation est un changement dans l’ADN, pas une version du gène.'],
      ['chromosome', 'Un chromosome renferme de nombreux gènes.'],
    ],
    'Pense à deux « versions » d’un même gène.',
    'Souviens-toi qu’une version possible d’un gène s’appelle un allèle.',
    'Pense à la définition du mot.',
  ),
  trousG(
    'Complète la phrase sur les copies d’un gène.',
    ['Une cellule a ', ' copies d’un gène : une sur chaque ', ' de la paire.'],
    [
      ['deux', '2'],
      ['chromosome', 'chromosomes'],
    ],
    'Pense aux paires de chromosomes.',
    'Rappelle-toi que les chromosomes vont par paires.',
    'Lis la phrase en entier avant de répondre.',
  ),
  saisieG(
    'Complète l’expression : une personne qui a reçu un seul allèle muté est un porteur…',
    ['sain', 'saine', 'porteur sain', 'porteuse saine'],
    [
      ['malade', 'Avec un seul allèle muté, la personne n’est pas malade.'],
      ['muté', 'L’allèle est muté, pas la personne.'],
    ],
    'La personne n’est pas malade.',
    'Souviens-toi qu’un seul allèle muté rend porteur sain.',
    'Pense au contraire de « malade ».',
  ),
  saisieG(
    'Combien d’allèles d’un gène un enfant reçoit-il de chacun de ses parents ? Écris le nombre.',
    ['1', 'un', 'une'],
    [
      ['2', 'Deux allèles en tout, mais un seul de chaque parent.'],
      ['23', 'Vingt-trois est le nombre de paires de chromosomes.'],
    ],
    'L’enfant reçoit deux allèles en tout.',
    'Remarque qu’il y a deux parents et deux allèles : un de chaque.',
    'Compte les parents et les allèles.',
  ),
  saisieG(
    'Écris le mot : changement dans l’ADN d’un gène qui crée un allèle muté.',
    mot('mutation', 'mutations'),
    [
      ['hérédité', 'L’hérédité est la transmission des gènes.'],
      ['gène', 'Le gène change, mais le changement s’appelle autrement.'],
    ],
    'Pense à ce qui change l’ADN.',
    'Souviens-toi que c’est une mutation qui crée un allèle muté.',
    'Pense au mot « muté ».',
  ),
  trousG(
    'Complète avec le mot qui désigne une version d’un gène.',
    ['Pour un même gène, un enfant reçoit un ', ' de sa mère et un ', ' de son père.'],
    [
      ['allèle', 'allele'],
      ['allèle', 'allele'],
    ],
    'Pense aux deux copies d’un gène.',
    'Rappelle-toi que chaque parent transmet un allèle.',
    'Lis la phrase en entier avant de répondre.',
  ),
];

const TRAITS = [
  'la couleur des pétales',
  'la forme des graines',
  'la longueur du poil',
  'la couleur des plumes',
  'la forme des feuilles',
  'la taille des oreilles',
] as const;

const doubles: Modele = (rng) => {
  const n = rng.int(3, 12);
  const trait = rng.pick(TRAITS);
  return nombre(
    `Dans une cellule d’un animal imaginaire, ${n} gènes, dont celui de ${trait}, existent en deux copies chacun. Écris le nombre total d’allèles.`,
    2 * n,
    [
      [n, 'Tu as compté une seule copie par gène : il y en a deux.'],
      [n + 2, 'Il faut multiplier le nombre de gènes par deux, pas ajouter deux.'],
    ],
    'Chaque gène a deux copies.',
    'Multiplie le nombre de gènes par deux copies.',
    `2 × ${n}`,
    'Cherche combien de copies a chaque gène.',
  );
};

const NIVEAU4: readonly Modele[] = [
  doubles,
  saisieG(
    'Deux parents sont porteurs sains d’une maladie génétique. Écris le risque que leur enfant soit malade, sous la forme « 1 sur … ».',
    ['1 sur 4', 'un sur quatre', '1/4', '1 chance sur 4', 'une chance sur quatre', 'un sur 4', '1 sur quatre'],
    [
      ['1 sur 2', 'Un sur deux est le risque quand un parent est malade et l’autre porteur sain.'],
      ['1 sur 1', 'L’enfant n’est pas certain d’être malade.'],
    ],
    'Les deux parents doivent lui transmettre l’allèle muté.',
    'Souviens-toi : deux parents porteurs sains ont un risque sur quatre.',
    'Rappelle-toi la règle pour deux porteurs sains.',
  ),
  trousG(
    'Complète la phrase.',
    ['Une personne qui a reçu un seul allèle muté est un porteur ', ' : elle n’est pas ', '.'],
    [['sain', 'saine'], ['malade']],
    'Pense à l’état de la personne, malgré son allèle muté.',
    'Rappelle-toi qu’un seul allèle muté ne rend pas malade.',
    'Lis la phrase en entier avant de répondre.',
  ),
  lierG(
    'Associe chaque mot à sa description',
    [
      ['Gène', 'il en existe plusieurs versions'],
      ['Allèle', 'version possible d’un gène'],
      ['Allèle muté', 'version dont l’ADN a changé'],
      ['Porteur sain', 'a reçu un seul allèle muté'],
      ['Hérédité', 'transmission des gènes aux enfants'],
    ],
    'Commence par les mots dont tu es sûr.',
    'Souviens-toi du sens de chaque mot.',
    'Commence par les mots dont tu es sûr.',
  ),
  saisieG(
    'Pour la drépanocytose, un enfant reçoit un allèle muté de son père et un allèle normal de sa mère. Écris comment on décrit cet enfant.',
    ['porteur sain', 'porteuse saine', 'porteur', 'porteuse'],
    [
      ['malade', 'Un seul allèle muté ne suffit pas pour que la maladie se déclare.'],
      ['normal', 'Il a un allèle muté : il est porteur de cet allèle.'],
    ],
    'Compte les allèles mutés reçus.',
    'Remarque qu’il n’a qu’un seul allèle muté sur deux.',
    'Compte les allèles mutés.',
  ),
  saisieG(
    'Écris le nombre d’allèles d’un même gène dans une cellule du corps humain.',
    ['2', 'deux'],
    [
      ['1', 'Il y a une copie du gène sur chaque chromosome de la paire.'],
      ['23', 'Vingt-trois est le nombre de paires de chromosomes.'],
    ],
    'Pense aux chromosomes rangés par paires.',
    'Souviens-toi : un allèle sur chacun des deux chromosomes de la paire.',
    'Pense aux paires de chromosomes.',
  ),
];

const ENFANTS = ['Enfant 1', 'Enfant 2', 'Enfant 3'] as const;

/** Trois enfants et leurs deux allèles (N : normal, m : muté). */
const famille: Modele = (rng) => {
  const profils = rng.shuffle([
    { code: 'N et N', statut: 'sans allèle muté' },
    { code: 'N et m', statut: 'porteur sain' },
    { code: 'm et m', statut: 'malade' },
  ] as const);
  const lignes = ENFANTS.map((e, i) => `${e} : allèles ${profils[i]?.code ?? ''}.`);
  const cible = rng.pick(['malade', 'porteur sain', 'sans allèle muté'] as const);
  const index = profils.findIndex((p) => p.statut === cible);
  const qui = (i: number) => ENFANTS[i] ?? '';
  const prompts = {
    malade: 'Dans cette maladie, la personne est malade si elle a reçu deux allèles mutés. Qui est malade ?',
    'porteur sain': 'Un porteur sain a reçu un seul allèle muté. Qui est porteur sain ?',
    'sans allèle muté': 'Qui n’a reçu aucun allèle muté ?',
  } as const;
  return qcmDoc(rng, 'Allèles de trois enfants (N : normal, m : muté)', lignes, {
    prompt: prompts[cible],
    bonne: qui(index),
    fausses: ENFANTS.filter((_, i) => i !== index).map((e) => {
      const i = ENFANTS.indexOf(e);
      return [e, `${e} est ${profils[i]?.statut ?? ''} : ce n’est pas la réponse.`] as const;
    }),
    indice: 'Compte le nombre de « m » de chaque enfant.',
    pourquoi: 'Compare : compte les « m » de chaque ligne, puis relie ce nombre à la définition.',
    regarde: 'Compte les « m » de chaque enfant.',
  });
};

const DEUX = {
  porteurs: {
    lignes: ['Les deux parents sont porteurs sains.'],
    bonne: 'Un sur quatre',
    pourquoi: 'Souviens-toi que deux porteurs sains ont un risque sur quatre.',
  },
  mixte: {
    lignes: ['Un parent est porteur sain.', 'L’autre parent est malade.'],
    bonne: 'Un sur deux',
    pourquoi: 'Souviens-toi qu’un porteur sain et un malade ont un risque sur deux.',
  },
} as const;

/** Risque pour un enfant selon l'état des deux parents (source : Inserm). */
const risque: Modele = (rng) => {
  const cas = rng.pick(['porteurs', 'mixte'] as const);
  const { lignes, bonne, pourquoi } = DEUX[cas];
  const toutes = ['Un sur quatre', 'Un sur deux', 'Aucun risque', 'Certitude d’être malade'];
  return qcmDoc(rng, 'Famille avec une maladie génétique', lignes, {
    prompt: 'Quel est le risque que leur enfant soit malade ?',
    bonne,
    fausses: toutes
      .filter((t) => t !== bonne)
      .map((t) => [t, `${t} : ce n’est pas le risque de cette famille.`] as const),
    indice: 'Rappelle-toi les deux cas vus dans le cours.',
    pourquoi,
    regarde: 'Repère l’état de chaque parent.',
  });
};

/** Un parent porteur sain, l'autre sans allèle muté : l'enfant ne peut pas être malade. */
const unSeulParent: Modele = (rng) =>
  qcmDoc(
    rng,
    'Famille avec une maladie génétique',
    rng.pick([
      ['La mère est porteuse saine.', 'Le père n’a aucun allèle muté.'],
      ['Le père est porteur sain.', 'La mère n’a aucun allèle muté.'],
    ] as const),
    {
      prompt: 'Leur enfant peut-il être malade ?',
      bonne: 'Non : il ne peut recevoir qu’un seul allèle muté',
      fausses: [
        [
          'Oui, un seul parent suffit',
          'La maladie se déclare seulement si les deux parents transmettent l’allèle muté.',
        ],
        ['Oui, avec un risque sur quatre', 'Ce risque concerne deux parents porteurs sains.'],
        [
          'On ne peut pas savoir : tout dépend du nombre de chromosomes',
          'Les allèles des parents suffisent pour répondre.',
        ],
      ],
      indice: 'Chaque parent doit transmettre un allèle muté.',
      pourquoi: 'Compare : un seul parent a un allèle muté à transmettre.',
      regarde: 'Compte les parents qui ont un allèle muté.',
    },
  );

const NIVEAU5: readonly Modele[] = [famille, risque, unSeulParent];

export const alleles: Skill = {
  id: 'v3-alleles',
  title: 'Les allèles',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'savais-tu',
      text: 'Un même gène peut exister en plusieurs versions : on les appelle des allèles.',
      source: DREPANO,
      citation: 'Version possible d’un gène, qui se distingue par des variations de la séquence nucléotidique.',
    },
    {
      type: 'metier',
      text: 'Certains médecins travaillent dans un département de génétique à l’hôpital et font de la recherche.',
      source: DREPANO,
      citation: 'praticien hospitalier dans le département de génétique de l’hôpital Robert Debré (Paris) et chercheur',
    },
  ],
  lesson: {
    memo: [
      'Un **allèle** est une version possible d’un gène ; une cellule en a deux, un sur chaque chromosome de la paire.',
      'Dans la drépanocytose, un seul allèle muté fait un **porteur sain** ; la maladie se déclare si les deux parents transmettent l’allèle muté.',
      'Risque d’enfant malade : 1 sur 4 si les deux parents sont porteurs sains, 1 sur 2 si l’un est porteur sain et l’autre malade.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « Expliquer comment les phénotypes sont déterminés par les génotypes et par l’action de l’environnement » ; Inserm, dossier « Drépanocytose ».`,
    sources: [PROGRAMME, DREPANO],
  },
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
