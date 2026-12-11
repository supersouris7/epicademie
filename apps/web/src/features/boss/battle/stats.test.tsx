import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { BattleSummary } from '@epicademie/shared';
import { BattleStats } from './BattleResults.tsx';

const stats = (maxCombo: number, criticals = 0) => {
  render(<BattleStats summary={{ damage: 42, criticals, maxCombo } as BattleSummary} />);
  return screen.getByLabelText('Bilan du combat');
};

describe('bilan de combat', () => {
  it('dégâts, critiques et combo max sont repris', () => {
    const bilan = stats(3, 2);
    expect(bilan).toHaveTextContent('Dégâts42');
    expect(bilan).toHaveTextContent('Critiques2');
    expect(bilan).toHaveTextContent('Combo max×3');
  });

  it('sans série : « — » plutôt que « ×0 »', () => {
    expect(stats(0)).toHaveTextContent('Combo max—');
    expect(screen.queryByText('×0')).not.toBeInTheDocument();
  });

  it('avec une série : « ×n »', () => {
    expect(stats(3)).toHaveTextContent('Combo max×3');
  });
});
