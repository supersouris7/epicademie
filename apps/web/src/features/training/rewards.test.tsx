import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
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

const NEXT = '/jouer/entrainement/maths/m5-calcul/suivante';
const training = (s: SessionSummary, onExit: (to: string) => void = () => undefined) =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { enabled: false } } })}>
      <MemoryRouter>
        <Results
          profileId="p1"
          summary={s}
          sessionId={null}
          missed={[]}
          gender={null}
          adult={false}
          chapterId="m5-calcul"
          path={{ found: { alone: 3, total: 4 }, next: NEXT }}
          onExit={onExit}
          onReplay={() => undefined}
        />
      </MemoryRouter>
    </QueryClientProvider>,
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

describe('bilan d’une notion en 2 écrans', () => {
  const NEGATIVE = /raté|perdu|échec|dommage|insuffisant|nul|mauvais|pas (gagné|de coffre)|aucun/i;

  it('1) la médaille nouvelle en grand ; 2) « Trouvé seul » puis « Notion suivante »', async () => {
    const user = userEvent.setup();
    const onExit = vi.fn();
    training(summary(4, 5), onExit);
    expect(screen.getByRole('heading', { name: 'Nouvelle médaille : Or !' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Médaille Or' })).toBeInTheDocument();
    expect(screen.getByText('Le Diamant t’attend : tout seul, du premier coup.')).toBeInTheDocument();
    expect(screen.queryByText(/Note :/)).not.toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(NEGATIVE);
    await user.click(screen.getByRole('button', { name: 'Suite' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Trouvé seul : 3/4' })).toBeInTheDocument();
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual([
      'Notion suivante',
      'Rejouer',
      'Mon chemin',
    ]);
    expect(document.body.textContent).not.toMatch(NEGATIVE);
    await user.click(screen.getByRole('button', { name: 'Notion suivante' }));
    expect(onExit).toHaveBeenCalledWith(NEXT);
  });

  it('série sans médaille : message encourageant, aucun message négatif', () => {
    training({ ...summary(0, 0), regular: { answered: 4, correct: 0 }, scoreOn20: 0, perfect: false });
    expect(screen.getByText('On s’accroche, ça va venir !')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Nouvelle médaille/ })).not.toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(NEGATIVE);
  });
});
