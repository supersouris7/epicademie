import type { HeroId, SubjectId } from '@epicademie/shared';
import { useLocation, useNavigate } from 'react-router';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { useSkills } from '../../shared/api/queries.ts';
import { PlayerPortrait, useInGame, useRealtime } from '../realtime/index.ts';
import { activeSubjects, duelSubjects, settingsOf } from './duelSettings.ts';
import { useProfile } from '../profiles/index.ts';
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
  const { data: cached = [], refetch } = useSkills(profileId);
  const profile = useProfile(profileId);
  // Notions et réglages relus à la réponse : ils ont pu changer depuis l'ouverture de l'application (autre appareil).
  const mine = async () => {
    const [states, me] = await Promise.all([refetch(), profile.refetch()]);
    return activeSubjects(duelSubjects(states.data ?? cached, null), settingsOf(me.data ?? { duelSubjects: null }));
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
