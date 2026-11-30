import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as motionReact from 'motion/react';
import { ComboFlame, CriticalLabel, StrikeOverlay } from './Strike.tsx';

vi.mock('motion/react', async (original) => {
  const real = await original<typeof motionReact>();
  return { ...real, useReducedMotion: vi.fn(() => false) };
});

describe('retours d’un coup', () => {
  afterEach(() => vi.mocked(motionReact.useReducedMotion).mockReturnValue(false));

  it('la flamme apparaît à partir de 2 bonnes réponses d’affilée', () => {
    const { rerender, container } = render(<ComboFlame combo={1} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<ComboFlame combo={2} />);
    expect(container).toHaveTextContent('COMBO ×2');
  });

  it('le critique se lit sans la couleur : étoile et mot', () => {
    const { container } = render(<CriticalLabel />);
    expect(container).toHaveTextContent('★ CRITIQUE !');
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
