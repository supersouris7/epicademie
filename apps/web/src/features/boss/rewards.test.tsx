import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { chaptersOf } from '@epicademie/content';
import type { BattleSummary } from '@epicademie/shared';
import { BattleResults } from './battle/BattleResults.tsx';

describe('victoire sans coffre', () => {
  it('boss rejoué sans meilleure médaille : message positif', () => {
    const chapter = chaptersOf('maths', '5e')[0];
    if (!chapter) throw new Error('chapitre introuvable');
    const battle: BattleSummary = {
      won: true,
      firstWin: false,
      xpGained: 60,
      coinsGained: 6,
      hearts: 3,
      damage: 60,
      criticals: 3,
      maxCombo: 3,
      medal: 'diamant',
      newBest: false,
      chest: null,
      weakSkill: null,
      skills: [],
      levelBefore: 1,
      levelAfter: 1,
    };
    render(
      <BattleResults
        profileId="p1"
        summary={battle}
        chapter={chapter}
        gender={null}
        hero="alex"
        onExit={() => undefined}
      />,
    );
    expect(screen.getByText(/Déjà maîtrisé ! Défie un autre boss/)).toBeInTheDocument();
  });
});
