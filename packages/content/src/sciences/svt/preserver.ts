import type { Skill } from '../../types.ts';
import { guide } from './action-kit.ts';
import { PROGRAMME } from './donnees.ts';
import { associer, choisir, completer, ecrire, generer, ranger, surDocument, type Modele } from './nutrition-kit.ts';
import { variantes } from './terre-kit.ts';

// ——— Préserver et restaurer : aires protégées, continuités écologiques, choix individuels et collectifs ———

const NIVEAU1: readonly Modele[] = [
  guide(
    choisir(
      'Choisis l’action qui préserve un milieu naturel.',
      'Créer une réserve naturelle',
      [
        ['Jeter des déchets dans un étang', 'Les déchets souillent le milieu.'],
        ['Bétonner toute une prairie', 'Le béton détruit le milieu de vie.'],
      ],
      'Cherche une action qui protège la nature.',
      'Remarque que ses règles mettent la nature à l’abri.',
    ),
    'Cherche ce qui protège.',
  ),
  guide(
    choisir(
      'Choisis le geste qui économise l’eau.',
      'Fermer le robinet pendant le brossage des dents',
      [
        ['Laisser couler l’eau toute la nuit', 'L’eau serait gaspillée.'],
        ['Arroser le trottoir', 'L’eau ne sert à rien sur un trottoir.'],
      ],
      'Cherche le geste qui évite de gaspiller.',
      'Compare : robinet fermé, aucune eau ne part pour rien.',
    ),
    'Demande-toi quel geste utilise moins d’eau.',
  ),
  guide(
    choisir(
      'Choisis l’aménagement qui aide un animal à franchir une route.',
      'Un passage à faune',
      [
        ['Un parking', 'Un parking sert aux véhicules.'],
        ['Un panneau publicitaire', 'Un panneau ne permet pas de traverser.'],
      ],
      'Cherche un chemin prévu pour les animaux.',
      'Remarque que l’animal passe sans croiser les voitures.',
    ),
    'Imagine un animal devant la route.',
  ),
  guide(
    choisir(
      'Choisis le geste qui rend les épluchures utiles au sol.',
      'Les mettre au compost',
      [
        ['Les jeter dans la rivière', 'La rivière serait souillée.'],
        ['Les enfermer dans un sac plastique', 'Le sac empêche le retour au sol.'],
      ],
      'Cherche un geste qui fait revenir la matière au sol.',
      'Suis la matière : dans le compost, elle se transforme puis retourne au sol.',
    ),
    'Suis les épluchures jusqu’au sol.',
  ),
  guide(
    choisir(
      'Choisis l’action qui remet des arbres sur un terrain déboisé.',
      'Le reboisement',
      [
        ['La déforestation', 'La déforestation retire les arbres.'],
        ['Le bétonnage', 'Le béton empêche les arbres de pousser.'],
      ],
      'Compare ce que chaque action fait aux arbres.',
      'Observe le mot : « re » veut dire de nouveau.',
    ),
    'Observe le terrain sans arbres.',
  ),
  guide(
    choisir(
      'Choisis un lieu où la nature est protégée.',
      'Un parc national',
      [
        ['Un centre commercial', 'Il accueille des magasins.'],
        ['Une autoroute', 'Une route sépare souvent les milieux naturels.'],
      ],
      'Cherche un grand espace dédié à la nature.',
      'Remarque que ce lieu a des règles pour protéger la nature.',
    ),
    'Imagine un lieu avec des règles pour la nature.',
  ),
];

