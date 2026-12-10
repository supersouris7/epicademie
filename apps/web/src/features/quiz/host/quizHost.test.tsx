import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { chaptersOf, generate } from '@epicademie/content';
import type { QuizHostView } from '@epicademie/shared';
import { sockets } from '../../../testing/fakeSocket.ts';
import { CONFIG, hostView, player } from '../fixtures.ts';
import { QuizHost } from './QuizHost.tsx';

vi.mock('socket.io-client', async () => (await import('../../../testing/fakeSocket.ts')).socketModule);

afterEach(() => {
  sockets.length = 0;
  localStorage.clear();
});

/** Écran ouvert, connecté : il a demandé sa salle et reçoit la vue du serveur. */
function open() {
  render(
    <Suspense fallback={null}>
      <QuizHost />
    </Suspense>,
  );
  const socket = sockets.at(-1)!;
  act(() => socket.fire('connect'));
  const show = (view: QuizHostView) => act(() => socket.fire('quiz:host', view));
  const sent = () => socket.emitted.map(([event, arg]) => (arg === undefined ? event : [event, arg]));
  return { socket, show, sent, user: userEvent.setup() };
}

/** Une question de maths en QCM à 4 réponses, comme celles que le serveur tire. */
function quizRef() {
  for (const chapter of chaptersOf('maths', 'cm2')) {
    for (const skill of chapter.skills) {
      const q = generate(skill.id, 2, 41);
      if (q.answer.kind === 'choice' && q.answer.options.length === 4)
        return { skillId: skill.id, level: 2 as const, seed: 41 };
    }
  }
  throw new Error('aucun QCM de maths');
}

const two = [player('Zoé', 'cm2'), player('Léonard', 'adulte')];

