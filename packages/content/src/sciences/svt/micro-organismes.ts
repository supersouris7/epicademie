import type { Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import {
  ANTISEPTIQUE,
  BACTERIE,
  HYGIENE,
  MICROBE,
  MICROBIOTE,
  NOSOCOMIALES,
  PATHOGENE,
  VIRUS,
} from './donnees-immunite.ts';
import type { Erreurs } from './nutrition-kit.ts';
import { generer, lierG, mot, ordreG, qcmDoc, qcmG, saisieG, trousG, type Modele } from './genetique-kit.ts';

// ——— Les micro-organismes (3e) ———

const NIVEAU1: readonly Modele[] = [
  qcmG(
    'Choisis ce qu’est un micro-organisme.',
    'Un être vivant minuscule, comme une bactérie',
    [
      ['Un médicament', 'Un médicament est fabriqué pour soigner : ce n’est pas un être vivant.'],
      ['Un organe du corps', 'Un organe fait partie du corps ; un micro-organisme est un être minuscule à part.'],
    ],
    'Le mot « micro » veut dire « petit ».',
    'Retiens qu’un micro-organisme est un être vivant minuscule, comme une bactérie.',
    'Pense à ce qu’on ne voit pas sans microscope.',
  ),
  qcmG(
    'Choisis un exemple de micro-organisme.',
    'Une bactérie',
    [
      ['Un muscle', 'Un muscle est une partie du corps, pas un micro-organisme.'],
      ['Un os', 'Un os est une partie du squelette, pas un micro-organisme.'],
    ],
    'Pense aux bactéries de l’intestin.',
    'Retiens qu’une bactérie est un micro-organisme.',
    'Cherche l’être vivant minuscule.',
  ),
  qcmG(
    'Choisis le mot qui veut dire « qui peut provoquer une maladie ».',
    'Pathogène',
    [
      ['Utile', 'Utile se dit de ce qui rend service, pas de ce qui rend malade.'],
      ['Transparent', 'Transparent décrit ce qu’on voit à travers, pas ce qui rend malade.'],
    ],
    'Ce mot vient du grec « pathos », qui veut dire « souffrance ».',
    'Retiens qu’un micro-organisme pathogène peut provoquer une maladie.',
    'Cherche le mot qui parle de maladie.',
  ),
  qcmG(
    'Les bactéries sont-elles toutes dangereuses ? Choisis la bonne phrase.',
    'Non : certaines bactéries ne rendent pas malade',
    [
      ['Oui : toutes les bactéries rendent malade', 'Des bactéries non pathogènes existent chez l’homme sain.'],
      [
        'Non : il n’y a aucune bactérie dans le corps sain',
        'Un corps sain héberge des bactéries qui ne rendent pas malade.',
      ],
    ],
    'Pense aux bactéries de l’intestin.',
    'Retiens que des bactéries non pathogènes vivent chez l’homme sain.',
    'Pense aux bactéries qui vivent dans un corps en bonne santé.',
  ),
  qcmG(
    'Choisis où vivent des micro-organismes dans un corps en bonne santé.',
    'Sur la peau, dans la bouche et dans l’intestin',
    [
      ['Nulle part : un corps sain n’en a aucun', 'Le corps sain héberge des micro-organismes à plusieurs endroits.'],
      [
        'Seulement dans le sang',
        'Un corps sain héberge aussi des micro-organismes sur la peau, dans la bouche et dans l’intestin.',
      ],
    ],
    'Pense aux endroits en contact avec l’extérieur.',
    'Retiens que la peau, la bouche et l’intestin hébergent des micro-organismes.',
    'Pense à la peau et à l’intestin.',
  ),
  qcmG(
    'Choisis le geste qui limite le passage des germes d’une personne à l’autre.',
    'Se nettoyer les mains',
    [
      ['Se frotter les yeux', 'Se frotter les yeux avec des mains sales aide les germes à entrer.'],
      ['Partager son verre', 'Partager son verre fait passer les germes d’une bouche à l’autre.'],
    ],
    'Pense aux mains, qui touchent tout.',
    'Retiens que se nettoyer les mains est un geste d’hygiène essentiel.',
    'Pense à l’hygiène des mains.',
  ),
];

const NIVEAU2: readonly Modele[] = [
  qcmG(
    'Choisis la bonne définition d’un virus.',
    'Un micro-organisme infectieux, invisible au microscope optique',
    [
      [
        'Une bactérie plus grosse que les autres',
        'Un virus est un micro-organisme différent d’une bactérie, et plus petit.',
      ],
      ['Un médicament contre les bactéries', 'Un médicament contre les bactéries s’appelle un antibiotique.'],
      ['Une cellule de notre corps', 'Un virus n’est pas une cellule de notre corps : il infecte les cellules.'],
    ],
    'Pense à ce qu’on ne voit pas au microscope optique.',
    'Retiens qu’un virus est un micro-organisme infectieux, invisible au microscope optique.',
    'Pense à la taille : un virus est plus petit qu’une bactérie.',
  ),
  lierG(
    'Associe chaque mot à sa description',
    [
      ['Micro-organisme', 'être minuscule, invisible à l’œil nu'],
      ['Pathogène', 'capable de provoquer une maladie'],
      ['Microbiote', 'ensemble des micro-organismes d’un milieu'],
    ],
    'Commence par le mot dont tu es le plus sûr.',
    'Souviens-toi du sens de chaque mot : petit, malade, ensemble.',
    'Commence par le mot que tu connais le mieux.',
  ),
  qcmG(
    'Choisis la phrase vraie sur les micro-organismes du corps.',
    'Beaucoup ne rendent pas malade, comme ceux de l’intestin',
    [
      ['Tous sont pathogènes', 'Des bactéries non pathogènes existent chez l’homme sain.'],
      ['Ils disparaissent à la naissance', 'On en trouve toute la vie sur la peau, dans la bouche et dans l’intestin.'],
      ['Ils n’existent que sur les objets', 'Le corps lui-même en héberge : c’est le microbiote.'],
    ],
    'Pense au microbiote de l’intestin.',
    'Retiens que le corps sain héberge des micro-organismes non pathogènes.',
    'Pense aux micro-organismes qui vivent dans l’intestin.',
  ),
  qcmG(
    'À l’hôpital, comment les germes se transmettent-ils le plus souvent ?',
    'Par les mains',
    [
      ['Uniquement par l’air', 'La transmission est surtout manuportée, c’est-à-dire par les mains.'],
      ['Uniquement par le matériel', 'La transmission est surtout manuportée, c’est-à-dire par les mains.'],
      ['Par la lumière des lampes', 'La lumière ne transporte pas de germes.'],
    ],
    'Pense à ce qui touche les patients et les objets.',
    'Retiens que la transmission est surtout manuportée : l’hygiène des mains est essentielle.',
    'Pense à ce que chacun touche toute la journée.',
  ),
  qcmG(
    'Choisis le rôle d’un antiseptique.',
    'Il s’oppose au développement des germes',
    [
      ['Il fabrique des anticorps', 'Les anticorps sont fabriqués par l’organisme, pas par un antiseptique.'],
      ['Il rend les bactéries plus fortes', 'Un antiseptique s’oppose aux germes, il ne les renforce pas.'],
      ['Il remplace un vaccin', 'Un vaccin prépare le système immunitaire ; un antiseptique agit sur les germes.'],
    ],
    'Pense à ce qu’on met sur une plaie.',
    'Retiens qu’un antiseptique s’oppose au développement des germes.',
    'Pense au produit qu’on met sur une plaie.',
  ),
  qcmG(
    'Choisis le point commun entre une bactérie et un virus.',
    'Ce sont des micro-organismes',
    [
      ['Ce sont des cellules de notre corps', 'Ce sont des micro-organismes extérieurs à notre corps.'],
      ['Ce sont des médicaments', 'Un médicament n’est pas un être vivant.'],
      ['Ce sont des vaccins', 'Un vaccin contient une forme atténuée ou des morceaux d’un agent infectieux.'],
    ],
    'Pense au mot qui désigne les êtres minuscules.',
    'Retiens que bactéries et virus sont tous deux des micro-organismes.',
    'Pense à leur taille.',
  ),
];

const NIVEAU3: readonly Modele[] = [
  saisieG(
    'Écris le mot : ensemble des micro-organismes qui vivent dans un milieu, comme l’intestin.',
    [...mot('microbiote'), 'flore', 'la flore', 'flore intestinale', 'la flore intestinale'],
    [
      ['microbe', 'Un microbe est un seul micro-organisme ; l’ensemble s’appelle autrement.'],
      ['virus', 'Un virus est un micro-organisme ; l’ensemble de ceux d’un milieu s’appelle autrement.'],
    ],
    'Son nom commence par « micro ».',
    'Retiens que l’ensemble des micro-organismes d’un milieu s’appelle un microbiote.',
    'Pense aux micro-organismes de l’intestin.',
  ),
  saisieG(
    'Écris le mot qui veut dire « capable de provoquer une maladie ».',
    mot('pathogène', 'pathogènes'),
    [
      ['utile', 'Utile ne veut pas dire « qui rend malade ».'],
      ['bactérie', 'Une bactérie est un micro-organisme ; le mot attendu décrit sa capacité à rendre malade.'],
    ],
    'Il se termine par « gène », comme « engendrer ».',
    'Retiens qu’un micro-organisme pathogène est capable de provoquer une maladie.',
    'Pense au mot qui parle de maladie.',
  ),
  trousG(
    'Complète la phrase sur les virus.',
    ['Un virus ne possède qu’un seul type d’acide nucléique : l’ADN ou l’', '.'],
    [['ARN', 'arn']],
    'Pense à l’autre acide nucléique que tu connais.',
    'Retiens qu’un virus ne contient que de l’ADN ou que de l’ARN.',
    'Lis la phrase en entier avant de répondre.',
  ),
  trousG(
    'Complète la phrase sur l’hôpital.',
    ['À l’hôpital, la transmission des germes est principalement ', '.'],
    [['manuportée', 'manuportee']],
    'Pense à ce qui transporte les germes de patient en patient.',
    'Retiens que la transmission est principalement manuportée, donc par les mains.',
    'Lis la phrase en entier avant de répondre.',
  ),
  saisieG(
    'Écris le mot : produit qui s’oppose au développement des germes sur une plaie.',
    mot('antiseptique', 'antiseptiques'),
    [
      ['antibiotique', 'Un antibiotique est un médicament contre les bactéries, pris pour soigner une infection.'],
      ['vaccin', 'Un vaccin prépare le système immunitaire avant la maladie.'],
    ],
    'Son nom commence par « anti » et finit par « septique ».',
    'Retiens qu’un antiseptique s’oppose au développement des germes.',
    'Pense au produit qu’on met sur une écorchure.',
  ),
  ordreG(
    'Range ces étapes d’une contamination par les mains.',
    [
      'Une main touche un objet qui porte des germes',
      'Les germes restent sur la main',
      'La main touche la bouche ou le nez',
      'Les germes entrent dans le corps',
    ],
    'Commence par le contact avec l’objet.',
    'Suis le trajet des germes : objet, main, visage, corps.',
    'Suis le trajet des germes pas à pas.',
  ),
];

const NIVEAU4: readonly Modele[] = [
  lierG(
    'Associe chaque mot à sa description',
    [
      ['Bactérie', 'micro-organisme formé d’une seule cellule'],
      ['Virus', 'micro-organisme invisible au microscope optique'],
      ['Pathogène', 'qui peut provoquer une maladie'],
      ['Microbiote', 'ensemble des micro-organismes d’un milieu'],
      ['Antiseptique', 'produit qui s’oppose au développement des germes'],
    ],
    'Commence par les mots dont tu es sûr.',
    'Souviens-toi du sens de chaque mot.',
    'Commence par le mot que tu connais le mieux.',
  ),
  saisieG(
    'À l’hôpital, les germes passent d’un malade à l’autre par les mains. Écris le mot qui décrit cette transmission.',
    ['manuportée', 'manuportee', 'voie manuportée', 'par voie manuportée', 'transmission manuportée', 'manuportés'],
    [
      ['aérienne', 'Dans ce cas, les germes passent par les mains, pas par l’air.'],
      ['alimentaire', 'Dans ce cas, les germes ne passent pas par les aliments.'],
    ],
    'Le mot commence par « manu », comme « main ».',
    'Retiens que la transmission par les mains est dite manuportée.',
    'Cherche le mot qui contient « manu », la main.',
  ),
  saisieG(
    'Écris le nom de l’ensemble des micro-organismes qui vivent sur la peau d’une personne en bonne santé.',
    [
      'microbiote',
      'le microbiote',
      'microbiote cutané',
      'microbiote de la peau',
      'le microbiote cutané',
      'flore cutanée',
      'la flore cutanée',
      'le microbiote de la peau',
      'flore de la peau',
      'la flore de la peau',
    ],
    [
      ['pathogènes', 'Ces micro-organismes ne rendent pas forcément malade.'],
      ['antiseptique', 'Un antiseptique est un produit contre les germes, pas un ensemble de micro-organismes.'],
    ],
    'Pense au mot de la première question de ce chapitre.',
    'Retiens que l’ensemble des micro-organismes de la peau forme le microbiote de la peau.',
    'Pense à l’ensemble des micro-organismes d’un milieu.',
  ),
  trousG(
    'Complète la phrase sur le virus.',
    ['Un virus est invisible au ', ' optique.'],
    [['microscope']],
    'Pense à l’instrument qui grossit les petits objets.',
    'Retiens qu’un virus est invisible au microscope optique.',
    'Lis la phrase en entier avant de répondre.',
  ),
  ordreG(
    'Range ces étapes d’une transmission des germes à l’hôpital.',
    [
      'Un soignant touche un patient porteur de germes',
      'Les germes passent sur les mains du soignant',
      'Le soignant va voir un deuxième patient sans se nettoyer les mains',
      'Il touche le deuxième patient',
      'Les germes passent au deuxième patient',
    ],
    'Commence par le contact avec le premier patient.',
    'Suis le trajet des germes de patient en patient.',
    'Suis le trajet des germes pas à pas.',
  ),
];

interface Cas {
  readonly titre: string;
  readonly lignes: readonly string[];
  readonly prompt: string;
  readonly bonne: string;
  readonly fausses: readonly (readonly [string, string])[];
  readonly indice: string;
  readonly pourquoi: string;
  readonly regarde: string;
}

const typeMicro: Modele = (rng) => {
  const cas = rng.pick<Cas>([
    {
      titre: 'Fiche de laboratoire (texte écrit pour l’exercice)',
      lignes: [
        'Observation : micro-organisme formé d’une seule cellule.',
        'Il se multiplie en se divisant en deux (scission).',
        'On le voit au microscope optique.',
      ],
      prompt: 'Choisis le type de micro-organisme décrit par cette fiche.',
      bonne: 'Une bactérie',
      fausses: [
        ['Un virus', 'Un virus est invisible au microscope optique.'],
        ['Un antibiotique', 'Un antibiotique est un médicament, pas un micro-organisme.'],
        ['Un anticorps', 'Un anticorps est fabriqué par l’organisme, ce n’est pas un micro-organisme.'],
      ],
      indice: 'Compare avec la taille d’un virus.',
      pourquoi: 'Remarque qu’il est visible au microscope optique et formé d’une cellule : c’est une bactérie.',
      regarde: 'Lis les trois lignes et cherche ce qui le distingue d’un virus.',
    },
    {
      titre: 'Fiche de laboratoire (texte écrit pour l’exercice)',
      lignes: [
        'Observation : micro-organisme infectieux invisible au microscope optique.',
        'Il ne contient qu’un seul type d’acide nucléique, de l’ARN.',
        'Il modifie les cellules qu’il infecte.',
      ],
      prompt: 'Choisis le type de micro-organisme décrit par cette fiche.',
      bonne: 'Un virus',
      fausses: [
        ['Une bactérie', 'Une bactérie est visible au microscope optique.'],
        ['Un antiseptique', 'Un antiseptique est un produit, pas un micro-organisme.'],
        ['Un microbiote', 'Un microbiote est un ensemble de micro-organismes, pas un seul.'],
      ],
      indice: 'Regarde ce qui est invisible au microscope optique.',
      pourquoi: 'Remarque qu’il n’a que de l’ARN et qu’il est invisible au microscope optique : c’est un virus.',
      regarde: 'Lis les trois lignes et cherche le type d’acide nucléique.',
    },
  ]);
  return qcmDoc(rng, cas.titre, cas.lignes, cas);
};

const microbiotePeau: Modele = (rng) => {
  const n = rng.pick([180, 200, 240]);
  const lieu = rng.pick(['la peau', 'la bouche', 'l’intestin']);
  return qcmDoc(
    rng,
    'Analyse d’un élève en bonne santé (texte écrit pour l’exercice)',
    [
      `Prélèvement sur ${lieu} d’un élève en pleine forme.`,
      `On y compte ${n} espèces de micro-organismes différentes.`,
      'L’élève n’a aucun symptôme de maladie.',
    ],
    {
      prompt: 'Choisis la conclusion que permet ce document.',
      bonne: 'Ces micro-organismes forment un microbiote : ils ne sont pas tous pathogènes',
      fausses: [
        ['Tous ces micro-organismes sont pathogènes', 'L’élève n’a aucun symptôme : ils ne rendent pas malade.'],
        [
          'Cet élève n’a pas de défense contre les germes',
          'Le document ne parle pas des défenses, il parle de micro-organismes présents sans maladie.',
        ],
        [
          'Il faut éliminer tous ces micro-organismes',
          'Ils vivent sur l’élève sans rendre malade : ils font partie de son microbiote.',
        ],
      ],
      indice: 'Cherche si l’élève est malade.',
      pourquoi: 'Remarque que l’élève n’a aucun symptôme : ces micro-organismes ne sont pas tous pathogènes.',
      regarde: 'Lis les trois lignes et cherche les symptômes.',
    },
  );
};

const mains: Modele = (rng) => {
  const service = rng.pick(['de chirurgie', 'de pédiatrie', 'de médecine']);
  const avant = rng.pick([12, 15, 18]);
  const apres = rng.pick([4, 5, 6]);
  return qcmDoc(
    rng,
    'Relevé d’un service d’hôpital (texte écrit pour l’exercice)',
    [
      `Service ${service} : ${avant} infections en un an avant l’installation de gel pour les mains.`,
      `Après l’installation, et l’usage du gel avant chaque soin : ${apres} infections en un an.`,
    ],
    {
      prompt: 'Choisis la conclusion qui s’appuie sur ce relevé.',
      bonne: 'L’hygiène des mains peut limiter la transmission des germes',
      fausses: [
        [
          'Le gel pour les mains remplace un vaccin',
          'Un vaccin prépare le système immunitaire ; le gel limite le passage des germes.',
        ],
        [
          'Les germes ne passent jamais par les mains',
          'À l’hôpital, la transmission des germes est principalement manuportée.',
        ],
        ['Le nombre d’infections a augmenté', `Il est passé de ${avant} à ${apres} : il a diminué.`],
      ],
      indice: 'Compare les deux nombres.',
      pourquoi: `Remarque que le nombre d’infections passe de ${avant} à ${apres} avec l’hygiène des mains.`,
      regarde: 'Compare le nombre d’infections avant et après le gel.',
    },
  );
};

const piegeAntiseptique: Modele = (rng) => {
  const cas = rng.pick<{ lignes: string[]; bonne: string; fausses: Erreurs }>([
    {
      lignes: ['Un élève s’est écorché le genou en tombant.', 'L’infirmière nettoie la plaie avec un produit.'],
      bonne: 'Un antiseptique, qui s’oppose au développement des germes',
      fausses: [
        [
          'Un vaccin, qui prépare le système immunitaire à l’avance',
          'Un vaccin se fait avant la maladie, il ne nettoie pas une plaie.',
        ],
        [
          'Un antibiotique, médicament qu’on avale pour soigner une infection',
          'Un antibiotique agit dans le corps contre une infection : il ne sert pas à nettoyer une plaie.',
        ],
        [
          'Un virus, qui infecte les cellules',
          'Un virus provoque des infections ; on ne l’utilise pas pour soigner une plaie.',
        ],
      ],
    },
    {
      lignes: ['Un cuisinier se coupe le doigt.', 'Il nettoie la coupure avec un produit contre les germes.'],
      bonne: 'Un antiseptique, qui s’oppose au développement des germes',
      fausses: [
        [
          'Un vaccin, qui prépare le système immunitaire à l’avance',
          'Un vaccin se fait avant la maladie, il ne nettoie pas une plaie.',
        ],
        [
          'Un antibiotique, médicament qu’on avale pour soigner une infection',
          'Un antibiotique agit dans le corps contre une infection : il ne sert pas à nettoyer une plaie.',
        ],
        [
          'Un virus, qui infecte les cellules',
          'Un virus provoque des infections ; on ne l’utilise pas pour soigner une plaie.',
        ],
      ],
    },
  ]);
  return qcmDoc(rng, 'Une situation du quotidien (texte écrit pour l’exercice)', cas.lignes, {
    prompt: 'Choisis le produit utilisé sur la plaie.',
    bonne: cas.bonne,
    fausses: cas.fausses,
    indice: 'Pense au produit qui agit sur les germes d’une plaie.',
    pourquoi: 'Remarque qu’on nettoie la plaie : un antiseptique s’oppose au développement des germes.',
    regarde: 'Lis ce que fait la personne sur la plaie.',
  });
};

const NIVEAU5: readonly Modele[] = [typeMicro, microbiotePeau, mains, piegeAntiseptique];

export const microOrganismes: Skill = {
  id: 'v3-micro-organismes',
  title: 'Les micro-organismes',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'savais-tu',
      text: 'Ta peau, ta bouche et tes poumons hébergent chacun leur microbiote.',
      source: MICROBIOTE,
      citation:
        'Dans l’organisme, il existe différents microbiotes : au niveau de la peau, de la bouche, du vagin, des poumons…',
    },
    {
      type: 'usage',
      text: 'L’hygiène des mains est une mesure essentielle de prévention.',
      source: NOSOCOMIALES,
      citation: 'L’hygiène des mains par friction hydro-alcoolique est donc une mesure essentielle de prévention',
    },
  ],
  lesson: {
    memo: [
      'Les **micro-organismes** sont des êtres minuscules : **bactéries**, **virus**, champignons, et ceux d’un milieu forment un **microbiote**.',
      'Un micro-organisme **pathogène** peut rendre malade, mais beaucoup ne rendent pas malade.',
      'L’**hygiène** des mains et les **antiseptiques** limitent le passage des **germes**.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « Relier le monde microbien hébergé par notre organisme et son fonctionnement » ; Académie française ; Inserm.`,
    sources: [PROGRAMME, MICROBE, BACTERIE, PATHOGENE, VIRUS, MICROBIOTE, NOSOCOMIALES, HYGIENE, ANTISEPTIQUE],
  },
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
