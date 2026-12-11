import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useSession } from '../shared/lib/session.ts';
import { makeProfile } from '../testing/fakeApi.ts';
import { renderApp } from '../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../testing/fakeSocket.ts')).socketModule);
afterEach(() => vi.unstubAllGlobals());

/** Ouverture de l'application et choix du joueur. */

const picker = () => screen.findByRole('heading', { name: 'Épicadémie' });
const hud = () => screen.findByRole('group', { name: 'Mon joueur' });

describe('ouverture de l’application', () => {
  it('droit à l’accueil du dernier joueur ; l’avatar mène au choix du joueur, qui y reste', async () => {
    const { user } = renderApp('/');
    expect(await hud()).toHaveTextContent('Léa');
    await user.click(screen.getByRole('button', { name: 'Changer de joueur' }));
    expect(await picker()).toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: /^Léa/ }));
    expect(await hud()).toHaveTextContent('Léa');
  });

  it('choix du joueur : prénom seul, sans question ni niveau, Espace parent en bouton à part', async () => {
    renderApp('/', { profileId: null });
    const lea = await screen.findByRole('button', { name: 'Léa' });
    expect(lea).toBeInTheDocument();
    expect(screen.queryByText('Qui joue ?')).not.toBeInTheDocument();
    expect(screen.queryByText(/Niveau \d/)).not.toBeInTheDocument();
    const parent = screen.getByRole('button', { name: 'Espace parent' });
    expect(parent.tagName).toBe('BUTTON');
    // À part : ni dans la liste des joueurs, ni autour d'eux.
    expect(parent.closest('ul')).toBeNull();
    expect(parent.contains(lea)).toBe(false);
  });

  it('joueur supprimé ou d’une autre famille : choix du joueur, et il est oublié', async () => {
    renderApp('/', { profileId: '99999999-9999-4999-8999-999999999999' });
    expect(await picker()).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: /^Léa/ })).toBeInTheDocument();
    await waitFor(() => expect(useSession.getState().profileId).toBeNull());
    expect(screen.queryByRole('group', { name: 'Mon joueur' })).not.toBeInTheDocument();
  });

  it('aucun joueur retenu : choix du joueur', async () => {
    renderApp('/', { profileId: null });
    expect(await screen.findByRole('button', { name: /^Léa/ })).toBeInTheDocument();
  });

  it('liste injoignable : choix du joueur avec « Réessayer », puis l’accueil', { timeout: 20_000 }, async () => {
    let down = true;
    const { user } = renderApp('/', {
      setup: (server) =>
        server.override('listProfiles', () => {
          if (down) throw new Error('panne');
          return [makeProfile()];
        }),
    });
    const retry = await screen.findByRole('button', { name: 'Réessayer' }, { timeout: 10_000 });
    down = false;
    await user.click(retry);
    expect(await hud()).toHaveTextContent('Léa');
  });

  it('page rechargée sur « / » (clé d’historique conservée) : encore l’accueil du dernier joueur', async () => {
    renderApp({ pathname: '/', key: 'reprise' });
    expect(await hud()).toHaveTextContent('Léa');
  });

  it('ouverte ailleurs que sur « / » : le choix du joueur reste accessible', async () => {
    const { user } = renderApp('/hub');
    await hud();
    await user.click(screen.getByRole('button', { name: 'Changer de joueur' }));
    expect(await picker()).toBeInTheDocument();
  });

  it('choix du joueur : « Se déconnecter » est refusé sans le code parent', async () => {
    const { user, server } = renderApp('/', { profileId: null, parent: true, pin: '2580' });
    await user.click(await screen.findByRole('button', { name: 'Se déconnecter' }));
    const gate = await screen.findByRole('dialog', { name: 'Espace parent' });
    for (const digit of '0000') await user.click(within(gate).getByRole('button', { name: digit }));
    expect(await within(gate).findByRole('alert')).toHaveTextContent('incorrect');
    await user.click(within(gate).getByRole('button', { name: 'Annuler' }));
    expect(screen.getByRole('button', { name: /^Léa/ })).toBeInTheDocument();
    expect(server.calls.filter((c) => c.path === '/auth/logout')).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Se déconnecter' }));
    const again = await screen.findByRole('dialog', { name: 'Espace parent' });
    for (const digit of '2580') await user.click(within(again).getByRole('button', { name: digit }));
    expect(await screen.findByRole('heading', { name: 'Bienvenue !' })).toBeInTheDocument();
  });
});
