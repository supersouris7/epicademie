import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { swipeDirection, useGradeSwipe } from './swipe.ts';

import type { Grade } from '@epicademie/shared';

const grades: readonly Grade[] = ['6e', '5e', '4e'];
type G = Grade;

function Zone({ value, onChange }: { value: G; onChange: (g: G) => void }) {
  const swipe = useGradeSwipe(grades, value, onChange);
  return (
    <div data-testid="zone" {...swipe}>
      contenu
    </div>
  );
}

function drag(from: [number, number], to: [number, number]) {
  const zone = screen.getByTestId('zone');
  fireEvent.touchStart(zone, { touches: [{ clientX: from[0], clientY: from[1] }] });
  fireEvent.touchEnd(zone, { changedTouches: [{ clientX: to[0], clientY: to[1] }] });
}

describe('glisser pour changer de classe', () => {
  it('seuil : horizontal net uniquement', () => {
    expect(swipeDirection(-80, 10)).toBe(1);
    expect(swipeDirection(80, -10)).toBe(-1);
    expect(swipeDirection(-40, 0)).toBe(0);
    expect(swipeDirection(-80, 50)).toBe(0);
    expect(swipeDirection(0, 200)).toBe(0);
  });

  it('gauche = classe suivante, droite = précédente', () => {
    const onChange = vi.fn();
    render(<Zone value="5e" onChange={onChange} />);
    drag([200, 100], [100, 110]);
    expect(onChange).toHaveBeenLastCalledWith('4e');
    drag([100, 100], [200, 90]);
    expect(onChange).toHaveBeenLastCalledWith('6e');
  });

  it('ne gêne pas le défilement vertical ni les petits mouvements', () => {
    const onChange = vi.fn();
    render(<Zone value="5e" onChange={onChange} />);
    drag([100, 100], [90, 300]);
    drag([100, 100], [70, 100]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('respecte les bornes des classes', () => {
    const onChange = vi.fn();
    const { rerender } = render(<Zone value="4e" onChange={onChange} />);
    drag([200, 100], [100, 100]);
    rerender(<Zone value="6e" onChange={onChange} />);
    drag([100, 100], [200, 100]);
    expect(onChange).not.toHaveBeenCalled();
  });
});
