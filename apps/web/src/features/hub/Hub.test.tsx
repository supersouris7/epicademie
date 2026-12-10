import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { medalled } from '../../testing/medals.ts';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

const GROUPS: readonly [string, readonly string[]][] = [
  ['Défis', ['Contre-la-montre', 'Survie', 'Arène d’évaluation']],
  // Quiz TV verrouillé « à venir » : son aria-label porte le verrou.
  ['En famille', ['Duels', 'Quiz TV, à venir']],
];

describe('accueil : encadré du jour et deux grands modes, Défis et En famille dessous', () => {
  it('affiche les deux gros boutons puis les groupes Défis et En famille, sans mode retiré', async () => {
    renderApp('/hub', { skills: medalled() });
    const play = await screen.findByRole('list', { name: 'Jouer' });
    expect(
      within(play)
        .getAllByRole('button')
        .map((b) => b.textContent.trim()),
    ).toEqual(['Entraînement', 'Histoire']);
    // Défis débloqués une fois la progression chargée.
    await screen.findByRole('button', { name: 'Survie' });
    for (const [group, names] of GROUPS) {
      const section = (await screen.findByRole('heading', { name: group })).closest('section')!;
      const labels = within(section)
        .getAllByRole('button')
        .map((b) => b.getAttribute('aria-label') ?? b.textContent.trim());
      expect(labels).toEqual(names);
    }
    for (const gone of ['Raid', 'Course', 'Mode TV', 'Mes amis']) {
      expect(screen.queryByRole('button', { name: new RegExp(gone) })).not.toBeInTheDocument();
    }
  });

  it('l’Arène d’évaluation est disponible (plus de « À venir ») et mène au choix de la matière', async () => {
    const { user } = renderApp('/hub');
    const tile = await screen.findByRole('button', { name: /Arène d’évaluation/ });
    expect(tile).not.toHaveAttribute('aria-disabled');
    expect(tile).not.toHaveTextContent(/À venir/);
    await user.click(tile);
    expect(await screen.findByRole('heading', { name: 'Arène d’évaluation' })).toBeInTheDocument();
  });

  it('l’encadré du jour prend la place de l’ancien héros, sans héros', async () => {
    renderApp('/hub');
    const play = await screen.findByRole('list', { name: 'Jouer' });
    const fire = await screen.findByRole('region', { name: 'Feu de la semaine' });
    expect(screen.getByRole('region', { name: /^Missions du jour/ })).toBeInTheDocument();
    // Même ligne que les deux grands modes : l’encadré du jour est la première colonne de la grille commune.
    expect(fire.parentElement!.parentElement).toBe(play.parentElement);
    expect(play.parentElement!.firstElementChild).toBe(fire.parentElement);
    // Les deux encadrés du jour restent empilés dans la colonne de l’accueil.
    expect(fire.parentElement).not.toHaveClass('md:grid-cols-2');
    // Le héros est parti : plus de sprite ni de bouton « changer de héros »."
    expect(play.closest('main')!.querySelector('[data-sprite]')).toBeNull();
    expect(screen.queryByRole('button', { name: /changer de héros/ })).not.toBeInTheDocument();
  });

  it('l’onglet « Missions » remplace « Multi » : la série et les missions du jour', async () => {
    const { user, address } = renderApp('/hub');
    expect(await screen.findByRole('button', { name: 'Missions' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Multi' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Missions' }));
    expect(address()).toBe('/jour');
    expect(await screen.findByRole('region', { name: 'Feu de la semaine' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /^Missions du jour/ })).toBeInTheDocument();
  });

  it('Duels mène à l’écran des duels', async () => {
    const { user } = renderApp('/hub');
    await user.click(await screen.findByRole('button', { name: /Duels/ }));
    expect(await screen.findByRole('heading', { name: 'Duel' })).toBeInTheDocument();
  });

  it('Quiz TV est visible avec son icône buzzer mais verrouillée « À venir » (clic sans effet)', async () => {
    const { user, address } = renderApp('/hub');
    const tile = await screen.findByRole('button', { name: 'Quiz TV, à venir' });
    expect(tile).toHaveAttribute('aria-disabled', 'true');
    // Pastille « À venir » posée sur la tuile (li parent), comme les autres modes à venir.
    expect(tile.closest('li')).toHaveTextContent(/À venir/);
    // Icône de la planche (buzzer), pas l’ancienne humeur de Questy.
    expect(tile.querySelector('img')?.getAttribute('src')).toContain('/assets/icons/modes/quiz.webp');
    await user.click(tile);
    expect(address()).toBe('/hub');
  });
});
