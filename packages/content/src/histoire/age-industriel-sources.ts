/**
 * Preuves du chapitre « L'âge industriel en France » : chacune cite un identifiant du registre (`sources.ts`) et la
 * citation exacte du texte. Les preuves sans `who` viennent du programme du cycle 3.
 */
import type { Preuve } from './kit.ts';

const programme = (quote: string) => ({ source: 'cycle3-2020', quote });
const bnf = (source: string, quote: string) => ({ source, who: 'La Bibliothèque nationale de France', quote });
const senat = (source: string, quote: string) => ({ source, who: 'Le Sénat', quote });

export const PREUVES = {
  // Énergies et machines
  energies: programme('Les énergies majeures de l’âge industriel (charbon puis pétrole) et les machines'),
  duree: programme(
    'l’industrialisation est un processus qui s’inscrit dans la durée, qui touche tous les secteurs de la production',
  ),
  papin: bnf('bnf-papin', 'En 1687, Denis Papin donne la première description d’une machine à vapeur'),
  watt: bnf('bnf-watt', 'En 1765, il finalise une chambre de condensation pour la vapeur et dépose un brevet en 1769'),
  lenoir: bnf(
    'bnf-automobile',
    'les expérimentations s’accélèrent à partir de 1860, notamment grâce aux progrès de la machine à vapeur, liée au train. Cette année-là, Jean-Joseph Étienne Lenoir invente un moteur à combustion interne',
  ),
  essence: bnf(
    'bnf-automobile',
    'En 1884, la première automobile à essence est construite par un ingénieur textile, Édouard Delamare-Debouteville',
  ),

  // Le travail à la mine, à l'usine, à l'atelier, au grand magasin
  lieux: programme('Le travail à la mine, à l’usine, à l’atelier, au grand magasin'),
  unites: bnf(
    'bnf-travail-photo',
    'multiples unités de production, usines, ateliers, chantiers, qui constituent chacune un cadre de travail',
  ),
  outils: bnf(
    'bnf-travail-photo',
    'Pénétrer à l’intérieur des bâtiments lui permet alors de détailler les machines et outils de production',
  ),
  berlines: {
    source: 'bnf-germinal',
    who: 'Émile Zola, cité par la Bibliothèque nationale de France,',
    quote: 'On entend brusquement un roulement lointain, c’est un train de berlines qui arrive',
  },
  anzin: bnf(
    'bnf-germinal',
    "Il s'est notamment livré à une enquête sociale de terrain en se rendant dans les mines d'Anzin",
  ),
  montsou: bnf('bnf-germinal', 'Il a pour cadre la petite ville de Montsou'),
  zolaMine: bnf(
    'bnf-germinal',
    'Zola consacre un roman à la mine, Germinal. Pour se documenter sur le sujet, il s’est rendu dans les mines d’Anzin.',
  ),
  bonMarche: bnf(
    'bnf-grands-magasins',
    'donnent au grand magasin une dimension nouvelle. Deux géants émergent alors : Au Bon Marché et Au Louvre',
  ),
  repas: bnf('bnf-grands-magasins', 'Chaque employé a droit à deux repas [gratuits] complets par jour'),

  // La ville industrielle
  ville: programme('La ville industrielle'),
  villes: bnf(
    'bnf-photo-industrialisation',
    'Les villes, enfin, qui concentrent les activités industrielles, commerciales et financières, connaissent un développement sans précédent',
  ),
  logement: bnf(
    'bnf-siecle-industrie',
    'des usines éclosent partout et nécessitent une main-d’œuvre nombreuse. Mais où trouve-t-elle à se loger ?',
  ),
  haussmann: bnf(
    'bnf-paris-travaux',
    'De 1853 à 1870, le préfet de la Seine, Georges Eugène Haussmann, remodèle la ville de Paris',
  ),
  expulsion: bnf(
    'bnf-paris-travaux',
    'pour les petites gens, le prix à payer est l’expulsion : la misère s’installe alors dans les banlieues des faubourgs',
  ),
  abonnements: bnf(
    'bnf-metro',
    'On réfléchissait donc, en parallèle de l’ouverture du métropolitain, à la création d’abonnements ouvriers pour que les mal-logés puissent s’installer en banlieue',
  ),
  cites: bnf(
    'bnf-logement',
    'ce sont bien souvent les grands patrons qui, dans des actions que l’on peut qualifier de paternalistes ou de philanthropiques, construisent ces cités',
  ),
  hbm: bnf('bnf-logement', 'avec la loi HBM (Habitations à bon marché), votée en 1894'),
  metroTravaux: bnf(
    'bnf-metro',
    'Dès novembre 1898, la ville de Paris entreprit les travaux préparatoires à la construction de la première ligne du métropolitain',
  ),
  metroLigne: bnf(
    'bnf-metro',
    'La première ligne, reliant la Porte Maillot et la Porte de Vincennes fut ouverte le 19 juillet 1900',
  ),

  // Le monde rural
  rural: programme('Le monde rural'),
  seuil: senat(
    'senat-communes-rurales',
    "La distinction statistique entre les communes rurales et urbaines débute en 1846 autour d'un seuil de 2 000 habitants",
  ),
  paysans: senat(
    'senat-espace-rural',
    "L'urbanisation et l'industrialisation de la France, tardives, ont été alimentées par la main-d'oeuvre paysanne",
  ),
  labour: bnf('bnf-labourage', 'Deux attelages de six bœufs tirent les charrues, aiguillonnés par les laboureurs'),
  tableau: bnf(
    'bnf-labourage',
    "Ce tableau a été commandé par l'État à Rosa Bonheur en 1848 et achevé l'année suivante",
  ),
  denrees: bnf(
    'bnf-mines-usines',
    "Charbon, minerais, mais aussi pierres précieuses et denrées agricoles alimentent les bouches d'une industrie de plus en plus gourmande",
  ),
  engrais: bnf(
    'bnf-richesses',
    "Ces accumulations de déjections aviaires remontant à des milliers d'années ont contribué à la révolution agricole nord-américaine et européenne en permettant une énorme augmentation des rendements",
  ),
} satisfies Record<string, Preuve & { readonly source: string }>;
