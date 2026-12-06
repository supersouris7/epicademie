import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type {
  CampusDecor,
  CampusEquipment,
  CampusMonument,
  CampusProject,
  CampusQuarter,
  CampusState,
} from '@epicademie/shared';
import { c } from '../../design/palette.ts';
import { BuildingArt, DecorArt, MonumentArt, Walker, type QuarterColor } from './art.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import type { Pick } from './actions.ts';
import './campus.css';

/** Largeur d'un quartier dans le repère du dessin (520 × 320) ; le sol est à 60 % de la hauteur. */
const SLOTS = [13.5, 36, 58.5];
const MONUMENT_X = 85;
const DECOR_X = [27, 49, 71];
const SHORT: Record<string, string> = { eco: 'Éco', tech: 'Tech', info: 'Info', maths: 'Math', langues: 'Lang' };
const RIBBON: Record<QuarterColor, string> = {
  green: 'var(--af-green-700)',
  orange: 'var(--af-orange-600)',
  cyan: 'var(--af-cyan-700)',
  violet: 'var(--af-violet-600)',
  pink: 'var(--af-pink-700)',
};

/** Ciel, collines et sol d'un quartier (jour ou nuit) : se raccordent d'un quartier à l'autre. */
function Backdrop({ night }: { readonly night: boolean }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 520 380" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? c('violet-950') : c('violet-300')} />
          <stop offset="1" stopColor={night ? c('violet-800') : c('cyan-300')} />
        </linearGradient>
      </defs>
      <rect width="520" height="380" fill={`url(#sky-${id})`} />
      {night ? (
        <>
          {[40, 120, 200, 310, 400, 470].map((x, i) => (
            <circle key={x} cx={x} cy={20 + ((i * 37) % 70)} r={1.8} fill={c('white')} />
          ))}
          <circle cx={440} cy={46} r={18} fill={c('gold-200')} />
          <circle cx={448} cy={40} r={16} fill={c('violet-950')} />
        </>
      ) : (
        <g className="motion-safe:animate-[campus-drift_30s_ease-in-out_infinite_alternate]">
          <ellipse cx={90} cy={50} rx={34} ry={11} fill={c('white')} opacity={0.85} />
          <ellipse cx={116} cy={44} rx={22} ry={9} fill={c('white')} opacity={0.85} />
          <ellipse cx={360} cy={72} rx={30} ry={10} fill={c('pink-300')} opacity={0.8} />
        </g>
      )}
      <path
        d="M0 175 Q70 125 150 165 T300 160 T450 155 T520 175 V228 H0 z"
        fill={night ? c('violet-900') : c('green-300')}
        opacity={night ? 1 : 0.7}
      />
      <rect y={228} width={520} height={152} fill={night ? c('green-700') : c('green-500')} />
      <rect y={228} width={520} height={5} fill={night ? c('violet-900') : c('green-700')} opacity={0.5} />
      <rect y={268} width={520} height={30} fill={night ? c('violet-700') : c('cream-200')} />
      <rect y={268} width={520} height={3} fill={c('ink')} opacity={0.25} />
      <rect y={360} width={520} height={20} fill={c('brown-700')} />
    </svg>
  );
}

const FLAG = 'absolute -translate-x-1/2';

/** Petits changements visibles des projets transverses terminés (dessinés dans le quartier concerné). */
function ProjectMark({ id }: { readonly id: string }) {
  if (id === 'passerelle-ruisseau')
    return (
      <svg viewBox="0 0 60 30" aria-hidden className="absolute bottom-[8%] left-[2%] h-[12%]">
        <path d="M0 24 Q30 -4 60 24" fill="none" stroke={c('brown-700')} strokeWidth={5} />
        <path d="M6 20 H54" stroke={c('silver-300')} strokeWidth={3} />
      </svg>
    );
  if (id === 'stade-eclaire')
    return (
      <svg viewBox="0 0 30 50" aria-hidden className="absolute bottom-[20%] left-[1%] h-[26%]">
        <rect x={13} y={8} width={4} height={40} fill={c('ink')} />
        <rect x={4} y={2} width={22} height={9} rx={2} fill={c('gold-400')} stroke={c('ink')} strokeWidth={2} />
      </svg>
    );
  return (
    <svg viewBox="0 0 40 30" aria-hidden className="absolute bottom-[7%] left-[1%] h-[14%]">
      <rect x={4} y={14} width={4} height={14} fill={c('ink')} />
      <circle cx={6} cy={11} r={5} fill={c('cyan-500')} stroke={c('ink')} strokeWidth={2} />
      <path d="M12 26 Q24 18 36 26" fill="none" stroke={c('cyan-500')} strokeWidth={3} strokeDasharray="3 3" />
    </svg>
  );
}