const NIVEAU2: readonly Modele[] = [
  guide(
    choisir(
      'Que désigne un corridor écologique ?',
      'Un milieu étroit qui permet aux animaux de passer entre deux habitats',
      [
        ['Un grand habitat où une espèce passe toute sa vie', 'Le corridor sert surtout au passage entre habitats.'],
        ['Une route réservée aux voitures', 'Une route coupe souvent les déplacements des animaux.'],
        ['Une clôture qui isole une forêt', 'Une clôture bloque les passages.'],
      ],
      'Pense à un couloir entre deux pièces.',
      'Imagine un couloir : l’animal l’emprunte pour changer d’habitat.',
    ),
    'Cherche l’idée de déplacement.',
  ),
  guide(
    choisir(
      'À quoi sert la trame verte et bleue ?',
      'À préserver et restaurer des continuités écologiques',
      [
        ['À construire de nouvelles autoroutes', 'Les routes fragmentent les milieux.'],
        ['À peindre les villes en vert et en bleu', 'Les couleurs désignent des milieux naturels.'],
        ['À empêcher les animaux de circuler', 'Elle vise au contraire à faciliter la circulation.'],
      ],
      'Pense aux animaux qui doivent se déplacer.',
      'Remarque que des milieux reliés laissent les êtres vivants circuler.',
    ),
    'Cherche l’idée de lien entre les milieux.',
  ),
  guide(
    associer(
      'Associe chaque expression à sa description',
      [
        ['Trame verte', 'les milieux naturels terrestres'],
        ['Trame bleue', 'les réseaux aquatiques et humides'],
        ['Corridor écologique', 'un passage entre deux habitats'],
      ],
      'Une couleur évoque la terre, l’autre l’eau.',
      'Associe chaque couleur à un type de milieu, puis cherche le passage.',
    ),
    'Pense aux couleurs de la nature.',
  ),
  guide(
    choisir(
      'Un marais borde un village. Choisis un service qu’il rend.',
      'Il aide à épurer l’eau et à limiter les inondations',
      [
        ['Il rend le sol imperméable', 'Un sol imperméable n’absorbe pas l’eau.'],
        ['Il augmente toujours les crues', 'Les milieux humides atténuent les crues.'],
        [
          'Il fait couler l’eau plus vite vers les maisons',
          'Un milieu humide atténue les crues au lieu de les accélérer.',
        ],
      ],
      'Pense à ce que devient la pluie dans un milieu humide.',
      'Suis l’eau : le marais en garde une partie et ses plantes l’épurent.',
    ),
    'Suis l’eau dans le marais.',
  ),
  guide(
    choisir(
      'Choisis une cause de la disparition d’espèces liée aux activités humaines.',
      'La destruction des milieux naturels',
      [
        ['La création de réserves naturelles', 'Les réserves protègent les espèces.'],
        ['La replantation de haies', 'Replanter des haies aide la biodiversité.'],
        ['Le maintien d’un corridor écologique', 'Un corridor aide les espèces à circuler.'],
      ],
      'Cherche ce qui retire un lieu de vie.',
      'Remarque qu’une espèce privée de son milieu perd son lieu de vie.',
    ),
    'Demande-toi quelle action nuit aux habitats.',
  ),
  guide(
    associer(
      'Associe chaque aménagement à son rôle',
      [
        ['Passe à poissons', 'aider à franchir un barrage'],
        ['Passage à faune', 'aider à franchir une route'],
        ['Réserve naturelle', 'protéger un espace naturel'],
      ],
      'Cherche l’animal ou le lieu concerné.',
      'Compare les obstacles : barrage, route, ou espace à protéger.',
    ),
    'Lis chaque rôle avant de choisir.',
  ),
  guide(
    choisir(
      'Que suit la Liste rouge de l’Union internationale pour la conservation de la nature ?',
      'L’état des espèces menacées dans le monde',
      [
        [
          'La liste des aires protégées du monde',
          'Une aire protégée est un lieu : cette liste suit des êtres vivants.',
        ],
        ['Le nombre de parcs nationaux de chaque pays', 'Elle ne compte pas les parcs.'],
        ['Les espèces introduites hors de leur territoire', 'Elle suit le risque de disparition des espèces.'],
      ],
      'Pense aux animaux et aux plantes en danger.',
      'Relie la couleur d’alerte aux êtres vivants en danger.',
    ),
    'Cherche le sujet de la conservation.',
  ),
];

