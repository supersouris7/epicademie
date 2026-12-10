import { useNavigate } from 'react-router';
import { getOpenChapter } from '@epicademie/content';
import { subjectLabel } from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { readLastTraining } from './lastSession.ts';

/**
 * Entraînement : raccourci au-dessus du choix manuel de matière — « Reprendre » (dernière partie).
 * Les raccourcis « Surprends-moi » et « Révisions du jour » sont retirés (décision client, ticket 155).
 */
export function TrainingShortcuts() {
  const navigate = useNavigate();
  const last = readLastTraining();
  const lastChapter = last ? getOpenChapter(last.chapterId) : undefined;
  if (!last || !lastChapter) return null;
  return (
    <section aria-label="Raccourcis" className="flex flex-col gap-3">
      <GameButton
        variant="success"
        icon="icons/navigation/history"
        onClick={() => void navigate(`/jouer/entrainement/${last.subject}/${last.chapterId}?classe=${last.grade}`)}
      >
        Reprendre : {subjectLabel(last.subject, last.grade)}, {lastChapter.title}
      </GameButton>
    </section>
  );
}
