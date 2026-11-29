import type { Skill } from '../../types.ts';
import { guide } from './action-kit.ts';
import { PROGRAMME } from './donnees.ts';
import { associer, choisir, completer, ecrire, generer, ranger, surDocument, type Modele } from './nutrition-kit.ts';
import { variantes } from './terre-kit.ts';

// ——— Pollutions de l’air, de l’eau, des sols et de la nuit : causes et effets sur les écosystèmes ———

const NIVEAU1: readonly Modele[] = [
  guide(
    choisir(
      'Choisis la situation qui pollue une rivière.',
      'Une usine y rejette des produits toxiques',
      [
        ['Un poisson y nage', 'Un poisson fait partie des êtres vivants du milieu.'],
        ['Un héron y pêche', 'Le héron est un habitant du milieu, il ne le souille pas.'],
      ],
      'Cherche ce qui salit l’eau.',
      'Remarque que ces produits salissent l’eau et nuisent à ses habitants.',
    ),
    'Cherche une action humaine qui abîme l’eau.',
  ),
  guide(
    choisir(
      'Choisis la situation qui pollue l’air.',
      'Une industrie chimique rejette ses fumées',
      [
        ['Le vent fait bouger les feuilles', 'Le vent déplace l’air, il ne le souille pas.'],
        ['La rosée mouille l’herbe', 'La rosée est de l’eau déposée sur les plantes.'],
      ],
      'Cherche des fumées venues d’une activité humaine.',
      'Observe que ces fumées ajoutent à l’air des substances nuisibles.',
    ),
    'Observe ce qui part dans l’air.',
  ),
  guide(
    choisir(
      'Choisis la situation de pollution lumineuse.',
      'Des projecteurs très forts éclairent la campagne toute la nuit',
      [
        ['La Lune éclaire un champ', 'La Lune est une source naturelle, sans activité humaine.'],
        ['Une luciole brille dans l’herbe', 'La luciole produit une lueur naturelle.'],
      ],
      'Cherche un excès de lumière fabriqué par les humains.',
      'Remarque que cette lumière en trop change l’obscurité normale de la nuit.',
    ),
    'Repère la lumière en trop.',
  ),
  guide(
    choisir(
      'Choisis ce qui pollue une plage.',
      'Une bouteille en plastique abandonnée',
      [
        ['Un coquillage', 'Un coquillage fait partie du milieu naturel.'],
        ['Une algue vivante', 'Une algue est un être vivant du milieu.'],
      ],
      'Cherche un déchet laissé par une personne.',
      'Observe que cet objet vient des humains et salit le milieu.',
    ),
    'Trouve l’objet jeté.',
  ),
  guide(
    choisir(
      'Choisis la situation de pollution sonore.',
      'Un moteur très bruyant tourne près des maisons',
      [
        ['Un papillon se pose sur une fleur', 'Un papillon ne fait pas de bruit gênant.'],
        ['Une personne lit en silence', 'Le silence n’est pas une nuisance.'],
      ],
      'Cherche un bruit qui gêne.',
      'Remarque que ce bruit gêne les êtres vivants autour de lui.',
    ),
    'Écoute la situation en pensée : où est le bruit ?',
  ),
  guide(
    choisir(
      'Choisis ce qui peut polluer le sol d’un champ.',
      'Des produits chimiques répandus en trop grande quantité',
      [
        ['Une feuille morte', 'La feuille morte se décompose naturellement.'],
        ['Un ver de terre', 'Le ver de terre est un habitant utile du sol.'],
      ],
      'Cherche un produit apporté par les humains, en excès.',
      'Observe que l’excès reste dans la terre et peut la contaminer.',
    ),
    'Repère ce qui ne vient pas de la nature.',
  ),
];