const NIVEAU3: readonly Modele[] = [
  guide(
    ecrire(
      'Écris le verbe qui signifie planter de nouveau des arbres sur un terrain déboisé.',
      [...variantes('reboiser'), 'replanter'],
      [
        ['déboiser', 'Déboiser, c’est retirer les arbres.'],
        ['bétonner', 'Bétonner empêche les arbres de pousser.'],
      ],
      'Le verbe commence par un préfixe de répétition.',
      'Ajoute au verbe qui contient « bois » un préfixe signifiant « de nouveau ».',
    ),
    'Repère l’action : remettre des arbres.',
  ),
  guide(
    completer(
      'Complète l’expression.',
      ['Les animaux passent d’un habitat à un autre par un ', ' écologique.'],
      [['corridor', 'couloir', 'passage']],
      'Dans un bâtiment, ce mot désigne un passage étroit.',
      'Imagine un passage long et étroit entre deux pièces.',
    ),
    'Cherche un mot qui désigne un passage.',
  ),
  guide(
    completer(
      'Complète avec les deux couleurs de la trame.',
      ['La trame ', ' concerne les milieux terrestres ; la trame ', ' concerne les rivières et les zones humides.'],
      [['verte'], ['bleue']],
      'Pense à la couleur des prairies, puis à celle de l’eau sur une carte.',
      'Relie la terre à une couleur végétale et l’eau à sa couleur sur les cartes.',
    ),
    'Observe le milieu cité dans chaque phrase.',
  ),
  guide(
    ranger(
      'Une route coupe une forêt. Range les étapes d’une réparation.',
      [
        'La route sépare la forêt en deux parties',
        'Les animaux traversent difficilement',
        'On construit un passage à faune',
        'Les animaux peuvent de nouveau circuler',
      ],
      'Le problème vient avant la solution.',
      'Suis l’histoire : obstacle, difficulté, aménagement, résultat.',
    ),
    'Cherche l’origine du problème.',
  ),
  guide(
    ecrire(
      'Écris le nom du procédé qui transforme, dans un bac au jardin, des épluchures en apport pour le sol.',
      [
        ...variantes('compostage', 'le', 'un'),
        ...variantes('compost', 'le', 'un'),
        ...variantes('lombricompostage', 'le', 'un'),
      ],
      [
        ['incinération', 'L’incinération brûle les déchets.'],
        ['décharge', 'La décharge entasse les déchets.'],
      ],
      'Les épluchures s’y décomposent peu à peu.',
      'Pense au bac où les restes de cuisine se transforment.',
    ),
    'Suis les épluchures jusqu’au bac.',
  ),
  guide(
    ranger(
      'Range le trajet des restes de légumes bien triés.',
      [
        'On trie les épluchures',
        'On les place dans un composteur',
        'Elles se transforment',
        'On remet la matière obtenue au sol',
      ],
      'Le tri vient en premier.',
      'Suis les restes : tri, composteur, transformation, retour au sol.',
    ),
    'Imagine le geste après le repas.',
  ),
  guide(
    ranger(
      'Un terrain déboisé est restauré. Range les étapes.',
      [
        'Le terrain a perdu ses arbres',
        'On plante de jeunes arbres',
        'Les arbres grandissent',
        'Le milieu boisé se reconstitue',
      ],
      'Commence par l’état de départ.',
      'Suis le temps : perte, plantation, croissance, retour de la forêt.',
    ),
    'Cherche l’état du terrain au début.',
  ),
];

