import type { CampusCard, CampusQuarterId, CampusVisual } from '@epicademie/shared';
import { c } from '../../design/palette.ts';

/** Relevé à lire (vrai tableau, lisible par un lecteur d'écran). */
export function CardTable({ table }: { readonly table: NonNullable<CampusCard['table']> }) {
  return (
    <table className="cartoon bg-surface-2 w-full text-left text-sm">
      <caption className="sr-only">{table.caption}</caption>
      <thead>
        <tr>
          {table.headers.map((h) => (
            <th key={h} scope="col" className="px-3 py-1 font-bold">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.rows.map((row, r) => (
          <tr key={r}>
            {row.map((cell, i) =>
              i === 0 ? (
                <th key={i} scope="row" className="px-3 py-0.5 font-bold">
                  {cell}
                </th>
              ) : (
                <td key={i} className="px-3 py-0.5">
                  {cell}
                </td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const W = 300;
const H = 150;
const INK = c('ink');

function Bars({ v }: { readonly v: Extract<CampusVisual, { kind: 'barres' }> }) {
  const max = Math.max(...v.bars.map((b) => b.value), 1);
  const bw = W / v.bars.length;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={v.caption}>
      {v.bars.map((b, i) => {
        const h = (b.value / max) * (H - 40);
        return (
          <g key={b.label}>
            <rect
              x={i * bw + 8}
              y={H - 22 - h}
              width={bw - 16}
              height={h}
              rx={4}
              fill={c('violet-500')}
              stroke={INK}
              strokeWidth={2}
            />
            <text
              x={i * bw + bw / 2}
              y={H - 26 - h}
              textAnchor="middle"
              fontSize={14}
              fontWeight={700}
              fill={c('white')}
            >
              {b.value}
            </text>
            <text x={i * bw + bw / 2} y={H - 6} textAnchor="middle" fontSize={14} fill={c('white')}>
              {b.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Curve({ v }: { readonly v: Extract<CampusVisual, { kind: 'courbe' }> }) {
  const ys = v.points.map((p) => p.y);
  const max = Math.max(...ys, 1);
  const px = (i: number) => 26 + (i * (W - 40)) / Math.max(v.points.length - 1, 1);
  const py = (y: number) => H - 28 - (y / max) * (H - 50);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={v.caption}>
      <path d={`M24 10 V${H - 28} H${W - 8}`} fill="none" stroke={c('white')} strokeWidth={1.5} opacity={0.7} />
      <text x={4} y={12} fontSize={14} fill={c('white')}>
        {v.yLabel}
      </text>
      <polyline
        fill="none"
        stroke={c('gold-400')}
        strokeWidth={3}
        strokeLinejoin="round"
        points={v.points.map((p, i) => `${px(i)},${py(p.y)}`).join(' ')}
      />
      {v.points.map((p, i) => (
        <g key={p.x}>
          <circle cx={px(i)} cy={py(p.y)} r={4} fill={c('gold-400')} stroke={INK} strokeWidth={1.5} />
          <text x={px(i)} y={H - 14} textAnchor="middle" fontSize={14} fill={c('white')}>
            {v.points.length > 6 ? `${p.x.slice(0, 3)}.` : p.x}
          </text>
        </g>
      ))}
      <text x={W - 8} y={H - 2} textAnchor="end" fontSize={14} fill={c('white')}>
        {v.xLabel}
      </text>
    </svg>
  );
}

function Grid({ v }: { readonly v: Extract<CampusVisual, { kind: 'grille' }> }) {
  const cell = Math.min(36, 160 / v.size);
  const size = cell * v.size;
  return (
    <svg viewBox={`0 0 ${size + 4} ${size + 4}`} className="mx-auto w-44" role="img" aria-label={v.caption}>
      {Array.from({ length: v.size * v.size }, (_, i) => (
        <rect
          key={i}
          x={2 + (i % v.size) * cell}
          y={2 + Math.floor(i / v.size) * cell}
          width={cell}
          height={cell}
          fill={c('green-300')}
          stroke={INK}
          strokeWidth={1.5}
        />
      ))}
      {v.hazards.map((h) => (
        <rect
          key={`${h.x}-${h.y}`}
          x={2 + h.x * cell}
          y={2 + h.y * cell}
          width={cell}
          height={cell}
          fill={c('cyan-500')}
          stroke={INK}
          strokeWidth={1.5}
        />
      ))}
      <path
        d={`M${2 + v.goal.x * cell + cell * 0.3} ${2 + v.goal.y * cell + cell * 0.85} V${2 + v.goal.y * cell + cell * 0.15} L${2 + v.goal.x * cell + cell * 0.8} ${2 + v.goal.y * cell + cell * 0.35} L${2 + v.goal.x * cell + cell * 0.3} ${2 + v.goal.y * cell + cell * 0.55}`}
        fill={c('red-500')}
        stroke={INK}
        strokeWidth={1.5}
      />
      <g transform={`translate(${2 + v.start.x * cell + cell / 2} ${2 + v.start.y * cell + cell / 2})`}>
        <rect
          x={-cell * 0.32}
          y={-cell * 0.32}
          width={cell * 0.64}
          height={cell * 0.64}
          rx={4}
          fill={c('silver-300')}
          stroke={INK}
          strokeWidth={2}
        />
        <path
          d={`M${cell * 0.08} ${-cell * 0.14} L${cell * 0.3} 0 L${cell * 0.08} ${cell * 0.14} z`}
          fill={c('orange-500')}
        />
      </g>
    </svg>
  );
}

function Plan({ v }: { readonly v: Extract<CampusVisual, { kind: 'plan' }> }) {
  const at = (id: string) => v.places.find((p) => p.id === id);
  const X = (x: number) => 20 + (x / 100) * (W - 40);
  const Y = (y: number) => 18 + (y / 100) * (H - 40);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={v.caption}>
      {v.links.map((l) => {
        const a = at(l.from);
        const b = at(l.to);
        if (!a || !b) return null;
        return (
          <g key={`${l.from}${l.to}`}>
            <line
              x1={X(a.x)}
              y1={Y(a.y)}
              x2={X(b.x)}
              y2={Y(b.y)}
              stroke={c('cream-200')}
              strokeWidth={4}
              strokeLinecap="round"
            />
            <text
              x={(X(a.x) + X(b.x)) / 2}
              y={(Y(a.y) + Y(b.y)) / 2 - 4}
              textAnchor="middle"
              fontSize={14}
              fontWeight={700}
              fill={c('gold-200')}
              stroke={INK}
              strokeWidth={3}
              paintOrder="stroke"
            >
              {l.label}
            </text>
          </g>
        );
      })}
      {v.places.map((p) => (
        <g key={p.id}>
          <circle cx={X(p.x)} cy={Y(p.y)} r={9} fill={c('violet-500')} stroke={INK} strokeWidth={2} />
          <text x={X(p.x)} y={Y(p.y) + 22} textAnchor="middle" fontSize={14} fontWeight={700} fill={c('white')}>
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** Graphique, grille ou plan d'une carte, dessiné en SVG ; le texte du graphique reste lisible par un lecteur d'écran. */
export function CardVisualView({ visual }: { readonly visual: CampusVisual }) {
  return (
    <figure className="cartoon bg-surface-2 p-2">
      <figcaption className="px-1 pb-1 text-sm font-bold">{visual.caption}</figcaption>
      {visual.kind === 'barres' && <Bars v={visual} />}
      {visual.kind === 'courbe' && <Curve v={visual} />}
      {visual.kind === 'grille' && <Grid v={visual} />}
      {visual.kind === 'plan' && <Plan v={visual} />}
      {visual.kind === 'barres' && (
        <ul className="sr-only">
          {visual.bars.map((b) => (
            <li key={b.label}>
              {b.label} : {b.value} {visual.unit}
            </li>
          ))}
        </ul>
      )}
      {visual.kind === 'courbe' && (
        <ul className="sr-only">
          {visual.points.map((p) => (
            <li key={p.x}>
              {p.x} : {p.y}
            </li>
          ))}
        </ul>
      )}
    </figure>
  );
}

/** Mini-scène de la conséquence d'une erreur : une image simple du problème dans le quartier. */
export function MiniScene({ quarter }: { readonly quarter: CampusQuarterId }) {
  return (
    <svg viewBox="0 0 120 60" className="mx-auto h-16 w-32" aria-hidden data-scene={quarter}>
      <rect width={120} height={60} rx={8} fill={c('violet-300')} />
      <rect y={40} width={120} height={20} fill={c('green-500')} />
      {quarter === 'eco' && (
        <g className="motion-safe:animate-[campus-patrol_1.2s_ease-in-out_2]">
          <path
            d="M60 40 V22 q-14 -2 -16 -14 q14 0 16 12 q2 -14 16 -14 q-2 12 -16 16"
            fill={c('green-700')}
            stroke={INK}
            strokeWidth={2}
          />
          <ellipse cx={60} cy={42} rx={9} ry={3} fill={c('brown-500')} />
        </g>
      )}
      {quarter === 'tech' && (
        <g>
          <rect x={56} y={22} width={8} height={20} fill={INK} />
          <circle cx={60} cy={18} r={11} fill={c('silver-300')} stroke={INK} strokeWidth={2} />
          <path d="M54 12 l12 12 M66 12 l-12 12" stroke={c('red-500')} strokeWidth={3} />
        </g>
      )}
      {quarter === 'info' && (
        <g>
          <ellipse cx={60} cy={46} rx={34} ry={9} fill={c('cyan-500')} stroke={INK} strokeWidth={2} />
          <g className="motion-safe:animate-[campus-drop_1.4s_ease-in_2]">
            <rect x={52} y={14} width={16} height={14} rx={4} fill={c('silver-300')} stroke={INK} strokeWidth={2} />
            <circle cx={60} cy={21} r={2.5} fill={c('orange-500')} />
          </g>
        </g>
      )}
      {quarter === 'maths' && (
        <g>
          <rect
            x={44}
            y={26}
            width={32}
            height={16}
            fill={c('cream-100')}
            stroke={INK}
            strokeWidth={2}
            strokeDasharray="4 3"
          />
          <path d="M44 42 v-18 M76 42 v-18" stroke={c('brown-500')} strokeWidth={4} />
          <circle cx={60} cy={34} r={4} fill={c('bronze-300')} stroke={INK} strokeWidth={1.5} />
        </g>
      )}
      {quarter === 'langues' && <circle cx={60} cy={28} r={10} fill={c('pink-500')} stroke={INK} strokeWidth={2} />}
    </svg>
  );
}