const NIVEAU2: readonly Modele[] = [
  guide(
    choisir(
      'Quel est l’effet d’un polluant sur un milieu ?',
      'Il contamine le milieu et nuit à des êtres vivants',
      [
        ['Il nourrit tous les êtres vivants sans danger', 'Un polluant a un effet nocif.'],
        ['Il nettoie toujours l’eau', 'Un polluant dégrade le milieu au lieu de le nettoyer.'],
        ['Il agit seulement sur les roches', 'Un polluant touche les êtres vivants.'],
      ],
      'Pense au sens du verbe « polluer » : salir.',
      'Pense au dommage : un polluant contamine, donc il nuit aux êtres vivants.',
    ),
    'Cherche l’idée de dommage.',
  ),
  guide(
    choisir(
      'Beaucoup de nitrates arrivent dans un lac. Choisis la première conséquence.',
      'Les plantes aquatiques se multiplient fortement',
      [
        ['L’eau reçoit beaucoup plus de dioxygène en continu', 'La suite du phénomène fait chuter le dioxygène.'],
        ['Le lac devient salé comme la mer', 'Ces sels nourrissent des plantes, ils ne changent pas le lac en mer.'],
        ['Rien ne change, car les nitrates sont invisibles', 'Un produit invisible peut agir sur le milieu.'],
      ],
      'Les nitrates sont des sels qui nourrissent les végétaux.',
      'Remarque que les plantes se servent de ces sels pour grandir.',
    ),
    'Demande-toi qui profite des nitrates.',
  ),
  guide(
    choisir(
      'Des projecteurs éclairent un bois toute la nuit. Choisis un effet possible sur la faune.',
      'Les migrations ou la reproduction peuvent être perturbées',
      [
        ['Aucun effet, la lumière ne touche pas les animaux', 'La lumière artificielle perturbe des animaux.'],
        ['Tous les animaux se reproduisent mieux', 'L’excès d’éclairage perturbe les cycles de reproduction.'],
        ['La nuit devient plus sombre', 'Les projecteurs rendent la nuit moins sombre.'],
      ],
      'Pense aux animaux qui se déplacent la nuit.',
      'Observe que des animaux se repèrent grâce à l’obscurité.',
    ),
    'Imagine un animal nocturne.',
  ),
  guide(
    choisir(
      'L’océan absorbe du carbone de l’air et devient plus acide. Choisis les êtres vivants fragilisés.',
      'Les animaux marins à coquille calcaire',
      [
        ['Les oiseaux des montagnes', 'Ils ne vivent pas dans l’eau de mer.'],
        ['Les arbres d’une forêt', 'La forêt n’est pas plongée dans l’océan.'],
        ['Les vers de terre d’un jardin', 'Ils vivent dans le sol, pas en mer.'],
      ],
      'Cherche des êtres marins avec une partie dure.',
      'Remarque qu’une eau plus acide gêne la construction des parties calcaires.',
    ),
    'Cherche qui vit dans l’océan.',
  ),
  guide(
    associer(
      'Associe chaque pollution à un exemple',
      [
        ['Pollution de l’air', 'des fumées d’industrie'],
        ['Pollution lumineuse', 'un éclairage excessif la nuit'],
        ['Pollution de l’eau', 'des nitrates dans une rivière'],
      ],
      'Cherche le milieu ou la nuisance de chaque exemple.',
      'Compare ce qui est touché : l’air, la nuit ou l’eau.',
    ),
    'Repère le milieu de chaque exemple.',
  ),
  guide(
    associer(
      'Associe chaque cause à son effet',
      [
        ['Nitrates en excès', 'des plantes aquatiques qui prolifèrent'],
        ['Éclairage nocturne excessif', 'des migrations perturbées'],
        ['Océan plus acide', 'des récifs coralliens fragilisés'],
      ],
      'Relie ce qui se passe dans l’eau douce, la nuit et la mer.',
      'Pars de chaque cause et suis son effet sur les êtres vivants.',
    ),
    'Commence par la cause la plus connue.',
  ),
  guide(
    choisir(
      'Choisis un polluant.',
      'Un métal lourd rejeté dans une rivière',
      [
        ['Le dioxygène dissous', 'Le dioxygène est nécessaire à la respiration des poissons.'],
        ['Une goutte de rosée', 'La rosée est de l’eau, sans effet nocif.'],
        ['Une feuille qui tombe', 'La feuille se décompose naturellement.'],
      ],
      'Cherche une matière qui nuit aux êtres vivants.',
      'Observe que ce métal contamine l’eau et nuit à ses habitants.',
    ),
    'Cherche ce qui contamine.',
  ),
];

