import type { Rng } from '../../rng.ts';
import type { Skill } from '../../types.ts';
import { ECO_CLIMAT, PROGRAMME } from './donnees.ts';
import { ECO_ENR } from './donnees-climat.ts';
import { generer, lierG, mot, ordreG, qcmDoc, qcmG, saisieG, surDoc, trousG, type Modele } from './genetique-kit.ts';

// ——— Atténuer et s’adapter : les solutions face au changement climatique (3e) ———

/** Actions qui réduisent les émissions de gaz à effet de serre (atténuation). */
const ATTENUATION = [
  'Installer des panneaux solaires sur le toit d’une école',
  'Isoler un bâtiment pour consommer moins d’énergie',
  'Aller au collège à vélo plutôt qu’en voiture',
  'Produire de l’électricité avec des éoliennes',
] as const;

/** Actions qui limitent les dégâts du changement climatique (adaptation). */
const ADAPTATION = [
  'Interdire de construire dans une zone qui risque d’être inondée',
  'Créer des espaces ombragés dans une ville où les vagues de chaleur se multiplient',
  'Construire une digue pour protéger un quartier de la montée de la mer',
  'Choisir des cultures qui résistent mieux à la sécheresse',
] as const;

const NIVEAU1: readonly Modele[] = [
  (rng) => {
    const bonne = rng.pick(ATTENUATION);
    const [a, b] = rng.shuffle(ADAPTATION);
    return qcmG(
      'Choisis une action d’atténuation du changement climatique.',
      bonne,
      [
        [String(a), 'Cette action limite les dégâts du réchauffement : c’est de l’adaptation.'],
        [String(b), 'Cette action limite les dégâts du réchauffement : c’est de l’adaptation.'],
      ],
      'Cherche l’action qui réduit les émissions de gaz à effet de serre.',
      'Souviens-toi que l’atténuation réduit les émissions de gaz à effet de serre.',
      'Cherche l’action qui réduit les émissions.',
    )(rng);
  },
  (rng) => {
    const bonne = rng.pick(ADAPTATION);
    const [a, b] = rng.shuffle(ATTENUATION);
    return qcmG(
      'Choisis une action d’adaptation au changement climatique.',
      bonne,
      [
        [String(a), 'Cette action réduit les émissions : c’est de l’atténuation.'],
        [String(b), 'Cette action réduit les émissions : c’est de l’atténuation.'],
      ],
      'Cherche l’action qui limite les dégâts déjà engagés.',
      'Souviens-toi que l’adaptation limite les dégâts du changement climatique.',
      'Cherche l’action qui limite les dégâts.',
    )(rng);
  },
  qcmG(
    'Choisis ce que l’on cherche avec l’atténuation.',
    'Réduire les émissions de gaz à effet de serre',
    [
      [
        'Augmenter les émissions de gaz à effet de serre',
        'L’atténuation s’attaque aux causes : elle réduit les émissions.',
      ],
      ['Arrêter la pluie', 'On ne peut pas contrôler la pluie ; l’atténuation vise les émissions de gaz.'],
    ],
    'Pense à ce qui cause le réchauffement.',
    'Retiens que l’atténuation agit sur la cause : les émissions de gaz à effet de serre.',
    'Pense à la cause du réchauffement.',
  ),
  qcmG(
    'Choisis qui est concerné par la lutte contre le changement climatique.',
    'Tout le monde : élus, entreprises et citoyens',
    [
      ['Seulement les scientifiques', 'Les élus, les entreprises et les citoyens sont aussi concernés.'],
      ['Seulement les élus', 'Les entreprises et les citoyens sont aussi concernés.'],
    ],
    'Pense à toutes les personnes qui émettent des gaz.',
    'Souviens-toi que tout le monde est concerné pour réduire les émissions et s’adapter.',
    'Pense à toutes les personnes qui émettent des gaz.',
  ),
  qcmG(
    'Choisis l’énergie à développer pour réduire les émissions de dioxyde de carbone.',
    'Les énergies renouvelables',
    [
      ['Le charbon', 'Brûler du charbon libère du dioxyde de carbone.'],
      ['Le pétrole', 'Brûler du pétrole libère du dioxyde de carbone.'],
    ],
    'Pense aux énergies qui ne brûlent rien.',
    'Souviens-toi que les énergies renouvelables émettent peu de gaz à effet de serre.',
    'Pense aux énergies qui ne brûlent rien.',
  ),
  qcmG(
    'Choisis ce qu’est le recyclage d’un déchet.',
    'Transformer un déchet en matière réutilisable',
    [
      ['Brûler tous les déchets à l’air libre', 'Brûler des déchets libère des gaz : ce n’est pas du recyclage.'],
      ['Jeter les déchets dans la nature', 'Jeter dans la nature pollue : ce n’est pas du recyclage.'],
    ],
    'Pense au verre usagé qui devient de nouvelles bouteilles.',
    'Souviens-toi que recycler, c’est faire d’un déchet une nouvelle ressource.',
    'Pense au verre usagé.',
  ),
];

