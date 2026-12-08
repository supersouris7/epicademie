import { useState } from 'react';

export interface Unlock {
  readonly id: number;
  readonly level: number;
}

/**
 * Niveau de difficulté d'une notion à chaque question : annonce le passage à un niveau plus haut (jamais une
 * descente, jamais le niveau de départ de la partie). `plan` : la question affichée (null avant la première).
 */
export function useLevelUnlocked(plan: { skillId: string; level: number; variant: boolean } | null | undefined) {
  const [seen, setSeen] = useState<{ levels: Readonly<Record<string, number>>; unlock: Unlock | null }>({
    levels: {},
    unlock: null,
  });
  // Mise à jour pendant le rendu (modèle recommandé par React) : une seule fois par changement de niveau.
  if (plan && !plan.variant && seen.levels[plan.skillId] !== plan.level) {
    const before = seen.levels[plan.skillId];
    const up = before !== undefined && plan.level > before;
    setSeen({
      levels: { ...seen.levels, [plan.skillId]: plan.level },
      unlock: up ? { id: (seen.unlock?.id ?? 0) + 1, level: plan.level } : seen.unlock,
    });
  }
  return seen.unlock;
}
