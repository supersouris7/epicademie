import { useState, type CSSProperties } from 'react';
import type { CampusBuilding, CampusLane, CampusLaneId, CampusState } from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { House } from './House.tsx';
import { lookAt } from './look.ts';
import { Coins } from './Coins.tsx';
import { Sheet } from './Sheet.tsx';

const laneOf = (b: CampusBuilding, id: CampusLaneId): CampusLane => b.lanes.find((l) => l.id === id) ?? b.lanes[0];
const otherOf = (b: CampusBuilding, id: CampusLaneId): CampusLane => b.lanes.find((l) => l.id !== id) ?? b.lanes[1];

/**
 * Le moment du choix : deux onglets et la carte « Si tu choisis… » (ce que tu construis, apprends, gagnes, et l'avertissement),
 * puis une confirmation simple. Le paiement et le choix de la voie se font en une seule opération côté serveur.
 */
export function ChoiceSheet({
  b,
  initial,
  coins,
  price,
  busy,
  onChoose,
  onClose,
}: {
  readonly b: CampusBuilding;
  readonly initial: CampusLaneId;
  readonly coins: number;
  readonly price: number;
  readonly busy: boolean;
  readonly onChoose: (lane: CampusLaneId) => void;
  readonly onClose: () => void;
}) {
  const [lane, setLane] = useState<CampusLaneId>(initial);
  const [confirm, setConfirm] = useState(false);
  const L = laneOf(b, lane);
  const O = otherOf(b, lane);
  const can = coins >= price;
  return (
    <Sheet title={confirm ? 'C’est ton choix ?' : `${b.name} : choisis ta voie`} onClose={onClose}>
      <div className="cp-sheet flex flex-col gap-3">
        {confirm ? (
          <>
            <div className="cp-confirm">
              <div className="big" aria-hidden>
                {L.icon}
              </div>
              <p>
                Tu choisis <b>{L.label}</b> ?
              </p>
              <p style={{ fontWeight: 700, fontSize: '14.5px' }}>
                La voie {O.icon} {O.label} va se fermer.
                <br />
                Tu paies <Coins n={price} /> et le chantier commence.
              </p>
            </div>
            <GameButton variant="success" size="lg" className="w-full" disabled={busy} onClick={() => onChoose(lane)}>
              Oui, je choisis {L.label}
            </GameButton>
            <GameButton variant="accent" size="md" className="w-full" onClick={() => setConfirm(false)}>
              Non, je regarde encore
            </GameButton>
          </>
        ) : (
          <>
            <div className="cp-tabs" role="tablist">
              {b.lanes.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  role="tab"
                  className="cp-tab"
                  style={{ '--c': x.color } as CSSProperties}
                  aria-selected={x.id === lane}
                  onClick={() => setLane(x.id)}
                >
                  {x.icon} {x.label}
                  {x.obtained ? ' 🏅' : ''}
                </button>
              ))}
            </div>
            <div className="cp-card" role="tabpanel">
              <div className="head">
                <div className="preview" aria-hidden>
                  <div className="cp-ground" />
                  <div className="cp-spot">
                    <div className="cp-scaleb">
                      <House look={lookAt(b, 3, lane)} />
                    </div>
                  </div>
                </div>
                <div className="title">
                  Si tu choisis {L.icon} {L.label}…
                </div>
              </div>
              <ul>
                <li>
                  <span className="k" aria-hidden>
                    🏗️
                  </span>
                  <span>
                    <b>Tu construis :</b> {L.nodes[0].icon} {L.nodes[0].name} puis {L.nodes[1].icon} {L.nodes[1].name}
                  </span>
                </li>
                <li>
                  <span className="k" aria-hidden>
                    🧠
                  </span>
                  <span>
                    <b>Tu apprends :</b> {L.learn}
                  </span>
                </li>
                <li>
                  <span className="k" aria-hidden>
                    🏅
                  </span>
                  <span>
                    <b>Tu gagnes :</b> le badge « {L.badge} » et cette variante dans ta collection
                    {L.obtained ? ' (déjà obtenue !)' : ''}
                  </span>
                </li>
              </ul>
              <div className="cp-warn">
                ⚠️ Choix pour de bon : la voie {O.icon} {O.label} se ferme. Pour la découvrir plus tard : « ↺
                Recommencer l’arbre ».
              </div>
            </div>
            {can ? (
              <GameButton variant="success" size="lg" className="w-full" onClick={() => setConfirm(true)}>
                Je choisis {L.label} · <Coins n={price} />
              </GameButton>
            ) : (
              <GameButton locked size="md" className="w-full">
                Il te manque {price - coins} pièces
              </GameButton>
            )}
          </>
        )}
      </div>
    </Sheet>
  );
}

