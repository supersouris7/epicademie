import type { Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { ANTIBIOTIQUE, ANTISEPTIQUE, RESISTANCE } from './donnees-immunite.ts';
import type { Erreurs } from './nutrition-kit.ts';
import { generer, lierG, mot, ordreG, qcmDoc, qcmG, saisieG, trousG, type Modele } from './genetique-kit.ts';

// ——— Les antibiotiques et la résistance (3e) ———

const NIVEAU1: readonly Modele[] = [
  qcmG(
    'Choisis ce que combat un antibiotique.',
    'Les bactéries',
    [
      ['Les virus', 'Les antibiotiques n’ont aucun effet sur les virus.'],
      ['Les champignons', 'Les antibiotiques n’ont aucun effet sur les champignons.'],
    ],
    'Pense au micro-organisme formé d’une seule cellule.',
    'Retiens que les antibiotiques ne sont efficaces que sur les bactéries.',
    'Pense aux micro-organismes visibles au microscope optique.',
  ),
  qcmG(
    'Choisis l’infection pour laquelle un antibiotique peut servir.',
    'Une infection due à une bactérie',
    [
      ['Une infection due à un virus', 'Un antibiotique n’agit pas sur les virus.'],
      ['Une maladie sans micro-organisme', 'Un antibiotique agit sur des bactéries, pas sur n’importe quelle maladie.'],
    ],
    'Pense au micro-organisme visé par un antibiotique.',
    'Retiens qu’un antibiotique soigne une infection due à une bactérie.',
    'Cherche le micro-organisme visé.',
  ),
  qcmG(
    'Choisis qui fabrique naturellement des antibiotiques, à l’origine.',
    'Des micro-organismes',
    [
      ['Des globules blancs', 'Les globules blancs sont des cellules du corps, ils ne fabriquent pas d’antibiotique.'],
      ['Des os', 'Un os est une partie du squelette, il ne fabrique pas d’antibiotique.'],
    ],
    'Pense à ceux qui luttent contre des bactéries concurrentes.',
    'Retiens qu’à l’origine, des micro-organismes fabriquent les antibiotiques pour lutter contre des bactéries rivales.',
    'Pense aux micro-organismes.',
  ),
  qcmG(
    'Choisis ce qu’est une bactérie résistante.',
    'Une bactérie que l’antibiotique ne détruit plus',
    [
      ['Une bactérie qui ne grossit jamais', 'La résistance ne concerne pas la taille de la bactérie.'],
      ['Une bactérie qui fabrique des vaccins', 'Une bactérie ne fabrique pas de vaccin.'],
    ],
    'Pense à l’effet de l’antibiotique.',
    'Retiens qu’une bactérie résistante survit à l’antibiotique.',
    'Pense à ce qu’un antibiotique n’arrive plus à faire.',
  ),
  qcmG(
    'Choisis l’effet des antibiotiques au 20e siècle.',
    'Ils ont fait reculer la mortalité des maladies infectieuses',
    [
      ['Ils ont supprimé toutes les maladies', 'Des maladies infectieuses existent encore.'],
      [
        'Ils ont remplacé les vaccins',
        'Les vaccins préparent les défenses ; les antibiotiques combattent des bactéries.',
      ],
    ],
    'Pense à leur intérêt pour la santé.',
    'Retiens que les antibiotiques ont fait reculer la mortalité liée aux maladies infectieuses.',
    'Pense au 20e siècle.',
  ),
  qcmG(
    'Choisis le médicament utilisé contre une infection bactérienne.',
    'Un antibiotique',
    [
      ['Un anticorps', 'Un anticorps est fabriqué par l’organisme, ce n’est pas un médicament.'],
      ['Une bactérie', 'Une bactérie est un micro-organisme, pas un médicament.'],
    ],
    'Son nom commence par « anti » et contient « bio ».',
    'Retiens que l’antibiotique est le médicament contre les infections bactériennes.',
    'Pense au médicament contre les bactéries.',
  ),
];

const NIVEAU2: readonly Modele[] = [
  qcmG(
    'Choisis la phrase vraie sur l’efficacité d’un antibiotique.',
    'Il agit sur les bactéries, pas sur les virus',
    [
      ['Il agit sur les virus et sur les bactéries', 'Un antibiotique n’a aucun effet sur les virus.'],
      ['Il agit seulement sur les champignons', 'Un antibiotique n’a aucun effet sur les champignons.'],
      [
        'Il protège de toutes les maladies futures',
        'Un antibiotique soigne une infection, il ne protège pas à l’avance.',
      ],
    ],
    'Pense au micro-organisme que visent les antibiotiques.',
    'Retiens qu’un antibiotique n’est efficace que sur les bactéries.',
    'Pense aux bactéries.',
  ),
  qcmG(
    'Choisis la bonne explication de l’apparition de bactéries résistantes.',
    'Les bactéries qui résistent à l’antibiotique survivent et se reproduisent',
    [
      [
        'L’antibiotique rend les bactéries plus fortes',
        'L’antibiotique ne change pas les bactéries : il tue les sensibles et laisse les résistantes.',
      ],
      ['Le corps du malade devient résistant', 'Ce sont les bactéries qui sont résistantes, pas le corps du malade.'],
      ['Les bactéries choisissent de résister', 'Les bactéries ne choisissent pas : seules les résistantes survivent.'],
    ],
    'Pense à ce qui se passe quand les bactéries sensibles meurent.',
    'Retiens que seules les bactéries résistantes survivent et se reproduisent.',
    'Pense aux bactéries qui survivent.',
  ),
  lierG(
    'Associe chaque mot à sa description',
    [
      ['Antibiotique', 'médicament qui agit contre les bactéries'],
      ['Antiseptique', 'produit qui s’oppose au développement des germes'],
      ['Vaccin', 'prépare le système immunitaire à l’avance'],
    ],
    'Commence par le mot dont tu es le plus sûr.',
    'Souviens-toi : soigner, nettoyer, préparer.',
    'Commence par le mot que tu connais le mieux.',
  ),
  qcmG(
    'Une angine est le plus souvent due à un virus. Choisis la bonne attitude.',
    'Faire un test pour savoir si une bactérie est en cause avant de prescrire',
    [
      ['Prendre toujours un antibiotique', 'Un antibiotique n’agit pas sur un virus.'],
      [
        'Reprendre un antibiotique d’une ancienne ordonnance',
        'Prendre un antibiotique sans nécessité favorise les résistances.',
      ],
      [
        'Prendre une double dose pour aller plus vite',
        'Une dose plus forte ne rend pas un antibiotique efficace sur un virus.',
      ],
    ],
    'Pense au micro-organisme en cause.',
    'Retiens qu’un test permet de distinguer une angine virale d’une angine bactérienne.',
    'Pense à ce que le médecin doit savoir avant de prescrire.',
  ),
  qcmG(
    'Choisis la cause principale de l’apparition de bactéries résistantes.',
    'L’utilisation massive et répétée des antibiotiques',
    [
      ['La vaccination', 'La vaccination ne rend pas les bactéries résistantes.'],
      ['Le lavage des mains', 'Le lavage des mains limite le passage des germes.'],
      ['L’exposition au soleil', 'L’exposition au soleil n’a pas de lien avec la résistance aux antibiotiques.'],
    ],
    'Pense à ce qu’on emploie trop souvent.',
    'Retiens que l’usage massif et répété des antibiotiques conduit à des bactéries résistantes.',
    'Pense à l’usage des antibiotiques.',
  ),
  qcmG(
    'Choisis ce que veut dire « multirésistante » pour une bactérie.',
    'Résistante à plusieurs antibiotiques',
    [
      ['Présente en grand nombre', 'Multirésistante parle de résistance, pas de nombre de bactéries.'],
      ['Résistante à un seul antibiotique', 'Multi veut dire « plusieurs ».'],
      ['Résistante aux vaccins', 'La résistance concerne les antibiotiques, pas les vaccins.'],
    ],
    'Le préfixe « multi » veut dire « plusieurs ».',
    'Retiens qu’une bactérie multirésistante résiste à plusieurs antibiotiques.',
    'Pense au préfixe « multi ».',
  ),
];

const NIVEAU3: readonly Modele[] = [
  saisieG(
    'Écris le mot : médicament qui agit contre les bactéries.',
    [...mot('antibiotique', 'antibiotiques')],
    [
      ['antiseptique', 'Un antiseptique se met sur une plaie : il n’est pas pris pour soigner une infection.'],
      ['vaccin', 'Un vaccin prépare le système immunitaire à l’avance.'],
    ],
    'Son nom contient « bio », comme « vie ».',
    'Retiens qu’un antibiotique est un médicament contre les bactéries.',
    'Pense au mot qui commence par « anti » et contient « bio ».',
  ),
  saisieG(
    'Écris le nom du phénomène : une bactérie n’est plus détruite par un antibiotique.',
    [
      ...mot('résistance'),
      'antibiorésistance',
      'l’antibiorésistance',
      'résistance aux antibiotiques',
      'la résistance aux antibiotiques',
      'antibiorésistance',
    ],
    [
      ['immunité', 'L’immunité est la défense du corps ; ici, c’est la bactérie qui résiste.'],
      ['mutation', 'La mutation est un changement de l’ADN, pas le nom du phénomène observé.'],
    ],
    'Pense au mot « résister ».',
    'Retiens que ce phénomène s’appelle la résistance aux antibiotiques.',
    'Pense au verbe « résister ».',
  ),
  trousG(
    'Complète la phrase sur ce que ne détruisent pas les antibiotiques.',
    ['Les antibiotiques n’ont aucun effet sur les ', '.'],
    [['virus', 'champignons', 'un virus', 'les virus']],
    'Pense aux micro-organismes qui ne sont pas des bactéries.',
    'Retiens que les antibiotiques n’agissent ni sur les virus ni sur les champignons.',
    'Lis la phrase en entier avant de répondre.',
  ),
  trousG(
    'Complète la phrase sur la sélection des bactéries.',
    ['Seules les bactéries ', ' à l’antibiotique survivent et se reproduisent.'],
    [['résistantes', 'résistante']],
    'Pense à celles qui ne sont pas détruites.',
    'Retiens que seules les bactéries résistantes survivent et se reproduisent.',
    'Lis la phrase en entier avant de répondre.',
  ),
  ordreG(
    'Range les étapes qui mènent à des bactéries résistantes.',
    [
      'Une personne prend des antibiotiques',
      'Les bactéries sensibles sont détruites',
      'Les bactéries résistantes survivent et se reproduisent',
      'Les bactéries résistantes deviennent nombreuses',
    ],
    'Commence par la prise d’antibiotiques.',
    'Suis l’ordre : prise, destruction, survie, nombre.',
    'Suis le trajet des bactéries pas à pas.',
  ),
];

const NIVEAU4: readonly Modele[] = [
  lierG(
    'Associe chaque mot à sa description',
    [
      ['Antibiotique', 'médicament qui agit contre les bactéries'],
      ['Bactérie résistante', 'bactérie qui survit à un antibiotique'],
      ['Bactérie multirésistante', 'résiste à plusieurs antibiotiques'],
      ['Antiseptique', 'produit contre les germes, par exemple sur une plaie'],
      ['Vaccin', 'prépare le système immunitaire à l’avance'],
    ],
    'Commence par les mots dont tu es sûr.',
    'Souviens-toi du sens de chaque mot.',
    'Commence par le mot que tu connais le mieux.',
  ),
  saisieG(
    'Un antibiotique ne sert à rien contre une angine due à un virus. Écris l’adjectif qui décrit cette infection.',
    ['virale', 'infection virale', 'une infection virale', 'angine virale', 'une angine virale'],
    [
      ['bactérienne', 'Une infection bactérienne est due à une bactérie : un antibiotique peut y agir.'],
      ['fongique', 'Une infection fongique est due à un champignon, pas à un virus.'],
    ],
    'Pense à l’adjectif qui vient du mot « virus ».',
    'Retiens qu’une infection due à un virus est une infection virale.',
    'Cherche l’adjectif qui contient « vir ».',
  ),
  trousG(
    'Complète la phrase sur le bon usage.',
    ['Pour limiter les résistances, on limite la ', ' du traitement au strict nécessaire.'],
    [['durée', 'duree']],
    'Pense à ce qui se compte en jours.',
    'Retiens qu’il faut limiter la durée du traitement au strict nécessaire.',
    'Lis la phrase en entier avant de répondre.',
  ),
  saisieG(
    'Écris le nom du mécanisme qui trie les bactéries : seules les résistantes survivent à l’antibiotique.',
    [...mot('sélection'), 'sélection naturelle', 'la sélection naturelle', 'selection naturelle'],
    [
      ['mutation', 'Une mutation est un changement de l’ADN ; ici, on cherche le tri qui suit.'],
      ['vaccination', 'La vaccination concerne le système immunitaire, pas le tri des bactéries.'],
    ],
    'Pense au chapitre sur l’évolution.',
    'Retiens que l’antibiotique sélectionne les bactéries résistantes.',
    'Pense au tri fait par le milieu.',
  ),
  ordreG(
    'Range ces étapes de l’apparition d’une résistance.',
    [
      'Des bactéries sont exposées à un antibiotique',
      'Les bactéries sensibles sont détruites',
      'Les bactéries résistantes survivent et se reproduisent',
      'Leurs descendantes sont résistantes elles aussi',
      'L’antibiotique devient moins efficace',
    ],
    'Commence par l’exposition à l’antibiotique.',
    'Suis l’ordre : exposition, destruction, survie, transmission, perte d’efficacité.',
    'Suis le trajet des bactéries pas à pas.',
  ),
];

const angine: Modele = (rng) => {
  const cas = rng.pick<{ ligne: string; bonne: string; fausses: Erreurs }>([
    {
      ligne: 'Test rapide : aucune bactérie en cause. L’angine est d’origine virale.',
      bonne: 'Ne pas prescrire d’antibiotique',
      fausses: [
        [
          'Prescrire un antibiotique par précaution',
          'Un antibiotique n’agit pas sur un virus et favorise les résistances.',
        ],
        ['Prescrire un antibiotique plus fort', 'Un antibiotique plus fort n’agit pas davantage sur un virus.'],
      ],
    },
    {
      ligne: 'Test rapide : une bactérie est en cause dans l’angine.',
      bonne: 'Prescrire un antibiotique',
      fausses: [
        [
          'Ne rien prescrire, car un antibiotique est toujours inutile',
          'Une bactérie est en cause : un antibiotique peut agir.',
        ],
        [
          'Prescrire un vaccin',
          'Un vaccin prépare le système immunitaire à l’avance, il ne soigne pas une infection en cours.',
        ],
      ],
    },
  ]);
  return qcmDoc(rng, 'Résultat d’un test (texte écrit pour l’exercice)', [cas.ligne], {
    prompt: 'Choisis la décision du médecin.',
    bonne: cas.bonne,
    fausses: [
      ...cas.fausses,
      [
        'Prescrire un antiseptique à avaler',
        'Un antiseptique est utilisé sur une plaie, pas à avaler pour une angine.',
      ],
    ],
    indice: 'Lis le micro-organisme en cause.',
    pourquoi:
      'Remarque que le test indique si une bactérie est en cause : un antibiotique n’agit que sur les bactéries.',
    regarde: 'Lis le résultat du test.',
  });
};

const tendance: Modele = (rng) => {
  const [a, b] = rng.pick([
    [5, 30],
    [4, 25],
    [8, 40],
  ] as const);
  return qcmDoc(
    rng,
    'Relevé d’un hôpital (texte écrit pour l’exercice)',
    [
      `Il y a dix ans : ${a} % des bactéries d’un type résistent à un antibiotique très utilisé.`,
      `Aujourd’hui : ${b} % de ces bactéries y résistent.`,
    ],
    {
      prompt: 'Choisis la conclusion qui s’appuie sur ce relevé.',
      bonne: 'L’emploi répété d’un antibiotique favorise les bactéries résistantes',
      fausses: [
        [
          'Les bactéries sont devenues plus sensibles',
          `La part de bactéries résistantes passe de ${a} % à ${b} % : elle augmente.`,
        ],
        ['Les antibiotiques agissent mieux sur les virus', 'Le relevé parle de bactéries, pas de virus.'],
        ['La résistance baisse quand on emploie plus d’antibiotiques', `Elle augmente de ${a} % à ${b} %.`],
      ],
      indice: 'Compare les deux pourcentages.',
      pourquoi: `Remarque que la part des bactéries résistantes passe de ${a} % à ${b} % : l’usage répété d’antibiotiques sélectionne les résistantes.`,
      regarde: 'Compare les deux pourcentages.',
    },
  );
};

const grippeAntibiotique: Modele = (rng) => {
  const proche = rng.pick(['frère', 'cousin', 'voisin']);
  return qcmDoc(
    rng,
    'Message d’un élève (texte écrit pour l’exercice)',
    [`« J’ai la grippe. Je vais prendre les antibiotiques de mon ${proche}. »`],
    {
      prompt: 'Choisis l’erreur de cet élève.',
      bonne: 'La grippe est due à un virus : un antibiotique n’agit pas sur les virus',
      fausses: [
        [
          'Les antibiotiques de son ' + proche + ' sont trop faibles',
          'Le problème n’est pas la force : un antibiotique n’agit pas sur un virus.',
        ],
        ['La grippe est due à une bactérie', 'La grippe est due à un virus.'],
        [
          'Il faut prendre un antiseptique à la place',
          'Un antiseptique est un produit pour plaies et surfaces, pas pour soigner la grippe.',
        ],
      ],
      indice: 'Cherche quel micro-organisme provoque la grippe.',
      pourquoi: 'Retiens que la grippe est due à un virus, sur lequel les antibiotiques n’agissent pas.',
      regarde: 'Lis la phrase et cherche le micro-organisme en cause.',
    },
  );
};

const antibiogramme: Modele = (rng) => {
  const [a, b, c] = rng.shuffle(['A', 'B', 'C']);
  return qcmDoc(
    rng,
    'Antibiogramme d’un patient (texte écrit pour l’exercice)',
    [
      `Antibiotique ${a} : la bactérie résiste.`,
      `Antibiotique ${b} : la bactérie résiste.`,
      `Antibiotique ${c} : la bactérie est sensible.`,
    ],
    {
      prompt: 'Choisis l’antibiotique qui peut être efficace.',
      bonne: `L’antibiotique ${c}`,
      fausses: [
        [`L’antibiotique ${a}`, 'La bactérie y résiste : il ne la détruit pas.'],
        [`L’antibiotique ${b}`, 'La bactérie y résiste : il ne la détruit pas.'],
        ['Aucun antibiotique', 'Pour l’antibiotique indiqué « sensible », la bactérie ne résiste pas : il peut agir.'],
      ],
      indice: 'Cherche la ligne où la bactérie est sensible.',
      pourquoi: 'Remarque que seule une ligne indique « sensible » : la bactérie n’y résiste pas.',
      regarde: 'Lis les trois lignes et cherche « sensible ».',
    },
  );
};

const choix: Modele = (rng) => {
  const cas = rng.pick([
    {
      lignes: ['Une élève s’écorche le genou en tombant.', 'On nettoie la plaie.'],
      bonne: 'Un antiseptique',
      mauvaise: 'Un antibiotique pris par la bouche',
      why: 'Un antibiotique est pris pour soigner une infection bactérienne, pas pour nettoyer une plaie.',
    },
    {
      lignes: ['Un médecin identifie une infection bactérienne des poumons.', 'Il choisit un traitement.'],
      bonne: 'Un antibiotique',
      mauvaise: 'Un antiseptique sur la peau',
      why: 'Un antiseptique agit sur la peau et les plaies, pas sur une infection des poumons.',
    },
  ]);
  return qcmDoc(rng, 'Deux situations (texte écrit pour l’exercice)', cas.lignes, {
    prompt: 'Choisis le produit adapté à cette situation.',
    bonne: cas.bonne,
    fausses: [
      [cas.mauvaise, cas.why],
      ['Un vaccin', 'Un vaccin prépare le système immunitaire à l’avance : il ne traite pas cette situation.'],
      ['Un anticorps', 'Un anticorps est fabriqué par le corps, il n’est pas un produit qu’on choisit ici.'],
    ],
    indice: 'Pense à ce que chaque produit combat.',
    pourquoi:
      'Remarque la situation : une plaie se nettoie avec un antiseptique, une infection bactérienne se soigne avec un antibiotique.',
    regarde: 'Lis la situation et cherche ce qu’il faut traiter.',
  });
};

const NIVEAU5: readonly Modele[] = [angine, tendance, grippeAntibiotique, antibiogramme, choix];

export const antibiotiques: Skill = {
  id: 'v3-antibiotiques',
  title: 'Les antibiotiques',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'savais-tu',
      text: 'À l’origine, des micro-organismes fabriquent les antibiotiques pour lutter contre des bactéries rivales.',
      source: RESISTANCE,
      citation:
        'les antibiotiques sont des molécules naturellement synthétisées par des microorganismes pour lutter contre des bactéries concurrentes présentes dans leur environnement',
    },
    {
      type: 'usage',
      text: 'Au 20e siècle, les antibiotiques ont fait reculer la mortalité des maladies infectieuses.',
      source: RESISTANCE,
      citation:
        'Les antibiotiques ont permis de faire considérablement reculer la mortalité associée aux maladies infectieuses au cours du 20e siècle.',
    },
  ],
  lesson: {
    memo: [
      'Un **antibiotique** soigne une infection due à une bactérie, mais pas à un virus.',
      'Quand on l’emploie trop, seules les bactéries **résistantes** survivent : c’est une **sélection**.',
      'Un **antiseptique**, lui, s’utilise sur une plaie.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « Ubiquité, diversité et évolution du monde bactérien (dont la résistance aux antibiotiques) » ; Inserm ; TLFi.`,
    sources: [PROGRAMME, ANTIBIOTIQUE, RESISTANCE, ANTISEPTIQUE],
  },
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
