import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sockets } from '../../../testing/fakeSocket.ts';
import { hostView, player } from '../fixtures.ts';
import { TvPage } from './TvPage.tsx';

vi.mock('socket.io-client', async () => (await import('../../../testing/fakeSocket.ts')).socketModule);

beforeEach(() => sessionStorage.clear());
afterEach(() => {
  sockets.length = 0;
  sessionStorage.clear();
});

function open() {
  render(<TvPage />);
  const socket = sockets.at(-1)!;
  const sent = () => socket.emitted.map(([event]) => event);
  return { socket, sent };
}
const two = [player('Zoé', 'cm2'), player('Léonard', 'adulte')];

describe('Quiz TV : page /tv (télé appairée)', () => {
  it('sans jeton : affiche le code en grand et la consigne, sans rien à taper', () => {
    const { socket } = open();
    expect(socket.displayAuth()).toEqual({ token: undefined });
    act(() => socket.fire('tv:code', { code: 'K4PM', ttl: 120_000 }));
    expect(screen.getByRole('status', { name: 'Code K 4 P M' })).toHaveTextContent('K4PM');
    expect(screen.getByText(/Quiz TV/, { selector: 'b' })).toBeInTheDocument();
    expect(screen.getByText('Afficher sur la TV')).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    // Code renouvelé : le nouveau remplace l'ancien.
    act(() => socket.fire('tv:code', { code: 'D3CN', ttl: 120_000 }));
    expect(screen.getByRole('status', { name: 'Code D 3 C N' })).toBeInTheDocument();
  });

  it('appairée : garde le jeton le temps de l’onglet, affiche le salon en lecture seule et qui l’a appairée', () => {
    const { socket, sent } = open();
    act(() => socket.fire('tv:code', { code: 'K4PM', ttl: 120_000 }));
    act(() => socket.fire('tv:paired', { token: 'jeton-tv-0123456789abcdef', label: 'Léa' }));
    expect(sessionStorage.getItem('quiz.tv.jeton')).toBe('jeton-tv-0123456789abcdef');
    act(() => socket.fire('quiz:host', hostView({ players: two, seats: 2, levels: ['cm2', 'adulte'] })));
    expect(screen.getByText('Partie de la famille Léa')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Rejoindre' })).toBeInTheDocument();
    expect(screen.getByText('Zoé')).toBeInTheDocument();
    // Aucune commande d'hôte sur la télé.
    expect(screen.queryByRole('button', { name: /Lancer la partie/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Fermer' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Retirer/ })).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Réglages' }).closest('[inert]')).not.toBeNull();
    expect(sent()).toEqual([]);
  });

  it('après un rechargement, la télé se reconnecte avec son jeton', () => {
    sessionStorage.setItem('quiz.tv.jeton', 'jeton-tv-0123456789abcdef');
    const { socket } = open();
    expect(socket.displayAuth()).toEqual({ token: 'jeton-tv-0123456789abcdef' });
  });

  it('podium et questions : ni rejouer, ni terminer, ni pause sur la télé', () => {
    const { socket } = open();
    act(() => socket.fire('tv:paired', { token: 'jeton-tv-0123456789abcdef', label: 'Léa' }));
    act(() => socket.fire('quiz:host', hostView({ phase: 'over', players: two, seats: 2 })));
    expect(screen.queryByRole('button', { name: 'Rejouer' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Terminer' })).not.toBeInTheDocument();
  });

  it('« Déconnecter cet écran » : détache la télé, jeton effacé, nouveau code', async () => {
    const { socket } = open();
    act(() => socket.fire('tv:paired', { token: 'jeton-tv-0123456789abcdef', label: 'Léa' }));
    act(() => socket.fire('quiz:host', hostView({ players: two, seats: 2 })));
    await userEvent.setup().click(screen.getByRole('button', { name: 'Déconnecter cet écran' }));
    expect(socket.emitted).toContainEqual(['tv:unlink', undefined]);
    expect(sessionStorage.getItem('quiz.tv.jeton')).toBeNull();
    expect(sockets).toHaveLength(2);
    expect(sockets.at(-1)!.displayAuth()).toEqual({ token: undefined });
  });

  it('salle terminée : la télé efface son jeton et repart d’un nouveau code', () => {
    const { socket } = open();
    act(() => socket.fire('tv:paired', { token: 'jeton-tv-0123456789abcdef', label: 'Léa' }));
    act(() => socket.fire('quiz:host', hostView()));
    act(() => socket.fire('quiz:closed', 'host'));
    expect(sessionStorage.getItem('quiz.tv.jeton')).toBeNull();
    expect(sockets).toHaveLength(2);
    act(() => sockets.at(-1)!.fire('tv:code', { code: 'D3CN', ttl: 120_000 }));
    expect(screen.getByRole('status', { name: 'Code D 3 C N' })).toBeInTheDocument();
  });

  it('jeton refusé par le serveur (salle disparue) : nouveau code', () => {
    sessionStorage.setItem('quiz.tv.jeton', 'jeton-tv-0123456789abcdef');
    const { socket } = open();
    socket.active = false;
    act(() => socket.fire('connect_error', new Error('Cette télé n’est plus liée à une partie.')));
    expect(sessionStorage.getItem('quiz.tv.jeton')).toBeNull();
    expect(sockets).toHaveLength(2);
  });
});