const NIVEAU3: readonly Modele[] = [
  guide(
    ecrire(
      'Écris le nom d’une substance qui contamine un milieu et nuit aux êtres vivants.',
      [
        ...variantes('polluant', 'un', 'le'),
        ...variantes('polluants', 'des', 'les'),
        ...variantes('contaminant', 'un', 'le'),
        ...variantes('contaminants', 'des', 'les'),
      ],
      [
        ['nutriment', 'Un nutriment sert à nourrir un être vivant.'],
        ['déchet', 'Un déchet est un reste jeté : on cherche le nom de ce qui contamine.'],
      ],
      'Ce nom vient du verbe qui signifie salir un milieu.',
      'Pars du verbe « polluer » pour former le nom.',
    ),
    'Cherche un nom proche de « pollution ».',
  ),
  guide(
    completer(
      'Complète la suite des effets dans un lac.',
      ['Les nitrates en excès font proliférer les ', ' aquatiques, puis le ', ' dissous dans l’eau diminue.'],
      [
        ['plantes', 'algues', 'végétaux', 'vegetaux'],
        ['dioxygène', 'dioxygene', 'oxygène', 'oxygene'],
      ],
      'Pense d’abord à des végétaux, puis au gaz que respirent les poissons.',
      'Suis l’ordre : des végétaux se multiplient, puis un gaz manque.',
    ),
    'Lis la phrase en pensant au lac vert.',
  ),
  guide(
    ranger(
      'Range les étapes qui mènent d’un champ à un lac abîmé.',
      [
        'Trop d’engrais est répandu sur un champ',
        'La pluie entraîne une partie de l’engrais vers un lac',
        'Les nitrates enrichissent l’eau du lac',
        'Les plantes aquatiques prolifèrent',
        'Le dioxygène de l’eau diminue',
      ],
      'Commence sur la terre, puis suis l’eau.',
      'Pars du champ, suis le trajet de l’eau, puis les effets dans le lac.',
    ),
    'Cherche le point de départ.',
  ),
  guide(
    ecrire(
      'Un éclairage excessif trouble la nuit. Écris l’adjectif qui qualifie cette pollution.',
      [...variantes('lumineuse', 'pollution'), 'lumineux'],
      [
        ['sonore', 'Sonore concerne le bruit.'],
        ['atmosphérique', 'Atmosphérique concerne l’air.'],
      ],
      'Cet adjectif parle de la clarté.',
      'Pars du mot « lumière » pour former un adjectif.',
    ),
    'Repère ce qui est en excès : la clarté.',
  ),
  guide(
    ranger(
      'Range les étapes d’une pollution la nuit dans un bois.',
      [
        'On allume de puissants projecteurs',
        'La nuit n’est plus obscure autour du bois',
        'Des animaux nocturnes sont gênés dans leurs déplacements',
      ],
      'Pars de l’action des humains.',
      'Suis la cause, puis le changement du milieu, puis l’effet sur les animaux.',
    ),
    'Trouve l’action humaine.',
  ),
  guide(
    completer(
      'Complète les deux phrases sur les milieux pollués.',
      ['Les fumées d’une usine polluent l’', ' que nous respirons. Des nitrates polluent l’', ' de la rivière.'],
      [['air', 'atmosphère', 'atmosphere'], ['eau']],
      'Observe où partent les fumées et où coulent les rivières.',
      'Repère le milieu touché dans chaque phrase.',
    ),
    'Lis chaque phrase et cherche le milieu.',
  ),
  guide(
    ranger(
      'Range les étapes de l’acidification d’un océan.',
      [
        'L’océan absorbe du carbone de l’air',
        'L’eau de mer devient plus acide',
        'Les récifs coralliens sont fragilisés',
      ],
      'Le carbone vient d’abord de l’air.',
      'Suis le carbone : de l’air à la mer, puis son effet sur le vivant.',
    ),
    'Cherche ce qui entre dans l’océan.',
  ),
];

