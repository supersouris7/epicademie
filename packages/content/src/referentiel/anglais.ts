import { E, o } from './gabarit.ts';
import type { Referential } from './types.ts';

/**
 * Référentiel d'anglais, CM1 → 3e. Une compétence par chapitre de `anglais/` (domaine unique « langue »).
 * Chaque classe reprend, pour ses chapitres jumeaux, le chapitre de la classe précédente comme prérequis principal.
 */
export const ANGLAIS_REFERENTIAL: Referential = {
  subject: 'anglais',
  version: 1,
  grades: {
    cm1: [
      E('acm1-se-presenter'),
      E('acm1-be', 'acm1-se-presenter'),
      E('acm1-famille-corps', 'acm1-se-presenter'),
      E('acm1-gouts-capacites', 'acm1-be'),
      E('acm1-possessifs', 'acm1-be', 'acm1-famille-corps'),
      o('acm1-temps', 'acm1-se-presenter'),
      E('acm1-ecouter-comprendre', 'acm1-se-presenter'),
    ],
    cm2: [
      E('acm2-se-situer', 'acm1-be'),
      E('acm2-la-journee', 'acm1-temps'),
      E('acm2-ecole-nourriture-animaux', 'acm1-famille-corps'),
      E('acm2-pluriel', 'acm1-possessifs', 'acm1-famille-corps'),
      E('acm2-poser-questions', 'acm1-be'),
      E('acm2-ecouter-comprendre', 'acm1-ecouter-comprendre'),
    ],
    '6e': [
      E('a6-present-simple', 'acm2-la-journee'),
      E('a6-be-preterit', 'acm2-poser-questions'),
      E('a6-be-ing', 'a6-present-simple'),
      E('a6-groupe-nominal', 'acm2-pluriel'),
      E('a6-pronoms', 'acm2-pluriel'),
      o('a6-modaux-imperatif', 'acm1-gouts-capacites'),
      o('a6-temps-espace-mots', 'acm2-se-situer'),
      E('a6-ecouter-comprendre', 'acm2-ecouter-comprendre'),
      o('a6-vocabulaire-thematique', 'acm2-ecole-nourriture-animaux'),
    ],
    '5e': [
      E('a5-present', 'a6-present-simple', 'a6-be-ing'),
      E('a5-verbes-irreguliers', 'a6-be-preterit', 'a6-present-simple'),
      E('a5-futur', 'a5-present'),
      E('a5-groupe-nominal-pronoms', 'a6-pronoms', 'a6-groupe-nominal'),
      E('a5-modaux-souhait-opinion', 'a6-modaux-imperatif'),
      o('a5-relier-situer', 'a6-temps-espace-mots'),
      E('a5-ecouter-comprendre', 'a6-ecouter-comprendre'),
      o('a5-vocabulaire-thematique', 'a6-vocabulaire-thematique'),
    ],
    '4e': [
      E('a4-passe', 'a5-verbes-irreguliers'),
      E('a4-present-perfect', 'a5-verbes-irreguliers', 'a4-passe'),
      E('a4-futur-conditionnel', 'a5-futur'),
      E('a4-modaux-pronoms', 'a5-modaux-souhait-opinion', 'a5-groupe-nominal-pronoms'),
      E('a4-comparatif', 'a5-groupe-nominal-pronoms'),
      o('a4-situer-temps', 'a5-relier-situer'),
      E('a4-ecouter-comprendre', 'a5-ecouter-comprendre'),
      o('a4-vocabulaire-thematique', 'a5-vocabulaire-thematique'),
    ],
    '3e': [
      E('a3-present-perfect', 'a4-present-perfect', 'a4-passe'),
      E('a3-hypothese-regret', 'a4-futur-conditionnel'),
      E('a3-modalite', 'a4-modaux-pronoms'),
      E('a3-passif', 'a3-present-perfect'),
      E('a3-groupe-nominal', 'a4-comparatif'),
      o('a3-questions-connecteurs', 'a4-situer-temps'),
      E('a3-ecouter-comprendre', 'a4-ecouter-comprendre'),
      o('a3-vocabulaire-thematique', 'a4-vocabulaire-thematique'),
    ],
  },
};