/** « Recommencer l'arbre » : ce qui revient, ce qui reste, puis la confirmation. */
export function ResetSheet({
  b,
  busy,
  onConfirm,
  onClose,
}: {
  readonly b: CampusBuilding;
  readonly busy: boolean;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}) {
  const L = b.lane ? laneOf(b, b.lane) : b.lanes[0];
  const O = otherOf(b, L.id);
  const refund = b.refund ?? 0;
  return (
    <Sheet title="Recommencer l’arbre ?" onClose={onClose}>
      <div className="cp-sheet flex flex-col gap-3">
        <div className="cp-confirm">
          <div className="big" aria-hidden>
            ↺
          </div>
          <p>{b.name} : tu changes de voie.</p>
          <ul className="cp-list">
            <li>
              <span aria-hidden>↩️</span>
              <span>Tu reviens à l’étape 1 ({b.root.name} reste construit).</span>
            </li>
            <li>
              <GameIcon id="icons-resources-coin" size={22} />
              <span>
                Tu récupères <b>{refund} pièces</b> : la moitié de ce que tu as payé pour {L.icon} {L.label}.
              </span>
            </li>
            <li>
              <span aria-hidden>🏅</span>
              <span>
                Tu gardes tes étoiles de l’étape 1{L.obtained ? `, ton badge « ${L.badge} »` : ''} et ta collection.
              </span>
            </li>
            <li>
              <span aria-hidden>🔀</span>
              <span>
                Ensuite, tu choisis : {L.icon} {L.label} ou {O.icon} {O.label}.
              </span>
            </li>
          </ul>
        </div>
        <GameButton variant="primary" size="lg" className="w-full" disabled={busy} onClick={onConfirm}>
          Oui, recommencer
        </GameButton>
        <GameButton variant="accent" size="md" className="w-full" onClick={onClose}>
          Non, je garde ma voie
        </GameButton>
      </div>
    </Sheet>
  );
}

/** Ma collection : cinq lignes, deux variantes par bâtiment, « À découvrir » tant qu'une voie n'est pas terminée. */
export function CollectionSheet({ data, onClose }: { readonly data: CampusState; readonly onClose: () => void }) {
  return (
    <Sheet title={`Ma collection · ${data.collected}/${data.collectionMax}`} onClose={onClose}>
      <div className="cp-sheet flex flex-col gap-3">
        <p className="cp-hint" style={{ margin: 0 }}>
          Chaque bâtiment a 2 variantes. Termine une voie pour gagner son badge ; recommence l’arbre pour découvrir
          l’autre.
        </p>
        <div className="cp-coll">
          {data.buildings.map((b) => (
            <div key={b.id} className="cp-crow">
              <div className="who">{b.short}</div>
              {data.collection
                .filter((v) => v.building === b.id)
                .map((v) =>
                  v.best !== null ? (
                    <div key={v.id} className="cp-cv got" data-variant={v.id}>
                      <span className="e" aria-hidden>
                        {v.icon}
                      </span>
                      <span>
                        {v.name}
                        <br />
                        <small>🏅 {v.badge}</small>
                      </span>
                    </div>
                  ) : (
                    <div key={v.id} className="cp-cv" data-variant={v.id}>
                      <span className="e" aria-hidden>
                        ❔
                      </span>
                      <span>
                        {v.label}
                        <br />
                        <small>À découvrir</small>
                      </span>
                    </div>
                  ),
                )}
            </div>
          ))}
        </div>
      </div>
    </Sheet>
  );
}
