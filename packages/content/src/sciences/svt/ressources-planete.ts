import type { Rng } from '../../rng.ts';
import type { Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { DURABLE, RENOUVELABLE, RESSOURCE, STOCK } from './donnees-climat.ts';
import { generer, lierG, mot, ordreG, qcmDoc, qcmG, saisieG, trousG, type Modele } from './genetique-kit.ts';

// ——— Les ressources naturelles et leur gestion (3e) ———

const NIVEAU1: readonly Modele[] = [
  (rng) => {
    const bonne = rng.pick(['L’eau', 'Le bois', 'Le charbon', 'Le pétrole', 'Les poissons'] as const);
    const [a, b] = rng.shuffle(['Un téléphone', 'Une voiture', 'Un vélo'] as const);
    return qcmG(
      'Choisis une ressource naturelle.',
      bonne,
      [
        [String(a), `${String(a)} est un objet fabriqué : ce n’est pas une ressource prise dans la nature.`],
        [String(b), `${String(b)} est un objet fabriqué : ce n’est pas une ressource prise dans la nature.`],
      ],
      'Cherche ce qui existe dans la nature avant d’être transformé.',
      'Souviens-toi que l’eau, le bois, le charbon et les poissons viennent de la nature.',
      'Cherche ce qui existe dans la nature.',
    )(rng);
  },
  qcmG(
    'Choisis la ressource qui ne se reconstitue pas à l’échelle humaine.',
    'Le pétrole',
    [
      ['L’énergie solaire', 'Le Soleil fournit de l’énergie en continu : elle est renouvelable.'],
      ['L’eau d’une nappe dont le niveau reste stable', 'Une nappe stable se reconstitue : elle est renouvelable.'],
    ],
    'Pense à ce qui se forme sous terre pendant très longtemps.',
    'Souviens-toi que le pétrole se forme très lentement : son gisement s’épuise.',
    'Pense à ce qui se forme sous terre.',
  ),
  qcmG(
    'Choisis ce qu’est un gisement.',
    'Une accumulation importante et exploitable de minerais ou de pétrole',
    [
      ['Un lieu où l’on trie les déchets', 'Un lieu de tri est un centre de recyclage, pas un gisement.'],
      ['Une machine qui pompe l’eau', 'Une machine est un outil : un gisement est une accumulation dans le sol.'],
    ],
    'Pense à un endroit du sous-sol riche en charbon ou en pétrole.',
    'Souviens-toi qu’un gisement est une accumulation exploitable dans le sol.',
    'Pense au sous-sol.',
  ),
  qcmG(
    'Choisis la ressource halieutique.',
    'Les poissons',
    [
      ['Le bois', 'Le bois est une ressource forestière.'],
      ['Le charbon', 'Le charbon est une ressource minérale du sous-sol.'],
    ],
    'Pense à ce qui est relatif à la pêche.',
    'Souviens-toi que halieutique veut dire « relatif à la pêche ».',
    'Pense à la pêche.',
  ),
  qcmG(
    'Choisis le sens de « développement durable ».',
    'Répondre aux besoins d’aujourd’hui sans empêcher les générations futures de répondre aux leurs',
    [
      ['Ne plus rien consommer', 'On continue à répondre aux besoins : on les satisfait sans épuiser les ressources.'],
      ['Produire le plus possible aujourd’hui', 'Épuiser les ressources aujourd’hui prive les générations futures.'],
    ],
    'Pense aux générations futures.',
    'Retiens que le développement durable pense aux besoins du présent et du futur.',
    'Pense aux générations futures.',
  ),
  qcmG(
    'Choisis ce qui arrive à un déchet recyclé.',
    'Il devient une nouvelle ressource',
    [
      ['Il disparaît sans laisser de trace', 'Un déchet ne disparaît pas : il est transformé en matière réutilisable.'],
      ['Il est enfoui sous terre', 'Enfouir un déchet n’est pas le recycler.'],
    ],
    'Pense au verre usagé qui devient de nouvelles bouteilles.',
    'Souviens-toi que le recyclage fait du déchet une ressource.',
    'Pense au verre usagé.',
  ),
];

/** Surexploitation : [ressource, verbe, mesure, unité de renouvellement]. */
const SITUATIONS = [
  ['les poissons d’une baie', 'pêche', 'tonnes de poissons'],
  ['le bois d’une forêt', 'coupe', 'tonnes de bois'],
  ['l’eau d’une nappe souterraine', 'pompe', 'millions de litres d’eau'],
] as const;

const NIVEAU2: readonly Modele[] = [
  (rng) => {
    const [res, verbe] = rng.pick(SITUATIONS);
    return qcmG(
      `On ${verbe} ${res} plus vite que la ressource ne se reconstitue. Que risque-t-il d’arriver ?`,
      'La ressource diminue : elle est surexploitée',
      [
        [
          'La ressource reste la même, car elle est renouvelable',
          'Une ressource renouvelable ne le reste que si on ne l’exploite pas plus vite qu’elle ne se reconstitue.',
        ],
        ['La ressource augmente', 'On en prélève plus qu’il ne s’en reforme : elle diminue.'],
        ['Rien ne change', 'Prélever plus que le renouvellement fait baisser la ressource.'],
      ],
      'Compare ce que l’on prélève et ce qui se reforme.',
      'Souviens-toi qu’on surexploite quand on prélève plus que ce qui se reconstitue.',
      'Compare ce que l’on prélève et ce qui se reforme.',
    )(rng);
  },
  qcmG(
    'Pourquoi un gisement de charbon finit-il par s’épuiser ?',
    'On l’exploite beaucoup plus vite qu’il ne se forme',
    [
      ['Il se reforme aussi vite qu’on le brûle', 'C’est l’inverse : le charbon se forme très lentement.'],
      ['Parce qu’il pollue', 'Polluer n’épuise pas un gisement.'],
      ['Parce qu’il est trop cher', 'Le prix n’épuise pas un gisement.'],
    ],
    'Compare la vitesse de formation et la vitesse d’exploitation.',
    'Retiens qu’un gisement est exploité jusqu’à épuisement s’il ne se renouvelle pas.',
    'Compare la vitesse de formation et la vitesse d’exploitation.',
  ),
  lierG(
    'Associe chaque ressource à un usage',
    [
      ['Eau', 'irriguer des cultures'],
      ['Charbon', 'produire de l’énergie en le brûlant'],
      ['Bois', 'fabriquer des meubles ou une charpente'],
    ],
    'Commence par l’usage que tu connais le mieux.',
    'Souviens-toi de ce que l’on fait de chaque ressource.',
    'Commence par la ressource la plus familière.',
  ),
  qcmG(
    'Choisis le meilleur exemple de gestion durable d’une ressource.',
    'Limiter la pêche pour que le stock de poissons se reconstitue',
    [
      ['Pêcher le plus possible cette année', 'Épuiser le stock prive les années suivantes.'],
      ['Interdire toute consommation d’eau', 'On a besoin d’eau : la gestion durable ne l’interdit pas.'],
      [
        'Ne rien changer, quoi qu’il arrive',
        'Une gestion durable adapte les prélèvements à ce que la ressource peut fournir.',
      ],
    ],
    'Cherche ce qui laisse le temps à la ressource de se reconstituer.',
    'Souviens-toi qu’une gestion durable permet le renouvellement de la ressource.',
    'Cherche ce qui laisse le temps de se reconstituer.',
  ),
  qcmG(
    'Pourquoi un sol est-il difficile à renouveler à l’échelle humaine ?',
    'Sa formation prend entre cent ans et dix mille ans',
    [
      ['Il se forme en quelques semaines', 'La formation d’un sol prend de cent à dix mille ans.'],
      ['Il se forme en un an dans les zones froides', 'Dans les zones froides, il faut jusqu’à dix mille ans.'],
      ['Il n’existe qu’en région tropicale', 'Il y a des sols sur toute la Terre.'],
    ],
    'Pense à la durée de formation d’un sol.',
    'Retiens que la formation d’un sol demande cent ans en région tropicale. En zone froide, elle demande jusqu’à dix mille ans.',
    'Pense à la durée de formation.',
  ),
];

const NIVEAU3: readonly Modele[] = [
  trousG(
    'Complète la phrase sur les ressources.',
    ['Une ressource ', ' se reconstitue au moins aussi vite qu’on l’exploite.'],
    [['renouvelable', 'renouvelables']],
    'Pense à une ressource qui ne s’épuise pas.',
    'Souviens-toi qu’une ressource renouvelable se reconstitue aussi vite qu’on l’exploite.',
    'Lis la phrase en entier avant de répondre.',
  ),
  saisieG(
    'Écris le mot : accumulation importante et exploitable de minerais ou de charbon dans le sol.',
    mot('gisement', 'gisements'),
    [
      ['stock', 'Un stock de poissons se trouve dans la mer, pas dans le sol.'],
      ['déchet', 'Un déchet est un reste dont on se débarrasse.'],
    ],
    'Pense au sous-sol.',
    'Retiens qu’une accumulation exploitable dans le sol s’appelle un gisement.',
    'Pense au sous-sol.',
  ),
  ordreG(
    'Range ces étapes qui mènent à l’épuisement d’un gisement.',
    [
      'On découvre un gisement de charbon',
      'On l’exploite',
      'On en prélève plus qu’il ne se reforme',
      'Le gisement s’épuise',
    ],
    'Commence par la découverte.',
    'Suis le fil : découverte, exploitation, prélèvement excessif, puis épuisement.',
    'Commence par la découverte.',
  ),
  trousG(
    'Complète la phrase sur la gestion.',
    ['Une gestion ', ' répond aux besoins du présent sans compromettre ceux des générations futures.'],
    [['durable', 'durables']],
    'Pense à ce qui dure dans le temps.',
    'Souviens-toi que le développement durable pense aux générations futures.',
    'Lis la phrase en entier avant de répondre.',
  ),
  (rng) => {
    const [res, verbe, specifique] = rng.pick([
      ['de poissons dans une baie', 'pêche', 'surpêche'],
      ['d’arbres dans une forêt', 'coupe', 'déforestation'],
      ['d’eau dans une nappe', 'pompe', 'surpompage'],
    ] as const);
    return saisieG(
      `Un village ${verbe} chaque année plus ${res} que ce qui se reconstitue. Écris le mot qui désigne cette exploitation excessive.`,
      mot('surexploitation', 'surexploitations').concat([specifique, `la ${specifique}`]),
      [
        ['recyclage', 'Le recyclage transforme des déchets : il ne désigne pas un prélèvement excessif.'],
        ['pollution', 'La pollution salit un milieu : ici, on prélève trop.'],
      ],
      'Pense à une exploitation beaucoup trop forte.',
      'Retiens qu’exploiter de façon excessive s’appelle la surexploitation.',
      'Pense à une exploitation trop forte.',
    )(rng);
  },
];

const NIVEAU4: readonly Modele[] = [
  saisieG(
    'Écris le mot : transformer des déchets pour en faire une nouvelle ressource.',
    mot('recyclage', 'recyclages'),
    [
      ['surexploitation', 'La surexploitation est un prélèvement excessif, pas une réutilisation de déchets.'],
      ['gisement', 'Un gisement est une accumulation dans le sol.'],
    ],
    'Pense au verre usagé qui devient de nouvelles bouteilles.',
    'Retiens que le recyclage fait du déchet une ressource.',
    'Pense au verre usagé.',
  ),
  saisieG(
    'Écris, en années, le temps qu’il faut à un sol pour se former en région tropicale.',
    ['100', '100 ans', 'cent', 'cent ans'],
    [['10000', 'Dix mille ans correspond aux zones froides, pas à la région tropicale.']],
    'Pense à la région où la formation est la plus rapide.',
    'Retiens qu’un sol se forme en cent ans en région tropicale.',
    'Pense à la région tropicale.',
  ),
  saisieG(
    'Écris le premier secteur consommateur d’eau à l’échelle mondiale.',
    mot('agriculture'),
    [
      ['industrie', 'L’agriculture est de loin le premier secteur consommateur d’eau.'],
      ['particuliers', 'L’agriculture est de loin le premier secteur consommateur d’eau.'],
    ],
    'Pense à l’arrosage des champs.',
    'Retiens que l’agriculture consomme le plus d’eau dans le monde.',
    'Pense à l’arrosage des champs.',
  ),
  (rng) => {
    const part = rng.pick([34] as const);
    const reste = 100 - part;
    return saisieG(
      `En 2020, ${part} % des stocks de poissons suivis dans le monde sont surexploités. Écris le pourcentage de stocks qui ne le sont pas.`,
      [`${reste}`, `${reste} %`, `${reste}%`],
      [[`${part}`, 'Tu as recopié la part surexploitée : on cherche le reste.']],
      'Pense à ce qu’il reste quand on retire la part surexploitée.',
      `Soustrais la part surexploitée à 100 : 100 − ${part}.`,
      'Lis le pourcentage donné dans l’énoncé.',
    )(rng);
  },
  lierG(
    'Associe chaque mot à ce qu’il désigne',
    [
      ['Gisement', 'accumulation exploitable dans le sol'],
      ['Ressource renouvelable', 'se reconstitue aussi vite qu’on l’exploite'],
      ['Surexploitation', 'prélèvement excessif'],
      ['Recyclage', 'le déchet redevient une ressource'],
      ['Développement durable', 'répondre aux besoins du présent sans compromettre ceux du futur'],
    ],
    'Commence par les mots dont tu es sûr.',
    'Souviens-toi du sens de chaque mot.',
    'Commence par les mots dont tu es sûr.',
  ),
];

/** Un stock fictif : le prélèvement dépasse-t-il la reconstitution ? */
const bilan: Modele = (rng: Rng) => {
  const [nom, verbe, unite] = rng.pick(SITUATIONS);
  const reconstitution = rng.pick([20, 30, 40] as const);
  const moins = rng.pick([true, false]);
  const prelevement = moins
    ? reconstitution - rng.pick([5, 10] as const)
    : reconstitution + rng.pick([5, 10, 15] as const);
  const lieu = rng.pick(['Port-Alba', 'Saint-Ormel', 'Val-Doré'] as const);
  return qcmDoc(
    rng,
    `Le suivi d’une ressource à ${lieu}`,
    [
      `On suit ${nom}.`,
      `Chaque année, on ${verbe} ${prelevement} ${unite}.`,
      `Chaque année, la ressource se reconstitue de ${reconstitution} ${unite}.`,
    ],
    {
      prompt: 'Choisis ce qui va se passer si ces chiffres restent les mêmes.',
      bonne: moins
        ? 'La ressource se maintient : on prélève moins qu’elle ne se reconstitue'
        : 'La ressource diminue : on prélève plus qu’elle ne se reconstitue',
      fausses: moins
        ? [
            ['La ressource diminue chaque année', 'On prélève moins qu’il ne se reconstitue : elle ne diminue pas.'],
            ['La ressource disparaît tout de suite', 'Rien dans le document n’annonce une disparition rapide.'],
          ]
        : [
            ['La ressource se maintient', 'On prélève plus qu’il ne se reconstitue : elle ne se maintient pas.'],
            [
              'La ressource augmente chaque année',
              'On prélève plus qu’il ne se reconstitue : elle ne peut pas augmenter.',
            ],
          ],
      indice: 'Compare les deux nombres du document.',
      pourquoi: 'Compare le prélèvement et la reconstitution : le plus grand nombre l’emporte.',
      regarde: 'Lis le prélèvement, puis la reconstitution.',
    },
  );
};

/** Quelle mesure relève d’une gestion durable ? */
const mesure: Modele = (rng: Rng) => {
  const [contexte, bonne, autres] = rng.pick([
    [
      'Une commune manque d’eau en été.',
      'Réutiliser l’eau traitée et limiter l’arrosage',
      ['Pomper la nappe sans limite', 'Laisser l’eau s’écouler sans la mesurer'],
    ],
    [
      'Une commune possède une forêt qu’elle exploite pour son bois.',
      'Replanter autant d’arbres qu’on en coupe',
      ['Couper tous les arbres la même année', 'Couper sans jamais replanter'],
    ],
    [
      'Un port vit de la pêche, mais le stock de poissons baisse.',
      'Fixer des quotas de pêche pour laisser le stock se reconstituer',
      ['Pêcher davantage pour compenser', 'Pêcher surtout les poissons les plus jeunes'],
    ],
  ] as const);
  const [a1, a2] = autres;
  return qcmDoc(rng, 'Un choix de gestion', [contexte, 'Le conseil de la commune étudie trois propositions.'], {
    prompt: 'Choisis la mesure qui relève d’une gestion durable.',
    bonne,
    fausses: [
      [a1, 'Cette mesure épuise la ressource : elle ne permet pas son renouvellement.'],
      [a2, 'Cette mesure épuise la ressource : elle ne permet pas son renouvellement.'],
    ],
    indice: 'Cherche la mesure qui laisse la ressource se reconstituer.',
    pourquoi: 'Souviens-toi qu’une exploitation durable permet le renouvellement de la ressource.',
    regarde: 'Lis le problème posé, puis les trois propositions.',
  });
};

/** Quel traitement des déchets économise des ressources ? */
const dechets: Modele = (rng: Rng) => {
  const [matiere, bonne] = rng.pick([
    ['le verre', 'on le fond pour fabriquer de nouvelles bouteilles'],
    ['le papier', 'on le récupère pour fabriquer de nouvelles feuilles'],
    ['l’aluminium', 'on le fond pour fabriquer de nouvelles canettes'],
  ] as const);
  return qcmDoc(
    rng,
    'Deux villes, deux façons de traiter un déchet',
    [`À Aval, ${matiere} usagé est enfoui avec les autres ordures.`, `À Rivage, ${bonne}.`],
    {
      prompt: 'Choisis la ville qui économise le plus de ressources naturelles.',
      bonne: 'Rivage : le déchet redevient une ressource',
      fausses: [
        [
          'Aval : le déchet enfoui reste utile',
          'Un déchet enfoui n’est plus utilisé : il faut extraire de nouvelles ressources.',
        ],
        ['Les deux villes économisent autant', 'Seule Rivage réutilise la matière.'],
      ],
      indice: 'Cherche la ville qui réutilise la matière.',
      pourquoi: 'Souviens-toi que le recyclage fait du déchet une ressource.',
      regarde: 'Lis ce que fait chaque ville du même déchet.',
    },
  );
};

const NIVEAU5: readonly Modele[] = [bilan, mesure, dechets];

export const ressourcesPlanete: Skill = {
  id: 'v3-ressources-naturelles',
  title: 'Ressources naturelles et gestion durable',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'savais-tu',
      text: 'Un sol met entre cent ans et dix mille ans à se former.',
      source: PROGRAMME,
      citation:
        'La formation d’un sol nécessite entre dix mille ans dans les zones froides et cent ans en région tropicale.',
    },
    {
      type: 'usage',
      text: 'L’eau, le sol, le pétrole et le bois sont des ressources naturelles que l’on utilise chaque jour.',
      source: PROGRAMME,
      citation:
        'L’exploitation de quelques ressources naturelles par l’être humain (eau, sol, pétrole, charbon, bois, ressources minérales, ressources halieutiques…) pour ses besoins en nourriture et ses activités quotidiennes.',
    },
  ],
  lesson: {
    memo: [
      'Une **ressource naturelle** (eau, sol, bois, charbon, poissons…) est un élément de la nature que l’on exploite pour vivre.',
      'Une ressource **renouvelable** se reconstitue aussi vite qu’on l’exploite ; un **gisement** de charbon s’épuise.',
      'Une **gestion durable** (limiter la pêche, recycler) répond aux besoins d’aujourd’hui sans compromettre ceux de demain.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « On étudie les enjeux de l’exploitation des ressources naturelles dans une perspective de développement durable » ; Géoconfluences, articles « Ressource », « Développement durable », « Recyclage » et « Stock halieutique et surpêche » ; Dictionnaire de l’Académie française, articles « renouvelable » et « gisement ».`,
    sources: [PROGRAMME, RESSOURCE, RENOUVELABLE, DURABLE, STOCK, 'academie-gisement', 'geoconfluences-recyclage'],
  },
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
