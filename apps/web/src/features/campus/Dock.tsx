import type { ReactNode } from 'react';
import type { CampusBuilding, CampusNode } from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { Coins } from './Coins.tsx';
import { nodeAt, type Pick } from './labels.ts';

export interface DockActions {
  readonly onBuy: () => void;
  readonly onChoose: () => void;
  readonly onResume: () => void;
  readonly onReplay: () => void;
  readonly onReset: () => void;
  readonly onEarn: () => void;
}

type Kind = 'resume' | 'replay' | 'choose' | 'closed' | 'lock' | 'buy' | 'earn';

/** Le bouton du bas dépend de l'état de l'étape choisie et du solde. */
function kindOf(node: CampusNode, hasSite: boolean, coins: number): Kind {
  if (node.state === 'build' || (node.state === 'done' && hasSite)) return 'resume';
  if (node.state === 'done') return 'replay';
  if (node.state === 'choice') return 'choose';
  if (node.state === 'closed') return 'closed';
  if (node.state === 'lock') return 'lock';
  return coins >= node.price ? 'buy' : 'earn';
}

/** Nom de l'étape qui manque avant celle-ci (« D'abord … »). */
function previousOf(b: CampusBuilding): string | null {
  if (b.level === 0) return b.root.name;
  return b.lane ? nodeAt(b, { step: b.level as 1 | 2 | 3, lane: b.lane }).name : null;
}

/** Bas d'écran : l'étape choisie et un seul bouton, à portée de pouce. */
export function Dock({
  b,
  pick,
  coins,
  busy,
  actions,
}: {
  readonly b: CampusBuilding;
  readonly pick: Pick;
  readonly coins: number;
  readonly busy: boolean;
  readonly actions: DockActions;
}) {
  const node = nodeAt(b, pick);
  const lane = pick.lane ? b.lanes.find((l) => l.id === pick.lane) : undefined;
  const kind = kindOf(node, b.site !== null && !b.site.replay, coins);
  const choosing = kind === 'choose';
  const previous = previousOf(b);
  const buttons: Record<Kind, ReactNode> = {
    resume: (
      <GameButton variant="success" size="lg" className="w-full" disabled={busy} onClick={actions.onResume}>
        🏗️ Continuer le chantier
      </GameButton>
    ),
    replay: (
      <GameButton variant="info" size="lg" className="w-full" disabled={busy} onClick={actions.onReplay}>
        Rejouer le défi · gratuit
      </GameButton>
    ),
    choose: (
      <GameButton variant="success" size="lg" className="w-full" onClick={actions.onChoose}>
        🔀 Choisir ma voie
      </GameButton>
    ),
    closed: (
      <GameButton variant="surface" size="lg" className="w-full" onClick={actions.onReset}>
        🔒 Voie fermée · ↺ pour changer
      </GameButton>
    ),
    lock: (
      <GameButton locked size="lg" className="w-full">
        {previous ? `D’abord « ${previous} »` : 'D’abord choisis ta voie'}
      </GameButton>
    ),
    buy: (
      <GameButton variant="success" size="lg" className="w-full" disabled={busy} onClick={actions.onBuy}>
        {node.price === 0 ? (
          'Débloquer · offert'
        ) : (
          <>
            Débloquer · <Coins n={node.price} />
          </>
        )}
      </GameButton>
    ),
    earn: (
      <GameButton variant="accent" size="lg" className="w-full" onClick={actions.onEarn}>
        ⚔️ Jouer · il te manque <Coins n={node.price - coins} />
      </GameButton>
    ),
  };
  const sub = choosing
    ? `${b.name} · étape 2 · ${b.lanes[0].icon} ${b.lanes[0].label} ou ${b.lanes[1].icon} ${b.lanes[1].label} ?`
    : `${b.name}${lane ? ` · ${lane.icon} ${lane.label}` : ''} · étape ${node.step}/3 · ${node.description}`;
  const dim = node.state === 'lock' || node.state === 'closed';
  return (
    <div className="cp-dock" aria-live="polite">
      <div className="cp-info">
        <span
          className="big"
          style={{ background: dim ? 'var(--af-violet-800)' : (lane?.color ?? b.color) }}
          aria-hidden
        >
          {choosing ? '🔀' : node.icon}
        </span>
        <div>
          <div className="t">{choosing ? 'Choisis ta voie' : node.name}</div>
          <div className="s">{sub}</div>
        </div>
      </div>
      <div>{buttons[kind]}</div>
    </div>
  );
}
