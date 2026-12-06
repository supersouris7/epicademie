import { act, render, screen } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HudBar } from '../Hud.tsx';
import { BarEnergy, ENERGY_OUT_MS } from './BarEnergy.tsx';
import { ENERGY_TRIGGERS, energyLevel, type EnergyLevel, OVERLOAD_AFTER } from './level.ts';

const SHAPE = { height: 1.25, border: 0.125 };
const view = (level: EnergyLevel | null, reduced = false) => (
  <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
    <BarEnergy level={level} bar={SHAPE} fill={{ from: 'left', ratio: 0.5 }} />
  </MotionConfig>
);
const energy = () => screen.queryByTestId('bar-energy');

describe('niveaux d’énergie', () => {
  it.each([
    { mode: 'training', trigger: 5 },
    { mode: 'defi', trigger: 3 },
    { mode: 'boss', trigger: 3 },
    { mode: 'duel', trigger: 3 },
  ] as const)('$mode : rien, arcs, denses à $trigger d’affilée, puis surcharge', ({ mode, trigger }) => {
    expect(ENERGY_TRIGGERS[mode]).toBe(trigger);
    expect(energyLevel(0, mode)).toBeNull();
    expect(energyLevel(trigger - 2, mode)).toBeNull();
    expect(energyLevel(trigger - 1, mode)).toBe('arcs');
    expect(energyLevel(trigger, mode)).toBe('dense');
    expect(energyLevel(trigger + OVERLOAD_AFTER - 1, mode)).toBe('dense');
    expect(energyLevel(trigger + OVERLOAD_AFTER, mode)).toBe('overload');
    expect(energyLevel(trigger + 20, mode)).toBe('overload');
  });
});

describe('énergie d’une barre', () => {
  afterEach(() => vi.useRealTimers());

  it('absente sans série ; monte ; s’éteint en douceur à l’erreur, sans rien annoncer', () => {
    vi.useFakeTimers();
    const { rerender, container } = render(view(null));
    expect(energy()).toBeNull();
    rerender(view('arcs'));
    expect(energy()).toHaveAttribute('data-level', 'arcs');
    expect(energy()).toHaveAttribute('aria-hidden', 'true');
    rerender(view('dense'));
    expect(energy()).toHaveAttribute('data-level', 'dense');
    rerender(view('overload'));
    expect(energy()).toHaveAttribute('data-level', 'overload');
    rerender(view(null));
    expect(energy()).toHaveAttribute('data-level', 'out');
    expect(energy()).toHaveClass('opacity-0', 'duration-500');
    expect(container).toHaveTextContent('');
    act(() => void vi.advanceTimersByTime(ENERGY_OUT_MS - 1));
    expect(energy()).not.toBeNull();
    act(() => void vi.advanceTimersByTime(1));
    expect(energy()).toBeNull();
  });

  it('rallumée pendant l’extinction : elle reste', () => {
    vi.useFakeTimers();
    const { rerender } = render(view('dense'));
    rerender(view(null));
    rerender(view('arcs'));
    act(() => void vi.advanceTimersByTime(ENERGY_OUT_MS * 2));
    expect(energy()).toHaveAttribute('data-level', 'arcs');
  });

  it('animations réduites : image figée, extinction immédiate', () => {
    const { rerender } = render(view('dense', true));
    expect(energy()).toHaveAttribute('data-still', 'true');
    rerender(view(null, true));
    expect(energy()).toBeNull();
  });

  it('canvas : partie remplie plus une marge de 8 px, part du bord de la bordure', () => {
    render(view('arcs'));
    expect(energy()?.style.left).toBe('calc(-8px + 0.125rem)');
    expect(energy()?.style.width).toBe('calc(50% + 16px - 0.125rem)');
    expect(energy()?.style.height).toBe('calc(16px + 1rem)');
  });

  it('barre de combat : énergie sur la partie pleine seulement', () => {
    const bar = (kind: 'life' | 'time', value: number) => (
      <HudBar side="left" kind={kind} value={value} max={4} label="Barre" role="img" fire="dense" />
    );
    const { unmount } = render(bar('life', 3));
    // Partie pleine partant du bord droit d'une barre de gauche (elle se vide vers le centre).
    expect(energy()?.style.width).toBe('calc(75% + 16px - 0.1875rem)');
    expect(energy()?.style.right).toBe('calc(-8px + 0.125rem)');
    expect(energy()?.style.left).toBe('auto');
    unmount();
    // La jauge de temps des Défis porte aussi l'énergie.
    render(bar('time', 3));
    expect(energy()?.style.width).toBe('calc(75% + 16px - 0.1875rem)');
  });

  it('barre vide : aucune énergie', () => {
    render(<HudBar side="right" value={0} max={4} label="Barre" role="img" fire="dense" />);
    expect(energy()).toBeNull();
  });
});
