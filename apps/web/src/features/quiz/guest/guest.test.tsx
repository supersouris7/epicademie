import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { QuizSeatView, QuizSetup } from '@epicademie/shared';
import { sockets } from '../../../testing/fakeSocket.ts';
import { seatView } from '../fixtures.ts';
import { GuestApp } from './GuestApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../../testing/fakeSocket.ts')).socketModule);

beforeEach(() => {
  window.location.hash = '';
  sessionStorage.clear();
});
afterEach(() => {
  sockets.length = 0;
});

/** Le téléphone a rejoint une salle : connexion ouverte, vue reçue. */
async function arrive(code = 'BCDFG') {
  const user = userEvent.setup();
  render(<GuestApp />);
  await user.type(screen.getByLabelText('Code de la salle'), code);
  await user.click(screen.getByRole('button', { name: 'Rejoindre' }));
  const socket = sockets.at(-1)!;
  const show = (view: QuizSeatView) => act(() => socket.fire('quiz:seat', view));
  const sent = () => socket.emitted.map(([event, arg]) => (arg === undefined ? event : [event, arg]));
  return { socket, show, sent, user };
}

describe('Quiz TV : téléphone invité', () => {
  it('code : lettres seulement, 5 au plus, minuscules acceptées, rien n’est envoyé avant d’avoir les 5', async () => {
    const user = userEvent.setup();
    render(<GuestApp />);
    const button = screen.getByRole('button', { name: 'Rejoindre' });
    const input = screen.getByLabelText('Code de la salle');
    await user.type(input, 'bcd1');
    expect(input).toHaveValue('BCD');
    expect(button).toBeDisabled();
    await user.type(input, 'fgh');
    expect(input).toHaveValue('BCDFG');
    expect(button).toBeEnabled();
    expect(sockets).toHaveLength(0);
    await user.click(button);
    expect(sockets).toHaveLength(1);
    expect(sockets[0]?.guestAuth()).toEqual({ code: 'BCDFG', token: undefined });
  });

  it('le code du lien (/rejoindre#CODE) est déjà rempli', () => {
    window.location.hash = '#bcdfg';
    render(<GuestApp />);
    expect(screen.getByLabelText('Code de la salle')).toHaveValue('BCDFG');
  });

  it('un autre lien ouvert dans la même page remplace le code', () => {
    render(<GuestApp />);
    act(() => {
      window.location.hash = '#mnpqr';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(screen.getByLabelText('Code de la salle')).toHaveValue('MNPQR');
  });

  it('refus du serveur (salle complète) : message affiché, retour à la saisie du code', async () => {
    const { socket } = await arrive();
    act(() => {
      (socket as unknown as { active: boolean }).active = false;
      // `connect_error` : le serveur a refusé la connexion.
      socket.fire('connect_error', new Error('La salle est complète (10 joueurs).'));
    });
    expect(screen.getByRole('alert')).toHaveTextContent('La salle est complète (10 joueurs).');
    expect(screen.getByLabelText('Code de la salle')).toBeInTheDocument();
  });

  it('pseudo : suggestion, dé, forme vérifiée ; refusé par le serveur avec un message neutre puis accepté ; niveau en un toucher', async () => {
    const { socket, show, sent, user } = await arrive();
    show(seatView({ joined: false, me: { ...seatView().me, name: '', grade: null } }));
    const pseudo = screen.getByLabelText('Ton pseudo');
    expect((pseudo as HTMLInputElement).value.length).toBeGreaterThan(1);
    expect(screen.getByText(/pas ton vrai nom/)).toBeInTheDocument();
    // Dé : une autre suggestion ; portrait : un autre portrait.
    await user.click(screen.getByRole('button', { name: 'Proposer un autre pseudo' }));
    expect(screen.getByRole('button', { name: 'Continuer' })).toBeEnabled();
    // Forme : 5 chiffres, arobase, trop court.
    for (const bad of ['a', '12345', 'a@b']) {
      await user.clear(pseudo);
      await user.type(pseudo, bad);
      expect(screen.getByRole('button', { name: 'Continuer' })).toBeDisabled();
    }
    await user.clear(pseudo);
    await user.type(pseudo, 'M3rde');
    await user.click(screen.getByRole('button', { name: 'Continuer' }));
    expect(screen.getByRole('heading', { name: 'Quelle est ta classe ?' })).toBeInTheDocument();
    for (const g of ['CM1', 'CM2', '6e', '5e', '4e', '3e', 'Adulte']) {
      expect(screen.getByRole('button', { name: g })).toBeInTheDocument();
    }
    await user.click(screen.getByRole('button', { name: 'CM2' }));
    const [event, setup] = sent().at(-1) as [string, QuizSetup];
    expect(event).toBe('quiz:setup');
    expect(setup).toMatchObject({ pseudo: 'M3rde', grade: 'cm2' });
    expect(setup.avatar).toMatch(/^\d\d$/);
    // Refusé : le message s'affiche à l'écran du niveau, on revient au pseudo d'un toucher.
    act(() => socket.fire('quiz:refused', 'Ce pseudo n’est pas possible, essaie un autre.'));
    expect(screen.getByRole('alert')).toHaveTextContent('Ce pseudo n’est pas possible');
    await user.click(screen.getByRole('button', { name: 'Changer de pseudo' }));
    await user.clear(screen.getByLabelText('Ton pseudo'));
    await user.type(screen.getByLabelText('Ton pseudo'), 'Renard bleu');
    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
    await user.click(screen.getByRole('button', { name: 'Continuer' }));
    await user.click(screen.getByRole('button', { name: '3e' }));
    expect(sent().at(-1)).toEqual(['quiz:setup', expect.objectContaining({ pseudo: 'Renard bleu', grade: '3e' })]);
    show(seatView({ me: { ...seatView().me, name: 'Renard bleu', grade: '3e' } }));
    expect(screen.getByRole('heading', { name: 'Tu es dans la partie !' })).toBeInTheDocument();
    expect(screen.getByText('3e')).toBeInTheDocument();
  });

  it('jeton de place gardé en sessionStorage (ni cookie ni localStorage) et rejoué à la reconnexion', async () => {
    const { socket } = await arrive();
    act(() => socket.fire('quiz:joined', { seatId: 'seat-1', token: 'jeton-secret' }));
    expect(JSON.parse(sessionStorage.getItem('quiz.place') ?? '{}')).toEqual({ code: 'BCDFG', token: 'jeton-secret' });
    expect(localStorage.length).toBe(0);
    expect(document.cookie).toBe('');
    expect(socket.guestAuth()).toEqual({ code: 'BCDFG', token: 'jeton-secret' });
  });

  it('page rechargée : la place est retrouvée avec le jeton, sans ressaisie', () => {
    sessionStorage.setItem('quiz.place', JSON.stringify({ code: 'BCDFG', token: 'jeton-secret' }));
    render(<GuestApp />);
    expect(sockets).toHaveLength(1);
    expect(sockets[0]?.guestAuth()).toEqual({ code: 'BCDFG', token: 'jeton-secret' });
    expect(screen.queryByLabelText('Code de la salle')).not.toBeInTheDocument();
    act(() => sockets[0]?.fire('quiz:seat', seatView()));
    expect(screen.getByRole('heading', { name: 'Tu es dans la partie !' })).toBeInTheDocument();
  });

  it('équipes « chacun choisit » : équipes complètes grisées, choix envoyé', async () => {
    const { show, sent, user } = await arrive();
    show(
      seatView({
        mode: 'teams',
        me: { ...seatView().me, team: null },
        teamChoices: [
          { team: 'dragons', members: 2, full: true },
          { team: 'requins', members: 0, full: false },
        ],
      }),
    );
    expect(screen.getByRole('button', { name: /Dragons/ })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: /Requins/ }));
    await user.click(screen.getByRole('button', { name: 'Rejoindre l’équipe' }));
    expect(sent().at(-1)).toEqual(['quiz:setup', { team: 'requins' }]);
  });

  it('manette : 4 boutons (lettre, forme, couleur), une réponse envoyée avec le numéro de la question', async () => {
    const { show, sent, user } = await arrive();
    show(
      seatView({
        phase: 'question',
        active: true,
        target: 'cm2',
        choices: 4,
        clock: { index: 4, total: 12, remaining: 15_000, duration: 20_000 },
      }),
    );
    const buttons = screen.getAllByRole('button', { name: /^Réponse [ABCD]/ });
    expect(buttons.map((b) => b.textContent)).toEqual(['▲A', '◆B', '●C', '■D']);
    // Ni l'énoncé ni les réponses : tout est sur la télé.
    expect(screen.getByText(/La question est sur la télé/)).toBeInTheDocument();
    await user.click(buttons[2]!);
    expect(sent().at(-1)).toEqual(['quiz:answer', { index: 4, choice: 2 }]);
    show(
      seatView({
        phase: 'question',
        active: true,
        answered: true,
        answer: 2,
        choices: 0,
        clock: { index: 4, total: 12, remaining: 9000, duration: 20_000 },
      }),
    );
    expect(screen.getByRole('heading', { name: 'Réponse C envoyée' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Réponse/ })).not.toBeInTheDocument();
  });

  it('manette : autant de boutons que de réponses proposées (2 à 4)', async () => {
    const { show } = await arrive();
    show(
      seatView({
        phase: 'question',
        active: true,
        choices: 3,
        clock: { index: 1, total: 6, remaining: 15_000, duration: 20_000 },
      }),
    );
    const buttons = screen.getAllByRole('button', { name: /^Réponse [ABCD]/ });
    expect(buttons.map((b) => b.textContent)).toEqual(['▲A', '◆B', '●C']);
  });

  it('libellés des réponses : seulement à la demande du joueur', async () => {
    const { show, sent, user } = await arrive();
    const clock = { index: 1, total: 6, remaining: 15_000, duration: 20_000 };
    show(seatView({ phase: 'question', active: true, choices: 4, clock }));
    await user.click(screen.getByLabelText('Voir les réponses sur mon téléphone'));
    expect(sent().at(-1)).toEqual(['quiz:setup', { labels: true }]);
    show(
      seatView({
        phase: 'question',
        active: true,
        choices: 4,
        labels: true,
        options: ['{1/2}', '0,5', '2', '**3**'],
        clock,
      }),
    );
    expect(screen.getByRole('button', { name: 'Réponse A : 1/2' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Réponse D : 3' })).toBeInTheDocument();
  });

  it('un autre niveau joue : « C’est au tour des CM2 ! », sans manette', async () => {
    const { show } = await arrive();
    const clock = { index: 1, total: 6, remaining: 15_000, duration: 20_000 };
    show(seatView({ phase: 'announce', active: false, target: 'cm2', clock }));
    expect(screen.getByRole('heading', { name: 'C’est au tour des CM2 !' })).toBeInTheDocument();
    show(seatView({ phase: 'question', active: false, target: 'adulte', clock }));
    expect(screen.getByRole('heading', { name: 'C’est au tour des adultes !' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Réponse/ })).not.toBeInTheDocument();
  });

  it('résultat : « Bonne réponse ! +820 » avec sa place, ou « Pas cette fois… c’était B » sans la couleur seule', async () => {
    const { show } = await arrive();
    const clock = { index: 2, total: 6, remaining: 5000, duration: 6000 };
    show(
      seatView({
        phase: 'reveal',
        clock,
        answer: 1,
        streak: 3,
        result: { correct: true, points: 820, right: 1 },
        rank: { position: 2, of: 5 },
      }),
    );
    expect(screen.getByRole('heading', { name: 'Bonne réponse !' })).toBeInTheDocument();
    expect(screen.getByText('+820')).toBeInTheDocument();
    expect(screen.getByText('Tu es 2e sur 5')).toBeInTheDocument();
    expect(screen.getByText(/3 bonnes réponses d’affilée/)).toBeInTheDocument();
    show(
      seatView({
        phase: 'reveal',
        clock,
        answer: 0,
        result: { correct: false, points: 0, right: 1 },
        rank: { position: 1, of: 5 },
      }),
    );
    expect(screen.getByRole('heading', { name: 'Pas cette fois…' })).toBeInTheDocument();
    expect(screen.getByText(/C’était/)).toHaveTextContent('B ◆');
  });

  it('fin : sa place et son score, rien à créer ni à acheter ; fermeture : tout est effacé', async () => {
    const { socket, show } = await arrive();
    act(() => socket.fire('quiz:joined', { seatId: 'seat-1', token: 'jeton-secret' }));
    show(seatView({ phase: 'over', score: 4200, rank: { position: 1, of: 4 }, awards: ['fastest'] }));
    expect(screen.getByRole('heading', { name: 'Champion !' })).toBeInTheDocument();
    expect(screen.getByText('4200 pts')).toBeInTheDocument();
    expect(screen.getByText(/Merci d’avoir joué/)).toBeInTheDocument();
    act(() => socket.fire('quiz:closed', 'host'));
    expect(screen.getByRole('heading', { name: 'À bientôt !' })).toBeInTheDocument();
    expect(sessionStorage.getItem('quiz.place')).toBeNull();
    expect(socket.disconnected).toBe(true);
  });

  it('retiré par l’hôte : message clair, jeton effacé', async () => {
    const { socket, show } = await arrive();
    show(seatView());
    act(() => socket.fire('quiz:closed', 'kicked'));
    expect(screen.getByText(/L’hôte t’a retiré/)).toBeInTheDocument();
  });

  it('quitter : la place est libérée aussitôt', async () => {
    const { show, sent, user } = await arrive();
    show(seatView());
    await user.click(screen.getByRole('button', { name: 'Quitter la partie' }));
    expect(sent().at(-1)).toBe('quiz:leave');
    expect(screen.getByRole('heading', { name: 'À bientôt !' })).toBeInTheDocument();
  });

  it('partie déjà lancée : « Partie en cours »', async () => {
    const { show } = await arrive();
    show(seatView({ joined: false, phase: 'announce', me: { ...seatView().me, name: '', grade: null } }));
    expect(screen.getByRole('heading', { name: 'Partie en cours' })).toBeInTheDocument();
  });
});

describe('Quiz TV : page /rejoindre', () => {
  const dir = join(import.meta.dirname);
  const files = [
    ...readdirSync(dir)
      .filter((f) => /\.(ts|tsx)$/.test(f) && !f.endsWith('.test.tsx'))
      .map((f) => join(dir, f)),
    join(dir, '../../../rejoindre-main.tsx'),
    join(dir, '../../../../rejoindre.html'),
    join(dir, '../common.ts'),
  ];

  it('aucun lien « Créer un compte » ni inscription', () => {
    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      expect(text, file).not.toMatch(/Créer un compte|S’inscrire|\/inscription|\/connexion/i);
      expect(text, file).not.toMatch(/<a[\s>]|<Link[\s>]/);
    }
  });

  it('aucun appel à un service extérieur : ni adresse absolue, ni requête HTTP, ni police ou statistique distante', () => {
    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      expect(text, file).not.toMatch(/https?:\/\/|fetch\(|XMLHttpRequest|sendBeacon|googleapis|gstatic|cdn\./);
    }
  });

  it('page légère : ne charge ni le jeu, ni son routeur, ni ses requêtes', () => {
    for (const file of files.filter((f) => f.endsWith('.tsx') || f.endsWith('.ts'))) {
      const text = readFileSync(file, 'utf8');
      expect(text, file).not.toMatch(
        /from '(react-router|@tanstack\/react-query|\.\.\/\.\.\/app|\.\.\/\.\.\/shared\/api|.*GameApp)/,
      );
    }
  });
});
