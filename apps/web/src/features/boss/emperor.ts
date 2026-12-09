import { safeStorage } from '../../shared/lib/storage.ts';

/**
 * L'Empereur du Savoir ne se présente qu'à la première ouverture du Mode Histoire, par joueur
 * (mémorisé sur l'appareil, comme les autres préférences du profil). Une ancienne valeur (date du
 * dernier passage) compte comme « déjà vu ». Le joueur peut la revoir en touchant sa tuile.
 */
const KEY = 'epicademie.empereur.';

export function emperorDue(profileId: string): boolean {
  return !safeStorage.get(KEY + profileId);
}

export function markEmperorSeen(profileId: string): void {
  safeStorage.set(KEY + profileId, 'vu');
}