const NIVEAU4: readonly Modele[] = [
  guide(
    ecrire(
      'Un lac reçoit trop de nitrates et de phosphates, des plantes prolifèrent, puis le dioxygène manque. Écris le nom du phénomène.',
      [...variantes('eutrophisation', 'l’', 'une')],
      [
        ['érosion', 'L’érosion use les sols et les roches.'],
        ['évaporation', 'L’évaporation transforme de l’eau liquide en vapeur.'],
      ],
      'C’est le mot savant du mémo pour un lac trop enrichi.',
      'Rappelle-toi le mot savant pour un milieu aquatique trop enrichi.',
    ),
    'Relie les trois indices : sels, plantes, manque de gaz.',
  ),
  guide(
    ecrire(
      'Avec les phosphates, d’autres sels apportés en excès font proliférer les plantes aquatiques. Écris leur nom.',
      [...variantes('nitrates', 'les', 'des'), 'nitrate'],
      [
        ['pesticides', 'Les pesticides servent à lutter contre des organismes jugés nuisibles.'],
        ['métaux', 'Les métaux lourds sont des polluants, mais ce ne sont pas ces sels nutritifs.'],
      ],
      'Les intrants agricoles peuvent en apporter dans l’eau.',
      'Pense aux sels cités avec les engrais quand une eau est polluée.',
    ),
    'Cherche des sels qui nourrissent les végétaux.',
  ),
  guide(
    ecrire(
      'Dans un lac trop enrichi en sels nutritifs, un gaz dissous vient à manquer. Écris son nom.',
      [...variantes('dioxygène', 'le', 'du'), ...variantes('oxygène', 'l’', 'de l’')],
      [
        ['dioxyde de carbone', 'Ce gaz n’est pas celui que les poissons prennent pour respirer.'],
        ['azote', 'L’azote n’est pas le gaz dont le manque étouffe les poissons.'],
      ],
      'Les poissons en ont besoin pour respirer.',
      'Cherche le gaz utilisé par la respiration.',
    ),
    'Pense à ce qu’il faut pour respirer.',
  ),
  guide(
    associer(
      'Associe chaque pollution à sa source',
      [
        ['Pollution de l’air', 'des fumées d’industrie'],
        ['Pollution de l’eau', 'des rejets de nitrates'],
        ['Pollution lumineuse', 'des projecteurs allumés la nuit'],
        ['Pollution sonore', 'un moteur très bruyant'],
        ['Pollution du sol', 'des produits chimiques accumulés dans la terre'],
      ],
      'Repère le mot qui indique le milieu ou la nuisance.',
      'Compare l’air, l’eau, la nuit, le bruit et la terre.',
    ),
    'Commence par les paires évidentes.',
  ),
  guide(
    associer(
      'Associe chaque cause à son effet sur le milieu',
      [
        ['Nitrates en excès', 'prolifération de plantes aquatiques'],
        ['Éclairage nocturne', 'relations entre proies et prédateurs modifiées'],
        ['Océan plus acide', 'coquilles calcaires fragilisées'],
        ['Insecticides', 'chaîne alimentaire touchée par la disparition d’insectes'],
        ['Sol recouvert de béton', 'eau de pluie qui n’est plus absorbée'],
      ],
      'Pars des causes que tu connais le mieux.',
      'Suis chaque cause jusqu’à son effet concret.',
    ),
    'Élimine les paires sûres en premier.',
  ),
  guide(
    ranger(
      'Un insecticide est répandu près d’un étang. Range une suite d’effets sur la chaîne alimentaire.',
      [
        'L’insecticide atteint le milieu',
        'Des insectes meurent',
        'Les animaux qui mangent ces insectes trouvent moins de proies',
        'Leur nombre risque de diminuer',
      ],
      'La chaîne est touchée à la base avant le haut.',
      'Suis la chaîne : le produit, les insectes, puis leurs mangeurs.',
    ),
    'Cherche qui est touché en premier.',
  ),
  guide(
    ecrire(
      'Un champ reçoit des produits contre les insectes. Écris le nom d’un produit qui détruit les insectes.',
      [
        ...variantes('insecticide', 'un', 'l’'),
        ...variantes('insecticides', 'des', 'les'),
        ...variantes('pesticide', 'un', 'le'),
        ...variantes('pesticides', 'des', 'les'),
      ],
      [
        ['herbicide', 'Un herbicide détruit les mauvaises herbes.'],
        ['engrais', 'Un engrais sert à fertiliser la terre.'],
      ],
      'Le mot se termine par « -cide », qui veut dire tuer.',
      'Ajoute à la cible le suffixe qui signifie « tuer ».',
    ),
    'Repère la cible du produit.',
  ),
];

const lac = (nitrates: number, avant: number, apres: number) => [
  'Enquête autour d’un lac (inventée).',
  `Mars : ${nitrates} milligrammes de nitrates par litre, eau claire.`,
  `Mars : ${avant} milligrammes de dioxygène par litre.`,
  'Avril : engrais répandu sur les champs voisins, puis fortes pluies.',
  `Juin : ${nitrates * 4} milligrammes de nitrates par litre, eau verte de plantes.`,
  `Juin : ${apres} milligrammes de dioxygène par litre.`,
];

