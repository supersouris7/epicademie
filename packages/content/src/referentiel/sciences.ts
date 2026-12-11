import { E, o } from './gabarit.ts';
import type { Referential } from './types.ts';

/**
 * Référentiel de sciences, CM1 → 3e : une compétence par chapitre de `physique/`, `sciences/svt/`,
 * `sciences/techno/` et `sciences/st/`. Pas de CE2 (le cycle 2 n'a pas de contenu d'évaluation en sciences).
 * Les prérequis suivent la progression du programme : chaque chapitre s'appuie sur son prédécesseur direct
 * dans la même discipline, puis sur un lien de même classe.
 */
export const SCIENCES_REFERENTIAL: Referential = {
  subject: 'sciences',
  version: 3,
  grades: {
    cm1: [E('pcm1-matiere'), o('pcm1-mouvement-energie'), E('vcm1-vivant'), E('tcm1-materiaux-objets', 'pcm1-matiere')],
    cm2: [
      E('pcm2-materiaux-melanges', 'pcm1-matiere'),
      o('pcm2-mouvement-energie', 'pcm1-mouvement-energie'),
      E('vcm2-corps-humain', 'vcm1-vivant'),
      E('vcm2-ecosystemes', 'vcm1-vivant'),
      E('tcm2-objets-programmation', 'pcm1-mouvement-energie'),
    ],
    '6e': [
      E('p6-matiere', 'pcm2-materiaux-melanges'),
      E('p6-mouvements-energie', 'pcm2-mouvement-energie'),
      o('p6-electricite-energie', 'p6-mouvements-energie'),
      o('p6-signal-information', 'p6-electricite-energie'),
      E('v6-vivant', 'vcm2-ecosystemes'),
      o('v6-decomposition', 'v6-vivant'),
      E('v6-nutrition', 'vcm2-corps-humain'),
      E('v6-terre', 'vcm2-ecosystemes'),
      E('t6-materiaux-objets', 'tcm2-objets-programmation'),
    ],
    '5e': [
      o('p5-unites', 'p6-matiere'),
      E('p5-matiere', 'p6-matiere'),
      E('p5-mouvement', 'p6-mouvements-energie'),
      E('p5-energie', 'p6-electricite-energie', 'p5-mouvement'),
      E('v5-terre', 'v6-terre'),
      E('v5-nutrition', 'v6-nutrition'),
      E('v5-corps', 'v5-nutrition'),
      o('v5-classer', 'v6-vivant'),
      E('t5-objets-techniques', 't6-materiaux-objets'),
      o('t5-numerique', 't5-objets-techniques'),
      E('t5-programmer', 'tcm2-objets-programmation'),
    ],
    '4e': [
      E('p4-atomes', 'p5-matiere'),
      E('p4-mouvement', 'p5-mouvement'),
      E('p4-electricite', 'p5-energie'),
      o('p4-signaux', 'p5-unites'),
      o('v4-terre', 'v5-terre'),
      E('v4-reproduction', 'v5-classer'),
      E('v4-nerveux', 'v5-corps'),
      E('v4-action-humaine', 'v5-terre', 'v5-classer'),
      E('t4-chaines', 't5-objets-techniques'),
      E('t4-conception', 't5-objets-techniques'),
      o('t4-objets-communicants', 't4-chaines', 't5-numerique'),
    ],
    '3e': [
      E('p3-constitution', 'p4-atomes'),
      E('p3-gravitation', 'p4-mouvement'),
      E('p3-energie', 'p4-electricite'),
      o('p3-signaux', 'p4-signaux'),
      E('v3-genetique', 'v4-reproduction'),
      E('v3-evolution', 'v3-genetique', 'v5-classer'),
      o('v3-climat', 'v4-action-humaine', 'v4-terre'),
      E('v3-immunite', 'v4-nerveux'),
      o('t3-innovation-cycle-vie', 't4-objets-communicants'),
      E('t3-programmation', 't5-programmer'),
      o('t3-reseaux-cybersecurite', 't4-objets-communicants'),
    ],
  },
};
