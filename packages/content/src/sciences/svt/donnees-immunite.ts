/**
 * Faits du chapitre « Immunité » (3e, lot sv-3e-03). Chaque fait cite son identifiant de source (registre
 * `sources.ts`) et la citation exacte du texte consulté (programme du cycle 4, dictionnaire de l’Académie française
 * publié par le CNRTL, Trésor de la langue française informatisé, dossiers de l’Inserm). Les patients, les
 * microbes, les relevés et les courriers des exercices sont inventés : ils illustrent ces faits, ils ne sont pas des faits.
 */
import { PROGRAMME, type Fait } from './donnees.ts';

const f = (id: string, source: string, citation: string): Fait => ({ id, source, citation });

export const MICROBE = 'academie-microbe';
export const BACTERIE = 'academie-bacterie';
export const PATHOGENE = 'academie-pathogene';
export const VIRUS = 'cnrtl-virus';
export const MICROBIOTE = 'inserm-microbiote';
export const NOSOCOMIALES = 'inserm-nosocomiales';
export const HYGIENE = 'academie-hygiene';
export const ANTISEPTIQUE = 'cnrtl-antiseptique';
export const ANTIGENE = 'academie-antigene';
export const ANTICORPS = 'academie-anticorps';
export const PHAGOCYTOSE = 'cnrtl-phagocytose';
export const VACCINS = 'inserm-vaccins';
export const VACCIN = 'cnrtl-vaccin';
export const RESISTANCE = 'inserm-resistance-antibiotiques';
export const ANTIBIOTIQUE = 'cnrtl-antibiotique';

