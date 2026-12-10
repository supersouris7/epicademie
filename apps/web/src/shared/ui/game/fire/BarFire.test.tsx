import { act, render, screen } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HudBar } from '../Hud.tsx';
import { BarFire, FIRE_OUT_MS } from './BarFire.tsx';
import { FIRE_TRIGGERS, fireLevel, type FireLevel } from './level.ts';

const view = (level: FireLevel | null, reduced = false) => (
  <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
    <BarFire level={level} />
  </MotionConfig>
);
const fire = () => screen.queryByTestId('bar-fire');

describe('seuils du feu', () => {
  it.each([
    { mode: 'training', trigger: 5 },
    { mode: 'defi', trigger: 3 },
    { mode: 'boss', trigger: 3 },
    { mode: 'duel', trigger: 3 },
  ] as const)('$mode : rien, braises, puis feu doux à $trigger d’affilée', ({ mode, trigger }) => {
    expect(FIRE_TRIGGERS[mode]).toBe(trigger);
    expect(fireLevel(0, mode)).toBeNull();
    expect(fireLevel(trigger - 2, mode)).toBeNull();
    expect(fireLevel(trigger - 1, mode)).toBe('embers');
    expect(fireLevel(trigger, mode)).toBe('flames');
    expect(fireLevel(trigger + 7, mode)).toBe('flames');
  });
});

describe('feu d’une barre', () => {
  afterEach(() => vi.useRealTimers());

  it('absent sans série ; grandit ; s’éteint en douceur à l’erreur, sans rien annoncer', () => {
    vi.useFakeTimers();
    const { rerender, container } = render(view(null));
    expect(fire()).toBeNull();
    rerender(view('embers'));
    expect(fire()).toHaveAttribute('data-level', 'embers');
    expect(fire()).toHaveAttribute('aria-hidden', 'true');
    rerender(view('flames'));
    expect(fire()).toHaveAttribute('data-level', 'flames');
    rerender(view(null));
    expect(fire()).toHaveAttribute('data-level', 'out');
    expect(fire()).toHaveClass('opacity-0', 'duration-500');
    expect(container).toHaveTextContent('');
    act(() => void vi.advanceTimersByTime(FIRE_OUT_MS - 1));
    expect(fire()).not.toBeNull();
    act(() => void vi.advanceTimersByTime(1));
    expect(fire()).toBeNull();
  });

  it('rallumé pendant l’extinction : il reste', () => {
    vi.useFakeTimers();
    const { rerender } = render(view('flames'));
    rerender(view(null));
    rerender(view('embers'));
    act(() => void vi.advanceTimersByTime(FIRE_OUT_MS * 2));
    expect(fire()).toHaveAttribute('data-level', 'embers');
  });

  it('animations réduites : image figée, extinction immédiate', () => {
    const { rerender } = render(view('flames', true));
    expect(fire()).toHaveAttribute('data-still', 'true');
    rerender(view(null, true));
    expect(fire()).toBeNull();
  });

  it('barre de combat : feu dans la partie pleine seulement, jamais sur la jauge de temps', () => {
    const bar = (kind: 'life' | 'time', value: number) => (
      <HudBar side="left" kind={kind} value={value} max={4} label="Barre" role="img" flame="flames" />
    );
    const { unmount } = render(bar('life', 3));
    // Dans la bordure (0,125 rem), partie pleine partant du bord droit d'une barre de gauche (elle se vide vers le centre).
    expect(fire()?.style.width).toBe('calc(75% - 0.1875rem)');
    expect(fire()?.style.right).toBe('0.125rem');
    expect(fire()?.style.left).toBe('auto');
    expect(fire()?.style.bottom).toBe('0px');
    // Hauteur bornée : la barre plus la place des cendres, jamais plus haut.
    expect(fire()?.style.height).toBe('2rem');
    unmount();
    // La jauge de temps du Contre-la-montre ne prend jamais feu.
    render(bar('time', 3));
    expect(fire()).toBeNull();
  });

  it('barre vide : aucun feu', () => {
    render(<HudBar side="right" value={0} max={4} label="Barre" role="img" flame="flames" />);
    expect(fire()).toBeNull();
  });
});
