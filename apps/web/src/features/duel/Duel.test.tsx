import { act, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { chaptersOf, generate } from '@epicademie/content';
import type { HeroId, SkillProgress, SubjectId } from '@epicademie/shared';
import {
  DUEL_CHAT_MESSAGES,
  DUEL_LOCKED_MESSAGE,
  DUEL_OPEN_COOLDOWN_MS,
  MATCH_GRACE_MS,
  type DuelOpenGame,
  type DuelView,
  type OnlinePlayer,
} from '@epicademie/shared';
import { makeProfile } from '../../testing/fakeApi.ts';
import { sockets } from '../../testing/fakeSocket.ts';
import { renderApp } from '../../testing/renderApp.tsx';
import * as sound from '../../shared/lib/sound.ts';
import { useDuel } from './store.ts';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

/** Duel vu par Léa ; le serveur temps réel est simulé par la fausse connexion. */
const me = makeProfile();
const tom: OnlinePlayer = {
  id: '22222222-2222-4222-8222-222222222222',
  name: 'Tom',
  hero: 'alex',
  avatar: { style: 'portrait', seed: '07' },
  busy: false,
};
const socket = () => {
  const s = sockets.at(-1);
  if (!s) throw new Error('pas de connexion');
  return s;
};
const serverSays = (event: string, arg?: unknown) => {
  act(() => {
    socket().fire(event, arg);
  });
};
const emitted = (event: string) =>
  socket()
    .emitted.filter(([e]) => e === event)
    .map(([, arg]) => arg);

const game = (host: OnlinePlayer = tom): DuelOpenGame => ({
  id: `g-${host.id}`,
  host: { id: host.id, name: host.name, hero: host.hero },
  mine: false,
});
const skillId = chaptersOf('maths', '5e')[0]?.skills[0]?.id ?? '';
const fighter = (p: { id: string; name: string; hero: HeroId }) => ({
  id: p.id,
  name: p.name,
  hero: p.hero,
  lives: 5,
  shield: false,
  roundsWon: 0,
  away: false,
});
const duel = (over: Partial<DuelView> = {}): DuelView => ({
  id: 'd1',
  subjects: ['maths'],
  phase: 'playing',
  you: fighter(me),
  opponent: fighter(tom),
  round: 1,
  deadline: Date.now() + 150_000,
  question: { skillId, level: 1, seed: 7, seq: 1, deadline: Date.now() + 30_000 },
  answered: false,
  host: true,
  ready: null,
  lastShot: null,
  roundWinner: null,
  end: null,
  winner: null,
  summary: null,
  rematch: null,
  ...over,
});
const over = (changes: Partial<DuelView> = {}) =>
  duel({
    phase: 'over',
    deadline: null,
    question: null,
    end: 'match',
    winner: 'you',
    summary: { hits: 9, shields: 2, correct: 11 },
    rematch: { deadline: Date.now() + 60_000, you: false, opponent: false },
    ...changes,
  });

/** Aucun mot qui décourage, nulle part à l'écran (textes et étiquettes). */
const expectCoachTone = () => expect(document.body.innerHTML).not.toMatch(/perdu|défaite/i);

/** Cinq notions médaillées (bronze) d'une matière : de quoi la débloquer. */
const bronze = (subject: SubjectId): SkillProgress[] =>
  chaptersOf(subject)
    .flatMap((c) => c.skills.map((s) => s.id))
    .slice(0, 5)
    .map((id) => ({
      skillId: id,
      stage: 3,
      due: null,
      lastPracticed: null,
      attempts: 5,
      correct: 5,
      recent: [true],
      maintained: 0,
      best: 3,
    }));

async function open(options: Parameters<typeof renderApp>[1] = {}) {
  const app = renderApp('/arene', { skills: bronze('maths'), ...options });
  await screen.findByRole('heading', { name: 'Duel' });
  return app;
}

afterEach(() => vi.useRealTimers());

describe('duel : préparation', () => {
  it('on y accède depuis les Duels', async () => {
    const { user } = renderApp('/hub', { skills: bronze('maths') });
    await user.click(await screen.findByRole('button', { name: /Duels/ }));
    expect(await screen.findByRole('heading', { name: 'Duel' })).toBeInTheDocument();
    expect(await screen.findByText(/Aucune partie pour l’instant/)).toBeInTheDocument();
  });

  it('rejoindre une partie : seul l’identifiant part, le serveur prend les matières de mon profil', async () => {
    const { user } = await open({
      skills: [...bronze('maths'), ...bronze('sciences')],
      profiles: [{ ...me, duelSubjects: ['maths', 'histoire'] }],
    });
    serverSays('duel:games', [game(), { ...game(), id: 'g2', host: { ...game().host, id: 'zoe', name: 'Zoé' } }]);
    const list = screen.getByRole('list', { name: 'Parties en attente' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: 'Rejoindre Tom' }));
    expect(emitted('duel:join')).toEqual([{ duelId: `g-${tom.id}` }]);
    expectCoachTone();
  });

  it('créer une partie : la matière choisie part, la liste montre ma partie annulable', async () => {
    const { user } = await open({ skills: [...bronze('maths'), ...bronze('sciences')] });
    // Sans matière choisie, la création est bloquée.
    expect(await screen.findByRole('button', { name: 'Crée une partie' })).toBeDisabled();
    await user.click(await screen.findByRole('button', { name: 'Maths' }));
    await user.click(screen.getByRole('button', { name: 'Crée une partie' }));
    expect(emitted('duel:create')).toEqual([{ subjects: ['maths'] }]);
    serverSays('duel:games', [{ id: 'g-moi', host: { id: me.id, name: me.name, hero: tom.hero }, mine: true }]);
    expect(screen.getByText(/Ta partie est ouverte/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Crée une partie' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Rejoindre/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Annuler ma partie' }));
    expect(emitted('duel:leave')).toHaveLength(1);
  });

  it('choisir Anglais affiche les chapitres d’anglais ; la partie part en anglais', async () => {
    const { user } = await open({ skills: bronze('anglais') });
    // Toutes les matières sont publiées : plus de tuile « à venir » (on attend le picker via Maths).
    await screen.findByRole('button', { name: 'Maths' });
    expect(screen.queryByRole('button', { name: 'Français, à venir' })).not.toBeInTheDocument();
    expect(screen.queryByText('À venir')).not.toBeInTheDocument();
    // Les trois étapes : matière choisie, puis classe, puis chapitres d'anglais (classe du profil : 5e).
    await user.click(screen.getByRole('button', { name: 'Anglais' }));
    expect(await screen.findByRole('heading', { name: '2. La classe' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '3. Le chapitre' })).toBeInTheDocument();
    for (const c of chaptersOf('anglais', '5e').slice(0, 3)) {
      expect(screen.getByText(c.title)).toBeInTheDocument();
    }
    await user.click(screen.getByRole('button', { name: 'Crée une partie' }));
    expect(emitted('duel:create')).toEqual([{ subjects: ['anglais'] }]);
  });

  it('une matière disponible mais jamais entraînée explique au lieu de créer', async () => {
    const { user } = await open({ skills: bronze('maths') });
    await user.click(await screen.findByRole('button', { name: 'Histoire' }));
    expect(await screen.findByText(/entraîne-toi d’abord/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Crée une partie' })).toBeDisabled();
    expect(emitted('duel:create')).toEqual([]);
  });

  it('aucune matière active : « pas encore », chemin vers l’Entraînement, création et jonction impossibles', async () => {
    await open({ skills: [] });
    serverSays('duel:games', [game()]);
    expect(await screen.findByText(/Pas encore ! Gagne 5 médailles/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'M’entraîner' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Crée une partie' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Rejoindre Tom' })).toBeDisabled();
  });

  it('refus : le message neutre du serveur, puis un délai avant la création suivante', async () => {
    const { user } = await open({ fakeTimers: true });
    await user.click(await screen.findByRole('button', { name: 'Maths' }));
    await user.click(screen.getByRole('button', { name: 'Crée une partie' }));
    serverSays('duel:locked', { to: tom.id, message: DUEL_LOCKED_MESSAGE });
    expect(DUEL_LOCKED_MESSAGE).toBe('Pas de matière en commun avec ce joueur pour l’instant.');
    expect(screen.getByRole('status')).toHaveTextContent(DUEL_LOCKED_MESSAGE);
    expect(screen.getByRole('button', { name: 'Crée une partie' })).toBeDisabled();
    await act(() => vi.advanceTimersByTimeAsync(DUEL_OPEN_COOLDOWN_MS + 500));
    expect(screen.getByRole('button', { name: 'Crée une partie' })).toBeEnabled();
  });

  it('aucune zone de saisie libre, nulle part dans le Duel (salon compris)', async () => {
    await open();
    serverSays('duel:games', [game()]);
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    for (const view of [
      duel({ phase: 'lobby', question: null, ready: { you: false, opponent: false } }),
      duel({ phase: 'round-over' }),
      over(),
    ]) {
      serverSays('duel', view);
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    }
  });
});

