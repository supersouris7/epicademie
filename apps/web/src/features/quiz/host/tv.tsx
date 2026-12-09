import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { avatarSrc } from '../common.ts';

/** Éléments de l'écran de la famille : une scène de 1920 × 1080 px mise à l'échelle de l'écran (télé, ordinateur, tablette). */

const STAGE = { width: 1920, height: 1080 } as const;

const fit = () => Math.min(window.innerWidth / STAGE.width, window.innerHeight / STAGE.height);

/**
 * Scène 1920 × 1080 : tout y est dimensionné en pixels, puis la scène entière est ajustée à la fenêtre
 * (bandes sombres si le format diffère) : mêmes proportions sur une télé, un ordinateur ou une tablette.
 */
export function TvStage({ children }: { readonly children: ReactNode }) {
  const [scale, setScale] = useState(fit);
  useEffect(() => {
    const onResize = () => setScale(fit());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return (
    <div className="fixed inset-0 overflow-hidden bg-[#0b0620] text-white">
      <div
        className="absolute overflow-hidden"
        style={{
          width: STAGE.width,
          height: STAGE.height,
          transform: `scale(${scale})`,
          transformOrigin: '0 0',
          left: (window.innerWidth - STAGE.width * scale) / 2,
          top: (window.innerHeight - STAGE.height * scale) / 2,
          background:
            'radial-gradient(90% 70% at 50% 0%, #5a2fd0 0%, var(--af-violet-800) 45%, var(--af-violet-950) 100%)',
        }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: 'repeating-conic-gradient(from 0deg at 50% -10%, #ffffff07 0 6deg, transparent 6deg 12deg)',
          }}
        />
        {children}
      </div>
    </div>
  );
}

/** Panneau arrondi à contour épais. */
export function TvPanel({
  label,
  className = '',
  children,
}: {
  readonly label: string;
  readonly className?: string;
  readonly children: ReactNode;
}) {
  return (
    <section
      aria-label={label}
      className={`relative rounded-[32px] border-[5px] border-[#1d1238] bg-[var(--af-violet-800)] px-7 py-6 shadow-[0_8px_0_#000,inset_0_3px_0_#ffffff22] ${className}`}
    >
      {children}
    </section>
  );
}

const BUTTON =
  'font-display focus-visible:outline-gold inline-flex items-center justify-center gap-3 border-[5px] border-[#1d1238] text-white shadow-[0_6px_0_#000] transition-transform hover:brightness-110 focus-visible:outline-4 focus-visible:outline-offset-4 active:translate-y-1 disabled:cursor-not-allowed disabled:opacity-60';

/** Bouton de l'écran (clavier, souris ou télécommande : tout est focalisable). */
export function TvButton({
  children,
  onClick,
  tone = 'violet',
  className = '',
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> & {
  readonly onClick: () => void;
  readonly tone?: 'violet' | 'gold';
}) {
  const color = tone === 'gold' ? 'bg-gold text-[#1d1238]' : 'bg-[var(--af-violet-600)]';
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${BUTTON} h-[66px] rounded-[20px] px-7 text-[26px] ${color} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

/** Pastille de réglage : sélectionnée = fond doré. */
export function TvChip({
  children,
  on,
  onClick,
  big,
}: {
  readonly children: ReactNode;
  readonly on: boolean;
  readonly onClick: () => void;
  readonly big?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`${BUTTON} rounded-full border-4 ${big ? 'h-[58px] px-5 text-[25px]' : 'h-[48px] px-[14px] text-[21px]'} shadow-[0_5px_0_#000] ${
        on ? 'bg-gold text-[#1d1238]' : 'bg-[var(--af-violet-600)]'
      }`}
    >
      {children}
    </button>
  );
}

/** Portrait rond d'un joueur. */
export function TvAvatar({
  avatar,
  size,
  className = '',
}: {
  readonly avatar: string;
  readonly size: number;
  readonly className?: string;
}) {
  return (
    <img
      src={avatarSrc(avatar)}
      alt=""
      width={size}
      height={size}
      draggable={false}
      className={`shrink-0 rounded-full border-4 border-[#1d1238] bg-[var(--af-violet-900)] object-cover ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

/** Titre d'écran en gros caractères détourés. */
export function TvTitle({ children, className = '' }: { readonly children: ReactNode; readonly className?: string }) {
  return (
    <h1 className={`font-display text-toon text-center text-[72px] leading-tight tracking-wide ${className}`}>
      {children}
    </h1>
  );
}