const documentLac = (rng: Parameters<Modele>[0], question: Modele) => {
  const avant = rng.pick([8, 9, 10]);
  const apres = avant - rng.pick([4, 5, 6]);
  return surDocument('Le lac', lac(rng.pick([5, 6, 8]), avant, apres), question(rng));
};

const ZONE = [
  'Zone d’activité (inventée).',
  'Les bâtiments ferment à 20 heures.',
  'De puissants projecteurs restent allumés jusqu’au matin près d’un bois.',
  'Près de ce bois : 4 chauves-souris comptées par soir.',
  'Près d’un bois voisin resté sombre : 15 chauves-souris par soir.',
];

const PARKINGS = [
  'Deux parkings au-dessus d’une rivière (inventés).',
  'Parking A : sol entièrement bétonné. Parking B : sol de terre et d’herbe.',
  'Des traces d’huile de moteur sont visibles sur les deux.',
  'Une heure après la même pluie : grandes flaques et eau qui coule sur A, presque rien sur B.',
];

const NIVEAU5: readonly Modele[] = [
  (rng) =>
    documentLac(
      rng,
      guide(
        choisir(
          'Étudie les relevés. Choisis la conclusion qui explique la baisse du dioxygène.',
          'Des sels venus des champs ont fait proliférer les plantes, puis le dioxygène a chuté',
          [
            [
              'La baisse du dioxygène a fait monter les nitrates, puis pousser les plantes',
              'Les nitrates arrivent après la pluie sur l’engrais : ils nourrissent d’abord les plantes.',
            ],
            [
              'La pluie a chassé le dioxygène : les plantes n’y sont pour rien',
              'Les nitrates et les plantes ont augmenté : la pluie a surtout transporté l’engrais.',
            ],
            [
              'Plus de plantes donne toujours plus de dioxygène, donc la mesure est fausse',
              'Quand les plantes prolifèrent à l’excès, le dioxygène de l’eau peut chuter.',
            ],
          ],
          'Compare les relevés de mars et de juin.',
          'Relie les nitrates, les plantes et le gaz dissous, dans cet ordre.',
        ),
        'Repère tout ce qui a changé entre mars et juin.',
      ),
    ),
  (rng) =>
    documentLac(
      rng,
      guide(
        associer(
          'Étudie les relevés. Relie chaque observation à son rôle dans la pollution',
          [
            ['Fortes pluies après l’épandage', 'transport des sels vers le lac'],
            ['Nitrates en hausse', 'excès de sels nutritifs dans l’eau'],
            ['Eau verte', 'prolifération des plantes aquatiques'],
            ['Dioxygène en baisse', 'danger pour la respiration des poissons'],
          ],
          'Suis le trajet depuis le champ jusqu’aux poissons.',
          'Distingue le transport, la cause, puis les effets dans le lac.',
        ),
        'Repère chaque observation dans les relevés.',
      ),
    ),
  (rng) =>
    documentLac(
      rng,
      guide(
        choisir(
          'Étudie les relevés. Choisis l’action qui agit sur la cause.',
          'Réduire les engrais qui rejoignent le lac',
          [
            [
              'Faucher les plantes chaque été sans changer les épandages',
              'Cette action agit sur un effet : les sels continuent d’arriver.',
            ],
            [
              'Ajouter de l’air dans le lac sans changer les épandages',
              'Cette action agit sur le manque de gaz, pas sur son origine.',
            ],
            [
              'Répandre l’engrais juste avant les grosses pluies',
              'La pluie entraînerait alors davantage d’engrais vers le lac.',
            ],
          ],
          'Remonte au tout début de l’enchaînement.',
          'Compare une action sur la cause et une action sur les effets.',
        ),
        'Cherche d’où viennent les sels.',
      ),
    ),
  (rng) =>
    surDocument(
      'La nuit près du bois',
      ZONE,
      guide(
        choisir(
          'Compare les deux bois. Choisis la conclusion la mieux appuyée par le document.',
          'L’éclairage artificiel est une cause probable de la différence observée',
          [
            [
              'Le départ des chauves-souris a fait allumer les projecteurs',
              'Les projecteurs sont une action humaine : leur allumage ne dépend pas des animaux.',
            ],
            [
              'La fermeture des bâtiments suffit à expliquer la différence',
              'Après la fermeture, c’est la lumière restée allumée qui change la nuit près du bois.',
            ],
            [
              'La lumière n’agit pas sur la faune, car des chauves-souris restent près du bois éclairé',
              'Une perturbation peut réduire un nombre sans faire disparaître tous les animaux.',
            ],
          ],
          'Cherche ce qui distingue les deux bois.',
          'Compare les deux comptages, puis la différence d’éclairage.',
        ),
        'Lis les deux comptages de chauves-souris.',
      )(rng),
    ),
  (rng) =>
    surDocument(
      'La nuit près du bois',
      ZONE,
      guide(
        choisir(
          'Étudie la situation. Choisis la mesure qui agit sur la cause sans fermer la zone.',
          'Éteindre les projecteurs après la fermeture des bâtiments',
          [
            [
              'Installer des abris dans le bois et garder les projecteurs allumés',
              'Cette mesure ne réduit pas la lumière qui perturbe la nuit.',
            ],
            [
              'Éteindre les projecteurs le jour et les garder toute la nuit',
              'La nuit près du bois resterait aussi éclairée.',
            ],
            [
              'Allumer les projecteurs seulement de minuit au matin',
              'Ils éclaireraient encore le bois quand les bâtiments sont fermés.',
            ],
          ],
          'La zone n’est plus utilisée après 20 heures.',
          'Compare les heures d’éclairage avec l’horaire de fermeture.',
        ),
        'Repère à partir de quand la lumière devient inutile.',
      )(rng),
    ),
  (rng) =>
    surDocument(
      'Après la pluie',
      PARKINGS,
      guide(
        choisir(
          'Compare les parkings. Lequel risque le plus de polluer la rivière, et pourquoi ?',
          'Le A : l’eau qui coule sur le béton peut entraîner l’huile vers la rivière',
          [
            [
              'Le B : l’eau entre dans le sol, donc elle coule plus vite en surface',
              'L’eau absorbée par le sol ne coule plus en surface.',
            ],
            [
              'Les deux pareil, car les deux portent des traces d’huile',
              'La source est présente des deux côtés, mais le transport par l’eau diffère.',
            ],
            [
              'Aucun, car l’huile reste toujours là où elle est tombée',
              'L’eau qui coule peut déplacer un polluant jusqu’à un autre milieu.',
            ],
          ],
          'Observe ce que devient l’eau sur chaque sol.',
          'Relie la nature du sol au trajet de l’eau, puis à celui de l’huile.',
        ),
        'Compare les deux sols après la pluie.',
      )(rng),
    ),
];

