/**
 * Contenu et règles du Campus (docs/adr/0064, docs/contenus/campus.md) : quartiers, équipements, niveaux, prix, cartes de
 * décision des campagnes. Fonctions pures, partagées par le serveur et par les tests de bout en bout.
 */
export { buildCampaign, quarterOf, targetName, GENERATORS } from './campaigns.ts';
export { DECOR, EQUIPMENT, EVENTS, MONUMENTS, PROJECTS, QUARTERS, equipmentDef } from './catalog.ts';
export {
  campusState,
  CampusRefusal,
  cardView,
  checkDecorBuy,
  checkFund,
  checkRun,
  checkSensor,
  complete,
  initialData,
  isFirstRun,
  isUnlocked,
  nextCost,
  nextObjective,
  openEvent,
  placeDecor,
  starsFor,
  starsTotal,
  step,
  type CampusData,
  type Completion,
  type EquipProgress,
  type RunState,
  type Unlock,
  type UnlockState,
  type Wallet,
} from './rules.ts';
export { createCampusSim, CampusConflict } from './sim.ts';
export type { Campaign, CardDef } from './model.ts';