const NIVEAU4: readonly Modele[] = [
  guide(
    completer(
      'Complète la phrase sur les parcs nationaux et les réserves naturelles.',
      ['Un parc national et une réserve naturelle sont des aires ', ' : la nature y est mise à l’abri.'],
      [
        ['protégé', 'préservé', 'réglementé', 'encadré', 'géré'].flatMap((mot) =>
          [`${mot}es`, `${mot}e`, `${mot}s`, mot].flatMap((forme) => variantes(forme)),
        ),
      ],
      'L’adjectif vient d’un verbe qui signifie défendre contre un danger.',
      'Pense au verbe qui indique qu’on met la nature à l’abri.',
    ),
    'Rappelle-toi le point commun de ces lieux.',
  ),
  guide(
    completer(
      'Complète la phrase sur la trame verte et bleue.',
      ['Les ', ' de biodiversité sont reliés les uns aux autres par des corridors écologiques.'],
      [['réservoirs', 'reservoirs']],
      'Ce mot désigne aussi un récipient où l’on garde un liquide.',
      'Imagine les grandes zones qui gardent beaucoup d’espèces.',
    ),
    'Cherche le nom des zones reliées.',
  ),
  guide(
    ecrire(
      'L’Union internationale pour la conservation de la nature suit les espèces menacées. Écris le nom de sa liste.',
      [...variantes('Liste rouge', 'la'), 'rouge', 'liste rouge mondiale', 'la liste rouge mondiale'],
      [['liste verte', 'Pense à la couleur qui signale un danger.']],
      'Le nom contient la couleur qui signale souvent un danger.',
      'Relie les espèces menacées à une couleur d’alerte.',
    ),
    'Repère le sujet de cette liste : le danger de disparition.',
  ),
  guide(
    associer(
      'Associe chaque mot à sa description',
      [
        ['Trame verte', 'milieux terrestres'],
        ['Trame bleue', 'rivières et zones humides'],
        ['Corridor écologique', 'passage entre deux habitats'],
        ['Réservoir de biodiversité', 'zone riche reliée aux autres'],
        ['Aire protégée', 'parc national ou réserve naturelle'],
      ],
      'Commence par les deux couleurs.',
      'Sépare la terre, l’eau, le passage, la zone riche et le lieu réglementé.',
    ),
    'Repère les paires les plus sûres.',
  ),
  guide(
    associer(
      'Associe chaque problème à une solution',
      [
        ['Route qui coupe une forêt', 'passage à faune'],
        ['Barrage qui bloque des poissons', 'passe à poissons'],
        ['Terrain déboisé', 'reboisement'],
        ['Restes de cuisine à la poubelle', 'compostage'],
        ['Projecteurs allumés pour rien la nuit', 'extinction de l’éclairage'],
      ],
      'Trouve la solution adaptée à chaque obstacle ou gaspillage.',
      'Lis chaque problème, puis cherche ce qui agit sur sa cause.',
    ),
    'Examine chaque problème un par un.',
  ),
  guide(
    ranger(
      'Range ces actions de l’échelle la plus petite à la plus grande.',
      [
        'Un élève trie ses restes de repas',
        'Une commune organise une collecte',
        'La France fixe des objectifs nationaux',
        'Des pays négocient des objectifs ensemble',
      ],
      'Pense au nombre de personnes concernées.',
      'Compare une personne, une commune, un pays, puis plusieurs pays.',
    ),
    'Repère qui agit dans chaque action.',
  ),
  guide(
    ecrire(
      'Une commune veut relier deux haies par une bande d’arbustes pour les animaux. Écris le nom de ce passage.',
      [
        ...variantes('corridor', 'un', 'le'),
        ...variantes('corridor écologique', 'un', 'le'),
        ...variantes('couloir', 'un', 'le'),
        'couloir écologique',
        ...variantes('passage', 'un', 'le'),
        'passage écologique',
      ],
      [
        ['réservoir', 'Un réservoir est la zone reliée, pas le passage.'],
        ['barrage', 'Un barrage bloque au lieu de relier.'],
      ],
      'Il sert à se déplacer entre deux habitats.',
      'Pense au mot qui désigne un passage étroit.',
    ),
    'Cherche ce que fait la bande d’arbustes.',
  ),
];

