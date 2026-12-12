import { E, o } from './gabarit.ts';
import type { Referential } from './types.ts';

/**
 * Référentiel d'évaluation d'histoire (Arène), CM1 → 3e. Une compétence par chapitre de
 * `histoire/` et de `emc/` (matière histoire, domaines `reperes` et `emc`).
 * Les prérequis suivent la progression du programme : repères du temps long, puis temps des
 * rois et Révolution, puis monde antique et sociétés, puis XIXe-XXe siècles ; l'EMC suit
 * vivre en société puis en République.
 */
export const HISTOIRE_REFERENTIAL: Referential = {
  subject: 'histoire',
  version: 1,
  grades: {
    cm1: [
      E('hcm1-reperes'),
      o('hcm1-avant-la-france', 'hcm1-reperes'),
      E('hcm1-temps-des-rois', 'hcm1-reperes'),
      E('hcm1-se-reperer', 'hcm1-reperes'),
      E('emcm1-faire-societe'),
      o('emcm1-civisme-numerique', 'emcm1-faire-societe'),
    ],
    cm2: [
      E('hcm2-reperes', 'hcm1-reperes'),
      E('hcm1-revolution-empire', 'hcm1-temps-des-rois'),
      o('hcm2-temps-republique', 'hcm1-revolution-empire'),
      o('hcm2-age-industriel', 'hcm2-temps-republique'),
      E('hcm2-guerres-europe', 'hcm1-revolution-empire'),
      o('hcm2-se-reperer', 'hcm2-reperes'),
      E('emcm2-vivre-republique', 'emcm1-faire-societe'),
      o('emcm2-sinformer-en-ligne', 'emcm2-vivre-republique'),
    ],
    '6e': [
      E('h6-reperes', 'hcm2-reperes'),
      o('h6-humanite-migrations', 'h6-reperes'),
      o('h6-recits-fondateurs', 'h6-reperes'),
      E('h6-empire-romain', 'h6-reperes'),
      E('h6-se-reperer', 'h6-reperes'),
      E('em6-societe-democratique', 'emcm2-vivre-republique'),
      o('em6-vie-privee', 'em6-societe-democratique'),
    ],
    '5e': [
      E('h5-chretientes-islam', 'h6-empire-romain'),
      E('h5-occident-feodal', 'h5-chretientes-islam'),
      o('h5-transformations-europe', 'h5-occident-feodal'),
      o('h5-se-reperer', 'h6-se-reperer'),
      E('em5-egalite-fraternite', 'em6-societe-democratique'),
      o('em5-discours-haine', 'em5-egalite-fraternite'),
    ],
    '4e': [
      E('h4-xviiie-siecle', 'h5-transformations-europe'),
      E('h4-europe-monde-xixe', 'h4-xviiie-siecle'),
      o('h4-france-xixe', 'h4-europe-monde-xixe'),
      o('h4-se-reperer', 'h5-se-reperer'),
      E('em4-droits-libertes', 'em5-egalite-fraternite'),
      o('em4-liberte-expression', 'em4-droits-libertes'),
    ],
    '3e': [
      E('h3-guerres-totales', 'h4-europe-monde-xixe'),
      E('h3-seconde-guerre', 'h3-guerres-totales'),
      E('h3-monde-depuis-1945', 'h3-seconde-guerre'),
      o('h3-republique-repensee', 'h4-france-xixe'),
      o('h3-se-reperer', 'h4-se-reperer'),
      E('em3-faire-vivre-democratie', 'em4-droits-libertes'),
      o('em3-medias-opinion', 'em3-faire-vivre-democratie'),
    ],
  },
};
