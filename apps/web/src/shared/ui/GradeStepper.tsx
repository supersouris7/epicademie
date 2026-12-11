// Sélecteur compact de classe (‹ 5e ›) des menus de modes.
import { gradeInfo, type Grade } from '@epicademie/shared';
import { GameButton } from './game/GameButton.tsx';

interface GradeStepperProps {
  readonly grades: readonly Grade[];
  readonly value: Grade;
  /** Classe du joueur : marquée d'un point. */
  readonly own: Grade;
  readonly onChange: (g: Grade) => void;
}

/** Choix de la classe dont on affiche le programme, une classe à la fois. */
export function GradeStepper({ grades, value, own, onChange }: GradeStepperProps) {
  if (grades.length < 2) return null;
  const index = grades.indexOf(value);
  const arrow = (label: string, symbol: string, target: Grade | undefined) => (
    <GameButton
      variant="surface"
      size="sm"
      className="w-11 px-0! text-3xl! aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
      aria-label={label}
      // `aria-disabled` plutôt que `disabled` : le focus clavier reste sur la flèche en bout de liste.
      aria-disabled={target === undefined}
      onClick={() => target !== undefined && onChange(target)}
    >
      <span aria-hidden>{symbol}</span>
    </GameButton>
  );
  return (
    <div role="group" aria-label="Classe" className="flex items-center gap-2">
      {arrow('Classe précédente', '‹', grades[index - 1])}
      <span aria-live="polite" aria-atomic="true" className="font-display text-toon min-w-16 text-center text-2xl">
        <span className="sr-only">Classe : </span>
        <span className="relative inline-block px-2">
          {gradeInfo(value).name}
          {value === own && (
            <>
              <span
                aria-hidden
                className="bg-gold border-outline absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full border-2"
              />
              <span className="sr-only">, ta classe</span>
            </>
          )}
        </span>
      </span>
      {arrow('Classe suivante', '›', grades[index + 1])}
    </div>
  );
}
