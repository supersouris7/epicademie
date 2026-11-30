import { Navigate, useParams } from 'react-router';
import { getOpenChapter } from '@epicademie/content';

/** Ancienne adresse de l'Épreuve du chapitre (mode retiré) : on revient au chemin du chapitre. */
export function ChapterRedirect() {
  const chapter = getOpenChapter(useParams().chapterId ?? '');
  return (
    <Navigate to={chapter ? `/jouer/entrainement/${chapter.subject}/${chapter.id}` : '/jouer/entrainement'} replace />
  );
}
