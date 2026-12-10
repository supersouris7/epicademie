/**
 * Faits du chapitre « La Terre dans le système solaire » (CM1, lot st-cm1-05). Chaque fait cite son identifiant
 * de source (registre `sources.ts`) et la citation exacte : programme du cycle 3 (BOEN n° 31 du 30 juillet 2020
 * et n° 25 du 22 juin 2023, Éduscol) et Dictionnaire de l’Académie française, 9e édition (publié par le CNRTL).
 * Les maquettes, relevés et durées des exercices sont inventés et annoncés comme données de l’exercice :
 * ce ne sont pas des faits.
 */
import { PROGRAMME, type Fait } from './donnees.ts';

const fait = (id: string, source: string, citation: string): Fait => ({ id, source, citation });
const prog = (id: string, citation: string) => fait(id, PROGRAMME, citation);

export const FAITS_SYSTEME_SOLAIRE: readonly Fait[] = [
  // Le système solaire.
  prog('situer-terre', 'Situer la terre dans le système solaire.'),
  fait(
    'soleil-centre',
    'academie-soleil',
    'Étoile qui constitue le centre du système solaire, qui éclaire la Terre, lui apporte de la chaleur et en rythme la vie.',
  ),
  fait(
    'etoile-def',
    'academie-etoile',
    'Corps céleste qui entretient sa propre source d’énergie et brille de sa lumière propre.',
  ),
  fait(
    'planete-def',
    'academie-planete',
    'Astre de masse importante et de forme presque sphérique, qui se meut autour du Soleil en traçant une orbite qu’il occupe seul.',
  ),
  fait('planete-lumiere', 'academie-planete', 'Une planète reçoit sa lumière du Soleil.'),
  fait('astre-def', 'academie-astre', 'Tout corps céleste (étoile, planète, satellite naturel).'),
  fait(
    'orbite-def',
    'academie-orbite',
    'Trajectoire décrite, sous l’action d’un champ de forces, par un corps céleste ou un satellite artificiel qui gravite autour d’une planète, d’une étoile.',
  ),
  fait(
    'lune-reflechit',
    'academie-lune',
    'Astre satellite de la terre, qui réfléchit sur elle la lumière qu’il reçoit du soleil.',
  ),
  fait(
    'satellite-def',
    'academie-satellite',
    'Corps céleste qui tourne autour d’un astre selon une orbite elliptique. La Lune est le satellite de la Terre.',
  ),
  // Le jour et la nuit.
  prog(
    'rotation-revolution-durees',
    'Le mouvement de révolution de la Terre autour du Soleil, du point de vue héliocentrique, et le mouvement de rotation de la Terre par rapport à l’axe des pôles sont introduits pour définir la durée d’une année et la durée d’un jour.',
  ),
  fait(
    'rotation-def',
    'academie-rotation',
    'Mouvement circulaire que décrit un corps tournant autour d’un point ou d’un axe fixes.',
  ),
  fait(
    'axe-terre',
    'academie-axe',
    'Ligne fictive autour de laquelle s’effectue la rotation d’un objet réel ou théorique. L’axe de la Terre. L’axe de rotation d’une planète.',
  ),
  fait(
    'poles-terre',
    'academie-pole',
    'Chacun des deux points fixes d’un astre, d’une planète diamétralement opposés et situés à l’intersection de la surface de cet astre et de son axe de rotation. Les pôles Nord et Sud de la Terre, de Mars.',
  ),
  fait(
    'jour-24h',
    'academie-jour',
    'Désigne proprement l’intervalle de vingt-quatre heures calculé en se référant à la rotation de la Terre autour de son axe à partir d’un méridien déterminé',
  ),
  fait(
    'jour-naturel',
    'academie-jour',
    'Se dit couramment, par opposition à Nuit, du temps qui s’écoule, en un lieu donné de la terre, entre le lever et le coucher du soleil',
  ),
  // Les saisons.
  prog(
    'saisons-duree-jour',
    'La variation des durées du jour et de la nuit au cours des saisons résulte de la variation de l’inclinaison apparente du Soleil pour un observateur placé en un point donné de la surface du globe.',
  ),
  fait(
    'an-revolution',
    'academie-an',
    'Durée conventionnelle, voisine de celle d’une révolution de la Terre autour du Soleil. L’an se compose de douze mois répartis en quatre saisons.',
  ),
  fait(
    'saison-def',
    'academie-saison',
    'Dans les régions de climat tempéré, l’une des quatre parties de l’année durant chacune trois mois, et dont deux commencent aux solstices, les deux autres aux équinoxes. Les quatre saisons sont le printemps, l’été, l’automne et l’hiver.',
  ),
  fait('revolution-soleil', 'academie-revolution', 'La révolution de la Terre autour du Soleil.'),
  // La Lune.
  prog('phases-lune', 'Observer, schématiser et nommer les phases de la Lune.'),
  fait(
    'phase-def',
    'academie-phase',
    'Chacun des aspects successifs que présentent, pour un observateur terrestre, la Lune et certaines planètes au cours de leur révolution, suivant la manière dont elles reçoivent la lumière du Soleil. La nouvelle lune, le premier quartier et la pleine lune sont des phases de la Lune.',
  ),
  fait(
    'quartier-def',
    'academie-quartier',
    'Phase de la Lune au cours de laquelle la moitié du disque lunaire est visible. Premier quartier, qui suit la nouvelle lune. Dernier quartier, qui suit la pleine lune.',
  ),
];

export function references(...ids: readonly string[]) {
  const faits = ids.map((id) => {
    const f = FAITS_SYSTEME_SOLAIRE.find((x) => x.id === id);
    if (!f) throw new Error(`Fait inconnu : ${id}`);
    return f;
  });
  return {
    source: `Programme du cycle 3, CM1 (BOEN n° 31 du 30 juillet 2020 et n° 25 du 22 juin 2023) et textes cités : ${faits.map((f) => `« ${f.citation} »`).join(' ; ')}.`,
    sources: [...new Set([PROGRAMME, ...faits.map((f) => f.source)])],
  };
}