describe('Quiz TV : écran de la famille', () => {
  it('s’identifie comme écran de la famille, ouvre sa salle et rejoue les réglages de la dernière partie', () => {
    localStorage.setItem('epicademie.quiz.config', JSON.stringify({ ...CONFIG, pace: 'rapide', questions: 15 }));
    const { socket, show, sent } = open();
    expect(socket.auth).toEqual({ tv: true });
    expect(sent()).toEqual([['quiz:open', { screen: true }]]);
    show(hostView());
    expect(sent()).toContainEqual(['quiz:configure', { ...CONFIG, pace: 'rapide', questions: 15 }]);
  });

  it('salon : réglages, QR code local, code en grosses lettres, joueurs et niveaux, tout sur un écran', () => {
    const { show } = open();
    show(hostView({ players: two, seats: 2, levels: ['cm2', 'adulte'] }));
    const settings = screen.getByRole('region', { name: 'Réglages' });
    expect(within(settings).getByRole('button', { name: /Maths/ })).toHaveAttribute('aria-pressed', 'true');
    expect(within(settings).getByRole('button', { name: /Anglais/ })).toHaveAttribute('aria-pressed', 'false');
    expect(within(settings).getByRole('button', { name: 'Normal' })).toHaveAttribute('aria-pressed', 'true');
    // Plus de réglage de niveau : chaque joueur choisit le sien.
    expect(within(settings).queryByText(/^Niveau$/i)).not.toBeInTheDocument();
    const join = screen.getByRole('region', { name: 'Rejoindre' });
    expect(within(join).getByLabelText('Code B C D F G')).toHaveTextContent('BCDFG');
    const qr = within(join).getByRole('img', { name: /QR code/ });
    expect(qr.querySelector('path')?.getAttribute('d')?.length).toBeGreaterThan(200);
    expect(within(join).getByText(/\/rejoindre$/)).toBeInTheDocument();
    const players = screen.getByRole('region', { name: 'Joueurs' });
    expect(within(players).getByText('Zoé')).toBeInTheDocument();
    expect(within(players).getByText('Adulte')).toBeInTheDocument();
    expect(within(players).getByText('2 / 10')).toBeInTheDocument();
    // 10 questions, 2 niveaux : multiple exact, rien à arrondir ; 3 niveaux : 12.
    expect(screen.getByText(/Niveaux : CM2 · Adulte · 10 questions/)).toBeInTheDocument();
  });

  it('le total est arrondi au multiple supérieur et expliqué avant le lancement', () => {
    const { show } = open();
    show(hostView({ players: [...two, player('Sam', '3e')], seats: 3, levels: ['cm2', '3e', 'adulte'] }));
    expect(screen.getByText(/12 questions \(4 par niveau\)/)).toBeInTheDocument();
  });

  it('réglages envoyés au serveur : matières (3 au plus), questions, rythme, mode, équipes', async () => {
    const { show, sent, user } = open();
    show(hostView());
    await user.click(screen.getByRole('button', { name: /Anglais/ }));
    expect(sent()).toContainEqual(['quiz:configure', { subjects: ['maths', 'histoire', 'anglais'] }]);
    // 3 matières déjà choisies : une 4e n'est pas ajoutée.
    show(hostView({ config: { ...CONFIG, subjects: ['maths', 'histoire', 'anglais'] } }));
    await user.click(screen.getByRole('button', { name: /Géographie/ }));
    expect(sent().filter((m) => Array.isArray(m) && 'subjects' in (m[1] as object))).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'Toutes' }));
    const [event, all] = sent().at(-1) as [string, { subjects: string[] }];
    expect(event).toBe('quiz:configure');
    expect(all.subjects).toEqual(expect.arrayContaining(['maths', 'geographie']));
    await user.click(screen.getByRole('button', { name: '15' }));
    await user.click(screen.getByRole('button', { name: 'Rapide' }));
    await user.click(screen.getByRole('button', { name: 'Équipes' }));
    expect(sent().slice(-3)).toEqual([
      ['quiz:configure', { questions: 15 }],
      ['quiz:configure', { pace: 'rapide' }],
      ['quiz:configure', { mode: 'teams' }],
    ]);
  });

  it('lancement : inactif à moins de 2 joueurs (et dit pourquoi), actif ensuite', async () => {
    const { show, sent, user } = open();
    show(hostView({ players: [player('Zoé', 'cm2')], seats: 1, levels: ['cm2'] }));
    const launch = screen.getByRole('button', { name: /Lancer la partie/ });
    expect(launch).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent('Il faut au moins 2 joueurs pour lancer');
    show(hostView({ players: two, seats: 2, levels: ['cm2', 'adulte'] }));
    expect(launch).toBeEnabled();
    await user.click(launch);
    expect(sent().at(-1)).toBe('quiz:start');
  });

  it('équipes : lancement refusé avec une équipe vide ou un joueur sans équipe ; déplacer d’un clic', async () => {
    const { show, sent, user } = open();
    const teams = { ...CONFIG, mode: 'teams' as const, teams: 3 as const };
    const members = [player('Zoé', 'cm2', { team: 'dragons' }), player('Léonard', 'adulte', { team: 'requins' })];
    show(hostView({ config: teams, players: members, seats: 2, levels: ['cm2', 'adulte'] }));
    expect(screen.getByRole('button', { name: /Lancer la partie/ })).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent('L’équipe Lézards est vide');
    show(
      hostView({
        config: teams,
        players: [...members, player('Sam', '5e')],
        seats: 3,
        levels: ['cm2', '5e', 'adulte'],
      }),
    );
    expect(screen.getByRole('status')).toHaveTextContent('Un joueur choisit encore son équipe…');
    await user.click(screen.getByRole('button', { name: /Zoé/ }));
    expect(sent().at(-1)).toEqual(['quiz:move', { seatId: members[0]?.seatId }]);
  });

  it('retirer un joueur', async () => {
    const { show, sent, user } = open();
    show(hostView({ players: two, seats: 2, levels: ['cm2', 'adulte'] }));
    await user.click(screen.getByRole('button', { name: 'Retirer Zoé' }));
    expect(sent().at(-1)).toEqual(['quiz:kick', { seatId: two[0]?.seatId }]);
  });

  it('refus du serveur affiché à l’hôte', () => {
    const { socket, show } = open();
    show(hostView({ players: two, seats: 2, levels: ['cm2', 'adulte'] }));
    act(() => socket.fire('quiz:refused', 'Pas assez de questions dans ces matières : choisis-en d’autres.'));
    expect(screen.getByRole('status')).toHaveTextContent('Pas assez de questions');
  });
});

