import { useNavigate } from 'react-router';
import type { SubjectId } from '@epicademie/shared';
import { ConfirmDialog } from '../../shared/ui/ConfirmDialog.tsx';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { lockCount, trainingPath } from './lockText.ts';

/** Cadenas et progression « 3/5 médailles » d'un défi pas encore débloqué. */
export function LockProgress({ medals }: { readonly medals: number }) {
  return (
    <span className="font-display text-toon flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-0.5 text-base whitespace-nowrap text-white">
      <GameIcon id="icons-status-locked" size={22} />
      {lockCount(medals)}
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
