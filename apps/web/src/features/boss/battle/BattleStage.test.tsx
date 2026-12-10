import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { getChapter } from '@epicademie/content';
import { BATTLE_MOBS, type BattleView } from '@epicademie/shared';
import { bossOf } from '../../../design/bosses.ts';
import { ActionScene, BattleHud } from './BattleStage.tsx';
import { initialBattleScreen, type BattleScreen } from './state.ts';

const boss = bossOf(getChapter('m5-relatifs')!);
const view = (combo: number, mobsDefeated: number = BATTLE_MOBS) =>
  ({ hearts: 3, maxHearts: 3, shield: false, bossLives: 3, mobsDefeated, combo }) as BattleView;
const hud = (screenState: Partial<BattleScreen>) => (
  <BattleHud screen={{ ...initialBattleScreen, ...screenState }} hero="alex" boss={boss} />
);
const level = () => screen.queryByTestId('bar-energy')?.getAttribute('data-level') ?? null;
const flame = () => screen.queryByTestId('bar-fire')?.getAttribute('data-level') ?? null;

describe('feu du Mode Histoire', () => {
  it('la vie du boss s’enflamme au 3e coup d’affilée, et s’éteint dès l’erreur', () => {
    const { rerender } = render(hud({ battle: view(1) }));
    expect(level()).toBeNull();
    expect(flame()).toBeNull();
    rerender(hud({ battle: view(2) }));
    expect(level()).toBe('arcs');
    expect(flame()).toBe('embers');
    rerender(hud({ battle: view(3) }));
    expect(level()).toBe('dense');
    expect(flame()).toBe('flames');
    const bossBar = screen.getByRole('progressbar', { name: /^Vies de / });
    expect(bossBar.parentElement).toContainElement(screen.getByTestId('bar-energy'));
    expect(bossBar.parentElement).toContainElement(screen.getByTestId('bar-fire'));
    // Erreur : le combat n'a pas encore avancé (série d'avant), le feu s'éteint quand même.
    rerender(hud({ battle: view(3), missed: {} as BattleScreen['missed'] }));
    expect(level()).toBe('out');
    expect(flame()).toBe('out');
  });

  it('pas de feu pendant les mobs : seule la vie du boss brûle', () => {
    render(hud({ battle: view(3, 0) }));
    expect(level()).toBeNull();
    expect(flame()).toBeNull();
  });
});

describe('invocation du mob suivant', () => {
  it('la scène montre l’effet d’invocation et le mob qui se matérialise (sans mob en place)', () => {
    render(
      <ActionScene
        screen={{ ...initialBattleScreen, battle: view(0, 1), scene: true, summoning: true }}
        hero="alex"
        boss={boss}
      />,
    );
    const mob = screen.getByTestId('summoned-mob');
    expect(mob.querySelector('[data-summon-fx]')).not.toBeNull();
    expect(mob.querySelector('[data-sprite], img')).not.toBeNull();
  });

  it('hors invocation : pas d’effet', () => {
    render(
      <ActionScene screen={{ ...initialBattleScreen, battle: view(0, 1), scene: true }} hero="alex" boss={boss} />,
    );
    expect(screen.queryByTestId('summoned-mob')).toBeNull();
  });
});
