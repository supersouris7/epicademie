import { c } from '../../design/palette.ts';

/** Étoiles d'un résultat (0 à 3) : dessinées en SVG, l'état est écrit pour les lecteurs d'écran. */
export function Stars({
  count,
  size = 20,
  label = true,
}: {
  readonly count: number;
  readonly size?: number;
  readonly label?: boolean;
}) {
  return (
    <span
      className="inline-flex items-center gap-0.5"
      role={label ? 'img' : undefined}
      aria-label={label ? `${count} étoile${count > 1 ? 's' : ''} sur 3` : undefined}
      aria-hidden={label ? undefined : true}
    >
      {[0, 1, 2].map((i) => (
        <svg key={i} viewBox="0 0 24 24" width={size} height={size} aria-hidden>
          <path
            d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"
            fill={i < count ? c('gold-400') : c('violet-700')}
            stroke={c('ink')}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </span>
  );
}
