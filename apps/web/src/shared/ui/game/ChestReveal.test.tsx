import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Chest } from '@epicademie/shared';
import { ChestCascade, ChestReveal } from './ChestReveal.tsx';

const motionPreference = vi.hoisted(() => ({ reduce: false }));
vi.mock('motion/react', async (original) => ({
  ...(await original<typeof import('motion/react')>()),
  useReducedMotion: () => motionPreference.reduce,
}));

const chest: Chest = { rarity: 'rare', items: { bouclier: 1 }, coins: 10, diamonds: 0, hero: null };
/** Un coffre de bronze qui monte jusqu'à l'or (deux crans). */
const rising: Chest = { ...chest, startRarity: 'commun', rarity: 'epique' };

const setup = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
/** Laisse passer le tremblement et les changements de matière. */
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
});
afterEach(() => {
  vi.useRealTimers();
  motionPreference.reduce = false;
});

describe('ChestReveal', () => {
  it('on touche le coffre lui-même : aucun bouton « Ouvrir » ni « Rejouer », la lumière sort du coffre ouvert', async () => {
    const user = setup();
    render(<ChestReveal chest={chest} />);
    expect(screen.getByRole('dialog', { name: 'Un coffre d’argent !' })).toBeInTheDocument();
    expect(screen.queryByTestId('chest-light')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^(Ouvrir|Rejouer)$/ })).not.toBeInTheDocument();
    // Le coffre est le seul bouton : son image est dans le bouton.
    const button = screen.getByRole('button', { name: 'Ouvrir le coffre d’argent' });
    expect(button.querySelector('img')).not.toBeNull();
    await user.click(button);
    await wait(500);
    const opened = screen.getByRole('dialog', { name: 'Coffre d’argent' });
    expect(opened).toHaveTextContent('Bouclier +1');
    expect(opened).toHaveTextContent('+10 pièces');
    // La lumière, masquée aux lecteurs d’écran, est émise depuis le coffre ouvert.
    expect(screen.getByTestId('chest-light')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('button', { name: /Passer|Super/ })).not.toBeInTheDocument();
    expect(screen.getByText('Touche l’écran pour continuer')).toBeInTheDocument();
  });

  it('un second toucher continue : le coffre se range dans le bilan', async () => {
    const user = setup();
    render(<ChestReveal chest={chest} />);
    await user.click(screen.getByRole('button', { name: /Ouvrir le coffre/ }));
    await wait(500);
    await user.click(screen.getByRole('button', { name: 'Continuer' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Coffre d’argent' })).toBeInTheDocument();
  });

  it('au clavier : Entrée ouvre le coffre (il a le focus), Espace continue', async () => {
    const user = setup();
    render(<ChestReveal chest={chest} />);
    expect(screen.getByRole('button', { name: /Ouvrir le coffre/ })).toHaveFocus();
    await user.keyboard('{Enter}');
    await wait(500);
    expect(screen.getByRole('button', { name: 'Continuer' })).toHaveFocus();
    await user.keyboard(' ');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('montée : l’image change de matière cran par cran, avec « Il devient un coffre d’OR ! », puis il s’ouvre', async () => {
    const user = setup();
    render(<ChestReveal chest={rising} />);
    expect(screen.getByRole('dialog', { name: 'Un coffre de bronze !' })).toBeInTheDocument();
    expect(screen.getByTestId('chest-say')).toHaveTextContent('Touche le coffre !');
    const button = screen.getByRole('button', { name: 'Ouvrir le coffre de bronze' });
    expect(button.querySelector('img')?.getAttribute('src')).toContain('commun');
    await user.click(button);
    // Tremblement, puis premier cran : bronze → argent.
    expect(screen.getByTestId('chest-say')).toHaveTextContent('…');
    await wait(700);
    expect(screen.getByTestId('chest-say')).toHaveTextContent('Il devient un coffre d’ARGENT !');
    expect(
      screen
        .getByRole('button', { name: /Ouvrir le coffre/ })
        .querySelector('img')
        ?.getAttribute('src'),
    ).toContain('rare');
    // Deuxième cran : argent → or.
    await wait(1550);
    expect(screen.getByTestId('chest-say')).toHaveTextContent('Il devient un coffre d’OR !');
    expect(
      screen
        .getByRole('button', { name: /Ouvrir le coffre/ })
        .querySelector('img')
        ?.getAttribute('src'),
    ).toContain('epique');
    // Il s'ouvre : le contenu est celui de la matière finale.
    expect(screen.queryByTestId('chest-light')).not.toBeInTheDocument();
    await wait(1500);
    expect(screen.getByRole('dialog', { name: 'Coffre d’or' })).toBeInTheDocument();
    expect(screen.getByTestId('chest-light')).toBeInTheDocument();
  });

  it('sans montée : pas de « Il devient… », il s’ouvre après un tremblement', async () => {
    const user = setup();
    render(<ChestReveal chest={{ ...chest, startRarity: 'rare' }} />);
    await user.click(screen.getByRole('button', { name: /Ouvrir le coffre/ }));
    await wait(200);
    expect(screen.queryByText(/Il devient/)).not.toBeInTheDocument();
    await wait(400);
    expect(screen.getByRole('dialog', { name: 'Coffre d’argent' })).toBeInTheDocument();
  });

  it('le compteur « N coffres à ouvrir » est sous le coffre ; rien au dernier ouvert', async () => {
    const user = setup();
    const { rerender } = render(<ChestReveal chest={chest} toOpen={3} />);
    expect(screen.getByTestId('chest-left')).toHaveTextContent('3 coffres à ouvrir');
    await user.click(screen.getByRole('button', { name: /Ouvrir le coffre/ }));
    await wait(500);
    // Celui-ci est ouvert : il en reste 2.
    expect(screen.getByTestId('chest-left')).toHaveTextContent('2 coffres à ouvrir');
    rerender(<ChestReveal chest={chest} toOpen={2} />);
    expect(screen.getByTestId('chest-left')).toHaveTextContent('1 coffre à ouvrir');
    rerender(<ChestReveal chest={chest} toOpen={1} />);
    expect(screen.queryByTestId('chest-left')).not.toBeInTheDocument();
  });

  it('un seul coffre : pas de compteur', () => {
    render(<ChestReveal chest={chest} />);
    expect(screen.queryByTestId('chest-left')).not.toBeInTheDocument();
  });

  it('réduire les animations : pas de saut ni de flash, la matière finale s’affiche d’emblée', async () => {
    motionPreference.reduce = true;
    const user = setup();
    const { container } = render(<ChestReveal chest={rising} />);
    await user.click(screen.getByRole('button', { name: /Ouvrir le coffre/ }));
    // Aucune attente : le coffre est déjà ouvert, de sa matière finale.
    expect(screen.getByRole('dialog', { name: 'Coffre d’or' })).toBeInTheDocument();
    expect(screen.queryByText(/Il devient/)).not.toBeInTheDocument();
    expect(container.querySelector('.bg-white')).toBeNull();
  });
});

describe('ChestCascade', () => {
  const win = (n: number, extra: Partial<Chest> = {}): Chest => ({ ...chest, coins: n, ...extra });
  /** 12 coffres : les 3 plus beaux au milieu de la liste, pour vérifier le choix. */
  const twelve: Chest[] = [
    win(1),
    win(2),
    win(100, { rarity: 'legendaire', from: 'Fractions' }),
    win(3),
    win(80, { rarity: 'epique', from: 'Calcul' }),
    win(4, { hero: { id: 'lina', duplicate: false } }),
    win(90, { rarity: 'epique', from: 'Maths', startRarity: 'rare' }),
    ...[5, 6, 7, 8, 9].map((n) => win(n, { diamonds: 1 })),
  ];

  const openAndContinue = async (user: ReturnType<typeof setup>) => {
    await user.click(screen.getByRole('button', { name: /Ouvrir le coffre/ }));
    // Assez pour une montée d'un cran (tremblement, changement, tremblement).
    await wait(2100);
    await user.click(screen.getByRole('button', { name: 'Continuer' }));
  };

  it('12 coffres : les 3 plus beaux en détail, un à la fois, puis « + 9 autres coffres » au butin cumulé', async () => {
    const user = setup();
    render(<ChestCascade chests={twelve} />);
    for (const [i, from] of ['Calcul', 'Maths', 'Fractions'].entries()) {
      expect(screen.getAllByRole('dialog')).toHaveLength(1);
      expect(screen.getByRole('dialog')).toHaveTextContent(from);
      // Le compteur compte ce qui reste à ouvrir, celui-ci compris.
      expect(screen.getByTestId('chest-left')).toHaveTextContent(`${3 - i} coffre${3 - i > 1 ? 's' : ''} à ouvrir`);
      expect(screen.queryByRole('heading', { name: /autres coffres/ })).not.toBeInTheDocument();
      expect(screen.queryAllByRole('button', { name: 'Tout ouvrir' })).toHaveLength(i === 0 ? 0 : 1);
      await openAndContinue(user);
    }
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    const recap = screen.getByRole('heading', { name: '+ 9 autres coffres' }).closest('section');
    expect(recap).toHaveTextContent('Bouclier +9');
    expect(recap).toHaveTextContent('+45 pièces');
    expect(recap).toHaveTextContent('+5 diamants');
    expect(recap).toHaveTextContent('Nouvel Acad-Héros');
  });

  it('« Tout ouvrir » au 2e coffre : le reste est réuni dans le récapitulatif', async () => {
    const user = setup();
    render(<ChestCascade chests={twelve} />);
    await openAndContinue(user);
    await user.click(screen.getByRole('button', { name: 'Tout ouvrir' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    const recap = screen.getByRole('heading', { name: '+ 11 autres coffres' }).closest('section');
    // 315 pièces en tout, dont les 80 du coffre vu en détail.
    expect(recap).toHaveTextContent('+235 pièces');
  });

  it('5 coffres ou moins : tous en détail, « Tout ouvrir » dès le 2e', async () => {
    const user = setup();
    render(<ChestCascade chests={[win(1), win(2)]} />);
    expect(screen.queryByRole('button', { name: 'Tout ouvrir' })).not.toBeInTheDocument();
    await openAndContinue(user);
    await user.click(screen.getByRole('button', { name: 'Tout ouvrir' }));
    expect(screen.getByRole('heading', { name: '+ 1 autre coffre' })).toBeInTheDocument();
  });

  it('réduire les animations : le butin est affiché d’emblée, sans flash ni chute', async () => {
    motionPreference.reduce = true;
    const user = setup();
    const { container } = render(<ChestCascade chests={twelve} />);
    await user.click(screen.getByRole('button', { name: /Ouvrir le coffre/ }));
    expect(screen.getByText('+80 pièces').style.opacity).not.toBe('0');
    expect(container.querySelector('.bg-white')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Continuer' }));
    await user.click(screen.getByRole('button', { name: 'Tout ouvrir' }));
    expect(screen.getByRole('heading', { name: '+ 11 autres coffres' })).toBeInTheDocument();
  });
});