const BOIS = [
  'Projet communal (inventé).',
  'Une route nouvelle doit passer entre le bois des Aulnes et une mare.',
  'Chaque printemps, des grenouilles quittent le bois pour pondre dans la mare.',
  'La commune doit choisir un aménagement.',
];

const MARAIS = [
  'Projet près d’un village (inventé).',
  'Un marais reçoit l’eau de pluie en amont des maisons.',
  'Un projet propose de le combler puis de le bétonner.',
];

const FOSSE = [
  'Autre projet près du village (inventé).',
  'Un marais reçoit l’eau de pluie en amont des maisons.',
  'Lors d’un gros orage, il garde une partie de cette eau pendant plusieurs jours.',
  'Le projet : combler le marais et creuser un fossé droit vers la rivière.',
];

const cantine = (avant: number, apres: number) => [
  'Carnet d’une cantine (inventé).',
  `Avant la campagne contre le gaspillage : ${avant} kilogrammes de restes par jour, jetés à la poubelle.`,
  `Après la campagne : ${apres} kilogrammes par jour.`,
  'Ces restes sont maintenant mis dans un composteur.',
];

const documentCantine = (rng: Parameters<Modele>[0], question: Modele) => {
  const avant = rng.pick([30, 35, 40]);
  return surDocument('La cantine', cantine(avant, avant - rng.pick([8, 12, 14])), question(rng));
};

const NIVEAU5: readonly Modele[] = [
  (rng) =>
    surDocument(
      'La route et la mare',
      BOIS,
      guide(
        choisir(
          'Étudie le projet. Choisis l’aménagement qui protège le trajet des grenouilles, avec sa raison.',
          'Un passage sous la route, sur leur trajet, car il relie le bois et la mare',
          [
            [
              'Un passage sous la route, loin de leur trajet, car tout passage convient',
              'Un passage placé loin du trajet risque de ne pas être emprunté.',
            ],
            [
              'Un ramassage des grenouilles écrasées, car la route restera propre',
              'Cette action vient après les dégâts et ne relie pas les deux milieux.',
            ],
            [
              'Une réserve dans le bois seul, car les grenouilles y seront protégées',
              'Les grenouilles doivent aussi atteindre la mare pour pondre.',
            ],
          ],
          'Les grenouilles doivent atteindre la mare.',
          'Compare chaque proposition avec le trajet du printemps.',
        ),
        'Repère le trajet que la route coupe.',
      )(rng),
    ),
  (rng) =>
    surDocument(
      'La route et la mare',
      BOIS,
      guide(
        ranger(
          'Imagine la route construite sans passage. Range les conséquences possibles.',
          [
            'La route sépare le bois de la mare',
            'Les grenouilles atteignent difficilement la mare',
            'Moins de grenouilles peuvent s’y reproduire',
            'Leur population risque de diminuer',
          ],
          'La séparation vient en premier.',
          'Suis le trajet des grenouilles, puis la reproduction.',
        ),
        'Relis ce que font les grenouilles au printemps.',
      )(rng),
    ),
  (rng) =>
    surDocument(
      'Le marais',
      MARAIS,
      guide(
        ranger(
          'Étudie le projet. Range les conséquences possibles près des maisons.',
          [
            'Le marais est bétonné',
            'Le sol n’absorbe plus la pluie à cet endroit',
            'Davantage d’eau ruisselle',
            'Le risque d’inondation augmente',
          ],
          'Pars du chantier, puis suis l’eau.',
          'Suis l’eau de pluie, du sol jusqu’aux maisons.',
        ),
        'Observe le rôle du marais avant le chantier.',
      )(rng),
    ),
  (rng) =>
    surDocument(
      'Le marais et le fossé',
      FOSSE,
      guide(
        choisir(
          'Étudie le projet. Choisis la critique la plus complète.',
          'L’eau ne serait plus retenue ni épurée par le marais avant d’aller plus loin',
          [
            [
              'Le fossé rend le même service, car il éloigne l’eau plus vite',
              'Envoyer l’eau plus vite ne la retient pas : le risque peut se déplacer en aval.',
            ],
            [
              'Le seul problème est la perte d’un beau paysage',
              'Cette réponse oublie ce que le marais fait pour l’eau.',
            ],
            [
              'Il suffit de nettoyer les maisons après chaque inondation',
              'Cette action traite les dégâts, pas leur cause.',
            ],
          ],
          'Compare ce que font le marais et le fossé avec l’eau.',
          'Pense aux deux services d’un milieu humide pour l’eau.',
        ),
        'Repère ce que fait le marais lors d’un orage.',
      )(rng),
    ),
  (rng) =>
    documentCantine(
      rng,
      guide(
        associer(
          'Étudie le carnet. Relie chaque constat à ce qu’il montre',
          [
            ['Les restes pèsent moins après la campagne', 'moins de nourriture gaspillée'],
            ['Les restes vont au composteur', 'de la matière peut retourner au sol'],
            ['Il reste des restes chaque jour', 'le gaspillage n’a pas disparu'],
          ],
          'Sépare la quantité jetée et le devenir des restes.',
          'Demande-toi ce que chaque observation prouve, et rien de plus.',
        ),
        'Compare les lignes avant et après la campagne.',
      ),
    ),
  (rng) =>
    documentCantine(
      rng,
      guide(
        choisir(
          'Un élève dit : « Avec le composteur, gaspiller n’est plus un problème. » Choisis la bonne réponse.',
          'Non : éviter les restes agit sur la cause, le compost traite ce qui reste',
          [
            [
              'Oui : le composteur a fait baisser la quantité de restes',
              'Le composteur reçoit des restes déjà produits : c’est la campagne qui visait leur quantité.',
            ],
            [
              'Oui : un repas composté vaut un repas mangé',
              'Le compost rend de la matière au sol, mais le repas n’a nourri personne.',
            ],
            [
              'Non : le compost est aussi inutile que la poubelle',
              'Le compostage fait retourner de la matière au sol.',
            ],
          ],
          'Distingue réduire les restes et traiter les restes.',
          'Cherche à quel moment agit la campagne, puis le composteur.',
        ),
        'Lis le carnet jusqu’à la dernière ligne.',
      ),
    ),
];

