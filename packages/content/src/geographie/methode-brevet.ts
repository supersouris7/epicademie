import type { Level, QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice } from '../build.ts';
import { zoneName } from '../cartes.ts';
import { notion, PROGRAMME_C4, type Notion } from './kit.ts';
import { carteLieux, ecritures, fait, libre, preuve, texte, type Lieu } from './brevet-kit.ts';
import { LIGNES_REGIONS } from './reperes-brevet.ts';

/**
 * Troisième, « Repères et méthode (brevet) » (lot ge-3e-04), méthode : lire une carte et compléter un croquis. Chaque
 * fait cite une source du registre avec sa citation exacte : programme du cycle 4 et glossaire de Géoconfluences (ENS de
 * Lyon, DGESCO) ; régions du Code officiel géographique (INSEE). Les textes à lire du niveau 5 sont écrits pour
 * l’exercice. Les distances calculées découlent de la définition de l’échelle (vérifiées par le test).
 */

const CLASSE = '3e';
const CARTE = 'geoconfluences-carte-croquis-schema';
const FIGURE = 'geoconfluences-figure';
const ECHELLE = 'geoconfluences-echelle';
const ORIENTATION = 'geoconfluences-orientation';
const PROJECTION = 'geoconfluences-projection';
const CHOROPLETHE = 'geoconfluences-choroplethe';
const DISCRETISATION = 'geoconfluences-discretisation';
const FLUX = 'geoconfluences-flux';
const REGIONS = 'insee-cog-2025-regions';

// Programme du cycle 4.
const P_PRODUCTIONS = 'Réaliser des productions graphiques et cartographiques';
const P_CROQUIS = 'La démarche se prête à la réalisation d’un croquis de l’organisation du territoire national';

// Géoconfluences.
const G_LEGENDE =
  'Chaque figuré est présent au moins une fois sur la carte, et il est repris dans la légende qui en donne la clé de compréhension';
const G_TYPES = 'Ils sont classés en trois grands types : figurés ponctuels, linéaires et surfaciques';
const G_CHOIX =
  "Le choix de l’un ou l’autre de ces trois types dépend de la nature de l'information représentée et de l’échelle de la carte";
const G_AEROPORTS = 'à l’échelle nationale, les aéroports sont représentés par un figuré ponctuel';
const G_ABSOLUE =
  'une donnée absolue (population, PIB, volumes, etc.) est représentée par un figuré ponctuel (cercles proportionnels, carrés proportionnels…)';
const G_RELATIVE =
  'une donnée relative (densité de population, PIB par habitant, volume par habitant…) est représentée par un figuré surfacique avec une variation d’intensité';
const G_VILLES = 'un point noir ou un point blanc entouré de noir pour les villes';
const G_HYDRO = 'un chevelu linéaire bleu pour l’hydrographie';
const G_SIMPLES =
  'il est recommandé de privilégier les formes géométriques simples et de limiter l’usage des pictogrammes';
const G_LIEUX = 'Lieu, site, monument, gisement, équipement, port';
const G_LIMITES = 'Discontinuités, limites, frontières';
const G_ECHELLE =
  "l'échelle désigne le rapport entre une distance réelle, mesurée dans l'espace terrestre et celle de sa représentation sur une carte";
const G_PETITE =
  'pour étudier un phénomène géographique sur une grande échelle (mondiale par exemple), il faut une carte à petite échelle';
const G_ACCOMPAGNEE = 'toute carte ou croquis doivent être accompagnés d’une échelle graphique';
const G_NORD = "L'orientation au Nord n'est donc qu'une convention";
const G_PROJECTION = 'Aucune projection ne permet la représentation d’une sphère sur un plan sans déformation';
const G_CHOROPLETHE = 'Elle représente des données par des plages de valeur discrétisées';
const G_DISCRETISATION = 'La discrétisation est une opération de simplification de l’information statistique';
const G_NEUTRE = "une carte statistique n'est jamais une représentation neutre de la réalité";
const G_FLUX = "c'est une quantité, qu'on représente par une ligne géométrique sur la carte";
const G_CROQUIS = "Le croquis est une carte réalisée à la main à partir d'un fond de carte";
const G_FOND = "Ce dernier est pourvu d'une échelle et, si nécessaire, d'une orientation";
const G_SCHEMA =
  'Le schéma désigne une production cartographique donnant des ordres de grandeur et de localisation, sans fond de carte';
const G_SEMIOLOGIE = 'les règles de la cartographie, notamment la proportionnalité et la hiérarchisation';

const ARTICLES = ['un ', 'une ', 'le ', 'la ', 'des '];
const PONCTUEL = ecritures(
  ['ponctuel', 'figuré ponctuel', 'ponctuels', 'figurés ponctuels', 'point', 'points'],
  ARTICLES,
);
const LINEAIRE = ecritures(
  ['linéaire', 'figuré linéaire', 'linéaires', 'figurés linéaires', 'ligne', 'trait'],
  ARTICLES,
);
const SURFACIQUE = ecritures(
  ['surfacique', 'figuré surfacique', 'surfaciques', 'figurés surfaciques', 'figuré de surface', 'surface', 'aplat'],
  [...ARTICLES, 'de '],
);
const LEGENDE = ecritures(['légende'], ['la ', 'une ', 'de la ']);
const ECHELLE_MOT = ecritures(['échelle'], ['l’', "l'", 'une ']);

// ——— Question d’échelle (lire une carte) ———

/** Distance réelle (km) pour `cm` centimètres quand 1 cm représente `km` kilomètres. */
export const distanceReelle = (cm: number, km: number): number => cm * km;

