import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { subjectLabel, type EvaluationKind, type Grade } from '@epicademie/shared';
import { ProgressBar } from '../../shared/ui/game/ProgressBar.tsx';
import { domainLabel, formatNote, KIND_INFO } from '../evaluation/index.ts';
import {
  bilansOf,
  curveLabel,
  curvePoints,
  fourAnswers,
  masteryCoverage,
  pointLabel,
  type Bilan,
  type BilanPoint,
  type NotedPoint,
} from './bilans.ts';
import { dateOf } from './evaluationNotes.ts';
import { evaluationSummaryQuery } from './queries.ts';

/**
 * Espace parent : intégration de l'Arène d'évaluation. En haut de la page de l'enfant, les 4
 * réponses (une phrase chacune) ; en dessous, la section « Bilans » repliée par matière (courbe
 * chronologique, maîtrise par domaine, couverture du programme, historique daté). Pas de second
 * tableau de bord : tout est sur la page de l'enfant, en lecture seule.
 */

const useEvaluationSummary = (profileId: string) => useQuery(evaluationSummaryQuery(profileId));

/** Les 4 réponses en haut de la page de l'enfant : niveau de départ, maîtrise, progrès, priorités. */
export function Answers({ profileId, grade }: { readonly profileId: string; readonly grade: Grade | null }) {
  const { data } = useEvaluationSummary(profileId);
  const answers = data ? fourAnswers(data, grade) : [];
  if (answers.length === 0) return null;
  return (
    <section aria-labelledby="reponses" className="flex flex-col gap-2">
      <h2 id="reponses" className="text-lg font-bold">
        Où en est mon enfant ?
      </h2>
      <ol className="bg-surface flex flex-col gap-3 rounded-2xl p-4 shadow-sm">
        {answers.map((a) => (
          <li key={a.label} className="flex flex-col gap-1">
            <p>
              <strong>{a.label} : </strong>
              {a.text}
            </p>
            {a.recommendations && (
              <ul className="text-muted flex flex-col gap-0.5 pl-4 text-sm list-disc">
                {a.recommendations.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Section « Bilans » repliée par matière. */
export function Bilans({ profileId, grade }: { readonly profileId: string; readonly grade: Grade | null }) {
  const { data } = useEvaluationSummary(profileId);
  const bilans = data ? bilansOf(data) : [];
  if (bilans.length === 0) return null;
  return (
    <section aria-labelledby="bilans" className="flex flex-col gap-2">
      <h2 id="bilans" className="text-lg font-bold">
        Bilans
      </h2>
      <ul className="flex flex-col gap-2">
        {bilans.map((b) => (
          <BilanCard key={b.subject} bilan={b} grade={grade} />
        ))}
      </ul>
    </section>
  );
}

/** Une matière repliée : en-tête avec la dernière note, puis le détail au dépliage. */
function BilanCard({ bilan, grade }: { readonly bilan: Bilan; readonly grade: Grade | null }) {
  const [open, setOpen] = useState(false);
  const last = bilan.points[0];
  const name = subjectLabel(bilan.subject, grade);
  return (
    <li className="bg-surface rounded-2xl p-4 shadow-sm">
      <button
        type="button"
        className="flex min-h-11 w-full items-baseline justify-between gap-2 text-left"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="font-bold">{name}</span>
        <span className="text-muted text-sm">
          {last?.mastery != null ? formatNote(last.mastery) : 'sans note'}
          {bilan.evolution ? ` · ${bilan.evolution.text}` : ''}
        </span>
      </button>
      {open && (
        <div className="flex flex-col gap-3 pt-3">
          <Curve subject={bilan.subject} points={bilan.points} grade={grade} />
          {bilan.latest && (
            <>
              <p className="text-sm">
                <strong>{masteryCoverage(bilan.latest)}</strong>
              </p>
              <p className="text-muted text-sm">
                Deux mesures différentes : la maîtrise dit ce qu’il réussit parmi ce qui a été évalué, la couverture la
                part du programme concernée par l’épreuve.
              </p>
              {bilan.latest.domains.length > 0 && (
                <ul className="flex flex-col gap-2" aria-label={`Maîtrise par domaine en ${name}`}>
                  {bilan.latest.domains.map((d) => (
                    <li key={d.domain} className="flex flex-col gap-1">
                      <ProgressBar
                        value={d.mastery === null ? 0 : d.mastery / 5}
                        max={20}
                        label={`Maîtrise du domaine ${domainLabel(d.domain)} en ${name}`}
                        color="var(--success)"
                        size="sm"
                        text={d.mastery === null ? 'pas évalué' : formatNote(d.mastery)}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
          <ul className="text-muted flex flex-col gap-0.5 text-sm" aria-label={`Historique des épreuves en ${name}`}>
            {bilan.points.map((p) => (
              <li key={p.id}>{pointLabel(p)}</li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}

const KIND_COLORS: Record<EvaluationKind, string> = {
  origines: 'var(--accent)',
  progression: 'var(--success)',
  maitres: 'var(--gold)',
};

const W = 320;
const H = 140;
const PAD_X = 18;
const PAD_Y = 16;

/** Courbe chronologique des notes : un segment ne relie que des épreuves du même référentiel. */
function Curve({
  subject,
  points,
  grade,
}: {
  readonly subject: Bilan['subject'];
  readonly points: readonly BilanPoint[];
  readonly grade: Grade | null;
}) {
  const pts = curvePoints(points);
  if (pts.length === 0) return <p className="text-muted text-sm">Aucune épreuve notée pour l’instant.</p>;
  const n = pts.length;
  const x = (i: number) => (n === 1 ? W / 2 : PAD_X + (i * (W - 2 * PAD_X)) / (n - 1));
  const y = (v: number) => H - PAD_Y - (Math.min(100, Math.max(0, v)) / 100) * (H - 2 * PAD_Y);
  // Un segment ne relie que deux épreuves consécutives du même référentiel.
  const segments = pts
    .slice(1)
    .map((b, i) => ({ a: pts[i], b }))
    .filter((pair): pair is { a: NotedPoint; b: NotedPoint } => pair.a?.group === pair.b.group)
    .map(({ a, b }, i) => ({ x1: x(i), y1: y(a.mastery), x2: x(i + 1), y2: y(b.mastery) }));
  const first = pts[0];
  const last = pts[n - 1];
  if (!first || !last) return null;
  return (
    <figure className="flex flex-col gap-1">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full max-w-md"
        role="img"
        aria-label={curveLabel(subject, points, grade)}
      >
        {[25, 50, 75].map((k) => (
          <line key={k} x1={PAD_X} x2={W - PAD_X} y1={y(k)} y2={y(k)} stroke="var(--text-muted)" strokeOpacity={0.2} />
        ))}
        {segments.map((s, i) => (
          <line key={i} {...s} stroke="var(--text-muted)" strokeWidth={2} strokeOpacity={0.6} />
        ))}
        {pts.map((p, i) => (
          <circle
            key={p.id}
            cx={x(i)}
            cy={y(p.mastery)}
            r={5}
            fill={KIND_COLORS[p.kind]}
            stroke="var(--surface)"
            strokeWidth={2}
          >
            <title>{pointLabel(p)}</title>
          </circle>
        ))}
      </svg>
      <figcaption className="text-muted flex flex-wrap gap-3 text-xs">
        {(['origines', 'progression', 'maitres'] as const).map((k) => (
          <span key={k} className="inline-flex items-center gap-1">
            <span className="inline-block size-2 rounded-full" style={{ backgroundColor: KIND_COLORS[k] }} />
            {KIND_INFO[k].name}
          </span>
        ))}
        <span>
          — les segments ne relient que les épreuves d’un même référentiel ({dateOf(first.date)} → {dateOf(last.date)})
        </span>
      </figcaption>
    </figure>
  );
}
