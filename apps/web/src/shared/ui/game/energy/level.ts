/**
 * Quand une barre du HUD se charge d'énergie, selon la série de bonnes réponses d'affilée. Décor seulement :
 * aucun effet sur les règles du jeu.
 */

/** Quelques arcs, puis arcs denses avec étincelles, puis surcharge (arcs qui débordent, scintillement rapide). */
export type EnergyLevel = 'arcs' | 'dense' | 'overload';

/** Série qui charge pleinement la barre, par mode. */
export const ENERGY_TRIGGERS = { training: 5, defi: 3, boss: 3, duel: 3 } as const;

/** Série au-delà du seuil qui provoque la surcharge. */
export const OVERLOAD_AFTER = 3;

/** Niveau pour une série : arcs à une réponse du seuil, denses au seuil, surcharge `OVERLOAD_AFTER` plus loin. */
export function energyLevel(streak: number, mode: keyof typeof ENERGY_TRIGGERS): EnergyLevel | null {
  const trigger = ENERGY_TRIGGERS[mode];
  if (streak >= trigger + OVERLOAD_AFTER) return 'overload';
  if (streak >= trigger) return 'dense';
  return streak === trigger - 1 ? 'arcs' : null;
}