/** Question d’échelle : distance réelle à trouver, ou, sans aide (`inverse`), longueur à mesurer sur la carte. */
export const questionEchelle = (rng: Rng, inverse = false): QuestionDraft => {
  const km = rng.pick([10, 20, 25, 50, 100, 200]);
  const cm = rng.int(2, 9);
  const reel = distanceReelle(cm, km);
  const lieux = rng.pick(['deux villes', 'deux ports', 'une gare et un aéroport', 'deux chefs-lieux']);
  if (inverse) {
    return {
      prompt: `Sans aide : 1 cm représente ${km} km et ${lieux} sont à ${reel} km. Écris la longueur sur la carte, en centimètres.`,
      answer: { kind: 'text', accepted: [String(cm), `${cm} cm`, `${cm}cm`, `${cm} centimètres`, `${cm} centimetres`] },
      traps: [
        {
          text: String(reel - km),
          why: 'Tu as soustrait : cherche combien de fois la distance d’un centimètre tient.',
        },
        { text: String(reel), why: `${reel} est la distance réelle en kilomètres, pas la longueur sur la carte.` },
      ],
      hint: 'Demande-toi combien de fois la distance d’un centimètre tient dans la distance réelle.',
      steps: [
        `Lis l’échelle : 1 cm sur la carte vaut ${km} km.`,
        `Divise ${reel} par ${km}.`,
        `Retiens la réponse : **${cm} cm**.`,
      ],
      targetSeconds: 45,
    };
  }
  return {
    prompt: `Sur une carte, 1 cm représente ${km} km. Entre ${lieux}, tu mesures ${cm} cm. Écris la distance réelle en kilomètres.`,
    answer: {
      kind: 'text',
      accepted: [String(reel), `${reel} km`, `${reel}km`, `${reel} kilomètres`, `${reel} kilometres`],
    },
    traps: [
      { text: String(cm + km), why: 'Tu as additionné : chaque centimètre vaut la même distance, il faut multiplier.' },
      { text: String(km), why: `${km} km, c’est la distance pour un seul centimètre.` },
    ],
    hint: 'Demande-toi ce que vaut un centimètre, puis compte tous les centimètres.',
    steps: [
      `Lis l’échelle : 1 cm sur la carte vaut ${km} km.`,
      `Multiplie ${km} par ${cm} centimètres.`,
      `Retiens la réponse : **${reel} km**.`,
    ],
    targetSeconds: 40,
  };
};

// ——— Cartes : identifier des régions et compléter un croquis ———

const region = (zone: string) => zoneName('france-regions', zone) ?? zone;
const CHEFS_LIEUX: Readonly<Record<string, string>> = {
  '11': 'Paris',
  '84': 'Lyon',
  '93': 'Marseille',
  '76': 'Toulouse',
  '32': 'Lille',
  '75': 'Bordeaux',
  '52': 'Nantes',
  '44': 'Strasbourg',
  '53': 'Rennes',
};

