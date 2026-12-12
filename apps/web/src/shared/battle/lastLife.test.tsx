import { render, screen } from '@testing-library/react';
import { useReducedMotion } from 'motion/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BattleBar } from './BattleBar.tsx';

vi.mock('motion/react', async (original) => ({
  ...(await original<typeof import('motion/react')>()),
  useReducedMotion: vi.fn(),
}));

const bar = (hearts: number, riposte = 0) => (
  <BattleBar
    hero="lina"
    face="determine"
    hearts={hearts}
    maxHearts={3}
    shield={false}
    enemyName="Sorcier"
    enemyImage="inconnu"
    enemyKey="boss"
    bossLives={1}
    bossMax={3}
    mobsLeft={0}
    mobsMax={4}
    riposte={riposte}
    shot={0}
    streak={0}
  />
);

describe('combat : dernière vie du héros', () => {
  beforeEach(() => void vi.mocked(useReducedMotion).mockReturnValue(false));

  it('portrait du héros qui pulse en rouge, barre rouge sans symbole ; le boss n’alerte pas', () => {
    const { container, rerender } = render(bar(2));
    expect(container.querySelector('[data-danger-halo]')).toBeNull();
    rerender(bar(1, 1));
    expect(container.querySelectorAll('[data-danger-halo]')).toHaveLength(1);
    expect(container.querySelector('[data-danger-halo]')).toHaveClass('animate-pulse');
    expect(container.querySelector('[data-alert-symbol]')).toBeNull();
  });

  it('« Dernière vie » annoncée une fois : la zone reste en place, même quand le portrait tremble', () => {
    const { container, rerender } = render(bar(2));
    const live = container.querySelector('[data-last-life]');
    expect(live).toBeEmptyDOMElement();
    rerender(bar(1, 1));
    const text = screen.getByText('Dernière vie');
    expect(text).toBe(live);
    const node = text.firstChild;
    rerender(bar(1, 2));
    expect(screen.getByText('Dernière vie').firstChild).toBe(node);
  });

  it('animations réduites : rouge fixe, sans pulsation', () => {
    vi.mocked(useReducedMotion).mockReturnValue(true);
    const { container } = render(bar(1));
    expect(container.querySelector('[data-danger-halo]')).not.toBeNull();
    expect(container.querySelector('.animate-pulse[data-danger-halo]')).toBeNull();
  });

  it('plus aucune vie : plus d’alerte', () => {
    const { container } = render(bar(0));
    expect(container.querySelector('[data-danger-halo]')).toBeNull();
  });
});
