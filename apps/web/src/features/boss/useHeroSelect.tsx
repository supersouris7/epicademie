import { useState } from 'react';
import { useNavigate } from 'react-router';
import type { Profile } from '@epicademie/shared';
import { HeroSelect } from './HeroSelect.tsx';

/**
 * Choix du héros d'un écran : `screen` est à afficher à la place de celui-ci tant que le joueur
 * n'a jamais choisi (si `enabled`), ou après `open()`. « Retour » sans premier choix ramène à
 * l'accueil.
 */
export function useHeroSelect(profile: Profile, enabled: boolean) {
  const navigate = useNavigate();
  const [reopened, setReopened] = useState(false);
  const first = !profile.heroChosen;
  const close = () => setReopened(false);
  const screen =
    enabled && (first || reopened) ? (
      <HeroSelect profile={profile} onDone={close} onBack={() => (first ? void navigate('/hub') : close())} />
    ) : null;
  return { screen, open: () => setReopened(true) };
}