const NIVEAU2: readonly Modele[] = [
  qcmG(
    'Pourquoi isoler un bâtiment est-il une action d’atténuation ?',
    'Il faut moins d’énergie pour le chauffer, donc moins de gaz à effet de serre émis',
    [
      ['Cela protège de la montée de la mer', 'Isoler un bâtiment ne protège pas du niveau de la mer.'],
      ['Cela produit de l’électricité', 'Une isolation ne produit pas d’électricité.'],
      [
        'Cela empêche les vagues de chaleur',
        'Une isolation ne change pas le climat par elle-même : elle réduit la consommation d’énergie.',
      ],
    ],
    'Pense à ce que consomme un bâtiment mal isolé.',
    'Souviens-toi que consommer moins d’énergie réduit les émissions.',
    'Pense à l’énergie dépensée pour chauffer.',
  ),
  lierG(
    'Associe chaque mot à un exemple',
    [
      ['Atténuation', 'remplacer une chaudière à charbon par des panneaux solaires'],
      ['Adaptation', 'ne plus construire en zone inondable'],
      ['Recyclage', 'fondre du verre usagé pour faire de nouvelles bouteilles'],
    ],
    'Commence par le mot que tu connais le mieux.',
    'Souviens-toi du sens de chaque mot.',
    'Commence par le mot le plus familier.',
  ),
  qcmG(
    'Parmi ces modes de déplacement, lequel émet le moins de gaz à effet de serre ?',
    'Le vélo',
    [
      [
        'La voiture à moteur thermique avec une seule personne',
        'Elle brûle un carburant fossile pour une seule personne.',
      ],
      ['L’avion', 'L’avion brûle beaucoup de carburant fossile.'],
      ['Le camion au gazole', 'Le camion brûle du gazole, un dérivé du pétrole.'],
    ],
    'Cherche celui qui ne brûle aucun carburant.',
    'Souviens-toi que les transports non polluants limitent les émissions.',
    'Cherche celui qui ne brûle rien.',
  ),
  (rng) => {
    const bonne = rng.pick(ADAPTATION);
    const [a, b, c] = rng.shuffle(ATTENUATION);
    return qcmG(
      'Dans un territoire exposé aux effets du réchauffement, quelle action relève de l’adaptation ?',
      bonne,
      [a, b, c].map((x) => [String(x), 'Cette action réduit les émissions : c’est de l’atténuation.'] as const),
      'Cherche l’action qui limite les dégâts, pas celle qui réduit les gaz.',
      'Souviens-toi que l’adaptation limite les dégâts des changements déjà engagés.',
      'Cherche l’action qui limite les dégâts.',
    )(rng);
  },
  qcmG(
    'Quel est l’objectif de l’Accord de Paris sur la température ?',
    'Contenir la hausse nettement en dessous de 2 °C par rapport à l’époque préindustrielle',
    [
      ['Faire monter la température de 2 °C', 'L’objectif est de limiter la hausse, pas de la provoquer.'],
      ['Supprimer complètement l’effet de serre', 'L’effet de serre naturel est utile à la vie.'],
      ['Fixer la température de chaque pays', 'L’objectif porte sur la température moyenne de la planète.'],
    ],
    'Pense à la limite à ne pas dépasser.',
    'Retiens que la hausse doit rester nettement en dessous de 2 °C.',
    'Pense à la limite à ne pas dépasser.',
  ),
];

