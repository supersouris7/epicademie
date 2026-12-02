import { act, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { chaptersOf, generate } from '@epicademie/content';
import { SUBJECTS, subjectLabel, type ArenaView, type OnlinePlayer } from '@epicademie/shared';
import { makeProfile } from '../../testing/fakeApi.ts';
import { sockets } from '../../testing/fakeSocket.ts';
import { renderApp } from '../../testing/renderApp.tsx';
import * as sound from '../../shared/lib/sound.ts';
import { passDelay } from '../../testing/passDelay.ts';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

/** Arène vue par Léa (l'hôte) ; le serveur temps réel est simulé par la fausse connexion. */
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
const serverSays = (event: string, arg: unknown) => {
  act(() => {
    socket().fire(event, arg);
  });
};
const emitted = (event: string) => socket().emitted.filter(([e]) => e === event);

const arena = (over: Partial<ArenaView> = {}): ArenaView => ({
  id: 'a1',
  hostId: me.id,
  chapterId: 'm5-relatifs',
  phase: 'lobby',
  players: [
    { id: me.id, name: me.name, hero: me.hero, hearts: 3, ready: true },
    { id: tom.id, name: tom.name, hero: tom.hero, hearts: 3, ready: true },
  ],
  turnId: null,
  turn: 0,
  question: null,
  deadline: null,
  last: null,
  winnerId: null,
  ...over,
});

describe('arène', () => {
  it('sans adversaire connecté : on attend un ami', async () => {
    renderApp('/arene');
    expect(await screen.findByText(/Personne n’est disponible/)).toBeInTheDocument();
  });

  it('invitation d’un ami connecté, puis salon et lancement', async () => {
    const { user } = renderApp('/arene');
    await screen.findByText(/Le chapitre/);
    serverSays('presence', [tom]);
    await user.click(within(screen.getByRole('group', { name: 'Adversaires' })).getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Envoyer les invitations' }));
    expect(emitted('arena:create')).toHaveLength(1);

    serverSays('arena', arena());
    expect(await screen.findByRole('button', { name: 'Quitter le salon' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Pause' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Lancer le combat' }));
    expect(emitted('arena:start')).toHaveLength(1);
  });

  it('toutes les matières : Anglais montre ses chapitres, le Français est « à venir »', async () => {
    const { user } = renderApp('/arene');
    const subjects = await screen.findByRole('radiogroup', { name: 'Matière' });
    expect(within(subjects).getAllByRole('radio')).toHaveLength(SUBJECTS.length);
    expect(within(subjects).getByRole('radio', { name: 'Français, à venir' })).toBeDisabled();
    expect(within(subjects).getByRole('radio', { name: 'Maths' })).toBeChecked();
    serverSays('presence', [tom]);
    for (const s of SUBJECTS.filter((x) => x.available)) {
      await user.click(within(subjects).getByRole('radio', { name: subjectLabel(s.id, '5e') }));
      const first = chaptersOf(s.id, '5e')[0]!;
      const chapters = screen.getByRole('radiogroup', { name: 'Chapitre' });
      expect(within(chapters).getByRole('radio', { name: first.title })).toBeChecked();
    }
    await user.click(within(subjects).getByRole('radio', { name: 'Anglais' }));
    await user.click(within(screen.getByRole('group', { name: 'Adversaires' })).getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Envoyer les invitations' }));
    expect(emitted('arena:create')).toEqual([
      ['arena:create', { chapterId: chaptersOf('anglais', '5e')[0]!.id, invite: [tom.id] }],
    ]);
  });

  it('sans abonnement : les chapitres réservés sont verrouillés, un chapitre gratuit est choisi', async () => {
    renderApp('/arene', { premium: false });
    const chapters = await screen.findByRole('radiogroup', { name: 'Chapitre' });
    await waitFor(() => expect(within(chapters).getAllByText('Abonnement').length).toBeGreaterThan(0));
    const checked = within(chapters).getByRole('radio', { checked: true });
    expect(checked).toBeEnabled();
  });

  it('fin de duel : XP de participation et coffre du jour, puis seulement l’XP', async () => {
    const { user } = renderApp('/arene');
    await screen.findByText(/Le chapitre/);
    serverSays('arena', arena({ phase: 'over', winnerId: tom.id }));
    expect(screen.queryByText(/XP pour avoir joué/)).toBeNull();
    serverSays('arena:reward', {
      arenaId: 'a1',
      xp: 20,
      chest: { rarity: 'commun', items: {}, coins: 25, diamonds: 0, hero: null },
    });
    expect(await screen.findByText('+20 XP pour avoir joué !')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Ouvrir le coffre/ }));
    expect(await screen.findByText('+25 pièces')).toBeInTheDocument();
    serverSays('arena:reward', { arenaId: 'a1', xp: 20, chest: null });
    expect(await screen.findByText(/Coffre du jour déjà ouvert/)).toBeInTheDocument();
    // Plafond quotidien : message positif, ni « +0 XP » ni coffre.
    serverSays('arena:reward', { arenaId: 'a1', xp: 0, chest: null });
    expect(await screen.findByText(/joue pour le plaisir/)).toBeInTheDocument();
    expect(screen.queryByText(/XP pour avoir joué|Coffre du jour/)).toBeNull();
  });

  it('égalité : annoncée sans gagnant', async () => {
    renderApp('/arene');
    await screen.findByText(/Le chapitre/);
    serverSays('arena', arena({ phase: 'over', winnerId: null }));
    expect(await screen.findByRole('heading', { name: 'Égalité !' })).toBeInTheDocument();
    expect(screen.getByText(/personne ne lâche/)).toBeInTheDocument();
  });

  it('partie : à mon tour je réponds, puis la victoire s’affiche', async () => {
    const { user } = renderApp('/arene');
    await screen.findByText(/Le chapitre/);
    const question = { skillId: 'm5-relatifs-comparer', level: 1 as const, seed: 3 };
    serverSays('arena', arena({ phase: 'playing', turnId: me.id, turn: 1, question, deadline: Date.now() + 20_000 }));
    expect(await screen.findByText('À toi de jouer !')).toBeInTheDocument();
    const q = generate(question.skillId, question.level, question.seed);
    if (q.answer.kind === 'choice') {
      await user.click(within(screen.getByRole('tabpanel')).getAllByRole('button')[0]!);
    } else {
      await user.click(screen.getByRole('button', { name: '1' }));
      await user.click(screen.getByRole('button', { name: 'OK' }));
    }
    expect(emitted('arena:answer')).toHaveLength(1);

    serverSays(
      'arena',
      arena({
        phase: 'playing',
        turnId: tom.id,
        turn: 2,
        question,
        last: { playerId: me.id, correct: true, targetId: tom.id, timeout: false, critical: false },
      }),
    );
    expect(await screen.findByText(/Au tour de Tom/)).toBeInTheDocument();

    serverSays('arena', arena({ phase: 'over', winnerId: me.id }));
    expect(await screen.findByRole('heading', { name: 'Victoire !' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Suite' }));
    // Bouton du bilan (le dernier ; le premier est la flèche retour de la page).
    await user.click(screen.getAllByRole('button', { name: 'Retour' }).at(-1)!);
    expect(emitted('arena:leave').length).toBeGreaterThan(0);
  });

  it.each([
    [true, true],
    [true, false],
    [false, true],
  ])('dernier tour : critique %s (effets sonores : %s), dégâts et flamme', async (critical, soundOn) => {
    const play = vi.spyOn(sound, 'playSound');
    const enable = vi.spyOn(sound, 'setSoundEnabled');
    renderApp('/arene', { profiles: [makeProfile({ soundOn })] });
    await screen.findByText(/Le chapitre/);
    serverSays('arena', arena({ phase: 'playing', turnId: me.id, turn: 1 }));
    await screen.findByText('À toi de jouer !');
    serverSays(
      'arena',
      arena({
        phase: 'playing',
        turnId: tom.id,
        turn: 2,
        players: [
          { id: me.id, name: me.name, hero: me.hero, hearts: 3, ready: true, combo: 2 },
          { id: tom.id, name: tom.name, hero: tom.hero, hearts: 2, ready: true },
        ],
        last: { playerId: me.id, correct: true, targetId: tom.id, timeout: false, critical },
      }),
    );
    const banner = (await screen.findByText(/a trouvé et attaque Tom/)).parentElement!;
    expect(banner).toHaveTextContent('−1 cœur');
    expect(banner).toHaveTextContent('COMBO ×2');
    expect(banner.textContent.includes('CRITIQUE')).toBe(critical);
    if (critical) {
      expect(play).toHaveBeenCalledExactlyOnceWith('combo');
      expect(enable).toHaveBeenLastCalledWith(soundOn);
    } else expect(play).not.toHaveBeenCalled();
    play.mockRestore();
    enable.mockRestore();
  });

  it('vie perdue : son de dégât ; portrait en alerte à la dernière vie, sans symbole ; quitter demande confirmation', async () => {
    const play = vi.spyOn(sound, 'playSound');
    const { user, container } = renderApp('/arene');
    await screen.findByText(/Le chapitre/);
    const playing = (hearts: number) =>
      arena({
        phase: 'playing',
        turnId: tom.id,
        question: { skillId: 'm5-relatifs-comparer', level: 1, seed: 3 },
        players: [
          { id: me.id, name: me.name, hero: me.hero, hearts, ready: true },
          { id: tom.id, name: tom.name, hero: tom.hero, hearts: 3, ready: true },
        ],
      });
    serverSays('arena', playing(2));
    expect(await screen.findByText(/Au tour de Tom/)).toBeInTheDocument();
    expect(play).not.toHaveBeenCalled();
    expect(container.querySelector('[data-danger-halo]')).toBeNull();
    serverSays('arena', playing(1));
    expect(play).toHaveBeenCalledExactlyOnceWith('hurt');
    expect(container.querySelector('[data-alert-symbol]')).toBeNull();
    // Un seul portrait pulse (le mien), annoncé une seule fois.
    expect(container.querySelectorAll('[data-danger-halo]')).toHaveLength(1);
    expect(screen.getByText('Dernière vie')).toHaveAttribute('aria-live', 'polite');

    await user.click(screen.getByRole('button', { name: 'Signaler cette question' }));
    const report = screen.getByRole('dialog', { name: 'Signaler cette question' });
    expect(report).toHaveTextContent('Le duel continue pendant que tu écris');
    await user.click(within(report).getByRole('button', { name: 'Annuler' }));

    expect(screen.queryByRole('button', { name: 'Quitter' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Pause' }));
    expect(screen.getByRole('alertdialog', { name: 'Pause' })).toHaveTextContent('Le duel continue');
    await user.click(screen.getByRole('button', { name: 'Quitter le duel' }));
    expect(emitted('arena:leave')).toHaveLength(0);
    await passDelay();
    await user.click(screen.getByRole('button', { name: 'Quitter le duel' }));
    expect(emitted('arena:leave')).toHaveLength(1);
    play.mockRestore();
  });

  it('défaite : le nom du gagnant', async () => {
    renderApp('/arene');
    await screen.findByText(/Le chapitre/);
    serverSays(
      'arena',
      arena({
        phase: 'playing',
        turnId: me.id,
        players: [
          { id: me.id, name: me.name, hero: me.hero, hearts: 3, ready: true },
          { id: tom.id, name: tom.name, hero: tom.hero, hearts: 3, ready: true, away: true },
        ],
      }),
    );
    expect(await screen.findByText('Déconnecté…')).toBeInTheDocument();
    serverSays('arena', arena({ phase: 'over', winnerId: tom.id }));
    expect(await screen.findByRole('heading', { name: 'Tom a gagné !' })).toBeInTheDocument();
  });

  it('notifications : message reçu et invitation', async () => {
    const { user } = renderApp('/hub');
    await screen.findByRole('group', { name: 'Mon joueur' });
    serverSays('chat', {
      from: { id: tom.id, name: 'Tom', hero: 'alex' },
      payload: { kind: 'emote', id: 'bravo' },
    });
    serverSays('arena:invite', {
      arenaId: 'a1',
      from: { id: tom.id, name: 'Tom', hero: 'alex' },
      chapterId: 'm5-relatifs',
    });
    const alerts = await screen.findAllByRole('alert');
    expect(alerts.length).toBeGreaterThan(0);
    // Le titre du chapitre arrive avec les contenus, chargés à la demande.
    expect(await screen.findByText(/t’invite en Duel : .*relatifs/i)).toBeInTheDocument();
    const go = screen.queryByRole('button', { name: 'J’y vais !' });
    if (go) {
      await user.click(go);
      expect(emitted('arena:respond')).toHaveLength(1);
    }
  });

  it('joueurs connectés : liste et message rapide', async () => {
    const before = sockets.length;
    const { user } = renderApp('/connectes');
    // La connexion temps réel s'ouvre une fois la session vérifiée.
    await waitFor(() => expect(sockets.length).toBeGreaterThan(before));
    serverSays('presence', [tom]);
    const send = await screen.findByRole('button', { name: 'Message à Tom' });
    await user.click(send);
    const emotes = screen
      .getAllByRole('button')
      .filter((b) => b !== send && b.closest('[role="dialog"], [role="menu"], section'));
    if (emotes[0]) await user.click(emotes[0]);
    expect(screen.getAllByText('Tom').length).toBeGreaterThan(0);
  });

  it('anciennes adresses des autres modes : on arrive aux Duels', async () => {
    renderApp('/arene?mode=raid');
    expect(await screen.findByRole('heading', { name: 'Duels' })).toBeInTheDocument();
  });
});
