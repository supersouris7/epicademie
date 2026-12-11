import {
  subjectLabel,
  type EvaluationKind,
  type EvaluationResult,
  type EvaluationSummary,
  type Grade,
  type SubjectId,
} from '@epicademie/shared';
import { competenceTitle, formatNote, gradeName, KIND_INFO, note20 } from '../evaluation/index.ts';
import { dateOf, evolution } from './evaluationNotes.ts';

/**
 * Espace parent : les « Bilans » de l'Arène d'évaluation. Quatre réponses en haut de la page de
 * l'enfant (une phrase chacune) et, par matière, un bilan repliable (courbe chronologique,
 * maîtrise par domaine, couverture du programme, historique daté). Fonctions pures, testées.
 *
 * Deux bilans ne se comparent que sur le même référentiel (ADR 0030) ; la maîtrise et la
 * couverture du programme sont toujours deux mesures distinctes, jamais confondues.
 */

export interface Answer {
  /** La question, en une ligne (« Niveau de départ »). */
  readonly label: string;
  /** La réponse, en une phrase. */
  readonly text: string;
  /** Recommandations concrètes de la 4e réponse (compétences, entraînements, prérequis…). */
  readonly recommendations?: readonly string[];
}

const titles = (ids: readonly string[]) => ids.map((id) => competenceTitle(id));

const subjectName = (id: SubjectId, grade?: Grade | null) => subjectLabel(id, grade);

/** 1. Niveau de départ : la plus ancienne Épreuve des Origines notée, par matière. */
function startingAnswer(summary: EvaluationSummary, grade: Grade | null): Answer {
  const subs = summary.subjects.filter((s) => s.history.length > 0);
  const starts = subs.flatMap((s) => {
    const oldest = [...s.history].reverse().find((h) => h.kind === 'origines' && h.mastery != null);
    return oldest?.mastery != null
      ? [{ subject: s.subject, note: oldest.mastery, refGrade: oldest.referentialGrade }]
      : [];
  });
  const text =
    starts.length > 0
      ? starts
          .map(
            (x) =>
              `${subjectName(x.subject, grade)} : ${formatNote(x.note)} à l’Épreuve des Origines (acquis de ${gradeName(x.refGrade)})`,
          )
          .join(' ; ')
      : 'Pas encore d’Épreuve des Origines passée : le niveau de départ n’est pas encore mesuré.';
  return { label: 'Niveau de départ', text };
}

/** 2. Ce qu'il maîtrise : le dernier bilan de chaque matière (compétences maîtrisées, note). */
function masteryAnswer(summary: EvaluationSummary, grade: Grade | null): Answer {
  const parts = summary.subjects.flatMap((s) => {
    const r = s.latest;
    if (!r) return [];
    const note = r.masteryDisplayable && r.mastery != null ? ` (note ${formatNote(r.mastery)})` : '';
    const strengths = r.strengths.length > 0 ? `, notamment ${titles(r.strengths).join(', ')}` : '';
    return [
      `${subjectName(s.subject, grade)} : ${r.counts.mastered} compétence${r.counts.mastered > 1 ? 's' : ''} maîtrisée${r.counts.mastered > 1 ? 's' : ''} sur ${r.counts.evaluated} évaluée${r.counts.evaluated > 1 ? 's' : ''}${note}${strengths}`,
    ];
  });
  return {
    label: 'Ce qu’il maîtrise',
    text: parts.length > 0 ? parts.join(' ; ') : 'Pas encore de bilan assez avancé pour le dire.',
  };
}

/** 3. Ses progrès : comparaison sur les compétences communes (dernier bilan), sinon sur les notes comparables. */
function progressAnswer(summary: EvaluationSummary, grade: Grade | null): Answer {
  const subs = summary.subjects.filter((s) => s.history.length > 0);
  const parts: string[] = [];
  for (const s of subs) {
    const r = s.latest;
    const evo = evolution(s.history);
    const p = r?.progress ?? null;
    if (p && p.common > 0) {
      const bits = [
        p.newlyMastered.length > 0
          ? `${p.newlyMastered.length} nouvelle${p.newlyMastered.length > 1 ? 's' : ''} compétence${p.newlyMastered.length > 1 ? 's' : ''} maîtrisée${p.newlyMastered.length > 1 ? 's' : ''}`
          : null,
        p.resolved.length > 0
          ? `${p.resolved.length} difficulté${p.resolved.length > 1 ? 's' : ''} surmontée${p.resolved.length > 1 ? 's' : ''}`
          : null,
        p.regressions.length > 0 ? `${p.regressions.length} régression${p.regressions.length > 1 ? 's' : ''}` : null,
      ].filter((b) => b !== null);
      const evoText = evo ? ` ; note : ${evo.text}` : '';
      parts.push(
        `${subjectName(s.subject, grade)} : depuis le bilan précédent (${p.common} compétences comparées), ${bits.length > 0 ? bits.join(', ') : 'pas de changement'}${evoText}`,
      );
    } else if (evo) {
      parts.push(`${subjectName(s.subject, grade)} : la note évolue ${evo.text} (mêmes compétences comparées)`);
    } else {
      parts.push(`${subjectName(s.subject, grade)} : pas encore deux bilans comparables pour mesurer les progrès`);
    }
  }
  return { label: 'Ses progrès', text: parts.join(' ; ') };
}

