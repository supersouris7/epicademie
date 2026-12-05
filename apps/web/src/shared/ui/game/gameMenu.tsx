import { createContext, useContext, useLayoutEffect, useSyncExternalStore, type ReactNode } from 'react';

/**
 * Menu de la partie sur téléphone tenu droit. Le HUD n'y affiche plus ni équipements, ni drapeau, ni Pause
 * (place gagnée pour l'énoncé) : il les confie à la barre d'outils de la question, qui les présente dans
 * un onglet « Équipement » (ou « Menu » sans équipement). Tant qu'aucune barre d'outils n'est à l'écran
 * (chargement, explication après une erreur), le HUD garde ses boutons : rien n'est jamais inaccessible.
 */
export interface GameMenuEntries {
  readonly equipment?: ReactNode;
  readonly report?: ReactNode;
  readonly onPause?: () => void;
}

interface State {
  readonly entries: GameMenuEntries | null;
  /** Barres d'outils de question montées (téléphone) : elles affichent le menu. */
  readonly docks: number;
}

let state: State = { entries: null, docks: 0 };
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

/** Le HUD doit-il se vider ? Vrai quand une barre d'outils de question affiche le menu. */
export const useMenuDocked = () => useSyncExternalStore(subscribe, () => state.docks > 0);

/** Contenu du menu publié par le HUD (null : rien à présenter). */
export const useGameMenu = () => useSyncExternalStore(subscribe, () => state.entries);

/** La barre d'outils de la question (téléphone) se déclare : le HUD lui cède ses boutons. */
export function useDockMenu(active: boolean) {
  useLayoutEffect(() => {
    if (!active) return;
    update({ docks: state.docks + 1 });
    return () => update({ docks: state.docks - 1 });
  }, [active]);
}

/**
 * Dans le menu du téléphone : de quoi le refermer (après un équipement utilisé, la Pause). Absent (null) dans
 * le HUD, où les boutons gardent leur forme de pastille d'icône.
 */
export const MenuClose = createContext<(() => void) | null>(null);
export const useMenuClose = () => useContext(MenuClose);
