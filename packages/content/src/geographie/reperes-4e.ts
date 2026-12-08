import type { Level, QuestionDraft, Skill, Trap } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice } from '../build.ts';
import { zoneName } from '../cartes.ts';
import { notion, type Fait, type Libre, type Notion } from './kit.ts';

/**
 * Quatrième, « Repères de 4e » (lot ge-4e-04) : grandes métropoles (thème 1), flux migratoires (thème 2), routes
 * maritimes (thème 3) et vocabulaire de ces repères. Chaque fait cite une source du registre avec sa citation exacte :
 * Géoconfluences (ENS de Lyon, DGESCO), Nations unies (effectifs des migrants, texte en anglais) et notice de la BnF.
 * La position des zones vient du registre des cartes ; les textes à lire du niveau 5 sont écrits pour l’exercice.
 */

const VILLES = 'geoconfluences-villes-mondiales';
const METROPOLE = 'geoconfluences-metropole';
const MEGAPOLES = 'geoconfluences-megapoles';
const MEGALOPOLE = 'geoconfluences-megalopole';
const SHRINK = 'geoconfluences-shrinking-city';
const HUB = 'geoconfluences-hub';
const PORT = 'geoconfluences-port';
const CONURBATION = 'geoconfluences-conurbation';
const SAO_PAULO = 'bnf-sao-paulo';
const ONU = 'un-desa-migrant-stock-2024';
const DIASPORA = 'geoconfluences-diaspora';
const MIGRATIONS = 'geoconfluences-migrations-internationales';
const PPO = 'geoconfluences-passages-strategiques-geopolitique';
const SUEZ = 'geoconfluences-canal-de-suez';
const MER_ROUGE = 'geoconfluences-crise-mer-rouge';
const ARRIERE = 'geoconfluences-arriere-pays';
const CHOKE = 'geoconfluences-passage-strategique';
const INTERFACE = 'geoconfluences-interface';

/** Preuve d’un fait : source du registre, citation exacte et explication. */
interface Preuve {
  readonly quote: string;
  readonly src: string;
  readonly explain: string;
}
const preuve = (src: string, quote: string, explain: string): Preuve => ({ quote, src, explain });
/** Source en anglais (Nations unies). */
const onu = (quote: string, explain: string): Preuve => preuve(ONU, quote, explain);

type Paire = [string, string];
const faux = (w: readonly Paire[]) => w.map(([label, why]) => ({ label, why }));

type Bulles = [string, string];
/** Preuve d’un fait, ses deux bulles guidées et, si la saisie admettrait des synonymes, la liste du trou. */
const guide = (p: Preuve, bulles: Bulles, choix?: string[]) => ({ ...p, bulles, ...(choix ? { choix } : {}) });
/** Fait cité : question, réponse, erreurs expliquées, texte à trous, preuve guidée. */
const fait = (q: string, a: string, wrong: Paire[], gap: Fait['gap'], p: ReturnType<typeof guide>): Fait => ({
  q,
  a,
  wrong: faux(wrong),
  gap,
  ...p,
});

const libre = (q: string, accepted: readonly string[], pieges: Paire[], p: Preuve, bulles: Bulles): Libre => ({
  bulles,
  q,
  accepted,
  traps: pieges.map(([text, why]) => ({ text, why })),
  ...p,
});

const question = (q: string, a: string, wrong: Paire[], p: Preuve, bulles: Bulles) => ({
  q,
  a,
  wrong: faux(wrong),
  bulles,
  ...p,
});

/** Écritures d’un mot : avec ou sans article, avec ou sans accent. */
const noms = (nom: string, ...articles: string[]): string[] =>
  [nom, ...articles.map((a) => `${a}${nom}`)].flatMap((n) => [
    ...new Set([n, n.normalize('NFD').replace(/\p{M}/gu, '')]),
  ]);

// ——— Carte : situer un repère sur le planisphère ———

interface Lieu {
  /** Complément de la consigne : « touche … ». */
  readonly cible: string;
  readonly zone: string;
  readonly preuve: Preuve;
  readonly bulles: Bulles;
}

const CONTINENTS = ['europe', 'asie', 'afrique', 'amerique-nord', 'amerique-sud', 'oceanie'] as const;
const OCEANS = ['atlantique', 'pacifique', 'indien', 'arctique'] as const;
const nomZone = (zone: string) => zoneName('monde', zone) ?? zone;

/**
 * Repère à situer : zone à choisir (niveaux 1 et 2), à toucher (3 et 4) ; le niveau 5 reste sur les textes à lire.
 * `pools` : repères du niveau 3 puis du niveau 4.
 */
const carteReperes =
  (pools: readonly [readonly Lieu[], readonly Lieu[]], zones: readonly string[], hint: string) =>
  (rng: Rng, level: Level): QuestionDraft | undefined => {
    if (level === 5) return undefined;
    const pool = level <= 2 ? [...pools[0], ...pools[1]] : level === 4 ? pools[1] : pools[0];
    const l = rng.pick(pool);
    const autres = rng.shuffle(zones.filter((z) => z !== l.zone));
    const why = (z: string) =>
      `Tu as choisi ${nomZone(z)} : ce n’est pas là. Repère d’abord les pays ou les mers liés à la question, puis cherche-les sur le planisphère.`;
    const steps = [...l.bulles, `Retiens la zone : **${nomZone(l.zone)}**.`];
    if (level <= 2) {
      return {
        prompt: `${level === 1 ? '' : 'Attention aux pièges ! '}Sur le planisphère, quelle zone faut-il choisir pour situer ${l.cible} ?`,
        figure: { kind: 'map', map: 'monde' },
        ...choice(
          rng,
          nomZone(l.zone),
          autres.slice(0, level === 1 ? 2 : 3).map((z) => ({ label: nomZone(z), why: why(z) })),
        ),
        hint,
        steps,
        targetSeconds: 25,
      };
    }
    const traps: Trap[] = autres.slice(0, 2).map((z) => ({ zone: z, why: why(z) }));
    return {
      prompt: `${level === 3 ? 'Sur le planisphère, touche' : 'Sans aide : touche la zone qui permet de situer'} ${l.cible}.`,
      figure: { kind: 'map', map: 'monde' },
      answer: { kind: 'zone', map: 'monde', zone: l.zone },
      traps,
      hint,
      steps,
      targetSeconds: 30,
    };
  };

const lieu = (cible: string, zone: string, p: Preuve, bulles: Bulles): Lieu => ({ cible, zone, preuve: p, bulles });

// ——— Notion 1 : les grandes métropoles ———

const M_MONDIALES = "l'expression renvoie alors aux métropoles capables de commander l'économie mondiale";
const M_DIX = 'Londres 10 2,7 New York 10 3,6 Paris 10 4,9';
const M_TOKAIDO =
  'Le terme de mégalopole a ensuite été adopté pour le cœur urbain du Japon, longeant le couloir historique du Tōkaidō';
const M_BOSWASH = "la conurbation s'étendant le long de la côte atlantique de Boston à Washington";
const M_DORSALE = 'Il a été appliqué aux espaces européens allant de Londres à Milan';
const M_GAUTENG =
  'Certains géographes ont également pu qualifier de mégalopole plusieurs autres ensembles urbains : Gauteng sud-africain';
const M_SANSAN = 'ensemble urbain allant de San Francisco à San Diego (SanSan)';
const M_2025 =
  "33 mégapoles (megacities) dépassaient les dix millions d'habitants (dont 19 en Asie, 5 en Amérique latine, 4 en Afrique, 3 en Europe et 2 en Amérique du Nord)";
const M_AFRIQUE =
  'Certaines agglomérations africaines, multimillionnaires, ne possèdent pas forcément de fonctions métropolitaines';
const M_DEF_HUB = 'la plateforme de correspondance ou de regroupement des compagnies aériennes';
const M_HUBS = 'comme Atlanta en Amérique du Nord, Singapour, ou encore Doubaï';
const M_SHANGHAI = 'Shanghai (premier pour les conteneurs) avec Yangshan';
const M_DETROIT = 'Détroit, Cleveland, Pittsburgh et Buffalo plus de 30 %';
const M_NOTICE = 'São Paulo (São Paulo, Brésil)';

