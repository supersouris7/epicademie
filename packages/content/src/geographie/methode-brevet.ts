import type { QuestionDraft, Skill } from '../types.ts';
import type { Rng } from '../rng.ts';
import { notion, PROGRAMME_C4, type Notion } from './kit.ts';
import { ecritures, fait, libre, preuve, texte } from './brevet-kit.ts';

/**
 * Troisième, « Repères et méthode (brevet) » (lot ge-3e-04), méthode : lire une carte et compléter un croquis. Chaque
 * fait cite une source du registre avec sa citation exacte : programme du cycle 4 et glossaire de Géoconfluences (ENS de
 * Lyon, DGESCO). Les textes à lire du niveau 5 sont écrits pour l’exercice. Les distances calculées découlent de la
 * définition de l’échelle (vérifiées par le test). Les questions ne portent que sur la méthode, pas sur les repères.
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

// Programme du cycle 4.
const P_PRODUCTIONS = 'Réaliser des productions graphiques et cartographiques';
const P_CROQUIS = 'La démarche se prête à la réalisation d’un croquis de l’organisation du territoire national';

// Géoconfluences.
const G_LEGENDE =
  'Chaque figuré est présent au moins une fois sur la carte, et il est repris dans la légende qui en donne la clé de compréhension';
const G_TYPES = 'Ils sont classés en trois grands types : figurés ponctuels, linéaires et surfaciques';
const G_CHOIX =
  "Le choix de l’un ou l’autre de ces trois types dépend de la nature de l'information représentée et de l’échelle de la carte";
const G_AEROPORTS =
  'à l’échelle nationale, les aéroports sont représentés par un figuré ponctuel, tandis qu’à l’échelle locale, leur emprise peut être représentée par un figuré de surface, éventuellement complété par un figuré linéaire pour représenter les pistes';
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
const G_ACCOMPAGNEE =
  'toute carte ou croquis doivent être accompagnés d’une échelle graphique, accessible visuellement, ou d’une échelle numérique';
const G_NORD = "L'orientation au Nord n'est donc qu'une convention";
const G_PROJECTION = 'Aucune projection ne permet la représentation d’une sphère sur un plan sans déformation';
const G_CHOROPLETHE = 'Elle représente des données par des plages de valeur discrétisées';
const G_DISCRETISATION = 'La discrétisation est une opération de simplification de l’information statistique';
const G_NEUTRE = "une carte statistique n'est jamais une représentation neutre de la réalité";
const G_FLUX = "c'est une quantité, qu'on représente par une ligne géométrique sur la carte";
const G_CROQUIS = "Le croquis est une carte réalisée à la main à partir d'un fond de carte";
const G_SCHEMA =
  'Le schéma désigne une production cartographique donnant des ordres de grandeur et de localisation, sans fond de carte';
const G_SEMIOLOGIE = 'les règles de la cartographie, notamment la proportionnalité et la hiérarchisation';

/** Formes d’un type de figuré, chaque article accordé avec sa forme. */
const figures = (adjectif: string): string[] => [
  ...ecritures([adjectif, `${adjectif}s`]),
  ...ecritures([`figuré ${adjectif}`], ['un ', 'le ']),
  ...ecritures([`figurés ${adjectif}s`], ['des ', 'les ']),
];
const PONCTUEL = [
  ...figures('ponctuel'),
  ...ecritures(['point'], ['un ', 'le ']),
  ...ecritures(['points'], ['des ', 'les ']),
];
const LINEAIRE = [
  ...figures('linéaire'),
  ...ecritures(['ligne'], ['une ', 'la ']),
  ...ecritures(['trait'], ['un ', 'le ']),
  ...ecritures(['lignes', 'traits'], ['des ', 'les ']),
];
const SURFACIQUE = [
  ...figures('surfacique'),
  ...ecritures(['figuré de surface'], ['un ', 'le ']),
  ...ecritures(['de surface']),
  ...ecritures(['surface'], ['une ', 'la ']),
  ...ecritures(['aplat'], ['un ', 'l’', "l'"]),
];
const LEGENDE = ecritures(['légende'], ['la ', 'une ', 'de la ']);
const ECHELLE_MOT = ecritures(['échelle'], ['l’', "l'", 'une ']);

// ——— Question d’échelle (lire une carte) ———

/** Distance réelle (km) pour `cm` centimètres quand 1 cm représente `km` kilomètres. */
export const distanceReelle = (cm: number, km: number): number => cm * km;

