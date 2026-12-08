import { act, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextMedalLine } from './NextMedal.tsx';
import { LevelUnlocked } from './LevelUnlocked.tsx';
import { useLevelUnlocked } from './useLevelUnlocked.ts';

describe('prochaine médaille', () => {
  it('dit le niveau à réussir (5 niveaux)', () => {
    render(<NextMedalLine state={{ best: 4 }} maxLevel={5} />);
    expect(screen.getByTestId('next-medal')).toHaveTextContent(
      'Prochaine médaille : Or. Réussis une série au niveau 4.',
    );
  });
  it('diamant : sans aucune aide ; notion à 3 niveaux : niveau 3', () => {
    render(<NextMedalLine state={{ best: 5 }} maxLevel={3} />);
    expect(screen.getByTestId('next-medal')).toHaveTextContent(
      'Prochaine médaille : Diamant. Réussis une série au niveau 3, sans aucune aide.',
    );
  });
  it('rien quand le Diamant est gagné', () => {
    render(<NextMedalLine state={{ best: 6 }} maxLevel={5} />);
    expect(screen.queryByTestId('next-medal')).not.toBeInTheDocument();
  });
});

describe('annonce « Niveau débloqué »', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const plan = (level: number, variant = false) => ({ skillId: 'm5-tables', level, variant });

  it('annonce une montée, jamais le départ ni une descente', () => {
    const { result, rerender } = renderHook(({ p }) => useLevelUnlocked(p), { initialProps: { p: plan(2) } });
    expect(result.current).toBeNull();
    rerender({ p: plan(2) });
    expect(result.current).toBeNull();
    rerender({ p: plan(3) });
    expect(result.current).toMatchObject({ level: 3 });
    const up = result.current;
    rerender({ p: plan(1) });
    expect(result.current).toBe(up); // pas de nouvelle annonce en descente
  });

  it('s’affiche 1,5 s puis disparaît seule', () => {
    render(<LevelUnlocked unlock={{ id: 1, level: 4 }} />);
    expect(screen.getByTestId('level-unlocked')).toHaveTextContent('Niveau 4 débloqué !');
    expect(screen.getByRole('img', { name: 'Difficulté 4 sur 5' })).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(2100);
    });
    expect(screen.queryByTestId('level-unlocked')).not.toBeInTheDocument();
  });
});
