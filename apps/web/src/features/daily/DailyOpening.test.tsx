import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'motion/react';
import { MemoryRouter } from 'react-router';
import type { Chest } from '@epicademie/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createQueryClient } from '../../shared/api/queryClient.ts';
import { createFakeApi, makeDaily, makeFire } from '../../testing/fakeApi.ts';
import { DailyOpening } from './DailyOpening.tsx';
import { Flame } from './Flame.tsx';
import { flameScale } from './flameLook.ts';

const small: Chest = {
  rarity: 'epique',
  startRarity: 'epique',
  from: 'Feu de la semaine',
  items: { soin: 1 },
  coins: 65,
  diamonds: 0,
  hero: null,
};

function open({ path = '/hub', reduced = false, day = '2026-12-01', logs = 3, chests = [] as Chest[] } = {}) {
  const server = createFakeApi({ daily: makeDaily(day, { fire: makeFire(day, logs) }), fireChests: chests });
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

  it('une fois par jour : écran plein, la flamme naît au centre et la ligne est en bas, sans texte de pression', async () => {
    const first = open();
    await wait(50);
    expect(shown()).toBeInTheDocument();
    const flame = within(shown()!.querySelector('[data-testid="opening-flame"]')!);
    expect(flame.getByTestId('flame')).toBeInTheDocument();
    expect(within(shown()!).getAllByTestId('week-station')).toHaveLength(7);
    // La flamme a sa place sur la ligne (dernière station jouée).
    expect(shown()!.querySelector('[data-flame-target]')).not.toBeNull();
    // Aucun message : ni pression, ni compte — seules les lettres des stations (plan de métro).
    expect(shown()!.textContent).toBe('LMMJVSD');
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

  it('passée avec Échap', async () => {
    open();
    await wait(50);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(shown()).not.toBeInTheDocument();
  });

  it('jour de récompense : un toucher mène à l’écran du coffre, puis l’accueil', async () => {
    open({ logs: 4, chests: [small] });
    await wait(50);
    tap();
    expect(shown()).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Ouvrir le coffre/ }));
    // Un court tremblement, puis le coffre s'ouvre.
    await wait(500);
    expect(screen.getByText('+65 pièces')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(shown()).not.toBeInTheDocument();
  });

  it('ni hors de l’accueil, ni sans jour joué cette semaine', async () => {
    open({ path: '/progres' });
    await wait(50);
    expect(shown()).not.toBeInTheDocument();
    open({ logs: 0 });
    await wait(50);
    expect(shown()).not.toBeInTheDocument();
    // Le jour est compté vu : le feu né en jouant n'ouvrira rien avant demain.
    expect(Object.values(localStorage)).toContain('2026-12-01');
  });

  it('animations réduites : pas d’écran animé, seuls les coffres rattrapés sont montrés', async () => {
    open({ reduced: true, logs: 4, chests: [small] });
    await wait(50);
    expect(shown()).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Ouvrir le coffre/ }));
    await wait(500);
    expect(screen.getByText('+65 pièces')).toBeInTheDocument();
  });

  it('animations réduites sans coffre : rien n’est montré', async () => {
    open({ reduced: true });
    await wait(50);
    expect(shown()).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(Object.values(localStorage)).toContain('2026-12-01');
  });
});

describe('flamme', () => {
  const images = (reduced: boolean) => {
    const view = render(
      <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
        <Flame size={64} days={3} />
      </MotionConfig>,
    );
    const found = [...view.container.querySelectorAll('img')].map((i) => ({
      name: /flame\/([\w-]+)\.webp/.exec(i.src)?.[1],
      motion: i.parentElement!.tagName,
    }));
    view.unmount();
    return found;
  };

  it('quatre couches animées ; image complète figée avec les animations réduites', () => {
    expect(images(false).map((i) => i.name)).toEqual([
      'couche-rouge',
      'couche-jaune',
      'couche-volute',
      'couche-etincelles',
    ]);
    expect(images(true)).toEqual([{ name: 'complete', motion: 'SPAN' }]);
  });

  it('plus grande avec les jours joués', () => {
    expect(flameScale(7)).toBe(1);
    expect(flameScale(1)).toBeLessThan(flameScale(4));
  });
});
