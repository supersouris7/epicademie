import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { GameHud } from './GameHud.tsx';
import { HudBar } from './Hud.tsx';
import { PauseMenu } from './PauseMenu.tsx';
import { passDelay } from '../../../testing/passDelay.ts';

const names = (root: HTMLElement) =>
  within(root)
    .getAllByRole('button')
    .map((b) => b.getAttribute('aria-label') ?? b.textContent);

describe('HUD commun des parties', () => {
  it('contenu du mode, puis équipements à gauche, signalement et Pause à droite (cible 44 px)', async () => {
    const onPause = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <GameHud
        onPause={onPause}
        equipment={<button type="button">Bouclier</button>}
        report={<button type="button">Drapeau</button>}
      >
        <p>Score</p>
      </GameHud>,
    );
    const hud = container.querySelector<HTMLElement>('[data-hud]')!;
    expect(hud.firstElementChild).toHaveTextContent('Score');
    expect(hud.lastElementChild).toHaveAttribute('data-hud-actions');
    expect(names(hud)).toEqual(['Bouclier', 'Drapeau', 'Pause']);
    const pause = screen.getByRole('button', { name: 'Pause' });
    expect(pause).toHaveClass('h-11', 'w-11');
    expect(screen.queryByRole('button', { name: 'Quitter' })).toBeNull();
    await user.click(pause);
    expect(onPause).toHaveBeenCalledOnce();
  });

  it('menu Pause : quitter demande une confirmation, qu’on peut annuler', async () => {
    const onQuit = vi.fn();
    const onResume = vi.fn();
    const user = userEvent.setup();
    render(<PauseMenu message="Perdu." quit="Quitter la partie" onQuit={onQuit} onResume={onResume} />);
    expect(names(screen.getByRole('alertdialog', { name: 'Pause' }))).toEqual(['Reprendre', 'Quitter la partie']);
    expect(screen.getByRole('button', { name: 'Reprendre' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Quitter la partie' }));
    expect(onQuit).not.toHaveBeenCalled();
    const confirm = screen.getByRole('alertdialog', { name: 'Quitter la partie ?' });
    expect(within(confirm).getByRole('button', { name: 'Reprendre' })).toHaveFocus();
    // Double toucher : les premiers instants sont ignorés.
    await user.click(within(confirm).getByRole('button', { name: 'Quitter la partie' }));
    await user.click(within(confirm).getByRole('button', { name: 'Reprendre' }));
    expect(onQuit).not.toHaveBeenCalled();
    expect(onResume).not.toHaveBeenCalled();
    await passDelay();
    await user.click(within(confirm).getByRole('button', { name: 'Reprendre' }));
    expect(onResume).toHaveBeenCalledOnce();
    await user.click(within(confirm).getByRole('button', { name: 'Quitter la partie' }));
    expect(onQuit).toHaveBeenCalledOnce();
  });
});

describe('barres en alerte : un symbole double la couleur, sans texte', () => {
  const bar = (props: Partial<Parameters<typeof HudBar>[0]>) =>
    render(<HudBar side="left" value={3} max={3} label="barre" role="img" {...props} />).container;

  it.each([
    ['dernière vie', { value: 1 }],
    ['temps qui presse', { kind: 'time', alert: true }],
  ] as const)('%s', (_, props) => {
    const view = bar(props);
    expect(view.querySelector('[data-alert-symbol]')).not.toBeNull();
    expect(view).toHaveTextContent('');
    expect(screen.getByRole('img', { name: 'barre' })).toHaveClass('h-5');
  });

  it.each([
    ['vies suffisantes', { value: 2 }],
    ['temps tranquille', { kind: 'time', value: 1, alert: false }],
    ['expérience', { kind: 'xp', value: 0 }],
  ] as const)('aucun symbole : %s', (_, props) => {
    expect(bar(props).querySelector('[data-alert-symbol]')).toBeNull();
  });
});