const metropoles: Notion = {
  classe: '4e',
  id: 'g4-reperes-metropoles',
  version: 2,
  guide: true,
  sens: [
    {
      type: 'savais-tu',
      text: 'Le mot « mégalopole » a aussi été adopté pour le cœur urbain du Japon.',
      source: MEGALOPOLE,
      citation: M_TOKAIDO,
    },
  ],
  title: 'Repères : les grandes métropoles',
  hint: 'Demande-toi si la question porte sur la taille, le rôle ou la place d’une ville.',
  memo: [
    'Regarde la taille : une **mégapole** compte au moins 10 millions d’habitants, une **mégalopole** relie plusieurs villes.',
    'Regarde le rôle : une **ville mondiale** commande l’économie, un **hub** organise des correspondances.',
    'Situe chaque exemple sur le planisphère : par exemple, Londres est une ville mondiale d’Europe.',
  ],
  faits: [
    fait(
      'Que sont les villes mondiales ?',
      'des métropoles capables de commander l’économie mondiale',
      [
        ['les villes les plus anciennes de chaque continent', 'L’ancienneté ne définit pas une ville mondiale.'],
        ['toutes les villes de plus d’un million d’habitants', 'La population seule ne donne pas un tel pouvoir.'],
        ['les capitales de tous les États', 'Toutes les capitales ne commandent pas l’économie mondiale.'],
      ],
      ['Une ville mondiale est une métropole capable de ', ' l’économie mondiale.', ['commander', 'diriger']],
      guide(
        preuve(VILLES, M_MONDIALES, 'Elles concentrent les pouvoirs centraux des entreprises.'),
        [
          'Cherche ce que fait une ville mondiale dans l’économie.',
          'Écarte l’âge, la population seule et le titre de capitale : retiens le pouvoir économique.',
        ],
        ['commander', 'subir', 'quitter'],
      ),
    ),
    fait(
      'Sur dix classements de villes mondiales rassemblés par Géoconfluences, quelles villes sont citées dix fois ?',
      'Londres, New York et Paris',
      [
        ['Berlin, Toronto et Sydney', 'Ces trois villes manquent à plusieurs des dix classements.'],
        ['Shanghai, Los Angeles et Séoul', 'Aucune des trois n’est citée dans les dix classements.'],
        ['Singapour, Hong Kong et Pékin', 'Elles sont très citées, mais pas dans les dix classements.'],
      ],
      ['Londres, New York et ', ' sont citées dans les dix classements.', ['Paris']],
      guide(preuve(VILLES, M_DIX, 'Ces trois villes font consensus entre les classements.'), [
        'Compte les classements qui citent chaque ville : il y en a dix en tout.',
        'Garde seulement les villes présentes dans les dix : Tokyo, par exemple, en manque un.',
      ]),
    ),
    fait(
      'Quelle mégalopole s’étend de Boston à Washington ?',
      'la Megalopolis, surnommée BosWash',
      [
        ['le couloir du Tōkaidō', 'Il se trouve au Japon.'],
        ['la dorsale européenne', 'Elle va de Londres à Milan.'],
        ['le Gauteng', 'Le Gauteng se trouve en Afrique du Sud.'],
      ],
      ['La Megalopolis s’étend sur la côte atlantique, de Boston à ', '.', ['Washington']],
      guide(preuve(MEGALOPOLE, M_BOSWASH, 'Le nom BosWash réunit les débuts de Boston et de Washington.'), [
        'Repère les deux villes de la question sur la côte atlantique des États-Unis.',
        'Assemble le début de leurs noms : Bos pour Boston, Wash pour Washington.',
      ]),
    ),
    fait(
      'Dans quel pays la mégalopole du couloir du Tōkaidō se trouve-t-elle ?',
      'au Japon',
      [
        ['en Chine', 'Pour la Chine, on parle plutôt de grandes régions urbaines.'],
        ['aux États-Unis', 'Aux États-Unis, la mégalopole citée va de Boston à Washington.'],
        ['en Afrique du Sud', 'On y cite le Gauteng, pas le Tōkaidō.'],
      ],
      ['Le cœur urbain du ', ' longe le couloir historique du Tōkaidō.', ['Japon']],
      guide(preuve(MEGALOPOLE, M_TOKAIDO, 'C’est la mégalopole japonaise.'), [
        'Repère le nom du couloir : le Tōkaidō.',
        'Retrouve son pays : ce couloir longe le cœur urbain japonais.',
      ]),
    ),
    fait(
      'En 2025, combien de mégapoles l’ONU compte-t-elle dans le monde ?',
      '33',
      [
        ['3', 'C’est seulement le nombre de mégapoles d’Europe.'],
        ['19', 'C’est le nombre de mégapoles d’Asie.'],
        ['330', 'C’est dix fois trop.'],
      ],
      ['En 2025, le monde compte ', ' mégapoles.', ['33', 'trente-trois', 'trente trois']],
      guide(preuve(MEGAPOLES, M_2025, 'Chacune dépasse les dix millions d’habitants.'), [
        'Cherche le total de l’ONU pour 2025, toutes régions réunies.',
        'Additionne pour vérifier : 19 en Asie, 5, 4, 3 puis 2 ailleurs.',
      ]),
    ),
    fait(
      'En 2025, quelle région compte le plus de mégapoles ?',
      'l’Asie',
      [
        ['l’Europe', 'L’Europe en compte 3.'],
        ['l’Afrique', 'L’Afrique en compte 4.'],
        ['l’Amérique latine', 'L’Amérique latine en compte 5.'],
      ],
      ['Sur 33 mégapoles, 19 se trouvent en ', '.', ['Asie']],
      guide(preuve(MEGAPOLES, M_2025, 'L’Asie en compte plus de la moitié.'), [
        'Compare les nombres de mégapoles de chaque région en 2025.',
        'Retiens le plus grand : 19, loin devant l’Amérique latine avec 5.',
      ]),
    ),
    fait(
      'Que dit-on de certaines très grandes agglomérations africaines ?',
      'elles n’ont pas forcément des fonctions de métropole',
      [
        ['elles commandent toutes l’économie mondiale', 'Le nombre d’habitants ne suffit pas à commander.'],
        [
          'elles comptent moins d’un million d’habitants',
          'Au contraire, elles comptent plusieurs millions d’habitants.',
        ],
        ['elles sont toutes des villes mondiales', 'La source dit qu’elles n’ont pas forcément ces fonctions.'],
      ],
      ['Des agglomérations africaines très peuplées n’ont pas forcément les fonctions d’une ', '.', ['métropole']],
      guide(
        preuve(METROPOLE, M_AFRIQUE, 'La taille ne suffit pas à définir une métropole.'),
        [
          'Distingue la taille d’une ville et son rôle dans le monde.',
          'Remarque qu’une très grande ville ne commande pas forcément : il lui manque parfois des fonctions.',
        ],
        ['métropole', 'mégapole', 'campagne'],
      ),
    ),
    fait(
      'Qu’est-ce qu’un hub aérien ?',
      'une plateforme de correspondance ou de regroupement des compagnies aériennes',
      [
        ['un avion qui transporte seulement des marchandises', 'Un hub est un lieu, pas un avion.'],
        ['un aéroport où personne ne peut changer d’avion', 'Au contraire, on y fait des correspondances.'],
        ['une ligne directe qui relie seulement deux villes', 'Un hub est un nœud, pas une ligne entre deux villes.'],
      ],
      [
        'Un hub aérien est une plateforme de ',
        ' ou de regroupement des compagnies aériennes.',
        ['correspondance', 'correspondances'],
      ],
      guide(
        preuve(HUB, M_DEF_HUB, 'Un hub est un nœud où l’on fait des correspondances.'),
        [
          'Pense à un aéroport où tu changes d’avion.',
          'Retiens qu’un hub réunit des lignes et organise les correspondances.',
        ],
        ['correspondance', 'fabrication', 'pêche'],
      ),
    ),
    fait(
      'Quel port est le premier pour les conteneurs ?',
      'Shanghai',
      [
        ['Détroit', 'Détroit est connue pour son déclin industriel.'],
        ['Rotterdam', 'Rotterdam est un grand port d’Europe, mais pas le premier pour les conteneurs.'],
        ['Ningbo', 'Ningbo est un autre port chinois, pas le premier pour les conteneurs.'],
      ],
      ['Le port de ', ' est le premier pour les conteneurs.', ['Shanghai', 'Shanghaï', 'Changhaï']],
      guide(preuve(PORT, M_SHANGHAI, 'Les conteneurs sont de grandes boîtes de taille normalisée.'), [
        'Lis bien la question : elle porte sur les conteneurs, pas sur le tonnage.',
        'Cherche le port chinois classé premier pour ces grandes boîtes de transport.',
      ]),
    ),
    fait(
      'Qu’est-il arrivé à Détroit entre 1970 et 2000 ?',
      'la ville a perdu plus de 30 % de sa population',
      [
        ['sa population a doublé', 'La ville est au contraire en déclin.'],
        ['elle est devenue le premier port à conteneurs', 'Ce rang est attribué à Shanghai.'],
        ['elle est devenue une ville mondiale en pleine croissance', 'La source la cite parmi les villes en déclin.'],
      ],
      ['Entre 1970 et 2000, Détroit a perdu plus de ', ' % de sa population.', ['30', 'trente']],
      guide(preuve(SHRINK, M_DETROIT, 'C’est un exemple de ville rétrécissante.'), [
        'Pense à une ville industrielle des États-Unis qui se vide.',
        'Retiens la perte entre 1970 et 2000 : plus de 30 % des habitants.',
      ]),
    ),
  ],
  paires3: [
    ['Boston et Washington', 'la Megalopolis (BosWash)'],
    ['Couloir du Tōkaidō', 'le cœur urbain du Japon'],
    ['De Londres à Milan', 'la dorsale européenne'],
  ],
  paires5: [
    ['Shanghai', 'premier port pour les conteneurs'],
    ['Détroit', 'ville qui a perdu plus de 30 % de ses habitants'],
    ['Atlanta', 'grand hub aérien d’Amérique du Nord'],
    ['De San Francisco à San Diego', 'ensemble surnommé SanSan'],
    ['Londres', 'ville citée dix fois sur dix au meilleur rang moyen'],
  ],
  ordre: ['l’Asie', 'l’Amérique latine', 'l’Afrique', 'l’Europe', 'l’Amérique du Nord'],
  consigne: {
    prompt: 'Range ces régions, de celle qui compte le plus de mégapoles en 2025 à celle qui en compte le moins.',
    hint: 'Une région du monde rassemble à elle seule plus de la moitié des mégapoles.',
    why: 'On range les régions selon leur nombre de mégapoles : 19, 5, 4, 3 puis 2.',
    bulles: [
      'Compare le nombre de mégapoles de chaque région en 2025.',
      'Range : Asie 19, Amérique latine 5, Afrique 4, Europe 3, Amérique du Nord 2.',
    ],
    fin: 'Retiens la première de la liste :',
    quote: M_2025,
    src: MEGAPOLES,
  },
  libres: [
    libre(
      'quel nom donne-t-on à un vaste réseau de grandes villes, comme celui qui va de Boston à Washington ?',
      [...noms('mégalopole', 'une ', 'la '), 'megalopolis', 'la megalopolis'],
      [
        ['mégapole', 'Une mégapole est une seule ville très peuplée.'],
        ['métropole', 'Une métropole est une ville qui exerce des fonctions de commandement.'],
        ['conurbation', 'Une conurbation réunit des villes qui se touchent ; ce réseau est bien plus vaste.'],
      ],
      preuve(MEGALOPOLE, M_BOSWASH, 'C’est une mégalopole.'),
      [
        'Cherche un mot pour plusieurs grandes villes reliées entre elles.',
        'Écarte la mégapole, qui désigne une seule agglomération.',
      ],
    ),
    libre(
      'dans quel pays se trouve la métropole de São Paulo ?',
      [...noms('Brésil', 'le ', 'au ')],
      [
        ['Argentine', 'La notice de la BnF place São Paulo au Brésil.'],
        ['Mexique', 'La notice de la BnF place São Paulo au Brésil.'],
      ],
      preuve(SAO_PAULO, M_NOTICE, 'São Paulo est au Brésil.'),
      ['Repère le nom de la ville : São Paulo.', 'Retrouve son pays : la notice indique le Brésil.'],
    ),
    libre(
      'quelle ville des États-Unis, commençant par D, a perdu plus de 30 % de ses habitants entre 1970 et 2000 ?',
      ['Détroit', 'Detroit'],
      [
        ['Denver', 'La source cite Détroit, Cleveland, Pittsburgh et Buffalo.'],
        ['Dallas', 'La source cite Détroit, Cleveland, Pittsburgh et Buffalo.'],
      ],
      preuve(SHRINK, M_DETROIT, 'C’est Détroit.'),
      [
        'Repère les indices : un déclin et la première lettre D.',
        'Pense à la ville industrielle qui a perdu plus de 30 % d’habitants.',
      ],
    ),
    libre(
      'quel port chinois est le premier pour les conteneurs ?',
      ['Shanghai', 'Shanghaï', 'Changhaï', 'le port de Shanghai'],
      [
        ['Pékin', 'La source cite Shanghai pour les conteneurs.'],
        ['Ningbo', 'Ningbo est un autre port chinois, pas le premier pour les conteneurs.'],
      ],
      preuve(PORT, M_SHANGHAI, 'C’est Shanghai.'),
      ['Lis bien la question : elle porte sur les conteneurs.', 'Cherche le port chinois classé premier pour eux.'],
    ),
    libre(
      'comment appelle-t-on l’ensemble urbain européen allant de Londres à Milan (deux mots) ?',
      [
        ...noms('dorsale européenne', 'la ', 'une '),
        ...noms('mégalopole européenne', 'la ', 'une '),
        'banane bleue',
        'la banane bleue',
      ],
      [
        ['BosWash', 'La BosWash se trouve aux États-Unis.'],
        ['Tōkaidō', 'Le Tōkaidō se trouve au Japon.'],
      ],
      preuve(
        MEGALOPOLE,
        'on parle plutôt désormais de la dorsale européenne',
        'La Manche et les Alpes la coupent : on évite le mot mégalopole.',
      ),
      [
        'Trace une ligne de Londres à Milan.',
        'Donne à cet ensemble le nom qu’on préfère aujourd’hui à « mégalopole ».',
      ],
    ),
  ],
  docs: [
    {
      title: 'Un voyage d’affaires',
      lines: [
        'Une dirigeante visite le siège de son entreprise dans une métropole qui commande l’économie mondiale.',
        'Elle voyage ensuite le long de la côte atlantique, de Boston à Washington.',
        'De très grandes villes se succèdent, reliées par de nombreux axes de transport.',
      ],
      qs: [
        question(
          'Quel nom donne-t-on à l’ensemble urbain traversé ?',
          'une mégalopole',
          [
            ['une mégapole', 'Le texte décrit plusieurs villes reliées, pas une seule ville géante.'],
            ['un arrière-pays', 'Un arrière-pays est la zone desservie par un port.'],
          ],
          preuve(MEGALOPOLE, M_BOSWASH, 'La suite de villes de Boston à Washington est la BosWash.'),
          [
            'Relis les lignes 2 et 3 : plusieurs grandes villes se suivent.',
            'Choisis le mot qui désigne leur réseau, et non une seule ville.',
          ],
        ),
        question(
          'Comment appelle-t-on la métropole où se trouve le siège ?',
          'une ville mondiale',
          [
            ['une ville rétrécissante', 'Le texte décrit au contraire un lieu de commandement.'],
            ['un bidonville', 'Un bidonville est un ensemble d’habitations précaires.'],
          ],
          preuve(VILLES, M_MONDIALES, 'Elle commande l’économie mondiale.'),
          [
            'Relis la ligne 1 : la métropole commande l’économie mondiale.',
            'Retrouve le nom donné à ce type de métropole.',
          ],
        ),
      ],
    },
    {
      title: 'Une ville qui se vide',
      lines: [
        'Dans une ancienne ville industrielle, des usines ont fermé.',
        'Beaucoup d’habitants sont partis et de nombreux logements restent vides.',
        'Les revenus et les emplois diminuent.',
      ],
      qs: [
        question(
          'Quelle expression désigne une ville dans cette situation ?',
          'une ville rétrécissante',
          [
            ['une ville mondiale', 'Une ville mondiale commande l’économie mondiale.'],
            ['une mégalopole', 'Une mégalopole est un vaste réseau de villes.'],
          ],
          preuve(
            SHRINK,
            "démographique, par la perte de population ; économique, par la perte d'activités, de fonctions, de revenus et d'emplois",
            'Le texte réunit perte d’habitants et perte d’activités.',
          ),
          [
            'Relis le texte : les habitants et les emplois diminuent.',
            'Choisis l’expression qui dit qu’une ville perd sa taille.',
          ],
        ),
        question(
          'Quel exemple des États-Unis correspond à cette situation ?',
          'Détroit',
          [
            ['Atlanta', 'Atlanta est citée comme grand hub aérien.'],
            ['New York', 'New York est citée parmi les villes mondiales.'],
          ],
          preuve(SHRINK, M_DETROIT, 'Détroit a perdu plus de 30 % de ses habitants entre 1970 et 2000.'),
          [
            'Cherche un exemple des États-Unis touché par ces pertes.',
            'Écarte les villes connues pour leur pouvoir ou leur aéroport.',
          ],
        ),
      ],
    },
    {
      title: 'Changer d’avion',
      lines: [
        'Un voyageur ne trouve aucun vol direct entre deux villes.',
        'Il passe par un grand aéroport où convergent de nombreuses lignes et change d’appareil.',
        'Cet aéroport se trouve dans la ville d’Atlanta.',
      ],
      qs: [
        question(
          'Comment appelle-t-on ce type d’aéroport ?',
          'un hub',
          [
            ['une conurbation', 'Une conurbation est un ensemble de villes qui se sont rejointes.'],
            ['un avant-pays', 'L’avant-pays désigne les territoires atteints par des lignes.'],
          ],
          preuve(HUB, M_DEF_HUB, 'On y change d’avion : c’est un hub.'),
          ['Relis la ligne 2 : de nombreuses lignes convergent.', 'Nomme ce nœud où l’on change d’avion.'],
        ),
        question(
          'Sur quel continent se trouve la ville du texte ?',
          'en Amérique du Nord',
          [
            ['en Europe', 'La source place Atlanta en Amérique du Nord.'],
            ['en Asie', 'En Asie, la source cite Singapour et Doubaï.'],
          ],
          preuve(HUB, M_HUBS, 'Atlanta est en Amérique du Nord.'),
          ['Repère la ville citée à la ligne 3.', 'Retrouve son continent : Atlanta se trouve aux États-Unis.'],
        ),
      ],
    },
  ],
  sources: [VILLES, MEGALOPOLE, HUB, PORT, SAO_PAULO],
  carte: carteReperes(
    [
      [
        lieu(
          'la mégalopole qui va de Boston à Washington',
          'amerique-nord',
          preuve(MEGALOPOLE, M_BOSWASH, 'Cette côte atlantique est en Amérique du Nord.'),
          [
            'Repère Boston et Washington : ces villes sont aux États-Unis.',
            'Cherche le continent des États-Unis sur le planisphère.',
          ],
        ),
        lieu(
          'la mégalopole du couloir du Tōkaidō (Japon)',
          'asie',
          preuve(MEGALOPOLE, M_TOKAIDO, 'Le Japon est en Asie.'),
          ['Retrouve le Japon, pays du couloir du Tōkaidō.', 'Cherche le continent du Japon, à l’est du planisphère.'],
        ),
        lieu(
          'la dorsale qui va de Londres à Milan',
          'europe',
          preuve(MEGALOPOLE, M_DORSALE, 'Londres et Milan sont en Europe.'),
          ['Repère Londres et Milan.', 'Cherche le continent qui réunit ces deux villes.'],
        ),
      ],
      [
        lieu(
          'le Gauteng sud-africain',
          'afrique',
          preuve(MEGALOPOLE, M_GAUTENG, 'L’Afrique du Sud est au sud de l’Afrique.'),
          ['Retrouve l’Afrique du Sud, pays du Gauteng.', 'Regarde son nom : il indique son continent.'],
        ),
        lieu(
          'la métropole de São Paulo',
          'amerique-sud',
          preuve(SAO_PAULO, M_NOTICE, 'Le Brésil est en Amérique du Sud.'),
          ['Retrouve le Brésil, pays de São Paulo.', 'Cherche le continent du Brésil sur le planisphère.'],
        ),
        lieu(
          'l’ensemble urbain SanSan, de San Francisco à San Diego',
          'amerique-nord',
          preuve(MEGALOPOLE, M_SANSAN, 'La Californie est en Amérique du Nord.'),
          ['Repère San Francisco et San Diego, en Californie.', 'Cherche le continent de cet État des États-Unis.'],
        ),
      ],
    ],
    CONTINENTS,
    'Retrouve d’abord le pays du repère, puis son continent.',
  ),
};