interface SegmentProps {
  readonly quarter: CampusQuarter;
  readonly equipment: readonly CampusEquipment[];
  readonly monument: CampusMonument | undefined;
  readonly doneProjects: readonly CampusProject[];
  readonly decor: readonly CampusDecor[];
  readonly color: QuarterColor;
  readonly selected: string | null;
  readonly night: boolean;
  readonly constructing: string | null;
  readonly walkers: number;
  readonly onPick: (pick: Pick) => void;
}

function equipmentLabel(e: CampusEquipment): { aria: string; text: string } {
  if (e.level === 0)
    return e.unlocked
      ? { aria: `${e.name}, emplacement libre, construction à ${e.cost ?? 0} pièces`, text: 'Libre' }
      : { aria: `${e.name}, bâché, ${e.requirement}`, text: 'Fermé' };
  const state =
    e.canRun && !e.tested ? 'campagne disponible' : e.canAct ? 'amélioration possible' : 'campagne rejouable';
  return {
    aria: `${e.name}, niveau ${e.level} sur 3, ${state}`,
    text: `Niv. ${e.level}/3`,
  };
}

function monumentLabel(m: CampusMonument): { aria: string; text: string } {
  if (m.state === 'locked') return { aria: `${m.name}, bâché, ${m.condition}`, text: 'Fermé' };
  if (m.state === 'ready') return { aria: `${m.name}, prêt à construire, ${m.cost} pièces`, text: 'Libre' };
  return { aria: `${m.name}, construit, Défi du quartier disponible`, text: 'Défi' };
}

