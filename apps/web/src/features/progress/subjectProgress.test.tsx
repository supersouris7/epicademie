import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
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

describe('Mes progrès : anciennes adresses', () => {
  it.each(['/progres/parcours', '/progres/trophees'])('%s ramène sur « Mes progrès »', async (url) => {
    renderApp(url);
    expect(await screen.findByRole('list', { name: 'Progrès par matière' })).toBeInTheDocument();
    expect(screen.queryByText('Trophées, badges et inventaire')).not.toBeInTheDocument();
  });
});
