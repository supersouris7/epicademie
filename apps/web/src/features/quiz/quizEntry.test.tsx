import { act, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { sockets } from '../../testing/fakeSocket.ts';
import { hostView } from './fixtures.ts';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

afterEach(() => {
  sockets.length = 0;
  vi.unstubAllGlobals();
});

const touch = (coarse: boolean) =>
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: coarse && query.includes('coarse'), media: query }));

describe('Quiz TV : entrée', () => {
  it('smartphone ou tablette : « Afficher sur la TV » est le choix principal, « Utiliser cet écran » reste proposé', async () => {
    touch(true);
    renderApp('/quiz-tv');
    const tv = await screen.findByRole('button', { name: 'Afficher sur la TV' });
    const here = screen.getByRole('button', { name: 'Utiliser cet écran' });
    // Le choix principal est le bouton orange (le même que « Rejoindre »), l'autre est violet.
    expect(tv.className).toContain('orange');
    expect(here.className).not.toContain('orange');
    // Rien ne s'ouvre avant le choix.
    expect(sockets.some((s) => 'tv' in s.auth)).toBe(false);
  });

  it('ordinateur : « Utiliser cet écran » est le choix principal, la télé reste proposée', async () => {
    touch(false);
    renderApp('/quiz-tv');
    const here = await screen.findByRole('button', { name: 'Utiliser cet écran' });
    expect(here.className).toContain('orange');
    expect(screen.getByRole('button', { name: 'Afficher sur la TV' }).className).not.toContain('orange');
  });

  it('« Utiliser cet écran » : comportement d’avant (l’appareil devient l’écran)', async () => {
    touch(true);
    const { user } = renderApp('/quiz-tv');
    await user.click(await screen.findByRole('button', { name: 'Utiliser cet écran' }));
    expect(sockets.at(-1)?.auth).toEqual({ tv: true });
  });

  it('« Afficher sur la TV » : saisie du code ; le téléphone devient la télécommande une fois la télé connectée', async () => {
    touch(true);
    const { user } = renderApp('/quiz-tv');
    await user.click(await screen.findByRole('button', { name: 'Afficher sur la TV' }));
    const host = sockets.at(-1)!;
    expect(host.auth).toEqual({ tv: true });
    act(() => host.fire('connect'));
    act(() => host.fire('quiz:host', hostView()));
    expect(await screen.findByLabelText('Code de la télé')).toBeInTheDocument();
  });

  it('/tv est publique : sans compte, la télé affiche son code', async () => {
    renderApp('/tv', { profileId: null });
    await vi.waitFor(() => expect(sockets.length).toBeGreaterThan(0));
    const tv = sockets.at(-1)!;
    expect(tv.displayAuth()).toEqual({ token: undefined });
    act(() => tv.fire('tv:code', { code: 'K4PM', ttl: 120_000 }));
    expect(screen.getByRole('status', { name: 'Code K 4 P M' })).toBeInTheDocument();
  });
});
