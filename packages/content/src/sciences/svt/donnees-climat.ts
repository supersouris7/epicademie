/**
 * Faits du chapitre « Climat et action humaine » (3e, lot sv-3e-04). Chaque fait cite son identifiant de source
 * (registre `sources.ts`) et la citation exacte du texte consulté (programme du cycle 4, ministère chargé de la
 * transition écologique, Météo-France, Géoconfluences, dictionnaire de l’Académie française publié par le CNRTL).
 * Les villes, îles, relevés et projets des exercices sont inventés : ils illustrent ces faits, ils ne sont pas des faits.
 */
import { ECO_CLIMAT, MF_METEO, PROGRAMME, type Fait } from './donnees.ts';

const f = (id: string, source: string, citation: string): Fait => ({ id, source, citation });

export const ECO_ENR = 'ecologie-energies-renouvelables';
export const RESSOURCE = 'geoconfluences-ressource';
export const RENOUVELABLE = 'academie-renouvelable';
export const FOSSILE_ACADEMIE = 'academie-fossile';
export const STOCK = 'geoconfluences-stock-halieutique';
export const DURABLE = 'geoconfluences-developpement-durable';

export const FAITS_CLIMAT: readonly Fait[] = [
  // Programme.
  f(
    'programme-synthese',
    PROGRAMME,
    'Cette partie de programme est propice à effectuer une synthèse montrant les liens entre le changement climatique actuel et l’influence humaine dans ce processus.',
  ),
  f(
    'programme-changements',
    PROGRAMME,
    'Les changements climatiques passés (temps géologiques) et actuels (influence des activités humaines sur le climat notamment par l’émission de gaz à effet de serre) ; leurs conséquences sur la répartition des êtres vivants.',
  ),
  f(
    'programme-enjeux',
    PROGRAMME,
    'On étudie les enjeux de l’exploitation des ressources naturelles dans une perspective de développement durable',
  ),
  f(
    'programme-ressource-enjeux',
    PROGRAMME,
    'quelques-uns des principaux enjeux de l’exploitation d’une ressource naturelle par l’être humain',
  ),
  f(
    'programme-ressources',
    PROGRAMME,
    'L’exploitation de quelques ressources naturelles par l’être humain (eau, sol, pétrole, charbon, bois, ressources minérales, ressources halieutiques…) pour ses besoins en nourriture et ses activités quotidiennes.',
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
    'programme-responsables',
    PROGRAMME,
    'Envisager ou justifier des comportements responsables face à l’environnement et à la préservation des ressources limitées de la planète.',
  ),
  // Changement climatique.
  f(
    'climat-definition',
    MF_METEO,
    'Le climat est une moyenne des conditions météorologiques sur une longue période, plusieurs décennies.',
  ),
  f(
    'climat-30-ans',
    MF_METEO,
    'Par convention, les climatologues utilisent des périodes dites de référence de 30 ans.',
  ),
  f(
    'meteo-definition',
    MF_METEO,
    "La météo, c'est ce que vous pouvez voir quand vous sortez le nez dehors, le temps qu’il fait à un instant et à un endroit donné",
  ),
  f('vague-de-froid', MF_METEO, 'Observer une vague de froid ne remet pas en cause le changement climatique.'),
  f(
    'variabilite',
    ECO_CLIMAT,
    'Les épisodes météorologiques exceptionnels (la survenue d’un hiver rigoureux ou d’un été pluvieux) ne font qu’illustrer la variabilité du climat à court terme',
  ),
  f('serre-naturel', ECO_CLIMAT, 'Sans eux, la température moyenne sur Terre serait de -18 °C au lieu de +14 °C'),
  f(
    'serre-phenomene',
    ECO_CLIMAT,
    'Une partie de ce rayonnement est absorbée par certains gaz et par les nuages, c’est le phénomène de l’effet de serre.',
  ),
  f(
    'serre-activites',
    ECO_CLIMAT,
    'Une augmentation des gaz à effet de serre suite aux activités de l’homme piège une partie de ce rayonnement, ce qui provoque une hausse de la température des surfaces',
  ),
  f(
    'serre-xixe',
    ECO_CLIMAT,
    'depuis le XIXe siècle, l’homme a considérablement accru la quantité de gaz à effet de serre présents dans l’atmosphère',
  ),
  f(
    'serre-naturels',
    ECO_CLIMAT,
    'Certains gaz à effet de serre sont naturellement présents dans l’air (vapeur d’eau, dioxyde de carbone).',
  ),
  f(
    'serre-eau',
    ECO_CLIMAT,
    'Si l’eau (vapeur et nuages) est l’élément qui contribue le plus à l’effet de serre « naturel »',
  ),
  f(
    'co2-combustion',
    ECO_CLIMAT,
    'L’accumulation du dioxyde de carbone (CO2) dans l’atmosphère contribue pour 2/3 de l’augmentation de l’effet de serre induite par les activités humaines (combustion de gaz, de pétrole, déforestation, cimenteries, etc.).',
  ),
  f(
    'methane-sources',
    ECO_CLIMAT,
    'les élevages des ruminants, les rizières inondées, les décharges d’ordures et les exploitations pétrolières et gazières constituent les principales sources de méthane induites par les activités humaines',
  ),
  f(
    'giec-fait',
    ECO_CLIMAT,
    'Le réchauffement du climat mondial dû aux activités humaines est un fait établi, faisant de la décennie 2011-2020 la plus chaude depuis environ 125 000 ans.',
  ),
  f(
    'giec-histoire',
    ECO_CLIMAT,
    'Depuis 1988, le Groupe intergouvernemental sur l’évolution du climat (GIEC) évalue l’état des connaissances sur l’évolution du climat mondial',
  ),
  f('niveau-mer', ECO_CLIMAT, 'comme la montée du niveau de la mer ou encore la fonte des calottes glaciaires'),
  f('chaleur-mortalite', ECO_CLIMAT, 'hausse de la mortalité liée aux vagues de chaleur'),
  f(
    'villes-amplifies',
    ECO_CLIMAT,
    'Les effets du changement climatique sont amplifiés dans les villes qui concentrent plus de la moitié de la population mondiale.',
  ),
  // Atténuation et adaptation.
  f(
    'attenuation',
    ECO_CLIMAT,
    'en maîtrisant les émissions nettes de gaz à effet de serre (GES), c’est ce qu’on appelle l’atténuation.',
  ),
  f(
    'adaptation',
    ECO_CLIMAT,
    'L’adaptation a pour objectifs d’anticiper les impacts du changement climatique, de limiter leurs dégâts éventuels en intervenant sur les facteurs qui contrôlent leur ampleur (par exemple, l’urbanisation des zones à risques)',
  ),
  f(
    'tous-concernes',
    ECO_CLIMAT,
    'Tout le monde est concerné : élus, acteurs économiques, citoyens, pour réduire nos émissions de gaz à effet de serre, mais aussi pour s’adapter aux changements déjà engagés.',
  ),
  f(
    'accord-paris',
    ECO_CLIMAT,
    'contenir l’élévation de la température moyenne de la planète nettement en dessous de 2 °C par rapport aux niveaux préindustriels',
  ),
  // Énergies.
  f(
    'enr-definition',
    ECO_ENR,
    'Les énergies renouvelables (EnR) sont alimentées par le soleil, le vent, la chaleur de la terre, les chutes d’eau, les marées…',
  ),
  f(
    'enr-inepuisables',
    ECO_ENR,
    'Ces sources d’énergie, considérées comme inépuisables à l’échelle du temps humain, n’engendrent pas ou peu de déchets ou d’émissions polluantes.',
  ),
  f('enr-fossiles', ECO_ENR, 'Elles se distinguent des énergies fossiles, polluantes et dont les stocks diminuent.'),
  f(
    'mix',
    ECO_ENR,
    'La France utilise plusieurs sources pour produire son énergie, comme le nucléaire, le pétrole, le gaz naturel, la biomasse, le solaire, etc., avec des proportions qui varient d’une année à l’autre.',
  ),
  f('mix-nom', ECO_ENR, 'C’est ce que l’on appelle le bouquet ou « mix » énergétique.'),
  f('enr-climat', ECO_ENR, 'Les énergies renouvelables permettent de réduire nos émissions de gaz à effet de serre'),
  f(
    'fossiles-combustion',
    ECO_ENR,
    'Contrairement aux énergies fossiles, dont la combustion libère des particules fines et de l’ozone fortement nocifs',
  ),
  f('eolien', ECO_ENR, 'Les éoliennes convertissent l’énergie du vent en énergie électrique'),
  f('eolien-variable', ECO_ENR, 'une source d’énergie variable, puisque conditionnée au niveau de vent'),
  f(
    'photovoltaique',
    ECO_ENR,
    'Les cellules photovoltaïques récupèrent la lumière du soleil et la convertissent en électricité.',
  ),
  f('photovoltaique-jour', ECO_ENR, 'elle ne peut produire qu’en journée'),
  f('geothermie', ECO_ENR, 'Géothermie /Production : chaleur'),
  f(
    'bois-energie',
    ECO_ENR,
    'Il s’agit d’une source d’énergie considérée comme renouvelable, dans la mesure où la forêt est gérée de façon durable.',
  ),
  f(
    'importations',
    ECO_ENR,
    'la France importe 98,5 % de son pétrole, 98 % de son gaz naturel, 100 % de son charbon et 100 % de l’uranium',
  ),
  f(
    'enr-metiers',
    ECO_ENR,
    'Les entreprises françaises peuvent se positionner sur des métiers variés : fabrication, installation, pilotage et entretien des équipements',
  ),
  f(
    'fossile-combustibles',
    FOSSILE_ACADEMIE,
    'Combustibles fossiles, produits par la transformation de matières organiques enfouies dans la terre. La houille, le pétrole sont des combustibles fossiles.',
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
    'renouvelable-solaire',
    RENOUVELABLE,
    "À la différence du pétrole et du gaz naturel, l'énergie solaire est une énergie renouvelable.",
  ),
  // Ressources.
  f(
    'ressource-definition',
    RESSOURCE,
    'Le terme « ressource » désigne la mise en valeur d’un capital, dit naturel (ressources minérales, énergétiques, ressources en eau, ressources forestières…',
  ),
  f('ressource-gisement', RESSOURCE, 'La ressource est alors exploitée jusqu’à épuisement du gisement'),
  f('ressource-durable', RESSOURCE, 'l’exploitation durable des ressources, permettant leur renouvellement'),
  f(
    'renouvelable-definition',
    RENOUVELABLE,
    "Se dit d'une ressource naturelle que l'on peut consommer sans l'épuiser, soit parce qu'elle se reconstitue au moins aussi rapidement qu'elle est exploitée, soit parce qu'elle est fournie par des phénomènes réguliers ou constants.",
  ),
  f(
    'renouvelable-nappe',
    RENOUVELABLE,
    "Une nappe d'eau souterraine dont le niveau reste stable constitue une ressource renouvelable.",
  ),
  f(
    'gisement-definition',
    'academie-gisement',
    'Accumulation importante et exploitable de minerais, de composés organiques fossiles, etc.',
  ),
  f('halieutique-definition', 'academie-halieutique', 'Relatif à la pêche.'),
  f(
    'stock-evolution',
    STOCK,
    'Un stock évolue en fonction du nombre de recrues qui y entrent, de la mortalité naturelle et du prélèvement fait par la pêche.',
  ),
  f(
    'stock-surexploites',
    STOCK,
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
  f(
    'eau-agriculture',
    'geoconfluences-irrigation',
    'L’agriculture est de loin le premier secteur consommateur d’eau à l’échelle mondiale.',
  ),
  f(
    'durable-definition',
    DURABLE,
    '« mode de développement qui répond aux besoins du présent sans compromettre la capacité des générations futures de répondre aux leurs »',
  ),
  f('recyclage-ressource', 'geoconfluences-recyclage', 'le déchet devient alors une ressource'),
];
