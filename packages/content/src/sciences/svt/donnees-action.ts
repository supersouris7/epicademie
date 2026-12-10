/**
 * Faits du chapitre « Écosystèmes et action humaine » (4e, lot sv-4e-04). Chaque fait cite son identifiant de source
 * (registre `sources.ts`) et la citation exacte du texte consulté (programme du cycle 4, dictionnaires publiés par le
 * CNRTL, Géoconfluences, ministère chargé de la transition écologique). Les lieux, relevés, carnets et personnes des
 * exercices sont inventés : ils illustrent ces faits, ils ne sont pas des faits.
 */
import { PROGRAMME, type Fait } from './donnees.ts';

const f = (id: string, source: string, citation: string): Fait => ({ id, source, citation });

export const FAITS_ACTION: readonly Fait[] = [
  // Programme.
  f(
    'programme-ressources',
    PROGRAMME,
    'L’exploitation de quelques ressources naturelles par l’être humain (eau, sol, pétrole, charbon, bois, ressources minérales, ressources halieutiques…) pour ses besoins en nourriture et ses activités quotidiennes.',
  ),
  f(
    'programme-gestion',
    PROGRAMME,
    'Expliquer les choix en matière de gestion de ressources naturelles à différentes échelles.',
  ),
  f(
    'programme-activites',
    PROGRAMME,
    'Expliquer comment une activité humaine peut modifier l’organisation et le fonctionnement des écosystèmes',
  ),
  f(
    'programme-impacts',
    PROGRAMME,
    'Analyser les impacts engendrés par le rythme, la nature (bénéfices/nuisances), l’importance et la variabilité des actions de l’être humain sur l’environnement.',
  ),
  f(
    'programme-comportements',
    PROGRAMME,
    'pollution des eaux, raréfaction des ressources en eau dans certaines régions, combustion des ressources fossiles et réchauffement climatique, érosion des sols, déforestation',
  ),
  f(
    'programme-sol',
    PROGRAMME,
    'La formation d’un sol nécessite entre dix mille ans dans les zones froides et cent ans en région tropicale.',
  ),
  f(
    'programme-solutions',
    PROGRAMME,
    '(énergies renouvelables, traitement des eaux, transports non polluants, gestion des déchets, aménagements urbains, optimisation énergétique)',
  ),
  f(
    'programme-responsabilites',
    PROGRAMME,
    'Comprendre les responsabilités individuelle et collective en matière de préservation des ressources de la planète',
  ),

  // Ressources.
  f(
    'ressource-definition',
    'geoconfluences-ressource',
    'Le terme « ressource » désigne la mise en valeur d’un capital, dit naturel (ressources minérales, énergétiques, ressources en eau, ressources forestières…',
  ),
  f(
    'ressource-gisement',
    'geoconfluences-ressource',
    'La ressource est alors exploitée jusqu’à épuisement du gisement',
  ),
  f(
    'ressource-durable',
    'geoconfluences-ressource',
    'l’exploitation durable des ressources, permettant leur renouvellement',
  ),
  f(
    'renouvelable-definition',
    'academie-renouvelable',
    "Se dit d'une ressource naturelle que l'on peut consommer sans l'épuiser, soit parce qu'elle se reconstitue au moins aussi rapidement qu'elle est exploitée, soit parce qu'elle est fournie par des phénomènes réguliers ou constants.",
  ),
  f(
    'renouvelable-nappe',
    'academie-renouvelable',
    "Une nappe d'eau souterraine dont le niveau reste stable constitue une ressource renouvelable.",
  ),
  f(
    'renouvelable-solaire',
    'academie-renouvelable',
    "À la différence du pétrole et du gaz naturel, l'énergie solaire est une énergie renouvelable.",
  ),
  f(
    'fossile-combustibles',
    'academie-fossile',
    'Combustibles fossiles, produits par la transformation de matières organiques enfouies dans la terre. La houille, le pétrole sont des combustibles fossiles.',
  ),
  f(
    'petrole-origine',
    'academie-petrole',
    "Huile minérale d'origine naturelle, issue de l'accumulation et de la transformation de matière organique",
  ),
  f(
    'charbon-origine',
    'academie-charbon',
    'Le charbon est une roche fossile résultant de la carbonisation de débris végétaux au cours des âges géologiques.',
  ),
  f(
    'petrole-non-renouvelable',
    'geoconfluences-petrole',
    'Appartenant au groupe des énergies fossiles non renouvelables, le pétrole est un hydrocarbure liquide.',
  ),
  f(
    'gisement-definition',
    'academie-gisement',
    'Accumulation importante et exploitable de minerais, de composés organiques fossiles, etc.',
  ),
  f('halieutique-definition', 'academie-halieutique', 'Relatif à la pêche.'),
  f(
    'stock-definition',
    'geoconfluences-stock-halieutique',
    'Le stock est la partie exploitable d’une population de poissons',
  ),
  f(
    'stock-evolution',
    'geoconfluences-stock-halieutique',
    'Un stock évolue en fonction du nombre de recrues qui y entrent, de la mortalité naturelle et du prélèvement fait par la pêche.',
  ),
  f(
    'stock-surexploites',
    'geoconfluences-stock-halieutique',
    'Dans le monde en 2020, 50 % des stocks suivis par la FAO sont pleinement exploités (57 % en 2009), 34 % sont surexploités',
  ),
  f(
    'surexploitation-definition',
    'cnrtl-surexploitation',
    "Action d'exploiter de façon excessive, de faire valoir en vue d'une production excessive.",
  ),
  f(
    'surexploitation-especes',
    'ecologie-biodiversite',
    'la surexploitation d’espèces sauvages : surpêche, déforestation, braconnage, etc.',
  ),
  f('eau-bassins', 'ecologie-gestion-eau', 'En France, les ressources en eau sont gérées par bassin hydrographique'),
  f(
    'eau-gestion-durable',
    'ecologie-gestion-eau',
    'les grands principes d’une gestion équilibrée et durable de la ressource en eau',
  ),
  f(
    'eau-irrigation',
    'geoconfluences-irrigation',
    'L’agriculture est de loin le premier secteur consommateur d’eau à l’échelle mondiale.',
  ),
  f(
    'durable-definition',
    'geoconfluences-developpement-durable',
    '« mode de développement qui répond aux besoins du présent sans compromettre la capacité des générations futures de répondre aux leurs »',
  ),
  f('recyclage-ressource', 'geoconfluences-recyclage', 'le déchet devient alors une ressource'),

  // Pollutions.
  f(
    'pollution-definition',
    'academie-pollution',
    'Action, fait de souiller le milieu naturel avec des polluants ou des déchets',
  ),
  f('pollution-air', 'academie-pollution', "La pollution de l'air par des industries chimiques."),
  f(
    'pollution-lumineuse-definition',
    'academie-pollution',
    "Pollution lumineuse, émission excessive de lumière due aux activités humaines, qui, en modifiant l'obscurité normale de la nuit, gêne les astronomes dans leurs observations, perturbe la faune et la flore",
  ),
  f(
    'polluant-definition',
    'academie-polluant',
    'Qui altère, contamine le milieu naturel et a un effet nocif sur les organismes vivants.',
  ),
  f(
    'polluant-exemples',
    'academie-polluant',
    'Les pesticides, les métaux lourds, les déchets radioactifs sont des polluants.',
  ),
  f('pollution-sonore', 'geoconfluences-pollution', 'pollution sonore, lumineuse, électromagnétique'),
  f(
    'pollution-formes',
    'geoconfluences-pollution',
    "La production de déchets solides, de particules en suspension, ou d'éléments chimiques présents dans les sols, dans l'air ou encore dans l'eau",
  ),
  f(
    'eutrophisation-definition',
    'geoconfluences-eutrophisation',
    "un enrichissement excessif des lacs, des cours d'eau, des eaux littorales peu profondes, comme les estuaires, par des apports massifs de sels nutritifs (nitrates et phosphates) qui induisent la prolifération des plantes aquatiques",
  ),
  f(
    'eutrophisation-oxygene',
    'geoconfluences-eutrophisation',
    'Cette biomasse en excédent fait chuter la teneur en oxygène.',
  ),
  f(
    'eutrophisation-fin',
    'geoconfluences-eutrophisation',
    "L'eutrophisation aboutit à terme à la disparition de la vie dans l'eau.",
  ),
  f(
    'eutrophisation-apports',
    'geoconfluences-eutrophisation',
    'peut être fortement accélérée par l’apport d’effluents domestiques, industriels ou agricoles',
  ),
  f(
    'lumiere-biodiversite',
    'ecologie-pollution-lumineuse',
    'perturbations pour la biodiversité (modification du système proie-prédateur, perturbation des cycles de reproduction, des migrations…)',
  ),
  f(
    'ocean-acidification',
    'ecologie-biodiversite',
    'L’acidification des océans, liée à l’absorption du carbone atmosphérique, est dommageable à la construction et à la survie des récifs coralliens, ainsi qu’à l’ensemble des organismes marins à coquille calcaire.',
  ),
  f('sol-impermeable', 'ecologie-artificialisation', 'un sol imperméabilisé n’absorbe pas l’eau de pluie'),
  f(
    'intrants-eaux',
    'geoconfluences-intrants',
    'une petite partie des intrants rejoint toujours les eaux de surface et souterraines',
  ),
  f(
    'intrants-effets',
    'geoconfluences-intrants',
    "des effets néfastes pour les milieux, par exemple sur la chaîne alimentaire (insecticides) ou la qualité de l'eau (nitrates), ainsi que sur la santé humaine",
  ),

  // Agriculture.
  f(
    'agriculture-definition',
    'cnrtl-agriculture',
    "Activité ayant pour objet : principalement la culture des terres en vue de la production des végétaux utiles à l'homme et à l'élevage des animaux",
  ),
  f(
    'intrants-definition',
    'geoconfluences-intrants',
    'les intrants sont les apports à une parcelle agricole destinés à augmenter ses rendements',
  ),
  f(
    'intrants-pesticides',
    'geoconfluences-intrants',
    "Le terme de pesticide désigne l'ensemble des produits destinés à éliminer des organismes vivants jugés comme indésirables : herbicides, fongicides, insecticides",
  ),
  f(
    'intrants-surfaces',
    'geoconfluences-intrants',
    "ils permettent, par la hausse des rendements, d'assurer la sécurité alimentaire sans augmenter les surfaces",
  ),
  f(
    'engrais-definition',
    'academie-engrais',
    "Matière d'origine organique ou chimique que l'on mêle à la terre pour la fertiliser.",
  ),
  f(
    'pesticide-definition',
    'academie-pesticide',
    'Produit chimique destiné à lutter contre les parasites animaux et végétaux des cultures.',
  ),
  f('herbicide-definition', 'cnrtl-herbicide', '(Produit) qui détruit les mauvaises herbes.'),
  f('insecticide-definition', 'academie-insecticide', 'Qui détruit les insectes.'),
  f(
    'monoculture-definition',
    'academie-monoculture',
    "Système d'exploitation agricole fondé sur la culture d'une seule espèce végétale.",
  ),
  f('rendement-definition', 'geoconfluences-rendement', 'Le rendement désigne la productivité de l’agriculture.'),
  f('rendement-unite', 'geoconfluences-rendement', 'le quintal (100 kilogrammes) ou la tonne par hectare'),
  f('irrigation-definition', 'geoconfluences-irrigation', 'L’irrigation est l’apport d’eau à une parcelle agricole.'),
  f('irrigation-goutte', 'geoconfluences-irrigation', 'Le goutte-à-goutte, plus économe et plus précis'),
  f(
    'irrigation-sel',
    'geoconfluences-irrigation',
    'Les apports excessifs d’eau sur le sol finissent par augmenter la salinité de ce dernier, et par entraîner une baisse des rendements.',
  ),
  f(
    'jachere-definition',
    'geoconfluences-jachere',
    'Une jachère est une terre agricole temporairement laissée au repos, dans le cadre d’une rotation culturale. Le but est de permettre la reconstitution des qualités du sol.',
  ),
  f(
    'haie-services',
    'geoconfluences-haie',
    'conservation des sols, rétention de l’eau et régulation hydrique des milieux',
  ),
  f('haie-biodiversite', 'geoconfluences-haie', 'maintien de la biodiversité'),
  f(
    'haie-arrachage',
    'geoconfluences-haie',
    'une grande partie du linéaire de haies a été arraché, en France et en Europe',
  ),
  f(
    'bio-definition',
    'geoconfluences-agriculture-biologique',
    "une agriculture pratiquée sans intrants d'origine chimique ou industrielle, sans organismes génétiquement modifiés, et certifiée comme tel",
  ),
  f('auxiliaires-ravageurs', 'ecologie-trame-verte', 'contrôle des ravageurs par les auxiliaires des cultures'),
  f(
    'agriculture-biodiversite',
    'ecologie-trame-verte',
    'limitation des pesticides, gestion extensive, utilisation des auxiliaires de culture',
  ),
  f(
    'pollinisation-cultures',
    'ecologie-biodiversite',
    "+ de 70% des cultures, soit 35 % du tonnage de ce que nous consommons, dépendent d'une pollinisation animale",
  ),

  // Préserver.
  f(
    'preservation-definition',
    'geoconfluences-preservation',
    "La préservation de la nature est une démarche qui vise à protéger la nature pour elle-même, contre les effets néfastes de l'action des sociétés",
  ),
  f('menaces-especes', 'ecologie-biodiversite', 'Un million d’espèces sont menacées d’extinction dans le monde.'),
  f(
    'menaces-habitats',
    'ecologie-biodiversite',
    'la destruction et la fragmentation des milieux naturels liées, notamment, à l’urbanisation et au développement des infrastructures de transport',
  ),
  f(
    'aires-protegees',
    'ecologie-biodiversite',
    'les aires protégées terrestres et marines (parcs nationaux, parcs naturels marins, réserves naturelles, etc.)',
  ),
  f(
    'liste-rouge',
    'ecologie-biodiversite',
    'L’Union internationale pour la conservation de la nature (UICN) suit l’état de la biodiversité dans le monde, avec la Liste rouge mondiale des espèces menacées.',
  ),
  f(
    'zones-humides-eau',
    'ecologie-biodiversite',
    'les végétaux, en particulier dans les milieux humides, contribuent à une épuration naturelle de l’eau',
  ),
  f(
    'zones-humides-crues',
    'ecologie-biodiversite',
    "les milieux humides protègent le littoral contre l'érosion, et atténuent l'intensité des risques naturels comme les crues et les inondations",
  ),
  f(
    'trame-objectif',
    'ecologie-trame-verte',
    'vise à préserver et à restaurer un réseau de continuités écologiques pour que les espèces animales et végétales puissent circuler, s’alimenter, se reproduire, se reposer',
  ),
  f(
    'trame-verte-terre',
    'ecologie-trame-verte',
    'La trame verte fait référence aux milieux naturels et semi-naturels terrestres.',
  ),
  f(
    'trame-bleue-eau',
    'ecologie-trame-verte',
    'La trame bleue fait référence aux réseaux aquatiques et humides : fleuves, rivières, canaux, étangs, zones humides.',
  ),
  f(
    'trame-reservoirs',
    'ecologie-trame-verte',
    'réservoirs de biodiversité reliés les uns aux autres par des corridors écologiques',
  ),
  f('passes-poissons', 'ecologie-trame-verte', 'en installant notamment des passes à poissons'),
  f('passages-faune', 'ecologie-trame-verte', 'passages à faunes'),
  f(
    'corridor-definition',
    'geoconfluences-corridor-ecologique',
    "Un corridor écologique est un milieu trop petit ou trop étroit pour servir d'habitat aux espèces animales, mais leur permettant de se déplacer entre deux habitats",
  ),
  f('reboiser-definition', 'academie-reboiser', 'Boiser de nouveau, replanter des arbres sur des terrains déboisés.'),
  f(
    'compost-retour',
    'ecologie-biodechets',
    'la valorisation organique via le compostage, l’épandage ou la méthanisation permet de faire retourner au sol',
  ),
];
