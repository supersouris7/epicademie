import type { CSSProperties } from 'react';
import type { CampusBuilding, CampusLane, CampusNode } from '@epicademie/shared';
import { House } from './House.tsx';
import { lookAt } from './look.ts';
import { Coins } from './Coins.tsx';
import { nodeLabel, type Pick } from './labels.ts';

const BADGE: Record<CampusNode['state'], { cls: string; text: string }> = {
  done: { cls: 'ok', text: '✓' },
  avail: { cls: 'num', text: '' },
  choice: { cls: 'q', text: '?' },
  build: { cls: 'num', text: '' },
  lock: { cls: 'lk', text: '🔒' },
  closed: { cls: 'lk', text: '🔒' },
};

function NodeButton({
  b,
  node,
  color,
  selected,
  popped,
  onPick,
}: {
  readonly b: CampusBuilding;
  readonly node: CampusNode;
  readonly color: string;
  readonly selected: boolean;
  readonly popped: boolean;
  readonly onPick: (pick: Pick) => void;
}) {
  const badge = BADGE[node.state];
  const root = node.step === 1;
  const sub =
    node.state === 'done' ? (
      <span className="stars">
        {'★'.repeat(node.stars)}
        <i>{'★'.repeat(3 - node.stars)}</i>
      </span>
    ) : node.state === 'build' ? (
      <span className="price">🏗️ à finir</span>
    ) : node.state === 'avail' || node.state === 'choice' ? (
      <span className="price">{node.price === 0 ? 'offerte' : <Coins n={node.price} />}</span>
    ) : node.state === 'closed' ? (
      <span>fermée</span>
    ) : (
      <span>🔒 {node.price}</span>
    );
  return (
    <button
      type="button"
      className={`${root ? 'cp-rootrow' : 'cp-lnode'} ${selected ? 'cp-sel' : ''}`}
      aria-label={nodeLabel(b, node)}
      aria-pressed={selected}
      data-step={node.step}
      data-lane={node.lane ?? ''}
      data-state={node.state}
      onClick={() => onPick({ step: node.step, lane: node.lane })}
    >
      <span
        className={`cp-node ${node.state} ${popped ? 'cp-pop' : ''}`}
        style={{ '--c': color } as CSSProperties}
        aria-hidden
      >
        <span className="em">{node.icon}</span>
        <span className={`cp-badge ${badge.cls}`}>
          {node.state === 'avail' || node.state === 'build' ? node.step : badge.text}
        </span>
      </span>
      <span className="cp-lbl" aria-hidden>
        <b>{node.name}</b>
        {sub}
      </span>
    </button>
  );
}

function Lane({
  b,
  lane,
  pick,
  poppedStep,
  onPick,
}: {
  readonly b: CampusBuilding;
  readonly lane: CampusLane;
  readonly pick: Pick | null;
  readonly poppedStep: number | null;
  readonly onPick: (pick: Pick) => void;
}) {
  const tag =
    lane.status === 'mine' ? (
      <span className="cp-ltag">✓ choisie</span>
    ) : lane.status === 'closed' ? (
      <span className="cp-ltag closed">fermée</span>
    ) : null;
  return (
    <div className={`cp-lane ${lane.status}`} style={{ '--c': lane.color } as CSSProperties} data-lane={lane.id}>
      <div className="cp-lhead">
        <span aria-hidden>{lane.icon}</span>
        {lane.label}
        {lane.obtained && <span aria-label="variante déjà dans ta collection">🏅</span>}
        {tag}
      </div>
      {lane.nodes.map((node, i) => (
        <div key={node.step} className="contents">
          {i === 1 && <div className={`cp-link ${lane.status === 'mine' && b.level >= 3 ? 'on' : ''}`} aria-hidden />}
          <NodeButton
            b={b}
            node={node}
            color={lane.color}
            selected={pick !== null && pick.step === node.step && pick.lane === lane.id}
            popped={poppedStep === node.step && lane.status === 'mine'}
            onPick={onPick}
          />
        </div>
      ))}
    </div>
  );
}

/** Un bâtiment et son arbre, de haut en bas : l'étape commune, puis deux voies côte à côte séparées par « OU ». */
export function BuildingPage({
  b,
  index,
  current,
  pick,
  pop,
  burst,
  onPick,
  onReset,
}: {
  readonly b: CampusBuilding;
  readonly index: number;
  readonly current: boolean;
  /** Étape sélectionnée (seulement sur le bâtiment affiché). */
  readonly pick: Pick | null;
  readonly pop: number | null;
  readonly burst: boolean;
  readonly onPick: (pick: Pick) => void;
  readonly onReset: () => void;
}) {
  const lane = b.lane ? b.lanes.find((l) => l.id === b.lane) : null;
  return (
    <article
      className={`cp-page ${current ? 'cur' : ''}`}
      data-building={b.id}
      aria-label={`${b.name}, ${b.short}, bâtiment ${index + 1} sur 5, niveau ${b.level} sur 3`}
    >
      <div className="cp-scene">
        <div className="cp-cloud" />
        <div className="cp-hill a" />
        <div className="cp-hill b" />
        <div className="cp-ground" />
        <span className="cp-chip" style={{ '--c': b.color } as CSSProperties}>
          {b.short}
        </span>
        <span className="cp-lvl">
          {b.name}
          {lane ? ` ${lane.icon}` : ''} · {b.level}/3
        </span>
        {lane && (
          <button type="button" className="cp-reset" aria-label={`Recommencer l’arbre de ${b.name}`} onClick={onReset}>
            ↺ Recommencer
          </button>
        )}
        <div className="cp-spot" aria-hidden>
          <div className="cp-scaleb">
            <House look={lookAt(b, b.level, b.lane)} golden={b.golden} className={pop !== null ? 'cp-pop' : ''} />
          </div>
        </div>
        {burst &&
          ['✨', '⭐', '✨', '🪙', '⭐', '✨', '⭐', '✨'].map((e, j) => (
            <span
              key={j}
              className="cp-burst"
              aria-hidden
              style={
                {
                  '--dx': `${Math.cos((j / 8) * Math.PI * 2) * 70}px`,
                  '--dy': `${Math.sin((j / 8) * Math.PI * 2) * 50 - 30}px`,
                } as CSSProperties
              }
            >
              {e}
            </span>
          ))}
      </div>
      <div className="cp-tree" role="group" aria-label={`Arbre de ${b.name}, de haut en bas`}>
        <NodeButton
          b={b}
          node={b.root}
          color={b.color}
          selected={pick !== null && pick.step === 1}
          popped={pop === 1}
          onPick={onPick}
        />
        <div className={`cp-stem ${b.level >= 2 ? 'on' : ''}`} aria-hidden />
        <div className="cp-fork">
          {b.lanes.map((l) => (
            <Lane key={l.id} b={b} lane={l} pick={pick} poppedStep={pop} onPick={onPick} />
          ))}
          <span className="cp-ou" aria-hidden>
            OU
          </span>
        </div>
      </div>
    </article>
  );
}