/** Actions à classer : atténuation ou adaptation. */
const CLASSEES = [
  ...ATTENUATION.map((t) => [t, 'atténuation'] as const),
  ...ADAPTATION.map((t) => [t, 'adaptation'] as const),
] as const;

const NIVEAU3: readonly Modele[] = [
  saisieG(
    'Écris le mot : actions qui réduisent les émissions de gaz à effet de serre.',
    mot('atténuation'),
    [
      ['adaptation', 'L’adaptation limite les dégâts ; elle ne réduit pas les émissions.'],
      ['météo', 'La météo est le temps qu’il fait, pas une action.'],
    ],
    'Pense à la cause du réchauffement.',
    'Retiens que réduire les émissions s’appelle l’atténuation.',
    'Pense à la cause du réchauffement.',
  ),
  saisieG(
    'Écris le mot : actions qui limitent les dégâts du changement climatique déjà engagé.',
    mot('adaptation'),
    [
      ['atténuation', 'L’atténuation réduit les émissions ; elle ne limite pas les dégâts déjà engagés.'],
      ['climat', 'Le climat est une moyenne sur plusieurs décennies, pas une action.'],
    ],
    'Pense aux conséquences déjà présentes.',
    'Retiens que limiter les dégâts s’appelle l’adaptation.',
    'Pense aux conséquences déjà présentes.',
  ),
  trousG(
    'Complète la phrase sur les solutions.',
    ['Pour réduire les émissions, on peut développer les énergies ', ' et utiliser des transports non ', '.'],
    [
      ['renouvelables', 'renouvelable', 'propres', 'vertes', 'décarbonées'],
      ['polluants', 'polluant', 'émetteurs'],
    ],
    'Pense aux énergies qui ne s’épuisent pas et aux transports qui ne rejettent pas de gaz.',
    'Souviens-toi que les énergies renouvelables et les transports non polluants limitent les émissions.',
    'Lis la phrase en entier avant de répondre.',
  ),
  ordreG(
    'Range ces étapes pour réduire la consommation d’énergie d’un collège.',
    [
      'On mesure l’énergie consommée par le collège',
      'On repère où l’énergie est gaspillée',
      'On isole le bâtiment',
      'On vérifie que la consommation a baissé',
    ],
    'Commence par la mesure.',
    'Suis le fil : mesurer, repérer, agir, puis vérifier.',
    'Commence par la mesure.',
  ),
  (rng) => {
    const [sujet, debut, type] = rng.pick([
      ['l’isolation', 'Isoler un bâtiment pour consommer moins d’énergie relève de l’', 'atténuation'],
      ['la digue', 'Construire une digue contre la montée de la mer relève de l’', 'adaptation'],
    ] as const);
    return trousG(
      `Complète la phrase sur ${sujet}.`,
      [debut, '.'],
      [[type, type === 'atténuation' ? 'attenuation' : 'adaptation']],
      'Demande-toi si l’action réduit la cause ou limite les dégâts.',
      `Souviens-toi que cette action ${type === 'atténuation' ? 'réduit les émissions' : 'limite les dégâts'}.`,
      'Lis la phrase en entier avant de répondre.',
    )(rng);
  },
];

