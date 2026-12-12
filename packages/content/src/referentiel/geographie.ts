import { E, o } from './gabarit.ts';
import type { Referential } from './types.ts';

/**
 * Référentiel d'évaluation de géographie, CM1 → 3e. Une compétence par chapitre de `geographie/`.
 * Peu de chapitres par classe (2 à 5) : la moitié environ est essentielle (Origines et Maîtres).
 * Les prérequis suivent la progression du programme : repères, puis habiter, puis thèmes du cycle 4.
 */
export const GEOGRAPHIE_REFERENTIAL: Referential = {
  subject: 'geographie',
  version: 2,
  grades: {
    cm1: [E('gcm1-lieux')],
    cm2: [
      E('gcm2-regions', 'gcm1-lieux'),
      E('gcm2-departements', 'gcm2-regions'),
      E('gcm2-mieux-habiter', 'gcm1-lieux'),
      o('gcm2-se-deplacer', 'gcm2-mieux-habiter'),
      o('gcm2-internet', 'gcm2-se-deplacer'),
    ],
    '6e': [
      E('g6-prefectures', 'gcm2-departements'),
      E('g6-monde-habite', 'g6-prefectures', 'gcm2-mieux-habiter'),
      E('g6-habiter-metropole', 'g6-monde-habite'),
      o('g6-littoraux', 'g6-monde-habite'),
      o('g6-faible-densite', 'g6-monde-habite'),
    ],
    '5e': [
      E('g5-reperes', 'g6-prefectures'),
      E('g5-demographie-developpement', 'g5-reperes', 'g6-monde-habite'),
      E('g5-ressources-limitees', 'g5-demographie-developpement'),
      o('g5-changement-global', 'g5-ressources-limitees'),
    ],
    '4e': [
      E('g4-reperes', 'g5-reperes'),
      E('g4-urbanisation-monde', 'g4-reperes', 'g6-habiter-metropole'),
      E('g4-mobilites-transnationales', 'g4-urbanisation-monde'),
      o('g4-espaces-mondialisation', 'g4-mobilites-transnationales'),
    ],
    '3e': [
      E('g3-reperes-brevet', 'g4-reperes'),
      E('g3-dynamiques-territoriales', 'g3-reperes-brevet'),
      E('g3-union-europeenne', 'g3-dynamiques-territoriales', 'g4-espaces-mondialisation'),
      o('g3-amenager-territoire', 'g3-dynamiques-territoriales'),
    ],
  },
};
