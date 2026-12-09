import type { SkillProgress } from '@epicademie/shared';

/** Cinq notions de maths (5e) : de quoi débloquer les défis ; la 1re est tirée quand le hasard vaut 0. */
const DEFI_SKILLS = ['m5-tables', 'm5-euclide', 'm5-decomposer', 'm5-produits-decimaux', 'm5-fois-10'];

/** Progression avec les `count` premières notions médaillées (`best` : 3 bronze, 5 or). */
export const medalled = (count = DEFI_SKILLS.length, best = 3): SkillProgress[] =>
  DEFI_SKILLS.slice(0, count).map((skillId) => ({
    skillId,
    stage: 1,
    due: null,
    attempts: 5,
    correct: best,
    recent: [true],
    maintained: 0,
    best,
    lastPracticed: null,
  }));

/** Médailles affichées dans un élément, dans l'ordre : palier de l'image, « aucune » (creux) tant qu'elle n'est pas gagnée. */
export const medalsIn = (el: Element): string[] =>
  [...el.querySelectorAll('img[src*="/rewards/medals/"], [data-testid="medal-hollow"]')].map((node) => {
    if (node.tagName !== 'IMG') return 'aucune';
    const tier = /medals\/(\w+)\.(?:webp|svg)/.exec(node.getAttribute('src') ?? '')?.[1] ?? '';
    return tier === 'none' ? 'aucune' : tier;
  });
