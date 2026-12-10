import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { generate } from '@epicademie/content';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);
// Tirage figé : la graine 1 à chaque question, dont on connaît donc la réponse d'avance.
vi.mock('../../shared/lib/dates.ts', async (original) => ({
  ...(await original<typeof import('../../shared/lib/dates.ts')>()),
  randomSeed: () => 1,
}));

const level = () => screen.queryByTestId('bar-energy')?.getAttribute('data-level') ?? null;
const flame = () => screen.queryByTestId('bar-fire')?.getAttribute('data-level') ?? null;

describe('feu de l’Entraînement', () => {
  it('braises à 4 bonnes réponses d’affilée, feu à 5 sur la série', { timeout: 60_000 }, async () => {
    const { user, server } = renderApp('/partie/entrainement/m5-calcul/m5-tables');
    const sent = () => server.calls.filter((c) => c.path.endsWith('/answers'));
    const seen: (string | null)[] = [];
    const burned: (string | null)[] = [];
    for (let i = 0; i < 5; i++) {
      await screen.findByRole('button', { name: 'OK' }, { timeout: 4000 });
      // Le niveau monte avec les réussites : la réponse attendue suit celui qui est affiché.
      const shown = Number(
        screen
          .getByRole('img', { name: /^Difficulté \d sur 5$/ })
          .getAttribute('aria-label')!
          .split(' ')[1],
      ) as 1 | 2 | 3;
      const { answer } = generate('m5-tables', shown, 1);
      if (answer.kind !== 'number') throw new Error('réponse attendue : nombre');
      const before = sent().length;
      for (const key of String(answer.value.n)) await user.click(screen.getByRole('button', { name: key }));
      await user.click(screen.getByRole('button', { name: 'OK' }));
      await waitFor(() => expect(sent()).toHaveLength(before + 1));
      seen.push(level());
      burned.push(flame());
      // Bonne réponse : la question suivante arrive toute seule.
      if (seen.length < 5) {
        await waitFor(() => expect(screen.queryByRole('button', { name: 'OK' })).not.toBeInTheDocument(), {
          timeout: 8000,
        });
      }
    }
    expect(seen).toEqual([null, null, null, 'arcs', 'dense']);
    // Le feu (braises à 4, feu doux à 5) brûle dans la partie jouée de la même barre.
    expect(burned).toEqual([null, null, null, 'embers', 'flames']);
    const series = screen.getByRole('progressbar', { name: 'Progression de la série' });
    expect(series.parentElement).toContainElement(screen.getByTestId('bar-fire'));
    expect(series.parentElement).toContainElement(screen.getByTestId('bar-energy'));
  });
});
