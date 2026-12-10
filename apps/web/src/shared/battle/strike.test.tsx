import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as motionReact from 'motion/react';
import { ComboBolt, CriticalLabel, StrikeOverlay } from './Strike.tsx';

vi.mock('motion/react', async (original) => {
  const real = await original<typeof motionReact>();
  return { ...real, useReducedMotion: vi.fn(() => false) };
});

describe('retours d’un coup', () => {
  afterEach(() => vi.mocked(motionReact.useReducedMotion).mockReturnValue(false));

  it('l’éclair apparaît à partir de 2 bonnes réponses d’affilée', () => {
    const { rerender, container } = render(<ComboBolt combo={1} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<ComboBolt combo={2} />);
    expect(container).toHaveTextContent('COMBO ×2');
  });

  it('le critique se lit sans la couleur : étoile et mot', () => {
    const { container } = render(<CriticalLabel />);
    expect(container).toHaveTextContent('★ CRITIQUE !');
  });

  it('le badge « CRITIQUE ! » n’apparaît que sur un coup critique', () => {
    const { rerender } = render(<StrikeOverlay strike={{ damage: 10, critical: false, combo: 1 }} delay={0} />);
    expect(screen.queryByText(/CRITIQUE/)).not.toBeInTheDocument();
    rerender(<StrikeOverlay strike={{ damage: 15, critical: true, combo: 1 }} delay={0} />);
    expect(screen.getByText(/CRITIQUE !/)).toBeInTheDocument();
    expect(screen.getByText('−15')).toBeInTheDocument();
  });

  it.each([
    [false, '0'],
    [true, '1'],
  ])('« réduire les animations » = %s : dégâts d’emblée visibles = %s', (reduce, opacity) => {
    vi.mocked(motionReact.useReducedMotion).mockReturnValue(reduce);
    render(<StrikeOverlay strike={{ damage: 20, critical: true, combo: 3 }} delay={0.45} />);
    const damage = screen.getByText('−20').parentElement!;
    expect(damage.style.opacity || '1').toBe(opacity);
    const flame = screen.getByText(/COMBO ×3/);
    expect(flame.style.transform.includes('scale')).toBe(!reduce);
  });
});
