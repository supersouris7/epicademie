/**
 * Quand une barre du HUD prend feu, selon la série de bonnes réponses d'affilée. Décor seulement :
 * aucun effet sur les règles du jeu.
 */

/** Braises (feu très bas, quelques étincelles), puis feu doux. */
export type FireLevel = 'embers' | 'flames';

/** Série qui allume le feu doux, par mode. */
export const FIRE_TRIGGERS = { training: 5, defi: 3, boss: 3, duel: 3 } as const;

/** Intensité pour une série : braises à une réponse du seuil, feu doux à partir du seuil. */
export function fireLevel(streak: number, mode: keyof typeof FIRE_TRIGGERS): FireLevel | null {
  const trigger = FIRE_TRIGGERS[mode];
  if (streak >= trigger) return 'flames';
  return streak === trigger - 1 ? 'embers' : null;
}
