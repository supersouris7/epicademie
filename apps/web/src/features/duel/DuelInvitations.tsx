import { useLocation, useNavigate } from 'react-router';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { PlayerPortrait, useInGame } from '../realtime/index.ts';
import { useDuel } from './store.ts';

/** Adresse de l'écran du Duel. */
const DUEL_PATH = '/arene';

/**
 * Sur tous les écrans connectés : le rappel d'un salon ou d'un duel commencé alors qu'on regarde ailleurs
 * (quelqu'un a rejoint ma partie ouverte, ou la partie est lancée). Pendant une série ou une partie, rien ne
 * couvre le jeu : le rappel attend le bilan. Aucun texte libre n'est échangé.
 */
export function DuelInvitations() {
  const view = useDuel((s) => s.view);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const inGame = useInGame();
  if (inGame || !view || view.phase === 'over' || pathname === DUEL_PATH) return null;
  const { opponent } = view;
  const salon = view.phase === 'lobby';
  return (
    <div className="pointer-events-none fixed inset-x-0 top-2 z-[61] mx-auto flex max-w-md flex-col px-3">
      <div role="alert" className="cartoon bg-surface pointer-events-auto flex items-center gap-3 p-2.5 shadow-xl">
        <PlayerPortrait id={opponent.id} hero={opponent.hero} expression="determine" size={88} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-base leading-tight tracking-wide">{opponent.name}</p>
          <p className="font-bold">{salon ? 'est dans ton salon de duel' : 'Votre duel a commencé !'}</p>
        </div>
        <GameButton size="sm" variant="success" onClick={() => void navigate(DUEL_PATH)}>
          {salon ? 'Au salon' : 'Rejoindre'}
        </GameButton>
      </div>
    </div>
  );
}
