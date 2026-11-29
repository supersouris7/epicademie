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
      'Retiens que polluer, c’est souiller un milieu avec des produits ou des déchets.',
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
      'Retiens que des fumées industrielles peuvent polluer l’air.',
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
      'Retiens qu’un éclairage excessif trouble la nuit.',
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
      'Retiens que des déchets souillent un milieu naturel.',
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
      'Retiens que le bruit excessif est aussi une pollution.',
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
      'Retiens que des produits en excès peuvent contaminer le sol.',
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
      'Retiens qu’un polluant a un effet nocif sur les organismes vivants.',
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
      'Retiens que ces sels nourrissent les plantes aquatiques, qui prolifèrent.',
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
      'Retiens que l’excès de lumière perturbe la biodiversité.',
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
      'Retiens que l’eau acide abîme les coquilles et les récifs coralliens.',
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
      'Retiens que les métaux lourds comptent parmi les polluants.',
    ),
    'Cherche ce qui contamine.',
  ),
];

const NIVEAU3: readonly Modele[] = [
  guide(
    ecrire(
      'Écris le nom d’une substance qui contamine un milieu et nuit aux êtres vivants.',
      [...variantes('polluant', 'un', 'le'), 'polluants', 'des polluants'],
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
        ['plantes', 'algues'],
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
      'Il contient un mot grec qui parle de nourriture.',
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
      [...variantes('insecticide', 'un', 'l’'), 'insecticides', 'pesticide', 'un pesticide'],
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

const lac = (avant: number, apres: number) => [
  'Enquête autour d’un lac (inventée).',
  'Au printemps, beaucoup d’engrais est répandu sur les champs voisins, puis il pleut fort.',
  'Ensuite, l’eau devient verte : les plantes aquatiques envahissent le lac.',
  `Le dioxygène mesuré passe de ${avant} à ${apres} milligrammes par litre.`,
];

const mesuresLac = (rng: Parameters<Modele>[0]) => {
  const avant = rng.pick([8, 9, 10]);
  return { avant, apres: avant - rng.pick([4, 5, 6]) };
};

const ZONE = [
  'Zone d’activité (inventée).',
  'De puissants projecteurs restent allumés toute la nuit près d’un bois.',
  'Les bâtiments ferment à 20 heures.',
  'Un naturaliste observe que des animaux nocturnes ont changé leurs trajets.',
];

const PARKINGS = [
  'Deux parkings (inventés).',
  'Parking A : le sol est entièrement bétonné.',
  'Parking B : le sol garde de la terre et de l’herbe.',
  'Après la même forte pluie, l’eau ruisselle et s’accumule sur le parking A.',
];

const NIVEAU5: readonly Modele[] = [
  (rng) => {
    const m = mesuresLac(rng);
    return surDocument(
      'Le lac',
      lac(m.avant, m.apres),
      guide(
        ranger(
          'Étudie l’enquête. Range la suite des causes et des effets.',
          [
            'De l’engrais est répandu sur les champs',
            'La pluie en entraîne une partie vers le lac',
            'Les plantes aquatiques envahissent le lac',
            'La mesure du dioxygène baisse',
          ],
          'Le champ vient avant le lac.',
          'Suis le trajet de l’engrais, puis les changements dans l’eau.',
        ),
        'Repère l’ordre des événements dans le document.',
      )(rng),
    );
  },
  (rng) => {
    const m = mesuresLac(rng);
    return surDocument(
      'Le lac',
      lac(m.avant, m.apres),
      guide(
        () =>
          ecart(
            'Calcule la baisse du dioxygène mesuré dans le lac, en milligrammes par litre.',
            m.avant,
            m.apres,
            'Cherche les deux mesures dans la dernière ligne.',
            'Retiens qu’une baisse se calcule en soustrayant la fin du début.',
          ),
        'Lis la mesure de départ et la mesure finale.',
      )(rng),
    );
  },
  (rng) => {
    const m = mesuresLac(rng);
    return surDocument(
      'Le lac',
      lac(m.avant, m.apres),
      guide(
        choisir(
          'Étudie l’enquête. Choisis l’action qui agit sur la cause.',
          'Réduire les engrais répandus près du lac',
          [
            ['Verser des nitrates pour nourrir les poissons', 'Ajouter ces sels aggrave le phénomène.'],
            ['Couper les plantes sans changer les épandages', 'La cause resterait : les plantes reviendraient.'],
            ['Éclairer le lac pendant la nuit', 'L’éclairage n’agit pas sur les sels apportés.'],
          ],
          'Remonte au tout début de l’histoire.',
          'Compare une action sur la cause et une action sur les effets.',
        ),
        'Cherche d’où viennent les sels.',
      )(rng),
    );
  },
  (rng) =>
    surDocument(
      'La nuit près du bois',
      ZONE,
      guide(
        ranger(
          'Étudie la situation. Range ce qui s’est passé, de la fermeture à l’effet sur la faune.',
          [
            'Les bâtiments ferment à 20 heures',
            'Les projecteurs restent pourtant allumés',
            'Les abords du bois restent éclairés dans la nuit',
            'Des animaux nocturnes changent leurs trajets',
          ],
          'Commence par l’heure indiquée.',
          'Suis les faits : horaire, éclairage, milieu, puis animaux.',
        ),
        'Relis les phrases du document.',
      )(rng),
    ),
  (rng) =>
    surDocument(
      'La nuit près du bois',
      ZONE,
      guide(
        choisir(
          'Étudie la situation. Choisis la mesure qui réduit la nuisance sans fermer la zone.',
          'Éteindre les projecteurs après la fermeture des bâtiments',
          [
            ['Ajouter des projecteurs dans le bois', 'Cela augmente l’excès de lumière.'],
            ['Remplacer le bois par un parking', 'On détruirait le milieu au lieu de le protéger.'],
            ['Allumer plus tôt le soir', 'La durée d’éclairage augmenterait.'],
          ],
          'La zone n’est plus utilisée après 20 heures.',
          'Compare la durée d’éclairage avec l’horaire de fermeture.',
        ),
        'Repère à quelle heure la lumière devient inutile.',
      )(rng),
    ),
  (rng) =>
    surDocument(
      'Après la pluie',
      PARKINGS,
      guide(
        choisir(
          'Compare les deux parkings. Choisis l’explication.',
          'Le sol bétonné n’absorbe pas l’eau de pluie',
          [
            ['La pluie tombe seulement sur le parking A', 'Le document dit que la pluie est la même.'],
            ['L’herbe fabrique de l’eau sur le parking B', 'L’eau vient de la pluie, pas de l’herbe.'],
            ['Le béton attire les nuages', 'Aucun sol n’attire la pluie.'],
          ],
          'Observe ce qui différencie les deux sols.',
          'Relie la nature du sol au trajet de l’eau.',
        ),
        'Compare les deux sols ligne par ligne.',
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
