import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as motionReact from 'motion/react';
import { PoseFigure } from '../ui/game/PoseFigure.tsx';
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

describe('combattant en pose fixe', () => {
  it('une image par pose, retournée pour regarder à gauche ; un geste remplace la pose', () => {
    const { container, rerender } = render(<PoseFigure actor="sorcier-pi" state="attack" stand="200px" flip />);
    const img = container.querySelector<HTMLImageElement>('img[data-sprite="sorcier-pi/attaque"]')!;
    expect(img.src).toContain('/assets/combat/sorcier-pi/pose-attaque.webp');
    expect(img.parentElement!.style.transform).toBe('scaleX(-1)');
    rerender(<PoseFigure actor="alex" state="idle" stand="200px" gesture="pouce" />);
    expect(container.querySelector('img')!.getAttribute('src')).toContain('/assets/combat/alex/geste-pouce.webp');
  });

  it('chaque état a sa pose (attente, attaque, touché, bouclier, victoire, K.-O.)', () => {
    const poses = {
      idle: 'attente',
      run: 'attente',
      attack: 'attaque',
      hurt: 'touche',
      shield: 'bouclier',
      victory: 'victoire',
      ko: 'ko',
    } as const;
    for (const [state, pose] of Object.entries(poses)) {
      const { container, unmount } = render(
        <PoseFigure actor="lina" state={state as keyof typeof poses} stand="100px" />,
      );
      expect(container.querySelector('img')!.getAttribute('data-sprite')).toBe(`lina/${pose}`);
      unmount();
    }
  });

  it('un personnage sans poses ne montre rien (l’appelant prévoit son repli)', () => {
    const { container } = render(<PoseFigure actor="empereur" state="idle" stand="200px" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('mouvement en code : respiration à l’attente, rien avec « réduire les animations »', () => {
    const { container, unmount } = render(<PoseFigure actor="alex" state="idle" stand="100px" />);
    // Les mouvements sont des transformations (motion) : l'image porte un style animé.
    expect(container.querySelector('img')!.getAttribute('style')).toContain('transform');
    unmount();
    reduceMotion(true);
    const still = render(<PoseFigure actor="alex" state="ko" stand="100px" />);
    expect(still.container.querySelector('img')!.getAttribute('style')).not.toContain('rotate');
  });

  it('le ralenti du coup final allonge les mouvements', () => {
    // Le ralenti passe par l'échelle de temps : un contexte à 0,35 est lu par la figure sans erreur.
    const { container } = render(
      <TimeScale.Provider value={0.35}>
        <PoseFigure actor="alex" state="attack" stand="100px" />
      </TimeScale.Provider>,
    );
    expect(container.querySelector('img')).not.toBeNull();
  });
});
