/**
 * Faits du chapitre « La planète Terre » (6e, lot st-6e-05). Chaque fait cite son identifiant de source (registre
 * `sources.ts`) et la citation exacte : programme du cycle 3 (colonne « fin de sixième »), CNES, Météo-France,
 * ministère chargé de la transition écologique, INSEE et Parlement européen. Les planètes désignées par une lettre,
 * les relevés, les communes et les stocks des exercices sont inventés et annoncés comme tels.
 */
import { PROGRAMME, type Fait } from './donnees.ts';

const fait = (id: string, source: string, citation: string): Fait => ({ id, source, citation });
const prog = (id: string, citation: string) => fait(id, PROGRAMME, citation);

const TERRE = 'cnes-planete-terre';
const VENUS = 'cnes-planete-venus';
const MARS = 'cnes-planete-mars';
const EXOPLANETES = 'cnes-exoplanetes';
const SERRE = 'meteofrance-effet-de-serre';
const CLIMAT = 'ecologie-changement-climatique';
const TEMPERATURES = 'ecologie-impacts-temperatures';
const GLACIERS = 'ecologie-impacts-glaciers';
const BIODIVERSITE = 'ecologie-impacts-eau-biodiversite';
const AGRICULTURE = 'ecologie-impacts-agriculture-foret';
const CIRCULAIRE = 'ecologie-economie-circulaire';
const DECHETS = 'ecologie-gestion-dechets';
const PECHE = 'europarl-politique-peche';
const INSEE = 'insee-developpement-durable';

