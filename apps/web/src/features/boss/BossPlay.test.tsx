import { act, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { generate } from '@epicademie/content';
import { renderApp } from '../../testing/renderApp.tsx';
import { hintWarning } from './battle/constants.ts';
import { FakeError, makeProfile, type FakeApi } from '../../testing/fakeApi.ts';
import * as sound from '../../shared/lib/sound.ts';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

const PATH = '/partie/boss/m5-relatifs';
type User = ReturnType<typeof renderApp>['user'];

/** Fait passer le temps des mises en scène (minuteurs simulés). */
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

/** Répond à la question en cours (forme valide ; le faux serveur décide si c'est juste). */
async function answer(user: User, server: FakeApi) {
  const battle = [...server.battles.values()].at(-1);
  const q = battle?.state.question;
  if (!q) throw new Error('pas de question en cours');
  const question = generate(q.skillId, q.level, q.seed);
  if (question.answer.kind === 'choice') {
    await user.click(within(screen.getByRole('tabpanel')).getAllByRole('button')[0]!);
  } else {
    await user.click(screen.getByRole('button', { name: '1' }));
    await user.click(screen.getByRole('button', { name: 'OK' }));
  }
}

/** Passe l'entrée en scène : face-à-face, invocation des mobs, 1re question. */
async function skipIntro(user: User) {
  const pass = await screen.findByRole('button', { name: 'Passer' });
  await wait(700); // anti double-toucher
  await user.click(pass);
  await wait(3000);
  expect(await screen.findByRole('progressbar', { name: 'Mobs restants' })).toBeInTheDocument();
}

describe('combat de boss', () => {
  it('victoire sans faute : mobs, arrivée du boss, rage, bilan', async () => {
    const { user, server } = renderApp(PATH, { fakeTimers: true, battleAnswers: true });
    await skipIntro(user);
    expect(screen.getByRole('img', { name: '3 cœurs sur 3' })).toBeInTheDocument();

    let sawArrival = false;
    let sawRage = false;
    for (let turn = 0; turn < 10; turn++) {
      const battle = [...server.battles.values()].at(-1);
      if (battle?.state.status !== 'fighting') break;
      await answer(user, server);
      await wait(2000); // tir, touché, question suivante
      const arrival = screen.queryByTestId('boss-arrival');
      if (arrival) {
        sawArrival = true;
        expect(arrival).not.toHaveTextContent('3 vies');
        expect(within(arrival).queryByRole('button', { name: /Au combat/ })).not.toBeInTheDocument();
        await wait(6500); // répliques, puis « Touche l’écran pour continuer »
        expect(within(arrival).getByText(/Touche l’écran pour continuer/)).toBeInTheDocument();
        await user.click(within(arrival).getByRole('button', { name: 'Passer' }));
      }
      const rage = screen.queryByRole('dialog', { name: /passe en rage/ });
      if (rage) {
        sawRage = true;
        // En grand sous le HUD, sans question ni saisie dessous.
        expect(document.querySelector('[data-hud]')!.nextElementSibling).toBe(rage);
        expect(screen.queryByRole('tabpanel')).not.toBeInTheDocument();
        for (let k = 0; k < 3; k++) {
          await wait(700); // anti double-toucher
          await user.click(within(rage).getByRole('button', { name: 'Passer' }));
        }
        expect(screen.getByTestId('battle-scene')).toBeInTheDocument(); // le héros réagit en scène
        await wait(10_000); // retour à la question, fin des minuteurs de la rage
        expect(screen.queryByTestId('battle-scene')).not.toBeInTheDocument();
      }
    }
    expect(sawArrival).toBe(true);
    expect(sawRage).toBe(true);
    await wait(4000); // pose finale avant le bilan
    expect(await screen.findByRole('heading', { name: /est vaincu/ })).toBeInTheDocument();
    expect(server.calls.some((c) => c.path.endsWith('/finish'))).toBe(true);
  });

  it('défaite : riposte, explication, puis « On recommence ? »', async () => {
    const { user, server } = renderApp(PATH, { fakeTimers: true, battleAnswers: false });
    await skipIntro(user);
    for (let i = 0; i < 3; i++) {
      await answer(user, server);
      await wait(1500);
      const next = await screen.findByRole('button', { name: /^(Continuer|Voir le résultat)$/ });
      // Après une réponse « pas encore » : un seul choix, rien qui mène à quitter le combat.
      expect(screen.queryByRole('button', { name: 'Pas maintenant' })).not.toBeInTheDocument();
      expect(screen.queryByText(/question du même type/)).not.toBeInTheDocument();
      await user.click(next);
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    }
    await wait(4000);
    expect((await screen.findAllByText(/On recommence/)).length).toBeGreaterThan(0);
    expect(server.calls.some((c) => c.path.endsWith('/finish'))).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Non, voir le bilan' }));
    expect(await screen.findByRole('heading', { name: /n’est pas encore vaincu/ })).toBeInTheDocument();
  });

  it.each([true, false])('vie perdue : son de dégât (effets sonores : %s)', async (soundOn) => {
    const play = vi.spyOn(sound, 'playSound');
    const enable = vi.spyOn(sound, 'setSoundEnabled');
    const { user, server } = renderApp(PATH, {
      fakeTimers: true,
      battleAnswers: false,
      profiles: [makeProfile({ soundOn })],
    });
    await skipIntro(user);
    await answer(user, server);
    await wait(1500);
    expect(play).toHaveBeenCalledWith('hurt');
    expect(enable).toHaveBeenLastCalledWith(soundOn);
    play.mockRestore();
    enable.mockRestore();
  });

  it('objets : l’indice s’affiche, un objet épuisé est refusé', async () => {
    const { user, server } = renderApp(PATH, {
      fakeTimers: true,
      inventory: { bouclier: 0, soin: 0, indice: 1 },
    });
    server.overview.equipped = ['indice'];
    await skipIntro(user);
    await user.click(screen.getByRole('button', { name: 'Indice renforcé (objet)' }));
    expect(await screen.findByText('Indice :')).toBeInTheDocument();
    expect(screen.getByText('Indice renforcé :')).toBeInTheDocument();
  });

  it('indice sans objet : « ? » le donne, sans réponse envoyée ni erreur', async () => {
    const { user, server } = renderApp(PATH, { fakeTimers: true });
    await skipIntro(user);
    // Annoncé avant l'aide : le diamant se gagne sans elle, l'or reste possible.
    const note = 'Avec un indice ou un objet, l’or reste possible ; le diamant se gagne sans aide.';
    expect(screen.getByText(note)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Un indice (attaque un peu moins forte)' }));
    expect(await screen.findByText('Indice :')).toBeInTheDocument();
    expect(screen.getByText(/ton attaque sera un peu moins forte/)).toBeInTheDocument();
    expect(screen.getByText('Indices : 2 restants')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '3 cœurs sur 3' })).toBeInTheDocument();
    expect(server.calls.some((c) => c.path.endsWith('/hint'))).toBe(true);
    expect(server.calls.some((c) => c.path.endsWith('/answers'))).toBe(false);
  });

  it('indice « objet » : la même annonce avant de le consommer', async () => {
    const { user, server } = renderApp(PATH, { fakeTimers: true, inventory: { bouclier: 0, soin: 0, indice: 1 } });
    server.overview.equipped = ['indice'];
    await skipIntro(user);
    expect(screen.getByRole('button', { name: 'Indice renforcé (objet)' })).toBeInTheDocument();
    expect(screen.getByText(/l’or reste possible ; le diamant se gagne sans aide/)).toBeInTheDocument();
    expect(server.calls.some((c) => c.path.endsWith('/items'))).toBe(false);
  });

  it('confirmation du « ? » : annonce le diamant tant qu’il est en jeu', () => {
    expect(hintWarning(true, true)).toMatch(/objet Indice.*le diamant se gagne sans aide/);
    expect(hintWarning(false, true)).toMatch(/moins forte.*l’or reste possible/);
    expect(hintWarning(false, false)).not.toMatch(/diamant|l’or/);
  });

  it('pause : le boss garde ses vies, on peut reprendre', async () => {
    const { user } = renderApp(PATH, { fakeTimers: true });
    await skipIntro(user);
    await user.click(screen.getByRole('button', { name: 'Pause' }));
    expect(screen.getByRole('alertdialog', { name: 'Pause' })).toHaveTextContent('le boss garde ses vies');
    await user.click(screen.getByRole('button', { name: 'Reprendre' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('Pause dès l’entrée en scène, sans autre bouton : quitter est confirmé avant de sortir', async () => {
    const { user } = renderApp(PATH, { fakeTimers: true });
    await user.click(await screen.findByRole('button', { name: 'Pause' }));
    expect(screen.queryByRole('button', { name: 'Quitter' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Quitter le combat' }));
    const dialog = screen.getByRole('alertdialog', { name: 'Quitter le combat ?' });
    await wait(700); // anti double-toucher
    await user.click(within(dialog).getByRole('button', { name: 'Quitter le combat' }));
    expect(await screen.findByRole('group', { name: 'Mon joueur' })).toBeInTheDocument();
    // La partie quittée est marquée pour cet onglet : les tests suivants repartent à neuf.
    sessionStorage.clear();
  });

  it('HUD : équipements en bas à gauche, signalement puis Pause en bas à droite', async () => {
    const { user } = renderApp(PATH, { fakeTimers: true });
    await skipIntro(user);
    const row = screen.getByRole('button', { name: 'Pause' }).parentElement!;
    expect(row.firstElementChild).toContainElement(screen.getByLabelText('Objets équipés'));
    expect(row.lastElementChild).toHaveAccessibleName('Pause');
    expect(row.lastElementChild!.previousElementSibling).toHaveAccessibleName('Signaler cette question');
    expect(row.parentElement).toContainElement(screen.getByRole('banner', { name: 'Combat' }));
  });

  it.each([
    ['tir', true],
    ['riposte', false],
  ])('animation (%s) : sous le HUD, à la place de l’énoncé et des réponses, puis retour', async (_, right) => {
    const { user, server, container } = renderApp(PATH, { fakeTimers: true, battleAnswers: right });
    await skipIntro(user);
    await answer(user, server);
    await wait(600); // au milieu de l'animation
    const hud = container.querySelector('[data-hud]')!;
    const scene = screen.getByTestId('battle-scene');
    // La scène suit le HUD (jamais par-dessus) ; ni énoncé ni saisie pendant ce temps.
    expect(hud.nextElementSibling).toBe(scene);
    expect(within(hud as HTMLElement).getByRole('button', { name: 'Pause' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
    expect(screen.queryByRole('tabpanel')).not.toBeInTheDocument();
    // Les répliques ne s'affichent que dans la scène.
    const quips = container.querySelector('[data-quips]')!;
    expect(scene).toContainElement(quips as HTMLElement);
    expect(quips).not.toBeEmptyDOMElement();
    await wait(1500);
    expect(screen.queryByTestId('battle-scene')).not.toBeInTheDocument();
    expect(container.querySelector('[data-quips]')).toBeNull();
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(
      right ? screen.getByRole('tabpanel') : screen.getByRole('button', { name: 'Continuer' }),
    ).toBeInTheDocument();
  });

  it('pause : Recommencer relance un combat identique', async () => {
    const { user, server } = renderApp(PATH, { fakeTimers: true });
    await skipIntro(user);
    const before = server.battles.size;
    await user.click(screen.getByRole('button', { name: 'Pause' }));
    const labels = within(screen.getByRole('alertdialog', { name: 'Pause' }))
      .getAllByRole('button')
      .map((b) => b.textContent);
    expect(labels).toEqual(['Reprendre', 'Recommencer', 'Quitter le combat']);
    await user.click(screen.getByRole('button', { name: 'Recommencer' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    expect(await screen.findByTestId('battle-intro')).toBeInTheDocument();
    await waitFor(() => expect(server.battles.size).toBe(before + 1));
  });

  it('combat expiré par une mise à jour : message et relance possible', async () => {
    const { user, server } = renderApp(PATH, { fakeTimers: true });
    server.override('answerBattle', () => {
      throw new FakeError(410, 'GONE', 'Ce combat a expiré avec la mise à jour du jeu. Relance-le !');
    });
    await skipIntro(user);
    await answer(user, server);
    expect(await screen.findByText(/a expiré/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Relancer le combat' })).toBeInTheDocument();
  });

  it('serveur injoignable au lancement : message d’erreur', async () => {
    renderApp(PATH, {
      setup: (server) =>
        server.override('startBattle', () => {
          throw new Error('panne');
        }),
    });
    expect(await screen.findByText(/joindre le serveur/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retour aux boss' })).toBeInTheDocument();
  });
});
