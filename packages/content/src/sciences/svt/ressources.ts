import type { Skill } from '../../types.ts';
import { guide } from './action-kit.ts';
import { PROGRAMME } from './donnees.ts';
import {
  associer,
  choisir,
  completer,
  ecart,
  ecrire,
  generer,
  ranger,
  surDocument,
  type Modele,
} from './nutrition-kit.ts';
import { variantes } from './terre-kit.ts';

// ——— Ressources naturelles : exploiter, renouveler, gérer ———

const NIVEAU1: readonly Modele[] = [
  guide(
    choisir(
      'La pêche prélève une ressource dans la mer. Choisis laquelle.',
      'Les poissons',
      [
        ['Le bois', 'Le bois vient des arbres, pas de la pêche.'],
        ['Le charbon', 'Le charbon s’extrait du sous-sol.'],
      ],
      'Pense à ce qu’un pêcheur remonte dans ses filets.',
      'Remarque que le pêcheur remonte des êtres vivants qu’il n’a pas fabriqués.',
    ),
    'Cherche ce qui vient de la mer.',
  ),
  guide(
    choisir(
      'Une centrale brûle un combustible formé sous terre. Choisis ce combustible.',
      'Le charbon',
      [
        ['Le vent', 'Le vent ne se brûle pas : ce n’est pas un combustible.'],
        ['La lumière du Soleil', 'La lumière ne se brûle pas et ne vient pas du sous-sol.'],
      ],
      'Cherche une matière solide et noire.',
      'Compare : seule cette matière du sous-sol peut brûler.',
    ),
    'Cherche ce qui peut brûler et vient du sol.',
  ),
  guide(
    choisir(
      'Choisis la ressource renouvelable.',
      'L’énergie solaire',
      [
        ['Le pétrole', 'Le pétrole met des temps géologiques à se former.'],
        ['Le charbon', 'Le charbon ne se reforme pas à l’échelle d’une vie humaine.'],
      ],
      'Cherche une ressource fournie chaque jour.',
      'Compare : le Soleil éclaire chaque jour, sans que son usage l’épuise.',
    ),
    'Demande-toi quelle ressource revient sans cesse.',
  ),
  guide(
    choisir(
      'Un agriculteur arrose ses salades. Choisis la ressource qu’il verse sur ses plantes.',
      'L’eau',
      [
        ['Le charbon', 'Le charbon est un combustible solide, il n’arrose pas les plantes.'],
        ['Le pétrole', 'Le pétrole sert surtout de source d’énergie.'],
      ],
      'Pense à ce qui coule dans un arrosoir.',
      'Observe que les salades ont besoin de ce liquide pour pousser.',
    ),
    'Observe le geste : arroser.',
  ),
  guide(
    choisir(
      'Un menuisier fabrique une table. Choisis la ressource qui vient de la forêt.',
      'Le bois',
      [
        ['Le sel de mer', 'Le sel de mer ne vient pas de la forêt.'],
        ['Les poissons', 'Les poissons vivent dans l’eau.'],
      ],
      'Regarde de quoi est fait un tronc.',
      'Remarque que le tronc d’un arbre donne la matière de la table.',
    ),
    'Pense aux arbres.',
  ),
  guide(
    choisir(
      'Une mine exploite le sous-sol. Choisis ce qu’on en extrait.',
      'Du minerai de fer',
      [
        ['Du bois', 'Le bois vient des arbres de la forêt.'],
        ['Des poissons', 'Les poissons sont pêchés dans l’eau.'],
      ],
      'Cherche une matière solide cachée sous terre.',
      'Remarque qu’une mine creuse la roche pour en sortir une matière.',
    ),
    'Imagine ce qui se trouve sous terre.',
  ),
];

