import { useNavigate } from 'react-router';
import type { DuelSummary, DuelView } from '@epicademie/shared';
import { Confetti } from '../../shared/ui/Confetti.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { Questy } from '../../shared/ui/mascot/Questy.tsx';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { SpeechBubble } from '../../shared/ui/SpeechBubble.tsx';
import { DuelBar } from './DuelBar.tsx';
import { outcomeText } from './duelText.ts';
import { useDuel } from './store.ts';

const STATS: readonly (readonly [keyof DuelSummary, string])[] = [
  ['hits', 'Tirs réussis'],
  ['shields', 'Boucliers'],
  ['correct', 'Bonnes réponses'],
];

/** Fin du duel : son bilan personnel (jamais celui de l'adversaire) et « Revanche ? ». */
export function DuelOver({ view }: { readonly view: DuelView }) {
  const navigate = useNavigate();
  const leave = useDuel((s) => s.leave);
  const { title, line } = outcomeText(view);
  return (
    <PageShell title="Duel" back="/arene">
      {view.winner === 'you' && <Confetti />}
      <div className="flex flex-col items-center gap-3 text-center">
        <h2 className="font-display text-toon text-4xl tracking-wide">{title}</h2>
        <div className="w-full">
          <DuelBar view={view} />
        </div>
        <div className="flex items-center gap-3 text-left">
          <Questy mood={view.winner === 'you' ? 'proud' : 'wink'} size={70} />
          <SpeechBubble>{line}</SpeechBubble>
        </div>
        {view.summary && (
          <dl className="grid w-full max-w-lg grid-cols-3 gap-2" aria-label="Ton bilan">
            {STATS.map(([key, label]) => (
              <div key={key} className="cartoon bg-surface flex flex-col-reverse p-2">
                <dt className="text-sm font-bold">{label}</dt>
                <dd className="font-display text-3xl tracking-wide">{view.summary?.[key]}</dd>
              </div>
            ))}
          </dl>
        )}
        <Rematch view={view} />
        <div className="flex flex-wrap justify-center gap-3">
          <GameButton variant="surface" icon="icons-navigation-team" onClick={leave}>
            Nouveau duel
          </GameButton>
          <GameButton
            variant="surface"
            icon="icons-navigation-next"
            onClick={() => {
              leave();
              void navigate('/multi');
            }}
          >
            Retour
          </GameButton>
        </div>
      </div>
    </PageShell>
  );
}

function Rematch({ view }: { readonly view: DuelView }) {
  const rematch = useDuel((s) => s.rematch);
  const offer = view.rematch;
  const { name, away } = view.opponent;
  if (!offer) {
    if (view.end !== 'match') return null;
    return (
      <p role="status" className="font-bold">
        {away ? `${name} a quitté l’écran : pas de revanche cette fois.` : 'La revanche n’est plus proposée.'}
      </p>
    );
  }
  return (
    <>
      {offer.opponent && !offer.you && (
        <p role="status" className="font-bold">
          {name} veut sa revanche !
        </p>
      )}
      <GameButton size="lg" variant="danger" icon="icons-navigation-retry" disabled={offer.you} onClick={rematch}>
        {offer.you ? `On attend ${name}…` : 'Revanche ?'}
      </GameButton>
    </>
  );
}
