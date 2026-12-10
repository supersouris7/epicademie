import { DUEL_LIVES, DUEL_ROUNDS_TO_WIN, type DuelFighter, type DuelView } from '@epicademie/shared';
import { HeroFace } from '../../shared/battle/HeroFace.tsx';
import { HUD_FRAME, HudBar, HudPortrait, LastLifeAnnouncer } from '../../shared/ui/game/Hud.tsx';
import { energyLevel, type EnergyLevel } from '../../shared/ui/game/energy/level.ts';
import { fireLevel, type FireLevel } from '../../shared/ui/game/fire/level.ts';

/**
 * Barre du Duel (pièces du HUD de combat) : vies, bouclier et manches des deux joueurs. `streak` :
 * bonnes réponses d'affilée du joueur de cet appareil, qui mettent le feu à sa barre (braises à 2, feu doux à 3).
 */
export function DuelBar({ view, streak = 0 }: { readonly view: DuelView; readonly streak?: number }) {
  return (
    <div className={`${HUD_FRAME} flex items-start gap-2 px-2 py-1.5 sm:gap-3 sm:px-3`} aria-label="Duel" role="group">
      <Fighter
        fighter={view.you}
        side="left"
        label={`${view.you.name} (toi)`}
        fire={energyLevel(streak, 'duel')}
        flame={fireLevel(streak, 'duel')}
      />
      <span
        className="font-display text-toon shrink-0 self-center text-2xl leading-none text-[var(--gold)] italic"
        aria-hidden
      >
        VS
      </span>
      <Fighter fighter={view.opponent} side="right" label={view.opponent.name} />
    </div>
  );
}

function Fighter({
  fighter,
  side,
  label,
  fire,
  flame,
}: {
  readonly fighter: DuelFighter;
  readonly side: 'left' | 'right';
  readonly label: string;
  readonly fire?: EnergyLevel | null;
  readonly flame?: FireLevel | null;
}) {
  const { lives, shield, roundsWon, away, hero, name } = fighter;
  const mirrored = side === 'right';
  const lastLife = lives === 1;
  return (
    <div className={`flex min-w-0 flex-1 items-center gap-2 ${mirrored ? 'flex-row-reverse' : ''}`}>
      {/* Le joueur de gauche est celui de l'appareil ; l'adversaire est nommé dans l'annonce. */}
      <LastLifeAnnouncer danger={lastLife} name={mirrored ? name : undefined} />
      <HudPortrait side={side} size={48} danger={lastLife}>
        <HeroFace hero={hero} expression={lives <= 1 ? 'etourdi' : 'determine'} size={42} />
      </HudPortrait>
      <div className={`flex min-w-0 flex-1 flex-col gap-1 ${mirrored ? 'items-end' : ''}`}>
        <span className="font-display text-toon relative z-1 max-w-full truncate text-sm tracking-wide sm:text-base">
          {label}
        </span>
        <HudBar
          side={side}
          value={lives}
          max={DUEL_LIVES}
          role="img"
          label={`${name} : ${lives} vies sur ${DUEL_LIVES}`}
          fire={fire}
          flame={flame}
        />
        <span className={`flex flex-wrap items-center gap-1.5 text-xs font-bold ${mirrored ? 'justify-end' : ''}`}>
          <span
            role="img"
            aria-label={`${name} : ${roundsWon} manche sur ${DUEL_ROUNDS_TO_WIN}`}
            className="flex items-center gap-1"
          >
            {Array.from({ length: DUEL_ROUNDS_TO_WIN }, (_, i) => (
              <span
                key={i}
                className={`h-2.5 w-2.5 rotate-45 border border-white/70 ${i < roundsWon ? 'bg-[var(--gold)]' : 'bg-black/40'}`}
              />
            ))}
          </span>
          {shield && <span className="rounded-full bg-cyan-300 px-2 text-black">🛡 Bouclier</span>}
          {away && (
            <span role="status" className="bg-danger rounded-full px-2 text-white">
              Déconnecté…
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