const NIVEAU2: readonly Modele[] = [
  guide(
    choisir(
      'Que signifie « ressource renouvelable » ?',
      'On peut la consommer sans l’épuiser, à condition de la laisser se reconstituer',
      [
        [
          'Elle ne peut jamais manquer, même si on en prend énormément',
          'Une ressource qui se reconstitue peut manquer si on la prend trop vite.',
        ],
        ['Elle vient toujours de restes d’êtres vivants enfouis', 'Cela décrit un combustible fossile.'],
        ['On la fabrique seulement en usine', 'Une ressource naturelle n’est pas fabriquée en usine.'],
      ],
      'Compare la vitesse à laquelle on prend et celle à laquelle elle revient.',
      'Compare les vitesses : si elle revient assez vite, on ne l’épuise pas.',
    ),
    'Repère le mot « renouveler » : il veut dire remplacer.',
  ),
  guide(
    choisir(
      'Pourquoi dit-on que le pétrole est un combustible fossile ?',
      'Il vient de matière organique, issue d’êtres vivants, transformée sous terre',
      [
        ['Il se reforme en quelques jours', 'Sa formation prend des temps géologiques.'],
        ['Il est produit par le vent', 'Le vent ne fabrique aucun pétrole.'],
        ['Il vient de l’eau de pluie', 'Le pétrole est une huile issue d’êtres vivants anciens.'],
      ],
      'Cherche l’origine de cette huile.',
      'Pense à l’origine : cette huile s’est formée à partir d’êtres vivants anciens.',
    ),
    'Pense à ce qui a formé cette huile.',
  ),
  guide(
    choisir(
      'Le niveau d’une nappe d’eau souterraine reste stable malgré les prélèvements. Que peut-on dire ?',
      'Elle est utilisée comme une ressource renouvelable',
      [
        ['Elle est un combustible fossile', 'L’eau n’est pas un combustible.'],
        ['Elle est en train de s’épuiser', 'Un niveau stable ne montre aucun épuisement.'],
        ['Personne ne peut l’utiliser', 'Le texte dit qu’on prélève de l’eau.'],
      ],
      'Regarde ce que devient le niveau.',
      'Observe : le niveau ne baisse pas, car l’eau revient assez vite.',
    ),
    'Observe le niveau : baisse-t-il ?',
  ),
  guide(
    choisir(
      'Que désigne la surexploitation d’une ressource ?',
      'Une exploitation excessive de cette ressource',
      [
        ['Une protection de la ressource', 'Protéger, c’est l’inverse d’en prendre trop.'],
        ['Une exploitation qui la laisse se reconstituer', 'Cela décrit une exploitation durable.'],
        ['Le recyclage d’un déchet', 'Recycler, c’est traiter un déchet pour le réutiliser.'],
      ],
      'Observe le début du mot : « sur » veut dire trop.',
      'Observe le mot : « sur » signale qu’on exploite trop.',
    ),
    'Observe les deux parties du mot.',
  ),
  guide(
    associer(
      'Associe chaque ressource à sa description',
      [
        ['Le charbon', 'une roche issue de débris végétaux anciens'],
        ['L’énergie solaire', 'une énergie renouvelable'],
        ['Une nappe souterraine', 'une grande étendue d’eau sous terre'],
      ],
      'Commence par la ressource que tu connais le mieux.',
      'Compare l’origine de chaque ressource : végétaux, Soleil ou eau.',
    ),
    'Lis les trois descriptions avant de relier.',
  ),
  guide(
    associer(
      'Associe chaque mot à sa description',
      [
        ['Un gisement', 'une accumulation exploitable dans le sous-sol'],
        ['Un stock de poissons', 'la partie exploitable d’une population'],
        ['Un déchet recyclé', 'une matière qui redevient une ressource'],
      ],
      'Sépare ce qui est sous terre, dans l’eau et à la poubelle.',
      'Cherche où se trouve chaque chose : sous terre, en mer ou dans les déchets.',
    ),
    'Repère le lieu de chaque mot.',
  ),
  guide(
    choisir(
      'Des bouteilles triées sont transformées en nouveaux objets. Que deviennent ces déchets ?',
      'Une ressource',
      [
        ['Un combustible fossile', 'Un combustible fossile se forme sous terre pendant très longtemps.'],
        ['Un gisement de pétrole', 'Un gisement de pétrole est naturel et se trouve dans le sous-sol.'],
        ['Une pollution lumineuse', 'La pollution lumineuse vient d’un éclairage excessif.'],
      ],
      'Demande-toi si on peut de nouveau s’en servir.',
      'Remarque que l’objet sert de nouveau, donc il n’est plus perdu.',
    ),
    'Suis l’objet : il est de nouveau utilisé.',
  ),
];

