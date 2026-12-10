import { useQuery } from '@tanstack/react-query';
import { subjectLabel, type Grade } from '@epicademie/shared';
import { evaluationSummaryQuery } from './queries.ts';
import { appreciation, formatNote } from '../evaluation/index.ts';
import { evolution, noted } from './evaluationNotes.ts';

/**
 * Notes des évaluations dans l'Espace parent : sur la carte d'un enfant, par matière, la dernière
 * note sur 20 avec son appréciation et l'évolution depuis l'épreuve précédente comparable
 * (même référentiel). La page de l'enfant porte les 4 réponses et la section « Bilans » (Bilans.tsx).
 */
const useEvaluationSummary = (profileId: string) => useQuery(evaluationSummaryQuery(profileId));

/** Une ligne par matière pour la carte d'un enfant : dernière note et évolution. */
export function EvaluationLine({ profileId, grade }: { readonly profileId: string; readonly grade: Grade | null }) {
  const { data } = useEvaluationSummary(profileId);
  const subjects = (data?.subjects ?? []).filter((s) => noted(s.history).length > 0);
  if (subjects.length === 0) return null;
  return (
    <ul className="flex flex-col gap-1 text-sm">
      {subjects.map((s) => {
        const last = noted(s.history)[0];
        if (last?.mastery == null) return null;
        const evo = evolution(s.history);
        return (
          <li key={s.subject}>
            <span className="text-muted font-bold">Évaluation {subjectLabel(s.subject, grade)} : </span>
            {evo ? evo.text : formatNote(last.mastery)} · {appreciation(last.mastery, last.id)?.label}
          </li>
        );
      })}
    </ul>
  );
}
