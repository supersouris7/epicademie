import { act, fireEvent, render, screen } from '@testing-library/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'motion/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createQueryClient } from '../../shared/api/queryClient.ts';
import { createFakeApi, makeDaily } from '../../testing/fakeApi.ts';
import { DailyOpening } from './DailyOpening.tsx';
import { Flame } from './Flame.tsx';
import { flameLook } from './flameLook.ts';

const NAME = 'Fermer l’animation de la flamme';

function open({ path = '/hub', reduced = false, day = '2026-12-01' } = {}) {
  const server = createFakeApi({ daily: makeDaily(day) });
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
const shown = () => screen.queryByRole('button', { name: NAME });

describe('animation d’ouverture', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });

  it('une fois par jour : se termine seule en une seconde et demie, sans aucun texte', async () => {
    const first = open();
    await wait(50);
    expect(shown()).toHaveTextContent('');
    await wait(1300);
    expect(shown()).toBeInTheDocument();
    await wait(300);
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

  it('passée d’un toucher', async () => {
    open();
    await wait(50);
    fireEvent.click(shown()!);
    expect(shown()).not.toBeInTheDocument();
  });

  it('passée avec Échap', async () => {
    open();
    await wait(50);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(shown()).not.toBeInTheDocument();
  });

  it('ni hors de l’accueil, ni avec les animations réduites', async () => {
    open({ path: '/progres' });
    await wait(50);
    expect(shown()).not.toBeInTheDocument();
    open({ reduced: true });
    await wait(50);
    expect(shown()).not.toBeInTheDocument();
  });
});

describe('flamme', () => {
  const images = (reduced: boolean) => {
    const view = render(
      <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
        <Flame size={64} days={3} />
      </MotionConfig>,
    );
    const names = [...view.container.querySelectorAll('img')].map((i) => /flame\/(\w+)\.webp/.exec(i.src)?.[1]);
    view.unmount();
    return names;
  };

  it('quatre couches animées ; figée (image complète) avec les animations réduites', () => {
    expect(new Set(images(false))).toEqual(new Set(['grande', 'coeur', 'volute', 'etincelles']));
    expect(images(true)).toEqual(['complete']);
  });

  it('plus grande et plus vive avec les jours joués', () => {
    expect(flameLook(7).scale).toBe(1);
    expect(flameLook(1).scale).toBeLessThan(flameLook(4).scale);
    expect(flameLook(7).period).toBeLessThan(flameLook(1).period);
  });
});
