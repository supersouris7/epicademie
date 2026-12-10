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
  ] as const)('%s : braises à ×2 puis feu à ×3 derrière le score, jamais dans la barre', (kind, role, name) => {
    const { rerender } = render(hud(kind, 1));
    expect(screen.queryByTestId('bar-fire')).toBeNull();
    rerender(hud(kind, 2));
    expect(screen.getByTestId('bar-fire')).toHaveAttribute('data-level', 'embers');
    rerender(hud(kind, 3));
    expect(screen.getByTestId('bar-fire')).toHaveAttribute('data-level', 'flames');
    // Un seul feu : derrière le score/combo, jamais dans la jauge (temps du chrono comprise).
    expect(screen.getAllByTestId('bar-fire')).toHaveLength(1);
    const score = screen.getByLabelText('120 points').parentElement!;
    expect(score).toContainElement(screen.getByTestId('bar-fire'));
    // Le score reste lisible devant les flammes.
    expect(score).toHaveClass('text-toon');
    const bar = screen.getByRole(role, { name });
    expect(bar.parentElement).not.toContainElement(screen.getByTestId('bar-fire'));
    // À l'erreur : extinction douce, le contour du score part avec.
    rerender(hud(kind, 0));
    expect(screen.getByTestId('bar-fire')).toHaveAttribute('data-level', 'out');
    expect(screen.getByLabelText('120 points').parentElement).not.toHaveClass('text-toon');
  });

  it.each([
    ['chrono', 'progressbar', 'Temps restant'],
    ['survie', 'img', /cœurs sur/],
  ] as const)('%s : l’énergie reste dans la barre à ×2 (arcs) puis ×3 (denses)', (kind, role, name) => {
    const { rerender } = render(hud(kind, 1));
    expect(screen.queryByTestId('bar-energy')).toBeNull();
    rerender(hud(kind, 2));
    expect(screen.getByTestId('bar-energy')).toHaveAttribute('data-level', 'arcs');
    rerender(hud(kind, 3));
    expect(screen.getByTestId('bar-energy')).toHaveAttribute('data-level', 'dense');
    // Une seule énergie, dans le bloc de la barre et pas derrière le score.
    expect(screen.getAllByTestId('bar-energy')).toHaveLength(1);
    const bar = screen.getByRole(role, { name });
    expect(bar.parentElement).toContainElement(screen.getByTestId('bar-energy'));
    expect(screen.getByLabelText('120 points').parentElement).not.toContainElement(screen.getByTestId('bar-energy'));
    rerender(hud(kind, 0));
    expect(screen.getByTestId('bar-energy')).toHaveAttribute('data-level', 'out');
  });
});