export const pollutions: Skill = {
  id: 'v4-pollutions',
  title: 'Les pollutions',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'savais-tu',
      text: 'Trop d’éclairage la nuit peut perturber les migrations et la reproduction d’animaux.',
      source: 'ecologie-pollution-lumineuse',
      citation:
        'Les conséquences de l’excès d’éclairage artificiel ne se limitent pas à la privation de l’observation du ciel étoilé. Elles sont aussi une source de perturbations pour la biodiversité (modification du système proie-prédateur, perturbation des cycles de reproduction, des migrations…)',
    },
    {
      type: 'metier',
      text: 'La pollution lumineuse gêne les astronomes quand ils observent le ciel.',
      source: 'academie-pollution',
      citation:
        "Pollution lumineuse, émission excessive de lumière due aux activités humaines, qui, en modifiant l'obscurité normale de la nuit, gêne les astronomes dans leurs observations",
    },
  ],
  lesson: {
    memo: [
      'Un **polluant** contamine un milieu et nuit aux êtres vivants : air, eau, sol, mais aussi nuit trop éclairée.',
      'Trop de nitrates dans un lac provoque l’**eutrophisation** : les plantes prolifèrent, puis le dioxygène manque.',
      'Pour comprendre une **pollution**, cherche sa source, le milieu touché et l’effet sur les êtres vivants.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « Expliquer comment une activité humaine peut modifier l’organisation et le fonctionnement des écosystèmes ».`,
    sources: [
      PROGRAMME,
      'academie-pollution',
      'academie-polluant',
      'geoconfluences-pollution',
      'geoconfluences-eutrophisation',
      'ecologie-pollution-lumineuse',
      'ecologie-biodiversite',
      'ecologie-artificialisation',
      'geoconfluences-intrants',
      'academie-insecticide',
    ],
  },
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