/** Variantes d’écriture d’un nom de région (accents, tirets). */
const nomsRegion = (zone: string): string[] => {
  const n = region(zone);
  const sigle = zone === '93' ? ['PACA'] : [];
  return ecritures([n, n.replace(/-/g, ' '), n.replace(/'/g, '’'), ...sigle], ['la ', 'l’', "l'", 'les ', 'le ']);
};

/** Lire une carte : nommer la région repérée (choix puis saisie). */
const lectureRegion = (rng: Rng, level: Level): QuestionDraft | undefined => {
  if (level === 5) return undefined;
  const pool =
    level <= 2
      ? ['53', '11', '93', '76', '32', '75', '84', '44', '52']
      : level === 3
        ? ['53', '93', '76', '11']
        : ['32', '75', '84', '44', '52'];
  const zone = rng.pick(pool);
  const steps = [
    'Lis la légende : la couleur désigne la région à nommer.',
    `Retiens que c’est la région dont le chef-lieu est ${CHEFS_LIEUX[zone] ?? ''}.`,
    `Retiens la réponse : **${region(zone)}**.`,
  ];
  const base = {
    figure: { kind: 'map' as const, map: 'france-regions' as const, highlight: [zone] },
    hint: 'Repère la place de la zone colorée par rapport aux bords du pays.',
    steps,
    targetSeconds: 30,
  };
  const faux = rng.shuffle(pool.filter((z) => z !== zone));
  const why = 'Ce n’est pas la région coloriée : compare sa place sur la carte.';
  if (level <= 2) {
    return {
      prompt: `${level === 1 ? '' : 'Attention aux pièges ! '}Légende : en couleur, la région étudiée. Quel est son nom ?`,
      ...base,
      ...choice(
        rng,
        region(zone),
        faux.slice(0, level === 1 ? 2 : 3).map((z) => ({ label: region(z), why })),
      ),
    };
  }
  return {
    prompt: `${level === 4 ? 'Sans aide : écris' : 'Écris'} le nom de la région coloriée sur la carte de France.`,
    ...base,
    answer: { kind: 'text', accepted: nomsRegion(zone) },
    traps: faux.slice(0, 2).map((z) => ({ text: region(z), why })),
  };
};

/** Compléter un croquis : placer le nom d’une ville (à toucher) ou le retrouver à partir du repère A. */
const croquisLieu = (ville: string, zone: string): Lieu => ({
  zone,
  cible: `la région où placer le point « ${ville} » sur ton croquis`,
  question: `Tu complètes un croquis : dans quelle région places-tu le point « ${ville} » ?`,
  quote: LIGNES_REGIONS[ville] ?? '',
  bulles: [`Cherche la région dont ${ville} est le chef-lieu.`, `Retiens que c’est la région ${region(zone)}.`],
});
const croquisPlacer = carteLieux(
  'france-regions',
  [
    [
      croquisLieu('Paris', '11'),
      croquisLieu('Marseille', '93'),
      croquisLieu('Toulouse', '76'),
      croquisLieu('Rennes', '53'),
    ],
    [
      croquisLieu('Lyon', '84'),
      croquisLieu('Lille', '32'),
      croquisLieu('Strasbourg', '44'),
      croquisLieu('Bordeaux', '75'),
      croquisLieu('Nantes', '52'),
    ],
  ],
  Object.keys(CHEFS_LIEUX),
  'Pense à la place de la ville : nord, sud, est ou ouest.',
);

const croquisNommer = (rng: Rng, level: Level): QuestionDraft | undefined => {
  if (level < 3 || level === 5) return undefined;
  const zone = rng.pick(level === 3 ? ['11', '93', '76', '53'] : ['84', '32', '44', '75', '52']);
  const ville = CHEFS_LIEUX[zone] ?? '';
  return {
    prompt: `${level === 3 ? 'Complète' : 'Sans aide, complète'} le croquis : écris le nom du chef-lieu de la région marquée A.`,
    figure: { kind: 'map', map: 'france-regions', highlight: [zone], marks: [{ zone, label: 'A' }] },
    answer: { kind: 'text', accepted: ecritures([ville]) },
    traps: Object.entries(CHEFS_LIEUX)
      .filter(([z]) => z !== zone)
      .slice(0, 2)
      .map(([, v]) => ({ text: v, why: `${v} est le chef-lieu d’une autre région.` })),
    hint: 'Retrouve d’abord le nom de la région, puis sa plus grande ville de pouvoir.',
    steps: [
      `Repère la région marquée A : c’est la région ${region(zone)}.`,
      `Retiens que ${ville} est son chef-lieu.`,
      `Retiens la réponse : **${ville}**.`,
    ],
    targetSeconds: 35,
  };
};

// ——— Notion 3 : lire une carte ———

const lire: Notion = {
  classe: CLASSE,
  guide: true,
  id: 'g3-lire-carte',
  title: 'Lire une carte (brevet)',
  hint: 'Commence par la légende, puis regarde l’échelle.',
  sources: [PROGRAMME_C4, REGIONS],
  memo: [
    'La **légende** explique chaque **figuré** : un point, une ligne ou une surface.',
    'L’**échelle** relie la distance sur la carte à la distance réelle.',
    'Au brevet, lis d’abord la légende, puis relie ce que tu vois à tes connaissances.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'La carte permet de repérer les lieux et l’étendue des phénomènes géographiques.',
      source: CARTE,
      citation:
        'La carte, sous ses différentes formes, permet de repérer les lieux et l’extension des phénomènes géographiques',
    },
    {
      type: 'savais-tu',
      text: 'L’orientation au Nord n’est qu’une convention : des cartes arabes du Moyen Âge montraient le Sud en haut.',
      source: ORIENTATION,
      citation:
        "L'orientation au Nord n'est donc qu'une convention. Les cartes arabes médiévales comme celle d'Al Idrîsî étaient orientées vers le Sud",
    },
    {
      type: 'savais-tu',
      text: 'Aucune projection ne peut montrer la Terre à plat sans la déformer.',
      source: PROJECTION,
      citation: G_PROJECTION,
    },
  ],
  faits: [
    fait(
      'À quoi sert la légende d’une carte ?',
      'à expliquer ce que signifie chaque figuré',
      [
        ['à donner l’heure de la mesure', 'Une carte n’indique pas l’heure.'],
        ['à décorer le bas de la page', 'La légende est utile : elle donne la clé de lecture.'],
        ['à compter les habitants du lecteur', 'La légende ne compte personne.'],
      ],
      ['La ', ' donne la clé de compréhension de chaque figuré.', ['légende', 'legende']],
      preuve(
        FIGURE,
        G_LEGENDE,
        ['Cherche le cadre placé près de la carte.', 'Retiens que la légende reprend chaque figuré pour l’expliquer.'],
        'Pense au cadre qui traduit les symboles.',
      ),
    ),
    fait(
      'Quels sont les trois grands types de figurés ?',
      'ponctuels, linéaires et surfaciques',
      [
        ['verticaux, horizontaux et obliques', 'La direction ne définit pas un type de figuré.'],
        ['anciens, récents et futurs', 'L’époque ne définit pas un type de figuré.'],
        ['rouges, bleus et verts', 'La couleur seule ne définit pas un type de figuré.'],
      ],
      ['Les figurés sont ponctuels, linéaires ou ', '.', ['surfaciques', 'surfacique']],
      preuve(
        FIGURE,
        G_TYPES,
        [
          'Imagine un point, un trait, puis une zone coloriée.',
          'Associe-les aux figurés ponctuels, linéaires et surfaciques.',
        ],
        'Chaque type correspond à une forme : point, ligne ou surface.',
      ),
    ),
    fait(
      'Que désigne l’échelle d’une carte ?',
      'le rapport entre une distance réelle et sa représentation',
      [
        ['la hauteur des montagnes', 'L’échelle de la carte concerne les distances, pas le relief.'],
        ['le nombre de couleurs utilisées', 'Les couleurs figurent dans la légende.'],
        ['la date de la carte', 'La date n’est pas une échelle.'],
      ],
      [
        'L’échelle est le rapport entre une distance ',
        ' et sa représentation sur la carte.',
        ['réelle', 'reelle', 'terrestre'],
      ],
      preuve(
        ECHELLE,
        G_ECHELLE,
        [
          'Compare la distance sur le terrain et celle dessinée sur la carte.',
          'Retiens que l’échelle est le rapport entre ces deux distances.',
        ],
        'Pense à la taille de la réduction.',
      ),
    ),
    fait(
      'Pour étudier un phénomène à l’échelle mondiale, quelle carte utilise-t-on ?',
      'une carte à petite échelle',
      [
        ['une carte à grande échelle', 'La grande échelle montre un espace restreint avec beaucoup de détails.'],
        ['un plan de classe', 'Un plan de classe représente une pièce.'],
        ['le plan d’un seul quartier', 'Un quartier est bien plus petit que le monde.'],
      ],
      ['Pour le monde entier, on choisit une carte à ', ' échelle.', ['petite']],
      preuve(
        ECHELLE,
        G_PETITE,
        [
          'Imagine le monde entier sur une seule feuille : tout y devient minuscule.',
          'Retiens que montrer un grand espace demande une carte à petite échelle.',
        ],
        'Le mot « petite » ou « grande » parle du rapport, pas de l’espace montré.',
        ['petite', 'grande', 'locale', 'verticale'],
      ),
    ),
    fait(
      'Quelle donnée représente-t-on souvent par des cercles proportionnels ?',
      'une donnée absolue, comme une population',
      [
        ['une donnée relative, comme une densité', 'Une donnée relative se montre par une surface coloriée.'],
        ['un fleuve', 'Un fleuve est montré par une ligne.'],
        ['une frontière', 'Une frontière est montrée par une ligne.'],
      ],
      ['Les cercles proportionnels représentent une donnée ', '.', ['absolue']],
      preuve(
        FIGURE,
        G_ABSOLUE,
        [
          'Distingue un nombre total, comme une population, d’un taux.',
          'Retiens que les cercles proportionnels montrent une donnée absolue.',
        ],
        'Compare un nombre d’habitants et une densité.',
        ['absolue', 'relative', 'linéaire', 'inconnue'],
      ),
    ),
    fait(
      'Comment représente-t-on une densité de population sur une carte ?',
      'par des surfaces à l’intensité variable',
      [
        ['par une flèche', 'La flèche sert à montrer un déplacement.'],
        ['par un point noir unique', 'Un point montre un lieu, pas un taux sur une surface.'],
        ['par un trait de frontière', 'Un trait marque une limite.'],
      ],
      ['Une densité se montre avec un figuré ', ' dont l’intensité varie.', ['surfacique', 'de surface']],
      preuve(
        FIGURE,
        G_RELATIVE,
        [
          'Remarque que la densité est un taux, calculé pour chaque espace.',
          'Retiens qu’on la montre par des surfaces plus ou moins foncées.',
        ],
        'La densité est un taux : elle remplit une zone.',
        ['surfacique', 'ponctuel', 'linéaire', 'inconnu'],
      ),
    ),
    fait(
      'Que représente une carte choroplèthe ?',
      'des données par plages de valeurs',
      [
        ['des routes en relief', 'Une choroplèthe colorie des espaces selon des nombres.'],
        ['des photos des villes', 'Une carte n’est pas un album.'],
        ['les noms des habitants', 'On ne cartographie pas de noms de personnes.'],
      ],
      ['Une carte choroplèthe représente des données par ', ' de valeurs.', ['plages', 'plage', 'classes', 'classe']],
      preuve(
        CHOROPLETHE,
        G_CHOROPLETHE,
        [
          'Observe des surfaces coloriées du clair au foncé.',
          'Retiens que chaque teinte correspond à une plage de valeurs.',
        ],
        'Pense à des couleurs qui correspondent à des intervalles.',
      ),
    ),
    fait(
      'Comment appelle-t-on le fait de simplifier des nombres en classes avant de cartographier ?',
      'la discrétisation',
      [
        ['la projection', 'La projection reporte la sphère sur un plan.'],
        ['l’orientation', 'L’orientation indique la direction.'],
        ['le centrage', 'Le centrage choisit l’espace placé au milieu.'],
      ],
      ['La ', ' simplifie les données en quelques classes.', ['discrétisation', 'discretisation']],
      preuve(
        DISCRETISATION,
        G_DISCRETISATION,
        [
          'Imagine des dizaines de nombres rangés en quelques groupes.',
          'Retiens que cette simplification s’appelle la discrétisation.',
        ],
        'Pense au passage de nombreuses valeurs à quelques classes.',
      ),
    ),
    fait(
      'Une carte statistique est-elle neutre ?',
      'non, elle dépend des choix de cartographie',
      [
        ['oui, elle montre toujours la réalité sans biais', 'Les choix influencent la lecture.'],
        ['oui, car des machines la dessinent', 'Les choix restent humains.'],
        ['non, car elle n’a pas de légende', 'Une carte statistique a une légende.'],
      ],
      [
        'Une carte statistique n’est jamais une représentation ',
        ' de la réalité.',
        ['neutre', 'objective', 'impartiale'],
      ],
      preuve(
        DISCRETISATION,
        G_NEUTRE,
        [
          'Pense au choix du nombre de classes : l’image change.',
          'Retiens qu’une carte statistique n’est jamais neutre.',
        ],
        'Les mêmes données peuvent donner deux images.',
      ),
    ),
    fait(
      'Qu’est-ce que placer le nord en haut d’une carte ?',
      'une convention',
      [
        ['une loi physique', 'On peut tourner la carte : ce n’est pas une loi.'],
        ['une obligation de la nature', 'La nature n’impose aucun sens de lecture.'],
        ['une erreur', 'C’est un choix courant, pas une erreur.'],
      ],
      ['L’orientation au Nord n’est qu’une ', '.', ['convention', 'habitude']],
      preuve(
        ORIENTATION,
        G_NORD,
        [
          'Rappelle-toi que d’anciennes cartes arabes plaçaient le Sud en haut.',
          'Retiens que placer le Nord en haut est un choix d’usage.',
        ],
        'Pense à une règle choisie par habitude.',
      ),
    ),
  ],
  paires3: [
    ['point', 'figuré ponctuel'],
    ['ligne', 'figuré linéaire'],
    ['zone coloriée', 'figuré surfacique'],
  ],
  paires5: [
    ['légende', 'clé pour comprendre les figurés'],
    ['échelle', 'rapport entre distance réelle et distance dessinée'],
    ['projection', 'passage de la sphère au plan'],
    ['orientation', 'direction choisie pour lire la carte'],
    ['discrétisation', 'rangement des données en classes'],
  ],
  libres: [
    libre(
      'quel cadre donne la clé de compréhension des figurés d’une carte ? Écris son nom.',
      LEGENDE,
      [
        ['échelle', 'L’échelle donne le rapport des distances.'],
        ['titre', 'Le titre annonce le sujet, mais n’explique pas chaque figuré.'],
      ],
      preuve(
        FIGURE,
        G_LEGENDE,
        ['Cherche le cadre qui traduit les symboles.', 'Retiens que la légende donne la clé de chaque figuré.'],
        'Il se trouve souvent à côté de la carte.',
      ),
    ),
    libre(
      'comment appelle-t-on le rapport entre une distance réelle et sa représentation ? Écris un mot.',
      ECHELLE_MOT,
      [
        ['légende', 'La légende explique les figurés.'],
        ['projection', 'La projection transforme la sphère en plan.'],
      ],
      preuve(
        ECHELLE,
        G_ECHELLE,
        ['Compare la distance réelle et sa représentation.', 'Retiens que ce rapport s’appelle l’échelle.'],
        'On le lit avec une barre graduée.',
      ),
    ),
    libre(
      'quel type de figuré représente un lieu précis, comme un port ? Écris un mot.',
      PONCTUEL,
      [
        ['linéaire', 'Le figuré linéaire suit un tracé.'],
        ['surfacique', 'Le figuré surfacique remplit une zone.'],
      ],
      preuve(
        FIGURE,
        G_LIEUX,
        [
          'Demande-toi si un port occupe un point, une ligne ou une vaste zone.',
          'Retiens que les lieux comme les ports se montrent par un point.',
        ],
        'À l’échelle d’un pays, un port occupe un seul endroit.',
      ),
    ),
    libre(
      'quel type de figuré montre une frontière ? Écris un mot.',
      LINEAIRE,
      [
        ['ponctuel', 'Un point ne suit pas une limite.'],
        ['surfacique', 'Une surface remplit une zone, elle ne suit pas une limite.'],
      ],
      preuve(
        FIGURE,
        G_LIMITES,
        ['Observe qu’une frontière suit un tracé.', 'Retiens que les limites se dessinent avec des lignes.'],
        'Une frontière a une longueur, pas une surface.',
      ),
    ),
    libre(
      'quel type de figuré montre un espace entier, comme une région densément peuplée ? Écris un mot.',
      SURFACIQUE,
      [
        ['ponctuel', 'Un point ne remplit pas une région.'],
        ['linéaire', 'Une ligne ne remplit pas une région.'],
      ],
      preuve(
        FIGURE,
        G_RELATIVE,
        ['Imagine une région entièrement coloriée.', 'Retiens qu’un espace se montre par un figuré de surface.'],
        'La couleur remplit toute la zone.',
      ),
    ),
  ],
  docs: [
    texte(
      'Carte à lire : les villes d’un pays',
      [
        'Titre : la population des grandes villes d’un pays fictif.',
        'Légende : des cercles dont la taille grandit avec le nombre d’habitants.',
        'En bas : une barre indique que 1 cm représente 50 km.',
      ],
      [
        libre(
          'Quel type de figuré montrent les cercles ? Écris un mot.',
          PONCTUEL,
          [
            ['surfacique', 'Un figuré surfacique remplit une zone.'],
            ['linéaire', 'Un figuré linéaire est un trait.'],
          ],
          preuve(
            FIGURE,
            G_ABSOLUE,
            [
              'Relis la ligne de la légende : des cercles de tailles différentes.',
              'Retiens qu’un total, comme une population, se montre par un figuré ponctuel.',
            ],
            'Chaque cercle marque une ville.',
          ),
        ),
        libre(
          'Deux villes sont à 3 cm sur la carte. Quelle est la distance réelle en kilomètres ? Écris un nombre.',
          ['150', '150 km', '150km'],
          [
            ['53', 'Tu as additionné : il faut multiplier.'],
            ['50', '50 km vaut pour un seul centimètre.'],
          ],
          preuve(
            ECHELLE,
            G_ECHELLE,
            ['Lis la dernière ligne : 1 cm vaut 50 km.', 'Multiplie 50 km par 3 centimètres.'],
            'Un centimètre vaut cinquante kilomètres.',
          ),
        ),
        libre(
          'Quelle partie de la carte explique la taille des cercles ? Écris son nom.',
          LEGENDE,
          [
            ['échelle', 'La barre ne concerne que les distances.'],
            ['titre', 'Le titre annonce le sujet.'],
          ],
          preuve(
            FIGURE,
            G_LEGENDE,
            [
              'Relis la deuxième ligne : elle commence par un mot clé.',
              'Retiens que la légende explique la taille des cercles.',
            ],
            'La ligne commence par ce mot.',
          ),
        ),
      ],
    ),
    texte(
      'Carte à lire : un territoire fictif',
      [
        'Légende : les zones les plus foncées ont la plus forte densité de population.',
        'Un trait bleu sinueux traverse le territoire du nord au sud.',
        'Une flèche montre des marchandises allant du port vers la capitale.',
      ],
      [
        libre(
          'Quel type de figuré montre les zones foncées ? Écris un mot.',
          SURFACIQUE,
          [
            ['ponctuel', 'Un point ne remplit pas une zone.'],
            ['linéaire', 'Un trait ne remplit pas une zone.'],
          ],
          preuve(
            FIGURE,
            G_RELATIVE,
            [
              'Relis la première ligne : la couleur remplit des zones.',
              'Retiens qu’une densité se montre par un figuré de surface.',
            ],
            'La couleur couvre des espaces entiers.',
          ),
        ),
        libre(
          'Que représente le plus probablement le trait bleu sinueux ? Écris un mot.',
          ecritures(['fleuve', 'rivière', "cours d'eau", 'cours d’eau'], ['un ', 'une ', 'le ', 'la ', 'du ']),
          [
            ['frontière', 'La convention du chevelu bleu désigne l’eau, pas une limite.'],
            ['route', 'Le bleu linéaire sert à l’hydrographie.'],
          ],
          preuve(
            FIGURE,
            G_HYDRO,
            [
              'Relis la deuxième ligne : un trait bleu et sinueux.',
              'Retiens que les lignes bleues représentent les cours d’eau.',
            ],
            'La couleur bleue évoque l’eau.',
          ),
        ),
        libre(
          'La flèche montre une quantité de marchandises qui se déplace. Quel mot de géographie désigne ce transfert ? Écris un mot.',
          ecritures(['flux'], ['un ', 'le ', 'des ']),
          [
            ['frontière', 'Une frontière est une limite, pas un transfert.'],
            ['densité', 'La densité compare habitants et surface.'],
          ],
          preuve(
            FLUX,
            G_FLUX,
            [
              'Relis la dernière ligne : une quantité se déplace le long d’un axe.',
              'Retiens que ce transfert s’appelle un flux.',
            ],
            'Pense à des personnes ou des marchandises qui circulent.',
          ),
        ),
      ],
    ),
    texte(
      'Carte à lire : deux échelles',
      [
        'La carte A montre le monde entier sur une feuille.',
        'La carte B montre le plan d’une seule commune sur la même feuille.',
        'Les deux cartes ont le nord en haut.',
      ],
      [
        libre(
          'Laquelle des deux cartes est à petite échelle ? Écris A ou B.',
          ['A', 'carte A', 'la carte A', 'la A'],
          [
            ['B', 'La carte B montre un petit espace avec beaucoup de détails : c’est une grande échelle.'],
            ['les deux', 'La taille des espaces montrés est très différente.'],
          ],
          preuve(
            ECHELLE,
            G_PETITE,
            [
              'Compare les espaces montrés : le monde ou une commune.',
              'Retiens que le monde entier demande une carte à petite échelle, la carte A.',
            ],
            'Pour le monde, les objets sont tout petits.',
          ),
        ),
        libre(
          'Comment appelle-t-on un choix d’usage, comme placer le nord en haut ? Écris un mot.',
          ecritures(['convention'], ['une ', 'la ']),
          [
            ['loi', 'Une carte peut être tournée autrement.'],
            ['nature', 'La nature n’impose pas ce sens.'],
          ],
          preuve(
            ORIENTATION,
            G_NORD,
            [
              'Rappelle-toi que d’autres cartes ont placé le Sud en haut.',
              'Retiens que le Nord en haut est une convention.',
            ],
            'Des cartes anciennes mettaient le Sud en haut.',
          ),
        ),
      ],
    ),
  ],
  carte: (rng, level) =>
    level === 3 || level === 4
      ? rng.int(0, 1) === 0
        ? questionEchelle(rng, level === 4)
        : lectureRegion(rng, level)
      : lectureRegion(rng, level),
};

// ——— Notion 4 : compléter un croquis ———

const croquis: Notion = {
  classe: CLASSE,
  guide: true,
  id: 'g3-croquis',
  title: 'Compléter un croquis (brevet)',
  hint: 'Demande-toi si tu dois montrer un point, une ligne ou une surface.',
  memo: [
    'Un **croquis** est une carte dessinée à la main sur un **fond de carte**.',
    'Pour chaque information, choisis un figuré adapté : point, ligne ou surface.',
    'Complète la légende, la **nomenclature** et vérifie que tout figuré s’y trouve.',
  ],
  sources: [PROGRAMME_C4, REGIONS],
  sens: [
    {
      type: 'usage',
      text: 'En 3e, le croquis permet de représenter l’organisation du territoire national.',
      source: PROGRAMME_C4,
      citation: P_CROQUIS,
    },
    {
      type: 'savais-tu',
      text: 'Un schéma se fait sans fond de carte, autrement dit à main levée.',
      source: CARTE,
      citation:
        'Le schéma désigne une production cartographique donnant des ordres de grandeur et de localisation, sans fond de carte, autrement dit « à main levée »',
    },
    {
      type: 'usage',
      text: 'En histoire-géographie, tu apprends à réaliser des productions graphiques et cartographiques.',
      source: PROGRAMME_C4,
      citation: P_PRODUCTIONS,
    },
  ],
  faits: [
    fait(
      'Qu’est-ce qu’un croquis ?',
      'une carte réalisée à la main à partir d’un fond de carte',
      [
        ['une photo prise d’avion', 'Une photo n’est pas dessinée avec des figurés.'],
        ['un texte qui décrit un paysage', 'Un croquis est une représentation graphique.'],
        ['un dessin sans aucun repère', 'Un croquis s’appuie sur un fond de carte.'],
      ],
      ['Le croquis est une carte réalisée à la main à partir d’un ', ' de carte.', ['fond']],
      preuve(
        CARTE,
        G_CROQUIS,
        [
          'Pense au support déjà tracé que tu reçois.',
          'Retiens que le croquis se dessine à la main sur ce fond de carte.',
        ],
        'Le croquis se construit sur un support déjà prêt.',
      ),
    ),
    fait(
      'Quelle différence y a-t-il entre le schéma et le croquis ?',
      'le schéma est fait sans fond de carte',
      [
        ['le schéma n’a aucun lieu', 'Le schéma donne des localisations.'],
        ['le schéma est toujours en couleurs', 'La couleur ne définit pas le schéma.'],
        ['le schéma est une photo', 'Le schéma est une production cartographique.'],
      ],
      ['Le schéma donne des localisations sans ', ' de carte.', ['fond']],
      preuve(
        CARTE,
        G_SCHEMA,
        [
          'Compare le support du croquis et celui du schéma.',
          'Retiens que le schéma se fait à main levée, sans fond de carte.',
        ],
        'Pense à un dessin à main levée.',
      ),
    ),
    fait(
      'Sur un croquis, quel figuré choisir pour une ville ?',
      'un figuré ponctuel',
      [
        ['un figuré linéaire', 'Une ligne suit un tracé, pas un lieu.'],
        ['un figuré surfacique', 'Une surface sert à un espace étendu.'],
        ['une flèche', 'La flèche montre un déplacement.'],
      ],
      ['À petite échelle, une ville se montre avec un figuré ', '.', ['ponctuel']],
      preuve(
        FIGURE,
        G_VILLES,
        [
          'Imagine la ville vue de loin, sur un pays entier.',
          'Retiens qu’on la marque par un point : un figuré ponctuel.',
        ],
        'La convention est un point noir ou blanc entouré de noir.',
        ['ponctuel', 'linéaire', 'surfacique', 'inutile'],
      ),
    ),
    fait(
      'Quel figuré choisir pour une frontière ?',
      'un figuré linéaire',
      [
        ['un figuré ponctuel', 'Un point ne suit pas une limite.'],
        ['un figuré surfacique', 'Une surface ne trace pas une limite.'],
        ['un cercle proportionnel', 'Un cercle montre une quantité en un lieu.'],
      ],
      ['Une frontière se montre avec un figuré ', '.', ['linéaire', 'lineaire']],
      preuve(
        FIGURE,
        G_LIMITES,
        ['Suis du doigt une limite entre deux pays.', 'Retiens qu’une limite se trace avec un figuré linéaire.'],
        'Une limite a une longueur.',
        ['linéaire', 'ponctuel', 'surfacique', 'proportionnel'],
      ),
    ),
    fait(
      'Que fait-on de chaque figuré placé sur le croquis ?',
      'on le reprend dans la légende',
      [
        ['on le cache sous la nomenclature', 'La légende doit le montrer.'],
        ['on l’efface après la remise', 'Il reste sur le croquis.'],
        ['on le garde secret', 'Le lecteur doit le comprendre.'],
      ],
      ['Chaque figuré du croquis est repris dans la ', '.', ['légende', 'legende']],
      preuve(
        FIGURE,
        G_LEGENDE,
        [
          'Pense au lecteur qui ne connaît pas tes signes.',
          'Retiens que chaque figuré est repris et expliqué dans la légende.',
        ],
        'Pense au cadre à compléter.',
      ),
    ),
    fait(
      'De quoi dépend le choix entre point, ligne et surface ?',
      'de la nature de l’information et de l’échelle',
      [
        ['de la couleur préférée de l’élève', 'Le goût ne guide pas ce choix.'],
        ['de la taille de la règle', 'La règle n’y change rien.'],
        ['de la date de l’examen', 'La date ne change pas l’information.'],
      ],
      ['Le choix du figuré dépend de la nature de l’information et de l’', ' de la carte.', ['échelle', 'echelle']],
      preuve(
        FIGURE,
        G_CHOIX,
        [
          'Demande-toi ce que tu montres, puis à quelle taille.',
          'Retiens que la nature de l’information et l’échelle guident ton choix.',
        ],
        'Deux questions : quoi, et à quelle taille ?',
      ),
    ),
    fait(
      'Sur un croquis à l’échelle nationale, quel figuré montre un aéroport ?',
      'un figuré ponctuel',
      [
        ['un figuré surfacique', 'À l’échelle locale, son emprise peut être une surface.'],
        ['un figuré linéaire', 'Une ligne servirait aux pistes à grande échelle.'],
        ['aucun figuré', 'Un aéroport est un équipement qu’on peut montrer.'],
      ],
      ['À l’échelle nationale, un aéroport se montre par un figuré ', '.', ['ponctuel']],
      preuve(
        FIGURE,
        G_AEROPORTS,
        ['Imagine la France entière sur une feuille.', 'Retiens qu’à cette échelle, un aéroport se réduit à un point.'],
        'Vu de très loin, un aéroport est un point.',
        ['ponctuel', 'surfacique', 'linéaire', 'absent'],
      ),
    ),
    fait(
      'Quelles règles de cartographie la proportionnalité accompagne-t-elle ?',
      'la hiérarchisation des figurés',
      [
        ['la ponctuation du titre', 'La ponctuation n’est pas une règle de cartographie.'],
        ['le tri alphabétique des couleurs', 'On ne trie pas les couleurs par alphabet.'],
        ['la numérotation des pages', 'La numérotation concerne un livre.'],
      ],
      [
        'Les règles de la cartographie portent sur la proportionnalité et la ',
        '.',
        ['hiérarchisation', 'hierarchisation'],
      ],
      preuve(
        CARTE,
        G_SEMIOLOGIE,
        [
          'Pense à des figurés plus ou moins gros, rangés par importance.',
          'Retiens que la cartographie demande proportionnalité et hiérarchisation.',
        ],
        'On classe les informations par importance.',
        ['hiérarchisation', 'ponctuation', 'numérotation', 'rotation'],
      ),
    ),
    fait(
      'Quelles formes est-il recommandé de privilégier pour les figurés ponctuels ?',
      'des formes géométriques simples',
      [
        ['des dessins très détaillés', 'Les pictogrammes détaillés sont à limiter.'],
        ['des photos collées', 'Une photo n’est pas un figuré.'],
        ['des mots écrits en entier', 'La légende explique les signes.'],
      ],
      ['Pour les figurés ponctuels, privilégie des formes géométriques ', '.', ['simples']],
      preuve(
        FIGURE,
        G_SIMPLES,
        [
          'Imagine des cercles et des carrés, faciles à lire.',
          'Retiens qu’on préfère des formes géométriques simples aux petits dessins.',
        ],
        'Cercle, carré, triangle : comment sont ces formes ?',
      ),
    ),
    fait(
      'Qu’accompagne-t-on obligatoirement toute carte ou croquis ?',
      'une échelle',
      [
        ['une photo', 'La photo n’est pas obligatoire.'],
        ['une signature', 'La signature n’est pas une règle de cartographie.'],
        ['un poème', 'Un poème ne mesure pas les distances.'],
      ],
      ['Toute carte ou croquis doit être accompagné d’une ', ' graphique ou numérique.', ['échelle', 'echelle']],
      preuve(
        ECHELLE,
        G_ACCOMPAGNEE,
        [
          'Pense à la barre graduée qui mesure les distances.',
          'Retiens que carte et croquis doivent avoir une échelle.',
        ],
        'Elle permet de mesurer les distances.',
      ),
    ),
  ],
  paires3: [
    ['ville', 'point'],
    ['frontière', 'trait'],
    ['espace étendu', 'surface coloriée'],
  ],
  paires5: [
    ['support tracé à l’avance', 'fond de carte'],
    ['fleuve', 'ligne bleue'],
    ['densité de population', 'surface de teinte variable'],
    ['population d’une ville', 'cercle proportionnel'],
    ['liste des figurés expliqués', 'légende'],
  ],
  libres: [
    libre(
      'sur quel support dessine-t-on un croquis ? Écris trois mots.',
      ecritures(['fond de carte', 'un fond de carte', 'le fond de carte', 'sur un fond de carte']),
      [
        ['une photo', 'La photo n’est pas le support du croquis.'],
        ['une frise chronologique', 'La frise situe dans le temps.'],
      ],
      preuve(
        CARTE,
        G_CROQUIS,
        ['Rappelle-toi la définition du croquis.', 'Retiens qu’il se dessine à la main sur un fond de carte.'],
        'Pense à ce qui est déjà tracé avant ton dessin.',
      ),
    ),
    libre(
      'quel figuré choisis-tu pour la population d’une ville, une donnée absolue ? Écris un mot.',
      PONCTUEL,
      [
        ['surfacique', 'Le surfacique sert aux données relatives.'],
        ['linéaire', 'Le linéaire sert aux tracés.'],
      ],
      preuve(
        FIGURE,
        G_ABSOLUE,
        ['Distingue un total d’un taux.', 'Retiens qu’un total se montre par un point, comme un cercle proportionnel.'],
        'Des cercles proportionnels servent aux totaux.',
      ),
    ),
    libre(
      'quel figuré choisis-tu pour une densité de population, une donnée relative ? Écris un mot.',
      SURFACIQUE,
      [
        ['ponctuel', 'Le ponctuel sert aux totaux et aux lieux.'],
        ['linéaire', 'Le linéaire sert aux tracés.'],
      ],
      preuve(
        FIGURE,
        G_RELATIVE,
        [
          'Repère le mot « densité » : c’est un taux par espace.',
          'Retiens qu’un taux se montre par une surface plus ou moins foncée.',
        ],
        'On colorie du clair au foncé.',
      ),
    ),
    libre(
      'dans quel cadre expliques-tu chaque figuré du croquis ? Écris son nom.',
      LEGENDE,
      [
        ['échelle', 'L’échelle mesure les distances.'],
        ['fond de carte', 'Le fond de carte est le support.'],
      ],
      preuve(
        FIGURE,
        G_LEGENDE,
        ['Pense au lecteur de ton croquis.', 'Retiens que la légende explique chaque figuré.'],
        'Ce cadre se place à côté de la carte.',
      ),
    ),
    libre(
      'quel élément d’un croquis permet de mesurer les distances ? Écris un mot.',
      ECHELLE_MOT,
      [
        ['légende', 'La légende explique les signes.'],
        ['titre', 'Le titre annonce le sujet.'],
      ],
      preuve(
        ECHELLE,
        G_ACCOMPAGNEE,
        ['Cherche la barre graduée.', 'Retiens qu’elle s’appelle l’échelle et mesure les distances.'],
        'Cet élément se lit en centimètres et en kilomètres.',
      ),
    ),
  ],
  docs: [
    texte(
      'Croquis à compléter : l’organisation d’un pays fictif',
      [
        'Information 1 : la capitale et les grandes villes.',
        'Information 2 : une autoroute qui relie deux villes.',
        'Information 3 : une région rurale peu peuplée.',
      ],
      [
        libre(
          'Quel figuré choisis-tu pour l’information 1 ? Écris un mot.',
          PONCTUEL,
          [
            ['linéaire', 'Une ligne suit un tracé.'],
            ['surfacique', 'Une surface remplit un espace.'],
          ],
          preuve(
            FIGURE,
            G_VILLES,
            [
              'Relis la première ligne : des villes, donc des lieux précis.',
              'Retiens qu’un lieu se montre par un figuré ponctuel.',
            ],
            'Chaque ville est un lieu.',
          ),
        ),
        libre(
          'Quel figuré choisis-tu pour l’information 2 ? Écris un mot.',
          LINEAIRE,
          [
            ['ponctuel', 'Un point ne montre pas un trajet.'],
            ['surfacique', 'Une surface ne montre pas un trajet.'],
          ],
          preuve(
            FIGURE,
            G_TYPES,
            [
              'Relis la deuxième ligne : une autoroute suit un tracé.',
              'Retiens qu’un tracé se montre par un figuré linéaire.',
            ],
            'Une autoroute a une longueur.',
          ),
        ),
        libre(
          'Quel figuré choisis-tu pour l’information 3 ? Écris un mot.',
          SURFACIQUE,
          [
            ['ponctuel', 'Un point ne couvre pas une région.'],
            ['linéaire', 'Un trait ne couvre pas une région.'],
          ],
          preuve(
            FIGURE,
            G_TYPES,
            [
              'Relis la dernière ligne : une région couvre un espace.',
              'Retiens qu’un espace se montre par un figuré surfacique.',
            ],
            'La région occupe un espace entier.',
          ),
        ),
      ],
    ),
    texte(
      'Croquis à compléter : la vérification',
      [
        'Un élève a dessiné un port, un fleuve et une zone de montagne.',
        'Il n’a rien écrit dans le cadre qui explique ses signes.',
        'Il n’a pas non plus tracé la barre qui mesure les distances.',
      ],
      [
        libre(
          'Quel cadre doit-il compléter ? Écris son nom.',
          LEGENDE,
          [
            ['échelle', 'L’échelle est un autre élément manquant.'],
            ['fond de carte', 'Le fond de carte est déjà là.'],
          ],
          preuve(
            FIGURE,
            G_LEGENDE,
            [
              'Relis la deuxième ligne : le cadre explicatif est vide.',
              'Retiens que la légende explique chaque figuré.',
            ],
            'Il explique chaque figuré.',
          ),
        ),
        libre(
          'Quel élément doit-il ajouter pour mesurer les distances ? Écris un mot.',
          ECHELLE_MOT,
          [
            ['légende', 'La légende explique les signes.'],
            ['titre', 'Le titre annonce le sujet.'],
          ],
          preuve(
            ECHELLE,
            G_ACCOMPAGNEE,
            ['Relis la dernière ligne : il manque la barre graduée.', 'Retiens que cette barre représente l’échelle.'],
            'Une barre graduée.',
          ),
        ),
        libre(
          'Quel type de figuré convient pour son fleuve ? Écris un mot.',
          LINEAIRE,
          [
            ['ponctuel', 'Un fleuve n’est pas un point.'],
            ['surfacique', 'À petite échelle, un fleuve se dessine comme un trait.'],
          ],
          preuve(
            FIGURE,
            G_HYDRO,
            [
              'Relis la première ligne : un fleuve suit un long tracé.',
              'Retiens qu’on le dessine comme une ligne bleue.',
            ],
            'Le fleuve suit un long tracé.',
          ),
        ),
      ],
    ),
    texte(
      'Croquis à compléter : des données',
      [
        'Un élève doit montrer le nombre d’habitants de chaque grande ville.',
        'Il doit aussi montrer la densité de population de chaque région.',
        'Il s’appuie sur un support déjà tracé qu’on lui distribue.',
      ],
      [
        libre(
          'Quel figuré choisit-il pour le nombre d’habitants des villes ? Écris un mot.',
          PONCTUEL,
          [
            ['surfacique', 'Le surfacique sert aux taux d’une zone.'],
            ['linéaire', 'La ligne sert aux tracés.'],
          ],
          preuve(
            FIGURE,
            G_ABSOLUE,
            [
              'Relis la première ligne : un nombre d’habitants est un total.',
              'Retiens qu’un total se montre par des cercles proportionnels, figurés ponctuels.',
            ],
            'C’est un total pour chaque ville.',
          ),
        ),
        libre(
          'Quel figuré choisit-il pour la densité des régions ? Écris un mot.',
          SURFACIQUE,
          [
            ['ponctuel', 'Un point montre un total en un lieu.'],
            ['linéaire', 'La ligne sert aux tracés.'],
          ],
          preuve(
            FIGURE,
            G_RELATIVE,
            [
              'Relis la deuxième ligne : la densité est un taux.',
              'Retiens qu’un taux se montre par une surface colorée.',
            ],
            'Un taux se montre par une couleur sur chaque zone.',
          ),
        ),
        libre(
          'Comment s’appelle le support distribué à l’élève ? Écris trois mots.',
          ecritures(['fond de carte', 'un fond de carte', 'le fond de carte']),
          [
            ['légende', 'La légende explique les figurés.'],
            ['échelle', 'L’échelle mesure les distances.'],
          ],
          preuve(
            CARTE,
            G_FOND,
            [
              'Relis la dernière ligne : un support déjà tracé.',
              'Retiens que le croquis se construit sur un fond de carte.',
            ],
            'Il montre déjà des contours avant que l’élève dessine.',
          ),
        ),
      ],
    ),
  ],
  carte: (rng, level) => (rng.int(0, 1) === 0 ? croquisNommer(rng, level) : undefined) ?? croquisPlacer(rng, level),
};

export const NOTIONS: readonly Notion[] = [lire, croquis];
export const SKILLS: readonly Skill[] = NOTIONS.map(notion);
