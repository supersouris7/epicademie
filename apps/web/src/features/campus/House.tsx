import type { CSSProperties } from 'react';
import type { HouseLook } from './look.ts';

/** Maison du campus dessinée en CSS : terrain, niveau 1 à 3, doré aux trois étoiles, échafaudage pendant un chantier. */
export function House({
  look,
  golden = false,
  scaffold = false,
  className = '',
}: {
  readonly look: HouseLook;
  readonly golden?: boolean;
  readonly scaffold?: boolean;
  readonly className?: string;
}) {
  const style = { '--c': look.color } as CSSProperties;
  if (look.level === 0)
    return (
      <div className={`cp-plot ${className}`} data-render="terrain" data-roof="none" style={style}>
        <span className="cp-sign">?</span>
      </div>
    );
  return (
    <div
      className={`cp-house l${look.level} ${look.roof} ${golden ? 'golden' : ''} ${className}`}
      data-render={scaffold ? 'chantier' : `niveau-${look.level}`}
      data-roof={look.roof}
      data-color={look.color}
      style={style}
    >
      {look.roof === 'peak' && <span className="cp-chim" />}
      {look.level >= 2 && <span className="cp-flag" />}
      {look.level === 3 && (
        <span className="cp-spark" aria-hidden>
          ✨
        </span>
      )}
      <div className="roof" />
      <div className="body">
        <span className="ico" data-icon>
          {look.icon}
        </span>
      </div>
      {scaffold && <span className="cp-scaf" />}
    </div>
  );
}