// ——— Notion 2 : les flux migratoires ———

const F_1990 =
  'a figure that has nearly doubled since 1990, when there were an estimated 154 million international migrants globally';
const F_EUROPE = 'Europe hosted more international migrants than any other region with 94 million in 2024';
const F_AMNORD = 'Northern America was home to the second largest number with 61 million';
const F_OCEANIE = 'international migrants comprised 21 per cent of residents';
const F_PAYS =
  'The United States of America hosted more international migrants than any other country in 2024, with 52.4 million. Germany was the second leading destination for international migrants, hosting 16.8 million in 2024, followed by Saudi Arabia (13.7 million), the United Kingdom (11.8 million), France (9.2 million)';
const F_MOITIE =
  'In 2024, nearly half (45 per cent) of all international migrants worldwide were living in their region of origin';
const F_INTRA_EUROPE =
  'Europe had the largest share of intra-regional migration, with 74 per cent of all migrants born in Europe residing in another European country or area';
const F_INTRA_AFRIQUE =
  '64 per cent of all migrants born in sub-Saharan Africa lived in another country or area in the region in 2024';
const F_CORRIDOR =
  '27 million people originating from Latin America and the Caribbean were residing in Northern America';
const F_REFUGIES = 'At the middle of 2024, there were close to 38 million refugees worldwide';
const F_FEMMES = 'In 2024, just under half (48 per cent) of all international migrants worldwide were women or girls';

const P_PAYS = (explain: string) => onu(F_PAYS, explain);

