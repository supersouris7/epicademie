import { act, fireEvent, render, screen } from '@testing-library/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'motion/react';
import { MemoryRouter } from 'react-router';
import type { Chest } from '@epicademie/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createQueryClient } from '../../shared/api/queryClient.ts';
import { createFakeApi, makeDaily, makeStreak } from '../../testing/fakeApi.ts';
import { DailyOpening } from './DailyOpening.tsx';
import { Flame } from './Flame.tsx';
import { flameScale } from './flameLook.ts';

const small: Chest = {
  rarity: 'rare',
  from: 'Série quotidienne',
  items: { soin: 1 },
  coins: 20,
  diamonds: 0,
  hero: null,
};

function open({ path = '/hub', reduced = false, day = '2026-12-01', days = 5, chests = [] as Chest[] } = {}) {
  const server = createFakeApi({ daily: makeDaily(day, { streak: makeStreak(days) }), streakChests: chests });
  vi.stubGlobal('fetch', server.fetch);
  const profileId = [...server.profiles.keys()][0]!;
  return render(
    <QueryClientProvider client={createQueryClient()}>
      <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
        <MemoryRouter initialEntries={[path]}>
          <DailyOpening profileId={profileId} />
        </MemoryRouter>
      </MotionConfig>
    </QueryClientProvider>,
  );
}

/** Laisse passer le temps simulé (réponse du serveur comprise). */
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
const shown = () => screen.queryByTestId('daily-opening');
const tap = () => fireEvent.click(shown()!);

describe('ouverture du jour', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });

  it('une fois par jour : écran plein avec le nombre de jours et la barre de la série, sans message de coffre', async () => {
    const first = open();
    await wait(50);
    expect(shown()).toHaveTextContent('5jours d’affilée !');
    expect(shown()).toHaveTextContent('Touche l’écran pour jouer');
    // La barre de la série (avec ses coffres), non cliquable : l'écran entier est le bouton.
    expect(screen.getByRole('list', { name: /^Série quotidienne/ })).toBeInTheDocument();
    expect(screen.getAllByTestId('streak-chest')).toHaveLength(2);
    expect(screen.getByTestId('opening-fire')).toBeInTheDocument();
    expect(shown()).not.toHaveTextContent(/coffre/i);
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    tap();
    expect(shown()).not.toBeInTheDocument();
    first.unmount();
    const again = open();
    await wait(50);
    expect(shown()).not.toBeInTheDocument();
    again.unmount();
    open({ day: '2026-12-02' });
    await wait(50);
    expect(shown()).toBeInTheDocument();
  });

  it('premier jour : la série commence', async () => {
    open({ days: 1 });
    await wait(50);
    expect(shown()).toHaveTextContent('1jour : la série commence !');
  });

  it('passée avec Échap', async () => {
    open();
    await wait(50);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(shown()).not.toBeInTheDocument();
  });

  it('jour de récompense : un toucher mène à l’écran du coffre, puis retour au jeu', async () => {
    open({ days: 4, chests: [small] });
    await wait(50);
    expect(shown()).toHaveTextContent('Touche pour récupérer ta récompense');
    tap();
    expect(shown()).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Ouvrir le coffre/ }));
    // Un court tremblement, puis le coffre s'ouvre.
    await wait(500);
    expect(screen.getByText('+20 pièces')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(shown()).not.toBeInTheDocument();
  });

  it('ni hors de l’accueil, ni sans jour joué', async () => {
    open({ path: '/progres' });
    await wait(50);
    expect(shown()).not.toBeInTheDocument();
    open({ days: 0 });
    await wait(50);
    expect(shown()).not.toBeInTheDocument();
    // Le jour est compté vu : la série née en jouant n'ouvrira rien avant demain.
    expect(Object.values(localStorage)).toContain('2026-12-01');
  });

  it('animations réduites : écran figé, tout est lisible tout de suite', async () => {
    open({ reduced: true });
    await wait(50);
    expect(shown()).toHaveTextContent('5jours d’affilée !');
    expect(shown()).toHaveTextContent('Touche l’écran pour jouer');
    expect(screen.getByRole('list', { name: 'Série quotidienne : 5 jours d’affilée' })).toBeInTheDocument();
    expect(screen.getByTestId('opening-fire')).toHaveAttribute('data-still', 'true');
    expect(screen.getByTestId('opening-count')).not.toHaveStyle({ opacity: '0' });
  });
});

describe('flamme', () => {
  const images = (reduced: boolean) => {
    const view = render(
      <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
        <Flame size={64} />
      </MotionConfig>,
    );
    const found = [...view.container.querySelectorAll('img')].map((i) => ({
      name: /flame\/(\w+)\.webp/.exec(i.src)?.[1],
      animated: i.parentElement!.classList.contains('flame-flicker'),
    }));
    view.unmount();
    return found;
  };

  it('la première image qui vacille ; figée avec les animations réduites', () => {
    expect(images(false)).toEqual([{ name: 'strip', animated: true }]);
    expect(images(true)).toEqual([{ name: 'strip', animated: false }]);
  });

  it('plus grande avec les jours joués', () => {
    expect(flameScale(7)).toBe(1);
    expect(flameScale(1)).toBeLessThan(flameScale(4));
  });
});
