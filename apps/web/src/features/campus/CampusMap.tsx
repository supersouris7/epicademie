import { motion, useReducedMotion } from 'motion/react';
import type { CampusElement, CampusPlace, CampusPlaceId } from '@epicademie/shared';
import { LockIcon } from '../../shared/ui/game/LockBadge.tsx';

/** Emplacement et élément à animer : ce qui vient d'être construit. */
export interface CampusHighlight {
  readonly place: CampusPlaceId;
  readonly element: CampusElement;
}

const fill = (color: string) => ({ fill: `var(--${color})` });
const stroke = { stroke: 'var(--outline)', strokeWidth: 2, strokeLinejoin: 'round' as const };

/** Terrain provisoire de chaque emplacement (formes simples, palette du design system), sur 150 × 48. */
function Terrain({ id, locked }: { readonly id: CampusPlaceId; readonly locked: boolean }) {
  if (locked) return <rect x="0" y="0" width="150" height="48" rx="8" style={fill('locked')} />;
  return (
    <>
      <rect x="0" y="0" width="150" height="48" rx="8" style={fill('success-strong')} />
      {id === 'mare' && <ellipse cx="75" cy="33" rx="58" ry="12" style={{ ...fill('info'), ...stroke }} />}
      {id === 'ruisseau' && (
        <path d="M0 34 Q19 26 37 34 T75 34 T112 34 T150 34 L150 48 L0 48 Z" style={{ ...fill('info'), ...stroke }} />
      )}
    </>
  );
}

/** Cabane d'observation : toit orange, murs crème. */
function Cabane() {
  return (
    <g style={stroke}>
      <rect x="-12" y="-4" width="24" height="16" style={fill('af-cream-100')} />
      <path d="M-15 -4 L0 -16 L15 -4 Z" style={fill('primary')} />
      <rect x="-3" y="2" width="6" height="10" style={fill('af-violet-800')} />
    </g>
  );
}

/** Poste d'observation : un mât et une plate-forme avec des jumelles. */
function Poste() {
  return (
    <g style={stroke}>
      <rect x="-2" y="-8" width="4" height="20" style={fill('af-orange-700')} />
      <rect x="-12" y="-14" width="24" height="7" rx="2" style={fill('af-cream-100')} />
      <circle cx="-4" cy="-18" r="3" style={fill('af-violet-800')} />
      <circle cx="4" cy="-18" r="3" style={fill('af-violet-800')} />
    </g>
  );
}

/** Panneau d'observation : une planche sur un pied, avec trois lignes. */
function Panneau() {
  return (
    <g style={stroke}>
      <rect x="-2" y="-2" width="4" height="14" style={fill('af-orange-700')} />
      <rect x="-14" y="-18" width="28" height="18" rx="2" style={fill('gold')} />
      <path d="M-9 -13 H9 M-9 -9 H9 M-9 -5 H3" style={{ stroke: 'var(--outline)', strokeWidth: 1.5 }} />
    </g>
  );
}

const ART: Record<CampusElement, () => React.JSX.Element> = { cabane: Cabane, poste: Poste, panneau: Panneau };

/** Vignette d'un emplacement : terrain et éléments construits (le dernier construit apparaît en s'animant). */
function PlaceArt({
  place,
  highlight,
  compact,
}: {
  readonly place: CampusPlace;
  readonly highlight?: CampusHighlight;
  readonly compact: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <svg
      viewBox="0 0 150 48"
      preserveAspectRatio="xMidYMid slice"
      className={compact ? 'h-10 w-full' : 'h-12 w-full'}
      aria-hidden
      focusable="false"
    >
      <Terrain id={place.id} locked={place.locked} />
      {place.elements.map((element, i) => {
        const Art = ART[element];
        const fresh = highlight?.place === place.id && highlight.element === element;
        const x = place.elements.length === 1 ? 75 : 45 + i * 60;
        return (
          <g key={element} transform={`translate(${x} 33)`}>
            <motion.g
              data-element={element}
              initial={fresh && !reduce ? { opacity: 0, scale: 0.2 } : false}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.4, type: 'spring', bounce: 0.45 }}
              style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
            >
              <Art />
            </motion.g>
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Plan du campus (visuel provisoire) : quatre emplacements, chacun avec son nom et son état écrit en toutes lettres
 * (jamais la couleur seule). Avec `onOpen`, chaque emplacement est un bouton ; sinon, une simple vignette.
 */
export function CampusMap({
  places,
  highlight,
  onOpen,
  compact = false,
}: {
  readonly places: readonly CampusPlace[];
  readonly highlight?: CampusHighlight;
  readonly onOpen?: () => void;
  /** Vignettes basses, sans les emplacements verrouillés (écran de résultat, où le texte tient dans la hauteur du téléphone). */
  readonly compact?: boolean;
}) {
  return (
    <ul aria-label="Plan du campus" className="grid grid-cols-2 gap-2">
      {places
        .filter((place) => !compact || !place.locked)
        .map((place) => {
          const label = `${place.name} : ${place.status.toLowerCase()}`;
          const body = (
            <>
              <PlaceArt place={place} highlight={highlight} compact={compact} />
              <span className="flex items-center justify-center gap-1 text-sm leading-tight font-bold">
                {place.locked && <LockIcon size={16} />}
                <span className="font-display text-base">{place.name}</span>
                {compact && <span>· {place.status}</span>}
              </span>
              {!compact && <span className="text-sm leading-tight">{place.status}</span>}
            </>
          );
          const classes =
            'cartoon bg-surface-2 flex min-h-11 w-full flex-col items-center gap-0.5 p-1.5 text-center text-white';
          return (
            <li key={place.id}>
              {onOpen ? (
                <button
                  type="button"
                  aria-label={label}
                  onClick={onOpen}
                  className={`${classes} cartoon-press focus-visible:outline-gold focus-visible:outline-4 focus-visible:outline-offset-2`}
                >
                  {body}
                </button>
              ) : (
                <div role="group" aria-label={label} className={classes}>
                  {body}
                </div>
              )}
            </li>
          );
        })}
    </ul>
  );
}
