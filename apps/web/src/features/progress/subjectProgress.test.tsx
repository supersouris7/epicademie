import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

describe('Mes progrès : détail d’une matière', () => {
  it('légende des médailles : une ligne par médaille, niveau de difficulté à réussir en clair', async () => {
    renderApp('/progres/maths');
    const legend = await screen.findByRole('list', { name: 'Légende des médailles' });
    expect(
      within(legend)
        .getAllByRole('listitem')
        .map((li) => li.textContent),
    ).toEqual([
      'Bronze : une série réussie au niveau 2',
      'Argent : une série réussie au niveau 3',
      'Or : une série réussie au niveau 4',
      'Diamant : une série réussie au niveau 5, sans aucune aide',
    ]);
  });
});

describe('Mes progrès : anciennes adresses', () => {
  it.each(['/progres/parcours', '/progres/trophees'])('%s ramène sur « Mes progrès »', async (url) => {
    renderApp(url);
    expect(await screen.findByRole('list', { name: 'Progrès par matière' })).toBeInTheDocument();
    expect(screen.queryByText('Trophées, badges et inventaire')).not.toBeInTheDocument();
  });
});
