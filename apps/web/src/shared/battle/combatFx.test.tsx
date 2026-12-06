import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as motionReact from 'motion/react';
import { CombatSprite } from '../ui/game/CombatSprite.tsx';
import { TimeScale } from '../ui/game/timeScale.ts';
import { ComicBubble } from './ComicBubble.tsx';
import { Announce, ImpactBurst } from './ImpactFx.tsx';

vi.mock('motion/react', async (original) => {
  const real = await original<typeof motionReact>();
  return { ...real, useReducedMotion: vi.fn(() => false) };
});
const reduceMotion = (on: boolean) => vi.mocked(motionReact.useReducedMotion).mockReturnValue(on);

afterEach(() => {
  vi.useRealTimers();
  reduceMotion(false);
});

const bubble = (over: Partial<Parameters<typeof ComicBubble>[0]> = {}) => (
  <ComicBubble
    side="left"
    name="Alex"
    text="Bonjour tout le monde"
    bottom="40%"
    skip={0}
    old={false}
    onDone={vi.fn()}
    {...over}
  />
);
const typed = () => document.querySelector('[data-typed]')!.textContent;

describe('bulle de bande dessinée', () => {
  it('le texte s’écrit lettre à lettre, un toucher (skip) l’écrit en entier, onDone est appelé à la fin', () => {
    vi.useFakeTimers();
    const done = vi.fn();
    const { rerender } = render(bubble({ onDone: done }));
    // Lue en une fois par les lecteurs d'écran, avec le nom de celui qui parle.
    expect(screen.getByRole('status', { name: 'Alex : Bonjour tout le monde' })).toBeInTheDocument();
    expect(typed()).toBe('');
    act(() => void vi.advanceTimersByTime(100));
    expect(typed().length).toBeGreaterThan(0);
    expect(typed().length).toBeLessThan('Bonjour tout le monde'.length);
    expect(done).not.toHaveBeenCalled();
    rerender(bubble({ onDone: done, skip: 1 }));
    expect(typed()).toBe('Bonjour tout le monde');
    expect(done).toHaveBeenCalled();
  });

  it('avec « réduire les animations » le texte est entier d’emblée (jamais lettre à lettre)', () => {
    reduceMotion(true);
    render(bubble());
    expect(typed()).toBe('Bonjour tout le monde');
  });
});

describe('effets d’impact', () => {
  it('éclair et étincelles visibles à l’impact, rien avec « réduire les animations »', () => {
    const { container, unmount } = render(<ImpactBurst at={{ left: '50%', bottom: '50%' }} delay={0.4} />);
    expect(container.querySelector('[data-impact]')).not.toBeNull();
    unmount();
    reduceMotion(true);
    const reduced = render(<ImpactBurst at={{ left: '50%', bottom: '50%' }} delay={0.4} />);
    expect(reduced.container).toBeEmptyDOMElement();
  });

  it('« K.O. ! » et « En garde ! » : annonce visible tant qu’elle est demandée, sans mot de bruitage', () => {
    const { rerender } = render(<Announce show={false}>En garde !</Announce>);
    expect(screen.queryByText('En garde !')).not.toBeInTheDocument();
    rerender(<Announce show>En garde !</Announce>);
    expect(screen.getByRole('status')).toHaveTextContent('En garde !');
    expect(screen.getByRole('status').textContent).not.toMatch(/pow|boum|bam|crac/i);
  });
});

describe('personnage de combat', () => {
  it('bande jouée par étapes, retournée pour regarder à gauche ; image fixe pour un geste', () => {
    const { container, rerender } = render(<CombatSprite actor="sorcier-pi" anim="attente" stand="200px" flip />);
    const el = container.querySelector<HTMLElement>('[data-sprite="sorcier-pi/attente"]')!;
    expect(el.style.transform).toBe('scaleX(-1)');
    expect(el.style.backgroundSize).toBe('800% 100%');
    expect(el.style.animation).toContain('steps(8, jump-none) infinite');
    rerender(<CombatSprite actor="alex" anim="gestes" frame={2} stand="200px" />);
    const pose = container.querySelector<HTMLElement>('[data-sprite="alex/gestes"]')!;
    expect(pose.style.animation).toBe('');
    expect(parseFloat(pose.style.backgroundPositionX)).toBeCloseTo((2 / 7) * 100, 2);
  });

  it('une animation inconnue ne montre rien (l’appelant prévoit son repli)', () => {
    const { container } = render(<CombatSprite actor="empereur" anim="attente" stand="200px" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('« réduire les animations » : image fixe ; un K.-O. reste sur sa dernière image', () => {
    reduceMotion(true);
    const { container } = render(<CombatSprite actor="alex" anim="ko" stand="100px" once />);
    const el = container.querySelector<HTMLElement>('[data-sprite]')!;
    expect(el.style.animation).toBe('');
    expect(el.style.backgroundPositionX).toBe('100%');
  });

  it('le ralenti du coup final allonge la durée de l’animation', () => {
    const duration = (scale: number) => {
      const { container, unmount } = render(
        <TimeScale.Provider value={scale}>
          <CombatSprite actor="alex" anim="ko" stand="100px" once fps={8} />
        </TimeScale.Provider>,
      );
      const seconds = parseFloat(container.querySelector<HTMLElement>('[data-sprite]')!.style.animation);
      unmount();
      return seconds;
    };
    expect(duration(1)).toBeCloseTo(1, 5);
    expect(duration(0.35)).toBeCloseTo(1 / 0.35, 3);
  });
});
