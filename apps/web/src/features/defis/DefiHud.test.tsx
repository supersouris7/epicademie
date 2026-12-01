import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DefiHud } from './DefiHud.tsx';
import type { DefiId } from './rules.ts';

const hud = (kind: DefiId, streak: number) => (
  <DefiHud
    kind={kind}
    hero="alex"
    expression="joie"
    points={120}
    totalPoints={120}
    correct={streak}
    best={90}
    streak={streak}
    hearts={3}
    leftMs={30_000}
    seconds={30}
    pressure={false}
    flash={null}
    reduce={false}
  />
);

describe('feu des défis', () => {
  it.each(['chrono', 'survie'] as const)('%s : le score s’enflamme à ×3, rien avant', (kind) => {
    const { rerender } = render(hud(kind, 1));
    expect(screen.queryByTestId('bar-fire')).toBeNull();
    rerender(hud(kind, 2));
    expect(screen.getByTestId('bar-fire')).toHaveAttribute('data-level', 'embers');
    rerender(hud(kind, 3));
    expect(screen.getByTestId('bar-fire')).toHaveAttribute('data-level', 'flames');
    // Un seul feu, dans le bloc du score.
    expect(screen.getAllByTestId('bar-fire')).toHaveLength(1);
    expect(screen.getByTestId('bar-fire').parentElement).toContainElement(screen.getByLabelText('120 points'));
    rerender(hud(kind, 0));
    expect(screen.getByTestId('bar-fire')).toHaveAttribute('data-level', 'out');
  });

  it('Contre-la-montre : jamais de feu sur la barre de temps', () => {
    render(hud('chrono', 12));
    const time = screen.getByRole('progressbar', { name: 'Temps restant' });
    expect(time.parentElement!.querySelector('[data-testid="bar-fire"]')).toBeNull();
  });
});