const flux: Notion = {
  classe: '4e',
  id: 'g4-reperes-flux-migratoires',
  version: 2,
  guide: true,
  sens: [
    {
      type: 'savais-tu',
      text: 'En 2024, un peu moins de la moitié des migrants internationaux étaient des femmes ou des filles.',
      source: ONU,
      citation: F_FEMMES,
    },
  ],
  title: 'Repères : les flux migratoires',
  hint: 'Distingue la région ou le pays d’accueil, la région de départ et le couloir qui les relie.',
  memo: [
    'Un **migrant international** a changé de pays ; l’argent envoyé à ses proches forme les **remises**.',
    'Un **couloir migratoire** relie une région de départ à une région d’arrivée, comme une grande flèche.',
    'Regarde la date : en 2024, l’Europe est la première région d’accueil, les États-Unis le premier pays.',
  ],
  faits: [
    fait(
      'Comment le nombre de migrants internationaux a-t-il évolué entre 1990 et 2024 ?',
      'il a presque doublé',
      [
        ['il a été divisé par deux', 'Le nombre a augmenté, il n’a pas diminué.'],
        ['il est resté identique', 'On est passé de 154 à 304 millions.'],
        ['il a été multiplié par dix', 'De 154 à 304 millions, on est loin de dix fois plus.'],
      ],
      ['Entre 1990 et 2024, le nombre de migrants internationaux a presque ', '.', ['doublé', 'double']],
      guide(onu(F_1990, 'Ils étaient 304 millions en 2024.'), [
        'Compare les deux années : environ 154 millions de migrants en 1990.',
        'Remarque que le nombre de 2024 vaut presque deux fois celui-là.',
      ]),
    ),
    fait(
      'En 2024, quelle région du monde accueille le plus de migrants internationaux ?',
      'l’Europe',
      [
        ['l’Amérique du Nord', 'Elle arrive deuxième, avec 61 millions.'],
        ['l’Océanie', 'L’Océanie a une forte part de migrants, mais un nombre bien plus petit.'],
        ['l’Afrique subsaharienne', 'Elle en accueille beaucoup moins que l’Europe.'],
      ],
      ['En 2024, l’', ' accueille 94 millions de migrants internationaux.', ['Europe']],
      guide(onu(F_EUROPE, 'L’Europe est donc en tête des régions d’accueil.'), [
        'Compare le nombre de migrants accueillis par chaque grande région.',
        'Retiens la région en tête : 94 millions en 2024.',
      ]),
    ),
    fait(
      'En 2024, combien de migrants internationaux l’Amérique du Nord accueille-t-elle ?',
      '61 millions',
      [
        ['6 millions', 'C’est dix fois trop peu.'],
        ['94 millions', 'C’est le chiffre de l’Europe.'],
        ['304 millions', 'C’est le total mondial.'],
      ],
      ['En 2024, l’Amérique du Nord accueille ', ' millions de migrants internationaux.', ['61']],
      guide(onu(F_AMNORD, 'Elle est la deuxième région d’accueil.'), [
        'Cherche la deuxième région d’accueil, juste après l’Europe.',
        'Écarte 94 millions, le chiffre européen, et 304 millions, le total mondial.',
      ]),
    ),
    fait(
      'En 2024, quel pays accueille le plus de migrants internationaux ?',
      'les États-Unis',
      [
        ['l’Allemagne', 'L’Allemagne est deuxième, avec 16,8 millions.'],
        ['l’Arabie saoudite', 'Elle est troisième, avec 13,7 millions.'],
        ['la France', 'La France est cinquième, avec 9,2 millions.'],
      ],
      ['En 2024, les migrants internationaux sont les plus nombreux aux ', '.', ['États-Unis', 'Etats-Unis']],
      guide(P_PAYS('Les États-Unis sont loin devant les autres pays.'), [
        'Compare les pays, et non les grandes régions.',
        'Retiens le premier : 52,4 millions de migrants en 2024.',
      ]),
    ),
    fait(
      'Quel pays est le deuxième pays d’accueil des migrants internationaux en 2024 ?',
      'l’Allemagne',
      [
        ['le Royaume-Uni', 'Il arrive quatrième.'],
        ['les États-Unis', 'Ils sont premiers.'],
        ['la France', 'La France arrive cinquième.'],
      ],
      ['Après les États-Unis, le deuxième pays d’accueil est l’', '.', ['Allemagne']],
      guide(P_PAYS('L’Allemagne est deuxième, avec 16,8 millions.'), [
        'Place d’abord le pays qui arrive premier, avec 52,4 millions.',
        'Cherche ensuite le suivant : 16,8 millions de migrants.',
      ]),
    ),
    fait(
      'En 2024, quelle part des migrants internationaux vivaient dans leur région d’origine ?',
      'près de la moitié (45 %)',
      [
        ['presque tous (95 %)', 'Plus de la moitié ont changé de région.'],
        ['presque aucun (2 %)', 'Une grande partie reste dans la même région.'],
        ['les trois quarts (74 %)', 'Ce taux concerne les migrants nés en Europe.'],
      ],
      ['Près de la ', ' des migrants internationaux vivaient dans leur région d’origine.', ['moitié', 'moitie']],
      guide(onu(F_MOITIE, 'Migrer, ce n’est pas forcément changer de continent.'), [
        'Distingue les migrants qui restent dans leur région et ceux qui la quittent.',
        'Retiens la part de ceux qui restent : 45 %, donc un peu moins d’un sur deux.',
      ]),
    ),
    fait(
      'Quelle part des migrants nés en Europe vivaient dans un autre pays d’Europe en 2024 ?',
      '74 %',
      [
        ['7 %', 'C’est dix fois trop peu.'],
        ['45 %', 'C’est la moyenne pour l’ensemble des migrants.'],
        ['16 %', 'C’est bien trop peu : la plupart restent en Europe.'],
      ],
      ['Pour les migrants nés en Europe, ', ' % restent dans un autre pays d’Europe.', ['74']],
      guide(onu(F_INTRA_EUROPE, 'Les mobilités entre pays européens sont très nombreuses.'), [
        'Regarde seulement les migrants nés en Europe.',
        'Retiens leur part restée dans un pays européen : environ trois sur quatre.',
      ]),
    ),
    fait(
      'En 2024, où vivaient la plupart des migrants nés en Afrique subsaharienne ?',
      'dans un autre pays de la même région',
      [
        ['presque tous en Europe', '64 % restent en Afrique subsaharienne.'],
        ['presque tous en Amérique du Nord', 'La majorité reste dans la même région.'],
        ['dans leur pays de naissance', 'Un migrant international a changé de pays.'],
      ],
      [
        '64 % des migrants nés en Afrique subsaharienne vivaient dans un autre pays de la même ',
        '.',
        ['région', 'region'],
      ],
      guide(
        onu(F_INTRA_AFRIQUE, 'Les migrations ne vont pas seulement vers le Nord.'),
        [
          'Regarde seulement les migrants nés en Afrique subsaharienne.',
          'Retiens que 64 % vivaient dans un autre pays de cette région.',
        ],
        ['région', 'famille', 'ville'],
      ),
    ),
    fait(
      'Quel est le plus grand couloir migratoire entre deux régions du monde ?',
      'd’Amérique latine et des Caraïbes vers l’Amérique du Nord',
      [
        ['d’Europe vers l’Océanie', 'Ce n’est pas le plus grand couloir cité.'],
        [
          'd’Asie de l’Est et du Sud-Est vers l’Amérique du Nord',
          'Ce couloir est important, mais moins grand que le premier.',
        ],
        ['d’Afrique du Nord et d’Asie de l’Ouest vers l’Europe', 'Ce couloir est moins grand que le premier.'],
      ],
      ['Le plus grand couloir va d’Amérique latine et des Caraïbes vers l’Amérique du ', '.', ['Nord']],
      guide(onu(F_CORRIDOR, 'C’est un flux entre deux régions voisines.'), [
        'Imagine une grande flèche entre deux régions du monde.',
        'Choisis le plus gros flux : 27 millions de personnes.',
      ]),
    ),
    fait(
      'Mi-2024, combien de réfugiés l’ONU comptait-elle environ dans le monde ?',
      '38 millions',
      [
        ['380 000', 'C’est cent fois trop peu.'],
        ['3,8 millions', 'C’est dix fois trop peu.'],
        ['304 millions', 'C’est le nombre de tous les migrants internationaux.'],
      ],
      ['Mi-2024, il y avait près de ', ' millions de réfugiés dans le monde.', ['38']],
      guide(onu(F_REFUGIES, 'Les réfugiés ne sont qu’une partie des migrants.'), [
        'Distingue les réfugiés de l’ensemble des migrants internationaux.',
        'Retiens leur nombre mi-2024 : près de 38 millions.',
      ]),
    ),
    fait(
      'En 2024, quelle part des migrants internationaux sont des femmes ou des filles ?',
      '48 %',
      [
        ['4 %', 'Elles sont près de la moitié.'],
        ['88 %', 'C’est bien plus que la réalité.'],
        ['21 %', 'C’est la part des migrants dans la population d’Océanie.'],
      ],
      ['En 2024, ', ' % des migrants internationaux étaient des femmes ou des filles.', ['48']],
      guide(onu(F_FEMMES, 'La migration concerne presque autant les femmes que les hommes.'), [
        'Compare la part des femmes et des filles avec la moitié.',
        'Retiens qu’elle est juste en dessous de 50 %.',
      ]),
    ),
  ],
  paires3: [
    ['États-Unis', '52,4 millions de migrants'],
    ['Allemagne', '16,8 millions de migrants'],
    ['Arabie saoudite', '13,7 millions de migrants'],
  ],
  paires5: [
    ['Europe', '94 millions de migrants accueillis'],
    ['Amérique du Nord', '61 millions de migrants accueillis'],
    ['Royaume-Uni', '11,8 millions de migrants'],
    ['France', '9,2 millions de migrants'],
    ['Océanie', '21 % de migrants parmi les habitants'],
  ],
  ordre: ['les États-Unis', 'l’Allemagne', 'l’Arabie saoudite', 'le Royaume-Uni', 'la France'],
  consigne: {
    prompt:
      'Range ces pays, de celui qui accueille le plus de migrants internationaux en 2024 à celui qui en accueille le moins.',
    hint: 'Un pays d’Amérique du Nord est loin devant les autres.',
    why: 'On compare les effectifs : 52,4 millions, 16,8, 13,7, 11,8 puis 9,2.',
    bulles: [
      'Compare le nombre de migrants accueillis par chaque pays.',
      'Range, en millions : États-Unis 52,4, Allemagne 16,8, Arabie saoudite 13,7, Royaume-Uni 11,8, France 9,2.',
    ],
    fin: 'Retiens le premier de la liste :',
    quote: F_PAYS,
    src: ONU,
  },
  libres: [
    libre(
      'quel pays accueille le plus de migrants internationaux en 2024 ?',
      [
        'États-Unis',
        'les États-Unis',
        'Etats-Unis',
        'les Etats-Unis',
        'USA',
        'les USA',
        'États-Unis d’Amérique',
        'États Unis',
        'les États Unis',
      ],
      [
        ['Allemagne', 'L’Allemagne est deuxième.'],
        ['Canada', 'Le Canada ne fait pas partie des cinq premiers pays d’accueil.'],
      ],
      P_PAYS('Les États-Unis sont premiers.'),
      ['Compare les pays selon le nombre de migrants accueillis.', 'Retiens celui qui dépasse 50 millions.'],
    ),
    libre(
      'quelle région du monde accueille le plus de migrants internationaux en 2024 ?',
      ['Europe', 'l’Europe'],
      [
        ['Asie', 'La région citée en tête, selon ce découpage de l’ONU, est l’Europe.'],
        ['Amérique du Nord', 'Elle est deuxième.'],
      ],
      onu(F_EUROPE, 'C’est la première région d’accueil.'),
      ['Compare les grandes régions, et non les pays.', 'Retiens celle qui accueille 94 millions de migrants.'],
    ),
    libre(
      'vers quelle région se dirigent surtout les migrants venus d’Amérique latine dans le plus grand couloir entre régions ?',
      ['Amérique du Nord', 'l’Amérique du Nord', 'Amerique du Nord', 'l’Amerique du Nord', 'Amérique septentrionale'],
      [
        ['Europe', 'Le plus grand couloir entre régions mène vers l’Amérique du Nord.'],
        ['Océanie', 'L’Océanie n’est pas l’arrivée de ce couloir.'],
      ],
      onu(F_CORRIDOR, 'L’arrivée est l’Amérique du Nord.'),
      ['Suis la flèche qui part d’Amérique latine.', 'Retiens son arrivée : la région voisine, au nord.'],
    ),
    libre(
      'quel est le troisième pays d’accueil de migrants internationaux en 2024 ?',
      ['Arabie saoudite', 'l’Arabie saoudite', 'Arabie Saoudite', 'l’Arabie Saoudite'],
      [
        ['Allemagne', 'L’Allemagne est deuxième.'],
        ['Qatar', 'La source cite l’Arabie saoudite au troisième rang.'],
      ],
      P_PAYS('L’Arabie saoudite est troisième.'),
      [
        'Classe d’abord les deux premiers : États-Unis puis Allemagne.',
        'Cherche le suivant, avec 13,7 millions de migrants.',
      ],
    ),
    libre(
      'sur 100 migrants nés en Europe, combien vivaient dans un autre pays européen en 2024 ? (Un nombre.)',
      ['74', '74 %', 'soixante-quatorze', 'soixante quatorze'],
      [
        ['45', 'C’est la moyenne pour tous les migrants du monde.'],
        ['64', 'C’est le chiffre des migrants nés en Afrique subsaharienne.'],
      ],
      onu(F_INTRA_EUROPE, 'La réponse est 74.'),
      [
        'Regarde seulement les migrants nés en Europe.',
        'Retiens la part qui reste en Europe : environ trois sur quatre.',
      ],
    ),
  ],
  docs: [
    {
      title: 'Le parcours de K.',
      lines: [
        'K. est né dans un pays d’Afrique subsaharienne.',
        'Il part travailler dans un autre pays d’Afrique subsaharienne et s’y installe.',
        'Il envoie régulièrement de l’argent à sa famille restée au pays.',
      ],
      qs: [
        question(
          'Selon les chiffres de l’ONU, la situation de K. est-elle fréquente parmi les migrants nés dans sa région ?',
          'oui, la majorité d’entre eux restent dans la région',
          [
            ['non, presque tous partent en Europe', '64 % restent en Afrique subsaharienne.'],
            ['non, car ils ne quittent jamais leur pays', 'Le texte et les chiffres parlent de changement de pays.'],
          ],
          onu(F_INTRA_AFRIQUE, 'K. fait comme la majorité.'),
          [
            'Relis les lignes 1 et 2 : K. reste dans sa région.',
            'Compare avec le chiffre de l’ONU : 64 % font de même.',
          ],
        ),
        question(
          'Comment appelle-t-on l’argent que K. envoie à sa famille ?',
          'des remises',
          [
            ['des impôts', 'Un impôt est payé à un État, pas à sa famille.'],
            ['des redevances', 'Une redevance paie un service, comme un passage de canal.'],
          ],
          preuve(
            MIGRATIONS,
            'remises d’argent (rémitances)',
            'Les remises relient les régions de départ et d’arrivée.',
          ),
          ['Relis la ligne 3 : l’argent va vers la famille.', 'Écarte les sommes payées à un État ou pour un service.'],
        ),
      ],
    },
    {
      title: 'Une carte à compléter',
      lines: [
        'Une élève dessine une grande flèche qui part d’Amérique latine et des Caraïbes.',
        'La flèche représente le plus grand couloir migratoire entre deux régions.',
        'Son épaisseur est la plus forte de la carte.',
      ],
      qs: [
        question(
          'Vers quelle région la pointe de la flèche doit-elle aller ?',
          'vers l’Amérique du Nord',
          [
            ['vers l’Europe', 'Ce n’est pas le plus grand couloir.'],
            ['vers l’Océanie', 'Ce n’est pas l’arrivée de ce couloir.'],
          ],
          onu(F_CORRIDOR, 'La flèche pointe vers l’Amérique du Nord.'),
          [
            'Repère le départ de la flèche : Amérique latine et Caraïbes.',
            'Retrouve l’arrivée du plus grand couloir entre régions.',
          ],
        ),
        question(
          'Pourquoi cette flèche est-elle la plus épaisse ?',
          'parce qu’elle représente le plus grand effectif, 27 millions de personnes',
          [
            ['parce qu’elle est la plus longue', 'L’épaisseur d’une flèche montre une quantité, pas une distance.'],
            ['parce qu’elle traverse l’océan', 'La quantité représentée explique l’épaisseur.'],
          ],
          onu(F_CORRIDOR, 'Plus le flux est important, plus la flèche est épaisse.'),
          [
            'Rappelle-toi qu’une flèche épaisse montre une grande quantité.',
            'Écarte la distance : retiens le nombre de personnes.',
          ],
        ),
      ],
    },
    {
      title: 'Deux manières de compter',
      lines: [
        'Un rapport compare le nombre de migrants accueillis et leur part dans la population.',
        'Une région arrive en tête pour le nombre : 94 millions.',
        'Une autre, peu peuplée, arrive en tête pour la part : 21 habitants sur 100 sont des migrants.',
      ],
      qs: [
        question(
          'Quelle région arrive en tête pour le nombre de migrants ?',
          'l’Europe',
          [
            ['l’Océanie', 'L’Océanie est en tête pour la part, pas pour le nombre.'],
            ['l’Afrique subsaharienne', 'Elle compte bien moins de migrants.'],
          ],
          onu(F_EUROPE, 'Le nombre le plus élevé est en Europe.'),
          [
            'Relis la ligne 2 : on compte le nombre total.',
            'Retrouve la région qui accueille 94 millions de migrants.',
          ],
        ),
        question(
          'Quelle région arrive en tête pour la part dans la population ?',
          'l’Océanie',
          [
            ['l’Europe', 'L’Europe est en tête pour le nombre, pas pour la part.'],
            ['l’Amérique du Nord', 'La région en tête pour la part est peu peuplée.'],
          ],
          onu(F_OCEANIE, 'Peu d’habitants au total, mais une forte part de migrants.'),
          [
            'Relis la ligne 3 : on compte la part sur 100 habitants.',
            'Cherche la région peu peuplée où cette part est la plus forte.',
          ],
        ),
      ],
    },
  ],
  sources: [MIGRATIONS],
  carte: carteReperes(
    [
      [
        lieu('la région qui accueille le plus de migrants internationaux', 'europe', onu(F_EUROPE, 'C’est l’Europe.'), [
          'Rappelle-toi la région en tête : 94 millions de migrants.',
          'Cherche cette région sur le planisphère.',
        ]),
        lieu(
          'le premier pays d’accueil de migrants, les États-Unis',
          'amerique-nord',
          P_PAYS('Les États-Unis se trouvent en Amérique du Nord.'),
          ['Retrouve les États-Unis.', 'Cherche leur continent sur le planisphère.'],
        ),
        lieu(
          'l’Arabie saoudite, troisième pays d’accueil de migrants',
          'asie',
          P_PAYS('L’Arabie saoudite se trouve en Asie, sur la péninsule Arabique.'),
          ['Retrouve l’Arabie saoudite, sur la péninsule Arabique.', 'Cherche le continent de cette péninsule.'],
        ),
      ],
      [
        lieu(
          'la région où la part de migrants parmi les habitants est la plus forte',
          'oceanie',
          onu(F_OCEANIE, 'C’est l’Océanie.'),
          ['Rappelle-toi la région à 21 % de migrants.', 'Cherche ses îles dans l’océan Pacifique.'],
        ),
        lieu(
          'l’arrivée du plus grand couloir migratoire entre deux régions',
          'amerique-nord',
          onu(F_CORRIDOR, 'L’arrivée est en Amérique du Nord.'),
          ['Suis le couloir qui part d’Amérique latine et des Caraïbes.', 'Cherche son arrivée, au nord.'],
        ),
        lieu(
          'le deuxième pays d’accueil de migrants internationaux',
          'europe',
          P_PAYS('Le deuxième pays est l’Allemagne, en Europe.'),
          ['Nomme d’abord le deuxième pays d’accueil : l’Allemagne.', 'Cherche son continent sur le planisphère.'],
        ),
      ],
    ],
    CONTINENTS,
    'Retrouve d’abord le pays ou la région citée, puis son continent.',
  ),
};

