import { act, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { generate } from '@epicademie/content';
import { renderApp } from '../../testing/renderApp.tsx';
import { FakeError, makeProfile, type FakeApi } from '../../testing/fakeApi.ts';
import * as sound from '../../shared/lib/sound.ts';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

const PATH = '/partie/boss/m5-relatifs';
type User = ReturnType<typeof renderApp>['user'];

/** Fait passer le temps des mises en scène (minuteurs simulés). */
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

/** Coffre de victoire : il arrive tout seul avant le bilan ; on le touche, on attend sa montée, on continue. */
async function openChest(user: User) {
  await user.click(await screen.findByRole('button', { name: /Ouvrir le coffre/ }));
  await wait(8000);
  await user.click(await screen.findByRole('button', { name: 'Continuer' }));
}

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

/** Touche l'écran jusqu'à la fin des dialogues (une réplique par toucher). */
async function tapThrough(user: User) {
  await wait(700); // anti double-toucher, au début seulement
  for (let k = 0; k < 6; k++) {
    const pass = screen.queryByRole('button', { name: 'Passer' });
    if (pass) await user.click(pass);
  }
  expect(screen.queryByRole('button', { name: 'Passer' })).not.toBeInTheDocument();
}

/** Passe l'entrée en scène : face-à-face, invocation des mobs, 1re question. */
async function skipIntro(user: User) {
  await screen.findByRole('button', { name: 'Passer' });
  await tapThrough(user);
  await wait(4000);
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
      await wait(5000); // tir, touché, invocation du mob suivant, question
      const arrival = screen.queryByTestId('boss-arrival');
      if (arrival) {
        sawArrival = true;
        expect(arrival).not.toHaveTextContent('3 vies');
        expect(within(arrival).queryByRole('button', { name: /Au combat/ })).not.toBeInTheDocument();
        // Les répliques arrivent toutes seules, une à une (un minuteur par réplique).
        for (let k = 0; k < 30; k++) await wait(500); // écrire, lire, bulle suivante (une étape par rendu)
        expect(within(arrival).getAllByRole('status')).toHaveLength(3);
        expect(arrival).not.toHaveTextContent(/Touche l’écran/);
        await user.click(within(arrival).getByRole('button', { name: 'Passer' }));
        expect(screen.queryByTestId('boss-arrival')).not.toBeInTheDocument();
      }
      const rage = screen.queryByRole('dialog', { name: /passe en rage/ });
      if (rage) {
        sawRage = true;
        // En grand sous le HUD, sans question ni saisie dessous.
        expect(document.querySelector('[data-hud-slot]')!.nextElementSibling).toBe(rage);
        expect(screen.queryByRole('tabpanel')).not.toBeInTheDocument();
        expect(rage).not.toHaveTextContent(/Touche l’écran/);
        await wait(700); // anti double-toucher, au début seulement
        for (let k = 0; k < 3; k++) await user.click(within(rage).getByRole('button', { name: 'Passer' }));
        expect(rage).not.toBeInTheDocument();
        expect(screen.getByTestId('battle-scene')).toBeInTheDocument(); // le héros réagit en scène
        await wait(10_000); // retour à la question, fin des minuteurs de la rage
        expect(screen.queryByTestId('battle-scene')).not.toBeInTheDocument();
      }
    }
    expect(sawArrival).toBe(true);
    expect(sawRage).toBe(true);
    await wait(4000); // pose finale avant le bilan
    expect(screen.queryByRole('button', { name: /coffre à ouvrir/ })).not.toBeInTheDocument();
    await openChest(user);
    expect(await screen.findByRole('heading', { name: /est vaincu/ })).toBeInTheDocument();
    expect(server.calls.some((c) => c.path.endsWith('/finish'))).toBe(true);
  });

  it('dialogues : un toucher finit d’écrire la bulle, puis affiche la suivante ; le dernier lance le combat', async () => {
    const { user } = renderApp(PATH, { fakeTimers: true, battleAnswers: true });
    const pass = await screen.findByRole('button', { name: 'Passer' });
    const intro = screen.getByTestId('battle-intro');
    const zone = intro.querySelector('[data-tap-zone]')!;
    const replies = () => within(intro).queryAllByRole('status');
    // Le HUD est caché (mais sa place réservée) pendant le dialogue.
    expect(screen.queryByRole('progressbar', { name: 'Mobs restants' })).not.toBeInTheDocument();
    await user.click(zone); // anti double-toucher : ignoré au tout début
    expect(replies()).toHaveLength(0);
    await wait(650);
    await user.click(zone);
    expect(replies()).toHaveLength(1);
    for (let n = 1; n <= 4; n++) {
      if (n > 1) {
        await user.click(zone); // bulle précédente déjà écrite : la suivante jaillit
        expect(replies()).toHaveLength(n);
      }
      // Le texte s'écrit lettre à lettre : un toucher l'écrit en entier avant de passer à la suite.
      const last = replies()[n - 1]!;
      const full = last.getAttribute('aria-label')!.split(' : ').slice(1).join(' : ');
      const typed = () => last.querySelector('[data-typed]')!;
      expect(typed().textContent).not.toBe(full);
      await user.click(zone);
      expect(replies()).toHaveLength(n);
      expect(typed().textContent).toBe(full);
      expect(intro).not.toHaveTextContent(/Touche l’écran/);
    }
    await user.click(zone); // après la dernière bulle : le combat commence
    expect(pass).not.toBeInTheDocument();
    // Invocation : le boss est encore là, le mob se matérialise à côté de lui, la question n'est pas encore là.
    await wait(1000);
    expect(screen.getByTestId('summoned-mob')).toBeInTheDocument();
    expect(screen.queryByRole('tabpanel')).not.toBeInTheDocument();
    await wait(2200);
    expect(await screen.findByRole('progressbar', { name: 'Mobs restants' })).toBeInTheDocument();
    expect(screen.queryByText('En garde !')).not.toBeInTheDocument();
    expect(await screen.findByRole('tabpanel')).toBeInTheDocument();
    expect(screen.queryByTestId('summoned-mob')).not.toBeInTheDocument();
  });

  it('dialogues : « Passer » saute tout et lance le combat', async () => {
    const { user } = renderApp(PATH, { fakeTimers: true, battleAnswers: true });
    await screen.findByRole('button', { name: 'Passer' });
    await wait(700);
    await user.click(screen.getByRole('button', { name: 'Passer' }));
    expect(screen.queryByRole('button', { name: 'Passer' })).not.toBeInTheDocument();
    await wait(3000);
    expect(await screen.findByRole('progressbar', { name: 'Mobs restants' })).toBeInTheDocument();
  });

  it('dialogues : sans toucher, les bulles arrivent l’une après l’autre ; Entrée avance aussi', async () => {
    const { user } = renderApp(PATH, { fakeTimers: true, battleAnswers: true });
    await screen.findByRole('button', { name: 'Passer' });
    const replies = () => within(screen.getByTestId('battle-intro')).queryAllByRole('status');
    await wait(1600);
    expect(replies()).toHaveLength(1);
    for (let k = 0; k < 7; k++) await wait(500); // le temps d'écrire et de lire la première
    expect(replies()).toHaveLength(2);
    await user.keyboard('{Enter}'); // finit d'écrire la 2e
    await user.keyboard('{Enter}'); // 3e bulle
    expect(replies()).toHaveLength(3);
    await user.keyboard(' '); // finit la 3e
    await user.keyboard(' '); // 4e bulle
    expect(replies()).toHaveLength(4);
  });

  it('défaite : riposte, explication, puis « On recommence ? »', async () => {
    const { user, server } = renderApp(PATH, { fakeTimers: true, battleAnswers: false });
    await skipIntro(user);
    for (let i = 0; i < 3; i++) {
      await answer(user, server);
      await wait(2500);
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
    await wait(2500);
    expect(play).toHaveBeenCalledWith('hurt');
    expect(enable).toHaveBeenLastCalledWith(soundOn);
    play.mockRestore();
    enable.mockRestore();
  });

  const items = (server: ReturnType<typeof renderApp>['server']) =>
    server.calls.filter((c) => c.path.endsWith('/items'));
  const freeHints = (server: ReturnType<typeof renderApp>['server']) =>
    server.calls.filter((c) => c.path.endsWith('/hint'));

  it('indice gratuit d’abord (3 par combat, −30 % d’XP) ; l’objet Indice renforce ensuite, sans perte d’XP', async () => {
    const { user, server } = renderApp(PATH, { fakeTimers: true, inventory: { bouclier: 0, soin: 0, indice: 2 } });
    server.overview.equipped = ['indice', 'indice'];
    await skipIntro(user);
    // Équipement du HUD, pas dans la zone de réponse.
    const equipment = () => within(document.querySelector<HTMLElement>('[data-hud] [aria-label="Objets équipés"]')!);
    expect(
      within(screen.getByRole('region', { name: 'Réponse et outils' })).queryByRole('button', { name: /Indice/ }),
    ).not.toBeInTheDocument();
    // Le bouton d'indice gratuit est en tête de l'équipement (3 restants, puis 2 objets équipés).
    await user.click(equipment().getByRole('button', { name: 'Indice gratuit, 3 restants' }));
    expect(await screen.findByText('Indice :')).toBeInTheDocument();
    const bubble = document.querySelector<HTMLElement>('[data-hint-bubble]');
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(bubble).toHaveTextContent('Indice :');
    expect(bubble).not.toHaveTextContent('Indice renforcé');
    // Hors du bloc de l'énoncé.
    expect(screen.getByRole('heading', { level: 1 }).closest('section')).not.toContainElement(bubble);
    // L'indice gratuit ne consomme aucun objet : appel /hint, pas /items.
    expect(freeHints(server)).toHaveLength(1);
    expect(items(server)).toHaveLength(0);
    await user.click(screen.getByRole('button', { name: 'Fermer' }));
    // Rouvrir la bulle est gratuit (deux objets Indice équipés : deux cases « Revoir l’indice »).
    await user.click(screen.getAllByRole('button', { name: 'Revoir l’indice' })[0]!);
    expect(freeHints(server)).toHaveLength(1);
    // Sur la même question, l'objet Indice renforce (2e rang) et en consomme un.
    await user.click(screen.getByRole('button', { name: /Utiliser un autre Indice, il t’en reste \d+/ }));
    expect(await screen.findByText('Indice renforcé :')).toBeInTheDocument();
    expect(items(server)).toHaveLength(1);
    expect(server.calls.some((c) => c.path.endsWith('/answers'))).toBe(false);
  });

  it('indice pris : la bulle se rouvre sans rien consommer de plus', async () => {
    const { user, server } = renderApp(PATH, { fakeTimers: true, inventory: { bouclier: 0, soin: 0, indice: 1 } });
    server.overview.equipped = ['indice'];
    await skipIntro(user);
    await user.click(screen.getByRole('button', { name: 'Indice gratuit, 3 restants' }));
    expect(await screen.findByText('Indice :')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Fermer' }));
    await user.click(screen.getByRole('button', { name: 'Revoir l’indice' }));
    expect(screen.getByText('Indice :')).toBeInTheDocument();
    expect(freeHints(server)).toHaveLength(1);
    expect(items(server)).toHaveLength(0);
  });

  it('coup critique doré « CRITIQUE ! » et son « combo », combo visible dès 2, bilan de combat', async () => {
    const play = vi.spyOn(sound, 'playSound');
    const { user, server } = renderApp(PATH, { fakeTimers: true, battleAnswers: true });
    await skipIntro(user);
    await answer(user, server);
    await wait(600);
    const scene = screen.getByTestId('battle-scene');
    expect(scene).toHaveTextContent('CRITIQUE !');
    expect(scene).toHaveTextContent('−15');
    expect(scene).not.toHaveTextContent('COMBO');
    expect(play).toHaveBeenCalledWith('combo');
    expect(play).not.toHaveBeenCalledWith('correct');
    await wait(5000);
    await answer(user, server);
    await wait(600);
    expect(screen.getByTestId('battle-scene')).toHaveTextContent('COMBO ×2');
    await wait(5000);
    // Fin du combat gagnée d'avance : le bilan reprend les compteurs du serveur.
    const battle = [...server.battles.values()].at(-1)!;
    const question = { ...battle.state.question!, stage: 'piege' as const };
    battle.state = { ...battle.state, question, mobsDefeated: 4, bossLives: 1, damage: 110, criticals: 6, maxCombo: 3 };
    await answer(user, server);
    await wait(30_000);
    await openChest(user);
    await user.click(await screen.findByRole('button', { name: 'Voir mon récap' }));
    const stats = await screen.findByLabelText('Bilan du combat');
    expect(stats).toHaveTextContent(`Dégâts${battle.state.damage}`);
    expect(stats).toHaveTextContent(`Critiques${battle.state.criticals}`);
    expect(stats).toHaveTextContent('Combo max×3');
  });

  it('après un indice gratuit : −30 % d’XP (−7), sans « CRITIQUE » ; après l’objet Indice : pleine XP (−10)', async () => {
    const play = vi.spyOn(sound, 'playSound');
    const { user, server } = renderApp(PATH, {
      fakeTimers: true,
      battleAnswers: true,
      inventory: { bouclier: 0, soin: 0, indice: 1 },
    });
    server.overview.equipped = ['indice'];
    await skipIntro(user);
    // 1er indice : gratuit (−30 % d'XP).
    await user.click(screen.getByRole('button', { name: 'Indice gratuit, 3 restants' }));
    await screen.findByText('Indice :');
    await user.click(screen.getByRole('button', { name: 'Fermer' }));
    await answer(user, server);
    await wait(600);
    let scene = screen.getByTestId('battle-scene');
    expect(scene).toHaveTextContent('−7');
    expect(scene).not.toHaveTextContent('CRITIQUE');
    // 1re réponse correcte sans critique : combo encore sous le seuil visible, son « correct ».
    expect(play).not.toHaveBeenCalledWith('combo');
    // Question suivante : indice gratuit, puis objet Indice sur la même question (renforcé).
    await wait(5000);
    await user.click(screen.getByRole('button', { name: /Indice gratuit, \d+ restants/ }));
    expect(await screen.findByText('Indice :')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Utiliser un autre Indice/ }));
    expect(await screen.findByText('Indice renforcé :')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Fermer' }));
    await answer(user, server);
    await wait(600);
    scene = screen.getByTestId('battle-scene');
    // Objet Indice : pas de perte d'XP (10), toujours pas de critique.
    expect(scene).toHaveTextContent('−10');
    expect(scene).not.toHaveTextContent('CRITIQUE');
    expect(scene.querySelector('[data-shot="critical"]')).toBeNull();
  });

  it.each([true, false])('réglage « Effets sonores » transmis au combat (%s)', async (soundOn) => {
    const enable = vi.spyOn(sound, 'setSoundEnabled');
    const { user } = renderApp(PATH, { fakeTimers: true, profiles: [makeProfile({ soundOn })] });
    await skipIntro(user);
    expect(enable).toHaveBeenLastCalledWith(soundOn);
  });

  it('sans objet équipé : l’indice gratuit du combat est disponible (3), le stock du sac ne sert pas', async () => {
    const { user, server } = renderApp(PATH, { fakeTimers: true, inventory: { bouclier: 0, soin: 0, indice: 3 } });
    await skipIntro(user);
    expect(screen.getByRole('button', { name: 'Indice gratuit, 3 restants' })).toBeInTheDocument();
    expect(items(server)).toHaveLength(0);
    expect(freeHints(server)).toHaveLength(0);
  });

  it('pause : le boss garde ses vies, on peut reprendre', async () => {
    const { user } = renderApp(PATH, { fakeTimers: true });
    await skipIntro(user);
    await user.click(screen.getByRole('button', { name: 'Pause' }));
    expect(screen.getByRole('alertdialog', { name: 'Pause' })).toHaveTextContent('le boss garde ses vies');
    await user.click(screen.getByRole('button', { name: 'Reprendre' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('pas de Pause pendant les dialogues avant combat ; ensuite, quitter est confirmé avant de sortir', async () => {
    const { user } = renderApp(PATH, { fakeTimers: true });
    await screen.findByTestId('battle-intro');
    expect(screen.queryByRole('button', { name: 'Pause' })).not.toBeInTheDocument();
    await skipIntro(user);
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

  it('équipements du HUD : une seule ligne, cases de 44 px jamais réduites (même taille, même base, espacement régulier)', async () => {
    const { user, server } = renderApp(PATH, { fakeTimers: true });
    server.overview.equipped = ['bouclier', 'soin', 'indice'];
    await skipIntro(user);
    const bar = screen.getByLabelText('Objets équipés');
    // Jamais de retour à la ligne, espacement régulier.
    expect(bar).toHaveClass('flex', 'flex-nowrap', 'gap-1.5');
    // Chaque case garde sa cible de 44 px (jamais rognée si la ligne est serrée, téléphone compris).
    const slots = [...bar.children];
    // En tête, l'indice gratuit du combat (ADR 0072) tant qu'il en reste, puis les 3 cases.
    expect(slots).toHaveLength(4);
    expect(slots[0]).toHaveAccessibleName(/Indice gratuit, \d+ restants?/);
    for (const slot of slots.slice(1)) expect(slot).toHaveClass('h-11', 'w-11', 'shrink-0');
    // Le reste de la ligne du HUD est inchangé : signalement puis Pause, pastilles de 44 px.
    const row = screen.getByRole('button', { name: 'Pause' }).parentElement!;
    expect(row.lastElementChild).toHaveClass('h-11', 'w-11');
    expect(row.lastElementChild!.previousElementSibling).toHaveClass('h-11', 'w-11');
  });

  it.each([
    ['tir', true],
    ['riposte', false],
  ])('animation (%s) : sous le HUD, à la place de l’énoncé et des réponses, puis retour', async (_, right) => {
    const { user, server, container } = renderApp(PATH, { fakeTimers: true, battleAnswers: right });
    await skipIntro(user);
    await answer(user, server);
    await wait(1000); // au milieu de l'animation
    const hud = container.querySelector('[data-hud-slot]')!;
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
    await wait(right ? 4000 : 2500); // tir : + invocation du mob suivant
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
