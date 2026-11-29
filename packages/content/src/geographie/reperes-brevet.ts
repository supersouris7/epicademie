import type { Skill } from '../types.ts';
import { notion, PROGRAMME_C4, type Notion } from './kit.ts';
import { carteLieux, ecritures, fait, libre, preuve, texte, type Lieu } from './brevet-kit.ts';
import { zoneIds } from '../cartes.ts';
import { PAYS_3E } from './union-europeenne-pays.ts';

/**
 * Troisième, « Repères et méthode (brevet) » (lot ge-3e-04), repères : la France (grandes aires d’attraction des villes,
 * territoires ultramarins) et l’Union européenne (États membres, dates d’entrée). Chaque fait cite une source du
 * registre avec sa citation exacte : programme du cycle 4, INSEE, BRGM, Union européenne et Géoconfluences. Les textes à
 * lire du niveau 5 sont écrits pour l’exercice.
 */

const CLASSE = '3e';
const AAV = 'insee-aires-attraction-2020';
const REGIONS = 'insee-cog-2025-regions';
const DROM = 'geoconfluences-drom';
const OUTRE_MER = 'geoconfluences-outre-mer';
const RUP_UE = 'ue-pays-fra';
const FAITS_UE = 'ue-faits';
const BRGM_GUADELOUPE = 'brgm-implantation-guadeloupe';
const BRGM_MARTINIQUE = 'brgm-implantation-martinique';
const BRGM_GUYANE = 'brgm-implantation-guyane';
const BRGM_REUNION = 'brgm-implantation-reunion';
const BRGM_MAYOTTE = 'brgm-implantation-mayotte';

const P_REPERES = 'Nommer et localiser les grands repères géographiques';
const P_POSITION = 'en insistant sur la position du territoire français dans cette géographie';

// INSEE, Insee Focus n° 211.
const I_PARIS =
  'Avec 13 millions d’habitants, l’aire d’attraction de Paris concentre, à elle seule, près d’un habitant sur cinq';
const I_GRANDES =
  'Treize autres aires comptent plus de 700 000 habitants : Lyon, Marseille-Aix-en-Provence, Lille, Toulouse, Bordeaux, Genève-Annemasse, Nantes, Luxembourg, Strasbourg, Sarrebruck, Montpellier, Rennes et Grenoble';
const I_SUCCEDE = 'Le zonage en aires d’attraction des villes succède au zonage en aires urbaines de 2010';

// Outre-mer.
const G_CINQ = 'On compte donc cinq DROM depuis 2011 : Guadeloupe, Guyane, Martinique, Mayotte, La Réunion';
const G_ULTRAMARINS = "Les habitants de l'Outre-mer sont appelés les Ultramarins";
const B_GUADELOUPE =
  'Située sur l’arc antillais, la Guadeloupe est un archipel composé de deux grandes îles, la Grande-Terre et la Basse-Terre';
const B_MARTINIQUE = 'Au coeur des Petites Antilles, la Martinique';
const B_GUYANE = 'La Guyane est la seule région européenne d’Amérique du Sud';
const B_REUNION = 'Au Sud-Ouest de l’Océan Indien, La Réunion est la seule région européenne de l’hémisphère Sud';
const B_MAYOTTE = 'Sur cette île de petite taille (374 km2) de l’océan Indien';
const B_MAYOTTE_101 = 'Mayotte est le 101e département français';

// Lignes exactes du Code officiel géographique 2025 (fichier « Régions » : code, commune chef-lieu, noms).
export const LIGNES_REGIONS: Readonly<Record<string, string>> = {
  Paris: '"11","75056","1","ILE DE FRANCE","Île-de-France","Île-de-France"',
  Lyon: '"84","69123","1","AUVERGNE RHONE ALPES","Auvergne-Rhône-Alpes","Auvergne-Rhône-Alpes"',
  Marseille:
    '"93","13055","0","PROVENCE ALPES COTE D AZUR","Provence-Alpes-Côte d\'Azur","Provence-Alpes-Côte d\'Azur"',
  Lille: '"32","59350","4","HAUTS DE FRANCE","Hauts-de-France","Hauts-de-France"',
  Toulouse: '"76","31555","1","OCCITANIE","Occitanie","Occitanie"',
  Bordeaux: '"75","33063","3","NOUVELLE AQUITAINE","Nouvelle-Aquitaine","Nouvelle-Aquitaine"',
  Nantes: '"52","44109","4","PAYS DE LA LOIRE","Pays de la Loire","Pays de la Loire"',
  Strasbourg: '"44","67482","2","GRAND EST","Grand Est","Grand Est"',
  Rennes: '"53","35238","0","BRETAGNE","Bretagne","Bretagne"',
};
export const LIGNES_OUTRE_MER = {
  Cayenne: '"03","97302","3","GUYANE","Guyane","Guyane"',
  'Fort-de-France': '"02","97209","3","MARTINIQUE","Martinique","Martinique"',
  Mamoudzou: '"06","97611","0","MAYOTTE","Mayotte","Mayotte"',
} as const;

// ——— Carte : grandes villes et territoires ultramarins ———

const ville = (nom: keyof typeof LIGNES_REGIONS, region: string, position: string): Lieu => ({
  zone: region,
  cible: `la région de ${nom}, ville d’une grande aire d’attraction`,
  question: `Quelle région a pour chef-lieu ${nom}, ville d’une grande aire d’attraction ?`,
  quote: LIGNES_REGIONS[nom] ?? '',
  bulles: [
    `Cherche la région dont ${nom} est le chef-lieu, ${position}.`,
    `Observe cette place sur la carte de France.`,
  ],
});

const VILLES_3: readonly Lieu[] = [
  ville('Paris', '11', 'au centre-nord du pays'),
  ville('Lyon', '84', 'au centre-est'),
  ville('Marseille', '93', 'au sud-est'),
  ville('Toulouse', '76', 'au sud'),
];
const VILLES_4: readonly Lieu[] = [
  ville('Lille', '32', 'tout au nord'),
  ville('Bordeaux', '75', 'au sud-ouest'),
  ville('Nantes', '52', 'à l’ouest'),
  ville('Strasbourg', '44', 'à l’est'),
  ville('Rennes', '53', 'en Bretagne, à l’ouest'),
];

