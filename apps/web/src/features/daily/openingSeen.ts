import { useSyncExternalStore } from 'react';
import { safeStorage } from '../../shared/lib/storage.ts';

const key = (profileId: string) => `epicademie.flamme.${profileId}`;
const listeners = new Set<() => void>();

/** Le jour de la dernière ouverture vue (par profil, sur cet appareil). */
export function useOpeningSeen(profileId: string): string | null {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    () => safeStorage.get(key(profileId)),
  );
}

export const openingSeen = (profileId: string) => safeStorage.get(key(profileId));

/** L'ouverture du jour est passée : elle ne revient pas avant demain. */
export function markOpeningSeen(profileId: string, day: string): void {
  safeStorage.set(key(profileId), day);
  listeners.forEach((listener) => listener());
}
