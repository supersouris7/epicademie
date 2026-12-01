import { useLocation, useNavigate } from 'react-router';
import { HeroFace } from '../../shared/battle/HeroFace.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { useInGame } from '../realtime/index.ts';
import { subjectName } from './duelText.ts';
import { useDuel } from './store.ts';

/** Adresse de l'écran du Duel. */
const DUEL_PATH = '/arene/duel';

/**
 * Sur tous les écrans connectés : l'invitation à un duel (accepter ou refuser), et le rappel d'un
 * duel commencé alors qu'on regarde ailleurs. Pendant une partie, les deux attendent la fin : une
 * invitation expirée entre-temps ne s'affiche pas. Aucun texte libre n'est échangé.
 */
export function DuelInvitations() {
  const invite = useDuel((s) => s.invite);
  const view = useDuel((s) => s.view);
  const respond = useDuel((s) => s.respond);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const inGame = useInGame();
  const waiting = view && (view.phase === 'playing' || view.phase === 'round-over') && pathname !== DUEL_PATH;
  if (inGame || (!invite && !waiting)) return null;
  const from = invite ? invite.from : view?.opponent;
  if (!from) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-2 z-[61] mx-auto flex max-w-md flex-col px-3">
      <div role="alert" className="cartoon bg-surface pointer-events-auto flex items-center gap-3 p-2.5 shadow-xl">
        <HeroFace hero={from.hero} expression="determine" size={44} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-base leading-tight tracking-wide">{from.name}</p>
          <p className="font-bold">
            {invite ? `te propose un duel en direct : ${subjectName(invite.subject)}` : 'Votre duel a commencé !'}
          </p>
        </div>
        <div className="flex flex-col gap-1">
          <GameButton
            size="sm"
            variant="success"
            onClick={() => {
              if (invite) respond(true);
              void navigate(DUEL_PATH);
            }}
          >
            {invite ? 'J’accepte le duel' : 'Rejoindre'}
          </GameButton>
          {invite && (
            <button type="button" className="text-muted text-sm font-bold underline" onClick={() => respond(false)}>
              Pas maintenant
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
