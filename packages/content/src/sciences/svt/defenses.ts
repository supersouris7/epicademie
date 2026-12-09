import type { Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { ANTICORPS, ANTIGENE, PHAGOCYTOSE, VACCINS } from './donnees-immunite.ts';
import { generer, lierG, mot, ordreG, qcmDoc, qcmG, saisieG, trousG, type Modele } from './genetique-kit.ts';

// ——— Les défenses de l'organisme (3e) ———

const MEMOIRE = [
  'cellules mémoire',
  'cellules mémoires',
  'cellules de mémoire',
  'cellules immunitaires mémoire',
  'cellules immunitaires mémoires',
  'cellules immunitaires à mémoire',
  'cellules mémoire immunitaires',
  'les cellules mémoire',
  'mémoire immunitaire',
  'la mémoire immunitaire',
  'cellules memoire',
  'cellules immunitaires memoire',
  'lymphocytes mémoire',
  'lymphocytes memoire',
  'lymphocytes mémoires',
  'les lymphocytes mémoire',
  'lymphocytes B mémoire',
  'lymphocytes B mémoires',
  'cellules à mémoire',
  'les cellules immunitaires mémoire',
  'cellules mémoire immunitaire',
];

const NIVEAU1: readonly Modele[] = [
  qcmG(
    'Choisis ce que fait une cellule qui réalise la phagocytose.',
    'Elle englobe et digère des particules ou des micro-organismes',
    [
      ['Elle fabrique un vaccin', 'Un vaccin est préparé en laboratoire, pas par une cellule qui digère.'],
      [
        'Elle transporte le dioxygène',
        'Transporter le dioxygène n’a rien à voir avec la défense contre les micro-organismes.',
      ],
    ],
    'Le mot « phagocytose » veut dire « manger une cellule ».',
    'Retiens que la phagocytose consiste à englober et digérer.',
    'Pense à une cellule qui « mange » un intrus.',
  ),
  qcmG(
    'Choisis ce qu’est un anticorps.',
    'Une substance fabriquée par l’organisme contre un corps étranger',
    [
      ['Un médicament pris contre une bactérie', 'Un médicament contre les bactéries s’appelle un antibiotique.'],
      [
        'Un micro-organisme pathogène',
        'Un micro-organisme pathogène provoque une maladie ; l’anticorps aide à lutter contre lui.',
      ],
    ],
    'Il est fabriqué par ton corps, pas acheté en pharmacie.',
    'Retiens qu’un anticorps est une substance fabriquée par l’organisme contre un corps étranger.',
    'Pense à ce que fabrique l’organisme pour se défendre.',
  ),
  qcmG(
    'Choisis ce qu’est un antigène.',
    'Une substance étrangère qui provoque la fabrication d’anticorps',
    [
      ['Une cellule de la peau', 'Une cellule de la peau fait partie du corps ; un antigène est étranger.'],
      ['Une substance qui détruit les anticorps', 'Au contraire, un antigène provoque la fabrication d’anticorps.'],
    ],
    'Dans « antigène », « gène » vient de « engendrer » : pense à ce qui fait naître les anticorps.',
    'Retiens qu’un antigène provoque la formation d’anticorps spécifiques.',
    'Pense à ce qui déclenche la fabrication d’anticorps.',
  ),
  qcmG(
    'Choisis le nom de l’ensemble des moyens de défense du corps contre les micro-organismes pathogènes.',
    'Le système immunitaire',
    [
      ['Le système digestif', 'Le système digestif transforme les aliments.'],
      [
        'Le système nerveux',
        'Le système nerveux transmet des messages ; il ne défend pas contre les micro-organismes.',
      ],
    ],
    'Le mot commence par « immun », comme « immunisé ».',
    'Retiens que le système immunitaire défend l’organisme contre les micro-organismes pathogènes.',
    'Pense au mot « immunité ».',
  ),
  qcmG(
    'Choisis ce que produit l’organisme face à un antigène.',
    'Des anticorps',
    [
      ['Des antibiotiques', 'Un antibiotique est un médicament, pas une substance fabriquée par l’organisme.'],
      ['Des vaccins', 'Un vaccin est préparé en laboratoire, pas fabriqué par l’organisme.'],
    ],
    'Le nom de la substance contient « corps ».',
    'Retiens que l’organisme fabrique des anticorps contre un antigène.',
    'Pense à la définition de l’antigène.',
  ),
  qcmG(
    'Choisis ce qui se passe quand un micro-organisme pathogène entre dans le corps.',
    'L’organisme déclenche une réaction immunitaire',
    [
      ['L’organisme arrête toute défense', 'Au contraire, le système immunitaire se met en action.'],
      ['L’organisme fabrique un antibiotique', 'Un antibiotique est un médicament, pas une réaction du corps.'],
    ],
    'Pense à une défense du corps.',
    'Retiens que l’entrée d’un micro-organisme pathogène déclenche une réaction immunitaire.',
    'Pense à ce que fait ton corps contre un intrus.',
  ),
];

const NIVEAU2: readonly Modele[] = [
  qcmG(
    'Choisis la réponse immunitaire locale, rapide et non spécifique.',
    'La réponse innée',
    [
      ['La réponse adaptative', 'La réponse adaptative est plus lente et spécifique.'],
      ['La réponse mémoire', 'La mémoire fait partie de la réponse adaptative, pas de la réponse innée.'],
      ['La réponse antibiotique', 'Un antibiotique est un médicament, pas une réponse du corps.'],
    ],
    'Pense à la réponse présente dès la naissance.',
    'Retiens que la réponse innée est locale, rapide et non spécifique.',
    'Pense à la réponse qui arrive la première.',
  ),
  qcmG(
    'Choisis la réponse qui reconnaît précisément l’agent infectieux et le garde en mémoire.',
    'La réponse adaptative',
    [
      ['La réponse innée', 'La réponse innée n’est pas spécifique de l’agent infectieux.'],
      ['La phagocytose seule', 'La phagocytose englobe et digère, mais ne garde pas l’agent en mémoire.'],
      ['L’hygiène des mains', 'L’hygiène est un geste de prévention, pas une réponse du corps.'],
    ],
    'Pense à la réponse plus lente mais plus efficace.',
    'Retiens que la réponse adaptative est spécifique et garde l’agent en mémoire.',
    'Pense à la réponse « spécifique ».',
  ),
  lierG(
    'Associe chaque mot à son rôle',
    [
      ['Phagocytose', 'englober et digérer un intrus'],
      ['Anticorps', 'substance contre un antigène précis'],
      ['Lymphocyte B', 'cellule qui produit les anticorps'],
    ],
    'Commence par le mot dont tu es le plus sûr.',
    'Souviens-toi : manger, substance, cellule.',
    'Commence par le mot que tu connais le mieux.',
  ),
  qcmG(
    'Choisis la cellule qui produit des anticorps.',
    'Un lymphocyte B',
    [
      ['Un macrophage', 'Un macrophage absorbe et digère les corps étrangers, il ne produit pas d’anticorps.'],
      ['Une bactérie', 'Une bactérie est un micro-organisme, pas une cellule de défense.'],
      ['Un virus', 'Un virus est un micro-organisme, pas une cellule de défense.'],
    ],
    'La lettre B est dans le nom de la cellule.',
    'Retiens que les lymphocytes B produisent les anticorps.',
    'Pense à la lettre B.',
  ),
  qcmG(
    'Choisis ce qui garde l’agent infectieux en mémoire pendant plusieurs années.',
    'Des cellules immunitaires « mémoire »',
    [
      ['Les antiseptiques', 'Un antiseptique agit sur les germes de la plaie, pas dans le corps.'],
      ['L’hygiène des mains', 'L’hygiène limite le passage des germes, elle ne garde rien en mémoire.'],
      ['Les antibiotiques', 'Un antibiotique est un médicament : il ne garde aucun souvenir d’un agent infectieux.'],
    ],
    'Le mot-clé est « mémoire ».',
    'Retiens que des cellules « mémoire » gardent l’agent en mémoire plusieurs années.',
    'Cherche le mot « mémoire ».',
  ),
  qcmG(
    'Choisis pourquoi l’organisme réagit mieux à une deuxième rencontre avec le même agent.',
    'Des cellules mémoire reconnaissent déjà cet agent',
    [
      ['Les antibiotiques restent dans le sang', 'Les antibiotiques n’ont aucun rôle dans cette réaction.'],
      ['L’agent infectieux devient plus faible', 'C’est l’organisme qui est mieux préparé, pas l’agent qui change.'],
      ['La peau devient plus épaisse', 'L’épaisseur de la peau n’a pas de lien avec cette réaction.'],
    ],
    'Pense à ce qui garde le souvenir de l’agent.',
    'Retiens que les cellules mémoire reconnaissent l’agent et accélèrent la réponse.',
    'Pense à la mémoire immunitaire.',
  ),
];

const NIVEAU3: readonly Modele[] = [
  saisieG(
    'Écris le nom de la substance fabriquée par l’organisme contre un corps étranger.',
    mot('anticorps'),
    [
      ['antibiotique', 'Un antibiotique est un médicament, pas une substance fabriquée par l’organisme.'],
      ['vaccin', 'Un vaccin est préparé en laboratoire, pas fabriqué par l’organisme.'],
    ],
    'Son nom contient « corps ».',
    'Retiens que l’organisme fabrique des anticorps contre un corps étranger.',
    'Pense au mot qui commence par « anti ».',
  ),
  saisieG(
    'Écris le nom de la substance étrangère qui provoque la fabrication d’anticorps.',
    mot('antigène', 'antigènes'),
    [
      ['anticorps', 'L’anticorps est fabriqué par l’organisme : il répond à l’antigène.'],
      ['antibiotique', 'Un antibiotique est un médicament, pas une substance qui déclenche des anticorps.'],
    ],
    'Son nom contient « gène », comme « engendrer ».',
    'Retiens qu’un antigène provoque la formation d’anticorps.',
    'Pense au mot qui commence par « anti » et finit par « gène ».',
  ),
  saisieG(
    'Écris le mot : englobement et digestion d’une particule par une cellule.',
    mot('phagocytose'),
    [
      ['phagocyte', 'Le phagocyte est la cellule ; le mot attendu désigne le mécanisme.'],
      ['mutation', 'Une mutation change l’ADN, elle ne digère rien.'],
    ],
    'Son nom commence par « phago », qui veut dire « manger ».',
    'Retiens que ce mécanisme s’appelle la phagocytose.',
    'Cherche le mot qui commence par « phago ».',
  ),
  trousG(
    'Complète la phrase sur les anticorps.',
    ['Les ', ' B produisent des anticorps.'],
    [['lymphocytes', 'lymphocyte']],
    'Cherche la cellule dont le nom contient « cyte ».',
    'Retiens que les lymphocytes B produisent des anticorps.',
    'Lis la phrase en entier avant de répondre.',
  ),
  trousG(
    'Complète la phrase sur la réponse immunitaire rapide.',
    ['La réponse ', ' est locale et rapide, mais elle n’est pas spécifique.'],
    [['innée', 'innee', 'inné']],
    'Cherche l’adjectif qui veut dire « présente dès la naissance ».',
    'Retiens que la réponse innée est locale et rapide.',
    'Lis la phrase en entier avant de répondre.',
  ),
  ordreG(
    'Range les étapes d’une réaction immunitaire.',
    [
      'Un micro-organisme pathogène entre dans le corps',
      'Les cellules immunitaires repèrent l’antigène',
      'Les lymphocytes B fabriquent des anticorps',
      'Des cellules mémoire gardent l’agent en mémoire',
    ],
    'Commence par l’entrée du micro-organisme.',
    'Suis l’ordre : entrée, repérage, anticorps, mémoire.',
    'Suis le trajet de la défense pas à pas.',
  ),
];

const NIVEAU4: readonly Modele[] = [
  lierG(
    'Associe chaque mot à sa description',
    [
      ['Antigène', 'substance étrangère qui déclenche la réponse'],
      ['Anticorps', 'substance fabriquée contre un antigène précis'],
      ['Phagocytose', 'englobement et digestion d’une particule'],
      ['Réponse innée', 'locale et rapide, non spécifique'],
      ['Réponse adaptative', 'plus lente, spécifique, avec mémoire'],
    ],
    'Commence par les mots dont tu es sûr.',
    'Souviens-toi du rôle de chaque mot.',
    'Commence par le mot que tu connais le mieux.',
  ),
  saisieG(
    'Écris le nom des cellules qui gardent un agent infectieux en mémoire pendant plusieurs années.',
    MEMOIRE,
    [
      [
        'lymphocytes B',
        'Les lymphocytes B fabriquent les anticorps ; ce sont les cellules mémoire qui gardent le souvenir.',
      ],
      ['anticorps', 'Les anticorps sont des substances, pas des cellules.'],
    ],
    'Le nom de ces cellules contient le mot « mémoire ».',
    'Retiens que les cellules mémoire gardent l’agent infectieux en mémoire.',
    'Cherche les cellules dont le nom parle de souvenir.',
  ),
  saisieG(
    'Écris le nom de la cellule immunitaire qui produit les anticorps.',
    ['lymphocyte B', 'lymphocytes B', 'un lymphocyte B', 'les lymphocytes B', 'lymphocyte b', 'lymphocytes b'],
    [
      ['macrophage', 'Un macrophage absorbe et digère les corps étrangers, il ne produit pas d’anticorps.'],
      ['antigène', 'Un antigène est une substance étrangère, pas une cellule du corps.'],
    ],
    'Son nom se termine par une lettre : B.',
    'Retiens que les anticorps sont produits par les lymphocytes B.',
    'Pense à la cellule dont le nom se termine par B.',
  ),
  trousG(
    'Complète la phrase sur les deux réponses immunitaires.',
    ['La réponse ', ' est plus lente que la réponse innée, mais elle est ', ' de l’agent repéré.'],
    [
      ['adaptative', 'adaptive'],
      ['spécifique', 'specifique'],
    ],
    'Pense à la seconde réponse : plus lente, mais elle vise un seul agent.',
    'Retiens que la réponse adaptative est lente mais spécifique.',
    'Lis la phrase en entier avant de répondre.',
  ),
  ordreG(
    'Range ces étapes de la réponse immunitaire, de la première à la dernière.',
    [
      'Un virus entre dans le corps',
      'La réponse innée, locale et rapide, se met en place',
      'La réponse adaptative, plus lente, s’active',
      'Des anticorps spécifiques sont produits',
      'Des cellules mémoire restent dans l’organisme',
    ],
    'Commence par l’entrée du virus.',
    'Suis l’ordre : innée, adaptative, anticorps, mémoire.',
    'Suis le trajet de la défense pas à pas.',
  ),
];

const retard: Modele = (rng) => {
  const j1 = rng.pick([3, 4, 5]);
  const j2 = rng.pick([10, 12, 14]);
  return qcmDoc(
    rng,
    'Suivi d’un patient infecté (texte écrit pour l’exercice)',
    [
      'Jour 0 : une bactérie jamais rencontrée entre dans le corps.',
      `Jour ${j1} : très peu d’anticorps contre cette bactérie.`,
      `Jour ${j2} : beaucoup d’anticorps contre cette bactérie.`,
    ],
    {
      prompt: 'Choisis l’explication du retard des anticorps.',
      bonne: 'La réponse adaptative est plus lente à se mettre en marche',
      fausses: [
        [
          'Le corps n’a aucune défense avant les anticorps',
          'La réponse innée est locale et rapide : elle agit avant les anticorps.',
        ],
        [
          'Les anticorps sont des antibiotiques',
          'Un antibiotique est un médicament, pas une substance fabriquée par l’organisme.',
        ],
        ['Il n’y a jamais eu de contact avec la bactérie', 'Le jour 0, la bactérie est bien entrée dans le corps.'],
      ],
      indice: 'Compare les jours 0, 3 et 10.',
      pourquoi: 'Remarque que les anticorps arrivent plus tard : la réponse adaptative est plus lente.',
      regarde: 'Lis les trois jours et compare la quantité d’anticorps.',
    },
  );
};

const secondContact: Modele = (rng) => {
  const j1 = rng.pick([10, 12, 14]);
  const j2 = rng.pick([2, 3, 4]);
  return qcmDoc(
    rng,
    'Deux infections par la même bactérie (texte écrit pour l’exercice)',
    [
      `Première infection : les anticorps sont nombreux au bout de ${j1} jours.`,
      `Même bactérie, un an plus tard : les anticorps sont nombreux au bout de ${j2} jours.`,
    ],
    {
      prompt: 'Choisis la cause de cette réaction plus rapide.',
      bonne: 'Des cellules mémoire gardent cette bactérie en mémoire',
      fausses: [
        [
          'La bactérie est devenue moins dangereuse',
          'Le document ne dit rien sur la bactérie : il décrit la réaction du corps.',
        ],
        ['Un antibiotique a été pris', 'Le document ne parle pas d’antibiotique.'],
        ['La réponse innée a remplacé les anticorps', 'Les anticorps sont bien produits, mais plus vite.'],
      ],
      indice: 'Compare les deux durées.',
      pourquoi: `Remarque que les anticorps arrivent en ${j2} jours au lieu de ${j1} : le corps garde le souvenir de la bactérie.`,
      regarde: 'Compare les deux durées avant l’arrivée des anticorps.',
    },
  );
};

const innee: Modele = (rng) => {
  const cas = rng.pick([
    {
      lignes: [
        'Réponse A : elle démarre en quelques heures, sur le lieu de l’infection.',
        'Elle est la même pour tous les micro-organismes.',
      ],
      bonne: 'La réponse innée',
      mauvaise: 'La réponse adaptative',
      pourquoi:
        'Remarque qu’elle est locale, rapide et identique pour tous les micro-organismes : c’est la réponse innée.',
    },
    {
      lignes: [
        'Réponse B : elle démarre plus lentement, mais elle vise un seul agent précis.',
        'Elle laisse des cellules mémoire.',
      ],
      bonne: 'La réponse adaptative',
      mauvaise: 'La réponse innée',
      pourquoi: 'Remarque qu’elle est lente, précise, avec des cellules mémoire : c’est la réponse adaptative.',
    },
  ]);
  return qcmDoc(rng, 'Deux réponses du corps (texte écrit pour l’exercice)', cas.lignes, {
    prompt: 'Choisis le nom de la réponse décrite.',
    bonne: cas.bonne,
    fausses: [
      [cas.mauvaise, 'Cette réponse a les caractéristiques inverses de celles du document.'],
      ['La réponse antiseptique', 'Un antiseptique est un produit utilisé sur une plaie, pas une réponse du corps.'],
      ['La réponse vaccinale seule', 'Un vaccin n’est pas décrit dans ce document.'],
    ],
    indice: 'Compare la vitesse et la précision de la réponse.',
    pourquoi: cas.pourquoi,
    regarde: 'Lis la vitesse de la réponse et ce qu’elle vise.',
  });
};

const specifique: Modele = (rng) => {
  const [a, b] = rng.pick([
    ['A', 'B'],
    ['X', 'Y'],
    ['M', 'N'],
  ] as const);
  return qcmDoc(
    rng,
    'Test sur le sang d’un patient (texte écrit pour l’exercice)',
    [
      `Antigène ${a} : les anticorps du patient réagissent.`,
      `Antigène ${b} : les anticorps du patient ne réagissent pas.`,
    ],
    {
      prompt: 'Choisis ce que montre ce test.',
      bonne: `Les anticorps de ce patient reconnaissent l’antigène ${a}, pas l’antigène ${b}`,
      fausses: [
        [
          'Les anticorps réagissent avec tous les antigènes',
          `Le test montre qu’ils ne réagissent pas avec l’antigène ${b}.`,
        ],
        ['Le patient n’a jamais fabriqué d’anticorps', 'Le test montre que des anticorps réagissent avec un antigène.'],
        [`L’antigène ${b} est un antibiotique`, 'Un antigène est une substance étrangère, pas un médicament.'],
      ],
      indice: 'Regarde ce qui réagit et ce qui ne réagit pas.',
      pourquoi: 'Remarque que les anticorps réagissent avec un seul antigène : ils sont spécifiques.',
      regarde: 'Lis les deux lignes du test.',
    },
  );
};

const NIVEAU5: readonly Modele[] = [retard, secondContact, innee, specifique];

export const defenses: Skill = {
  id: 'v3-defenses',
  title: 'Les défenses de l’organisme',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'histoire',
      text: 'En 1882, Metchnikov a découvert comment des cellules luttent contre les germes pathogènes.',
      source: PHAGOCYTOSE,
      citation:
        'La phagocytose, mécanisme cellulaire de lutte contre les germes pathogènes, fut découverte par E. Metchnikov en 1882',
    },
    {
      type: 'savais-tu',
      text: 'Des cellules de ton corps gardent un agent infectieux en mémoire pendant plusieurs années.',
      source: VACCINS,
      citation:
        'Elle est en effet la seule qui permet d’obtenir des cellules immunitaires qui gardent l’agent pathogène en mémoire pendant plusieurs années.',
    },
  ],
  lesson: {
    memo: [
      'Ton **système immunitaire** défend ton corps : par la **phagocytose**, une cellule englobe et digère l’intrus.',
      'La réponse **innée** est rapide ; la réponse **adaptative** est plus lente, mais **spécifique** : des lymphocytes B fabriquent des **anticorps** contre un **antigène**.',
      'Des cellules **mémoire** gardent le souvenir de l’agent infectieux.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « Expliquer les réactions qui permettent à l’organisme de se préserver des micro-organismes pathogènes » ; Académie française ; Inserm.`,
    sources: [PROGRAMME, ANTIGENE, ANTICORPS, PHAGOCYTOSE, VACCINS],
  },
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
