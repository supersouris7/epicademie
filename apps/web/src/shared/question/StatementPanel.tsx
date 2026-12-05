import type { ReactNode } from 'react';
import type { Question } from '@epicademie/content';
import { MathText } from './MathText.tsx';

/**
 * Énoncé d'une question et ce qui l'accompagne (figure, aides), commun à tous les modes. La figure
 * et les aides se réduisent et défilent dans leur propre partie : elles ne poussent jamais l'énoncé
 * hors de l'écran (le bloc entier ne défile que si l'énoncé seul n'y tient pas, plutôt que de passer
 * sous la zone de réponse). En paysage, le tout est centré dans la colonne de gauche.
 */
export function StatementPanel({
  question,
  className,
  head,
  large = false,
  children,
}: {
  readonly question: Question;
  readonly className: string;
  /** Ligne au-dessus de l'énoncé (notion, niveau, étape du boss). */
  readonly head?: ReactNode;
  /** Énoncé encore plus grand sur très grand écran (entraînement, combat). */
  readonly large?: boolean;
  /** Figure et aides : la seule partie qui peut se réduire ou défiler. */
  readonly children?: ReactNode;
}) {
  return (
    <section
      data-statement
      className={`side:justify-center-safe phone:gap-2 flex min-h-0 min-w-0 flex-col gap-3 overflow-y-auto ${className}`}
    >
      {head && <div className="flex shrink-0 flex-col">{head}</div>}
      <h1 className={`shrink-0 text-2xl leading-snug font-bold sm:text-3xl ${large ? 'xl:text-4xl' : ''}`}>
        <MathText text={question.prompt} terms />
      </h1>
      <div className="phone:gap-2 flex min-h-0 flex-col gap-3 overflow-y-auto pb-1.5 empty:hidden [&>*]:shrink-0">
        {children}
      </div>
    </section>
  );
}
