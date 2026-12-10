import { motion, useReducedMotion } from 'motion/react';
import { AlertSymbol } from './AlertSymbol.tsx';
import { BarEnergy, type BarShape } from './energy/BarEnergy.tsx';
import type { EnergyLevel } from './energy/level.ts';
import { BarFire } from './fire/BarFire.tsx';
import type { FireLevel } from './fire/level.ts';

/**
 * Pièces du HUD façon jeu de combat, partagées par la barre de combat et la barre du menu
 * principal : même cadre sombre, portraits inclinés à bord doré, barres segmentées inclinées.
 */

/** Cadre du HUD : fond violet nuit, contour épais, ombre portée. */
export const HUD_FRAME =
  'border-outline rounded-2xl border-[3px] bg-[linear-gradient(180deg,#1b0f33,#2a1650)] text-white shadow-[0_4px_0_rgb(0_0_0/0.35)]';

/**
 * Dernière vie : halo et teinte rouges posés sur un portrait (parent en `relative`), qui pulsent
 * doucement ; rouge fixe si les animations sont réduites. Décoratif : voir `LastLifeAnnouncer`.
 */
export function DangerHalo({ className = '' }: { readonly className?: string }) {
  const reduce = useReducedMotion();
  return (
    <span
      aria-hidden
      data-danger-halo
      className={`pointer-events-none absolute inset-[-3px] rounded-xl border-[3px] border-[#e23b2e] bg-[#e23b2e]/25 shadow-[0_0_14px_4px_#e23b2e,inset_0_0_14px_4px_#e23b2e] ${reduce ? '' : 'animate-pulse'} ${className}`}
    />
  );
}

/**
 * Annonce « Dernière vie » au lecteur d'écran. La zone reste en place et seul son texte change :
 * l'annonce n'est faite qu'une fois. À poser hors des éléments remontés à chaque coup.
 * `name` : joueur concerné quand ce n'est pas celui de l'appareil.
 */
export function LastLifeAnnouncer({ danger, name }: { readonly danger: boolean; readonly name?: string }) {
  return (
    <span className="sr-only" aria-live="polite" data-last-life>
      {danger ? (name ? `Dernière vie pour ${name}` : 'Dernière vie') : ''}
    </span>
  );
}

/**
 * Cadre du portrait, incliné vers le centre comme dans les jeux de combat.
 * `danger` : dernière vie du joueur, le portrait pulse en rouge.
 */
export function HudPortrait({
  side,
  size = 60,
  danger = false,
  children,
}: {
  readonly side: 'left' | 'right';
  readonly size?: number;
  readonly danger?: boolean;
  readonly children: React.ReactNode;
}) {
  const skew = side === 'left' ? '-skew-x-6' : 'skew-x-6';
  return (
    <div className="relative h-fit w-fit shrink-0">
      <div
        className={`flex items-center justify-center overflow-hidden rounded-xl border-[3px] bg-[radial-gradient(circle_at_50%_35%,#5b3a9e,#1b0f33)] ${skew}`}
        style={{ borderColor: 'var(--gold)', width: size, height: size }}
      >
        <div className={side === 'left' ? 'skew-x-6' : '-skew-x-6'}>{children}</div>
      </div>
      {danger && <DangerHalo className={skew} />}
    </div>
  );
}

const FILLS = {
  life: 'linear-gradient(180deg,#ffe066,#f59f00)',
  low: 'linear-gradient(180deg,#ff8a7a,#e23b2e)',
  boss: 'linear-gradient(180deg,#ff6b6b,#c2183a)',
  xp: 'linear-gradient(180deg,#9ff0ff,#2bb3e6)',
  time: 'linear-gradient(180deg,#9ff0ff,#2bb3e6)',
} as const;

/** Forme des barres du HUD : h-5, bordure de 2 px, inclinées comme elles. */
const BAR_SHAPES = {
  left: { height: 1.25, border: 0.125, skew: -12 },
  right: { height: 1.25, border: 0.125, skew: 12 },
} as const satisfies Record<'left' | 'right', BarShape>;

/**
 * Énergie dans la partie pleine d'une barre : elle part du même bord que le remplissage et reste dans la bordure.
 */
function FillEnergy(p: {
  readonly side: 'left' | 'right';
  readonly pct: number;
  readonly level: EnergyLevel | null | undefined;
}) {
  const level = p.pct > 0 ? (p.level ?? null) : null;
  return (
    <BarEnergy
      level={level}
      bar={BAR_SHAPES[p.side]}
      // Le remplissage d'une barre qui se vide vers le centre part du bord opposé à son côté.
      fill={{ from: p.side === 'left' ? 'right' : 'left', ratio: p.pct / 100 }}
    />
  );
}