const NIVEAU4: readonly Modele[] = [
  (rng) => {
    const [action, type] = rng.pick(CLASSEES);
    const autre = type === 'atténuation' ? 'adaptation' : 'atténuation';
    return saisieG(
      `Une commune décide ceci : « ${action.charAt(0).toLowerCase()}${action.slice(1)} ». Écris le mot qui désigne ce type de solution.`,
      mot(type),
      [
        [
          autre,
          `Cette action ${type === 'atténuation' ? 'réduit les émissions' : 'limite les dégâts'} : elle ne relève pas de ${autre === 'adaptation' ? 'l’adaptation' : 'l’atténuation'}.`,
        ],
      ],
      'Demande-toi si l’action réduit la cause ou limite les dégâts.',
      type === 'atténuation'
        ? 'Retiens que réduire les émissions relève de l’atténuation.'
        : 'Retiens que limiter les dégâts relève de l’adaptation.',
      'Lis la décision en entier.',
    )(rng);
  },
  saisieG(
    'Écris le nom de l’accord international qui fixe l’objectif de contenir la hausse de la température nettement en dessous de 2 °C.',
    ['accord de paris', 'l’accord de paris', 'paris'],
    [['protocole de montréal', 'Ce n’est pas l’accord dont parle le texte : cherche la ville où il a été signé.']],
    'Cherche un accord international qui porte le nom d’une ville.',
    'Retiens que cet objectif est celui de l’Accord de Paris.',
    'Cherche un accord qui porte le nom d’une ville.',
  ),
  saisieG(
    'Écris le sigle du groupe d’experts qui évalue depuis 1988 l’état des connaissances sur l’évolution du climat.',
    ['giec', 'le giec', 'GIEC', 'le GIEC'],
    [['onu', 'L’ONU est une organisation plus large : le sigle attendu est celui du groupe d’experts du climat.']],
    'Pense au groupe d’experts du climat.',
    'Retiens que le GIEC évalue les connaissances sur le climat mondial.',
    'Pense au groupe d’experts du climat.',
  ),
  lierG(
    'Associe chaque mot à ce qu’il désigne',
    [
      ['Atténuation', 'réduire les émissions de gaz à effet de serre'],
      ['Adaptation', 'limiter les dégâts des changements déjà engagés'],
      ['Recyclage', 'le déchet redevient une ressource'],
      ['Énergie renouvelable', 'vent, Soleil ou chutes d’eau'],
      ['Mix énergétique', 'répartition des sources d’énergie d’un pays'],
    ],
    'Commence par les mots dont tu es sûr.',
    'Souviens-toi du sens de chaque mot.',
    'Commence par les mots dont tu es sûr.',
  ),
  saisieG(
    'Écris la sorte d’actions qui s’attaque à la cause du réchauffement plutôt qu’à ses conséquences.',
    mot('atténuation'),
    [['adaptation', 'L’adaptation s’occupe des conséquences, pas de la cause.']],
    'Pense à ce qui produit le réchauffement.',
    'Retiens que l’atténuation agit sur la cause en réduisant les émissions.',
    'Pense à la cause du réchauffement.',
  ),
];

/** Mesures d’une commune : laquelle agit sur la cause ? */
const causeOuEffet: Modele = (rng: Rng) => {
  const bonne = rng.pick(ATTENUATION);
  const [a, b] = rng.shuffle(ADAPTATION);
  const ville = rng.pick(['Beaulac', 'Mont-Orel', 'Saint-Verne'] as const);
  return qcmDoc(
    rng,
    `Un été de canicule à ${ville}`,
    [
      `La ville de ${ville} subit des vagues de chaleur de plus en plus fréquentes.`,
      `Le conseil examine trois mesures : « ${bonne.toLowerCase()} », « ${String(a).toLowerCase()} » et « ${String(b).toLowerCase()} ».`,
    ],
    {
      prompt: 'Choisis la mesure qui agit sur la cause du réchauffement et non sur ses conséquences.',
      bonne,
      fausses: [
        [String(a), 'Cette mesure limite les conséquences : c’est de l’adaptation.'],
        [String(b), 'Cette mesure limite les conséquences : c’est de l’adaptation.'],
      ],
      indice: 'Cherche la mesure qui réduit les émissions de gaz.',
      pourquoi: 'Souviens-toi que l’atténuation agit sur la cause, l’adaptation sur les conséquences.',
      regarde: 'Lis les trois mesures une à une.',
    },
  );
};

