/**
 * Contenu et règles du Campus v4 (docs/adr/0066, docs/contenus/campus.md) : cinq arbres, banques de questions, prix,
 * choix de voie, étoiles et remboursement. Fonctions pures, partagées par le serveur et par les tests de bout en bout.
 */
export { BANK, type Question as CampusQuestionDef } from './bank/index.ts';
export { ALL_STEPS, BUILDINGS, building, stepDef, type BuildingDef, type LaneDef, type StepDef } from './tree.ts';
export {
  CampusRefusal,
  EMPTY_BUILDING,
  answer,
  bankOf,
  campusState,
  choiceOrder,
  firstStepFree,
  initialData,
  pickQuestions,
  priceOf,
  refundOf,
  replay,
  reset,
  siteView,
  starsFor,
  unlock,
  variantId,
  type Answered,
  type BuildingData,
  type CampusData,
  type SiteData,
  type Unlocked,
} from './rules.ts';
export { createCampusSim, CampusConflict } from './sim.ts';
