import { createContext, useContext, useLayoutEffect, useSyncExternalStore, type ReactNode } from 'react';

/**
 * Menus de la partie sur téléphone tenu droit. Le HUD n'y affiche plus ni équipements, ni drapeau, ni Pause
 * (place gagnée pour l'énoncé) : il les confie
 * - à l'onglet « Équipement » (icône du sac) de la barre d'outils de la question, pour les équipements seuls ;
 * - à son propre petit menu (toucher le HUD), pour le signalement et la Pause.
 */
export interface GameMenuEntries {
  readonly equipment?: ReactNode;
  /** Au moins un équipement à proposer (sinon, pas d'onglet). */
  readonly hasEquipment?: boolean;
  readonly report?: ReactNode;
  readonly onPause?: () => void;
}

interface State {
  readonly entries: GameMenuEntries | null;
}

let state: State = { entries: null };
const listeners = new Set<() => void>();

function update(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => void listeners.delete(l);
}

/** Le HUD confie ses boutons au menu (à chaque rendu, sans effet sur le HUD lui-même). */
export function usePublishGameMenu(entries: GameMenuEntries, enabled: boolean) {
  useLayoutEffect(() => {
    if (enabled) update({ entries });
  });
  useLayoutEffect(
    () => () => {
      if (state.entries) update({ entries: null });
    },
    [],
  );
}

/** Contenu du menu publié par le HUD (null : rien à présenter). */
export const useGameMenu = () => useSyncExternalStore(subscribe, () => state.entries);

/**
 * Dans les menus du téléphone : de quoi les refermer (après un équipement utilisé, la Pause). Absent (null) sur
 * tablette et ordinateur, où les boutons gardent leur forme de pastille d'icône.
 */
export const MenuClose = createContext<(() => void) | null>(null);
export const useMenuClose = () => useContext(MenuClose);
