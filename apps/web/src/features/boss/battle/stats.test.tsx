import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { BattleSummary } from '@epicademie/shared';
import { BattleStats } from './BattleResults.tsx';

const stats = (maxCombo: number) => {
  render(<BattleStats summary={{ damage: 0, criticals: 0, maxCombo } as BattleSummary} />);
  return screen.getByLabelText('Bilan du combat');
};

describe('bilan de combat', () => {
  it('sans série : « — » plutôt que « ×0 »', () => {
    expect(stats(0)).toHaveTextContent('Combo max—');
    expect(screen.queryByText('×0')).not.toBeInTheDocument();
  });

  it('avec une série : « ×n »', () => {
    expect(stats(3)).toHaveTextContent('Combo max×3');
  });
});