describe('duel : salon', () => {
  const salon = (ready = { you: false, opponent: false }, changes: Partial<DuelView> = {}) =>
    duel({ phase: 'lobby', question: null, deadline: null, subjects: [], ready, ...changes });

  it('les deux joueurs, « Prêt » : se déclarer prêt, puis se raviser ; l’autre prêt est annoncé', async () => {
    const { user } = await open();
    serverSays('duel', salon());
    expect(screen.getByRole('heading', { name: 'Duel · salon' })).toBeInTheDocument();
    expect(screen.getByText('Toi')).toBeInTheDocument();
    expect(screen.getAllByText('En attente')).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: 'Prêt !' }));
    expect(emitted('duel:ready')).toEqual([{ ready: true }]);
    serverSays('duel', salon({ you: true, opponent: false }));
    expect(screen.getByRole('status')).toHaveTextContent('On attend Tom');
    await user.click(screen.getByRole('button', { name: 'Je ne suis plus prêt' }));
    expect(emitted('duel:ready').at(-1)).toEqual({ ready: false });
    serverSays('duel', salon({ you: false, opponent: true }));
    expect(screen.getByRole('status')).toHaveTextContent('Tom est prêt : à toi !');
    expect(screen.getByText('✔ Prêt')).toBeInTheDocument();
    expectCoachTone();
  });

  it('le créateur annule, l’autre quitte ; le salon fermé par l’autre est expliqué', async () => {
    const { user } = await open();
    serverSays('duel', salon());
    await user.click(screen.getByRole('button', { name: 'Annuler la partie' }));
    expect(emitted('duel:leave')).toHaveLength(1);
    expect(screen.getByRole('heading', { name: 'Duel' })).toBeInTheDocument();
    serverSays('duel', salon(undefined, { host: false }));
    expect(screen.getByRole('button', { name: 'Quitter le salon' })).toBeInTheDocument();
    serverSays('duel:closed', 'd1');
    expect(screen.getByRole('status')).toHaveTextContent('Tom a quitté le salon');
  });

  it('discussion : seulement les messages prédéfinis, envoyés par leur identifiant, reçus et affichés', async () => {
    const { user } = await open();
    serverSays('duel', salon());
    const palette = within(screen.getByRole('group', { name: 'Messages à envoyer' }));
    expect(palette.getAllByRole('button').map((b) => b.textContent)).toEqual(DUEL_CHAT_MESSAGES.map((m) => m.text));
    await user.click(palette.getByRole('button', { name: 'Bonne chance !' }));
    await user.click(palette.getByRole('button', { name: '🔥' }));
    expect(emitted('duel:chat')).toEqual([{ message: 'chance' }, { message: 'fire' }]);
    serverSays('duel:chat', { duelId: 'd1', from: 'opponent', message: 'salut' });
    serverSays('duel:chat', { duelId: 'd1', from: 'you', message: 'chance' });
    const messages = within(screen.getByRole('list', { name: 'Messages' }));
    expect(messages.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      'Tom : Salut !',
      'Toi : Bonne chance !',
    ]);
    // Un message d'un autre duel est ignoré ; la discussion repart de zéro avec le duel suivant.
    serverSays('duel:chat', { duelId: 'autre', from: 'opponent', message: 'wave' });
    expect(messages.getAllByRole('listitem')).toHaveLength(2);
    serverSays('duel', salon(undefined, { id: 'd2' }));
    expect(screen.getByText(/Dis bonjour/)).toBeInTheDocument();
  });

  it('même question pour les deux : après une mauvaise réponse, on attend l’autre joueur', async () => {
    await open();
    serverSays('duel', duel({ answered: true }));
    expect(screen.getByText(/Tir dévié ! Tom peut encore répondre/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'OK' })).not.toBeInTheDocument();
    serverSays('duel', duel({ answered: false }));
    expect(screen.queryByText(/peut encore répondre/)).not.toBeInTheDocument();
  });
});

