import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { cupsIn } from '../../testing/cups.ts';
import { medalsIn } from '../../testing/medals.ts';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

describe('Mes progrès : détail d’une matière', () => {
  it('légende des médailles : une ligne par médaille, condition du diamant en clair', async () => {
    renderApp('/progres/maths');
    const legend = await screen.findByRole('list', { name: 'Légende des médailles' });
    expect(
      within(legend)
        .getAllByRole('listitem')
        .map((li) => li.textContent),
    ).toEqual([
      'Diamant : tout trouvé seul, du premier coup',
      'Or : tout trouvé, presque sans aide (notion acquise)',
      'Argent : presque tout trouvé, ou trouvé avec de l’aide',
      'Bronze : il reste deux questions à trouver',
    ]);
  });
});

describe('Mes progrès : trophées et badges', () => {
  it('boss vaincus avec leur médaille, puis les badges (plus d’Acad-Héros)', async () => {
    renderApp('/progres/trophees', {
      setup: (server) => {
        server.overview.records = [
          { chapterId: 'm5-calcul', wins: 2, bestHearts: 3, bestMedal: 'or', firstWonAt: '2026-11-19T10:00:00.000Z' },
        ];
      },
    });
    const trophies = await screen.findByRole('region', { name: 'Trophées et badges' });
    const bosses = await within(trophies).findByRole('list', { name: 'Boss vaincus' });
    expect(within(bosses).getByLabelText('Calcul mental : médaille Or')).toHaveTextContent('× 2');
    expect(within(trophies).queryByText(/Acad-Héros/)).not.toBeInTheDocument();
    expect(await within(trophies).findByRole('heading', { name: 'Badges' })).toBeInTheDocument();
  });

  it('historique d’un chapitre retiré du programme : le titre reste affiché', async () => {
    renderApp('/progres/trophees', {
      trophies: ['gcm1-se-loger'],
      setup: (server) => {
        server.overview.records = [
          {
            chapterId: 'gcm1-se-loger',
            wins: 1,
            bestHearts: 3,
            bestMedal: 'or',
            firstWonAt: '2026-11-19T10:00:00.000Z',
          },
        ];
      },
    });
    const bosses = await screen.findByRole('list', { name: 'Boss vaincus' });
    expect(within(bosses).getByLabelText('Se loger, travailler, avoir des loisirs : médaille Or')).toBeInTheDocument();
    const list = await screen.findByRole('list', { name: 'Anciennes épreuves réussies' });
    expect(within(list).getByText('Se loger, travailler, avoir des loisirs')).toBeInTheDocument();
    expect(medalsIn(list)).toEqual(['or']);
    expect(cupsIn(document.body)).toEqual([]);
  });

  it('aucun boss vaincu : message d’encouragement', async () => {
    renderApp('/progres/trophees');
    const trophies = await screen.findByRole('region', { name: 'Trophées et badges' });
    expect(within(trophies).getByText(/Bats un boss de chapitre/)).toBeInTheDocument();
  });

  it('médailles de chapitre : la plus haute gagnée, les autres vides', async () => {
    renderApp('/progres/trophees', {
      rewards: [
        { kind: 'chapitre', target: 'm5-calcul', tier: 'bronze' },
        { kind: 'chapitre', target: 'm5-calcul', tier: 'argent' },
      ],
    });
    const list = await screen.findByRole('list', { name: 'Médailles de chapitre' });
    const won = await within(list).findByLabelText('Calcul mental : Médaille d’argent');
    expect(medalsIn(won)).toEqual(['argent']);
    expect(medalsIn(within(list).getAllByLabelText(/Pas encore gagnée/)[0]!)).toEqual(['aucune']);
    expect(screen.queryByRole('list', { name: 'Anciennes épreuves réussies' })).not.toBeInTheDocument();
    expect(cupsIn(document.body)).toEqual([]);
  });

  it('titre de matière gagné, sans coupe ni trophée', async () => {
    renderApp('/progres/trophees', { rewards: [{ kind: 'matiere', target: 'maths:5e', tier: 'or' }] });
    const list = await screen.findByRole('list', { name: 'Titres de matière' });
    expect(list).toHaveTextContent('Virtuose en Maths · 5e');
    expect(list).not.toHaveTextContent(/Coupe|Trophée/);
    expect(cupsIn(document.body)).toEqual([]);
  });

  it('Mes progrès : le titre s’affiche sous le pseudo', async () => {
    renderApp('/progres', { rewards: [{ kind: 'matiere', target: 'maths:5e', tier: 'bronze' }] });
    const mine = await screen.findByRole('region', { name: 'Mon titre' });
    expect(mine).toHaveTextContent('Léa');
    expect(mine).toHaveTextContent('Espoir en Maths · 5e');
  });
});
