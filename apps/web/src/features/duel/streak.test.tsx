import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { DuelShot, DuelView } from '@epicademie/shared';
import { DuelBar } from './DuelBar.tsx';
import { followStreak, startStreak } from './streak.ts';

const fighter = { id: 'a', name: 'Léa', hero: 'alex' as const, lives: 3, shield: false, roundsWon: 0, away: false };
const duel = (lastShot: DuelShot | null = null, round = 1) =>
  ({ id: 'd1', round, lastShot, you: fighter, opponent: { ...fighter, id: 'b', name: 'Tom' } }) as DuelView;
const shot = (n: number, by: DuelShot['by'] = 'you', outcome: DuelShot['outcome'] = 'hit') => ({
  n,
  by,
  outcome,
  critical: false,
});

/** Série après chacun des états reçus, dans l'ordre. */
const follow = (...views: DuelView[]) => views.reduce(followStreak, startStreak(duel())).count;

describe('série du duel', () => {
  it('compte mes tirs réussis (bouclier compris), sans ceux de l’autre', () => {
    const views = [duel(shot(1)), duel(shot(2, 'opponent', 'missed')), duel(shot(3, 'you', 'blocked'))];
    expect(follow(...views)).toBe(2);
    expect(follow(...views, duel(shot(3, 'you', 'blocked')), duel(shot(4)))).toBe(3);
  });

  it('repart de zéro à ma mauvaise réponse', () => {
    expect(follow(duel(shot(1)), duel(shot(2)), duel(shot(3, 'you', 'missed')))).toBe(0);
  });

  it('repart de zéro à la manche suivante', () => {
    expect(follow(duel(shot(1)), duel(shot(2)), duel(shot(2), 2))).toBe(0);
  });

  it('tirs non reçus (coupure) : la série d’avant est oubliée', () => {
    expect(follow(duel(shot(1)), duel(shot(2)), duel(shot(5)))).toBe(1);
    expect(follow(duel(shot(1)), duel(shot(4, 'opponent')))).toBe(0);
  });

  it('énergie et feu sur ma barre seulement, à 3 d’affilée', () => {
    const { rerender } = render(<DuelBar view={duel()} streak={1} />);
    expect(screen.queryByTestId('bar-energy')).toBeNull();
    expect(screen.queryByTestId('bar-fire')).toBeNull();
    rerender(<DuelBar view={duel()} streak={2} />);
    expect(screen.getByTestId('bar-fire')).toHaveAttribute('data-level', 'embers');
    rerender(<DuelBar view={duel()} streak={3} />);
    expect(screen.getByTestId('bar-energy')).toHaveAttribute('data-level', 'dense');
    expect(screen.getByTestId('bar-fire')).toHaveAttribute('data-level', 'flames');
    const mine = screen.getByRole('img', { name: 'Léa : 3 vies sur 5' }).parentElement!;
    expect(mine).toContainElement(screen.getByTestId('bar-energy'));
    expect(mine).toContainElement(screen.getByTestId('bar-fire'));
    // La barre de l'adversaire ne brûle pas.
    expect(screen.getByRole('img', { name: 'Tom : 3 vies sur 5' }).parentElement).not.toContainElement(
      screen.getByTestId('bar-fire'),
    );
  });
});
