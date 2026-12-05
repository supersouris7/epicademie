import { HudButton } from './HudButton.tsx';
import { usePhonePortrait } from '../../question/usePhonePortrait.ts';
import { useMenuDocked, usePublishGameMenu } from './gameMenu.tsx';

/** Bouton Pause (HUD, ou menu du téléphone). */
export function PauseButton({ onPause }: { readonly onPause: () => void }) {
  return (
    <HudButton label="Pause" onClick={onPause} closeMenu>
      <rect x="4" y="3" width="6" height="18" rx="1.5" fill="currentColor" />
      <rect x="14" y="3" width="6" height="18" rx="1.5" fill="currentColor" />
    </HudButton>
  );
}

/**
 * HUD commun à tous les modes de jeu (entraînement, épreuve, combat, défi, duel), toujours en haut
 * de l'écran : le contenu propre au mode (portraits, barres, temps, vies) puis une dernière ligne,
 * les équipements en bas à gauche, le signalement et la Pause (seul bouton de sortie) en bas à
 * droite. À rendre en premier enfant d'un écran en `h-dvh`.
 * Sur téléphone tenu droit, cette dernière ligne passe dans le menu de la barre d'outils de la question
 * (`gameMenu`) tant qu'elle est à l'écran.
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
  const phone = usePhonePortrait();
  usePublishGameMenu({ equipment, report, onPause }, phone);
  const docked = useMenuDocked();
  return (
    <div data-hud className="flex shrink-0 flex-col gap-1.5">
      {children}
      {!(phone && docked) && (
        <div data-hud-actions className="flex min-h-11 items-center">
          <div className="flex min-w-0 flex-1 items-center">{equipment}</div>
          {report}
          {onPause && <PauseButton onPause={onPause} />}
        </div>
      )}
    </div>
  );
}
