import { useId } from 'react';
import { MEDAL_LABELS, type Medal } from '@epicademie/engine';
import { assetSrc } from '../../../design/assets.ts';
import { GameIcon } from './GameIcon.tsx';

const MEDAL_ICONS: Record<Medal, string> = {
  aucune: 'rewards-medals-none',
  bronze: 'rewards-medals-bronze',
  argent: 'rewards-medals-argent',
  or: 'rewards-medals-or',
  diamant: 'rewards-medals-diamant',
};

/**
 * Creux de la forme d'une médaille : l'emplacement d'une médaille pas encore gagnée. Le masque reprend
 * la silhouette de la médaille d'or ; violet un peu plus foncé que la tuile, ombre légère sans flou.
 * Le bord de l'image est diffus : un filtre durcit sa transparence pour un contour net (décision client).
 */
function MedalHollow({ size, label }: { readonly size: number; readonly label: string }) {
  const shape = `url(${assetSrc(MEDAL_ICONS.or) ?? ''})`;
  const sharp = `creux-net-${useId().replace(/:/g, '')}`;
  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      data-testid="medal-hollow"
      className="pointer-events-none inline-block shrink-0 select-none"
      style={{
        width: size,
        height: size,
        filter: 'drop-shadow(0 1px 0 rgb(0 0 0 / 0.22))',
      }}
    >
      <svg aria-hidden width="0" height="0" className="absolute">
        <filter id={sharp}>
          <feComponentTransfer>
            <feFuncA type="table" tableValues="0 0 0 1 1 1" />
          </feComponentTransfer>
        </filter>
      </svg>
      <span
        className="block h-full w-full"
        style={{
          filter: `url(#${sharp})`,
          WebkitMask: `${shape} center / contain no-repeat`,
          mask: `${shape} center / contain no-repeat`,
          background: 'color-mix(in srgb, var(--surface) 75%, black)',
        }}
      />
    </span>
  );
}

/** Médaille d'une notion (bronze, argent, or avec aide, diamant sans aide ; creux de médaille sinon). */
export function MedalBadge({
  medal,
  size = 40,
  label,
}: {
  readonly medal: Medal;
  readonly size?: number;
  readonly label?: string;
}) {
  if (medal === 'aucune') return <MedalHollow size={size} label={label ?? 'Pas encore de médaille'} />;
  return <GameIcon id={MEDAL_ICONS[medal]} size={size} label={label ?? `Médaille ${MEDAL_LABELS[medal]}`} />;
}

interface RewardBadgeProps {
  /** Icône de la récompense (pièce, XP, coffre, trophée…). */
  readonly icon: string;
  readonly value: string;
  readonly label: string;
  readonly tone?: 'gold' | 'surface' | 'accent';
}

const TONES = {
  gold: 'bg-gold text-on-light',
  surface: 'bg-surface text-ink',
  accent: 'bg-accent text-on-color',
} as const;

/** Tuile de récompense gagnée (« +120 XP », « +12 pièces »). */
export function RewardBadge({ icon, value, label, tone = 'surface' }: RewardBadgeProps) {
  return (
    <div className={`cartoon flex flex-col items-center gap-1 p-3 ${TONES[tone]}`}>
      <GameIcon id={icon} size="lg" />
      <span className="font-display text-3xl leading-none">{value}</span>
      <span className="font-bold">{label}</span>
    </div>
  );
}

/** Gains d'une partie : XP, et pièces seulement quand la partie en rapporte (hors coffres). */
export function GainBadges({
  xp,
  coins,
  xpLabel = 'XP',
}: {
  readonly xp: number;
  readonly coins: number;
  readonly xpLabel?: string;
}) {
  return (
    <div className={`grid gap-3 ${coins > 0 ? 'grid-cols-2' : 'grid-cols-1'}`}>
      <RewardBadge tone="gold" icon="icons-resources-xp" value={`+${xp}`} label={xpLabel} />
      {coins > 0 && <RewardBadge icon="icons-resources-coin" value={`+${coins}`} label="pièces" />}
    </div>
  );
}
