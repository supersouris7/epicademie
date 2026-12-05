import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import type { Profile } from '@epicademie/shared';
import type { SwipeHandlers } from '../lib/swipe.ts';
import { MainNav } from './MainNav.tsx';
import { GameButton } from './game/GameButton.tsx';
import { GameBackdrop } from './game/GameBackdrop.tsx';

interface PageShellProps {
  readonly title?: string;
  /** Menus de modes : flèche de retour seule, le titre n’est lu que par les lecteurs d’écran. */
  readonly hideTitle?: boolean;
  /** Route de retour ; absent = pas de bouton retour. */
  readonly back?: string;
  readonly actions?: ReactNode;
  readonly children: ReactNode;
  /** Écran principal : barre du haut figée (joueur et onglets). */
  readonly nav?: Profile;
  /** Glissement horizontal du pouce sur toute la page (ex. changer de classe). */
  readonly swipe?: SwipeHandlers;
}

export function PageShell({ title, hideTitle = false, back, actions, children, nav, swipe }: PageShellProps) {
  const navigate = useNavigate();
  // Titre masqué sans bouton ni action : pas de barre vide (le titre reste lu par les lecteurs d'écran).
  const hasHeader = (title !== undefined && !hideTitle) || back !== undefined || actions !== undefined;
  return (
    <div
      className="mx-auto flex min-h-dvh max-w-5xl flex-col gap-5 overflow-x-clip px-4 pb-6 sm:px-6 sm:pb-8"
      {...swipe}
    >
      <GameBackdrop />
      {nav && <MainNav profile={nav} />}
      {hasHeader && (
        <header className={`flex items-center gap-3 ${nav ? '' : 'pt-4 sm:pt-6'}`}>
          {back !== undefined && (
            <GameButton
              variant="accent"
              iconOnly
              icon="icons-navigation-back"
              onClick={() => void navigate(back)}
              aria-label="Retour"
            />
          )}
          {title && (
            <h1
              className={
                hideTitle
                  ? 'sr-only'
                  : 'font-display text-toon min-w-0 flex-1 text-3xl leading-tight tracking-wide sm:text-4xl'
              }
            >
              {title}
            </h1>
          )}
          {(!title || hideTitle) && <div className="flex-1" />}
          {actions}
        </header>
      )}
      <main className={`flex flex-1 flex-col gap-6 ${!nav && !hasHeader ? 'pt-4 sm:pt-6' : ''}`}>
        {!hasHeader && title && <h1 className="sr-only">{title}</h1>}
        {children}
      </main>
    </div>
  );
}
