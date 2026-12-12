import type { Chapter } from '../types.ts';
import { COMPARER_OBLIGER_CHAPTER } from './comparer-obliger.ts';
import { COMPRENDRE_3E_CHAPTER } from './comprendre-3e.ts';
import { COMPRENDRE_4E_CHAPTER } from './comprendre-4e.ts';
import { ECOUTER_COMPRENDRE_CHAPTER } from './ecouter-comprendre.ts';
import { FUTUR_CHAPTER } from './futur.ts';
import { GERONDIF_FUTUR_IMPERATIF_CHAPTER } from './gerondif-futur-imperatif.ts';
import { GROUPE_NOMINAL_3E_CHAPTER } from './groupe-nominal-3e.ts';
import { GROUPE_NOMINAL_CHAPTER } from './groupe-nominal.ts';
import { GOUTS_QUANTITES_CHAPTER } from './gouts-quantites.ts';
import { IMPARFAIT_CHAPTER } from './imparfait.ts';
import { PASSE_COMPOSE_CHAPTER } from './passe-compose.ts';
import { PASSE_SIMPLE_CHAPTER } from './passe-simple.ts';
import { PRESENT_IRREGULIERS_CHAPTER } from './present-irreguliers.ts';
import { PRESENT_CHAPTER } from './present-reguliers.ts';
import { SER_ESTAR_HAY_CHAPTER } from './ser-estar-hay.ts';
import { SPANISH_PRESENTATION_CHAPTER } from './se-presenter.ts';
import { SUBJ_IMPARFAIT_CHAPTER } from './subj-imparfait.ts';
import { SUBJONCTIF_CHAPTER } from './subjonctif.ts';

/**
 * Espagnol, de la 5e à la 3e (LV2 au cycle 4 ; docs/adr/0024-contenus-hors-maths.md).
 * Règle : sources institutionnelles seulement (21/11/2026).
 * - Toutes les formes conjuguées viennent du Diccionario de la lengua española de la Real
 *   Academia Española (dle.rae.es, tableaux « Indicativo »), récupérées par scripts/rae.ts.
 * - Progression par niveau du CECRL (A1 en 5e, A2 en fin de cycle) : Éduscol, repères annuels
 *   de progression du cycle 4 en langues vivantes.
 */

export const ESPAGNOL_CHAPTERS: readonly Chapter[] = [
  SPANISH_PRESENTATION_CHAPTER,
  PRESENT_CHAPTER,
  SER_ESTAR_HAY_CHAPTER,
  GROUPE_NOMINAL_CHAPTER,
  GOUTS_QUANTITES_CHAPTER,
  ECOUTER_COMPRENDRE_CHAPTER,
  PRESENT_IRREGULIERS_CHAPTER,
  GERONDIF_FUTUR_IMPERATIF_CHAPTER,
  IMPARFAIT_CHAPTER,
  PASSE_SIMPLE_CHAPTER,
  COMPARER_OBLIGER_CHAPTER,
  COMPRENDRE_4E_CHAPTER,
  FUTUR_CHAPTER,
  PASSE_COMPOSE_CHAPTER,
  SUBJONCTIF_CHAPTER,
  GROUPE_NOMINAL_3E_CHAPTER,
  SUBJ_IMPARFAIT_CHAPTER,
  COMPRENDRE_3E_CHAPTER,
];
