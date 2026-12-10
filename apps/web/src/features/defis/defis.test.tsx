import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { makeProfile } from '../../testing/fakeApi.ts';
import { medalled } from '../../testing/medals.ts';
import { renderApp } from '../../testing/renderApp.tsx';
import { passDelay } from '../../testing/passDelay.ts';
import * as sound from '../../shared/lib/sound.ts';
import { PersonalRecord } from './DefiPlay.tsx';

// Tirage figé : la question est toujours « Calcule 3 × 2. » (réponse 6).
const answer = async (user: ReturnType<typeof renderApp>['user'], digit: string) => {
  await user.click(screen.getByRole('button', { name: new RegExp(`^${digit}$`) }));
  await user.click(screen.getByRole('button', { name: 'OK' }));
};

/** « C'est parti ! » puis le compte à rebours 3-2-1 : la partie commence. */
const go = async (user: ReturnType<typeof renderApp>['user']) => {
  await user.click(await screen.findByRole('button', { name: /C’est parti/ }));
  // Le décompte s'affiche par-dessus l'écran de jeu, puis la partie reprend.
  await screen.findByTestId('compte-a-rebours');
  await waitFor(() => expect(screen.queryByTestId('compte-a-rebours')).not.toBeInTheDocument(), { timeout: 4000 });
};

/** Sortie d'un défi : Pause, « Quitter le défi », puis confirmation. */
const quit = async (user: ReturnType<typeof renderApp>['user']) => {
  await user.click(await screen.findByRole('button', { name: 'Pause' }));
  await user.click(screen.getByRole('button', { name: 'Quitter le défi' }));
  await passDelay();
  await user.click(screen.getByRole('button', { name: 'Quitter le défi' }));
};

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

/** Maths débloquées en défi : cinq notions en or. */
const GOLD = { skills: medalled(5, 5) };