export const FAITS_IMMUNITE: readonly Fait[] = [
  // Programme.
  f('programme-microbien', PROGRAMME, 'Relier le monde microbien hébergé par notre organisme et son fonctionnement.'),
  f(
    'programme-bacterien',
    PROGRAMME,
    'Ubiquité, diversité et évolution du monde bactérien (dont la résistance aux antibiotiques).',
  ),
  f(
    'programme-reactions',
    PROGRAMME,
    'Expliquer les réactions qui permettent à l’organisme de se préserver des micro-organismes pathogènes.',
  ),
  f('programme-immunitaires', PROGRAMME, 'Réactions immunitaires.'),
  f(
    'programme-prevention',
    PROGRAMME,
    'Mesures d’hygiène, vaccination, action des antiseptiques et des antibiotiques.',
  ),
  // Micro-organismes.
  f('microbe-definition', MICROBE, 'Microorganisme.'),
  f(
    'bacterie-definition',
    BACTERIE,
    'Microorganisme unicellulaire et procaryote, se multipliant habituellement par scission.',
  ),
  f(
    'bacterie-non-pathogene',
    BACTERIE,
    'Des bactéries non pathogènes existent chez l’homme sain et dans le milieu extérieur.',
  ),
  f('pathogene-definition', PATHOGENE, 'Qui produit ou est de nature à produire une maladie.'),
  f(
    'virus-definition',
    VIRUS,
    'Microorganisme infectieux, invisible au microscope optique, traversant les filtres qui arrêtent habituellement les bactéries',
  ),
  f(
    'virus-acide-nucleique',
    VIRUS,
    'il ne possède qu’un seul type d’acide nucléique ARN ou ADN, lequel modifie le patrimoine génétique de la cellule infectée',
  ),
  f(
    'microbiote-definition',
    MICROBIOTE,
    'Un microbiote est l’ensemble des micro-organismes – bactéries, virus, parasites et champignons non pathogènes, dits commensaux – qui vivent dans un environnement spécifique.',
  ),
  f(
    'microbiote-lieux',
    MICROBIOTE,
    'Dans l’organisme, il existe différents microbiotes : au niveau de la peau, de la bouche, du vagin, des poumons…',
  ),
  f(
    'microbiote-immunite',
    MICROBIOTE,
    'Le microbiote intestinal participe d’ailleurs pleinement au fonctionnement du système immunitaire intestinal',
  ),
  f('germes-mains', NOSOCOMIALES, 'La transmission des germes à l’hôpital est principalement manuportée.'),
  f(
    'hygiene-mains',
    NOSOCOMIALES,
    'L’hygiène des mains par friction hydro-alcoolique est donc une mesure essentielle de prévention',
  ),
  f(
    'hygiene-definition',
    HYGIENE,
    'Hygiène publique, ensemble des moyens mis en œuvre par les pouvoirs publics pour prévenir les maladies infectieuses et lutter contre leur propagation.',
  ),
  f('hygiene-vaccination', HYGIENE, 'La vaccination est une mesure d’hygiène publique.'),
  f(
    'antiseptique-definition',
    ANTISEPTIQUE,
    'agent chimique, thérapeutique qui, soit à la surface, soit à l’intérieur d’un organisme vivant, peut s’opposer au développement ou même à la survivance des ferments putrides, des germes pathogènes',
  ),
  // Défenses de l’organisme.
  f('antigene-definition', ANTIGENE, 'Substance provoquant la formation d’anticorps spécifiques.'),
  f(
    'anticorps-definition',
    ANTICORPS,
    'Substance élaborée par l’organisme pour répondre à l’action d’un corps généralement étranger, nommé Antigène.',
  ),
  f(
    'phagocytose-definition',
    PHAGOCYTOSE,
    'Processus d’englobement et de digestion par une cellule de particules solides ou d’autres cellules qu’elle trouve dans son milieu',
  ),
  f(
    'phagocytose-metchnikov',
    PHAGOCYTOSE,
    'La phagocytose, mécanisme cellulaire de lutte contre les germes pathogènes, fut découverte par E. Metchnikov en 1882',
  ),
  f(
    'macrophage-definition',
    VACCINS,
    'Cellule du système immunitaire chargée d’absorber et de digérer les corps étrangers.',
  ),
  f(
    'reponse-lente',
    VACCINS,
    'La seconde, qui dépend de l’activation de la première, est plus lente à se mettre en marche.',
  ),
  f(
    'reponse-innee',
    VACCINS,
    'L’une est dite « innée » : elle est locale et rapide, mais elle n’est pas spécifique de l’agent infectieux à éliminer.',
  ),
  f('reponse-adaptative', VACCINS, 'Mais elle est plus efficace et, surtout, spécifique du pathogène « repéré ».'),
  f(
    'memoire-immunitaire',
    VACCINS,
    'Elle est en effet la seule qui permet d’obtenir des cellules immunitaires qui gardent l’agent pathogène en mémoire pendant plusieurs années.',
  ),
  f('lymphocytes-anticorps', VACCINS, 'les lymphocytes B producteurs d’anticorps'),
  // Vaccination.
  f(
    'vaccination-definition',
    VACCINS,
    'La vaccination consiste à protéger un individu contre une maladie en stimulant son système immunitaire.',
  ),
  f(
    'vaccin-preventif',
    VACCINS,
    'Les vaccins préventifs permettent de prévenir l’apparition d’une maladie d’origine infectieuse ou de limiter sa sévérité.',
  ),
  f(
    'vaccin-principe',
    VACCINS,
    'Une vaccination préventive consiste à administrer à une personne en bonne santé, une forme atténuée ou inactivée d’un agent infectieux, ou bien certains de ses composants',
  ),
  f(
    'vaccin-objectif',
    VACCINS,
    'L’objectif est de déclencher une réaction immunitaire suffisante pour protéger l’individu vacciné contre les formes sévères d’une maladie',
  ),
  f(
    'vaccin-rappel',
    VACCINS,
    'Un rappel vaccinal est une injection supplémentaire de vaccin, destinée à stimuler une nouvelle fois la réponse immunitaire',
  ),
  f(
    'vaccin-collectif',
    VACCINS,
    'La vaccination est bénéfique sur le plan individuel − en protégeant chaque personne vaccinée − et sur le plan collectif − en diminuant la propagation d’une maladie.',
  ),
  f('vaccin-groupe', VACCINS, 'plus le nombre de personnes vaccinées augmente, plus le risque de transmission diminue'),
  f('vaccin-variole', VACCINS, 'Des campagnes internationales ont permis l’éradication de la variole'),
  f('vaccin-calendrier', VACCINS, 'Ce dernier fixe les vaccinations et les rappels à effectuer en fonction de l’âge'),
  f(
    'vaccin-vivant',
    VACCINS,
    'Les vaccins vivants atténués contiennent des agents pathogènes vivants, mais dont la virulence a été atténuée',
  ),
  f(
    'vaccin-inactive',
    VACCINS,
    'Les vaccins inactivés renferment des microbes entiers qui ont été tués par la chaleur ou des traitements chimiques.',
  ),
  f('vaccin-grippe', VACCINS, 'Le vaccin est donc différent d’une année sur l’autre.'),
  f(
    'vaccin-effets',
    VACCINS,
    'Comme tout produit de santé, un vaccin est susceptible d’induire des effets indésirables.',
  ),
  f('vaccin-histoire', VACCIN, 'Virus de la vaccine, inoculé à l’homme afin de l’immuniser contre la variole.'),
  // Antibiotiques.
  f('antibiotique-definition', ANTIBIOTIQUE, 'Qui empêche divers microbes de se développer ou qui les détruit.'),
  f(
    'antibiotique-bacteries',
    RESISTANCE,
    'Les antibiotiques ne sont efficaces que sur les bactéries et n’ont aucun effet sur les virus ou les champignons.',
  ),
  f(
    'antibiotique-origine',
    RESISTANCE,
    'les antibiotiques sont des molécules naturellement synthétisées par des microorganismes pour lutter contre des bactéries concurrentes présentes dans leur environnement',
  ),
  f(
    'antibiotique-mortalite',
    RESISTANCE,
    'Les antibiotiques ont permis de faire considérablement reculer la mortalité associée aux maladies infectieuses au cours du 20e siècle.',
  ),
  f(
    'resistance-apparition',
    RESISTANCE,
    'leur utilisation massive et répétée a conduit à l’apparition de bactéries résistantes à ces médicaments',
  ),
  f(
    'resistance-selection',
    RESISTANCE,
    'lorsqu’on emploie un antibiotique, seules les bactéries dotées de systèmes de défense contre cette molécule survivent et se reproduisent',
  ),
  f(
    'resistance-mutation',
    RESISTANCE,
    'Ces résistances peuvent être secondaires à l’apparition d’une mutation génétique qui affecte le chromosome de la bactérie',
  ),
  f(
    'resistance-multi',
    RESISTANCE,
    'Certaines souches de bactéries pathogènes pour l’humain sont d’ores et déjà multirésistantes, c’est-à-dire résistantes à plusieurs antibiotiques.',
  ),
  f(
    'resistance-duree',
    RESISTANCE,
    'adapter le traitement aux besoins, en particulier limiter sa durée au strict nécessaire',
  ),
  f('resistance-angines', RESISTANCE, 'angines, maladies très fréquentes, la plupart du temps virales'),
  f(
    'resistance-hygiene',
    RESISTANCE,
    'des mesures spécifiques, notamment d’hygiène, ont permis de réduire leur fréquence',
  ),
  f(
    'antibiogramme',
    RESISTANCE,
    'testant la sensibilité de la bactérie isolée chez le patient à une gamme réduite d’antibiotiques',
  ),
  f(
    'resistance-flore',
    RESISTANCE,
    'l’antibiotique va détruire la flore bactérienne associée et laisser le champ libre à la bactérie résistante',
  ),
];
