import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { MasteryClaim, MasteryReward } from '@epicademie/shared';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

/** En-tête de « Mes progrès » : ceinture, insigne et choix parmi les titres gagnés. */
const rewards: MasteryReward[] = [
  { kind: 'matiere', target: 'maths:5e', tier: 'bronze' },
  { kind: 'matiere', target: 'maths:5e', tier: 'or' },
  { kind: 'classe', target: '5e', tier: 'bronze' },
  { kind: 'classe', target: '5e', tier: 'or' },
];
const header = () => screen.findByRole('region', { name: 'Mon titre' });
const OPEN = 'Choisir ma ceinture et mon insigne';
const src = (img: HTMLElement) => img.getAttribute('src');

describe('en-tête de Mes progrès', () => {
  it('aucun titre : ceinture de base, emplacement vide, rien à choisir', async () => {
    renderApp('/progres');
    const mine = await header();
    expect(src(within(mine).getByRole('img', { name: 'Ceinture de base' }))).toContain('ceinture-base.webp');
    expect(within(mine).queryByRole('img', { name: /Insigne/ })).not.toBeInTheDocument();
    expect(within(mine).queryByRole('button')).not.toBeInTheDocument();
    expect(mine).toHaveTextContent('Gagne la médaille de tous les chapitres d’une matière pour ton premier titre !');
  });

  it('titres gagnés : listés avec leur emblème, seuls proposés au choix', async () => {
    const { user } = renderApp('/progres', { rewards });
    const mine = await header();
    const list = await within(mine).findByRole('list', { name: 'Mes titres gagnés' });
    const [belt, subject] = within(list).getAllByRole('listitem');
    expect(belt).toHaveTextContent('Maître de 5e');
    expect(belt!.querySelector('img')?.getAttribute('src')).toContain('classe-or.webp');
    expect(subject!.querySelector('img')?.getAttribute('src')).toContain('matiere-maths-or.webp');

    const open = within(mine).getByRole('button', { name: OPEN });
    await waitFor(() => expect(open).toBeEnabled());
    await user.click(open);
    const belts = within(within(mine).getByRole('group', { name: 'Ma ceinture' })).getAllByRole('button');
    expect(belts.map((b) => b.textContent)).toEqual(['Ceinture de base', 'Coach de 5e', 'Maître de 5e']);
    const insignia = within(within(mine).getByRole('group', { name: 'Mon insigne' })).getAllByRole('button');
    expect(insignia.map((b) => b.textContent)).toEqual([
      'Aucun insigne',
      'Espoir en Maths · 5e',
      'Virtuose en Maths · 5e',
    ]);
  });

  it('choix : enregistré, affiché sur la ceinture et en toutes lettres', async () => {
    const { user, server } = renderApp('/progres', { rewards });
    const mine = await header();
    const open = await within(mine).findByRole('button', { name: OPEN });
    await waitFor(() => expect(open).toBeEnabled());
    await user.click(open);
    await user.click(within(mine).getByRole('button', { name: 'Maître de 5e' }));
    await user.click(within(mine).getByRole('button', { name: 'Virtuose en Maths · 5e' }));
    expect(await within(mine).findByText('Maître de 5e · Virtuose en Maths')).toBeInTheDocument();
    expect(src(within(mine).getByRole('img', { name: 'Ceinture : Maître de 5e' }))).toContain('ceinture-or.webp');
    expect(within(mine).getByRole('img', { name: 'Insigne : Virtuose en Maths · 5e' })).toBeInTheDocument();
    await waitFor(() =>
      expect(server.calls.filter((c) => c.method === 'PUT').at(-1)?.body).toEqual({
        belt: { target: '5e', tier: 'or' },
        insignia: { target: 'maths:5e', tier: 'or' },
      }),
    );
  });

  it('choix enregistré : rechargé à la visite suivante, et retiré d’un toucher', async () => {
    const { user } = renderApp('/progres', {
      rewards,
      titleChoice: { belt: { target: '5e', tier: 'bronze' }, insignia: { target: 'maths:5e', tier: 'bronze' } },
    });
    const mine = await header();
    expect(await within(mine).findByText('Coach de 5e · Espoir en Maths')).toBeInTheDocument();
    const open = await within(mine).findByRole('button', { name: OPEN });
    await user.click(open);
    await user.click(within(mine).getByRole('button', { name: 'Aucun insigne' }));
    await waitFor(() => expect(within(mine).queryByRole('img', { name: /Insigne/ })).not.toBeInTheDocument());
    expect(within(mine).getByRole('img', { name: 'Ceinture : Coach de 5e' })).toBeInTheDocument();
  });
});

describe('annonce d’un gain', () => {
  it('le titre de classe avec son emblème, le titre de matière avec son insigne', async () => {
    const pending: MasteryClaim = {
      rewards: [rewards[1]!, rewards[3]!],
      chests: [{ rarity: 'commun', medal: 'or', from: 'Maths · 5e', items: {}, coins: 1, rubies: 0, hero: null }],
    };
    const { user } = renderApp('/progres', { pending });
    await user.click(await screen.findByRole('button', { name: 'Ouvrir le coffre' }));
    await user.click(screen.getByRole('button', { name: 'Continuer' }));
    const news = screen.getByRole('list', { name: 'Médailles et titres gagnés' });
    const image = (text: string) => within(news).getByText(text).parentElement!.querySelector('img');
    expect(image('Nouveau titre : Maître de 5e')?.getAttribute('src')).toContain('classe-or.webp');
    expect(image('Nouveau titre : Virtuose en Maths · 5e')?.getAttribute('src')).toContain('matiere-maths-or.webp');
  });
});
