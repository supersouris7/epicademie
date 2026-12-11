/** Nombre de crans de la jauge : les 5 niveaux de difficulté d'une notion. */
const STEPS = 5;

/**
 * Mini jauge horizontale de difficulté (1 à 5) : cinq crans, les premiers remplis. Discrète, elle tient sur
 * la ligne du titre de la question ; le texte « Difficulté n sur 5 » reste lu par les lecteurs d'écran.
 */
export function DifficultyGauge({ level }: { readonly level: number }) {
  const filled = Math.max(1, Math.min(STEPS, Math.round(level)));
  return (
    <span
      role="img"
      aria-label={`Difficulté ${filled} sur ${STEPS}`}
      title={`Difficulté ${filled} sur ${STEPS}`}
      className="flex shrink-0 items-center gap-0.5"
    >
      {Array.from({ length: STEPS }, (_, i) => (
        <span
          key={i}
          aria-hidden
          className={`h-1.5 w-3 -skew-x-12 rounded-sm border border-black/60 ${i < filled ? 'bg-[var(--gold)]' : 'bg-white/15'}`}
        />
      ))}
    </span>
  );
}
