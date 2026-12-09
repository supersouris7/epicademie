import { useNavigate } from 'react-router';
import type { SubjectId } from '@epicademie/shared';
import { ConfirmDialog } from '../../shared/ui/ConfirmDialog.tsx';
import { LockIcon } from '../../shared/ui/game/LockBadge.tsx';
import { trainingPath } from './lockText.ts';

/**
 * Cadenas d'un défi pas encore débloqué, seul : plus de compteur « x/5 médailles », jugé trompeur (décision client
 * du 02/12) ; l'explication est dans la fenêtre ouverte au toucher.
 */
export function LockProgress() {
  return (
    <span className="flex items-center rounded-2xl bg-black/40 px-3 py-1">
      <LockIcon size={22} />
    </span>
  );
}

/** Explication d'un défi verrouillé, avec le chemin vers l'Entraînement. */
export function DefiLockDialog(p: {
  readonly message: string;
  readonly subject: SubjectId | null;
  readonly onClose: () => void;
}) {
  const navigate = useNavigate();
  return (
    <ConfirmDialog
      title="Pas encore débloqué"
      message={p.message}
      cancel="Plus tard"
      confirm="M’entraîner"
      mood="ok"
      positive
      focusCancel
      onCancel={p.onClose}
      onConfirm={() => void navigate(trainingPath(p.subject))}
    />
  );
}
