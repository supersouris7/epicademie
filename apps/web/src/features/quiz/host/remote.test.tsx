import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sockets } from '../../../testing/fakeSocket.ts';
import { hostView, player, seatView } from '../fixtures.ts';
import { Remote } from './Remote.tsx';

vi.mock('socket.io-client', async () => (await import('../../../testing/fakeSocket.ts')).socketModule);

beforeEach(() => sessionStorage.clear());
afterEach(() => {
  sockets.length = 0;
  sessionStorage.clear();
});

const two = [player('Zoé', 'cm2'), player('Léonard', 'adulte')];

function open() {
  render(<Remote label="Léa" back={() => undefined} />);
  const host = sockets.at(-1)!;
  act(() => host.fire('connect'));
  const sent = () => host.emitted.map(([event, arg]) => (arg === undefined ? event : [event, arg]));
  return { host, sent, user: userEvent.setup() };
}

describe('Quiz TV : le téléphone de l’hôte, télécommande', () => {
  it('saisie du code de la télé (4 caractères, minuscules tolérées), envoyé avec le libellé de l’hôte', async () => {
    const { host, sent, user } = open();
    expect(host.auth).toEqual({ tv: true });
    act(() => host.fire('quiz:host', hostView()));
    const button = screen.getByRole('button', { name: 'Afficher sur la TV' });
    expect(button).toBeDisabled();
    await user.type(screen.getByLabelText('Code de la télé'), 'k4-pm9');
    expect(screen.getByLabelText('Code de la télé')).toHaveValue('K4PM');
    await user.click(button);
    expect(sent()).toContainEqual(['tv:pair', { code: 'K4PM', label: 'Léa' }]);
    act(() => host.fire('quiz:refused', 'Ce code ne marche pas : regarde la télé, il change toutes les 2 minutes.'));
    expect(screen.getByRole('alert')).toHaveTextContent('Ce code ne marche pas');
  });

  it('télé connectée : règles, joueurs retirés ou changés d’équipe, lancement, tout depuis le téléphone', async () => {
    const { host, sent, user } = open();
    act(() => host.fire('quiz:host', hostView({ players: [player('Zoé', 'cm2')], seats: 1, levels: ['cm2'] })));
    act(() => host.fire('tv:screens', 1));
    expect(screen.getByRole('heading', { name: /Télécommande/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Anglais/ }));
    await user.click(screen.getByRole('button', { name: '15' }));
    await user.click(screen.getByRole('button', { name: 'Rapide' }));
    expect(sent().slice(-3)).toEqual([
      ['quiz:configure', { subjects: ['maths', 'histoire', 'anglais'] }],
      ['quiz:configure', { questions: 15 }],
      ['quiz:configure', { pace: 'rapide' }],
    ]);
    // Un seul joueur : lancement impossible, motif affiché.
    expect(screen.getByRole('button', { name: 'Lancer la partie' })).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent('Il faut au moins 2 joueurs');
    act(() =>
      host.fire(
        'quiz:host',
        hostView({
          players: [player('Zoé', 'cm2', { team: 'dragons' }), player('Léonard', 'adulte', { team: 'requins' })],
          seats: 2,
          levels: ['cm2', 'adulte'],
          config: { ...hostView().config, mode: 'teams' },
        }),
      ),
    );
    await user.click(screen.getByRole('button', { name: 'Changer Zoé d’équipe' }));
    await user.click(screen.getByRole('button', { name: 'Retirer Léonard' }));
    expect(sent().slice(-2)).toEqual([
      ['quiz:move', { seatId: expect.any(String) as string }],
      ['quiz:kick', { seatId: expect.any(String) as string }],
    ]);
    await user.click(screen.getByRole('button', { name: 'Lancer la partie' }));
    expect(sent().at(-1)).toBe('quiz:start');
  });

  it('en partie : pause, reprise, quitter avec confirmation ; en fin : rejouer ou terminer', async () => {
    const { host, sent, user } = open();
    act(() => host.fire('tv:screens', 1));
    act(() =>
      host.fire(
        'quiz:host',
        hostView({
          phase: 'question',
          players: two,
          seats: 2,
          clock: { index: 2, total: 10, remaining: 9000, duration: 20000 },
        }),
      ),
    );
    expect(screen.getByText('Question 2 / 10')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Pause' }));
    expect(sent().at(-1)).toEqual(['quiz:pause', { paused: true }]);
    await user.click(screen.getByRole('button', { name: 'Quitter la partie' }));
    expect(sent().at(-1)).toEqual(['quiz:pause', { paused: true }]);
    await user.click(screen.getByRole('button', { name: 'Oui, arrêter la partie' }));
    expect(sent().at(-1)).toBe('quiz:close');
    act(() => host.fire('quiz:host', hostView({ phase: 'over', players: two, seats: 2 })));
    await user.click(screen.getByRole('button', { name: 'Rejouer' }));
    expect(sent().at(-1)).toBe('quiz:replay');
  });

  it('« Je joue aussi » : une place d’invité sur la même salle, pseudo = prénom du profil modifiable, bascule manette / télécommande', async () => {
    const { host, user } = open();
    act(() => host.fire('quiz:host', hostView({ code: 'BCDFG' })));
    act(() => host.fire('tv:screens', 1));
    await user.click(screen.getByRole('button', { name: 'Je joue aussi' }));
    expect(host.emitted.map(([e]) => e)).toContain('quiz:plays');
    const guest = sockets.at(-1)!;
    expect(guest).not.toBe(host);
    expect(guest.guestAuth()).toEqual({ code: 'BCDFG', token: undefined });
    act(() =>
      guest.fire(
        'quiz:seat',
        seatView({ joined: false, me: { seatId: 's', name: '', avatar: '05', grade: null, team: null } }),
      ),
    );
    expect(screen.getByLabelText('Ton pseudo')).toHaveValue('Léa');
    // Bascule : la télécommande reste à un toucher.
    await user.click(screen.getByRole('button', { name: 'Télécommande' }));
    expect(screen.getByRole('button', { name: 'Lancer la partie' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Je joue aussi' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ma manette' }));
    expect(screen.getByLabelText('Ton pseudo')).toBeVisible();
  });

  it('salle fermée : rien n’est conservé, nouvelle partie proposée', async () => {
    const { host, sent, user } = open();
    act(() => host.fire('quiz:host', hostView()));
    act(() => host.fire('tv:screens', 1));
    act(() => host.fire('quiz:closed', 'host'));
    await user.click(screen.getByRole('button', { name: 'Nouvelle partie' }));
    expect(sent().at(-1)).toEqual(['quiz:open', { screen: false }]);
  });
});