describe('Quiz TV : déroulé de la partie', () => {
  const playing = (extra: Partial<QuizHostView>): QuizHostView =>
    hostView({
      players: [player('Zoé', 'cm2'), player('Léonard', 'adulte')],
      seats: 2,
      levels: ['cm2', 'adulte'],
      total: 10,
      ...extra,
    });
  const clock = { index: 3, total: 10, remaining: 12_000, duration: 20_000 };

  it('annonce en grand le niveau qui joue : « Aux CM2 de jouer ! », « Aux adultes de jouer ! »', () => {
    const { show } = open();
    show(playing({ phase: 'announce', target: 'cm2', subject: 'maths', clock }));
    expect(screen.getByRole('heading', { name: 'Aux CM2 de jouer !' })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Joueurs CM2' })).toHaveTextContent('Zoé');
    expect(screen.getByRole('list', { name: 'Joueurs CM2' })).not.toHaveTextContent('Léonard');
    show(playing({ phase: 'announce', target: 'adulte', subject: 'maths', clock }));
    expect(screen.getByRole('heading', { name: 'Aux adultes de jouer !' })).toBeInTheDocument();
  });

  it('question : énoncé, quatre réponses avec lettre et forme, compte à rebours, qui a répondu', async () => {
    const { show } = open();
    const ref = quizRef();
    show(
      playing({
        phase: 'question',
        target: 'cm2',
        subject: 'maths',
        clock,
        question: ref,
        players: [player('Zoé', 'cm2', { answered: true }), player('Léonard', 'adulte'), player('Sam', 'cm2')],
      }),
    );
    expect(await screen.findByText('Question 3 / 10')).toBeInTheDocument();
    expect(screen.getByText(/Maths · CM2/)).toBeInTheDocument();
    expect(screen.getByRole('timer')).toHaveAccessibleName('12 secondes');
    const answers = screen.getAllByRole('listitem').filter((li) => /^[▲◆●■]/.test(li.textContent));
    expect(answers).toHaveLength(4);
    expect(answers.map((li) => li.textContent.slice(0, 2))).toEqual(['▲A', '◆B', '●C', '■D']);
    // Seuls les joueurs du niveau visé répondent : 1 sur 2.
    expect(screen.getByText('1 / 2 ont répondu')).toBeInTheDocument();
    // L'écran ne montre la bonne réponse qu'à la révélation.
    expect(screen.queryByText(/^Réponse [ABCD] !$/)).not.toBeInTheDocument();
  });

  it('révélation : bonne réponse, joueurs par réponse, explication courte', async () => {
    const { show } = open();
    const ref = quizRef();
    show(
      playing({
        phase: 'reveal',
        target: 'cm2',
        subject: 'maths',
        clock: { ...clock, duration: 6000, remaining: 5000 },
        question: ref,
        reveal: { correct: 1, counts: [0, 3, 1, 0], explanation: 'On calcule d’abord la parenthèse.' },
      }),
    );
    expect(await screen.findByText('Réponse B !')).toBeInTheDocument();
    expect(screen.getByText('On calcule d’abord la parenthèse.')).toBeInTheDocument();
    expect(screen.getByText('3', { selector: 'span' })).toBeInTheDocument();
  });

  it('classement : places, points gagnés, points ; équipes : moyenne par joueur', () => {
    const { show } = open();
    const players = [
      player('Léonard', 'adulte', { score: 1500, gain: 500, previousRank: 2 }),
      player('Zoé', 'cm2', { score: 1200, gain: 0, previousRank: 1 }),
    ];
    show(playing({ phase: 'ranking', clock, players }));
    const rows = within(screen.getByRole('list', { name: 'Classement' })).getAllByRole('listitem');
    expect(rows[0]).toHaveTextContent('Léonard');
    expect(rows[0]).toHaveTextContent('+500');
    expect(rows[1]).toHaveTextContent('Zoé');
    const teams = [
      { team: 'dragons' as const, score: 900, previousScore: 700, members: [players[1]?.seatId ?? ''] },
      { team: 'requins' as const, score: 1100, previousScore: 600, members: [players[0]?.seatId ?? ''] },
    ];
    show(playing({ phase: 'ranking', clock, players, teams, config: { ...CONFIG, mode: 'teams' } }));
    const board = screen.getByRole('list', { name: 'Classement des équipes' });
    expect(within(board).getAllByRole('listitem')[0]).toHaveTextContent('Requins');
    expect(board).toHaveTextContent('moyenne par joueur');
  });

  it('podium : vainqueur, mentions, rejouer et terminer', async () => {
    const { show, sent, user } = open();
    const players = [player('Léonard', 'adulte', { score: 5000 }), player('Zoé', 'cm2', { score: 4000 })];
    show(
      playing({
        phase: 'over',
        players,
        highlights: [
          { award: 'fastest', seatId: players[1]?.seatId ?? '', value: 1250 },
          { award: 'streak', seatId: players[0]?.seatId ?? '', value: 4 },
        ],
      }),
    );
    expect(screen.getByRole('heading', { name: 'Bravo Léonard !' })).toBeInTheDocument();
    expect(screen.getByText(/Éclair/)).toHaveTextContent('Zoé');
    expect(screen.getByText(/Éclair/)).toHaveTextContent('1,3 s');
    expect(screen.getByText(/Série/)).toHaveTextContent('4 d’affilée');
    await user.click(screen.getByRole('button', { name: 'Rejouer' }));
    await user.click(screen.getByRole('button', { name: 'Terminer' }));
    expect(sent().slice(-2)).toEqual(['quiz:replay', 'quiz:close']);
  });

  it('pause : l’écran la montre et propose de reprendre', async () => {
    const { show, sent, user } = open();
    show(playing({ phase: 'announce', target: 'cm2', clock, paused: true }));
    await user.click(screen.getByRole('button', { name: 'Reprendre' }));
    expect(sent().at(-1)).toEqual(['quiz:pause', { paused: false }]);
  });

  it('salle fermée : tout est effacé, on peut en ouvrir une nouvelle', async () => {
    const { socket, show, sent, user } = open();
    show(playing({ phase: 'over' }));
    act(() => socket.fire('quiz:closed', 'host'));
    expect(screen.getByRole('heading', { name: 'Partie terminée' })).toBeInTheDocument();
    expect(screen.getByText(/Rien n’a été enregistré/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Nouvelle partie' }));
    expect(sent().at(-1)).toEqual(['quiz:open', { screen: true }]);
  });
});
