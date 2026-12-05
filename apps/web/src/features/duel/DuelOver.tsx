import { useNavigate } from 'react-router';
import { DUEL_LIVES, type DuelView } from '@epicademie/shared';
import { HeroFace } from '../../shared/battle/HeroFace.tsx';
import type { CelebrationEffect } from '../../shared/ui/Celebration.tsx';
import { EndFact, EndScreen } from '../../shared/ui/game/EndScreen.tsx';
import { outcomeText } from './duelText.ts';
import { useDuel } from './store.ts';

/** Fête du duel : confettis pour une victoire, feu d'artifice si tu gardes toutes tes vies, rien sinon. */
function effectsOf(view: DuelView): readonly CelebrationEffect[] {
  if (view.winner !== 'you') return [];
  return view.you.lives >= DUEL_LIVES ? ['fireworks'] : ['confetti'];
}

/** Ce que l'on dit de la revanche, quand ce n'est pas la phrase habituelle du bilan. */
function rematchNote(view: DuelView): string | null {
  const { name, away } = view.opponent;
  const offer = view.rematch;
  if (!offer) {
    if (view.end !== 'match') return null;
    return away ? `${name} a quitté l’écran : pas de revanche cette fois.` : 'La revanche n’est plus proposée.';
  }
  return offer.opponent && !offer.you ? `${name} veut sa revanche !` : null;
}

/** Fin du duel : UN écran, son bilan personnel (jamais celui de l'adversaire), « Revanche ? » et « Retour ». */
export function DuelOver({ view }: { readonly view: DuelView }) {
  const navigate = useNavigate();
  const leave = useDuel((s) => s.leave);
  const rematch = useDuel((s) => s.rematch);
  const { title, line } = outcomeText(view);
  const offer = view.rematch;
  const { summary } = view;
  return (
    <EndScreen
      effects={effectsOf(view)}
      title={title}
      caption={rematchNote(view) ?? line}
      hero={
        <HeroFace hero={view.you.hero} expression={view.winner === 'you' ? 'enthousiaste' : 'determine'} size={100} />
      }
      value={String(summary?.correct ?? 0)}
      unit="bonnes réponses"
      factsLabel="Ton bilan"
      facts={
        summary && (
          <>
            <EndFact icon="icons-status-target" big={String(summary.hits)} text="tirs réussis" />
            <EndFact icon="icons-status-shield" big={String(summary.shields)} text="boucliers" />
          </>
        )
      }
      primary={
        offer
          ? {
              label: offer.you ? `On attend ${view.opponent.name}…` : 'Revanche ?',
              icon: 'icons-navigation-retry',
              variant: 'danger',
              disabled: offer.you,
              onClick: rematch,
            }
          : { label: 'Nouveau duel', icon: 'icons-navigation-team', onClick: leave }
      }
      secondary={{
        label: 'Retour',
        icon: 'icons-navigation-next',
        onClick: () => {
          leave();
          void navigate('/hub');
        },
      }}
    />
  );
}
