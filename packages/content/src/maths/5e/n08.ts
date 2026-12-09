import type { Sens, SensType } from '../../types.ts';

/**
 * Lot ma-5e-n08 (fonctions, programmation) : phrases « sens » des notions. Chaque citation reprend mot pour mot
 * le programme de mathématiques du cycle 4 (BO n°10 du 5 mars 2026).
 */
const PROGRAMME = 'maths-cycle4-2026';

const sens = (type: SensType, text: string, citation: string): Sens => ({ type, text, source: PROGRAMME, citation });

export const SENS = {
  fonction: sens(
    'savais-tu',
    'Dès la 5e, on emploie l’expression « en fonction de ».',
    'Dès la cinquième, on emploie l’expression « en fonction de ».',
  ),
  grandeurs: sens(
    'savais-tu',
    'La notion de fonction apparaît d’abord avec des grandeurs, en proportionnalité ou non.',
    'La notion de fonction apparait d’abord dans le cadre des grandeurs, avec des situations simples de proportionnalité ou de non proportionnalité.',
  ),
  graphique: sens(
    'usage',
    'Un graphique peut être une courbe ou un nuage de points : tu apprends à le lire et à l’interpréter.',
    'Lire et interpréter un graphique cartésien donné par une courbe ou un nuage de points.',
  ),
  prevoir: sens(
    'usage',
    'Tu apprends à prévoir la valeur d’un programme avant de l’exécuter.',
    'Prévoir la valeur d’une expression informatique avant son exécution.',
  ),
  boucle: sens(
    'usage',
    'Une boucle répète une série d’instructions un nombre précis de fois.',
    'Effectuer une boucle inconditionnelle simple permettant de répéter une séquence linéaire d’instructions un nombre précis de fois.',
  ),
} as const;
