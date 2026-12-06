import { useEffect, useRef, useState } from 'react';
import type { CampusAnswerResult, CampusQuestion } from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { answerQuestion } from './api.ts';

/**
 * Campagne (fenêtre) : une question vrai/faux à la fois, la bonne réponse et son explication après chaque réponse, puis
 * l'enregistrement au carnet avec le score. Le serveur corrige et garde la question en cours ; on n'a jamais la réponse avant.
 */
export function CampaignDialog({
  profileId,
  first,
  onClose,
  onDone,
}: {
  readonly profileId: string;
  readonly first: CampusQuestion;
  readonly onClose: () => void;
  /** La campagne est enregistrée : score et total. */
  readonly onDone: (score: number, total: number) => void;
}) {
  const [question, setQuestion] = useState(first);
  const [result, setResult] = useState<CampusAnswerResult | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => dialog.current?.focus(), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function answer(value: boolean) {
    if (busy || result) return;
    setBusy(true);
    setProblem(null);
    try {
      setResult(await answerQuestion(profileId, question.position, value));
    } catch (error: unknown) {
      setProblem(error instanceof Error ? error.message : 'Problème de connexion');
    } finally {
      setBusy(false);
    }
  }

  function next() {
    if (!result) return;
    if (result.next) {
      setQuestion(result.next);
      setResult(null);
    } else if (result.done) {
      onDone(result.done.score, result.done.total);
    }
  }

  const last = result?.next === null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div aria-hidden className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="campagne-titre"
        tabIndex={-1}
        className="cartoon bg-surface relative flex max-h-full w-full max-w-md flex-col gap-3 overflow-y-auto p-5 outline-none"
      >
        <p className="text-success text-sm font-bold tracking-widest uppercase">
          Question {question.position + 1} / {question.total}
        </p>
        <h2 id="campagne-titre" className="font-display text-toon text-2xl leading-tight">
          {question.topic}
        </h2>
        {question.table && (
          <table className="cartoon bg-surface-2 w-full text-left text-sm">
            <caption className="sr-only">{question.table.caption}</caption>
            <thead>
              <tr>
                {question.table.headers.map((h) => (
                  <th key={h} scope="col" className="px-3 py-1 font-bold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {question.table.rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, i) =>
                    i === 0 ? (
                      <th key={i} scope="row" className="px-3 py-0.5 font-bold">
                        {cell}
                      </th>
                    ) : (
                      <td key={i} className="px-3 py-0.5">
                        {cell}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="text-lg leading-snug font-bold">{question.text}</p>
        <div className="grid grid-cols-2 gap-3">
          <GameButton variant="success" disabled={busy || result !== null} onClick={() => void answer(true)}>
            Vrai
          </GameButton>
          <GameButton variant="accent" disabled={busy || result !== null} onClick={() => void answer(false)}>
            Faux
          </GameButton>
        </div>
        <p role="status" className="min-h-[1.3em] leading-snug">
          {result &&
            `${result.correct ? 'Bonne réponse. ' : `Réponse attendue : ${result.expected ? 'vrai' : 'faux'}. `}${result.explanation}`}
          {problem}
        </p>
        {result && (
          <GameButton variant="primary" className="w-full" onClick={next}>
            {last ? 'Enregistrer la campagne' : 'Question suivante'}
          </GameButton>
        )}
        <GameButton variant="surface" size="sm" className="w-full" onClick={onClose}>
          Fermer la campagne
        </GameButton>
      </div>
    </div>
  );
}
