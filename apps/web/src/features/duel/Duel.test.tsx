import { act, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { chaptersOf, generate } from '@epicademie/content';
import type { SkillProgress, SubjectId } from '@epicademie/shared';
import {
  DUEL_INVITE_COOLDOWN_MS,
  DUEL_LOCKED_MESSAGE,
  MATCH_GRACE_MS,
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

const skillId = chaptersOf('maths', '5e')[0]?.skills[0]?.id ?? '';
const fighter = (p: { id: string; name: string; hero: 'alex' | 'lina' }) => ({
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
const SETTINGS_KEY = `epicademie.duel-matieres.${me.id}`;

async function open(options: Parameters<typeof renderApp>[1] = {}) {
  const app = renderApp('/arene', { skills: bronze('maths'), ...options });
  await screen.findByRole('heading', { name: 'Duel' });
  return app;
}

afterEach(() => {
  vi.useRealTimers();
  localStorage.clear();
});

describe('duel : préparation', () => {
  it('on y accède depuis les Duels', async () => {
    const { user } = renderApp('/hub');
    await user.click(await screen.findByRole('button', { name: /Duels/ }));
    expect(await screen.findByRole('heading', { name: 'Duel' })).toBeInTheDocument();
    expect(screen.getByText(/Personne à défier/)).toBeInTheDocument();
  });

  it('défier un joueur : mes matières actives (cochées et entraînées) partent avec le défi', async () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ subjects: ['maths', 'histoire'], mode: 'simultane' }));
    const { user } = await open({ skills: [...bronze('maths'), ...bronze('sciences')] });
    serverSays('presence', [tom, { ...tom, id: 'zoe', name: 'Zoé', busy: true }]);
    expect(screen.getByRole('button', { name: 'Choisis un adversaire' })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Zoé/ })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: /Tom/ }));
    await user.click(screen.getByRole('button', { name: 'Défier Tom' }));
    // Les sciences sont entraînées mais décochées ; l'histoire est cochée mais jamais entraînée.
    expect(emitted('duel:challenge')).toEqual([{ to: tom.id, subjects: ['maths'] }]);
    expectCoachTone();
  });

  it('par défaut, toutes les matières entraînées sont en jeu', async () => {
    const { user } = await open({ skills: [...bronze('maths'), ...bronze('sciences')] });
    serverSays('presence', [tom]);
    await user.click(screen.getByRole('button', { name: /Tom/ }));
    await user.click(screen.getByRole('button', { name: 'Défier Tom' }));
    expect(emitted('duel:challenge')).toEqual([{ to: tom.id, subjects: ['maths', 'sciences'] }]);
  });

  it('aucune matière active : « pas encore », chemin vers l’Entraînement, défi impossible', async () => {
    const { user } = await open({ skills: [] });
    serverSays('presence', [tom]);
    await user.click(screen.getByRole('button', { name: /Tom/ }));
    expect(screen.getByText(/Pas encore ! Gagne 5 médailles/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'M’entraîner' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Défier Tom' })).toBeDisabled();
  });

  it('refus : le message neutre du serveur, puis un délai avant le défi suivant', async () => {
    const { user } = await open({ fakeTimers: true });
    serverSays('presence', [tom]);
    await user.click(screen.getByRole('button', { name: /Tom/ }));
    await user.click(screen.getByRole('button', { name: 'Défier Tom' }));
    serverSays('duel:locked', { to: tom.id, message: DUEL_LOCKED_MESSAGE });
    expect(DUEL_LOCKED_MESSAGE).toBe('Pas de matière en commun avec ce joueur pour l’instant.');
    expect(screen.getByRole('status')).toHaveTextContent(DUEL_LOCKED_MESSAGE);
    expect(screen.getByRole('button', { name: 'Défier Tom' })).toBeDisabled();
    await act(() => vi.advanceTimersByTimeAsync(DUEL_INVITE_COOLDOWN_MS + 500));
    expect(screen.getByRole('button', { name: 'Défier Tom' })).toBeEnabled();
  });

  it('aucune zone de saisie libre vers l’adversaire', async () => {
    await open();
    serverSays('presence', [tom]);
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    for (const view of [duel({ phase: 'lobby', question: null }), duel({ phase: 'round-over' }), over()]) {
      serverSays('duel', view);
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    }
  });

  it('salon : les matières du duel sont listées', async () => {
    await open();
    serverSays('duel', duel({ phase: 'lobby', question: null, deadline: null, subjects: ['maths', 'anglais'] }));
    expect(screen.getByText('Maths, Anglais')).toBeInTheDocument();
  });
});

