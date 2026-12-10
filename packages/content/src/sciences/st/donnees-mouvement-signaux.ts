/**
 * Faits du chapitre « Mouvements, lumière et ombres » (CM1, lot st-cm1-07). Chaque fait cite son identifiant
 * de source (registre `sources.ts`) et la citation exacte : programme du cycle 3 (BOEN n° 31 du 30 juillet 2020
 * et n° 25 du 22 juin 2023, Éduscol), Dictionnaire de l’Académie française (9e édition, publié par le CNRTL) et
 * Trésor de la langue française informatisé (CNRTL), consultés le 2026-12-10. Les scènes de classe (marques au
 * sol, lampe, figurine, rideau…) sont inventées pour les exercices : ce ne sont pas des faits.
 */
import { PROGRAMME, type Fait } from './donnees.ts';

const fait = (id: string, source: string, citation: string): Fait => ({ id, source, citation });
const prog = (id: string, citation: string) => fait(id, PROGRAMME, citation);

export const FAITS_MOUVEMENT_SIGNAUX: readonly Fait[] = [
  // Mesurer un déplacement.
  prog('mesurer-distance', 'Mesurer une distance lors du déplacement d’un objet.'),
  prog('mesurer-duree', 'Mesurer une durée, comme intervalle entre deux instants, lors du déplacement d’un objet.'),
  prog('conversions', 'Effectuer des conversions d’unités de distance et de temps.'),
  // Matériaux et lumière.
  prog(
    'materiaux-lumiere',
    'Observer et classer des objets selon qu’ils sont transparents, opaques à la lumière ou translucides.',
  ),
  // Ombres.
  fait('ombre-def', 'academie-ombre', 'Obscurité relative que cause un corps opaque en interceptant la lumière'),
  fait(
    'ombre-figure',
    'cnrtl-ombre',
    'Figure sombre projetée par un corps qui intercepte la lumière, et reproduisant plus ou moins exactement le contour de ce corps.',
  ),
  fait('ombre-portee', 'cnrtl-ombre', 'Ombre portée. Ombre projetée par un corps sur un plan quelconque.'),
  // La Lune et ses phases.
  prog('phases-lune', 'Observer, schématiser et nommer les phases de la Lune.'),
  fait(
    'lune-def',
    'academie-lune',
    'Astre satellite de la terre, qui réfléchit sur elle la lumière qu’il reçoit du soleil.',
  ),
  fait(
    'satellite-def',
    'academie-satellite',
    'Corps céleste qui tourne autour d’un astre selon une orbite elliptique. La Lune est le satellite de la Terre.',
  ),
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
  fait('pleine-lune-def', 'academie-lune', 'Pleine lune, phase pendant laquelle elle apparaît éclairée tout entière.'),
  fait(
    'nouvelle-lune-def',
    'academie-lune',
    'Nouvelle lune, se dit de la phase durant laquelle la lune est entièrement obscurcie, avant le premier croissant.',
  ),
];

export function references(...ids: readonly string[]) {
  const faits = ids.map((id) => {
    const f = FAITS_MOUVEMENT_SIGNAUX.find((x) => x.id === id);
    if (!f) throw new Error(`Fait inconnu : ${id}`);
    return f;
  });
  return {
    source: `Programme du cycle 3, CM1 (BOEN n° 31 du 30 juillet 2020 et n° 25 du 22 juin 2023) et textes cités : ${faits.map((f) => `« ${f.citation} »`).join(' ; ')}.`,
    sources: [...new Set([PROGRAMME, ...faits.map((f) => f.source)])],
  };
}
