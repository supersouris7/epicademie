import { useEffect, useRef, useState } from 'react';
import { ConfirmDialog } from '../ConfirmDialog.tsx';
import { PASS_DELAY_MS } from './PassZone.tsx';

/**
 * Menu Pause d'une partie en cours : reprendre, recommencer (si le mode le permet) ou quitter.
 * Quitter demande toujours une confirmation, qui ignore les touchers des premiers instants.
 * « Reprendre » a le focus à l'ouverture.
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
  const ready = useRef(false);
  useEffect(() => {
    if (!confirming) return;
    const t = window.setTimeout(() => {
      ready.current = true;
    }, PASS_DELAY_MS);
    return () => window.clearTimeout(t);
  }, [confirming]);
  return confirming ? (
    // Autre fenêtre (clé) : un double toucher ne confirme pas par mégarde.
    <ConfirmDialog
      key="confirmation"
      title={`${quit} ?`}
      message={message}
      confirm={quit}
      cancel="Reprendre"
      focusCancel
      onConfirm={() => ready.current && onQuit()}
      onCancel={() => ready.current && onResume()}
    />
  ) : (
    <ConfirmDialog
      key="pause"
      title="Pause"
      message={message}
      confirm={quit}
      mood="ok"
      cancel="Reprendre"
      focusCancel
      extra={onRestart && { label: 'Recommencer', onClick: onRestart }}
      onConfirm={() => setConfirming(true)}
      onCancel={onResume}
    />
  );
}