describe('duel : invitation', () => {
  const invite = { duelId: 'd1', from: { id: tom.id, name: 'Tom', hero: tom.hero } };

  it('reçue sur n’importe quel écran : accepter envoie mes matières actives, sans rien savoir de celles de Tom', async () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ subjects: ['sciences'], mode: 'simultane' }));
    const { user } = renderApp('/hub', { skills: [...bronze('maths'), ...bronze('sciences')] });
    await screen.findByRole('button', { name: /Duels/ });
    serverSays('duel:invite', invite);
    expect(screen.getByRole('alert')).toHaveTextContent('te propose un duel en direct');
    expect(screen.getByRole('alert')).not.toHaveTextContent(/Maths|Sciences/);
    await user.click(screen.getByRole('button', { name: 'J’accepte le duel' }));
    expect(emitted('duel:respond')).toEqual([{ duelId: 'd1', accept: true, subjects: ['sciences'] }]);
    expect(await screen.findByText(/On prépare ton duel avec Tom/)).toBeInTheDocument();
    serverSays('duel', duel());
    expect(await screen.findByText('Manche 1')).toBeInTheDocument();
  });

  it('refuser, ou invitation retirée : la proposition disparaît', async () => {
    const { user } = await open();
    serverSays('duel:invite', invite);
    await user.click(screen.getByRole('button', { name: 'Pas maintenant' }));
    expect(emitted('duel:respond')).toEqual([{ duelId: 'd1', accept: false, subjects: [] }]);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    serverSays('duel:invite', { ...invite, duelId: 'd2' });
    serverSays('duel:closed', 'd2');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('acceptée puis annulée, ou partie impossible', async () => {
    const { user } = await open();
    serverSays('duel:invite', invite);
    await user.click(screen.getByRole('button', { name: 'J’accepte le duel' }));
    await user.click(await screen.findByRole('button', { name: 'Annuler' }));
    expect(emitted('duel:respond').at(-1)).toEqual({ duelId: 'd1', accept: false, subjects: [] });

    serverSays('duel:invite', invite);
    await user.click(screen.getByRole('button', { name: 'J’accepte le duel' }));
    await screen.findByText(/On prépare ton duel avec Tom/);
    serverSays('duel:closed', 'd1');
    expect(screen.getByRole('status')).toHaveTextContent('Ce duel n’a pas pu démarrer');
    expectCoachTone();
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
  it('salon : invitation envoyée, annulable ; refusée : on le dit sans détour', async () => {
    const { user } = await open();
    serverSays('duel', duel({ phase: 'lobby', question: null, deadline: null }));
    expect(screen.getByRole('status')).toHaveTextContent('Invitation envoyée à Tom');
    serverSays('duel:closed', 'd1');
    expect(screen.getByRole('status')).toHaveTextContent('Tom n’est pas disponible');
    serverSays('duel', duel({ phase: 'lobby', question: null, deadline: null }));
    await user.click(screen.getByRole('button', { name: 'Annuler l’invitation' }));
    expect(emitted('duel:leave')).toHaveLength(1);
    serverSays('duel:closed', 'd1');
    expect(screen.queryByText(/n’est pas disponible/)).not.toBeInTheDocument();
  });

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

  it('tirs, bouclier, adversaire déconnecté ; sons du critique et de la vie en moins', async () => {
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
    expect(banner()).toHaveTextContent('Tir critique ! Une vie en moins pour Tom.');
    expect(play).toHaveBeenCalledWith('combo');
    serverSays('duel', duel({ lastShot: shot(2, 'opponent', 'hit'), you: { ...fighter(me), lives: 4 } }));
    expect(banner()).toHaveTextContent('Tom te touche');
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
    expect(summary).toHaveTextContent('Tirs réussis9');
    expect(summary).toHaveTextContent('Boucliers2');
    expect(summary).toHaveTextContent('Bonnes réponses11');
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