// ——— Notion 3 : les routes maritimes ———

const R_VOLUME = 'Si environ 80 % du commerce international en volume et 75 % en valeur transitent par bateau';
const R_ROUTE =
  'un espace marin, assez étroit (de quelques km à quelques dizaines de km de large) mais très long, à l’intérieur duquel s’effectuent les liaisons privilégiées entre de grands ensembles continentaux';
const R_FIXENT = 'les détroits et canaux fixent ainsi les grandes routes maritimes';
const R_SUEZ = 'Le canal de Suez, qui relie la Méditerranée au golfe de Suez ouvert sur la mer Rouge';
const R_MER_ROUGE = 'la mer Rouge est fermée au sud par le détroit de Bab-el-Mandeb, et au nord par le canal de Suez';
const R_GIBRALTAR = 'Gibraltar Atlantique / mer Méditerranée';
const R_PANAMA = 'Canal de Panama (écluses), format Néopanamax mer des Caraïbes / océan Pacifique';
const R_ORMUZ = "Ormuz golfe Persique / mer d'Oman";
const R_PDC = 'Pas de Calais Manche / mer du Nord';
const R_MALACCA = 'de par leur position stratégique entre l’océan Indien et la mer de Chine méridionale';
const R_NAVIRES =
  'Avec 80 350 navires en transit en 2023, Malacca affirme sa primauté en polarisant 18,5 % des flux totaux devant le détroit de Taïwan (18 %), viennent ensuite le Pas-de-Calais (64 000, 15 %) et Gibraltar (53 500, 12,3 %)';
const R_SEGMENTS =
  'le segment transpacifique Asie/Amérique du Nord (46 %), le segment Asie/Europe (40 %) et le segment transatlantique Amérique du Nord/Europe (14 %)';
const R_DETOUR =
  'le trajet Asie–Europe par le cap de Bonne Espérance plutôt que par Bab-el-Mandeb et Suez représente un détour de 3 400 milles nautiques';

const P_GIBRALTAR = preuve(PPO, R_GIBRALTAR, 'Il fait communiquer l’océan Atlantique et la mer Méditerranée.');
const P_PANAMA = preuve(
  PPO,
  R_PANAMA,
  'Le canal traverse une bande de terre entre la mer des Caraïbes et l’océan Pacifique.',
);

