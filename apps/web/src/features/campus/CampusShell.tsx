import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { GameBackdrop } from '../../shared/ui/game/GameBackdrop.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { ResourceCounter } from '../../shared/ui/game/ResourceCounter.tsx';

interface CampusShellProps {
  /** Titre lu par les lecteurs d'écran (l'écran affiche son propre titre visible). */
  readonly title: string;
  /** Route du bouton retour. */
  readonly back: string;
  /** Pièces et diamants du profil, en haut à droite. */
  readonly coins?: number;
  readonly diamonds?: number;
  /** Bouton principal, en bas de l'écran (à portée du pouce). */
  readonly footer?: ReactNode;
  /** Contenu long (carnet) : l'écran défile. */
  readonly scroll?: boolean;
  readonly children: ReactNode;
}

/**
 * Cadre des écrans du Campus : retour et compteurs en haut, contenu au milieu, bouton principal en bas. Il tient dans
 * la hauteur de l'écran (pas de défilement d'un smartphone tenu droit) ; le carnet seul défile.
 */
export function CampusShell({ title, back, coins, diamonds, footer, scroll = false, children }: CampusShellProps) {
  const navigate = useNavigate();
  return (
    <div className="mx-auto flex h-dvh w-full max-w-xl flex-col gap-3 overflow-hidden px-4 pt-3 pb-4">
      <GameBackdrop />
      <header className="flex items-center gap-2">
        <GameButton
          variant="accent"
          size="sm"
          iconOnly
          icon="icons-navigation-back"
          aria-label="Retour"
          onClick={() => void navigate(back)}
        />
        <h1 className="sr-only">{title}</h1>
        <div className="flex flex-1 items-center justify-end gap-3">
          {coins !== undefined && (
            <ResourceCounter icon="icons-resources-coin" value={coins} label={`${coins} pièces`} />
          )}
          {diamonds !== undefined && (
            <ResourceCounter icon="icons-resources-gem" value={diamonds} label={`${diamonds} diamants`} />
          )}
        </div>
      </header>
      <main className={`flex min-h-0 flex-1 flex-col gap-3 ${scroll ? 'overflow-y-auto' : ''}`}>{children}</main>
      {footer && <footer className="flex flex-col gap-2">{footer}</footer>}
    </div>
  );
}
