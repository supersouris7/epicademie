import { useState } from 'react';
import { ConfirmDialog } from '../ConfirmDialog.tsx';

/**
 * Menu Pause d'une partie en cours : reprendre, recommencer (si le mode le permet) ou quitter.
 * Quitter demande toujours une confirmation.
 */
export function PauseMenu({
  message,
  quit,
  onQuit,
  onResume,
  onRestart,
}: {
  /** Ce que devient la partie si on la quitte (et, au besoin, ce que fait la pause). */
  readonly message: string;
  /** Libellé du bouton de sortie, ex. « Quitter la série ». */
  readonly quit: string;
  readonly onQuit: () => void;
  readonly onResume: () => void;
  readonly onRestart?: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  return confirming ? (
    // Autre fenêtre (clé) : un double toucher ne confirme pas par mégarde.
    <ConfirmDialog
      key="confirmation"
      title={`${quit} ?`}
      message={message}
      confirm={quit}
      cancel="Reprendre"
      onConfirm={onQuit}
      onCancel={onResume}
    />
  ) : (
    <ConfirmDialog
      key="pause"
      title="Pause"
      message={message}
      confirm={quit}
      mood="ok"
      cancel="Reprendre"
      extra={onRestart && { label: 'Recommencer', onClick: onRestart }}
      onConfirm={() => setConfirming(true)}
      onCancel={onResume}
    />
  );
}
