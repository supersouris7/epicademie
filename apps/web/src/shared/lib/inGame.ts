import { create } from 'zustand';

/**
 * Ce que dit la partie à l'écran, posé par `useBackGuard` (gameExit.ts) : `true` en cours, `false`
 * terminée (bilan), `null` quand aucun écran ne le signale (l'adresse fait alors foi).
 */
export const useGameFlag = create<{ readonly playing: boolean | null }>(() => ({ playing: null }));