const routes: Notion = {
  classe: '4e',
  id: 'g4-reperes-routes-maritimes',
  version: 2,
  guide: true,
  sens: [
    {
      type: 'savais-tu',
      text: 'Environ 80 % du commerce international, en volume, voyage par bateau.',
      source: PPO,
      citation: R_VOLUME,
    },
  ],
  title: 'Repères : les routes maritimes',
  hint: 'Imagine le trajet du navire : de quelle mer à quelle autre passe-t-il ?',
  memo: [
    'Une **route maritime** est un long trajet en mer, que les **détroits** et les canaux fixent.',
    'Pour chaque passage, retiens les deux espaces reliés : par exemple, Gibraltar relie Atlantique et Méditerranée.',
    'Compare aussi les trafics : en 2023, le détroit de Malacca voit passer le plus de navires.',
  ],
  faits: [
    fait(
      'Environ quelle part du commerce international en volume passe par bateau ?',
      '80 %',
      [
        ['8 %', 'C’est dix fois trop peu : la mer domine les échanges.'],
        ['20 %', 'La grande majorité des marchandises passe par la mer.'],
        ['100 %', 'Une partie voyage aussi par terre ou par air.'],
      ],
      ['Environ ', ' % du commerce international en volume passe par bateau.', ['80']],
      guide(preuve(PPO, R_VOLUME, 'La mer est la voie principale des échanges.'), [
        'Pense aux marchandises qui voyagent loin : la plupart prennent la mer.',
        'Retiens la part en volume, environ huit sur dix.',
      ]),
    ),
    fait(
      'Qu’est-ce qui fixe les grandes routes maritimes ?',
      'les détroits et les canaux',
      [
        ['les frontières terrestres', 'Les navires circulent en mer, pas le long des frontières de terre.'],
        ['les chaînes de montagnes', 'Les montagnes ne guident pas les navires en mer.'],
        ['les fuseaux horaires', 'Ils concernent l’heure, pas les trajets.'],
      ],
      ['Les détroits et les ', ' fixent les grandes routes maritimes.', ['canaux']],
      guide(preuve(PPO, R_FIXENT, 'Ce sont des points de passage obligé.'), [
        'Cherche les lieux étroits où les navires sont obligés de passer.',
        'Pense à deux types de passages : les uns naturels, les autres creusés.',
      ]),
    ),
    fait(
      'Quelles mers le canal de Suez relie-t-il ?',
      'la Méditerranée et la mer Rouge',
      [
        ['l’Atlantique et la mer des Caraïbes', 'Ce n’est pas la région du canal de Suez.'],
        ['la Manche et la mer du Nord', 'C’est le Pas de Calais.'],
        ['le golfe Persique et la mer d’Oman', 'C’est le détroit d’Ormuz.'],
      ],
      ['Le canal de Suez relie la Méditerranée à la mer ', '.', ['Rouge']],
      guide(preuve(SUEZ, R_SUEZ, 'Il évite de contourner l’Afrique.'), [
        'Repère le canal de Suez entre l’Europe et l’Asie.',
        'Retiens ses deux mers : une au nord, l’autre au sud.',
      ]),
    ),
    fait(
      'Quel détroit ferme la mer Rouge au sud ?',
      'le détroit de Bab-el-Mandeb',
      [
        ['le détroit de Gibraltar', 'Gibraltar ouvre la Méditerranée sur l’Atlantique.'],
        ['le détroit d’Ormuz', 'Ormuz se trouve entre golfe Persique et mer d’Oman.'],
        ['le détroit de Malacca', 'Malacca se trouve en Asie du Sud-Est.'],
      ],
      ['Au sud, la mer Rouge est fermée par le détroit de ', '.', ['Bab-el-Mandeb', 'Bab el Mandeb', 'Bab el-Mandeb']],
      guide(preuve(MER_ROUGE, R_MER_ROUGE, 'Au nord, la mer Rouge débouche sur le canal de Suez.'), [
        'Regarde la mer Rouge : Suez est au nord.',
        'Cherche maintenant le passage qui la ferme à l’autre bout.',
      ]),
    ),
    fait(
      'Quels espaces le détroit de Gibraltar fait-il communiquer ?',
      'l’Atlantique et la mer Méditerranée',
      [
        ['la mer Rouge et l’océan Indien', 'C’est Bab-el-Mandeb.'],
        ['la Manche et la mer du Nord', 'C’est le Pas de Calais.'],
        ['la mer Noire et la mer Égée', 'Ce sont les détroits turcs.'],
      ],
      ['Le détroit de Gibraltar relie l’Atlantique à la mer ', '.', ['Méditerranée', 'Mediterranee']],
      guide(P_GIBRALTAR, [
        'Repère le détroit de Gibraltar, une porte de la Méditerranée.',
        'Nomme les deux espaces de chaque côté : un océan et une mer.',
      ]),
    ),
    fait(
      'Quels espaces le canal de Panama relie-t-il ?',
      'la mer des Caraïbes et l’océan Pacifique',
      [
        ['la mer Rouge et la Méditerranée', 'C’est le canal de Suez.'],
        ['l’océan Indien et la mer de Chine méridionale', 'C’est le détroit de Malacca.'],
        ['la Baltique et la mer du Nord', 'Cela concerne d’autres passages, en Europe du Nord.'],
      ],
      ['Le canal de Panama relie la mer des Caraïbes à l’océan ', '.', ['Pacifique']],
      guide(P_PANAMA, [
        'Imagine le canal de Panama, creusé à travers une bande de terre.',
        'Nomme la mer d’un côté et l’océan de l’autre.',
      ]),
    ),
    fait(
      'Où se trouve le détroit d’Ormuz ?',
      'entre le golfe Persique et la mer d’Oman',
      [
        ['entre la Manche et la mer du Nord', 'C’est le Pas de Calais.'],
        ['entre l’Atlantique et la Méditerranée', 'C’est Gibraltar.'],
        ['entre la mer Rouge et la Méditerranée', 'C’est le canal de Suez.'],
      ],
      ['Le détroit d’Ormuz est entre le golfe ', ' et la mer d’Oman.', ['Persique', 'Arabo-Persique']],
      guide(preuve(PPO, R_ORMUZ, 'C’est la porte du golfe Persique.'), [
        'Pense au golfe Persique et à sa sortie vers la mer.',
        'Retiens que ce détroit est la porte d’un golfe.',
      ]),
    ),
    fait(
      'Le détroit de Malacca se trouve entre quels espaces maritimes ?',
      'l’océan Indien et la mer de Chine méridionale',
      [
        ['l’océan Atlantique et la Méditerranée', 'C’est Gibraltar.'],
        ['la mer des Caraïbes et le Pacifique', 'C’est le canal de Panama.'],
        ['la mer Rouge et la Méditerranée', 'C’est le canal de Suez.'],
      ],
      ['Le détroit de Malacca relie l’océan ', ' à la mer de Chine méridionale.', ['Indien']],
      guide(preuve(PPO, R_MALACCA, 'C’est un passage clé de l’Asie du Sud-Est.'), [
        'Repère Malacca en Asie du Sud-Est.',
        'Nomme les deux espaces qu’il relie, de l’ouest vers l’est.',
      ]),
    ),
    fait(
      'En 2023, quel passage voit transiter le plus de navires ?',
      'le détroit de Malacca',
      [
        ['le détroit de Gibraltar', 'Gibraltar vient après, avec 53 500 navires.'],
        ['le Pas de Calais', 'Le Pas de Calais compte 64 000 navires, moins que le premier.'],
        ['le détroit de Magellan', 'Magellan ne fait pas partie des passages les plus fréquentés.'],
      ],
      ['En 2023, le détroit le plus fréquenté est celui de ', '.', ['Malacca']],
      guide(preuve(PPO, R_NAVIRES, 'Malacca concentre 18,5 % des flux.'), [
        'Compare le nombre de navires en 2023.',
        'Retiens le premier : plus de 80 000 navires en transit.',
      ]),
    ),
    fait(
      'Quel grand segment du transport par porte-conteneurs a le plus gros trafic ?',
      'le segment transpacifique, entre l’Asie et l’Amérique du Nord',
      [
        ['le segment transatlantique, entre l’Amérique du Nord et l’Europe', 'Il ne pèse que 14 %.'],
        ['le segment Asie-Europe', 'Il arrive deuxième, avec 40 %.'],
        ['le segment entre l’Antarctique et l’Arctique', 'Il n’existe pas de grand segment de ce type.'],
      ],
      ['Le premier segment, Asie-Amérique du Nord, est appelé ', '.', ['transpacifique']],
      guide(preuve(PPO, R_SEGMENTS, 'Il représente 46 % du trafic.'), [
        'Compare les trois segments : 46 %, 40 % et 14 %.',
        'Choisis le plus grand, celui qui traverse l’océan Pacifique.',
      ]),
    ),
    fait(
      'Pour aller d’Asie en Europe, que représente le passage par le cap de Bonne-Espérance au lieu de Suez ?',
      'un détour de plusieurs milliers de milles marins (unité de distance en mer)',
      [
        ['un raccourci très net', 'Contourner l’Afrique allonge le trajet.'],
        ['un trajet exactement identique', 'La source parle d’un détour.'],
        ['un passage par le canal de Panama', 'Le cap de Bonne-Espérance est au sud de l’Afrique.'],
      ],
      ['Passer par le cap de Bonne-Espérance au lieu de Suez représente un ', '.', ['détour', 'detour']],
      guide(
        preuve(PPO, R_DETOUR, 'Un détour coûte du temps et du carburant.'),
        [
          'Imagine le trajet : sans Suez, le navire contourne toute l’Afrique.',
          'Compare les distances : ce chemin ajoute 3 400 milles nautiques (unité de distance en mer).',
        ],
        ['détour', 'raccourci', 'péage'],
      ),
    ),
  ],
  paires3: [
    ['Canal de Suez', 'Méditerranée et mer Rouge'],
    ['Canal de Panama', 'mer des Caraïbes et Pacifique'],
    ['Détroit de Gibraltar', 'Atlantique et Méditerranée'],
  ],
  paires5: [
    ['Détroit d’Ormuz', 'golfe Persique et mer d’Oman'],
    ['Détroit de Malacca', 'océan Indien et mer de Chine méridionale'],
    ['Détroit de Bab-el-Mandeb', 'sud de la mer Rouge'],
    ['Pas de Calais', 'Manche et mer du Nord'],
    ['Segment transpacifique', 'Asie et Amérique du Nord'],
  ],
  ordre: ['le détroit de Malacca', 'le détroit de Taïwan', 'le Pas de Calais', 'le détroit de Gibraltar'],
  consigne: {
    prompt: 'Range ces détroits, du plus fréquenté au moins fréquenté en 2023.',
    hint: 'Le premier est en Asie du Sud-Est.',
    why: 'On compare les parts des flux : 18,5 %, 18 %, 15 % puis 12,3 %.',
    bulles: [
      'Compare la part du trafic de chaque détroit en 2023.',
      'Range : Malacca 18,5 %, Taïwan 18 %, Pas de Calais 15 %, Gibraltar 12,3 %.',
    ],
    fin: 'Retiens le plus fréquenté :',
    quote: R_NAVIRES,
    src: PPO,
  },
  libres: [
    libre(
      'quel canal relie la mer Méditerranée à la mer Rouge ?',
      [...noms('canal de Suez', 'le '), 'Suez'],
      [
        ['canal de Panama', 'Le canal de Panama se trouve en Amérique.'],
        ['Gibraltar', 'Gibraltar est un détroit entre l’Atlantique et la Méditerranée.'],
      ],
      preuve(SUEZ, R_SUEZ, 'C’est le canal de Suez.'),
      ['Repère les deux mers citées dans la question.', 'Cherche le passage creusé par les humains entre elles.'],
    ),
    libre(
      'quel canal permet de passer de la mer des Caraïbes à l’océan Pacifique ?',
      [...noms('canal de Panama', 'le '), 'Panama', 'canal de Panamá'],
      [
        ['canal de Suez', 'Suez relie la Méditerranée à la mer Rouge.'],
        ['Ormuz', 'Ormuz est un détroit près du golfe Persique.'],
      ],
      P_PANAMA,
      ['Repère la mer des Caraïbes en Amérique.', 'Cherche le canal qui traverse la bande de terre voisine.'],
    ),
    libre(
      'quel détroit fait communiquer le golfe Persique et la mer d’Oman ?',
      [
        'Ormuz',
        'détroit d’Ormuz',
        'le détroit d’Ormuz',
        'detroit d’Ormuz',
        'Hormuz',
        'détroit d’Hormuz',
        'le détroit d’Hormuz',
      ],
      [
        ['Malacca', 'Malacca est entre l’océan Indien et la mer de Chine méridionale.'],
        ['Bab-el-Mandeb', 'Bab-el-Mandeb ferme la mer Rouge au sud.'],
      ],
      preuve(PPO, R_ORMUZ, 'C’est le détroit d’Ormuz.'),
      ['Repère le golfe Persique.', 'Nomme le détroit qui sert de porte à ce golfe.'],
    ),
    libre(
      'quel passage entre la Manche et la mer du Nord est cité parmi les plus fréquentés du monde ?',
      [
        'Pas de Calais',
        'le Pas de Calais',
        'Pas-de-Calais',
        'le Pas-de-Calais',
        'détroit du Pas de Calais',
        'le détroit du Pas de Calais',
        'détroit du Pas-de-Calais',
        'le détroit du Pas-de-Calais',
        'détroit de Douvres',
        'le détroit de Douvres',
      ],
      [
        ['Gibraltar', 'Gibraltar est entre l’Atlantique et la Méditerranée.'],
        ['Øresund', 'L’Øresund relie la mer Baltique à la mer du Nord.'],
      ],
      preuve(PPO, R_PDC, 'C’est le Pas de Calais.'),
      [
        'Repère la Manche et la mer du Nord, citées dans la question.',
        'Cherche le passage étroit qui mène à la mer du Nord.',
      ],
    ),
    libre(
      'quel cap d’Afrique contourne-t-on quand on évite le canal de Suez ?',
      [
        'cap de Bonne-Espérance',
        'le cap de Bonne-Espérance',
        'cap de Bonne Espérance',
        'le cap de Bonne Espérance',
        'cap de Bonne-Esperance',
        'cap de Bonne Esperance',
        'Bonne-Espérance',
      ],
      [
        ['cap Horn', 'Le cap Horn se trouve au sud de l’Amérique.'],
        ['détroit de Gibraltar', 'Un détroit n’est pas un cap.'],
      ],
      preuve(PPO, R_DETOUR, 'C’est le cap de Bonne-Espérance.'),
      ['Imagine le navire qui descend le long de l’Afrique.', 'Nomme la pointe de terre qu’il double au sud.'],
    ),
  ],
  docs: [
    {
      title: 'Un porte-conteneurs vers l’Europe',
      lines: [
        'Un navire quitte l’Asie, traverse l’océan Indien et remonte la mer Rouge.',
        'Il franchit ensuite un long canal artificiel.',
        'Il entre alors dans la mer Méditerranée.',
      ],
      qs: [
        question(
          'Quel est ce canal ?',
          'le canal de Suez',
          [
            ['le canal de Panama', 'Panama relie la mer des Caraïbes au Pacifique.'],
            ['le Pas de Calais', 'C’est un détroit entre la Manche et la mer du Nord.'],
          ],
          preuve(SUEZ, R_SUEZ, 'Le canal de Suez relie la mer Rouge à la Méditerranée.'),
          ['Suis le navire : mer Rouge, canal, puis Méditerranée.', 'Nomme le canal placé entre ces deux mers.'],
        ),
        question(
          'Par quel détroit est-il entré dans la mer Rouge, au sud ?',
          'le détroit de Bab-el-Mandeb',
          [
            ['le détroit de Gibraltar', 'Gibraltar ouvre sur l’Atlantique.'],
            ['le détroit d’Ormuz', 'Ormuz ouvre le golfe Persique.'],
          ],
          preuve(MER_ROUGE, R_MER_ROUGE, 'La mer Rouge est fermée au sud par Bab-el-Mandeb.'),
          ['Reviens au début du trajet, au sud de la mer Rouge.', 'Nomme le détroit qui ferme la mer à cet endroit.'],
        ),
      ],
    },
    {
      title: 'Un passage fermé',
      lines: [
        'Un grand passage entre la Méditerranée et la mer Rouge est fermé quelques jours.',
        'Des compagnies de navires envisagent de contourner l’Afrique par le sud.',
        'Les marchandises arriveront plus tard en Europe.',
      ],
      qs: [
        question(
          'Pourquoi les marchandises arriveront-elles plus tard ?',
          'le contournement par le cap de Bonne-Espérance est un détour',
          [
            ['les navires voyageront par avion', 'Les navires restent en mer.'],
            ['le canal de Panama est plus long à traverser', 'La route décrite contourne l’Afrique.'],
          ],
          preuve(PPO, R_DETOUR, 'Le trajet par le sud de l’Afrique est plus long.'),
          [
            'Relis la ligne 2 : les navires contournent l’Afrique.',
            'Compare avec le passage par Suez : le chemin est plus long.',
          ],
        ),
        question(
          'Comment appelle-t-on les lieux de passage obligé dont la fermeture gêne le monde entier ?',
          'des passages stratégiques',
          [
            ['des arrière-pays', 'Un arrière-pays est la zone desservie par un port.'],
            ['des conurbations', 'Une conurbation est un ensemble de villes.'],
          ],
          preuve(
            CHOKE,
            'Un point de passage obligé, en anglais « choke point » est un passage stratégique',
            'Ces détroits et canaux sont des passages stratégiques.',
          ),
          [
            'Pense à un lieu étroit que les navires doivent emprunter.',
            'Écarte les mots qui parlent de villes ou de zones desservies.',
          ],
        ),
      ],
    },
    {
      title: 'Trois routes, trois trafics',
      lines: [
        'Un schéma montre les trois grandes liaisons des porte-conteneurs.',
        'La première relie l’Asie à l’Amérique du Nord, la deuxième l’Asie à l’Europe.',
        'La troisième relie l’Amérique du Nord à l’Europe.',
      ],
      qs: [
        question(
          'Quel océan la première liaison traverse-t-elle ?',
          'l’océan Pacifique',
          [
            ['l’océan Atlantique', 'L’Atlantique sépare l’Amérique de l’Europe.'],
            ['l’océan Arctique', 'La liaison est dite transpacifique.'],
          ],
          preuve(PPO, R_SEGMENTS, 'C’est le segment transpacifique.'),
          [
            'Relis la ligne 2 : la première liaison part d’Asie.',
            'Cherche l’océan situé entre l’Asie et l’Amérique du Nord.',
          ],
        ),
        question(
          'Laquelle des trois liaisons a le trafic le plus faible ?',
          'la liaison Amérique du Nord-Europe',
          [
            ['la liaison Asie-Amérique du Nord', 'Elle est la première, avec 46 %.'],
            ['la liaison Asie-Europe', 'Elle est deuxième, avec 40 %.'],
          ],
          preuve(PPO, R_SEGMENTS, 'Le segment transatlantique pèse 14 %.'),
          ['Compare les parts : 46 %, 40 % et 14 %.', 'Choisis la liaison qui a la plus petite.'],
        ),
      ],
    },
  ],
  sources: [PPO, SUEZ, MER_ROUGE],
  carte: carteReperes(
    [
      [
        lieu(
          'le plus grand axe des porte-conteneurs entre l’Asie et l’Amérique du Nord',
          'pacifique',
          preuve(PPO, R_SEGMENTS, 'Cet axe transpacifique traverse l’océan Pacifique.'),
          ['Regarde le mot « transpacifique » : il nomme un océan.', 'Cherche cet océan entre l’Asie et l’Amérique.'],
        ),
        lieu(
          'la liaison des porte-conteneurs entre l’Amérique du Nord et l’Europe',
          'atlantique',
          preuve(PPO, R_SEGMENTS, 'Cette liaison transatlantique traverse l’océan Atlantique.'),
          ['Imagine un navire entre l’Amérique du Nord et l’Europe.', 'Cherche l’océan qui les sépare.'],
        ),
        lieu(
          'l’océan que le détroit de Malacca relie à la mer de Chine méridionale',
          'indien',
          preuve(PPO, R_MALACCA, 'C’est l’océan Indien.'),
          ['Repère Malacca, en Asie du Sud-Est.', 'Cherche l’océan situé à l’ouest de ce détroit.'],
        ),
      ],
      [
        lieu('l’océan auquel le canal de Panama donne accès depuis la mer des Caraïbes', 'pacifique', P_PANAMA, [
          'Repère Panama, en Amérique.',
          'Cherche l’océan situé de l’autre côté du canal.',
        ]),
        lieu('l’océan que le détroit de Gibraltar relie à la mer Méditerranée', 'atlantique', P_GIBRALTAR, [
          'Repère le détroit de Gibraltar, une porte de la Méditerranée.',
          'Cherche l’océan situé à l’ouest de ce détroit.',
        ]),
        lieu(
          'l’océan sur lequel débouche la mer Rouge par Bab-el-Mandeb',
          'indien',
          preuve(PPO, 'Bab-el-Mandeb mer Rouge / océan Indien', 'C’est l’océan Indien.'),
          ['Descends la mer Rouge vers le sud.', 'Cherche l’océan atteint après Bab-el-Mandeb.'],
        ),
      ],
    ],
    OCEANS,
    'Retrouve les deux espaces reliés, puis repère l’océan sur le planisphère.',
  ),
};