export const FAITS_TERRE_6E: readonly Fait[] = [
  // Les conditions de la vie sur Terre.
  prog(
    'conditions-programme',
    'Décrire les conditions qui permettent la présence de la vie sur Terre (atmosphère et température compatibles avec la vie, présence d’eau liquide) en lien avec la place de la Terre dans le système solaire.',
  ),
  fait(
    'seule-vie',
    TERRE,
    'La Terre est la seule planète du Système solaire à contenir de l’eau sous ses 3 formes (liquide, solide et gazeuse), et en grande quantité. Et la seule, également, à abriter la vie.',
  ),
  fait('temperature-terre', TERRE, '15°C en moyenne en surface'),
  fait(
    'atmosphere',
    TERRE,
    'La Terre possède une atmosphère, une enveloppe de gaz qui englobe la planète, retenue par la gravité.',
  ),
  fait('composition', TERRE, 'Elle se compose principalement de diazote (N2 78%) et de dioxygène (O2 21%).'),
  fait('effet-serre-vie', TERRE, 'Cet effet de serre assure une température favorable au vivant.'),
  fait(
    'protection',
    TERRE,
    'L’atmosphère protège aussi notre planète des rayonnements nocifs du Soleil et des chutes de météorites.',
  ),
  fait('part-eau', TERRE, 'La Terre est recouverte de 71% d’eau.'),
  fait('venus-temperature', VENUS, 'il fait à la surface de Vénus +470°C'),
  fait('venus-distance', VENUS, 'à une distance de 108 millions de km'),
  fait(
    'venus-serre',
    VENUS,
    'l’atmosphère de Vénus est composée à 96% de dioxyde de carbone (CO₂), à l’origine d’un puissant effet de serre',
  ),
  fait('mars-temperature', MARS, 'il fait à sa surface -60°C en moyenne'),
  fait(
    'mars-distance',
    MARS,
    'elle se situe plus loin du Soleil que la Terre : à 228 millions de km (contre 150 millions de km pour la distance Terre-Soleil)',
  ),
  fait('mars-atmosphere', MARS, 'son atmosphère est très fine, et ne retient pas la chaleur'),
  fait('mars-eau', MARS, 'il est aujourd’hui impossible de trouver de l’eau liquide à la surface de la planète rouge'),
  fait('mars-glace', MARS, 'l’eau n’y est présente que sous son état gazeux (vapeur d’eau) ou solide (glace)'),
  fait('mars-co2', MARS, 'L’atmosphère martienne est principalement composée de dioxyde de carbone (96%).'),
  fait(
    'habitable',
    EXOPLANETES,
    'un environnement compatible avec une forme de vie (une atmosphère, une température à la surface qui permet la présence d’eau liquide en grande quantité…)',
  ),
  fait(
    'serre-naturel-meteo',
    SERRE,
    "sans cet effet de serre de l'atmosphère, la température moyenne à la surface de la terre serait de -18 °C au lieu des 15 °C que nous connaissons",
  ),
  // Le réchauffement climatique récent.
  prog(
    'argumentation',
    'Construire une argumentation relative au réchauffement climatique récent, à partir de données (évolution de la température moyenne depuis la période préindustrielle, fonte de glaciers, etc.) ; relier le réchauffement climatique à l’évolution de la teneur en gaz à effet de serre, conséquence des activités humaines.',
  ),
  fait(
    'record-2024',
    TEMPERATURES,
    "L'année 2024 a été la plus chaude jamais observée à ce stade, atteignant 1,55 °C de réchauffement mondial par rapport au niveau préindustriel.",
  ),
  fait(
    'evolution-temperature',
    TEMPERATURES,
    "écart proche de 0 °C jusqu'en 1920, écart ensuite positif jusque vers 1970, puis réchauffement net",
  ),
  fait('glaciers', GLACIERS, 'En moyenne, les 5 glaciers observés ont perdu 39 mètres équivalent eau depuis 2001.'),
  fait(
    'glaciers-sensibles',
    GLACIERS,
    'Les glaciers sont les éléments du milieu naturel les plus sensibles aux variations de températures.',
  ),
  fait(
    'co2-teneur',
    SERRE,
    "La concentration de CO2 (dioxyde de carbone) a ainsi augmenté de 50 % depuis le début de l'ère industrielle, passant de 280 ppm",
  ),
  fait('co2-2024', SERRE, 'à 420 ppm en 2024'),
  fait(
    'serre-activites',
    CLIMAT,
    'Une augmentation des gaz à effet de serre suite aux activités de l’homme piège une partie de ce rayonnement, ce qui provoque une hausse de la température des surfaces',
  ),
  fait(
    'co2-activites',
    CLIMAT,
    'L’accumulation du dioxyde de carbone (CO2) dans l’atmosphère contribue pour 2/3 de l’augmentation de l’effet de serre induite par les activités humaines (combustion de gaz, de pétrole, déforestation, cimenteries, etc.).',
  ),
  fait(
    'meteo-tendance',
    CLIMAT,
    'Les épisodes météorologiques exceptionnels (la survenue d’un hiver rigoureux ou d’un été pluvieux) ne font qu’illustrer la variabilité du climat à court terme',
  ),
  fait('tendance-longue', CLIMAT, 'Cela ne remet pas en cause la tendance au réchauffement sur le long terme.'),
  fait('niveau-mer', CLIMAT, 'comme la montée du niveau de la mer ou encore la fonte des calottes glaciaires'),
  // Conséquences et réponses.
  prog(
    'consequences-programme',
    'Décrire quelques conséquences du réchauffement climatique récent sur le peuplement des milieux.',
  ),
  prog('strategies-programme', 'Citer des stratégies d’atténuation ou d’adaptation au réchauffement climatique.'),
  fait(
    'chenille-nord',
    BIODIVERSITE,
    'le réchauffement climatique les a progressivement levées permettant une expansion continue vers le Nord',
  ),
  fait('chenille-altitude', BIODIVERSITE, 'Une progression similaire est visible en altitude'),
  fait(
    'oiseaux',
    BIODIVERSITE,
    'les oiseaux migrateurs transsahariens observés à la Pointe de Grave pour leur migration prénuptiale reviennent 4,8 jours plus tôt que lors des premières observations dans les années 1980-1990',
  ),
  fait(
    'vendanges',
    AGRICULTURE,
    'En moyenne dans les régions étudiées, les dates de vendanges ont lieu 24 jours plus tôt que dans les années 1970.',
  ),
  fait(
    'saint-emilion',
    AGRICULTURE,
    'les dates des vendanges fluctuent autour du 26 septembre. Une tendance nette et continue à la précocité des vendanges débute vers la fin des années 1980 pour atteindre en moyenne le 15 septembre à partir des années 2010',
  ),
  fait('champagne', AGRICULTURE, "95 jours d'écart en 1951-1961 contre 86 en 2015-2025"),
  fait(
    'attenuation',
    CLIMAT,
    'en maîtrisant les émissions nettes de gaz à effet de serre (GES), c’est ce qu’on appelle l’atténuation.',
  ),
  fait(
    'adaptation',
    CLIMAT,
    'L’adaptation au changement climatique est donc nécessaire pour en limiter les conséquences',
  ),
  fait(
    'adaptation-exemple',
    CLIMAT,
    'en intervenant sur les facteurs qui contrôlent leur ampleur (par exemple, l’urbanisation des zones à risques)',
  ),
  fait(
    'inevitable',
    CLIMAT,
    'l’augmentation des températures d’ici à la fin du siècle est inévitable et toutes les régions du monde sont concernées',
  ),
  // Exploiter les ressources de façon raisonnée.
  prog(
    'raisonnee-programme',
    'Justifier la nécessité d’une exploitation raisonnée des ressources dans une perspective de développement durable.',
  ),
  fait(
    'developpement-durable',
    INSEE,
    'un développement qui répond aux besoins du présent sans compromettre la capacité des générations futures à répondre aux leurs',
  ),
  fait(
    'rio',
    INSEE,
    "En 1992, le Sommet de la Terre à Rio, tenu sous l'égide des Nations unies, officialise la notion de développement durable",
  ),
  fait(
    'circulaire',
    CIRCULAIRE,
    'L’économie circulaire consiste à produire des biens et des services de manière durable en limitant la consommation et le gaspillage des ressources et la production des déchets.',
  ),
  fait('lineaire', CIRCULAIRE, 'une économie linéaire (extraire, fabriquer, consommer, jeter)'),
  fait(
    'duree-usage',
    CIRCULAIRE,
    'L’allongement de la durée d’usage des produits par le recours à la réparation, à la vente ou à l’achat d’occasion, par le don, dans le cadre du réemploi et de la réutilisation.',
  ),
  fait('priorite', DECHETS, 'La première priorité est d’éviter la production du déchet'),
  fait(
    'reutilisation',
    DECHETS,
    'l’objectif est que le déchet soit préparé de manière à être utilisé de nouveau sans autre opération de traitement',
  ),
  fait(
    'recyclage',
    DECHETS,
    'les déchets sont retraités, soit pour remplir à nouveau leur fonction initiale, soit pour d’autres fonctions',
  ),
  fait('elimination', DECHETS, 'l’élimination, est la solution à éviter dans la mesure du possible'),
  fait('matieres-vierges', DECHETS, 'diminuer l’utilisation de matières premières vierges'),
  fait(
    'rendement',
    PECHE,
    'la quantité maximale de poissons qu’il est possible d’extraire d’un stock sans affecter le processus de reproduction',
  ),
];

/** Source rédigée et identifiants de sources d'une notion, à partir des faits qu'elle utilise. */
export function referencesTerre(...ids: readonly string[]) {
  const faits = ids.map((id) => {
    const f = FAITS_TERRE_6E.find((x) => x.id === id);
    if (!f) throw new Error(`Fait inconnu : ${id}`);
    return f;
  });
  return {
    source: `Programme du cycle 3, 6e (BOEN n° 31 du 30 juillet 2020 et n° 25 du 22 juin 2023) et textes cités : ${faits.map((f) => `« ${f.citation} »`).join(' ; ')}.`,
    sources: [...new Set([PROGRAMME, ...faits.map((f) => f.source)])],
  };
}