function Segment(p: SegmentProps) {
  const { quarter, color, night } = p;
  const slot = (x: number, w: number) => ({ left: `${x}%`, width: `${w}%`, bottom: '31%' });
  return (
    <div
      className="relative aspect-[520/380] shrink-0 basis-[calc(100%/var(--span))] snap-start"
      data-quarter={quarter.id}
      data-night={night}
    >
      <Backdrop night={night} />
      <p
        className="font-display text-toon absolute top-2 left-2 z-10 rounded-full border-2 border-[var(--outline)] px-3 py-0.5 text-sm tracking-wide shadow-[0_2px_0_var(--outline)]"
        style={{ background: RIBBON[color] }}
      >
        {quarter.name}
      </p>
      {quarter.state === 'soon' ? (
        <>
          {SLOTS.map((x) => (
            <div key={x} aria-hidden className="absolute -translate-x-1/2" style={slot(x, 20)}>
              <BuildingArt id="eco-jardin" level={0} color={color} icon="" tarp night={night} />
            </div>
          ))}
          <p className="absolute inset-x-6 top-[38%] z-10 rounded-xl border-[3px] border-[var(--outline)] bg-[var(--af-cream-100,#fff3dd)] px-3 py-2 text-center text-sm font-bold text-[var(--ink,#1d1238)]">
            {quarter.condition}
          </p>
        </>
      ) : (
        <>
          {p.doneProjects.map((project) => (
            <ProjectMark key={project.id} id={project.id} />
          ))}
          {p.decor
            .filter((d) => d.slot?.startsWith(`${quarter.id}-`))
            .map((d) => (
              <div
                key={d.id}
                aria-hidden
                data-decor={d.id}
                className={`${FLAG} bottom-[19%] h-[15%] w-[7%]`}
                style={{ left: `${DECOR_X[Number(d.slot?.split('-')[1]) - 1] ?? 50}%` }}
              >
                <DecorArt shape={d.shape} color={color} />
              </div>
            ))}
          {Array.from({ length: p.walkers }, (_, i) => (
            <Walker key={i} color={color} delay={i * 7} />
          ))}
          {p.equipment.map((e, i) => {
            const label = equipmentLabel(e);
            return (
              <button
                key={e.id}
                type="button"
                aria-label={label.aria}
                aria-pressed={p.selected === e.id}
                data-building={e.id}
                onClick={() => p.onPick({ kind: 'equipment', id: e.id })}
                className={`focus-visible:outline-gold absolute z-10 -translate-x-1/2 rounded-xl focus-visible:outline-4 focus-visible:outline-offset-2 ${p.selected === e.id ? 'bg-white/25 ring-gold ring-4' : ''}`}
                style={slot(SLOTS[i] ?? 50, 24)}
              >
                <BuildingArt
                  id={e.id}
                  level={e.level}
                  color={color}
                  icon={e.icon}
                  night={night}
                  constructing={p.constructing === e.id}
                  tarp={e.level === 0 && !e.unlocked}
                />
                <span className="pointer-events-none absolute inset-x-[-14%] top-full -mt-[8%] block rounded-md bg-[var(--af-cream-100,#fff3dd)] px-1 text-center text-sm leading-tight font-bold text-[var(--ink,#1d1238)] shadow-[0_2px_0_rgb(0_0_0/0.35)]">
                  {label.text}
                </span>
              </button>
            );
          })}
          {p.monument && (
            <button
              type="button"
              aria-label={monumentLabel(p.monument).aria}
              aria-pressed={p.selected === p.monument.id}
              data-building={p.monument.id}
              onClick={() => p.monument && p.onPick({ kind: 'monument', id: p.monument.id })}
              className={`focus-visible:outline-gold absolute z-10 -translate-x-1/2 rounded-xl focus-visible:outline-4 focus-visible:outline-offset-2 ${p.selected === p.monument.id ? 'bg-white/25 ring-gold ring-4' : ''}`}
              style={{ ...slot(MONUMENT_X, 28), bottom: '33%' }}
            >
              <MonumentArt
                id={p.monument.id}
                color={color}
                built={p.monument.state === 'built' || p.monument.state === 'done'}
                night={night}
              />
              <span className="pointer-events-none absolute inset-x-[-10%] top-full -mt-[8%] block rounded-md bg-[var(--af-cream-100,#fff3dd)] px-1 text-center text-sm leading-tight font-bold text-[var(--ink,#1d1238)] shadow-[0_2px_0_rgb(0_0_0/0.35)]">
                {monumentLabel(p.monument).text}
              </span>
            </button>
          )}
        </>
      )}
    </div>
  );
}

export interface CampusSceneProps {
  readonly state: CampusState;
  readonly selected: string | null;
  readonly night: boolean;
  readonly onNight: (night: boolean) => void;
  readonly onPick: (pick: Pick) => void;
  /** Quartier affiché (indice) : tenu par la page pour la navigation au clavier et les pastilles. */
  readonly quarterIndex: number;
  readonly onQuarter: (index: number) => void;
}

/** Durée du chantier quand un bâtiment gagne un niveau. */
const BUILD_MS = 1500;

/**
 * Vue de côté du campus sur son île : un quartier par écran sur smartphone (balayage horizontal, flèches et pastilles
 * nommées), deux ou trois quartiers côte à côte sur tablette et grand écran. Chaque bâtiment est un bouton au libellé complet.
 */
