import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { SessionSummary } from '@epicademie/shared';
import { Results } from './TrainingResults.tsx';

const summary = (bestBefore: number, bestAfter: number): SessionSummary => ({
  regular: { answered: 5, correct: 5 },
  variants: { answered: 0, correct: 0 },
  scoreOn20: 20,
  xpGained: 30,
  coinsGained: 3,
  perfect: true,
  levelBefore: 1,
  levelAfter: 1,
  skills: [
    {
      skillId: 'm5-tables',
      answered: 5,
      correct: 5,
      stageBefore: 3,
      stageAfter: 3,
      bestBefore,
      bestAfter,
      due: null,
    },
  ],
  chest: null,
});

const training = (s: SessionSummary) =>
  render(
    <Results
      profileId="p1"
      summary={s}
      sessionId={null}
      missed={[]}
      gender={null}
      adult={false}
      chapterId="m5-calcul"
      onExit={() => undefined}
      onReplay={() => undefined}
    />,
  );

describe('fin de partie sans coffre : message positif', () => {
  it.each([
    [6, 'Déjà maîtrisé ! Essaie une nouvelle notion pour gagner un coffre.'],
    [5, 'Déjà maîtrisé ! Vise le diamant ou essaie une nouvelle notion pour gagner un coffre.'],
  ])('notion déjà acquise (meilleure série %i)', (best, message) => {
    training(summary(best, best));
    expect(screen.getByText(message)).toBeInTheDocument();
  });

  it('notion pas encore acquise : comment gagner le prochain coffre', () => {
    training(summary(4, 4));
    expect(screen.getByText(/Un coffre t’attend à ta prochaine nouvelle médaille/)).toBeInTheDocument();
    expect(screen.queryByText(/Déjà maîtrisé/)).not.toBeInTheDocument();
  });
});