export const preserver: Skill = {
  id: 'v4-preserver',
  title: 'Préserver l’environnement',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'usage',
      text: 'La trame verte et bleue vise à laisser animaux et plantes circuler entre les milieux.',
      source: 'ecologie-trame-verte',
      citation:
        'vise à préserver et à restaurer un réseau de continuités écologiques pour que les espèces animales et végétales puissent circuler, s’alimenter, se reproduire, se reposer',
    },
    {
      type: 'metier',
      text: 'Une union internationale suit les espèces menacées dans le monde avec sa Liste rouge.',
      source: 'ecologie-biodiversite',
      citation:
        'L’Union internationale pour la conservation de la nature (UICN) suit l’état de la biodiversité dans le monde, avec la Liste rouge mondiale des espèces menacées.',
    },
  ],
  lesson: {
    memo: [
      'Les **aires protégées**, comme les parcs nationaux, aident à garder des milieux et leurs espèces.',
      'Un **corridor écologique** relie deux habitats : dans la trame verte et bleue, les animaux circulent mieux.',
      'Préserver se fait seul et à plusieurs : trier, composter, **reboiser** ou aménager un passage.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « Comprendre les responsabilités individuelle et collective en matière de préservation des ressources de la planète ».`,
    sources: [
      PROGRAMME,
      'geoconfluences-preservation',
      'ecologie-biodiversite',
      'ecologie-trame-verte',
      'geoconfluences-corridor-ecologique',
      'academie-reboiser',
      'ecologie-biodechets',
    ],
  },
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
