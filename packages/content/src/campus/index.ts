/**
 * Contenu et règles du Campus (docs/adr/0063, docs/contenus/campus.md) : équipements, niveaux, prix, questions des
 * campagnes. Fonctions pures, partagées par le serveur et par les tests de bout en bout.
 */
export {
  campaignFee,
  campusQuestions,
  campusState,
  equipmentDef,
  initialProgress,
  isUnlocked,
  nextCost,
  type Progress,
  type ProgressMap,
} from './rules.ts';
export type { CampusQ } from './station.ts';
export { createCampusSim, CampusConflict } from './sim.ts';
