import { c } from '../../design/palette.ts';
import { Questy } from '../../shared/ui/mascot/Questy.tsx';
import type { MoodId } from '../../shared/ui/mascot/moods.ts';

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

const RING: Record<string, string> = {
  eco: 'var(--af-green-500)',
  tech: 'var(--af-orange-500)',
  info: 'var(--af-cyan-500)',
  maths: 'var(--af-violet-500)',
  langues: 'var(--af-pink-500)',
};

/** Référent d'un quartier : Questy avec une pastille aux couleurs du quartier et le prénom (rendu provisoire). */
export function Referent({
  name,
  quarter,
  mood = 'happy',
  size = 48,
}: {
  readonly name: string;
  readonly quarter: string;
  readonly mood?: MoodId;
  readonly size?: number;
}) {
  return (
    <span className="flex shrink-0 flex-col items-center">
      <span
        className="rounded-full border-[3px] border-[var(--outline)] p-0.5"
        style={{ background: RING[quarter] ?? RING.maths }}
      >
        <Questy mood={mood} size={size} title="" />
      </span>
      <span className="text-sm font-bold">{name}</span>
    </span>
  );
}