describe('défis', () => {
  afterEach(() => vi.restoreAllMocks());

  it('Contre-la-montre : règles, chronomètre, arrêt et résultats', async () => {
    const { user } = renderApp('/partie/defi/chrono/maths', GOLD);
    expect(await screen.findByRole('list', { name: 'Règles' })).toHaveTextContent(/60 s.*au départ/);
    await go(user);
    expect(await screen.findByRole('timer')).toHaveTextContent(/⏱ (60|59) s/);
    expect(screen.getByRole('progressbar', { name: 'Temps restant' })).toBeInTheDocument();
    expect(screen.getByLabelText('0 points')).toBeInTheDocument();
    // HUD de combat réutilisé : cadre, portrait et jauge segmentée (10 cases) ; record lisible.
    expect(screen.getByRole('progressbar', { name: 'Temps restant' })).toHaveAttribute('aria-valuenow', '100');
    expect(screen.getByText(/^Record \d+$/)).toBeInTheDocument();
    await quit(user);
    expect(await screen.findByTestId('end-value')).toHaveTextContent('0');
  });

  it('Pause : le chronomètre et la question sont figés, puis reprennent', async () => {
    // Instant entier : avec des décimales, les soustractions peuvent laisser 50,000…1 s, affichées 51 s.
    const start = Math.round(performance.now());
    const clock = vi.spyOn(performance, 'now').mockReturnValue(start);
    const { user } = renderApp('/partie/defi/chrono/maths', GOLD);
    await go(user);
    await user.click(screen.getByRole('button', { name: 'Pause' }));
    expect(screen.getByRole('main', { hidden: true }).parentElement).toHaveClass('invisible');
    // 100 s de pause : plus que la durée du défi, qui ne se termine pas.
    clock.mockReturnValue(start + 100_000);
    await act(() => new Promise((r) => setTimeout(r, 250)));
    expect(screen.getByRole('timer', { hidden: true })).toHaveTextContent('⏱ 60 s');
    await user.click(screen.getByRole('button', { name: 'Reprendre' }));
    expect(screen.getByRole('main').parentElement).not.toHaveClass('invisible');
    clock.mockReturnValue(start + 110_000);
    await waitFor(() => expect(screen.getByRole('timer')).toHaveTextContent('⏱ 50 s'));
  });

  it('Signalement pendant un défi : le temps est figé le temps de la saisie', async () => {
    const { user } = renderApp('/partie/defi/chrono/maths', GOLD);
    await go(user);
    await user.click(screen.getByRole('button', { name: 'Signaler cette question' }));
    expect(screen.getByRole('main', { hidden: true }).parentElement).toHaveClass('invisible');
    await user.click(screen.getByRole('button', { name: 'Annuler' }));
    expect(screen.getByRole('main').parentElement).not.toHaveClass('invisible');
  });

  it('Survie : trois cœurs au départ', async () => {
    const { user } = renderApp('/partie/defi/survie/maths', GOLD);
    await go(user);
    expect(await screen.findByRole('img', { name: '3 cœurs sur 3' })).toBeInTheDocument();
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
  });

  it('depuis l’accueil : les défis sont jouables', async () => {
    const { user } = renderApp('/hub', GOLD);
    await user.click(await screen.findByRole('button', { name: /Survie/ }));
    await user.click(await screen.findByRole('button', { name: 'Maths' }));
    expect(await screen.findByRole('list', { name: 'Règles' })).toHaveTextContent(/3 cœurs.*un de moins si c’est faux/);
  });

  it('bonne réponse : « CRITIQUE ! » ; flamme à partir de 2 d’affilée, éteinte par une erreur', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const play = vi.spyOn(sound, 'playSound');
    const { user } = renderApp('/partie/defi/survie/maths', GOLD);
    await go(user);
    await answer(user, '6');
    expect(await screen.findByRole('status')).toHaveTextContent(/CRITIQUE ! \+\d+/);
    expect(screen.queryByText(/COMBO/)).not.toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());
    // Tirage figé : même question, le champ garde la saisie précédente.
    await user.click(screen.getByRole('button', { name: 'Effacer' }));
    await answer(user, '6');
    expect(await screen.findByText(/COMBO ×2/)).toBeInTheDocument();
    expect(play).toHaveBeenLastCalledWith('combo');
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());
    // Tirage figé : même question, le champ garde la saisie précédente.
    await user.click(screen.getByRole('button', { name: 'Effacer' }));
    await answer(user, '5');
    await waitFor(() => expect(screen.queryByText(/COMBO/)).not.toBeInTheDocument());
  });

  it('bonne réponse lente (sans bonus de rapidité) : des points, pas de « CRITIQUE ! »', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const start = Math.round(performance.now());
    const clock = vi.spyOn(performance, 'now').mockReturnValue(start);
    const { user } = renderApp('/partie/defi/survie/maths', GOLD);
    await go(user);
    clock.mockReturnValue(start + 60_000);
    await answer(user, '6');
    expect(await screen.findByRole('status')).toHaveTextContent(/^Juste ! \+\d+$/);
    expect(screen.queryByText(/CRITIQUE/)).not.toBeInTheDocument();
  });

  it('règles : trois grosses règles, sans petites explications', async () => {
    renderApp('/partie/defi/chrono/maths', GOLD);
    expect(await screen.findByRole('list', { name: 'Règles' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.queryByText(/COMBO|Points ×m|CRITIQUE/)).not.toBeInTheDocument();
    // Une seule mention courte, hors des pastilles.
    expect(await screen.findByText('Plus de notions = plus de points !')).toBeInTheDocument();
  });

  it('Questions à revoir : question, réponse donnée, bonne réponse et explication', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { user } = renderApp('/partie/defi/survie/maths', GOLD);
    await go(user);
    expect(await screen.findByText('Calcule 3 × 2.')).toBeInTheDocument();
    await answer(user, '5');
    expect(await screen.findByRole('status')).toHaveTextContent('Pas encore ! −1 cœur, la série repart');
    await quit(user);
    await user.click(await screen.findByRole('button', { name: /Questions à revoir \(1\)/ }));
    const list = screen.getByRole('list', { name: 'Questions à revoir' });
    expect(list).toHaveTextContent('Calcule 3 × 2.');
    expect(list).toHaveTextContent('Ta réponse : 5');
    expect(list).toHaveTextContent('Bonne réponse : 6');
    expect(list).toHaveTextContent('Tu veux réessayer une question du même type ?');
  });

  it('Survie, dernière vie : le portrait pulse en rouge, sans symbole sur la barre', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { user, container } = renderApp('/partie/defi/survie/maths', GOLD);
    await go(user);
    for (const hearts of [2, 1]) {
      expect(container.querySelector('[data-danger-halo]')).toBeNull();
      if (hearts === 1) {
        await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());
        // Tirage figé : même question, le champ garde la saisie précédente.
        await user.click(screen.getByRole('button', { name: 'Effacer' }));
      }
      await answer(user, '5');
      expect(await screen.findByRole('img', { name: `${hearts} cœurs sur 3` })).toBeInTheDocument();
    }
    expect(container.querySelector('header [data-danger-halo]')).not.toBeNull();
    expect(container.querySelector('[data-alert-symbol]')).toBeNull();
    expect(screen.getByText('Dernière vie')).toBeInTheDocument();
  });

  it.each([true, false])('Survie, vie perdue : son de dégât (effets sonores : %s)', async (soundOn) => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const play = vi.spyOn(sound, 'playSound');
    const enable = vi.spyOn(sound, 'setSoundEnabled');
    const { user } = renderApp('/partie/defi/survie/maths', { ...GOLD, profiles: [makeProfile({ soundOn })] });
    await go(user);
    await answer(user, '5');
    expect(play).toHaveBeenCalledWith('hurt');
    expect(enable).toHaveBeenLastCalledWith(soundOn);
  });

  it.each([
    { points: 40, expected: 'Encore 1 point pour le battre !' },
    { points: 38, expected: 'Encore 3 points pour le battre !' },
  ])('record à 40, partie à $points : « $expected »', ({ points, expected }) => {
    render(<PersonalRecord points={points} best={40} record={false} />);
    expect(screen.getByText(expected)).toBeInTheDocument();
  });

  it('record : celui du serveur ; l’ancien record de l’appareil lui est transmis puis effacé', async () => {
    const { id } = makeProfile();
    const key = `af:defi-pts:survie:${id}:5e:maths`;
    localStorage.setItem(key, '90');
    const { user, server } = renderApp('/partie/defi/survie/maths', {
      ...GOLD,
      defiRecords: [{ mode: 'survie', subject: 'maths', grade: '5e', points: 40 }],
    });
    expect(await screen.findByText('90 points')).toBeInTheDocument();
    await go(user);
    expect(await screen.findByRole('img', { name: '3 cœurs sur 3' })).toBeInTheDocument();
    expect(server.calls.find((c) => c.method === 'POST' && c.path.endsWith('/sessions'))?.body).toMatchObject({
      localBest: 90,
    });
    expect(localStorage.getItem(key)).toBeNull();
  });

  it('fin de défi sans nouveau record : pas de coffre, un mot encourageant', async () => {
    const { user } = renderApp('/partie/defi/survie/maths', GOLD);
    await go(user);
    await quit(user);
    await user.click(await screen.findByRole('button', { name: 'Voir mon récap' }));
    expect(await screen.findByText(/Un coffre t’attend quand tu bats ton record/)).toBeInTheDocument();
  });

  it('médaille atteinte en défi : ses coffres s’ouvrent tout de suite, leurs pièces sont comptées', async () => {
    const chest = (rarity: 'commun' | 'legendaire', coins: number) =>
      ({ rarity, items: {}, coins, diamonds: 0, hero: null }) as const;
    const { user } = renderApp('/partie/defi/survie/maths', {
      ...GOLD,
      setup: (s) =>
        s.override('finishSession', () => ({
          regular: { answered: 6, correct: 6 },
          variants: { answered: 0, correct: 0 },
          scoreOn20: 20,
          xpGained: 60,
          coinsGained: 6,
          perfect: false,
          levelBefore: 1,
          levelAfter: 1,
          skills: [],
          chest: chest('legendaire', 40),
          chests: [chest('commun', 25), chest('legendaire', 40)],
        })),
    });
    await go(user);
    await quit(user);
    // Les coffres arrivent tout seuls avant le bilan, sans bouton « coffre à ouvrir ».
    expect(await screen.findByRole('dialog', { name: 'Un coffre de bronze !' }, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /coffres? à ouvrir/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Ouvrir le coffre/ }));
    await user.click(await screen.findByRole('button', { name: 'Continuer' }));
    expect(screen.getByRole('dialog', { name: 'Un coffre de diamant !' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Ouvrir le coffre/ }));
    await user.click(await screen.findByRole('button', { name: 'Continuer' }));
    expect(await screen.findByText('+71')).toBeInTheDocument();
    expect(screen.getByText('+60')).toBeInTheDocument();
    expect(screen.getByText('2 coffres')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /coffres? à ouvrir/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/quand tu bats ton record/)).not.toBeInTheDocument();
  }, 20_000);
});
