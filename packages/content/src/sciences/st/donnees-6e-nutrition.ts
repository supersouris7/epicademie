/**
 * Faits du chapitre « Nutrition » (6e, lot st-6e-04). Chaque fait cite son identifiant de source (registre
 * `sources.ts`) et la citation exacte : programme du cycle 3, Trésor de la langue française informatisé (CNRTL),
 * Dictionnaire de l'Académie française et Santé publique France. Les expériences, pesées, relevés, recettes et
 * chaînes alimentaires des exercices sont inventés pour l'exercice : ils illustrent ces faits, ils ne sont pas des
 * faits.
 */
import { PROGRAMME, type Fait } from './donnees.ts';

const fait = (id: string, source: string, citation: string): Fait => ({ id, source, citation });
const prog = (id: string, citation: string) => fait(id, PROGRAMME, citation);
const tl = (id: string, article: string, citation: string) => fait(id, `cnrtl-${article}`, citation);
const ac = (id: string, article: string, citation: string) => fait(id, `academie-${article}`, citation);
const SPF = 'spf-listeriose';

export const FAITS_NUTRITION_6E: readonly Fait[] = [
  // Besoins des végétaux et origine de la matière.
  prog(
    'besoins-production',
    'Concevoir et mettre en œuvre des expériences pour relier la production de matière par les végétaux et leurs besoins (lumière, eau, sels minéraux, dioxyde de carbone).',
  ),
  tl(
    'racine',
    'racine',
    'qui permet la fixation du végétal dans le sol tout en assurant son alimentation en eau et en sels minéraux',
  ),
  tl(
    'etiolement',
    'etiolement',
    "Lorsque les plantes ne sont pas suffisamment éclairées, elles s'allongent indéfiniment, en ne produisant qu'une tige grêle",
  ),
  ac('engrais', 'engrais', "Matière d'origine organique ou chimique que l'on mêle à la terre pour la fertiliser."),
  prog(
    'production-primaire',
    'Justifier la place des végétaux dans les chaînes alimentaires par leur propriété de production primaire.',
  ),
  prog(
    'animaux-matiere',
    'Relier la production de matière par les animaux à leur consommation de nourriture provenant d’autres êtres vivants.',
  ),
  ac(
    'autotrophe',
    'autotrophe',
    "Capable d'élaborer des substances organiques à partir d'éléments minéraux. Les plantes vertes sont autotrophes.",
  ),
  ac(
    'heterotrophe',
    'heterotrophe',
    'utilisent les matières organiques produites par les végétaux chlorophylliens ou par des animaux. La plupart des animaux sont hétérotrophes.',
  ),
  ac(
    'photosynthese',
    'photosynthese',
    "Synthèse de substances organiques réalisée, sous l'action de la lumière, par les végétaux chlorophylliens à partir de l'eau, des sels minéraux et du dioxyde de carbone qu'ils puisent dans leur milieu naturel.",
  ),
  tl(
    'respiration',
    'respiration',
    "Ensemble des fonctions par lesquelles sont assurés les échanges gazeux de l'organisme (absorption d'oxygène et élimination de gaz carbonique).",
  ),
  // Transformations alimentaires.
  prog(
    'fermentation-programme',
    'Réaliser une transformation alimentaire impliquant des microorganismes effectuant une fermentation et identifier certains paramètres d’influence.',
  ),
  prog(
    'pain-yaourt',
    'Réaliser une transformation alimentaire (pain ou yaourt par exemple) et identifier son origine biologique (levure ou ferment lactique).',
  ),
  ac(
    'fermentation',
    'fermentation',
    "Transformation chimique de substances organiques sous l'action de certaines enzymes.",
  ),
  tl('pasteur', 'fermentation', "Pasteur (...) démontra que la fermentation est toujours le fait d'êtres vivants"),
  tl(
    'levure',
    'levure',
    'Champignon unicellulaire apte à la fermentation alcoolique des solutions sucrées, ou à faire lever la pâte du pain.',
  ),
  ac(
    'levure-chimique',
    'levure',
    'Levure chimique, substance dégageant du gaz carbonique à la chaleur et qui sert de levain en biscuiterie et en pâtisserie.',
  ),
  ac(
    'levain',
    'levain',
    'Morceau de pâte ayant subi une fermentation et qui, mêlé à la pâte dont on veut faire le pain, les brioches, etc., sert à la faire lever.',
  ),
  tl(
    'yaourt',
    'yaourt',
    "Aliment lacté à base de lait de vache ou de brebis, obtenu par l'action de ferments lactiques d'origine bulgare et non égoutté.",
  ),
  ac(
    'ferments-lactiques',
    'lactique',
    'Ferments lactiques, microorganismes qui se trouvent dans le lait non stérilisé et qui, transformant le lactose en acide lactique, provoquent la coagulation de la caséine.',
  ),
  tl('choucroute', 'choucroute', 'Chou émincé ayant fermenté dans une saumure aromatisée'),
  tl('saumure', 'saumure', 'Préparation liquide fortement salée'),
  tl(
    'fromage',
    'fromage',
    "Substance alimentaire résultant de la fermentation du caillé sous l'action de la présure sur le lait",
  ),
  tl('boulanger', 'boulanger', 'Pétrir la pâte et la faire cuire pour en faire du pain'),
  // Micro-organismes et conservation.
  tl('micro-organisme', 'micro-organisme', 'Organisme vivant, visible uniquement au microscope.'),
  tl('bacterie', 'bacterie', 'Micro-organisme uni-cellulaire'),
  tl('moisissure', 'moisissure', 'Champignon microscopique, de couleur verdâtre ou blanchâtre'),
  ac('pathogene', 'pathogene', 'Qui produit ou est de nature à produire une maladie.'),
  prog(
    'conservation-programme',
    'Relier les processus de conservation des aliments et la limitation des risques sanitaires (salaison, conservation au froid, stérilisation, etc.).',
  ),
  ac('salaison', 'salaison', 'Action de saler des viandes ou d’autres aliments afin de les conserver.'),
  tl(
    'refrigeration',
    'refrigeration',
    "Opération consistant à abaisser la température (entre 0° et 4° ) d'une denrée, d'un local, afin de permettre la conservation.",
  ),
  tl(
    'congelateur',
    'congelateur',
    "Appareil frigorifique permettant d'obtenir des températures inférieures à —20 ° C et de conserver des produits congelés.",
  ),
  ac(
    'pasteurisation',
    'pasteurisation',
    'Procédé de conservation de certains aliments consistant à les chauffer rapidement sans les faire bouillir, puis à les refroidir brusquement pour détruire les bactéries pathogènes.',
  ),
  tl(
    'lait-sterilise',
    'lait',
    'Lait dont les germes vivants sont totalement détruits par un traitement thermique approprié et qui peut être conservé pendant plusieurs mois.',
  ),
  ac(
    'appertisation',
    'appertisation',
    "Procédé de conservation de produits alimentaires par stérilisation sous l'action de la chaleur, dans un récipient hermétiquement clos.",
  ),
  tl(
    'appert',
    'appertisation',
    'dér. du nom propre Appert (Nicolas-François vers 1750-1841) inventeur français de ce procédé',
  ),
  tl(
    'deshydratation',
    'deshydratation',
    "Opération consistant à réduire, aux fins de conservation, l'eau contenue dans certains fruits et légumes.",
  ),
  tl('fumage', 'fumage', "Action d'exposer une denrée à la fumée pour en assurer la conservation."),
  fait('froid-reglage', SPF, 'S’assurer que la température du réfrigérateur est suffisamment basse (+4°C)'),
  fait('mains', SPF, 'Se laver les mains après la manipulation d’aliments non cuits'),
  fait('separer', SPF, 'Conserver les aliments crus séparément des aliments cuits ou prêts à être consommés'),
  fait('dates', SPF, 'Respecter les dates limites de consommation.'),
  fait(
    'nettoyer',
    SPF,
    'Nettoyer les plans de travail après avoir manipulé des aliments crus, et bien nettoyer les ustensiles de cuisine ayant été en contact avec ces aliments',
  ),
];

/** Source rédigée et identifiants de sources d'une notion, à partir des faits qu'elle utilise. */
export function referencesNutrition(...ids: readonly string[]) {
  const faits = ids.map((id) => {
    const f = FAITS_NUTRITION_6E.find((x) => x.id === id);
    if (!f) throw new Error(`Fait inconnu : ${id}`);
    return f;
  });
  return {
    source: `Programme du cycle 3, 6e (BOEN n° 31 du 30 juillet 2020 et n° 25 du 22 juin 2023) et textes cités : ${faits.map((f) => `« ${f.citation} »`).join(' ; ')}.`,
    sources: [...new Set([PROGRAMME, ...faits.map((f) => f.source)])],
  };
}
