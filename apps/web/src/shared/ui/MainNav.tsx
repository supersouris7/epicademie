import { useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { levelFromXp } from '@epicademie/engine';
import type { Profile } from '@epicademie/shared';
import { CharacterAvatar } from './game/CharacterAvatar.tsx';
import { GameIcon } from './game/GameIcon.tsx';
import { HUD_FRAME, HudBar } from './game/Hud.tsx';
import { GeneralReportButton } from '../question/GeneralReportButton.tsx';
import { useTodayToCollect } from '../lib/todayToCollect.ts';

const ITEMS = [
  { to: '/hub', label: 'Accueil', icon: 'icons-navigation-home' },
  { to: '/shop', label: 'Boutique', icon: 'icons-resources-coin' },
  { to: '/progres', label: 'Progrès', icon: 'icons-resources-progression' },
  { to: '/jour', label: 'Missions', icon: 'icons-navigation-calendar' },
  { to: '/parametres', label: 'Paramètres', icon: 'icons-navigation-settings' },
] as const;

/**
 * Place prise par les textes du joueur, en caractères : au-delà de 7 pour les montants, pièces et diamants s'empilent sur
 * téléphone ; au-delà de 14 avec le prénom, la barre d'XP reste sous la ligne du joueur sur tous les écrans.
 */
function playerLayout(name: string, coins: string, diamonds: string) {
  const amounts = coins.length + diamonds.length;
  return { stackedWallet: amounts > 7, crowded: name.length + amounts > 14 };
}

/**
 * Barre du haut des écrans principaux, figée, au style du HUD de combat (même cadre, barre segmentée inclinée) : le joueur en bref (avatar, prénom, niveau,
 * pièces et diamants) et les cinq onglets. Sur téléphone, le joueur puis les onglets (icônes seules) ; à partir de la tablette en paysage, une ligne.
 */
/**
 * Hauteur du cache du haut de l'écran : jusqu'au milieu du HUD (décision client du 02/12), suivie quand le HUD
 * change de hauteur (une ou deux lignes selon la largeur et le prénom).
 */
function useHudCover() {
  const frame = useRef<HTMLDivElement>(null);
  const [mid, setMid] = useState(0);
  useLayoutEffect(() => {
    const el = frame.current;
    if (!el) return;
    const measure = () => setMid(Math.round(el.offsetTop + el.offsetHeight / 2));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [frame, mid] as const;
}

export function MainNav({ profile }: { readonly profile: Profile }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { level, xpInLevel, xpForNext } = levelFromXp(profile.xp, profile.gender);
  const coins = profile.coins.toLocaleString('fr-FR');
  const diamonds = profile.diamonds.toLocaleString('fr-FR');
  const { stackedWallet, crowded } = playerLayout(profile.name, coins, diamonds);
  const toCollect = useTodayToCollect(profile.id);
  const [hudFrame, coverHeight] = useHudCover();
  return (
    <div className="sticky top-0 z-40 -mx-4 px-4 pt-2 pb-2 sm:-mx-6 sm:px-6">
      {/* Ce qui remonte passe sous le HUD et disparaît à sa moitié, jamais dans l'espace vide au-dessus. */}
      <div
        aria-hidden
        data-testid="hud-cover"
        className="page-cover pointer-events-none fixed inset-x-0 top-0 -z-10"
        style={{ height: coverHeight }}
      />
      <div ref={hudFrame} className={`${HUD_FRAME} flex flex-wrap items-center gap-x-3 gap-y-1.5 p-1.5 lg:flex-nowrap`}>
        {/* Le joueur : toucher l'avatar pour changer de joueur. Avatar, prénom (jamais tronqué), pièces et diamants
              (toujours à droite), puis le niveau et la barre d'XP sur toute la largeur ; dès la tablette, si la place le
              permet, la barre d'XP passe au milieu de la ligne. */}
        <div
          className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 pl-1"
          aria-label="Mon joueur"
          role="group"
        >
          <button type="button" onClick={() => void navigate('/')} aria-label="Changer de joueur" className="shrink-0">
            <CharacterAvatar avatar={profile.avatar} size={44} />
          </button>
          <span
            className={`font-display text-toon min-w-0 flex-1 text-lg leading-tight tracking-wide break-words ${crowded ? '' : 'sm:flex-initial'}`}
          >
            {profile.name}
          </span>
          <div
            className={`order-last flex basis-full items-center gap-2 ${crowded ? '' : 'sm:order-none sm:min-w-40 sm:flex-1 sm:basis-0'}`}
          >
            <span className="font-display text-toon shrink-0 text-sm text-[var(--gold)] italic">Niv. {level}</span>
            <span className="min-w-0 flex-1 pr-1">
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
          <div
            className={`ml-auto flex shrink-0 items-center gap-x-2 ${stackedWallet ? 'max-sm:flex-col max-sm:items-end' : ''}`}
          >
            <span
              className="font-display text-toon flex shrink-0 items-center gap-1 text-base sm:text-lg"
              role="status"
              aria-label={`${profile.coins} pièces`}
            >
              <GameIcon id="icons-resources-coin" size={24} />
              {coins}
            </span>
            <span
              className="font-display text-toon flex shrink-0 items-center gap-1 pr-1 text-base sm:text-lg"
              aria-label={`${profile.diamonds} ${profile.diamonds > 1 ? 'diamants' : 'diamant'}`}
            >
              <GameIcon id="icons-resources-gem" size={22} />
              {diamonds}
            </span>
            {/* Pas de drapeau sur téléphone : tablette et ordinateur seulement. */}
            <GeneralReportButton className="max-sm:hidden" />
          </div>
        </div>

        <nav aria-label="Menu principal" className="w-full lg:w-auto">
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
                    className={`font-display text-toon flex w-full flex-col items-center gap-0.5 rounded-2xl px-2 py-1 text-xs tracking-wide transition-colors sm:text-sm lg:w-auto lg:min-w-20 ${active ? 'bg-[radial-gradient(circle_at_50%_35%,#5b3a9e,#1b0f33)] ring-2 ring-[var(--gold)]' : 'hover:bg-white/10'}`}
                  >
                    <span className="relative flex h-7 w-7 items-center justify-center">
                      <GameIcon id={item.icon} size={26} />
                      {item.to === '/jour' && toCollect && (
                        // Quelque chose à récupérer dans l'onglet (coffre du jour ou de la série).
                        <span
                          data-testid="pastille-a-recuperer"
                          className="border-outline absolute -top-1 -right-1.5 h-3.5 w-3.5 rounded-full border-2 bg-[var(--gold)]"
                        />
                      )}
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