export function CampusScene({ state, selected, night, onNight, onPick, quarterIndex, onQuarter }: CampusSceneProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const levels = useRef<Record<string, number> | null>(null);
  const [constructing, setConstructing] = useState<string | null>(null);

  // Un bâtiment qui gagne un niveau passe par le chantier (1,5 s).
  useEffect(() => {
    const now = Object.fromEntries(state.equipment.map((e) => [e.id, e.level]));
    const before = levels.current;
    levels.current = now;
    if (!before) return;
    const grown = state.equipment.find((e) => e.level > (before[e.id] ?? e.level));
    if (!grown) return;
    setConstructing(grown.id);
    const timer = setTimeout(() => setConstructing(null), BUILD_MS);
    return () => clearTimeout(timer);
  }, [state.equipment]);

  const segment = useCallback(() => {
    const el = scroller.current;
    return el ? el.scrollWidth / state.quarters.length : 0;
  }, [state.quarters.length]);

  const go = useCallback(
    (index: number) => {
      const next = Math.min(Math.max(index, 0), state.quarters.length - 1);
      onQuarter(next);
      const el = scroller.current;
      if (el && typeof el.scrollTo === 'function') el.scrollTo({ left: next * segment(), behavior: 'smooth' });
    },
    [onQuarter, segment, state.quarters.length],
  );

  const raf = useRef(0);
  const onScroll = () => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const width = segment();
      if (width > 0 && scroller.current) onQuarter(Math.round(scroller.current.scrollLeft / width));
    });
  };

  const people = Math.min(8, Math.ceil(state.population / 6));
  return (
    <div className="flex flex-col gap-2">
      <div
        className="cartoon relative overflow-hidden"
        role="group"
        aria-roledescription="carrousel"
        aria-label="Vue du campus"
      >
        <div
          ref={scroller}
          onScroll={onScroll}
          className="flex snap-x snap-mandatory overflow-x-auto [--span:1] [scrollbar-width:none] sm:[--span:2] min-[1100px]:[--span:3] [&::-webkit-scrollbar]:hidden"
        >
          {state.quarters.map((q, i) => {
            const color = q.color;
            const eq = q.equipment.map((id) => state.equipment.find((e) => e.id === id)).filter((e) => e !== undefined);
            const monument = state.monuments.find((m) => m.quarter === q.id);
            return (
              <Segment
                key={q.id}
                quarter={q}
                equipment={eq}
                monument={monument}
                doneProjects={state.projects.filter((p) => p.state === 'done' && p.quarters.includes(q.id))}
                decor={state.decor}
                color={color}
                selected={selected}
                night={night}
                constructing={constructing}
                walkers={Math.min(2, Math.floor((people * (i + 1)) / state.quarters.length / 2))}
                onPick={onPick}
              />
            );
          })}
        </div>
        <button
          type="button"
          aria-pressed={night}
          aria-label={night ? 'Passer en plein jour' : 'Passer à la nuit'}
          onClick={() => onNight(!night)}
          className="focus-visible:outline-gold absolute top-2 right-2 z-20 grid h-11 w-11 place-items-center rounded-full border-[3px] border-[var(--outline)] bg-[var(--af-violet-700)] shadow-[0_3px_0_var(--outline)] focus-visible:outline-4"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
            <circle cx={12} cy={12} r={night ? 6 : 5} fill={night ? '#fff0a8' : '#ffd23f'} />
            {!night && (
              <path
                d="M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2"
                stroke="#ffd23f"
                strokeWidth={2}
                strokeLinecap="round"
              />
            )}
            {night && <circle cx={15} cy={10} r={5} fill="#4d24b8" />}
          </svg>
        </button>
        {constructing && (
          <p role="status" className="sr-only">
            Chantier en cours.
          </p>
        )}
      </div>
      <nav aria-label="Quartiers" className="flex items-center justify-between gap-0.5">
        <GameButton
          variant="accent"
          size="sm"
          iconOnly
          icon="icons-navigation-back"
          aria-label="Quartier précédent"
          disabled={quarterIndex <= 0}
          onClick={() => go(quarterIndex - 1)}
        />
        <ul className="flex min-w-0 flex-1 justify-center gap-0.5">
          {state.quarters.map((q, i) => (
            <li key={q.id}>
              <button
                type="button"
                aria-label={`Quartier ${q.name}${q.state === 'soon' ? ' (bientôt)' : ''}`}
                aria-current={i === quarterIndex ? 'true' : undefined}
                onClick={() => go(i)}
                className={`font-display focus-visible:outline-gold min-h-11 min-w-11 rounded-full border-[3px] border-[var(--outline)] px-1 text-sm tracking-wide text-white shadow-[0_3px_0_var(--outline)] focus-visible:outline-4 focus-visible:outline-offset-2 ${i === quarterIndex ? 'ring-gold ring-2' : 'opacity-80'}`}
                style={{ background: RIBBON[q.color] }}
              >
                {SHORT[q.id] ?? q.name}
              </button>
            </li>
          ))}
        </ul>
        <GameButton
          variant="accent"
          size="sm"
          iconOnly
          icon="icons-navigation-next"
          aria-label="Quartier suivant"
          disabled={quarterIndex >= state.quarters.length - 1}
          onClick={() => go(quarterIndex + 1)}
        />
      </nav>
    </div>
  );
}
