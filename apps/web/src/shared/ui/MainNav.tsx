import { useLocation, useNavigate } from 'react-router';
import { levelFromXp } from '@epicademie/engine';
import type { Profile } from '@epicademie/shared';
import { CharacterAvatar } from './game/CharacterAvatar.tsx';
import { GameIcon } from './game/GameIcon.tsx';
import { HUD_FRAME, HudBar } from './game/Hud.tsx';
import { GeneralReportButton } from '../question/GeneralReportButton.tsx';

const ITEMS = [
  { to: '/hub', label: 'Accueil', icon: 'icons-navigation-home' },
  { to: '/shop', label: 'Boutique', icon: 'icons-resources-coin' },
  { to: '/progres', label: 'Progrès', icon: 'icons-resources-progression' },
  { to: '/multi', label: 'Multi', icon: 'icons-navigation-team' },
  { to: '/parametres', label: 'Paramètres', icon: 'icons-navigation-settings' },
] as const;

/**
 * Barre du haut des écrans principaux, figée, au style du HUD de combat (même cadre, barre segmentée inclinée) : le joueur en bref (avatar, prénom, niveau,
 * pièces) et les cinq onglets. Sur téléphone, le joueur en haut (qui défile avec la page) et les onglets (icônes seules) fixés en bas ; à partir de la tablette en paysage, une ligne.
 */
export function MainNav({ profile }: { readonly profile: Profile }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { level, xpInLevel, xpForNext } = levelFromXp(profile.xp, profile.gender);
  return (
    <div className="phone:static sticky top-0 z-40 -mx-4 px-4 pt-2 pb-2 sm:-mx-6 sm:px-6">
      <div className={`${HUD_FRAME} flex flex-wrap items-center gap-x-3 gap-y-1.5 p-1.5 lg:flex-nowrap`}>
        {/* Le joueur : toucher l'avatar pour changer de joueur. */}
        <div
          className="phone:grid phone:grid-cols-[auto_minmax(0,1fr)_auto] phone:gap-y-0 flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 pl-1"
          aria-label="Mon joueur"
          role="group"
        >
          <button
            type="button"
            onClick={() => void navigate('/')}
            aria-label="Changer de joueur"
            className="phone:row-span-2 shrink-0"
          >
            <CharacterAvatar avatar={profile.avatar} size={44} />
          </button>
          {/* Avatar et pseudo (jamais tronqué) à gauche ; niveau, barre d'XP, pièces et rubis à droite,
              sur une seconde ligne seulement quand la place manque. */}
          <span className="font-display text-toon max-w-[calc(100%-3.5rem)] text-lg leading-tight tracking-wide break-words">
            {profile.name}
          </span>
          <div className="phone:contents ml-auto flex items-center gap-2">
            {/* Téléphone : le niveau passe sous le prénom, les ressources restent à droite (deux lignes basses). */}
            <div className="phone:col-start-2 phone:row-start-2 flex items-center gap-2">
              <span className="font-display text-toon shrink-0 text-sm text-[var(--gold)] italic">Niv. {level}</span>
              <span className="w-20 shrink-0 sm:w-40">
                <HudBar
                  side="right"
                  kind="xp"
                  role="progressbar"
                  value={xpInLevel}
                  max={xpForNext}
                  segments={10}
                  label={`Niveau ${level}, ${xpInLevel} XP sur ${xpForNext}`}
                />
              </span>
            </div>
            <div className="phone:col-start-3 phone:row-span-2 phone:row-start-1 flex items-center gap-2">
              <span
                className="font-display text-toon flex shrink-0 items-center gap-1 pr-1 text-lg"
                role="status"
                aria-label={`${profile.coins} pièces`}
              >
                <GameIcon id="icons-resources-coin" size={26} />
                {profile.coins.toLocaleString('fr-FR')}
              </span>
              <span
                className="font-display text-toon flex shrink-0 items-center gap-1 pr-1 text-lg"
                aria-label={`${profile.rubies} rubis`}
              >
                <GameIcon id="icons-resources-gem" size={24} />
                {profile.rubies.toLocaleString('fr-FR')}
              </span>
              <GeneralReportButton />
            </div>
          </div>
        </div>

        {/* Téléphone tenu droit : les onglets passent en bas, sous le pouce ; le haut de l'écran reste dégagé. */}
        <nav
          aria-label="Menu principal"
          className="phone:fixed phone:inset-x-0 phone:bottom-0 phone:z-40 phone:border-t-[3px] phone:border-outline phone:bg-[#1b0f33] phone:p-1 phone:pb-[max(0.25rem,env(safe-area-inset-bottom))] w-full lg:w-auto"
        >
          <ul className="flex items-stretch gap-1">
            {ITEMS.map((item) => {
              const active = pathname === item.to;
              return (
                <li key={item.to} className="flex-1 lg:flex-none">
                  <button
                    type="button"
                    onClick={() => void navigate(item.to)}
                    aria-current={active ? 'page' : undefined}
                    aria-label={item.label}
                    className={`font-display text-toon flex min-h-11 w-full flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-1 text-xs tracking-wide transition-colors sm:text-sm lg:w-20 ${active ? 'bg-[radial-gradient(circle_at_50%_35%,#5b3a9e,#1b0f33)] ring-2 ring-[var(--gold)]' : 'hover:bg-white/10'}`}
                  >
                    <span className="flex h-7 w-7 items-center justify-center">
                      <GameIcon id={item.icon} size={26} />
                    </span>
                    {/* Sur téléphone, juste l'icône (le nom reste lu par les lecteurs d'écran). */}
                    <span className="hidden sm:inline" aria-hidden>
                      {item.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
