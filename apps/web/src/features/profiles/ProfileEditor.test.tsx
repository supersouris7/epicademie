// Fiche du profil : le bilan des duels (« 3 victoires / 5 duels ») est affiché en modification.
import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { makeProfile } from '../../testing/fakeApi.ts';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

describe('fiche du profil : bilan des duels', () => {
  it('« 3 victoires / 5 duels » affiché sur la fiche du profil', async () => {
    const profile = makeProfile({ duelWins: 3, duelGames: 5 });
    renderApp(`/profils/${profile.id}/modifier`, { profiles: [profile] });
    expect(await screen.findByTestId('bilan-duels')).toHaveTextContent('3 victoires / 5 duels');
  });

  it('sans duel joué : « 0 victoire / 0 duel »', async () => {
    const profile = makeProfile({ duelWins: 0, duelGames: 0 });
    renderApp(`/profils/${profile.id}/modifier`, { profiles: [profile] });
    expect(await screen.findByTestId('bilan-duels')).toHaveTextContent('0 victoire / 0 duel');
  });
});