const NIVEAU3: readonly Modele[] = [
  guide(
    ecrire(
      'Écris l’adjectif qui qualifie une ressource qui revient au moins aussi vite qu’on la prend.',
      [...variantes('renouvelable', 'une ressource'), 'renouvelables'],
      [
        ['fossile', 'Un combustible fossile met des temps géologiques à se former.'],
        ['inépuisable', 'Cette ressource peut manquer si on la prend trop vite.'],
        ['durable', 'Durable qualifie plutôt la façon de gérer : cherche l’idée de « se renouveler ».'],
      ],
      'Cherche un mot de la famille de « nouveau ».',
      'Pense au verbe « renouveler » : la ressource est remplacée au fil du temps.',
    ),
    'Repère l’idée : la ressource revient.',
  ),
  guide(
    ecrire(
      'Le pétrole vient d’êtres vivants anciens. Écris l’adjectif qui manque : « un combustible … ».',
      [...variantes('fossile', 'un combustible'), 'fossiles'],
      [
        ['renouvelable', 'Il ne se reforme pas assez vite pour être renouvelable.'],
        ['solaire', 'L’énergie solaire arrive du Soleil, pas du sous-sol.'],
      ],
      'Le même mot désigne la trace d’un être vivant gardée dans la roche.',
      'Rappelle-toi le nom des traces d’êtres vivants dans les roches.',
    ),
    'Pense à l’origine : des êtres vivants très anciens.',
  ),
  guide(
    ecrire(
      'Des bateaux prennent beaucoup trop de poissons d’une même population. Écris le nom de cette exploitation excessive.',
      [...variantes('surexploitation', 'la', 'une'), ...variantes('surpêche', 'la', 'une')],
      [
        ['pêche', 'La pêche n’est pas forcément excessive : précise qu’on prend trop.'],
        ['pollution', 'Prendre trop de poissons n’est pas verser un produit nuisible.'],
      ],
      'Le mot commence par le petit mot qui veut dire « trop ».',
      'Ajoute au mot de départ le préfixe qui indique l’excès.',
    ),
    'Repère le problème : on prend trop.',
  ),
  guide(
    completer(
      'Complète avec les mots qui disent si la ressource se reforme assez vite ou non.',
      [
        'Le charbon, très long à se former, est un combustible ',
        '. Le bois d’une forêt qui repousse assez vite est une ressource ',
        '.',
      ],
      [
        ['fossile', 'non renouvelable', 'non-renouvelable'],
        ['renouvelable', 'durable'],
      ],
      'Oppose ce qui se forme très lentement à ce qui repousse.',
      'Compare les durées : des âges géologiques pour l’un, quelques années pour l’autre.',
    ),
    'Lis chaque phrase et pense à la durée de formation.',
  ),
  guide(
    ranger(
      'Range les étapes qui mènent des végétaux au charbon utilisé.',
      [
        'Des végétaux meurent',
        'Leurs débris sont enfouis',
        'Ils deviennent du charbon au cours des âges géologiques',
        'On extrait ce charbon d’un gisement',
      ],
      'Commence par les plantes vivantes qui meurent.',
      'Suis le temps : la mort, l’enfouissement, la transformation, puis l’extraction.',
    ),
    'Cherche la première étape.',
  ),
  guide(
    ranger(
      'Une forêt est exploitée de façon durable. Range les étapes, à partir de la première coupe.',
      [
        'On coupe des arbres adultes',
        'On replante de jeunes arbres',
        'Les jeunes arbres grandissent',
        'On récolte de nouveau du bois',
      ],
      'Commence par la première récolte.',
      'Suis le cycle : couper, replanter, laisser grandir, récolter.',
    ),
    'Imagine la forêt année après année.',
  ),
  guide(
    ranger(
      'Dans une mer imaginée, on pêche trop. Range les conséquences.',
      [
        'La pêche prend plus de poissons qu’il n’en arrive',
        'Le nombre de poissons diminue',
        'Les filets remontent presque vides',
      ],
      'Cherche la cause avant les effets.',
      'Pars de la pêche excessive, puis regarde la population et les filets.',
    ),
    'Trouve ce qui déclenche tout.',
  ),
];