/** Quelle mesure relève de l’adaptation ? */
const adaptation: Modele = (rng: Rng) => {
  const bonne = rng.pick(ADAPTATION);
  const [a, b] = rng.shuffle(ATTENUATION);
  const region = rng.pick(['la vallée de l’Arve', 'le littoral de la baie de Somme', 'une ville du Sud'] as const);
  return qcmDoc(
    rng,
    'Un plan pour un territoire',
    [
      `Un plan est préparé pour ${region}, où les effets du réchauffement sont déjà visibles.`,
      'Trois mesures sont proposées.',
    ],
    {
      prompt: 'Choisis la mesure qui relève de l’adaptation.',
      bonne,
      fausses: [
        [String(a), 'Cette mesure réduit les émissions : c’est de l’atténuation.'],
        [String(b), 'Cette mesure réduit les émissions : c’est de l’atténuation.'],
      ],
      indice: 'Cherche la mesure qui limite les dégâts déjà engagés.',
      pourquoi: 'Souviens-toi que l’adaptation limite les dégâts des changements déjà engagés.',
      regarde: 'Lis les trois mesures une à une.',
    },
  );
};

/** Quatre mesures d’une commune : combien relèvent de l’adaptation ? */
const compter: Modele = (rng: Rng) => {
  const k = rng.pick([1, 2, 3] as const);
  const adaptations = rng.shuffle(ADAPTATION).slice(0, k);
  const attenuations = rng.shuffle(ATTENUATION).slice(0, 4 - k);
  const mesures = rng.shuffle([...adaptations, ...attenuations]);
  const ville = rng.pick(['Beaulac', 'Mont-Orel', 'Saint-Verne'] as const);
  return surDoc(
    `Le plan climat de ${ville}`,
    mesures.map((m, i) => `Mesure ${i + 1} : ${m}.`),
    saisieG(
      'Écris le nombre de mesures du plan qui relèvent de l’adaptation.',
      [`${k}`],
      [[`${4 - k}`, 'Tu as compté les mesures d’atténuation : on cherche celles qui limitent les dégâts.']],
      'Classe chaque mesure : elle réduit les émissions ou elle limite les dégâts.',
      'Compte seulement les mesures qui limitent les dégâts du réchauffement.',
      'Lis les quatre mesures une à une.',
    ),
  )(rng);
};

const NIVEAU5: readonly Modele[] = [causeOuEffet, adaptation, compter];

export const solutionsClimat: Skill = {
  id: 'v3-solutions-climat',
  title: 'Atténuer et s’adapter',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'usage',
      text: 'Élus, entreprises et citoyens agissent tous pour réduire les gaz à effet de serre.',
      source: ECO_CLIMAT,
      citation:
        'Tout le monde est concerné : élus, acteurs économiques, citoyens, pour réduire nos émissions de gaz à effet de serre, mais aussi pour s’adapter aux changements déjà engagés.',
    },
    {
      type: 'savais-tu',
      text: 'L’Accord de Paris vise à contenir la hausse de la température nettement sous 2 °C.',
      source: ECO_CLIMAT,
      citation:
        'contenir l’élévation de la température moyenne de la planète nettement en dessous de 2 °C par rapport aux niveaux préindustriels',
    },
  ],
  lesson: {
    memo: [
      'L’**atténuation** réduit les émissions de gaz à effet de serre : énergies renouvelables, transports non polluants, économies d’énergie.',
      'L’**adaptation** limite les dégâts des changements déjà engagés, par exemple en évitant de construire dans les zones à risques.',
      'Élus, entreprises et citoyens sont tous concernés : les deux démarches se complètent.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « énergies renouvelables, traitement des eaux, transports non polluants, gestion des déchets, aménagements urbains, optimisation énergétique » ; ministère chargé de la transition écologique, « Changement climatique : causes, effets et enjeux » et « Les énergies renouvelables ».`,
    sources: [PROGRAMME, ECO_CLIMAT, ECO_ENR],
  },
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
