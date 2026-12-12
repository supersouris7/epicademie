import { E, o } from './gabarit.ts';
import type { Referential } from './types.ts';

/**
 * Référentiel d'espagnol, 5e → 3e (LV2). Une compétence par chapitre de `espagnol/` (domaine unique « langue »).
 * La 4e et la 3e ont moins de 6 chapitres en ligne : tout nouveau chapitre s'ajoute ici avec `version` + 1.
 */
export const ESPAGNOL_REFERENTIAL: Referential = {
  subject: 'espagnol',
  version: 3,
  grades: {
    '5e': [
      E('e5-se-presenter'),
      E('e5-present', 'e5-se-presenter'),
      E('e5-ser-estar-hay', 'e5-se-presenter'),
      E('e5-groupe-nominal', 'e5-se-presenter'),
      E('e5-gouts-quantites', 'e5-groupe-nominal'),
      E('e5-ecouter-comprendre', 'e5-se-presenter'),
    ],
    '4e': [
      E('e4-irreguliers', 'e5-present'),
      E('e4-gerondif-futur-imperatif', 'e4-irreguliers'),
      E('e4-imparfait', 'e5-present'),
      E('e4-passe', 'e5-present'),
      E('e4-comparer-obliger', 'e5-groupe-nominal', 'e4-irreguliers'),
      E('e4-ecouter-comprendre', 'e5-ecouter-comprendre'),
    ],
    '3e': [
      E('e3-futur', 'e4-irreguliers'),
      E('e3-passe-compose', 'e4-passe', 'e5-present'),
      o('e3-subjonctif-imparfait', 'e4-passe'),
      E('e3-subjonctif', 'e3-passe-compose'),
      E('e3-groupe-nominal', 'e5-groupe-nominal'),
      E('e3-ecouter-comprendre', 'e4-ecouter-comprendre'),
    ],
  },
};