const NIVEAU4: readonly Modele[] = [
  guide(
    ecrire(
      'Écris l’adjectif qui qualifie les activités relevant de la pêche.',
      [...variantes('halieutique'), 'halieutiques'],
      [
        ['aquatique', 'Aquatique veut dire lié à l’eau, pas à la pêche.'],
        ['agricole', 'Agricole concerne la culture et l’élevage.'],
      ],
      'C’est un mot savant, utilisé avec « ressources » pour les poissons.',
      'Rappelle-toi l’expression du programme pour les ressources de la pêche.',
    ),
    'Cherche un mot savant lié à la mer.',
  ),
  guide(
    ecrire(
      'Une accumulation exploitable de charbon dans le sous-sol porte un nom. Écris-le.',
      [...variantes('gisement', 'un', 'le'), ...variantes('filon', 'un', 'le'), ...variantes('veine', 'une', 'la')],
      [
        ['nappe', 'Une nappe désigne une grande étendue d’eau ou de liquide.'],
        ['carrière', 'Une carrière est le lieu creusé pour extraire, pas l’accumulation.'],
      ],
      'Le mot sert aussi pour le pétrole ou les minerais.',
      'Pense au mot employé pour les réserves naturelles du sous-sol.',
    ),
    'Cherche le nom d’une accumulation naturelle.',
  ),
  guide(
    ecrire(
      'Les biologistes suivent la partie exploitable d’une population de poissons. Écris son nom en un mot.',
      [...variantes('stock', 'le', 'un'), 'stock de poissons', 'stock halieutique'],
      [
        ['gisement', 'Un gisement se trouve dans le sous-sol.'],
        ['banc', 'Un banc est un groupe de poissons qui nagent ensemble.'],
      ],
      'Un magasin utilise ce même mot pour ce qu’il garde en réserve.',
      'Rappelle-toi le mot qui désigne aussi une réserve de marchandises.',
    ),
    'Pense à une réserve que l’on gère.',
  ),
  guide(
    completer(
      'Complète l’expression utilisée pour gérer les ressources.',
      ['Le développement ', ' répond aux besoins d’aujourd’hui sans priver les générations futures.'],
      [['durable', 'soutenable']],
      'Demande-toi si l’on pourra continuer ainsi très longtemps.',
      'Relie cette idée au temps long : les enfants de demain.',
    ),
    'Pense aux générations suivantes.',
  ),
  guide(
    associer(
      'Associe chaque mot à sa définition',
      [
        ['Renouvelable', 'se reconstitue ou arrive régulièrement'],
        ['Fossile', 'formé sous terre à partir d’êtres vivants anciens'],
        ['Surexploitation', 'exploitation excessive'],
        ['Gisement', 'accumulation exploitable du sous-sol'],
        ['Halieutique', 'qui concerne la pêche'],
      ],
      'Commence par les mots dont tu es sûr.',
      'Compare chaque mot à son sens : durée, origine, excès, lieu ou activité.',
    ),
    'Lis les cinq définitions avant de relier.',
  ),
  guide(
    associer(
      'Associe chaque ressource à sa description',
      [
        ['Le bois', 'se renouvelle si les arbres repoussent'],
        ['Le pétrole', 'huile venue de matière organique transformée'],
        ['Le charbon', 'roche venue de débris végétaux'],
        ['L’eau d’une nappe', 'réserve liquide accumulée sous terre'],
        ['Les poissons', 'population prélevée par la pêche'],
      ],
      'Repère d’abord les solides, les liquides et les êtres vivants.',
      'Trie les descriptions : huile, roche, eau, arbres ou animaux.',
    ),
    'Observe la nature de chaque ressource.',
  ),
  guide(
    ranger(
      'Une région décide de mieux gérer son eau. Range les étapes d’une démarche logique.',
      [
        'Mesurer l’eau disponible et l’eau prélevée',
        'Constater que le niveau de la nappe baisse',
        'Décider de réduire les prélèvements',
        'Mesurer de nouveau pour vérifier l’effet',
      ],
      'On mesure avant de décider.',
      'Suis l’ordre : mesurer, constater, agir, puis vérifier.',
    ),
    'Cherche ce qu’il faut savoir en premier.',
  ),
];

