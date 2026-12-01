import { useLocation } from 'react-router';
import { useGameFlag } from '../../shared/lib/inGame.ts';
import { useRealtime } from './store.ts';

/**
 * Une partie est-elle en cours à l'écran ? Les invitations attendent alors la fin : rien ne couvre
 * le jeu. Sans signal de l'écran (`useGameFlag`), toute adresse `/partie/…` compte comme une partie ;
 * l'Arène se lit dans son état temps réel.
 */
export function useInGame(): boolean {
  const { pathname } = useLocation();
  const flag = useGameFlag((s) => s.playing);
  const arenaPlaying = useRealtime((s) => s.arena?.phase === 'playing');
  if (arenaPlaying && pathname === '/arene') return true;
  return flag ?? pathname.startsWith('/partie/');
}
