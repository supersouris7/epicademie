import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { SessionSummary } from '@epicademie/shared';
import { Results } from './TrainingResults.tsx';

const summary = (bestBefore: number, bestAfter: number): SessionSummary => ({
  regular: { answered: 5, correct: 5 },
  variants: { answered: 0, correct: 0 },
  scoreOn20: 20,
  xpGained: 30,
  coinsGained: 0,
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
  chests: [],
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
    [6, 'Notion maîtrisée au Diamant ! Une révision viendra plus tard.'],
    [5, 'Ta médaille ici : Or. Le Diamant t’attend : tout seul, du premier coup.'],
    [4, 'Ta médaille ici : Argent. La médaille suivante t’offre un coffre !'],
    [0, 'Un coffre t’attend à ta prochaine nouvelle médaille !'],
  ])('meilleure série %i', (best, message) => {
    training(summary(best, best));
    expect(screen.getByText(message)).toBeInTheDocument();
    expect(screen.queryByText(/pas (de|gagné)|aucun coffre/i)).not.toBeInTheDocument();
    expect(screen.queryByText('pièces')).not.toBeInTheDocument();
  });

  it('médailles sautées : les coffres s’ouvrent l’un après l’autre, le plus beau en dernier', async () => {
    const user = userEvent.setup();
    const chest = (medal: 'bronze' | 'argent', coins: number) =>
      ({ rarity: 'commun', medal, items: {}, coins, rubies: 0, hero: null }) as const;
    training({ ...summary(0, 4), chests: [chest('bronze', 25), chest('argent', 30)] });
    for (const name of ['Coffre de bronze', 'Coffre d’argent']) {
      expect(screen.getAllByRole('dialog')).toHaveLength(1);
      expect(screen.getByRole('dialog', { name: `Un ${name.toLowerCase()} !` })).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Ouvrir le coffre' }));
      expect(screen.getByRole('dialog', { name })).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Continuer' }));
    }
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Coffre de bronze' })).toBeInTheDocument();
    expect(screen.getByText('+30 pièces')).toBeInTheDocument();
  });
});
