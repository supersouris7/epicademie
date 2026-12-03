import { api, SUBJECTS, type HeroId, type SubjectId } from '@epicademie/shared';
import { useLocation, useNavigate } from 'react-router';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { PlayerPortrait, useInGame, useRealtime } from '../realtime/index.ts';
import { request } from '../../shared/api/client.ts';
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
  const profileId = useRealtime((s) => s.profileId);
  const waiting = view && (view.phase === 'playing' || view.phase === 'round-over') && pathname !== DUEL_PATH;
  if (inGame || (!invite && !waiting)) return null;
  const from = invite ? invite.from : view?.opponent;
  if (!from || !profileId) return null;
  return (
    <Banner
      profileId={profileId}
      from={from}
      invited={invite !== null}
      onAnswer={(accept, subjects) => {
        if (invite) respond(accept, subjects);
        if (accept || !invite) void navigate(DUEL_PATH);
      }}
    />
  );
}

/** Carte d'invitation ou de rappel ; à l'acceptation, les matières actives du joueur partent avec sa réponse. */
function Banner({
  profileId,
  from,
  invited,
  onAnswer,
}: {
  readonly profileId: string;
  readonly from: { readonly id: string; readonly name: string; readonly hero: HeroId };
  readonly invited: boolean;
  readonly onAnswer: (accept: boolean, subjects: readonly SubjectId[]) => void;
}) {
  // Matières cochées relues à la réponse (elles ont pu changer sur un autre appareil) ; aucune : toutes. Le serveur
  // ne garde que celles que le joueur a débloquées (le contenu pédagogique reste hors de ce composant, chargé partout).
  const mine = async (): Promise<SubjectId[]> => {
    const me = await request(api.getProfile, { params: { id: profileId } });
    return me.duelSubjects ?? SUBJECTS.filter((s) => s.available).map((s) => s.id);
  };
  return (
    <div className="pointer-events-none fixed inset-x-0 top-2 z-[61] mx-auto flex max-w-md flex-col px-3">
      <div role="alert" className="cartoon bg-surface pointer-events-auto flex items-center gap-3 p-2.5 shadow-xl">
        <PlayerPortrait id={from.id} hero={from.hero} expression="determine" size={88} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-base leading-tight tracking-wide">{from.name}</p>
          <p className="font-bold">{invited ? 'te propose un duel en direct' : 'Votre duel a commencé !'}</p>
        </div>
        <div className="flex flex-col gap-1">
          <GameButton
            size="sm"
            variant="success"
            onClick={() => void mine().then((subjects) => onAnswer(true, subjects))}
          >
            {invited ? 'J’accepte le duel' : 'Rejoindre'}
          </GameButton>
          {invited && (
            <button
              type="button"
              className="text-muted text-sm font-bold underline"
              onClick={() => onAnswer(false, [])}
            >
              Pas maintenant
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