/**
 * Feu dans la partie pleine d'une barre (longue série sans faute) : il part du même bord que le
 * remplissage et reste dans la bordure. Jamais sur la jauge de temps du Contre-la-montre.
 */
function FillFlame(p: {
  readonly side: 'left' | 'right';
  readonly kind: 'life' | 'boss' | 'xp' | 'time';
  readonly pct: number;
  readonly level: FireLevel | null | undefined;
}) {
  const level = p.kind !== 'time' && p.pct > 0 ? (p.level ?? null) : null;
  return (
    <BarFire
      level={level}
      bar={BAR_SHAPES[p.side]}
      // Le remplissage d'une barre qui se vide vers le centre part du bord opposé à son côté.
      fill={{ from: p.side === 'left' ? 'right' : 'left', ratio: p.pct / 100 }}
    />
  );
}

/**
 * Barre de jeu de combat : segments, remplissage jaune→orange (rouge au dernier point de vie),
 * traînée blanche qui rattrape la valeur restante après un coup. Se vide vers le centre.
 * `kind="xp"` : barre d'expérience (bleue, sans alerte), découpée en `segments` cases.
 * `kind="time"` : jauge de temps (bleue), rouge et pulsante quand `alert` ; `hit` rejoue la traînée.
 * Barre de temps en alerte : un symbole se pose sur son bout vide (jamais de texte dans les barres).
 * Dernière vie : pas de symbole, c'est le portrait qui alerte (`HudPortrait danger`).
 * `fire` : énergie électrique dans la partie pleine (série en cours) ; seuls les Défis en mettent sur la jauge de temps.
 * `flame` : feu dans la partie pleine (longue série sans faute) ; jamais sur la jauge de temps.
 */
export function HudBar({
  side,
  value,
  max,
  label,
  role,
  hit = 0,
  kind = 'life',
  alert,
  segments,
  fire,
  flame,
  className = '',
}: {
  readonly side: 'left' | 'right';
  readonly value: number;
  readonly max: number;
  readonly label: string;
  readonly role: 'img' | 'progressbar';
  readonly hit?: number;
  readonly kind?: 'life' | 'boss' | 'xp' | 'time';
  /** Force l'état d'alerte (rouge) ; par défaut : dernier point d'une barre de vie. */
  readonly alert?: boolean;
  /** Nombre de cases ; par défaut une par point (vies). */
  readonly segments?: number;
  readonly fire?: EnergyLevel | null;
  readonly flame?: FireLevel | null;
  readonly className?: string;
}) {
  const reduce = useReducedMotion();
  const pct = max > 0 ? Math.max(0, Math.min(1, value / max)) * 100 : 0;
  const low = alert ?? (kind === 'life' && value <= 1);
  const fill = low ? FILLS.low : FILLS[kind];
  const origin = side === 'left' ? 'right-0' : 'left-0';
  const a11y =
    role === 'progressbar'
      ? { role, 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': max, 'aria-valuenow': value }
      : { role, 'aria-label': label };
  return (
    <div className="relative w-full">
      <div
        {...a11y}
        className={`relative h-5 w-full overflow-hidden rounded-sm border-2 border-black/70 bg-black/60 ${side === 'left' ? '-skew-x-12' : 'skew-x-12'} ${className}`}
      >
        {/* Traînée : rattrape la valeur restante un peu après le coup. */}
        <motion.div
          key={`trail-${hit}`}
          className={`absolute inset-y-0 ${origin} bg-white/80`}
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ delay: reduce ? 0 : 0.6, duration: reduce ? 0 : 0.5 }}
        />
        <motion.div
          className={`absolute inset-y-0 ${origin} ${low && !reduce ? 'animate-pulse' : ''}`}
          style={{ background: fill }}
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: reduce ? 0 : 0.2 }}
        />
        {/* Séparations entre les cases. */}
        <div className="absolute inset-0 flex" aria-hidden>
          {Array.from({ length: segments ?? max }, (_, i) => (
            <span key={i} className="h-full flex-1 border-r-2 border-black/50 last:border-r-0" />
          ))}
        </div>
      </div>
      <FillEnergy side={side} pct={pct} level={fire} />
      <FillFlame side={side} kind={kind} pct={pct} level={flame} />
      {low && kind === 'time' && (
        <AlertSymbol
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 ${side === 'left' ? 'left-0' : 'right-0'}`}
        />
      )}
    </div>
  );
}
