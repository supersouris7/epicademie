import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Chest } from '@epicademie/shared';
import { ChestCascade, ChestReveal } from './ChestReveal.tsx';

const motionPreference = vi.hoisted(() => ({ reduce: false }));
vi.mock('motion/react', async (original) => ({
  ...(await original<typeof import('motion/react')>()),
  useReducedMotion: () => motionPreference.reduce,
}));

const chest: Chest = { rarity: 'rare', items: { bouclier: 1 }, coins: 10, diamonds: 0, hero: null };

describe('ChestReveal', () => {
  it('un toucher sur l’écran ouvre le coffre ; la lumière sort du coffre ; pas de bouton « Passer »', async () => {
    const user = userEvent.setup();
    render(<ChestReveal chest={chest} />);
    expect(screen.getByRole('dialog', { name: 'Un coffre d’équipement !' })).toBeInTheDocument();
    expect(screen.queryByTestId('chest-light')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ouvrir le coffre' }));
    const opened = screen.getByRole('dialog', { name: 'Coffre rare' });
    expect(opened).toHaveTextContent('Bouclier +1');
    expect(opened).toHaveTextContent('+10 pièces');
    // La lumière, masquée aux lecteurs d’écran, est émise depuis le coffre ouvert.
    expect(screen.getByTestId('chest-light')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('button', { name: /Passer|Super/ })).not.toBeInTheDocument();
    expect(screen.getByText('Touche l’écran pour continuer')).toBeInTheDocument();
  });

  it('un second toucher continue : le coffre se range dans le bilan', async () => {
    const user = userEvent.setup();
    render(<ChestReveal chest={chest} />);
    await user.click(screen.getByRole('button', { name: 'Ouvrir le coffre' }));
    await user.click(screen.getByRole('button', { name: 'Continuer' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Coffre rare' })).toBeInTheDocument();
  });

  it('au clavier : Entrée ouvre, Espace continue (le bouton plein écran a le focus)', async () => {
    const user = userEvent.setup();
    render(<ChestReveal chest={chest} />);
    expect(screen.getByRole('button', { name: 'Ouvrir le coffre' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Continuer' })).toHaveFocus();
    await user.keyboard(' ');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('éclairs du coffre fermé', () => {
  afterEach(() => {
    motionPreference.reduce = false;
  });

  it('un canvas décoratif, sans effet sur les clics, tant que le coffre est fermé', async () => {
    const user = userEvent.setup();
    render(<ChestReveal chest={chest} onOpenAll={() => undefined} />);
    const bolts = screen.getByTestId('chest-bolts');
    expect(bolts).toHaveAttribute('aria-hidden', 'true');
    expect(bolts).toHaveClass('pointer-events-none');
    expect(bolts).not.toHaveAttribute('data-still');
    expect(screen.getByRole('button', { name: 'Tout ouvrir' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Ouvrir le coffre' }));
    expect(screen.queryByTestId('chest-bolts')).not.toBeInTheDocument();
  });

  it('animations réduites : dessin fixe', () => {
    motionPreference.reduce = true;
    render(<ChestReveal chest={chest} />);
    expect(screen.getByTestId('chest-bolts')).toHaveAttribute('data-still', 'true');
  });
});

describe('ChestCascade', () => {
  afterEach(() => {
    motionPreference.reduce = false;
  });

  const win = (n: number, extra: Partial<Chest> = {}): Chest => ({ ...chest, coins: n, ...extra });
  /** 12 coffres : les 3 plus beaux au milieu de la liste, pour vérifier le choix. */
  const twelve: Chest[] = [
    win(1),
    win(2),
    win(100, { rarity: 'legendaire', medal: 'diamant', from: 'Fractions' }),
    win(3),
    win(80, { rarity: 'epique', medal: 'or', from: 'Calcul' }),
    win(4, { hero: { id: 'lina', duplicate: false } }),
    win(90, { rarity: 'epique', medal: 'or', grand: true, from: 'Maths' }),
    ...[5, 6, 7, 8, 9].map((n) => win(n, { diamonds: 1 })),
  ];

  const openAndContinue = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(screen.getByRole('button', { name: 'Ouvrir le coffre' }));
    await user.click(screen.getByRole('button', { name: 'Continuer' }));
  };

  it('12 coffres : les 3 plus beaux en détail, puis « + 9 autres coffres » au butin cumulé', async () => {
    const user = userEvent.setup();
    render(<ChestCascade chests={twelve} />);
    for (const [i, from] of ['Calcul', 'Maths', 'Fractions'].entries()) {
      expect(screen.getAllByRole('dialog')).toHaveLength(1);
      expect(screen.getByRole('dialog')).toHaveTextContent(`${from} · Coffre ${i + 1} sur 3`);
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
    const user = userEvent.setup();
    render(<ChestCascade chests={twelve} />);
    await openAndContinue(user);
    await user.click(screen.getByRole('button', { name: 'Tout ouvrir' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    const recap = screen.getByRole('heading', { name: '+ 11 autres coffres' }).closest('section');
    // 315 pièces en tout, dont les 80 du coffre vu en détail.
    expect(recap).toHaveTextContent('+235 pièces');
  });

  it('5 coffres ou moins : tous en détail, « Tout ouvrir » dès le 2e', async () => {
    const user = userEvent.setup();
    render(<ChestCascade chests={[win(1), win(2)]} />);
    expect(screen.queryByRole('button', { name: 'Tout ouvrir' })).not.toBeInTheDocument();
    await openAndContinue(user);
    await user.click(screen.getByRole('button', { name: 'Tout ouvrir' }));
    expect(screen.getByRole('heading', { name: '+ 1 autre coffre' })).toBeInTheDocument();
  });

  it('réduire les animations : le butin est affiché d’emblée, sans flash ni chute', async () => {
    motionPreference.reduce = true;
    const user = userEvent.setup();
    const { container } = render(<ChestCascade chests={twelve} />);
    await user.click(screen.getByRole('button', { name: 'Ouvrir le coffre' }));
    expect(screen.getByText('+80 pièces').style.opacity).not.toBe('0');
    expect(container.querySelector('.bg-white')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Continuer' }));
    await user.click(screen.getByRole('button', { name: 'Tout ouvrir' }));
    expect(screen.getByRole('heading', { name: '+ 11 autres coffres' })).toBeInTheDocument();
  });
});