/** 4. À réviser en priorité, avec les recommandations concrètes du dernier bilan. */
function priorityAnswer(summary: EvaluationSummary, grade: Grade | null): Answer {
  const parts: string[] = [];
  const recommendations: string[] = [];
  for (const s of summary.subjects) {
    const r = s.latest;
    if (!r) continue;
    const name = subjectName(s.subject, grade);
    const priorities = r.priorities.length > 0 ? r.priorities : r.toWork;
    if (priorities.length > 0) {
      parts.push(`${name} : ${titles(priorities).join(', ')}`);
      recommendations.push(`Compétences à réviser (${name}) : ${titles(priorities).join(', ')}`);
    }
    if (r.trainings.length > 0)
      recommendations.push(
        `Entraînements conseillés (${name}) : ${r.trainings.map((t) => competenceTitle(t.chapterId)).join(', ')}`,
      );
    if (r.prerequisitesToRework.length > 0)
      recommendations.push(`Prérequis à retravailler (${name}) : ${titles(r.prerequisitesToRework).join(', ')}`);
    if (r.forNextYear.length > 0 && (r.kind === 'origines' || r.kind === 'maitres'))
      recommendations.push(`À consolider pour la suite (${name}) : ${titles(r.forNextYear).join(', ')}`);
    if (r.strengths.length > 0)
      recommendations.push(`Acquis à entretenir (${name}) : ${titles(r.strengths).join(', ')}`);
    const p = r.progress;
    if (p && (p.newlyMastered.length > 0 || p.resolved.length > 0)) {
      recommendations.push(
        `Progrès à encourager (${name}) : ${titles([...p.newlyMastered, ...p.resolved]).join(', ')}`,
      );
    }
  }
  return {
    label: 'À réviser en priorité',
    text:
      parts.length > 0
        ? `À réviser en priorité : ${parts.join(' ; ')}.`
        : 'Rien de prioritaire repéré pour l’instant, bravo !',
    recommendations: recommendations.length > 0 ? recommendations : undefined,
  };
}

/** Les 4 réponses en haut de la page de l'enfant (vide s'il n'y a aucune épreuve). */
export function fourAnswers(summary: EvaluationSummary, grade: Grade | null = null): Answer[] {
  if (summary.subjects.every((s) => s.history.length === 0)) return [];
  return [
    startingAnswer(summary, grade),
    masteryAnswer(summary, grade),
    progressAnswer(summary, grade),
    priorityAnswer(summary, grade),
  ];
}

/** Un point de la courbe chronologique des évaluations d'une matière. */
export interface BilanPoint {
  readonly id: string;
  readonly date: string;
  readonly kind: EvaluationKind;
  readonly mastery: number | null;
  readonly partial: boolean;
  /** Groupe de comparabilité : même référentiel (classe + version) = même segment de courbe. */
  readonly group: string;
  readonly referential: string;
}

export interface Bilan {
  readonly subject: SubjectId;
  /** De la plus récente à la plus ancienne (ordre de l'historique). */
  readonly points: readonly BilanPoint[];
  readonly latest: EvaluationResult | null;
  readonly evolution: { text: string; delta: number } | null;
}

/** Les bilans repliables par matière : courbe, dernier bilan, évolution (comparables seulement). */
export function bilansOf(summary: EvaluationSummary): Bilan[] {
  return summary.subjects
    .filter((s) => s.history.length > 0)
    .map((s) => ({
      subject: s.subject,
      points: s.history.map((h) => ({
        id: h.id,
        date: h.finishedAt,
        kind: h.kind,
        mastery: h.mastery,
        partial: h.partial,
        group: `${h.referentialGrade}#${h.referentialVersion}`,
        referential: gradeName(h.referentialGrade),
      })),
      latest: s.latest,
      evolution: evolution(s.history),
    }));
}

/** Point de la courbe, du plus ancien au plus récent, notés seulement (la courbe ne trace que les notes). */
export type NotedPoint = BilanPoint & { readonly mastery: number };

export function curvePoints(points: readonly BilanPoint[]): NotedPoint[] {
  return [...points].reverse().filter((p): p is NotedPoint => p.mastery !== null);
}

/** « 13/20 le 24 novembre 2026 · Épreuve des Origines (réf. CM2) » — libellé d'un point de l'historique. */
export function pointLabel(p: BilanPoint): string {
  const note = p.mastery !== null ? formatNote(p.mastery) : 'sans note';
  return `${dateOf(p.date)} · ${KIND_INFO[p.kind].name} (réf. ${p.referential}) · ${note}${p.partial ? ' · épreuve écourtée' : ''}`;
}

/**
 * Maîtrise et couverture, toujours côte à côte (ADR 0030) : la maîtrise mesure ce qui est réussi
 * parmi les compétences évaluées, la couverture la part du programme évaluée. Jamais confondues.
 */
export function masteryCoverage(r: EvaluationResult): string {
  const mastery =
    r.masteryDisplayable && r.mastery !== null
      ? `${note20(r.mastery)}/20 (${Math.round(r.mastery)} % des compétences évaluées)`
      : 'pas encore de note fiable';
  return `Maîtrise : ${mastery} · Couverture du programme évalué : ${Math.round(r.coverage)} %`;
}

/** Libellé accessible de la courbe : chaque point avec son type d'épreuve et son référentiel. */
export function curveLabel(subject: SubjectId, points: readonly BilanPoint[], grade: Grade | null = null): string {
  const pts = curvePoints(points);
  const list = pts.map(
    (p) => `${formatNote(p.mastery)} le ${dateOf(p.date)} (${KIND_INFO[p.kind].name}, réf. ${p.referential})`,
  );
  return `Courbe des notes en ${subjectName(subject, grade)} : ${list.length > 0 ? list.join(', ') : 'aucune note'} — les segments ne relient que les épreuves d’un même référentiel.`;
}
