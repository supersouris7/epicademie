import { useState } from 'react';
import type { Profile } from '@epicademie/shared';
import { useBackGuard } from '../../shared/lib/gameExit.ts';
import { PauseMenu } from '../../shared/ui/game/PauseMenu.tsx';
import { DuelGame } from './DuelGame.tsx';
import { DuelLobby } from './DuelLobby.tsx';
import { DuelOver } from './DuelOver.tsx';
import { DuelSetup } from './DuelSetup.tsx';
import { useDuel } from './store.ts';
import { usePreloadContent } from '../../shared/lib/content.ts';

/**
 * Duel à distance (docs/adr/0040) : préparation, salon, partie, fin. L'état vient du serveur ;
 * l'écran ne fait que l'afficher et envoyer les réponses.
 */
export function Duel({ profile }: { readonly profile: Profile }) {
  usePreloadContent('all');
  const view = useDuel((s) => s.view);
  const leave = useDuel((s) => s.leave);
  const playing = view?.phase === 'playing' || view?.phase === 'round-over';
  const [menu, setMenu] = useState(false);
  // « Précédent » en pleine partie : même menu que la Pause.
  const { rearm } = useBackGuard(playing, () => setMenu(true));
  // Partie finie : le menu ne doit pas rouvrir à la suivante.
  if (menu && !playing) setMenu(false);
  if (!view) return <DuelSetup profile={profile} />;
  if (view.phase === 'lobby') return <DuelLobby view={view} />;
  if (view.phase === 'over') return <DuelOver view={view} />;
  return (
    <>
      <DuelGame profile={profile} view={view} onPause={() => setMenu(true)} />
      {menu && (
        <PauseMenu
          message="Le duel continue pendant la pause. Si tu quittes, le duel s’arrête, sans vainqueur."
          quit="Quitter le duel"
          onQuit={leave}
          onResume={() => {
            rearm();
            setMenu(false);
          }}
        />
      )}
    </>
  );
}