const CONTINENTS = ['amerique-sud', 'afrique', 'amerique-nord', 'asie', 'europe', 'oceanie'] as const;
/** Une île se situe par son océan : aucun continent proposé ni piégé (La Réunion et Mayotte sont rattachées à l’Afrique). */
const OCEANS = ['atlantique', 'pacifique', 'indien', 'arctique'] as const;

const guyane: Lieu = {
  zone: 'amerique-sud',
  cible: 'le continent où se trouve la Guyane',
  question: 'Sur quel continent se trouve la Guyane ?',
  quote: B_GUYANE,
  bulles: ['Retiens que la Guyane est en Amérique du Sud.', 'Cherche ensuite ce continent sur le planisphère.'],
};
const ile = (nom: string, quote: string): Lieu => ({
  zone: 'indien',
  autres: OCEANS,
  cible: `l’océan où se trouve ${nom}`,
  question: `Dans quel océan se trouve ${nom} ?`,
  quote,
  bulles: [`Retiens que ${nom} est une île de l’océan Indien.`, 'Cherche ensuite cet océan sur le planisphère.'],
});

const carteVilles = carteLieux(
  'france-regions',
  [VILLES_3, VILLES_4],
  zoneIds('france-regions'),
  'Pense à la position de la ville : nord, sud, est ou ouest.',
);
const carteOutreMer = carteLieux(
  'monde',
  [[guyane], [ile('La Réunion', B_REUNION), ile('Mayotte', B_MAYOTTE)]],
  CONTINENTS,
  'Repère les continents, puis les océans qui les séparent.',
);