// ——— Notion 4 : le vocabulaire des repères de 4e ———

const V_ROUTE = R_ROUTE;
const V_CHOKE = 'Un point de passage obligé, en anglais « choke point » est un passage stratégique';
const V_ARRIERE = "L'arrière-pays (hinterland) est l'aire d'attraction et de desserte continentale d'un port";
const V_AVANT =
  "L'avant-pays (foreland) désigne l'ensemble des pays territoires desservis par les lignes ou dessertes régulières qui touchent un port ou un aéroport";
const V_HUB = "des ports qui servent de centre d'éclatement pour le transport des marchandises";
const V_CONURBATION =
  'Le terme de conurbation désigne un ensemble de villes devenues coalescentes par extension de leurs périphéries';
const V_MEGAPOLE = "des populations égales ou supérieures à 10 millions d'habitants";
const V_MEGALOPOLE =
  "Une mégalopole est un réseau de villes à vaste échelle, intégrant des villes multimillionnaires reliées par un tissu dense d'axes de transport";
const V_DIASPORA = "indique la dispersion d'une population";
const V_MIGRANT = 'a person must have moved across an international border and changed his or her country of residence';
const V_INTERFACE =
  'Une interface est une bande de contact entre deux espaces de nature différente, engendrant des échanges entre ces deux espaces';
const V_SEMER =
  'Le terme de diaspora vient du verbe grec speirein (semer) ou plus précisément du verbe composé diaspeirein (disséminer)';
const V_REMISES = 'remises d’argent (rémitances)';