const nappe = (apport: number, prelevement: number) => [
  'Relevé d’une nappe d’eau (inventé).',
  `En un an, la pluie apporte ${apport} unités d’eau à la nappe.`,
  `Le village et les champs en prélèvent ${prelevement} unités.`,
  'Le niveau de la nappe baisse.',
];

const PORT = [
  'Carnet d’un port (inventé).',
  'Années 1 à 4 : les bateaux rapportent environ 90 tonnes de poissons par an.',
  'Les biologistes comptent environ 40 tonnes de jeunes poissons arrivés dans la zone par an.',
  'Année 5 : avec autant de bateaux, la pêche ne rapporte plus que 50 tonnes.',
];

const FORET = [
  'Deux parcelles de forêt (inventées).',
  'Parcelle A : chaque année, on coupe moins de bois que les arbres n’en produisent.',
  'Parcelle B : on coupe tous les arbres et on ne replante rien.',
];

const NIVEAU5: readonly Modele[] = [
  (rng) =>
    surDocument(
      'Le port',
      PORT,
      guide(
        choisir(
          'Lis le carnet du port. Choisis l’explication la plus solide de la baisse.',
          'La pêche prélève plus que ce qui arrive : la population est surexploitée',
          [
            [
              'Les poissons sont renouvelables, donc la pêche ne peut pas les faire diminuer',
              'Une ressource renouvelable peut diminuer si on la prend plus vite qu’elle ne revient.',
            ],
            [
              'Les poissons ne se renouvellent pas, comme le charbon',
              'De jeunes poissons arrivent chaque année : la ressource se renouvelle, mais pas assez vite ici.',
            ],
            [
              'Les bateaux sont sortis moins nombreux la cinquième année',
              'Le carnet indique qu’il y a autant de bateaux.',
            ],
          ],
          'Compare ce que les bateaux prennent et ce qui arrive chaque année.',
          'Compare les tonnes pêchées aux tonnes de jeunes poissons arrivés.',
        ),
        'Relève les prises et les arrivées de jeunes poissons.',
      )(rng),
    ),
  (rng) =>
    surDocument(
      'Le port',
      PORT,
      guide(
        ranger(
          'Lis le carnet du port. Range l’explication de la baisse, puis une réaction utile.',
          [
            'Les prises dépassent l’arrivée des jeunes poissons',
            'La population de poissons diminue',
            'La pêche rapporte moins avec autant de bateaux',
            'Le port décide de prélever beaucoup moins',
            'La population a la possibilité de se reconstituer',
          ],
          'La décision vient après le constat.',
          'Suis l’histoire : excès, baisse, constat, décision, effet attendu.',
        ),
        'Commence par comparer les prises et les arrivées.',
      )(rng),
    ),
  (rng) => {
    const apport = rng.pick([30, 40, 45]);
    const prelevement = apport + rng.pick([10, 15, 20]);
    return surDocument(
      'La nappe',
      nappe(apport, prelevement),
      guide(
        () =>
          ecart(
            `Calcule de combien d’unités il faut au moins réduire le prélèvement annuel (${prelevement} unités) pour qu’il ne dépasse plus l’apport.`,
            prelevement,
            apport,
            'Compare ce qui sort et ce qui entre.',
            'Compare : si l’on prend plus qu’il n’arrive, le niveau baisse.',
          ),
        'Relève l’apport et le prélèvement dans le document.',
      )(rng),
    );
  },
  (rng) => {
    const apport = rng.pick([30, 40, 45]);
    return surDocument(
      'La nappe',
      nappe(apport, apport + rng.pick([10, 15, 20])),
      guide(
        completer(
          'Complète le bilan de la nappe avec les mots du chapitre.',
          ['La nappe reçoit ', ' d’eau qu’on n’en prélève : on ne peut donc pas parler de développement ', '.'],
          [['moins'], ['durable', 'soutenable']],
          'Compare les deux nombres, puis pense à l’avenir.',
          'Demande-toi si le village pourra continuer ainsi pendant longtemps.',
        ),
        'Compare l’apport et le prélèvement.',
      )(rng),
    );
  },
  (rng) =>
    surDocument(
      'La forêt',
      FORET,
      guide(
        choisir(
          'Lis le document. Choisis la parcelle gérée comme une ressource renouvelable, avec la bonne raison.',
          'La parcelle A, car les arbres produisent plus de bois qu’on n’en coupe',
          [
            ['La parcelle B, car on y récolte plus de bois', 'Tout couper sans replanter empêche le renouvellement.'],
            ['Les deux, car le bois repousse toujours seul', 'Rien ne garantit la repousse sur la parcelle B.'],
            ['La parcelle A, car on n’y coupe aucun arbre', 'Le document dit qu’on coupe du bois sur A.'],
          ],
          'Compare ce qu’on prend et ce qui repousse.',
          'Compare : sur A, la repousse compense ce que l’on coupe.',
        ),
        'Lis les deux parcelles, une par une.',
      )(rng),
    ),
  (rng) =>
    surDocument(
      'La forêt',
      FORET,
      guide(
        ranger(
          'La commune veut de nouveau récolter du bois sur la parcelle B. Range un plan durable.',
          [
            'On plante de jeunes arbres sur la parcelle B',
            'Les jeunes arbres grandissent',
            'On coupe moins de bois que ces arbres n’en produisent',
            'La parcelle continue de fournir du bois au fil des années',
          ],
          'Il faut des arbres avant de récolter.',
          'Suis le temps : planter, attendre, récolter avec mesure, durer.',
        ),
        'Observe ce qui manque sur la parcelle B.',
      )(rng),
    ),
];