const france: Notion = {
  classe: CLASSE,
  guide: true,
  id: 'g3-reperes-france',
  title: 'Repères de la France : grandes aires urbaines et outre-mer',
  hint: 'Pense à la place de chaque territoire : sur un continent ou dans un océan.',
  memo: [
    'Les **aires d’attraction des villes** ont succédé aux aires urbaines : Paris est de loin la plus peuplée.',
    'Les cinq **DROM** sont la Guadeloupe, la Martinique, la Guyane, La Réunion et Mayotte.',
    'Au brevet, nomme chaque repère et place-le sur la carte.',
  ],
  sources: [PROGRAMME_C4, REGIONS, BRGM_GUYANE, BRGM_REUNION, BRGM_MAYOTTE],
  sens: [
    {
      type: 'usage',
      text: 'Ces repères te servent à nommer et à localiser un lieu dont tu entends parler, en métropole ou outre-mer.',
      source: PROGRAMME_C4,
      citation: P_REPERES,
    },
    {
      type: 'savais-tu',
      text: 'La Guyane est la seule région européenne d’Amérique du Sud.',
      source: BRGM_GUYANE,
      citation: B_GUYANE,
    },
    {
      type: 'savais-tu',
      text: 'L’aire d’attraction de Paris compte 13 millions d’habitants.',
      source: AAV,
      citation: I_PARIS,
    },
  ],
  faits: [
    fait(
      'Combien la France compte-t-elle de départements et régions d’outre-mer (DROM) ?',
      '5',
      [
        ['3', 'Il y en a davantage : compte chaque territoire.'],
        ['13', '13 est le nombre de régions de France métropolitaine.'],
        ['18', '18 est le nombre total de régions, métropole comprise.'],
      ],
      ['La France compte ', ' départements et régions d’outre-mer.', ['5', 'cinq']],
      preuve(
        DROM,
        G_CINQ,
        ['Nomme les DROM un par un.', 'Retiens la liste : Guadeloupe, Guyane, Martinique, Mayotte et La Réunion.'],
        'Compte les territoires un par un, sans oublier le dernier arrivé.',
      ),
    ),
    fait(
      'Quelle liste réunit les cinq DROM ?',
      'Guadeloupe, Guyane, Martinique, Mayotte, La Réunion',
      [
        ['Guadeloupe, Corse, Martinique, Mayotte, La Réunion', 'La Corse n’est pas un territoire d’outre-mer.'],
        [
          'Polynésie française, Guyane, Martinique, Mayotte, La Réunion',
          'La Polynésie française est une collectivité d’outre-mer, pas un DROM.',
        ],
        [
          'Guadeloupe, Guyane, Martinique, Nouvelle-Calédonie, La Réunion',
          'La Nouvelle-Calédonie a un statut particulier.',
        ],
      ],
      ['Avec la Guadeloupe, la Guyane, la Martinique et La Réunion, le cinquième DROM a pour nom : ', '.', ['Mayotte']],
      preuve(
        DROM,
        G_CINQ,
        [
          'Écarte les listes avec la Corse, la Polynésie ou la Nouvelle-Calédonie.',
          'Retiens que les DROM sont la Guadeloupe, la Guyane, la Martinique, Mayotte et La Réunion.',
        ],
        'Un seul intrus suffit pour écarter une liste.',
      ),
    ),
    fait(
      'Dans quel océan La Réunion se trouve-t-elle ?',
      'l’océan Indien',
      [
        ['l’océan Atlantique', 'L’Atlantique borde la Guyane, pas La Réunion.'],
        ['l’océan Pacifique', 'La Réunion n’est pas dans le Pacifique.'],
        ['l’océan Arctique', 'L’Arctique entoure le pôle Nord.'],
      ],
      ['La Réunion se trouve au sud-ouest de l’océan ', '.', ['Indien']],
      preuve(
        BRGM_REUNION,
        B_REUNION,
        [
          'Cherche La Réunion sur le planisphère, à l’est de l’Afrique.',
          'Retiens que cette île est au sud-ouest de l’océan Indien.',
        ],
        'Cette île est située dans l’hémisphère Sud, à l’est de l’Afrique.',
        ['Indien', 'Atlantique', 'Pacifique', 'Arctique'],
      ),
    ),
    fait(
      'Quel DROM est une île de l’océan Indien devenue le 101e département français ?',
      'Mayotte',
      [
        ['la Martinique', 'La Martinique se trouve dans les Antilles.'],
        ['la Guyane', 'La Guyane est en Amérique du Sud.'],
        ['la Guadeloupe', 'La Guadeloupe se trouve sur l’arc antillais.'],
      ],
      ['Le DROM de l’océan Indien devenu département en 2011 a pour nom : ', '.', ['Mayotte']],
      preuve(
        BRGM_MAYOTTE,
        B_MAYOTTE_101,
        [
          'Écarte la Martinique, la Guadeloupe et la Guyane, qui sont loin de l’océan Indien.',
          'Retiens que Mayotte est une île de cet océan et le 101e département.',
        ],
        'Pense au dernier territoire devenu DROM.',
        ['Mayotte', 'Martinique', 'Guadeloupe', 'Guyane'],
      ),
    ),
    fait(
      'Quel DROM se trouve en Amérique du Sud ?',
      'la Guyane',
      [
        ['la Martinique', 'La Martinique est une île des Petites Antilles.'],
        ['La Réunion', 'La Réunion est dans l’océan Indien.'],
        ['Mayotte', 'Mayotte est dans l’océan Indien.'],
      ],
      ['La seule région européenne d’Amérique du Sud a pour nom : ', '.', ['Guyane']],
      preuve(
        BRGM_GUYANE,
        B_GUYANE,
        ['Écarte d’abord les îles.', 'Retiens que la Guyane est la seule région européenne d’Amérique du Sud.'],
        'Ce territoire est couvert en grande partie par la forêt.',
        ['Guyane', 'Guadeloupe', 'Martinique', 'Mayotte'],
      ),
    ),
    fait(
      'Quel DROM est un archipel avec deux grandes îles, la Grande-Terre et la Basse-Terre ?',
      'la Guadeloupe',
      [
        ['la Martinique', 'La Martinique n’est pas formée de Grande-Terre et de Basse-Terre.'],
        ['Mayotte', 'Mayotte se trouve dans l’océan Indien.'],
        ['la Guyane', 'La Guyane est un territoire continental.'],
      ],
      ['Le DROM formé de la Grande-Terre et de la Basse-Terre a pour nom : ', '.', ['Guadeloupe']],
      preuve(
        BRGM_GUADELOUPE,
        B_GUADELOUPE,
        [
          'Cherche le DROM formé de plusieurs îles.',
          'Retiens que la Grande-Terre et la Basse-Terre sont les grandes îles de la Guadeloupe.',
        ],
        'Ce territoire est situé sur l’arc antillais.',
        ['Guadeloupe', 'Guyane', 'Mayotte', 'La Réunion'],
      ),
    ),
    fait(
      'Quel DROM est une île située au cœur des Petites Antilles ?',
      'la Martinique',
      [
        ['La Réunion', 'La Réunion se trouve dans l’océan Indien.'],
        ['la Guyane', 'La Guyane n’est pas une île.'],
        ['Mayotte', 'Mayotte se trouve dans l’océan Indien.'],
      ],
      ['Le DROM situé au cœur des Petites Antilles a pour nom : ', '.', ['Martinique']],
      preuve(
        BRGM_MARTINIQUE,
        B_MARTINIQUE,
        [
          'Écarte la Guyane et les îles de l’océan Indien.',
          'Retiens que la Martinique est au cœur des Petites Antilles.',
        ],
        'Compare avec les autres îles : celle-ci est dans les Antilles.',
        ['Martinique', 'Guyane', 'Mayotte', 'La Réunion'],
      ),
    ),
    fait(
      'Quelle aire d’attraction d’une ville est la plus peuplée de France ?',
      'celle de Paris',
      [
        ['celle de Lyon', 'Lyon est une grande aire, loin derrière Paris.'],
        ['celle de Marseille-Aix-en-Provence', 'Cette aire est grande, mais bien moins peuplée.'],
        ['celle de Toulouse', 'Toulouse compte plus de 700 000 habitants, mais loin de Paris.'],
      ],
      ['L’aire d’attraction la plus peuplée de France est celle de ', '.', ['Paris']],
      preuve(
        AAV,
        I_PARIS,
        [
          'Compare la taille des grandes aires d’attraction.',
          'Retiens que celle de Paris, la plus peuplée, réunit près d’un habitant sur cinq.',
        ],
        'Près d’une personne sur cinq y vit.',
      ),
    ),
    fait(
      'Environ combien d’habitants compte l’aire d’attraction de Paris ?',
      '13 millions',
      [
        ['700 000', '700 000 est un seuil pour les autres grandes aires.'],
        ['2 millions', 'C’est bien trop peu pour Paris.'],
        ['67 millions', 'C’est l’ordre de grandeur de toute la France.'],
      ],
      ['L’aire d’attraction de Paris compte environ ', ' millions d’habitants.', ['13', 'treize']],
      preuve(
        AAV,
        I_PARIS,
        [
          'Repère l’ordre de grandeur de la plus grande aire.',
          'Retiens que l’aire de Paris compte environ 13 millions d’habitants.',
        ],
        'La réponse est entre dix et vingt millions.',
      ),
    ),
    fait(
      'Laquelle de ces villes a une aire d’attraction de plus de 700 000 habitants ?',
      'Nantes',
      [
        ['Quimper', 'Quimper n’est pas citée parmi les très grandes aires.'],
        ['Royan', 'Royan n’est pas citée parmi les très grandes aires.'],
        ['Cayenne', 'Cayenne est une aire plus petite, dans les DOM.'],
      ],
      [
        'Parmi les aires de plus de 700 000 habitants figure celle de ',
        ', chef-lieu des Pays de la Loire.',
        ['Nantes'],
      ],
      preuve(
        AAV,
        I_GRANDES,
        [
          'Écarte les villes qui ne sont pas parmi les très grandes aires.',
          'Retiens que Nantes dépasse 700 000 habitants, comme Lyon, Lille ou Rennes.',
        ],
        'Pense à une grande ville de l’ouest de la France.',
      ),
    ),
    fait(
      'Quelle ville est le chef-lieu de la Guyane ?',
      'Cayenne',
      [
        ['Fort-de-France', 'Fort-de-France est le chef-lieu de la Martinique.'],
        ['Mamoudzou', 'Mamoudzou est le chef-lieu de Mayotte.'],
        ['Saint-Denis', 'Saint-Denis est le chef-lieu de La Réunion.'],
      ],
      ['Le chef-lieu de la Guyane est ', '.', ['Cayenne']],
      preuve(
        REGIONS,
        LIGNES_OUTRE_MER.Cayenne,
        [
          'Associe chaque chef-lieu à son territoire.',
          'Retiens que Cayenne dirige la Guyane, Fort-de-France la Martinique et Mamoudzou Mayotte.',
        ],
        'Ce chef-lieu se trouve sur le continent sud-américain.',
        ['Cayenne', 'Mamoudzou', 'Fort-de-France', 'Saint-Denis'],
      ),
    ),
    fait(
      'Quelle ville est le chef-lieu de la Martinique ?',
      'Fort-de-France',
      [
        ['Cayenne', 'Cayenne est le chef-lieu de la Guyane.'],
        ['Mamoudzou', 'Mamoudzou est le chef-lieu de Mayotte.'],
        ['Basse-Terre', 'Basse-Terre est le chef-lieu de la Guadeloupe.'],
      ],
      ['Le chef-lieu de la Martinique est ', '.', ['Fort-de-France']],
      preuve(
        REGIONS,
        LIGNES_OUTRE_MER['Fort-de-France'],
        [
          'Associe chaque chef-lieu à son territoire.',
          'Retiens que Fort-de-France dirige la Martinique et Basse-Terre la Guadeloupe.',
        ],
        'Cherche la ville qui dirige l’île des Petites Antilles.',
        ['Fort-de-France', 'Basse-Terre', 'Cayenne', 'Mamoudzou'],
      ),
    ),
  ],
  paires3: [
    ['La Réunion', 'une île de l’océan Indien'],
    ['la Guyane', 'un territoire d’Amérique du Sud'],
    ['la Guadeloupe', 'un archipel de l’arc antillais'],
  ],
  paires5: [
    ['Guyane', 'Cayenne'],
    ['Martinique', 'Fort-de-France'],
    ['Guadeloupe', 'Basse-Terre'],
    ['La Réunion', 'Saint-Denis'],
    ['Mayotte', 'Mamoudzou'],
  ],
  libres: [
    libre(
      'complète le nom du zonage de l’INSEE qui succède aux aires urbaines : « aires d’… des villes ». Écris le mot manquant.',
      ecritures(['attraction', 'd’attraction', "d'attraction"]),
      [
        ['urbaines', 'C’est l’ancien nom, celui des aires de 2010.'],
        ['influence', 'L’idée est proche, mais le nom officiel emploie un autre mot.'],
      ],
      preuve(
        AAV,
        I_SUCCEDE,
        [
          'Observe ce que mesure ce zonage : l’influence d’une ville sur ses voisines.',
          'Retiens que les aires d’attraction des villes succèdent aux aires urbaines.',
        ],
        'Le nom parle de l’influence d’une ville sur ses voisines.',
      ),
    ),
    libre(
      'quel est le chef-lieu de Mayotte ? Écris son nom.',
      ecritures(['Mamoudzou']),
      [
        ['Saint-Denis', 'Saint-Denis est le chef-lieu de La Réunion.'],
        ['Cayenne', 'Cayenne est le chef-lieu de la Guyane.'],
      ],
      preuve(
        REGIONS,
        LIGNES_OUTRE_MER.Mamoudzou,
        ['Place Mayotte dans l’océan Indien.', 'Retiens que son chef-lieu est Mamoudzou.'],
        'Pense à la ville principale de cette île de l’océan Indien.',
      ),
    ),
    libre(
      'quel DROM se trouve sur le continent sud-américain ? Écris son nom.',
      ecritures(['Guyane', 'Guyane française'], ['la ']),
      [
        ['Martinique', 'La Martinique est une île des Antilles.'],
        ['Mayotte', 'Mayotte est dans l’océan Indien.'],
      ],
      preuve(
        BRGM_GUYANE,
        B_GUYANE,
        ['Écarte les territoires qui sont des îles.', 'Retiens que la Guyane est en Amérique du Sud.'],
        'Sa forêt est très étendue.',
      ),
    ),
    libre(
      'comment appelle-t-on les habitants de l’outre-mer ? Écris un mot.',
      [
        ...ecritures(['ultramarins', 'ultra-marins'], ['les ', 'des ']),
        ...ecritures(['ultramarin', 'ultra-marin'], ['un ', 'l’', "l'"]),
      ],
      [
        ['insulaires', 'Insulaire désigne un habitant d’une île, quel que soit son pays.'],
        ['métropolitains', 'Métropolitain désigne un habitant de la métropole.'],
      ],
      preuve(
        OUTRE_MER,
        G_ULTRAMARINS,
        [
          'Observe le mot « outre-mer » et ajoute l’idée d’au-delà.',
          'Retiens que les habitants de l’outre-mer sont les Ultramarins.',
        ],
        'Le mot est construit avec « mer » et un préfixe qui veut dire au-delà.',
      ),
    ),
    libre(
      'combien de DROM la France compte-t-elle ? Écris un nombre.',
      ['5', 'cinq'],
      [
        ['13', '13 est le nombre de régions métropolitaines.'],
        ['18', '18 compte aussi les régions de métropole.'],
      ],
      preuve(
        DROM,
        G_CINQ,
        ['Nomme les DROM un par un.', 'Compte la Guadeloupe, la Martinique, la Guyane, La Réunion et Mayotte.'],
        'Pense aux Antilles, à l’Amérique du Sud et à l’océan Indien.',
      ),
    ),
  ],
  docs: [
    texte(
      'Un reportage dans l’outre-mer',
      [
        'Première étape : le DROM situé sur un continent.',
        'Deuxième étape : le DROM de l’océan Indien devenu département en 2011.',
        'Dernière étape : le DROM situé au cœur des Petites Antilles.',
      ],
      [
        libre(
          'Quel est le chef-lieu du territoire de la première étape ? Écris son nom.',
          ecritures(['Cayenne']),
          [
            ['Fort-de-France', 'Fort-de-France dirige une île des Antilles.'],
            ['Guyane', 'La Guyane est le territoire : on demande sa ville chef-lieu.'],
          ],
          preuve(
            REGIONS,
            LIGNES_OUTRE_MER.Cayenne,
            ['Trouve d’abord le DROM qui n’est pas une île : la Guyane.', 'Retiens que son chef-lieu est Cayenne.'],
            'Nomme le territoire, puis sa ville principale.',
          ),
        ),
        libre(
          'Quel est le chef-lieu du territoire de la deuxième étape ? Écris son nom.',
          ecritures(['Mamoudzou']),
          [
            ['Saint-Denis', 'Saint-Denis dirige l’autre île de l’océan Indien.'],
            ['Mayotte', 'Mayotte est le territoire : on demande sa ville chef-lieu.'],
          ],
          preuve(
            REGIONS,
            LIGNES_OUTRE_MER.Mamoudzou,
            [
              'Trouve d’abord le DROM devenu département en 2011 : Mayotte.',
              'Retiens que son chef-lieu est Mamoudzou.',
            ],
            'Deux DROM sont dans cet océan : un seul a changé en 2011.',
          ),
        ),
        libre(
          'Quel est le chef-lieu du territoire de la dernière étape ? Écris son nom.',
          ecritures(['Fort-de-France', 'Fort de France']),
          [
            ['Basse-Terre', 'Basse-Terre dirige la Guadeloupe.'],
            ['Martinique', 'La Martinique est le territoire : on demande sa ville chef-lieu.'],
          ],
          preuve(
            REGIONS,
            LIGNES_OUTRE_MER['Fort-de-France'],
            [
              'Trouve d’abord l’île au cœur des Petites Antilles : la Martinique.',
              'Retiens que son chef-lieu est Fort-de-France.',
            ],
            'Nomme l’île, puis sa ville principale.',
          ),
        ),
      ],
    ),
    texte(
      'Trois grandes aires à situer',
      [
        'Un élève situe des aires d’attraction de plus de 700 000 habitants.',
        'La première entoure le chef-lieu de la région Hauts-de-France.',
        'La deuxième entoure le chef-lieu de la région Grand Est.',
        'La troisième entoure le chef-lieu de la région Nouvelle-Aquitaine.',
      ],
      [
        libre(
          'Quelle ville est au centre de la première aire ? Écris son nom.',
          ['Lille'],
          [
            ['Amiens', 'Amiens est dans la région, mais n’en est pas le chef-lieu.'],
            ['Strasbourg', 'Strasbourg dirige la région Grand Est.'],
          ],
          preuve(
            REGIONS,
            LIGNES_REGIONS.Lille ?? '',
            [
              'Relis la ligne qui nomme la région Hauts-de-France.',
              'Retiens que Lille est le chef-lieu de cette région.',
            ],
            'Cherche la région la plus au nord de la carte.',
          ),
        ),
        libre(
          'Quelle ville est au centre de la deuxième aire ? Écris son nom.',
          ['Strasbourg'],
          [
            ['Metz', 'Metz est dans la région, mais n’en est pas le chef-lieu.'],
            ['Lille', 'Lille dirige les Hauts-de-France.'],
          ],
          preuve(
            REGIONS,
            LIGNES_REGIONS.Strasbourg ?? '',
            [
              'Relis la ligne qui nomme la région Grand Est.',
              'Retiens que Strasbourg est le chef-lieu de cette région.',
            ],
            'Cherche la région située à l’est du pays.',
          ),
        ),
        libre(
          'Quelle ville est au centre de la troisième aire ? Écris son nom.',
          ['Bordeaux'],
          [
            ['Limoges', 'Limoges est dans la région, mais n’en est pas le chef-lieu.'],
            ['Toulouse', 'Toulouse dirige la région Occitanie.'],
          ],
          preuve(
            REGIONS,
            LIGNES_REGIONS.Bordeaux ?? '',
            [
              'Relis la ligne qui nomme la région Nouvelle-Aquitaine.',
              'Retiens que Bordeaux est le chef-lieu de cette région.',
            ],
            'Cherche la grande région du sud-ouest.',
          ),
        ),
      ],
    ),
    texte(
      'Préparer le brevet',
      [
        'La France compte cinq DROM.',
        'Sur son planisphère, un élève a déjà placé la Guadeloupe, la Martinique et La Réunion.',
        'Sur sa fiche, il a noté « aires d’attraction des villes », zonage publié en 2020.',
      ],
      [
        libre(
          'Quel DROM encore à placer se trouve dans le même océan que La Réunion ? Écris son nom.',
          ecritures(['Mayotte']),
          [
            ['Guyane', 'La Guyane manque aussi, mais elle est sur un continent.'],
            ['Guadeloupe', 'La Guadeloupe est déjà placée.'],
          ],
          preuve(
            DROM,
            G_CINQ,
            [
              'Cherche les deux DROM qui manquent : la Guyane et Mayotte.',
              'Garde celui de l’océan Indien, comme La Réunion : Mayotte.',
            ],
            'Cherche d’abord les deux noms qui manquent.',
          ),
        ),
        libre(
          'Comment s’appelait le zonage que celui de sa fiche a remplacé ? Écris deux mots.',
          [...ecritures(['aires urbaines'], ['les ', 'des ']), ...ecritures(['aire urbaine'], ['l’', "l'", 'une '])],
          [
            ['unités urbaines', 'Les unités urbaines n’ont pas été remplacées par ce zonage.'],
            ['aires d’attraction', 'C’est le nouveau nom.'],
          ],
          preuve(
            AAV,
            I_SUCCEDE,
            [
              'Relis la dernière ligne : on cherche le nom d’avant 2020.',
              'Retiens que les aires d’attraction des villes succèdent aux aires urbaines de 2010.',
            ],
            'Ce nom ancien parle de la ville.',
          ),
        ),
      ],
    ),
  ],
  carte: (rng, level) => (rng.int(0, 2) === 0 ? carteOutreMer(rng, level) : carteVilles(rng, level)),
};

