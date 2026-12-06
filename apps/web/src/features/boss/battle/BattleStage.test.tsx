import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { getChapter } from '@epicademie/content';
import { BATTLE_MOBS, type BattleView } from '@epicademie/shared';
import { bossOf } from '../../../design/bosses.ts';
import { BattleHud } from './BattleStage.tsx';
import { initialBattleScreen, type BattleScreen } from './state.ts';

const boss = bossOf(getChapter('m5-relatifs')!);
const view = (combo: number, mobsDefeated: number = BATTLE_MOBS) =>
  ({ hearts: 3, maxHearts: 3, shield: false, bossLives: 3, mobsDefeated, combo }) as BattleView;
const hud = (screenState: Partial<BattleScreen>) => (
  <BattleHud screen={{ ...initialBattleScreen, ...screenState }} hero="alex" boss={boss} arena="" />
);
const level = () => screen.queryByTestId('bar-energy')?.getAttribute('data-level') ?? null;

describe('feu du Mode Histoire', () => {
  it('la vie du boss s’enflamme au 3e coup d’affilée, et s’éteint dès l’erreur', () => {
    const { rerender } = render(hud({ battle: view(1) }));
    expect(level()).toBeNull();
    rerender(hud({ battle: view(2) }));
    expect(level()).toBe('arcs');
    rerender(hud({ battle: view(3) }));
    expect(level()).toBe('dense');
    const bossBar = screen.getByRole('progressbar', { name: /^Vies de / });
    expect(bossBar.parentElement).toContainElement(screen.getByTestId('bar-energy'));
    // Erreur : le combat n'a pas encore avancé (série d'avant), le feu s'éteint quand même.
    rerender(hud({ battle: view(3), missed: {} as BattleScreen['missed'] }));
    expect(level()).toBe('out');
  });

  it('pas de feu pendant les mobs : seule la vie du boss brûle', () => {
    render(hud({ battle: view(3, 0) }));
    expect(level()).toBeNull();
  });
});