export const ressources: Skill = {
  id: 'v4-ressources',
  title: 'Les ressources naturelles',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'savais-tu',
      text: 'Le charbon est une roche née de débris de plantes, au cours des âges géologiques.',
      source: 'academie-charbon',
      citation:
        'Le charbon est une roche fossile résultant de la carbonisation de débris végétaux au cours des âges géologiques.',
    },
    {
      type: 'usage',
      text: 'En France, l’eau est gérée bassin par bassin, selon les lignes de partage des eaux.',
      source: 'ecologie-gestion-eau',
      citation:
        'En France, les ressources en eau sont gérées par bassin hydrographique, délimités par les lignes de partage des eaux superficielles.',
    },
  ],
  lesson: {
    memo: [
      'Une ressource **renouvelable** peut servir sans s’épuiser si elle se reconstitue assez vite, comme le bois bien géré.',
      'Le pétrole et le charbon sont **fossiles** : ils se forment extrêmement lentement sous terre.',
      'Prendre trop, par exemple des ressources **halieutiques** (liées à la pêche), c’est la **surexploitation**.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « L’exploitation de quelques ressources naturelles par l’être humain […] pour ses besoins en nourriture et ses activités quotidiennes ».`,
    sources: [
      PROGRAMME,
      'geoconfluences-ressource',
      'academie-renouvelable',
      'academie-fossile',
      'academie-petrole',
      'academie-charbon',
      'geoconfluences-petrole',
      'academie-gisement',
      'academie-halieutique',
      'geoconfluences-stock-halieutique',
      'cnrtl-surexploitation',
      'ecologie-gestion-eau',
      'geoconfluences-irrigation',
      'geoconfluences-developpement-durable',
      'geoconfluences-recyclage',
      'academie-reboiser',
    ],
  },
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
