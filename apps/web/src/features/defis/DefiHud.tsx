import { AnimatePresence, motion } from 'motion/react';
import { HERO_NAMES, type HeroId } from '@epicademie/shared';
import type { HeroExpression } from '../../design/assets.ts';
import { HeroFace } from '../../shared/battle/HeroFace.tsx';
import { ComboBolt } from '../../shared/battle/Strike.tsx';
import { HUD_FRAME, HudBar, HudPortrait, LastLifeAnnouncer } from '../../shared/ui/game/Hud.tsx';
import { energyLevel } from '../../shared/ui/game/energy/level.ts';
import { BarFire } from '../../shared/ui/game/fire/BarFire.tsx';
import { fireLevel } from '../../shared/ui/game/fire/level.ts';
import { CHRONO_MS, SURVIE_HEARTS, type DefiId } from './rules.ts';
import type { Feedback } from './useDefi.ts';

/** Gain de temps en secondes, au dixième près, virgule française (« 2 », « 4,5 »). */
const formatGain = (ms: number) => String(Math.round(ms / 100) / 10).replace('.', ',');

interface DefiHudProps {
  readonly kind: DefiId;
  readonly hero: HeroId;
  readonly expression: HeroExpression;
  /** Points affichés (qui défilent) et points réels. */
  readonly points: number;
  readonly totalPoints: number;
  readonly correct: number;
  readonly best: number;
  /** Bonnes réponses d'affilée (flamme dès 2). */
  readonly streak: number;
  readonly hearts: number;
  readonly leftMs: number;
  readonly seconds: number;
  readonly pressure: boolean;
  readonly flash: Feedback | null;
  readonly reduce: boolean | null;
}

/**
 * HUD des défis, même langage que le HUD de combat (cadre, portrait, jauge segmentée) :
 * Survie = les cœurs sont la barre de vie ; Contre-la-montre = le temps restant est la jauge
 * (elle se vide, la traînée blanche marque les gains et pertes de temps).
 * Points et chrono en haut, jauge en dessous ; sur
 * téléphone la jauge prend toute la largeur et le détail passe sous les points. La série de bonnes
 * réponses met le feu derrière le score et son combo (braises à ×2, feu doux à ×3) — jamais dans la
 * jauge, donc jamais sur la barre de temps du Contre-la-montre.
 */
export function DefiHud(p: DefiHudProps) {
  const timePct = Math.min(100, (p.leftMs / Math.max(CHRONO_MS, p.leftMs)) * 100);
  const pulse = p.pressure && !p.reduce ? 'animate-pulse' : '';
  const fire = energyLevel(p.streak, 'defi');
  const flame = fireLevel(p.streak, 'defi');
  const lastLife = p.kind === 'survie' && p.hearts === 1;
  return (
    <header
      className={`${HUD_FRAME} grid shrink-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 gap-y-1 px-2 py-1.5 sm:gap-x-3 sm:px-3`}
    >
      <div className="sm:row-span-2">
        <LastLifeAnnouncer danger={lastLife} />
        <HudPortrait side="left" danger={lastLife}>
          <HeroFace hero={p.hero} expression={p.expression} size={52} />
        </HudPortrait>
      </div>
      <div className="flex min-h-11 min-w-0 flex-wrap items-center gap-x-2 sm:gap-x-3">
        <span className="font-display text-toon hidden truncate text-base tracking-wide sm:inline">
          {HERO_NAMES[p.hero]}
        </span>
        {/* En feu, le score est cerné de noir pour rester lisible devant les flammes. */}
        <div className={`relative flex flex-col sm:flex-row sm:items-baseline sm:gap-x-3 ${flame ? 'text-toon' : ''}`}>
          <BarFire level={flame} style={{ left: '-0.25rem', right: '-0.25rem', bottom: '-0.25rem' }} />
          <span
            className="font-display relative text-xl leading-none tabular-nums sm:text-3xl"
            aria-label={`${p.totalPoints} points`}
          >
            {p.points} <span className="text-sm">pts</span>
          </span>
          <span className="relative flex gap-x-2 text-xs font-bold whitespace-nowrap sm:gap-x-3 sm:text-sm">
            <span className="text-white/90">
              <span aria-hidden className="sm:hidden">
                ✓ {p.correct}
              </span>
              <span className="sr-only sm:not-sr-only">{p.correct} bonnes réponses</span>
            </span>
            <span className="text-[var(--gold)]">Record {p.best}</span>
          </span>
        </div>
        <div className="relative ml-auto flex shrink-0 flex-col items-center">
          {p.kind === 'chrono' ? (
            <span
              role="timer"
              className={`font-display min-w-20 rounded-full px-3 py-1 text-center text-xl tabular-nums ${p.pressure ? `bg-danger-strong text-white ${pulse}` : 'bg-black/40 text-white'}`}
            >
              ⏱ {p.seconds} s
            </span>
          ) : (
            <span className="font-display text-toon text-xl text-white tabular-nums" aria-hidden>
              ♥ {p.hearts}
            </span>
          )}
          <AnimatePresence>
            {p.kind === 'chrono' && p.flash && !p.reduce && (
              <motion.span
                key={p.flash.id}
                aria-hidden
                initial={{ y: 0, opacity: 1, scale: 1.4 }}
                animate={{ y: -18, opacity: 0, scale: 1 }}
                transition={{ duration: 0.8 }}
                className={`font-display text-toon absolute -bottom-3 text-2xl ${p.flash.correct ? 'text-green-300' : 'text-red-300'}`}
              >
                {p.flash.correct ? `+${formatGain(p.flash.timeGainMs)} s` : '−5 s'}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
      <div className="col-span-2 flex min-w-0 items-center gap-2 sm:col-span-1">
        {p.kind === 'chrono' ? (
          <HudBar
            side="left"
            kind="time"
            value={Math.round(timePct)}
            max={100}
            segments={10}
            role="progressbar"
            label="Temps restant"
            hit={p.flash?.id ?? 0}
            alert={p.pressure}
            fire={fire}
          />
        ) : (
          <HudBar
            side="left"
            value={p.hearts}
            max={SURVIE_HEARTS}
            role="img"
            label={`${p.hearts} cœurs sur ${SURVIE_HEARTS}`}
            hit={p.flash && !p.flash.correct ? p.flash.id : 0}
            fire={fire}
          />
        )}
        <ComboBolt combo={p.streak} className="text-lg sm:text-2xl" />
      </div>
    </header>
  );
}
