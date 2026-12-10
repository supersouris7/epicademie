import { act, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { OnlinePlayer } from '@epicademie/shared';
import { useGameFlag } from '../../shared/lib/inGame.ts';
import { sockets } from '../../testing/fakeSocket.ts';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

const avatar = { style: 'portrait', seed: '07' } as const;
const tom: OnlinePlayer = {
  id: '22222222-2222-4222-8222-222222222222',
  name: 'Tom',
  hero: 'alex',
  avatar,
  busy: false,
};
const zoe: OnlinePlayer = {
  id: '33333333-3333-4333-8333-333333333333',
  name: 'Zoé',
  hero: 'lina',
  avatar,
  busy: false,
};
const serverSays = (arg: OnlinePlayer[]) =>
  act(() => {
    sockets.at(-1)?.fire('presence', arg);
  });

describe('joueurs connectés : bulle de l’accueil et alerte', () => {
  it('bulle sur « En famille » : nombre de connectés, masquée à 0', async () => {
    renderApp('/hub');
    const heading = await screen.findByRole('heading', { name: 'En famille' });
    expect(screen.queryByRole('img', { name: /connecté/ })).not.toBeInTheDocument();
    serverSays([tom, zoe]);
    const badge = await screen.findByRole('img', { name: '2 joueurs connectés' });
    expect(badge).toHaveTextContent('2');
    expect(heading.closest('section')).toContainElement(badge);
    serverSays([tom]);
    expect(screen.getByRole('img', { name: '1 joueur connecté' })).toBeInTheDocument();
    serverSays([]);
    expect(screen.queryByRole('img', { name: /connecté/ })).not.toBeInTheDocument();
  });

  it('au menu : « Tom est connecté(e) » cliquable vers les joueurs connectés, rien au 1er chargement', async () => {
    const { user, address } = renderApp('/hub');
    await screen.findByRole('heading', { name: 'En famille' });
    serverSays([zoe]);
    expect(screen.queryByText(/est connecté\(e\)/)).not.toBeInTheDocument();
    serverSays([zoe, tom]);
    const alert = await screen.findByText(/est connecté\(e\)/);
    expect(alert).toHaveTextContent('Tom est connecté(e)');
    await user.click(alert);
    await waitFor(() => expect(address()).toBe('/connectes'));
  });

  it('en partie : pastille discrète, sans bouton à toucher', async () => {
    renderApp('/hub');
    await screen.findByRole('heading', { name: 'En famille' });
    act(() => useGameFlag.setState({ playing: true }));
    serverSays([zoe]);
    serverSays([zoe, tom]);
    const alert = await screen.findByText(/est connecté\(e\)/);
    expect(alert).toHaveTextContent('Tom est connecté(e)');
    const pill = alert.closest('[role="status"]');
    expect(pill?.tagName).not.toBe('BUTTON');
    expect(pill?.className).toContain('pointer-events-none');
    act(() => useGameFlag.setState({ playing: null }));
  });
});
