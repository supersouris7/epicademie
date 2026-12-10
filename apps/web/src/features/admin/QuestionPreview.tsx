import { Suspense, useMemo } from 'react';
import { generate, getChapterOfSkill, type Level } from '@epicademie/content';
import { useContent } from '../../shared/lib/content.ts';
import { formatAnswer } from '../../shared/question/answers.ts';
import { MathText } from '../../shared/question/MathText.tsx';
import { errorClass, innerCardClass } from './ui.tsx';

interface Props {
  readonly skillId: string;
  readonly level: Level;
  readonly seed: number;
}

/** Une question régénérée à l'identique (notion, niveau, graine) ; la matière se télécharge à la demande. */
export function QuestionPreview(props: Props) {
  return (
    <Suspense fallback={<p className="text-sm">Question en cours de chargement…</p>}>
      <Preview {...props} />
    </Suspense>
  );
}

function Preview({ skillId, level, seed }: Props) {
  useContent(getChapterOfSkill(skillId)?.subject);
  const question = useMemo(() => {
    try {
      return generate(skillId, level, seed);
    } catch {
      return null;
    }
  }, [skillId, level, seed]);
  if (!question) return <p className={errorClass}>Notion retirée du contenu.</p>;
  return (
    <div className={`${innerCardClass} p-3 text-sm`}>
      <p className="font-medium">
        <MathText text={question.prompt} />
      </p>
      <p className="mt-1 text-pilot-mut">
        Réponse attendue : <MathText text={formatAnswer(question)} />
      </p>
    </div>
  );
}
