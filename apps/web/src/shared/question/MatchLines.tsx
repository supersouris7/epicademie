import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Question } from '@epicademie/content';
import { MathText } from './MathText.tsx';
import { correctionLines, type MatchLine } from './matchPairs.ts';

/**
 * Traits des questions « relier » : un SVG posé sur les deux colonnes relie chaque élément de gauche à son
 * partenaire de droite. Les positions sont mesurées dans le DOM (`data-match-left` / `data-match-right`) et
 * remesurées quand la taille change (fenêtre, police, texte qui revient à la ligne) : le trait suit les
 * éléments, au défilement comme au redimensionnement. Décor : masqué aux lecteurs d'écran.
 */

const CASING = '#120a2e';

interface Segment extends MatchLine {
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
}

const near = (a: readonly Segment[], b: readonly Segment[]) =>
  a.length === b.length &&
  a.every((s, k) => {
    const o = b[k];
    return (
      s.from === o?.from &&
      s.to === o.to &&
      s.color === o.color &&
      s.ok === o.ok &&
      s.dashed === o.dashed &&
      Math.abs(s.x1 - o.x1) < 0.5 &&
      Math.abs(s.y1 - o.y1) < 0.5 &&
      Math.abs(s.x2 - o.x2) < 0.5 &&
      Math.abs(s.y2 - o.y2) < 0.5
    );
  });

/** Trait courbe, épais et arrondi, avec un liseré sombre pour le contraste. */
export function MatchLines({ lines }: { readonly lines: readonly MatchLine[] }) {
  const ref = useRef<SVGSVGElement>(null);
  const [segments, setSegments] = useState<readonly Segment[]>([]);
  const measure = useCallback(() => {
    const parent = ref.current?.parentElement;
    if (!parent) return;
    const box = parent.getBoundingClientRect();
    const next: Segment[] = [];
    for (const l of lines) {
      const a = parent.querySelector(`[data-match-left="${l.from}"]`)?.getBoundingClientRect();
      const b = parent.querySelector(`[data-match-right="${l.to}"]`)?.getBoundingClientRect();
      if (!a || !b) continue;
      next.push({
        ...l,
        x1: a.right - box.left,
        y1: a.top + a.height / 2 - box.top,
        x2: b.left - box.left,
        y2: b.top + b.height / 2 - box.top,
      });
    }
    setSegments((prev) => (near(prev, next) ? prev : next));
  }, [lines]);
  useLayoutEffect(() => {
    measure();
    const parent = ref.current?.parentElement;
    if (!parent) return;
    window.addEventListener('resize', measure);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(parent);
    parent.querySelectorAll('[data-match-left],[data-match-right]').forEach((el) => observer?.observe(el));
    // Les polices et les formules finissent de se mettre en place après le premier rendu.
    void (document as Partial<Pick<Document, 'fonts'>>).fonts?.ready.then(measure);
    return () => {
      window.removeEventListener('resize', measure);
      observer?.disconnect();
    };
  }, [measure]);
  return (
    <svg
      ref={ref}
      aria-hidden
      data-testid="match-lines"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
    >
      {segments.map((s) => {
        const dx = Math.max(12, (s.x2 - s.x1) / 2);
        const d = `M${s.x1} ${s.y1} C${s.x1 + dx} ${s.y1} ${s.x2 - dx} ${s.y2} ${s.x2} ${s.y2}`;
        const state = s.ok === undefined ? 'pending' : s.ok ? 'ok' : 'ko';
        const mx = (s.x1 + s.x2) / 2;
        const my = (s.y1 + s.y2) / 2;
        return (
          <g
            key={`${s.from}-${s.to}-${s.dashed ? 'bonne' : 'donnee'}`}
            data-line={state}
            data-from={s.from}
            data-to={s.to}
          >
            <path d={d} fill="none" stroke={CASING} strokeWidth={s.dashed ? 7 : 10} strokeLinecap="round" />
            <path
              d={d}
              fill="none"
              stroke={s.color}
              strokeWidth={s.dashed ? 3.5 : 6}
              strokeLinecap="round"
              strokeDasharray={s.dashed ? '2 8' : undefined}
            />
            {!s.dashed && (
              <>
                <circle cx={s.x1} cy={s.y1} r={6} fill={s.color} stroke={CASING} strokeWidth={2} />
                <circle cx={s.x2} cy={s.y2} r={6} fill={s.color} stroke={CASING} strokeWidth={2} />
              </>
            )}
            {s.ok !== undefined && !s.dashed && (
              <g data-sign={s.ok ? 'ok' : 'ko'}>
                <circle cx={mx} cy={my} r={11} fill={s.color} stroke={CASING} strokeWidth={2} />
                <text
                  x={mx}
                  y={my}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={14}
                  fontWeight={900}
                  fill="#fff"
                >
                  {s.ok ? '✓' : '✗'}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Correction d'une question « relier » : les deux colonnes et, pour chaque paire donnée, un trait vert (juste)
 * ou rouge (faux) avec un signe ✓ ou ✗ ; la bonne liaison d'une faute est rappelée en pointillés verts.
 */
export function MatchCorrection({
  spec,
  given,
}: {
  readonly spec: Extract<Question['answer'], { kind: 'match' }>;
  readonly given: readonly number[];
}) {
  const lines = useMemo(() => correctionLines(spec.pairs, given), [spec.pairs, given]);
  return (
    <div data-testid="match-correction" className="mt-2">
      <div className="relative grid grid-cols-2 gap-x-16 gap-y-1.5 sm:gap-x-24">
        <div className="flex flex-col gap-1.5">
          {spec.left.map((l, i) => (
            <span
              key={l}
              data-match-left={i}
              className="cartoon bg-surface min-h-9 min-w-0 px-2 py-1 text-sm font-bold break-words sm:text-base"
            >
              <MathText text={l} />
            </span>
          ))}
        </div>
        <div className="flex flex-col gap-1.5">
          {spec.right.map((r, j) => (
            <span
              key={r}
              data-match-right={j}
              className="cartoon bg-surface min-h-9 min-w-0 px-2 py-1 text-sm font-bold break-words sm:text-base"
            >
              <MathText text={r} />
            </span>
          ))}
        </div>
        <MatchLines lines={lines} />
      </div>
      <ul className="sr-only">
        {spec.left.map((l, i) => (
          <li key={l}>
            {l} relié à {spec.right[given[i] ?? -1] ?? 'rien'} : {given[i] === spec.pairs[i] ? 'juste' : 'faux'}
          </li>
        ))}
      </ul>
    </div>
  );
}
