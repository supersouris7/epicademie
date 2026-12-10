import { useNavigate } from 'react-router';
import { getOpenChapter } from '@epicademie/content';
import { playedGrade, subjectLabel, type Profile } from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { useToast } from '../../shared/ui/Toast.tsx';
import { useChapterAccess } from '../parent/index.ts';
import { useDisabledSkills, useLearningReport, useSkills } from './api.ts';
import { readLastTraining } from './lastSession.ts';
import { skillPlayPath } from './path.ts';
import { dueToday, suggestStep } from './suggest.ts';

/**
 * Entraînement : la carte « Aujourd’hui » en tête du choix de matière — « Révisions du jour »
 * (révisions dues, toutes matières confondues), « Reprendre » (dernière partie) et « Surprends-moi »
 * (matière et chapitre suggérés par le moteur, notions à revoir d’abord, 1 toucher pour jouer).
 */
export function TrainingShortcuts({ profile }: { readonly profile: Profile }) {
  const navigate = useNavigate();
  const grade = playedGrade(profile.grade);
  const { data: skills } = useSkills(profile.id);
  const { data: disabled } = useDisabledSkills();
  const { data: report } = useLearningReport(profile.id);
  const canPlay = useChapterAccess();
  const [toast, showToast] = useToast();
  const states = new Map((skills ?? []).map((k) => [k.skillId, k]));
  const ctx = { report, states, disabled: disabled ?? new Set<string>(), grade, canPlay };

  const last = readLastTraining();
  const lastChapter = last ? getOpenChapter(last.chapterId) : undefined;
  const today = dueToday(ctx);
  const suggestion = suggestStep(ctx);
  const suggestionChapter = suggestion ? getOpenChapter(suggestion.chapterId) : undefined;

  const play = (step: { chapterId: string; skillId: string } | null) =>
    step ? void navigate(skillPlayPath(step)) : showToast('Choisis ta matière juste en dessous !');

  return (
    <section aria-labelledby="aujourdhui" className="cartoon bg-surface flex flex-col gap-3 p-4">
      <h2 id="aujourdhui" className="font-display text-2xl tracking-wide">
        Aujourd’hui
      </h2>
      <GameButton
        variant="info"
        icon="icons/status/due"
        onClick={() => (today.length > 0 ? play(today[0] ?? null) : showToast('Rien à réviser aujourd’hui !'))}
      >
        Révisions du jour{today.length > 0 ? ` (${today.length})` : ''}
      </GameButton>
      {last && lastChapter && (
        <GameButton
          variant="success"
          icon="icons/navigation/history"
          onClick={() => void navigate(`/jouer/entrainement/${last.subject}/${last.chapterId}?classe=${last.grade}`)}
        >
          Reprendre : {subjectLabel(last.subject, last.grade)}, {lastChapter.title}
        </GameButton>
      )}
      <GameButton variant="primary" icon="icons/tools/dice" onClick={() => play(suggestion)}>
        Surprends-moi
        {suggestion && suggestionChapter && (
          <span className="text-base font-bold">
            ({subjectLabel(suggestionChapter.subject, grade)}, {suggestionChapter.title})
          </span>
        )}
      </GameButton>
      {toast}
    </section>
  );
}
