/**
 * Preuves du chapitre « Se loger, travailler, avoir des loisirs » : source du registre et passage exact (programme du
 * cycle 3, Trésor de la langue française informatisé, glossaire de Géoconfluences).
 */
const programme = (quote: string) => ({ source: 'cycle3-2020', quote });
const tlfi = (id: string, quote: string) => ({ source: `cnrtl-${id}`, quote });
const geo = (id: string, quote: string) => ({ source: `geoconfluences-${id}`, quote });

export const P = {
  actes: programme(
    'Ils comprennent que les actes du quotidien s’accomplissent dans des espaces qui sont organisés selon différentes logiques et nécessitent des déplacements',
  ),
  fonctions: programme('les élèves apprennent à identifier et à caractériser des espaces et leurs fonctions'),
  outils: programme(
    'En privilégiant les outils du géographe (documents cartographiques, photographies, systèmes d’information géographique)',
  ),
  temporaire: programme(
    'Le travail sur un espace touristique montre par ailleurs qu’on peut habiter un lieu de façon temporaire et il permet d’observer la cohabitation de divers acteurs',
  ),
  acces: programme(
    'Il faut pour cela pouvoir y accéder, le parcourir, en connaître les fonctions, le partager avec d’autres',
  ),
  pratiquer: programme(
    'pratiquer un lieu, pour une personne, c’est en avoir l’usage et y accomplir des actes du quotidien comme le travail, les achats, les loisirs',
  ),
  habiter: programme(
    'habiter ne se réduit pas à résider, avoir son domicile quelque part. S’intéresser à l’habiter consiste à observer les façons dont les humains organisent et pratiquent leurs espaces de vie',
  ),
  production: programme('Ils découvrent la spécificité des espaces de production'),
  urbain: tlfi('urbain', 'De la ville; qui est relatif, qui appartient à la ville, aux villes.'),
  immeuble: tlfi(
    'immeuble',
    'Bâtiment urbain à nombre plus ou moins important de niveaux destiné à abriter des appartements, des installations professionnelles ou des bureaux.',
  ),
  gare: tlfi(
    'gare',
    "Ensemble des installations et bâtiments établis à certains points d'une ligne de chemin de fer, destinés à permettre l'embarquement et/ou le débarquement des voyageurs et/ou des marchandises",
  ),
  stade: tlfi('stade', 'Terrain aménagé pour la pratique de certains sports'),
  cinema: tlfi('cinema', "Salle où l'on projette des films."),
  logement: tlfi('logement', "Tout local à usage d'habitation."),
  appartement: tlfi('appartement', "Local d'habitation d'un certain confort, composé d'un ensemble de pièces"),
  quotidien: tlfi(
    'quotidien',
    "Qui a lieu ou qui se reproduit chaque jour; que l'on fait régulièrement, tous les jours.",
  ),
  camping: tlfi(
    'camping',
    'Activité à caractère sportif ou touristique qui consiste à vivre en plein air, sous la tente ou dans une caravane',
  ),
  travail: tlfi(
    'travail',
    'Activité humaine exigeant un effort soutenu, qui vise à la modification des éléments naturels, à la création et/ou à la production de nouvelles choses, de nouvelles idées.',
  ),
  usine: tlfi(
    'usine',
    "Établissement de la grande industrie où s'effectue tout ou partie d'un processus de fabrication en série d'objets ou de produits, ou bien la transformation ou la conservation de matières premières, ou bien la production d'énergie, à l'aide de machines",
  ),
  fournil: tlfi('fournil', 'Local où se trouve le four (du boulanger).'),
  boulanger: tlfi('boulanger-geographie', 'Celui qui fait et qui, le cas échéant, vend du pain.'),
  hopital: tlfi('hopital', 'Établissement public habilité à recevoir les malades, les blessés'),
  ouvrier: tlfi(
    'ouvrier',
    "Travailleur, travailleuse qui exécute pour le compte d'autrui, moyennant salaire, un travail manuel",
  ),
  touriste: geo(
    'touriste',
    'Un touriste est une personne qui se déplace entre deux emplacements géographiques pour son plaisir, hors de son lieu de vie habituel, et qui effectue au moins une nuitée sur place',
  ),
  excursion: geo(
    'touriste',
    'effectue au moins une nuitée sur place, ce qui le différencie de l’excursionniste qui fait l’aller-retour dans la même journée',
  ),
  station: geo('station-touristique', 'les stations touristiques sont en effet créées par et pour les touristes'),
} as const;
