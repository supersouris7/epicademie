import { getOpenChapter } from '@epicademie/content';
import { SUBJECTS, type Grade, type SubjectId } from '@epicademie/shared';
import { safeStorage } from '../../shared/lib/storage.ts';

/** Dernière partie d’Entraînement lancée sur cet appareil (bouton « Reprendre »). */
export interface LastTraining {
  readonly subject: SubjectId;
  readonly chapterId: string;
  readonly grade: Grade;
}

const KEY = 'epicademie:derniere-partie-entrainement';

/** Dernière partie mémorisée, si elle existe encore dans le programme (chapitre ouvert, matière disponible). */
export function readLastTraining(): LastTraining | null {
  try {
    const raw = safeStorage.get(KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const { subject, chapterId, grade } = parsed as Record<string, unknown>;
    if (typeof subject !== 'string' || typeof chapterId !== 'string' || typeof grade !== 'string') return null;
    const chapter = getOpenChapter(chapterId);
    if (chapter?.subject !== subject) return null;
    if (!SUBJECTS.some((s) => s.id === subject && s.available)) return null;
    return { subject: chapter.subject, chapterId, grade: chapter.grade };
  } catch {
    return null;
  }
}

/** Mémorise la partie qui démarre (appelée à l’écran de jeu, chapitre connu). */
export function writeLastTraining(chapter: {
  readonly id: string;
  readonly subject: SubjectId;
  readonly grade: Grade;
}): void {
  safeStorage.set(
    KEY,
    JSON.stringify({ subject: chapter.subject, chapterId: chapter.id, grade: chapter.grade } satisfies LastTraining),
  );
}