const vocabulaire: Notion = {
  classe: '4e',
  id: 'g4-reperes-vocabulaire',
  version: 2,
  guide: true,
  sens: [
    {
      type: 'histoire',
      text: 'Le mot « diaspora » vient du grec et évoque l’idée de semer, de disséminer.',
      source: DIASPORA,
      citation: V_SEMER,
    },
  ],
  title: 'Le vocabulaire des repères de 4e',
  hint: 'Cherche le mot-clé : une ville, une population qui se déplace, un port ou une route en mer ?',
  memo: [
    'Une **conurbation** soude des villes, une **mégapole** a 10 millions d’habitants ou plus, une **mégalopole** forme un réseau.',
    'Pour un port, sépare l’**arrière-pays**, sur le continent, et l’**avant-pays**, au bout des lignes.',
    'Pour les personnes, pense au déplacement : par exemple, une **diaspora** vit dispersée dans plusieurs pays.',
  ],
  faits: [
    fait(
      'Qu’est-ce qu’une route maritime ?',
      'un espace de mer étroit et très long qui relie de grands ensembles continentaux',
      [
        ['une route goudronnée qui longe la côte', 'Il s’agit d’un trajet sur la mer.'],
        ['une zone où aucun navire ne passe', 'C’est au contraire un trajet privilégié des navires.'],
        ['la frontière entre deux ports', 'Une frontière n’est pas un trajet.'],
      ],
      ['Un espace marin long qui relie de grands ensembles continentaux est une route ', '.', ['maritime', 'marine']],
      guide(preuve(PPO, V_ROUTE, 'Les navires y passent de préférence.'), [
        'Imagine le trajet des navires entre deux continents.',
        'Retiens sa forme : assez étroit, très long et très fréquenté.',
      ]),
    ),
    fait(
      'Qu’est-ce qu’un « choke point » ?',
      'un passage stratégique, point obligé du transport maritime',
      [
        ['un port de plaisance', 'Un choke point est un lieu de passage étroit.'],
        ['une grande gare', 'Le terme concerne ici la mer.'],
        ['un hub aérien', 'Il s’agit d’un passage maritime, pas d’un aéroport.'],
      ],
      ['Un point de passage obligé du transport maritime est un passage ', '.', ['stratégique', 'strategique']],
      guide(
        preuve(CHOKE, V_CHOKE, 'C’est un goulet que les navires doivent emprunter.'),
        [
          'Traduis l’idée : un lieu étroit où les navires doivent passer.',
          'Retiens qu’on ne peut pas facilement l’éviter, comme certains détroits.',
        ],
        ['stratégique', 'touristique', 'interdit'],
      ),
    ),
    fait(
      'Qu’appelle-t-on l’arrière-pays d’un port ?',
      'l’aire que le port dessert à l’intérieur du continent',
      [
        ['les pays atteints par les lignes maritimes', 'C’est l’avant-pays.'],
        ['les fonds marins sous le port', 'L’arrière-pays est sur le continent.'],
        ['la partie du port réservée aux bateaux de plaisance', 'Le terme désigne un territoire desservi.'],
      ],
      [
        'L’aire continentale que dessert un port est son ',
        '.',
        ['arrière-pays', 'arriere-pays', 'arrière pays', 'hinterland'],
      ],
      guide(preuve(ARRIERE, V_ARRIERE, 'Les marchandises y sont acheminées par la terre.'), [
        'Regarde derrière le port, vers l’intérieur des terres.',
        'Retiens la zone que le port dessert par voie de terre.',
      ]),
    ),
    fait(
      'Qu’appelle-t-on l’avant-pays d’un port ?',
      'les territoires atteints par les lignes régulières qui y passent',
      [
        ['les quartiers situés devant le port', 'Le terme désigne des territoires lointains desservis par les lignes.'],
        ['les terres agricoles proches', 'Il ne s’agit pas de l’intérieur des terres.'],
        ['la zone desservie par camion', 'La zone desservie sur le continent est l’arrière-pays.'],
      ],
      [
        'Les territoires desservis par les lignes d’un port forment son ',
        '.',
        ['avant-pays', 'avant pays', 'foreland'],
      ],
      guide(preuve(ARRIERE, V_AVANT, 'On y arrive par la mer ou par les airs.'), [
        'Regarde devant le port, au bout des lignes régulières.',
        'Retiens les territoires ainsi atteints, souvent très lointains.',
      ]),
    ),
    fait(
      'Qu’est-ce qu’un port qui sert de hub maritime ?',
      'un port qui redistribue les marchandises vers d’autres ports',
      [
        ['un port réservé aux bateaux de pêche', 'Un hub redistribue des marchandises, souvent en conteneurs.'],
        ['un port abandonné', 'Un hub est au contraire très actif.'],
        ['un port loin de toute route maritime', 'Les hubs maritimes sont sur les grandes routes.'],
      ],
      ['Un port pivot qui sert de centre d’éclatement est un ', ' maritime.', ['hub']],
      guide(preuve(HUB, V_HUB, 'Les conteneurs y changent de navire.'), [
        'Pense à un port où les marchandises changent de navire.',
        'Retiens son rôle : il les répartit ensuite vers d’autres ports.',
      ]),
    ),
    fait(
      'Comment appelle-t-on un ensemble de villes qui se sont rejointes en s’étendant ?',
      'une conurbation',
      [
        ['une mégapole', 'La mégapole se définit par le nombre d’habitants d’une agglomération.'],
        ['une diaspora', 'La diaspora concerne la dispersion d’une population.'],
        ['un arrière-pays', 'L’arrière-pays est la zone desservie par un port.'],
      ],
      ['Des villes rejointes par leurs périphéries forment une ', '.', ['conurbation']],
      guide(
        preuve(CONURBATION, V_CONURBATION, 'Les périphéries se touchent.'),
        [
          'Imagine deux villes qui grandissent jusqu’à se toucher.',
          'Distingue ce cas d’une mégapole, définie par son nombre d’habitants.',
        ],
        ['conurbation', 'diaspora', 'interface'],
      ),
    ),
    fait(
      'À partir de quelle taille parle-t-on de mégapole selon l’ONU ?',
      'au moins 10 millions d’habitants',
      [
        ['au moins 100 000 habitants', 'C’est bien trop peu.'],
        ['au moins 1 million d’habitants', 'Le seuil de l’ONU est dix fois plus élevé.'],
        ['au moins 100 millions d’habitants', 'C’est dix fois trop.'],
      ],
      ['Selon l’ONU, une mégapole compte au moins ', ' millions d’habitants.', ['10', 'dix']],
      guide(preuve(MEGAPOLES, V_MEGAPOLE, 'Ce seuil vient de l’ONU.'), [
        'Cherche le seuil de population fixé par l’ONU.',
        'Retiens ce nombre : il se compte en millions, avec deux chiffres.',
      ]),
    ),
    fait(
      'Qu’est-ce qui distingue une mégalopole ?',
      'un vaste réseau de grandes villes reliées par de nombreux axes',
      [
        ['une seule ville très peuplée', 'C’est le cas d’une mégapole.'],
        ['un seul port très actif', 'La mégalopole réunit plusieurs villes.'],
        ['un village isolé', 'La mégalopole est un ensemble très vaste.'],
      ],
      ['Une ', ' est un vaste réseau de villes reliées par de nombreux axes.', ['mégalopole', 'megalopole']],
      guide(preuve(MEGALOPOLE, V_MEGALOPOLE, 'Elle réunit plusieurs grandes villes.'), [
        'Distingue une seule ville géante et un ensemble de villes.',
        'Retiens l’idée de réseau : plusieurs grandes villes, reliées par des transports.',
      ]),
    ),
    fait(
      'Que désigne le mot « diaspora » ?',
      'une population dispersée',
      [
        ['un groupe de touristes en voyage', 'Une diaspora est une population installée ailleurs.'],
        ['un port à conteneurs', 'La diaspora concerne des personnes.'],
        ['un canal entre deux mers', 'Le mot désigne une dispersion de personnes.'],
      ],
      ['La dispersion d’une population dans plusieurs pays forme une ', '.', ['diaspora']],
      guide(preuve(DIASPORA, V_DIASPORA, 'Le mot vient d’un verbe grec qui signifie semer.'), [
        'Pense à l’origine grecque du mot, qui évoque l’idée de semer.',
        'Retiens l’idée de personnes réparties dans plusieurs lieux.',
      ]),
    ),
    fait(
      'Selon l’ONU, qu’est-ce qu’un migrant international ?',
      'une personne qui a franchi une frontière et changé de pays de résidence',
      [
        [
          'une personne qui visite un pays le temps d’un week-end',
          'Un séjour bref n’est pas un changement de résidence.',
        ],
        ['une personne qui change de quartier', 'Il faut franchir une frontière.'],
        ['une personne qui vit toujours dans sa ville natale', 'Elle n’a pas changé de pays.'],
      ],
      ['Un migrant international a franchi une ', ' et changé de pays de résidence.', ['frontière', 'frontiere']],
      guide(onu(V_MIGRANT, 'La frontière et le changement de résidence sont les deux conditions.'), [
        'Vérifie deux conditions : une frontière franchie et un nouveau pays de résidence.',
        'Écarte le simple voyage et le déménagement dans le même pays.',
      ]),
    ),
    fait(
      'Comment appelle-t-on une bande de contact entre deux espaces différents qui échangent ?',
      'une interface',
      [
        ['une conurbation', 'La conurbation est un ensemble de villes.'],
        ['une diaspora', 'La diaspora concerne la dispersion d’une population.'],
        ['un cap', 'Un cap est une avancée de terre dans la mer.'],
      ],
      ['Une bande de contact avec des échanges entre deux espaces est une ', '.', ['interface']],
      guide(preuve(INTERFACE, V_INTERFACE, 'Un littoral avec des ports en est un exemple.'), [
        'Imagine une zone où deux espaces se rencontrent, comme la terre et la mer.',
        'Retiens qu’il s’y fait des échanges entre les deux.',
      ]),
    ),
  ],
  paires3: [
    ['Mégapole', 'au moins 10 millions d’habitants'],
    ['Diaspora', 'population dispersée'],
    ['Arrière-pays', 'zone desservie sur le continent'],
  ],
  paires5: [
    ['Avant-pays', 'territoires atteints par les lignes du port'],
    ['Conurbation', 'villes rejointes par leurs périphéries'],
    ['Interface', 'bande de contact entre deux espaces'],
    ['Passage stratégique', 'point obligé du transport maritime'],
    ['Remises', 'argent envoyé vers la région de départ'],
  ],
  libres: [
    libre(
      'comment s’appelle la zone qu’un port dessert à l’intérieur du continent ?',
      [...noms('arrière-pays', 'l’', 'un '), 'hinterland', 'l’hinterland', 'arrière pays', 'arriere pays'],
      [
        ['avant-pays', 'L’avant-pays est l’ensemble des territoires atteints par les lignes.'],
        ['interface', 'L’interface est la bande de contact elle-même.'],
      ],
      preuve(ARRIERE, V_ARRIERE, 'C’est l’arrière-pays, ou hinterland.'),
      ['Regarde le mot-clé : « intérieur du continent ».', 'Pense à ce qui se trouve derrière le port.'],
    ),
    libre(
      'comment s’appellent les territoires atteints par les lignes régulières qui touchent un port ?',
      [...noms('avant-pays', 'l’', 'un '), 'foreland', 'avant pays', 'l’avant pays'],
      [
        ['arrière-pays', 'L’arrière-pays est la zone desservie sur le continent.'],
        ['conurbation', 'La conurbation est un ensemble de villes.'],
      ],
      preuve(ARRIERE, V_AVANT, 'C’est l’avant-pays, ou foreland.'),
      ['Regarde le mot-clé : « lignes régulières ».', 'Pense à ce qui se trouve devant le port, au-delà des mers.'],
    ),
    libre(
      'quel mot désigne la dispersion d’une population dans plusieurs pays ?',
      noms('diaspora', 'la ', 'une '),
      [
        ['migration', 'La migration est le changement de domicile ; ici on décrit une dispersion durable.'],
        ['exode rural', 'L’exode rural est le départ des campagnes vers les villes.'],
      ],
      preuve(DIASPORA, V_DIASPORA, 'C’est la diaspora.'),
      ['Regarde le mot-clé : « dispersion ».', 'Cherche le mot venu d’un verbe grec qui signifie semer.'],
    ),
    libre(
      'comment appelle-t-on l’argent que des migrants envoient vers leur région de départ ?',
      [
        'remises',
        'les remises',
        'des remises',
        'une remise',
        'remise',
        'remises d’argent',
        'rémitances',
        'les rémitances',
        'transferts de fonds',
        'transfert de fonds',
        'transferts d’argent',
        'transfert d’argent',
        'remittances',
        'rémittences',
      ],
      [
        ['impôts', 'Un impôt est versé à un État.'],
        ['salaires', 'Le salaire est l’argent gagné ; on demande l’argent envoyé.'],
      ],
      preuve(MIGRATIONS, V_REMISES, 'Ce sont les remises.'),
      ['Suis le trajet de l’argent : du pays d’accueil vers le départ.', 'Cherche le nom précis donné à ces envois.'],
    ),
    libre(
      'quel nom donne-t-on à un vaste réseau de grandes villes reliées par de nombreux axes de transport ?',
      noms('mégalopole', 'la ', 'une '),
      [
        ['mégapole', 'La mégapole est une seule agglomération très peuplée.'],
        ['métropole', 'La métropole est une ville qui commande.'],
        ['conurbation', 'La conurbation réunit des villes qui se touchent ; ce réseau est plus vaste.'],
      ],
      preuve(MEGALOPOLE, V_MEGALOPOLE, 'C’est une mégalopole.'),
      ['Compte les villes : il y en a plusieurs, très grandes.', 'Cherche le mot pour leur vaste réseau.'],
    ),
  ],
  docs: [
    {
      title: 'Le port de Lorvan',
      lines: [
        'Le port imaginaire de Lorvan reçoit des navires venus de nombreux pays lointains.',
        'Des trains et des camions portent ensuite les marchandises vers des villes de l’intérieur.',
        'Le port est au contact de la mer et de la terre.',
      ],
      qs: [
        question(
          'Comment appelle-t-on les villes de l’intérieur desservies par Lorvan ?',
          'son arrière-pays',
          [
            ['son avant-pays', 'L’avant-pays est atteint par les lignes maritimes.'],
            ['sa diaspora', 'La diaspora concerne des personnes dispersées.'],
          ],
          preuve(ARRIERE, V_ARRIERE, 'Les villes de l’intérieur forment l’aire de desserte continentale.'),
          ['Relis la ligne 2 : les marchandises partent vers l’intérieur.', 'Nomme la zone située derrière le port.'],
        ),
        question(
          'Quel mot décrit le contact entre la mer et la terre, avec des échanges ?',
          'une interface',
          [
            ['une conurbation', 'La conurbation réunit des villes.'],
            ['un détroit', 'Un détroit est un passage de mer étroit.'],
          ],
          preuve(INTERFACE, V_INTERFACE, 'La mer et la terre échangent par le port.'),
          [
            'Relis la ligne 3 : la mer et la terre se touchent.',
            'Cherche le mot pour une bande de contact avec des échanges.',
          ],
        ),
      ],
    },
    {
      title: 'Des familles dispersées',
      lines: [
        'Des familles d’un pays imaginaire vivent dans plusieurs pays.',
        'Elles restent en lien entre elles et avec leur région d’origine.',
        'Chaque mois, certaines y envoient de l’argent.',
      ],
      qs: [
        question(
          'Quel mot désigne ces familles dispersées qui gardent des liens ?',
          'une diaspora',
          [
            ['une mégalopole', 'La mégalopole est un réseau de villes.'],
            ['un hub', 'Un hub est un nœud de transport.'],
          ],
          preuve(
            DIASPORA,
            'Des groupes dispersés qui conservent et développent entre eux et avec la société d’origine',
            'Dispersion et liens : c’est une diaspora.',
          ),
          [
            'Relis les lignes 1 et 2 : des familles dispersées restent liées.',
            'Choisis le mot qui désigne une population dispersée.',
          ],
        ),
        question(
          'Comment appelle-t-on l’argent envoyé chaque mois ?',
          'les remises',
          [
            ['les impôts', 'Un impôt est versé à un État.'],
            ['les redevances', 'Une redevance paie un droit de passage ou un service.'],
          ],
          preuve(MIGRATIONS, V_REMISES, 'Ce sont les remises.'),
          [
            'Relis la ligne 3 : l’argent part vers la région d’origine.',
            'Écarte l’argent payé à un État ou pour un droit.',
          ],
        ),
      ],
    },
    {
      title: 'Les villes qui grandissent',
      lines: [
        'Deux villes voisines s’étendent chaque année.',
        'Leurs périphéries finissent par se toucher : elles forment un seul ensemble bâti.',
        'Chacune garde une partie des fonctions.',
      ],
      qs: [
        question(
          'Quel terme désigne cet ensemble ?',
          'une conurbation',
          [
            ['une mégapole', 'Une mégapole se définit par 10 millions d’habitants : le texte ne le dit pas.'],
            ['une diaspora', 'Une diaspora est une population dispersée, pas un ensemble bâti.'],
          ],
          preuve(CONURBATION, V_CONURBATION, 'Les périphéries se rejoignent : conurbation.'),
          ['Relis la ligne 2 : les périphéries se touchent.', 'Choisis le mot pour des villes qui se sont rejointes.'],
        ),
        question(
          'Si cet ensemble est relié à d’autres grandes villes par de nombreux axes, quel réseau plus vaste forment-ils ?',
          'une mégalopole',
          [
            ['une mégapole', 'Une mégapole est une seule agglomération très peuplée.'],
            ['une interface', 'Une interface est une bande de contact entre deux espaces différents.'],
          ],
          preuve(MEGALOPOLE, V_MEGALOPOLE, 'La mégalopole est un réseau de villes plus vaste.'),
          ['Imagine cet ensemble relié à d’autres grandes villes.', 'Cherche le mot pour un réseau encore plus vaste.'],
        ),
      ],
    },
  ],
  sources: [PPO],
};

export const NOTIONS: readonly Notion[] = [metropoles, flux, routes, vocabulaire];
export const SKILLS: readonly Skill[] = NOTIONS.map(notion);