// ——— Notion 2 : repères de l’Union européenne ———

const pays = (zone: string) => {
  const p = PAYS_3E.find((x) => x.zone === zone);
  if (!p) throw new Error(`Pays inconnu : ${zone}`);
  return p;
};
const membre = (zone: string): Lieu => {
  const p = pays(zone);
  return {
    zone,
    cible: `l’État membre « ${p.nom} »`,
    question: 'Quel État membre de l’Union européenne est colorié sur la carte ?',
    surligne: true,
    quote: p.citationCapitale,
    bulles: [
      `Observe la place de ${p.article}, dont la capitale est ${p.capitale}.`,
      'Compare avec ses voisins et les mers proches.',
    ],
  };
};
const ZONES_UE = PAYS_3E.map((p) => p.zone).filter((z) => z !== 'cyp' && z !== 'mlt');
const carteUe = carteLieux(
  'europe',
  [
    ['fra', 'esp', 'ita', 'deu', 'pol', 'prt'].map(membre),
    ['bel', 'nld', 'aut', 'grc', 'swe', 'rou', 'hun', 'irl', 'dnk', 'bgr', 'hrv'].map(membre),
  ],
  ZONES_UE,
  'Pense aux voisins du pays et à la mer la plus proche.',
);

/** « État membre de l’UE: depuis le … » : ligne exacte de la fiche (l’apostrophe varie d’une fiche à l’autre). */
export const ENTREES: Readonly<Record<string, { readonly annee: string; readonly quote: string }>> = {
  fra: { annee: '1958', quote: "État membre de l'UE: depuis le 1er janvier 1958" },
  deu: { annee: '1958', quote: 'État membre de l’UE: depuis le 1er janvier 1958' },
  ita: { annee: '1958', quote: 'État membre de l’UE: depuis le 1er janvier 1958' },
  bel: { annee: '1958', quote: "État membre de l'UE: depuis le 1er janvier 1958" },
  nld: { annee: '1958', quote: "État membre de l'UE: depuis le 1er janvier 1958" },
  lux: { annee: '1958', quote: 'État membre de l’UE: depuis le 1er janvier 1958' },
  dnk: { annee: '1973', quote: 'État membre de l’UE: depuis le 1er janvier 1973' },
  irl: { annee: '1973', quote: 'État membre de l’UE: depuis le 1er janvier 1973' },
  grc: { annee: '1981', quote: 'État membre de l’UE: depuis le 1er janvier 1981' },
  esp: { annee: '1986', quote: "État membre de l'UE: depuis le 1er janvier 1986" },
  prt: { annee: '1986', quote: 'État membre de l’UE: depuis le 1er janvier 1986' },
  aut: { annee: '1995', quote: "État membre de l'UE: depuis le 1er janvier 1995" },
  pol: { annee: '2004', quote: "État membre de l'UE: depuis le 1er mai 2004" },
  hun: { annee: '2004', quote: 'État membre de l’UE: depuis le 1er mai 2004' },
  bgr: { annee: '2007', quote: "État membre de l'UE: depuis le 1er janvier 2007" },
  hrv: { annee: '2013', quote: "État membre de l'UE: depuis le 1er juillet 2013" },
};
const entree = (zone: string) => ENTREES[zone] ?? { annee: '', quote: '' };

