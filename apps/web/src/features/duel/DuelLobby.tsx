import type { DuelView } from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { Questy } from '../../shared/ui/mascot/Questy.tsx';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { SpeechBubble } from '../../shared/ui/SpeechBubble.tsx';
import { PlayerPortrait } from '../realtime/index.ts';
import { subjectsText } from './duelText.ts';
import { useDuel } from './store.ts';

/** Salon : l'invitation est partie, on attend la réponse. */
export function DuelLobby({ view }: { readonly view: DuelView }) {
  const leave = useDuel((s) => s.leave);
  return (
    <PageShell title="Duel · salon" back="/arene">
      <p className="font-display text-xl tracking-wide">{subjectsText(view.subjects)}</p>
      <div className="cartoon bg-surface flex flex-col items-center gap-2 p-4 text-center">
        <PlayerPortrait id={view.opponent.id} hero={view.opponent.hero} expression="determine" size={150} />
        <p role="status" className="font-display text-2xl tracking-wide">
          Invitation envoyée à {view.opponent.name}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <Questy mood="wink" size={70} />
        <SpeechBubble>La partie démarre dès que ton invitation est acceptée. Échauffe tes neurones !</SpeechBubble>
      </div>
      <GameButton size="lg" variant="surface" icon="icons-navigation-close" onClick={leave}>
        Annuler l’invitation
      </GameButton>
    </PageShell>
  );
}
