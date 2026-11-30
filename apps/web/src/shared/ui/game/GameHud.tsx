import { HudButton } from './HudButton.tsx';

/**
 * HUD commun à tous les modes de jeu (entraînement, épreuve, combat, défi, duel), toujours en haut
 * de l'écran : le contenu propre au mode (portraits, barres, temps, vies) puis une dernière ligne,
 * les équipements en bas à gauche, le signalement et la Pause (seul bouton de sortie) en bas à
 * droite. À rendre en premier enfant d'un écran en `h-dvh`.
 */
export function GameHud({
  onPause,
  equipment,
  report,
  children,
}: {
  /** Absent : pas de bouton Pause (ex. dialogues avant combat). */
  readonly onPause?: () => void;
  readonly equipment?: React.ReactNode;
  readonly report?: React.ReactNode;
  readonly children?: React.ReactNode;
}) {
  return (
    <div data-hud className="flex shrink-0 flex-col gap-1.5">
      {children}
      <div data-hud-actions className="flex min-h-11 items-center">
        <div className="flex min-w-0 flex-1 items-center">{equipment}</div>
        {report}
        {onPause && (
          <HudButton label="Pause" onClick={onPause}>
            <rect x="4" y="3" width="6" height="18" rx="1.5" fill="currentColor" />
            <rect x="14" y="3" width="6" height="18" rx="1.5" fill="currentColor" />
          </HudButton>
        )}
      </div>
    </div>
  );
}