/** Question : en quelle année tel pays est-il entré ? Erreurs : les dates d’autres vagues. */
const depuis = (zone: string, wrong: readonly string[], indice: string) => {
  const p = pays(zone);
  const { annee, quote } = entree(zone);
  return fait(
    `En quelle année a eu lieu l’entrée ${p.de} dans l’Union européenne ?`,
    annee,
    wrong.map(
      (z) =>
        [entree(z).annee, `${entree(z).annee} est l’année d’entrée d’un autre pays : ${pays(z).article}.`] as const,
    ),
    [
      `${p.article.charAt(0).toUpperCase()}${p.article.slice(1)} est membre de l’Union européenne depuis `,
      '.',
      [annee],
    ],
    preuve(
      `ue-pays-${zone}`,
      quote,
      [
        'Range les vagues : 1958, 1973, 1981, 1986, 1995, 2004, 2007, 2013.',
        `Retiens que ${p.article} entre en ${annee}.`,
      ],
      indice,
    ),
  );
};

const ue: Notion = {
  classe: CLASSE,
  guide: true,
  id: 'g3-reperes-ue',
  title: 'Repères de l’Union européenne',
  hint: 'Situe le pays sur la carte, puis pense à la date de son entrée.',
  memo: [
    'L’Union compte 27 **États membres**, entrés à des dates différentes.',
    'Six y sont depuis 1958, puis d’autres l’ont rejointe par vagues, jusqu’en 2013.',
    'Au brevet, place la France et ses voisins sur la carte de l’Europe.',
  ],
  sources: [PROGRAMME_C4, ...PAYS_3E.filter((p) => ZONES_UE.includes(p.zone)).map((p) => `ue-pays-${p.zone}`)],
  sens: [
    {
      type: 'usage',
      text: 'En 3e, tu étudies la position du territoire français dans la géographie de l’Union européenne.',
      source: PROGRAMME_C4,
      citation: P_POSITION,
    },
    {
      type: 'savais-tu',
      text: 'La France est le plus grand pays de l’Union européenne en superficie.',
      source: FAITS_UE,
      citation: 'L’Allemagne est le pays le plus peuplé de l’UE et la France le plus grand en superficie.',
    },
    {
      type: 'histoire',
      text: 'La Croatie est membre de l’Union depuis 2013.',
      source: 'ue-pays-hrv',
      citation: entree('hrv').quote,
    },
  ],
  faits: [
    depuis(
      'bel',
      ['esp', 'pol', 'hrv'],
      'Compare ce voisin de la France avec les Pays-Bas : leur histoire d’entrée est la même.',
    ),
    depuis('dnk', ['fra', 'esp', 'pol'], 'Ce pays du nord arrive à la première vague après le début.'),
    depuis('grc', ['ita', 'pol', 'hrv'], 'Ce pays méditerranéen entre avant l’Espagne.'),
    depuis('esp', ['fra', 'dnk', 'aut'], 'Ce voisin de la France entre en même temps que le Portugal.'),
    depuis('aut', ['deu', 'grc', 'hrv'], 'Ce pays entre avant la grande vague vers l’est.'),
    depuis('pol', ['nld', 'prt', 'bgr'], 'Ce grand pays de l’est entre avec la Hongrie.'),
    depuis('bgr', ['ita', 'irl', 'aut'], 'Ce pays de la mer Noire entre quelques années après la grande vague.'),
    depuis(
      'hrv',
      ['lux', 'esp', 'hun'],
      'Ce pays de l’Adriatique a rejoint l’Union bien après la grande vague vers l’est.',
    ),
    fait(
      'Les cinq régions d’outre-mer françaises font-elles partie de l’Union européenne ?',
      'oui, ce sont des régions ultrapériphériques',
      [
        ['non, l’outre-mer n’en fait jamais partie', 'Les cinq régions d’outre-mer sont dans l’Union.'],
        ['oui, mais seulement La Réunion', 'Les cinq régions sont concernées.'],
        ['non, elles sont des pays à part', 'Ce sont des régions françaises.'],
      ],
      ['Les cinq régions d’outre-mer sont des régions ', ' de l’Union.', ['ultrapériphériques', 'ultraperipheriques']],
      preuve(
        RUP_UE,
        'Les 5 régions d’outre-mer, ainsi que Saint-Martin (territoire français situé dans les Caraïbes), sont considérées comme faisant partie de l’Union européenne (elles disposent du statut de régions ultrapériphériques)',
        [
          'Distingue la distance et l’appartenance : un territoire lointain peut être dans l’Union.',
          'Retiens que les régions d’outre-mer françaises ont le statut de régions ultrapériphériques.',
        ],
        'La distance ne change pas leur appartenance.',
        ['ultrapériphériques', 'métropolitaines', 'frontalières', 'montagneuses'],
      ),
    ),
  ],
  paires3: [
    ['Italie', 'membre depuis 1958'],
    ['Autriche', 'membre depuis 1995'],
    ['Bulgarie', 'membre depuis 2007'],
  ],
  paires5: [
    ['Luxembourg', 'entrée en 1958'],
    ['Irlande', 'entrée en 1973'],
    ['Portugal', 'entrée en 1986'],
    ['Hongrie', 'entrée en 2004'],
    ['Croatie', 'entrée en 2013'],
  ],
  ordre: ['la France', 'le Danemark', 'la Grèce', 'l’Espagne', 'la Croatie'],
  consigne: {
    prompt: 'Range ces pays selon leur entrée dans l’Union européenne, du plus ancien au plus récent.',
    hint: 'Commence par un des pays présents depuis le début.',
    why: 'On range selon la date d’entrée.',
    fin: 'Retiens que le plus ancien de la liste est',
    quote: entree('fra').quote,
    src: 'ue-pays-fra',
    bulles: [
      'Retiens les dates : France 1958, Danemark 1973, Grèce 1981.',
      'Ajoute Espagne 1986 et Croatie 2013, puis range de la plus ancienne à la plus récente.',
    ],
  },
  libres: [
    libre(
      'en quelle année l’Espagne est-elle devenue membre de l’Union européenne ? Écris l’année.',
      [entree('esp').annee],
      [
        ['1958', '1958 est l’année des six premiers membres.'],
        ['2004', '2004 correspond à une vague plus tardive.'],
      ],
      preuve(
        'ue-pays-esp',
        entree('esp').quote,
        ['Place l’Espagne parmi les vagues d’entrée.', 'Retiens qu’elle entre en 1986, la même année que le Portugal.'],
        'Cette année est entre 1980 et 1990.',
      ),
    ),
    libre(
      'en quelle année la Pologne est-elle devenue membre de l’Union européenne ? Écris l’année.',
      [entree('pol').annee],
      [
        ['1995', '1995 correspond à l’Autriche.'],
        ['2007', '2007 correspond à la Bulgarie.'],
      ],
      preuve(
        'ue-pays-pol',
        entree('pol').quote,
        [
          'Place la Pologne parmi les vagues d’entrée.',
          'Retiens qu’elle entre en 2004, avant la Bulgarie, entrée en 2007.',
        ],
        'La date est au début des années 2000.',
      ),
    ),
    libre(
      'en quelle année la Croatie est-elle devenue membre de l’Union européenne ? Écris l’année.',
      [entree('hrv').annee],
      [
        ['2004', '2004 correspond à la Pologne et à la Hongrie.'],
        ['2007', '2007 correspond à la Bulgarie.'],
      ],
      preuve(
        'ue-pays-hrv',
        entree('hrv').quote,
        ['Place la Croatie à la fin de la frise.', 'Retiens qu’elle entre en 2013.'],
        'Cette année est après 2010.',
      ),
    ),
    libre(
      'en quelle année la Grèce est-elle devenue membre de l’Union européenne ? Écris l’année.',
      [entree('grc').annee],
      [
        ['1973', '1973 correspond au Danemark et à l’Irlande.'],
        ['1986', '1986 correspond à l’Espagne et au Portugal.'],
      ],
      preuve(
        'ue-pays-grc',
        entree('grc').quote,
        ['Place la Grèce entre deux vagues : 1973 et 1986.', 'Retiens qu’elle entre en 1981.'],
        'La date est entre 1973 et 1986.',
      ),
    ),
    libre(
      'en quelle année l’Autriche est-elle devenue membre de l’Union européenne ? Écris l’année.',
      [entree('aut').annee],
      [
        ['1986', '1986 correspond à l’Espagne et au Portugal.'],
        ['2004', '2004 correspond à la Pologne.'],
      ],
      preuve(
        'ue-pays-aut',
        entree('aut').quote,
        ['Place l’Autriche avant la grande vague de 2004.', 'Retiens qu’elle entre en 1995.'],
        'La date est dans les années 1990.',
      ),
    ),
  ],
  docs: [
    texte(
      'Le carnet de voyage',
      [
        'Une famille visite le pays dont la capitale est Madrid.',
        'Elle poursuit vers le pays dont la capitale est Lisbonne.',
        'L’été suivant, elle découvre le pays entré dans l’Union en 2013.',
      ],
      [
        libre(
          'Quel pays la famille visite-t-elle en premier ? Écris son nom.',
          ecritures(['Espagne'], ['l’', "l'"]),
          [
            ['Italie', 'La capitale de l’Italie est Rome.'],
            ['Portugal', 'La capitale du Portugal est Lisbonne.'],
          ],
          preuve(
            'ue-pays-esp',
            pays('esp').citationCapitale,
            ['Relis la première ligne : la capitale est Madrid.', 'Retiens que Madrid est la capitale de l’Espagne.'],
            'Pense au voisin du sud-ouest de la France.',
          ),
        ),
        libre(
          'Quel pays visite-t-elle ensuite ? Écris son nom.',
          ecritures(['Portugal'], ['le ']),
          [
            ['Espagne', 'La capitale de l’Espagne est Madrid, déjà visitée.'],
            ['Italie', 'La capitale de l’Italie est Rome.'],
          ],
          preuve(
            'ue-pays-prt',
            pays('prt').citationCapitale,
            [
              'Relis la deuxième ligne : la capitale est Lisbonne.',
              'Retiens que Lisbonne est la capitale du Portugal.',
            ],
            'Ce pays est entré la même année que l’Espagne.',
          ),
        ),
        libre(
          'Quel pays découvre-t-elle l’été suivant ? Écris son nom.',
          ecritures(['Croatie'], ['la ']),
          [
            ['Bulgarie', 'La Bulgarie est entrée en 2007.'],
            ['Slovénie', 'La Slovénie n’est pas entrée en 2013.'],
          ],
          preuve(
            'ue-pays-hrv',
            entree('hrv').quote,
            ['Relis la dernière ligne : l’année 2013.', 'Retiens que la Croatie est entrée en 2013.'],
            'Ce pays rejoint l’Union après la grande vague de 2004.',
          ),
        ),
      ],
    ),
    texte(
      'Une exposition au collège',
      [
        'Un panneau présente les six pays membres depuis 1958.',
        'On y voit la France, l’Allemagne, l’Italie, la Belgique, les Pays-Bas et un petit État voisin.',
        'Un second panneau montre l’entrée du Danemark et d’une île de l’Atlantique en 1973.',
      ],
      [
        libre(
          'Quel est le petit État voisin cité sur le premier panneau ? Écris son nom.',
          ecritures(['Luxembourg'], ['le ']),
          [
            ['Malte', 'Malte est entrée bien plus tard et n’est pas voisine de la France.'],
            ['Suisse', 'La Suisse n’est pas membre de l’Union.'],
          ],
          preuve(
            'ue-pays-lux',
            entree('lux').quote,
            [
              'Compte les six pays de la ligne : un nom manque.',
              'Retiens que le Luxembourg fait partie des six membres depuis 1958.',
            ],
            'Il se trouve entre la France, la Belgique et l’Allemagne.',
          ),
        ),
        libre(
          'Quelle île de l’Atlantique entre dans l’Union en 1973 ? Écris son nom.',
          ecritures(['Irlande'], ['l’', "l'"]),
          [
            ['Islande', 'L’Islande n’est pas membre de l’Union.'],
            ['Chypre', 'Chypre est en Méditerranée.'],
          ],
          preuve(
            'ue-pays-irl',
            entree('irl').quote,
            [
              'Relis la dernière ligne : une île entrée en 1973, avec le Danemark.',
              'Retiens que cette île est l’Irlande.',
            ],
            'Sa capitale est Dublin.',
          ),
        ),
      ],
    ),
    texte(
      'Les dernières arrivées',
      [
        'Un élève complète une frise sur les entrées dans l’Union.',
        'En 2004, il écrit la Hongrie et le pays dont la capitale est Varsovie.',
        'En 2007, il écrit le pays dont la capitale est Sofia.',
      ],
      [
        libre(
          'Quel grand pays écrit-il en 2004 ? Écris son nom.',
          ecritures(['Pologne'], ['la ']),
          [
            ['Autriche', 'L’Autriche est entrée en 1995.'],
            ['Tchéquie', 'La capitale de la Tchéquie est Prague, pas Varsovie.'],
          ],
          preuve(
            'ue-pays-pol',
            pays('pol').citationCapitale,
            [
              'Relis la deuxième ligne : la capitale est Varsovie.',
              'Retiens que Varsovie est la capitale de la Pologne, entrée en 2004.',
            ],
            'Ce grand pays entre la même année que la Hongrie.',
          ),
        ),
        libre(
          'Quel pays écrit-il en 2007 ? Écris son nom.',
          ecritures(['Bulgarie'], ['la ']),
          [
            ['Roumanie', 'La capitale de la Roumanie est Bucarest.'],
            ['Croatie', 'La Croatie est entrée en 2013.'],
          ],
          preuve(
            'ue-pays-bgr',
            pays('bgr').citationCapitale,
            [
              'Relis la dernière ligne : la capitale est Sofia.',
              'Retiens que Sofia est la capitale de la Bulgarie, entrée en 2007.',
            ],
            'Ce pays entre trois ans après la Pologne.',
          ),
        ),
      ],
    ),
  ],
  carte: carteUe,
};

export const NOTIONS: readonly Notion[] = [france, ue];
export const SKILLS: readonly Skill[] = NOTIONS.map(notion);
