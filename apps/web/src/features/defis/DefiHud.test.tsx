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
  it.each([
    ['chrono', 'progressbar', 'Temps restant'],
    ['survie', 'img', /cœurs sur/],
  ] as const)('%s : le feu est dans la barre à ×2 (braises) puis ×3, rien avant', (kind, role, name) => {
    const { rerender } = render(hud(kind, 1));
    expect(screen.queryByTestId('bar-energy')).toBeNull();
    rerender(hud(kind, 2));
    expect(screen.getByTestId('bar-energy')).toHaveAttribute('data-level', 'arcs');
    rerender(hud(kind, 3));
    expect(screen.getByTestId('bar-energy')).toHaveAttribute('data-level', 'dense');
    // Un seul feu, dans le bloc de la barre et plus derrière le score.
    expect(screen.getAllByTestId('bar-energy')).toHaveLength(1);
    const bar = screen.getByRole(role, { name });
    expect(bar.parentElement).toContainElement(screen.getByTestId('bar-energy'));
    expect(screen.getByLabelText('120 points').parentElement).not.toContainElement(screen.getByTestId('bar-energy'));
    rerender(hud(kind, 0));
    expect(screen.getByTestId('bar-energy')).toHaveAttribute('data-level', 'out');
  });
});