/** Trajets et échelles (kilomètres pour 1 cm) qui donnent des distances vraisemblables. */
const TRAJETS = [
  { lieux: 'deux villes', echelles: [10, 20, 25, 50, 100] },
  { lieux: 'deux ports', echelles: [50, 100, 200] },
  { lieux: 'une gare et un aéroport', echelles: [3, 4, 5] },
  { lieux: 'deux chefs-lieux', echelles: [10, 20, 25, 50] },
] as const;

/** Question d’échelle : distance réelle à trouver, ou, sans aide (`inverse`), longueur à mesurer sur la carte. */
export const questionEchelle = (rng: Rng, inverse = false): QuestionDraft => {
  const { lieux, echelles } = rng.pick(TRAJETS);
  const km = rng.pick(echelles);
  const cm = rng.int(2, 9);
  const reel = distanceReelle(cm, km);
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

// ——— Notion 3 : lire une carte ———

const lire: Notion = {
  classe: CLASSE,
  guide: true,
  id: 'g3-lire-carte',
  title: 'Lire une carte (brevet)',
  hint: 'Commence par la légende, puis regarde l’échelle.',
  sources: [PROGRAMME_C4],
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
        ['à annoncer le sujet de la carte', 'C’est le rôle du titre.'],
        ['à mesurer les distances réelles', 'C’est le rôle de l’échelle.'],
        ['à écrire le nom des lieux montrés', 'Les noms des lieux forment la nomenclature.'],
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
      ['Les figurés sont ponctuels, linéaires ou ', '.', ['surfaciques', 'surfacique', 'de surface']],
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
        ['réelle', 'reelle', 'terrestre', 'vraie'],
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
        ['un plan de ville', 'Un plan de ville ne montre qu’un petit espace.'],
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
      'Que représente une carte choroplèthe, coloriée zone par zone ?',
      'des données par plages de valeurs',
      [
        ['des quantités par des cercles proportionnels', 'Les cercles sont des figurés ponctuels, posés en des lieux.'],
        ['des déplacements par des flèches', 'Les flèches montrent des flux.'],
        ['des lieux précis par des points', 'Les points situent des lieux, ils ne colorient pas des zones.'],
      ],
      ['Une carte choroplèthe représente des données par ', ' de valeurs.', ['plages']],
      preuve(
        CHOROPLETHE,
        G_CHOROPLETHE,
        [
          'Observe des surfaces coloriées du clair au foncé.',
          'Retiens que chaque teinte correspond à une plage de valeurs.',
        ],
        'Chaque couleur correspond à un groupe de nombres voisins.',
        ['plages', 'flèches', 'lignes', 'dates'],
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
        ['discrétisation', 'projection', 'orientation', 'légende'],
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
      ['Une carte statistique n’est jamais une représentation ', ' de la réalité.', ['neutre']],
      preuve(
        DISCRETISATION,
        G_NEUTRE,
        [
          'Pense au choix du nombre de classes : l’image change.',
          'Retiens qu’une carte statistique n’est jamais neutre.',
        ],
        'Les mêmes données peuvent donner deux images.',
        ['neutre', 'simplifiée', 'partielle', 'discutable'],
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
      ['L’orientation au Nord n’est qu’une ', '.', ['convention']],
      preuve(
        ORIENTATION,
        G_NORD,
        [
          'Rappelle-toi que d’anciennes cartes arabes plaçaient le Sud en haut.',
          'Retiens que placer le Nord en haut est un choix d’usage.',
        ],
        'Pense à une règle choisie par habitude.',
        ['convention', 'loi physique', 'obligation', 'erreur'],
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
        'Titre : les habitants des grandes villes d’un pays fictif.',
        'Chaque ville porte un rond, d’autant plus gros qu’elle compte d’habitants.',
        'En bas, une barre indique que 1 cm représente 50 km.',
      ],
      [
        libre(
          'Comment qualifie-t-on des cercles dont la taille suit un total ? Complète en un mot : des cercles…',
          ecritures(['proportionnels', 'cercles proportionnels', 'des cercles proportionnels']),
          [
            ['surfaciques', 'Un cercle placé sur une ville est un figuré ponctuel.'],
            ['identiques', 'Leur taille change d’une ville à l’autre.'],
          ],
          preuve(
            FIGURE,
            G_ABSOLUE,
            [
              'Relis la deuxième ligne : la taille grandit avec un total.',
              'Retiens qu’un total se montre par des cercles proportionnels.',
            ],
            'La taille suit la quantité.',
          ),
        ),
        libre(
          'Deux de ces villes sont à 200 km l’une de l’autre. Quelle longueur les sépare sur la carte, en centimètres ?',
          ['4', '4 cm', '4cm', '4 centimètres', '4 centimetres'],
          [
            ['150', 'Tu as soustrait : cherche combien de fois 50 km tiennent dans 200 km.'],
            ['200', '200 est la distance réelle en kilomètres.'],
          ],
          preuve(
            ECHELLE,
            G_ECHELLE,
            ['Lis la dernière ligne : 1 cm vaut 50 km.', 'Divise 200 par 50.'],
            'Combien de fois 50 km tiennent-ils dans la distance réelle ?',
          ),
        ),
        libre(
          'Sur le plan local d’une seule de ces villes, quel type de figuré peut montrer le terrain occupé par son aéroport ? Écris un mot.',
          SURFACIQUE,
          [
            ['ponctuel', 'Le point convient à l’échelle d’un pays, pas à celle d’une ville.'],
            ['linéaire', 'La ligne peut montrer les pistes, pas tout le terrain.'],
          ],
          preuve(
            FIGURE,
            G_AEROPORTS,
            [
              'Compare les échelles : ici, on regarde une seule ville de près.',
              'Retiens qu’à l’échelle locale, le terrain occupé se montre par une surface.',
            ],
            'De près, un aéroport couvre un vaste terrain.',
          ),
        ),
      ],
    ),
    texte(
      'Carte à lire : un territoire fictif',
      [
        'Trois teintes colorient les zones : chacune vaut pour une tranche d’habitants par kilomètre carré.',
        'Un trait bleu sinueux traverse le territoire du nord au sud.',
        'Une flèche montre des marchandises allant du port vers la capitale.',
      ],
      [
        libre(
          'Quel nom porte ce type de carte, coloriée par tranches de valeurs ? Écris un mot.',
          [...ecritures(['choroplèthe']), ...ecritures(['carte choroplèthe'], ['une ', 'la '])],
          [
            ['croquis', 'Un croquis désigne une carte faite à la main, quel que soit son coloriage.'],
            ['schéma', 'Un schéma se fait sans fond de carte.'],
          ],
          preuve(
            CHOROPLETHE,
            G_CHOROPLETHE,
            [
              'Relis la première ligne : des teintes pour des tranches de valeurs.',
              'Retiens que ce type de carte est une carte choroplèthe.',
            ],
            'Ce mot savant commence par « choro ».',
          ),
        ),
        libre(
          'Que représente le plus probablement le trait bleu sinueux ? Écris un mot.',
          [
            ...ecritures(['fleuve', 'ruisseau', "cours d'eau", 'cours d’eau'], ['un ', 'le ']),
            ...ecritures(['rivière'], ['une ', 'la ']),
          ],
          [
            ['frontière', 'La convention du trait bleu désigne l’eau, pas une limite.'],
            ['route', 'Le trait bleu sert à l’eau.'],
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
          'Quel mot de géographie désigne le déplacement de marchandises que montre la flèche ? Écris un mot.',
          ecritures(['flux'], ['un ', 'le ', 'des ', 'les ']),
          [
            ['frontière', 'Une frontière est une limite, pas un déplacement.'],
            ['densité', 'La densité compare habitants et surface.'],
          ],
          preuve(
            FLUX,
            G_FLUX,
            ['Relis la dernière ligne : une quantité se déplace.', 'Retiens que ce déplacement s’appelle un flux.'],
            'Pense à des personnes ou des marchandises qui circulent.',
          ),
        ),
      ],
    ),
    texte(
      'Carte à lire : deux échelles',
      [
        'Carte A : 1 cm représente 500 km.',
        'Carte B : 1 cm représente 2 km.',
        'Sur la carte A, deux ports sont à 4 cm l’un de l’autre.',
      ],
      [
        libre(
          'Quelle distance réelle sépare les deux ports ? Écris le nombre de kilomètres.',
          ['2000', '2 000', '2000 km', '2 000 km', '2000km'],
          [
            ['8', 'Tu as pris l’échelle de la carte B : les ports sont sur la carte A.'],
            ['504', 'Tu as additionné : il faut multiplier.'],
          ],
          preuve(
            ECHELLE,
            G_ECHELLE,
            ['Choisis la bonne échelle : celle de la carte A, 500 km par centimètre.', 'Multiplie 500 par 4.'],
            'Repère la carte sur laquelle on mesure.',
          ),
        ),
        libre(
          'Sur la carte à plus grande échelle, deux gares sont à 12 km. Quelle longueur les sépare, en centimètres ?',
          ['6', '6 cm', '6cm', '6 centimètres', '6 centimetres'],
          [
            ['24', 'Tu as multiplié : cherche combien de fois 2 km tiennent dans 12 km.'],
            ['0,024', 'Tu as pris la carte A, qui est à plus petite échelle.'],
          ],
          preuve(
            ECHELLE,
            G_ECHELLE,
            ['Cherche la plus grande échelle, la plus détaillée : c’est la carte B.', 'Divise 12 par 2.'],
            'Trouve d’abord la carte qui montre les lieux de plus près.',
          ),
        ),
      ],
    ),
  ],
  carte: (rng, level) => (level === 3 || level === 4 ? questionEchelle(rng, level === 4) : undefined),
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
  sources: [PROGRAMME_C4],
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
        ['on le nomme seulement dans le titre', 'Le titre annonce le sujet : il n’explique pas les figurés.'],
        [
          'on le remplace par un nom dans la nomenclature',
          'La nomenclature nomme les lieux : elle n’explique pas les signes.',
        ],
        ['on indique seulement sa taille avec l’échelle', 'L’échelle sert aux distances, pas au sens des figurés.'],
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
        ['du titre et de la place libre sur la feuille', 'La place libre ne dit pas ce que tu représentes.'],
        ['seulement de l’orientation de la carte', 'L’orientation indique une direction, pas une forme de figuré.'],
        ['seulement de la couleur choisie pour la légende', 'La couleur se choisit après le type de figuré.'],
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
      'Avec la proportionnalité, quelle autre règle la cartographie suit-elle ?',
      'la hiérarchisation, qui classe les informations par importance',
      [
        [
          'l’uniformité, qui donne le même aspect à tous les figurés',
          'Des figurés tous pareils cachent les différences.',
        ],
        [
          'l’ordre alphabétique, qui range les figurés par leur nom',
          'Le nom ne dit pas quelle information compte le plus.',
        ],
        ['l’accumulation, qui ajoute le plus de figurés possible', 'Trop de figurés rendent la carte illisible.'],
      ],
      [
        'Avec la proportionnalité, la règle qui classe les informations par importance est la ',
        '.',
        ['hiérarchisation', 'hierarchisation'],
      ],
      preuve(
        CARTE,
        G_SEMIOLOGIE,
        [
          'Pense à des figurés plus ou moins visibles, rangés par importance.',
          'Retiens que la cartographie demande proportionnalité et hiérarchisation.',
        ],
        'Sur une bonne carte, tous les signes ne se remarquent pas autant les uns que les autres.',
        ['hiérarchisation', 'discrétisation', 'projection', 'orientation'],
      ),
    ),
    fait(
      'Quelles formes est-il recommandé de privilégier pour les figurés ponctuels ?',
      'des formes géométriques simples',
      [
        ['des pictogrammes variés et détaillés', 'Il est conseillé de limiter les pictogrammes.'],
        ['une forme différente pour chaque lieu', 'Trop de formes rendent la carte difficile à lire.'],
        ['des dessins réalistes des bâtiments', 'Un dessin réaliste devient illisible en petit.'],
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
      'De quoi toute carte ou tout croquis doit-il être accompagné ?',
      'd’une échelle',
      [
        ['d’une flèche vers le Nord', 'L’orientation s’ajoute seulement si elle est nécessaire.'],
        ['d’une photographie aérienne', 'Une photo peut aider, mais elle n’est pas demandée.'],
        ['d’un tableau de statistiques', 'Un tableau peut fournir des données, sans être obligatoire.'],
      ],
      ['Toute carte ou tout croquis doit être accompagné d’une ', ' graphique ou numérique.', ['échelle', 'echelle']],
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
      'Croquis à compléter : un pays entier',
      [
        'Le croquis montre tout un pays sur une seule feuille.',
        'Information 1 : l’aéroport principal du pays.',
        'Information 2 : le trajet d’un train entre deux villes.',
        'Information 3 : le nombre d’habitants au kilomètre carré dans chaque région.',
      ],
      [
        libre(
          'Quel type de figuré choisis-tu pour l’information 1, à cette échelle ? Écris un mot.',
          PONCTUEL,
          [
            ['surfacique', 'Une surface convient au plan local, pas au pays entier.'],
            ['linéaire', 'La ligne montrerait des pistes vues de près.'],
          ],
          preuve(
            FIGURE,
            G_AEROPORTS,
            [
              'Relis la première ligne : le croquis montre tout un pays.',
              'Retiens qu’à cette échelle, un aéroport se montre par un point.',
            ],
            'Vu de très loin, quelle place prend un aéroport ?',
          ),
        ),
        libre(
          'Quel type de figuré choisis-tu pour l’information 2 ? Écris un mot.',
          LINEAIRE,
          [
            ['ponctuel', 'Des points montreraient les gares, pas le trajet.'],
            ['surfacique', 'Une surface ne montre pas un trajet.'],
          ],
          preuve(
            FIGURE,
            G_TYPES,
            [
              'Relis la troisième ligne : un trajet suit un tracé.',
              'Retiens qu’un tracé se montre par un figuré linéaire.',
            ],
            'Un trajet a une longueur.',
          ),
        ),
        libre(
          'Quel type de figuré choisis-tu pour l’information 3 ? Écris un mot.',
          SURFACIQUE,
          [
            ['ponctuel', 'Un point montre un lieu ou un total, pas un nombre par kilomètre carré.'],
            ['linéaire', 'Une ligne ne remplit pas une région.'],
          ],
          preuve(
            FIGURE,
            G_RELATIVE,
            [
              'Repère un nombre au kilomètre carré : c’est une donnée relative.',
              'Retiens qu’une donnée relative se montre par une surface plus ou moins foncée.',
            ],
            'S’agit-il d’un total ou d’un nombre rapporté à la surface ?',
          ),
        ),
      ],
    ),
    texte(
      'Croquis à compléter : de près',
      [
        'Un élève a marqué un aéroport d’un point sur le croquis de son pays.',
        'Il dessine ensuite le plan de la seule commune de cet aéroport.',
        'Il veut montrer le terrain occupé par l’aéroport, puis ses pistes.',
      ],
      [
        libre(
          'Sur ce plan local, quel type de figuré choisit-il pour le terrain occupé ? Écris un mot.',
          SURFACIQUE,
          [
            ['ponctuel', 'Le point convenait au pays entier, plus au plan local.'],
            ['linéaire', 'Une ligne ne couvre pas un terrain.'],
          ],
          preuve(
            FIGURE,
            G_AEROPORTS,
            [
              'Relis la deuxième ligne : l’échelle est devenue locale.',
              'Retiens que le terrain occupé se montre alors par un figuré de surface.',
            ],
            'L’échelle a changé : le figuré aussi.',
          ),
        ),
        libre(
          'Quel type de figuré peut-il ajouter pour les pistes ? Écris un mot.',
          LINEAIRE,
          [
            ['ponctuel', 'Un point ne montre pas la longueur d’une piste.'],
            ['surfacique', 'La surface montre ici tout le terrain ; les pistes sont des tracés.'],
          ],
          preuve(
            FIGURE,
            G_AEROPORTS,
            [
              'Observe qu’une piste est longue et étroite.',
              'Retiens que les pistes se montrent par un figuré linéaire.',
            ],
            'Pense à la forme d’une piste.',
          ),
        ),
      ],
    ),
    texte(
      'Croquis à compléter : des données',
      [
        'Pour chaque ville, un élève veut montrer le total de ses habitants.',
        'Pour chaque région, il veut montrer la richesse produite par habitant.',
        'Plus un total est grand, plus son signe doit être grand.',
      ],
      [
        libre(
          'Quel type de figuré choisit-il pour la richesse par habitant ? Écris un mot.',
          SURFACIQUE,
          [
            ['ponctuel', 'Le point sert aux totaux ; ici, la richesse est rapportée à chaque habitant.'],
            ['linéaire', 'La ligne sert aux tracés.'],
          ],
          preuve(
            FIGURE,
            G_RELATIVE,
            [
              'Repère « par habitant » : c’est une donnée relative.',
              'Retiens qu’une donnée relative se montre par une surface plus ou moins foncée.',
            ],
            'S’agit-il d’un total ou d’une moyenne ?',
          ),
        ),
        libre(
          'Quels signes choisit-il pour les villes ? Écris deux mots.',
          [...ecritures(['cercles proportionnels', 'carrés proportionnels', 'ronds proportionnels'], ['des ', 'les '])],
          [
            ['surfaces colorées', 'Les surfaces servent ici aux données par habitant.'],
            ['traits épais', 'Un trait montre un tracé, pas le total d’une ville.'],
          ],
          preuve(
            FIGURE,
            G_ABSOLUE,
            [
              'Repère un total d’habitants : c’est une donnée absolue.',
              'Retiens qu’on la montre par des cercles proportionnels.',
            ],
            'La forme est simple et sa taille suit le total.',
          ),
        ),
      ],
    ),
  ],
};

export const NOTIONS: readonly Notion[] = [lire, croquis];
export const SKILLS: readonly Skill[] = NOTIONS.map(notion);