describe('duel : rappel hors de l’écran du Duel', () => {
  it('quelqu’un rejoint ma partie pendant que je regarde ailleurs : rappel vers le salon', async () => {
    const { user } = renderApp('/hub');
    await screen.findByRole('button', { name: /Duels/ });
    const ready = { you: false, opponent: false };
    serverSays('duel', duel({ phase: 'lobby', question: null, deadline: null, subjects: [], ready }));
    expect(screen.getByRole('alert')).toHaveTextContent('Tom');
    expect(screen.getByRole('alert')).toHaveTextContent('est dans ton salon de duel');
    await user.click(screen.getByRole('button', { name: 'Au salon' }));
    expect(await screen.findByRole('heading', { name: 'Duel · salon' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('partie commencée pendant qu’on regarde ailleurs : rappel pour la rejoindre', async () => {
    const { user } = renderApp('/hub');
    await screen.findByRole('button', { name: /Duels/ });
    serverSays('duel', duel());
    await user.click(screen.getByRole('button', { name: 'Rejoindre' }));
    expect(await screen.findByText('Manche 1')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('duel : chaque état de la partie', () => {
  it('jeu : question, vies, manche, minuteur ; la réponse part avec son numéro', async () => {
    const { user } = await open();
    serverSays('duel', duel());
    expect(screen.getByRole('img', { name: 'Léa : 5 vies sur 5' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Tom : 5 vies sur 5' })).toBeInTheDocument();
    expect(screen.getByRole('timer')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Signaler cette question' })).toBeInTheDocument();
    const question = generate(skillId, 1, 7);
    if (question.answer.kind !== 'number') throw new Error('attendu : nombre');
    await user.keyboard('4{Enter}');
    expect(emitted('duel:answer')).toEqual([{ seq: 1, response: { kind: 'number', text: '4' } }]);
    expectCoachTone();
  });

  it('dernière vie : le portrait du joueur concerné pulse, sans symbole', async () => {
    const { container } = await open();
    serverSays('duel', duel({ you: { ...fighter(me), lives: 2 } }));
    expect(container.querySelector('[data-danger-halo]')).toBeNull();
    serverSays('duel', duel({ you: { ...fighter(me), lives: 1 } }));
    expect(container.querySelectorAll('[data-danger-halo]')).toHaveLength(1);
    expect(screen.getByText('Dernière vie')).toBeInTheDocument();
    serverSays('duel', duel({ you: { ...fighter(me), lives: 1 }, opponent: { ...fighter(tom), lives: 1 } }));
    expect(container.querySelectorAll('[data-danger-halo]')).toHaveLength(2);
    expect(screen.getByText('Dernière vie pour Tom')).toBeInTheDocument();
    expect(container.querySelector('[data-alert-symbol]')).toBeNull();
  });

  it('tirs, bouclier, adversaire déconnecté ; « CRITIQUE ! » visuel seulement (aucun son), son de la vie en moins', async () => {
    const play = vi.spyOn(sound, 'playSound');
    await open();
    serverSays('duel', duel());
    const shot = (n: number, by: 'you' | 'opponent', outcome: 'hit' | 'blocked' | 'missed', critical = false) => ({
      n,
      by,
      outcome,
      critical,
    });
    const banner = () => screen.getByRole('status', { name: 'Dernier tir' });
    serverSays('duel', duel({ lastShot: shot(1, 'you', 'hit', true) }));
    expect(banner()).toHaveTextContent('Touché ! Une vie en moins pour Tom.');
    expect(banner()).toHaveTextContent('CRITIQUE !');
    expect(play).not.toHaveBeenCalledWith('combo');
    serverSays('duel', duel({ lastShot: shot(2, 'opponent', 'hit'), you: { ...fighter(me), lives: 4 } }));
    expect(banner()).toHaveTextContent('Tom te touche');
    expect(banner()).not.toHaveTextContent('CRITIQUE');
    expect(play).toHaveBeenCalledWith('hurt');
    serverSays('duel', duel({ lastShot: shot(3, 'opponent', 'blocked') }));
    expect(banner()).toHaveTextContent('Ton bouclier arrête le tir de Tom');
    serverSays('duel', duel({ lastShot: shot(4, 'you', 'blocked') }));
    expect(banner()).toHaveTextContent('Le bouclier de Tom arrête ton tir');
    serverSays('duel', duel({ lastShot: shot(5, 'opponent', 'missed') }));
    expect(banner()).toHaveTextContent('Le tir de Tom est dévié');
    serverSays(
      'duel',
      duel({
        lastShot: shot(6, 'you', 'missed'),
        question: null,
        you: { ...fighter(me), shield: true },
        opponent: { ...fighter(tom), away: true },
      }),
    );
    expect(banner()).toHaveTextContent('Ton tir est dévié');
    expect(screen.getByText(/la prochaine question arrive/)).toBeInTheDocument();
    expect(screen.getByText('🛡 Bouclier')).toBeInTheDocument();
    expect(screen.getByText('Déconnecté…')).toBeInTheDocument();
    expect(screen.getByText(/sa place est gardée 30 secondes/)).toBeInTheDocument();
    expectCoachTone();
  });

  it.each([
    ['you', 'Cette manche est pour toi !'],
    ['opponent', 'Manche pour Tom.'],
    ['both', 'Égalité parfaite'],
  ] as const)('fin de manche (%s) : résultat et manche suivante', async (roundWinner, text) => {
    await open();
    serverSays('duel', duel({ phase: 'round-over', question: null, roundWinner }));
    expect(screen.getByText(new RegExp(text.replace('.', '\\.')))).toBeInTheDocument();
    expect(screen.getByText(/Manche suivante dans/)).toBeInTheDocument();
    expectCoachTone();
  });

  it('Pause : le duel continue ; quitter demande confirmation', async () => {
    const { user } = await open({ fakeTimers: true });
    serverSays('duel', duel());
    await user.click(screen.getByRole('button', { name: 'Pause' }));
    const pause = screen.getByRole('alertdialog', { name: 'Pause' });
    expect(pause).toHaveTextContent('Le duel continue pendant la pause');
    await user.click(within(pause).getByRole('button', { name: 'Quitter le duel' }));
    await act(() => vi.advanceTimersByTimeAsync(1000));
    await user.click(
      within(screen.getByRole('alertdialog', { name: 'Quitter le duel ?' })).getByRole('button', {
        name: 'Quitter le duel',
      }),
    );
    expect(emitted('duel:leave')).toHaveLength(1);
    expect(await screen.findByRole('heading', { name: 'Duel' })).toBeInTheDocument();
  });

  it.each([
    ['you', 'Victoire !'],
    ['opponent', 'Pas encore !'],
    [null, 'Égalité !'],
  ] as const)('fin (%s) : titre, bilan personnel et revanche', async (winner, title) => {
    const { user } = await open();
    serverSays('duel', over({ winner }));
    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    const summary = screen.getByLabelText('Ton bilan');
    expect(summary).toHaveTextContent('9tirs réussis');
    expect(summary).toHaveTextContent('2boucliers');
    expect(screen.getByTestId('end-value')).toHaveTextContent('11');
    expectCoachTone();
    await user.click(screen.getByRole('button', { name: 'Revanche ?' }));
    expect(emitted('duel:rematch')).toHaveLength(1);
  });

  it('revanche : demandée par l’autre, attendue, plus proposée', async () => {
    const deadline = Date.now() + 60_000;
    await open();
    serverSays('duel', over({ rematch: { deadline, you: false, opponent: true } }));
    expect(screen.getByText('Tom veut sa revanche !')).toBeInTheDocument();
    serverSays('duel', over({ rematch: { deadline, you: true, opponent: false } }));
    expect(screen.getByRole('button', { name: 'On attend Tom…' })).toBeDisabled();
    serverSays('duel', over({ rematch: null }));
    expect(screen.getByText('La revanche n’est plus proposée.')).toBeInTheDocument();
    serverSays('duel', over({ rematch: null, opponent: { ...fighter(tom), away: true } }));
    expect(screen.getByText(/pas de revanche cette fois/)).toBeInTheDocument();
    // La revanche démarre : l'ancien duel est effacé, la nouvelle partie arrive.
    serverSays('duel:closed', 'd1');
    serverSays('duel', duel({ id: 'd2' }));
    expect(screen.getByText('Manche 1')).toBeInTheDocument();
  });

  it('adversaire parti : aucun vainqueur, bilan affiché, retour possible', async () => {
    const { user } = await open();
    serverSays('duel', over({ end: 'opponent-left', winner: null, rematch: null }));
    expect(screen.getByRole('heading', { name: 'Tom a quitté le duel' })).toBeInTheDocument();
    expect(screen.getByLabelText('Ton bilan')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Revanche ?' })).not.toBeInTheDocument();
    expectCoachTone();
    await user.click(screen.getByRole('button', { name: 'Nouveau duel' }));
    expect(emitted('duel:leave')).toHaveLength(1);
    expect(screen.getByRole('heading', { name: 'Duel' })).toBeInTheDocument();
  });
});

describe('duel : reconnexion', () => {
  it('coupure courte : le duel reste, la saisie attend le retour', async () => {
    await open({ fakeTimers: true });
    serverSays('duel', duel());
    serverSays('disconnect');
    expect(screen.getByText(/ta place est gardée 30 secondes/)).toBeInTheDocument();
    await act(() => vi.advanceTimersByTimeAsync(MATCH_GRACE_MS - 1000));
    serverSays('connect');
    expect(screen.getByRole('img', { name: 'Léa : 5 vies sur 5' })).toBeInTheDocument();
    expect(screen.queryByText(/Connexion coupée/)).not.toBeInTheDocument();
    expectCoachTone();
  });

  it('plus de 30 s : le duel en mémoire est effacé à la reconnexion', async () => {
    await open({ fakeTimers: true });
    serverSays('duel', duel());
    serverSays('disconnect');
    await act(() => vi.advanceTimersByTimeAsync(MATCH_GRACE_MS + 1000));
    expect(useDuel.getState().view).not.toBeNull();
    serverSays('connect');
    expect(useDuel.getState().view).toBeNull();
    expect(screen.getByRole('heading', { name: 'Duel' })).toBeInTheDocument();
  });

  it('changement de joueur : plus aucune trace du duel', async () => {
    await open();
    serverSays('duel', duel());
    const { useRealtime } = await import('../realtime/index.ts');
    act(() => useRealtime.getState().connect(null));
    expect(useDuel.getState().view).toBeNull();
  });
});

describe('duel : libellés', () => {
  const sources = import.meta.glob<string>(['./*.{ts,tsx}', '!./*.test.tsx'], {
    query: '?raw',
    import: 'default',
    eager: true,
  });

  it('aucun « perdu » ni « défaite » dans les textes du Duel', () => {
    expect(Object.keys(sources).length).toBeGreaterThan(5);
    for (const [file, code] of Object.entries(sources)) {
      expect(code, file).not.toMatch(/perdu|défaite/i);
    }
    expect(DUEL_LOCKED_MESSAGE).not.toMatch(/perdu|défaite/i);
  });
});
