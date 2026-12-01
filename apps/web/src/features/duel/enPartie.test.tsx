import { act, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { generate } from '@epicademie/content';
import type { ArenaView } from '@epicademie/shared';
import { sockets } from '../../testing/fakeSocket.ts';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

/** Invitations reçues pendant une partie : elles attendent la fin, rien ne couvre le jeu. */
const TRAINING = '/partie/entrainement/m5-calcul/m5-tables';
const from = { id: '22222222-2222-4222-8222-222222222222', name: 'Tom', hero: 'alex' as const };
const invite = { duelId: 'd1', from, subject: 'maths' as const };
const arenaInvite = { arenaId: 'a1', from, chapterId: 'm5-calcul' };
const serverSays = (event: string, arg: unknown) => {
  act(() => {
    sockets.at(-1)?.fire(event, arg);
  });
};
const emitted = () => sockets.at(-1)?.emitted.map(([event]) => event) ?? [];

type App = ReturnType<typeof renderApp>;

async function type({ user }: App, text: string) {
  for (const key of text) await user.click(screen.getByRole('button', { name: key === '-' ? 'Moins' : key }));
  await user.click(screen.getByRole('button', { name: 'OK' }));
}

/** Joue la série jusqu'au bilan : une erreur, puis la bonne réponse au 2e essai. */
async function finishSeries(app: App) {
  const calls = (end: string) => app.server.calls.filter((c) => c.path.endsWith(end));
  for (let i = 0; i < 30 && calls('/finish').length === 0; i++) {
    const step = screen.queryByRole('button', { name: /^Suivant|^Continuer$|Oui, j’essaie/ });
    if (step) {
      await app.user.click(step);
      continue;
    }
    if (!(await screen.findByRole('button', { name: 'OK' }, { timeout: 4000 }).catch(() => null))) continue;
    await type(app, '-1');
    if (await screen.findByText(/Essaie encore !/).catch(() => null)) {
      const sent = calls('/answers').at(-1)?.body as { skillId: string; level: 1 | 2 | 3; seed: number };
      const { answer } = generate(sent.skillId, sent.level, sent.seed);
      await type(app, answer.kind === 'number' ? answer.value.n.toString() : '');
    }
    await waitFor(() => expect(screen.queryByRole('button', { name: 'OK' })).not.toBeInTheDocument());
  }
  await screen.findByText(/On s’accroche/);
}

async function startSeries() {
  const app = renderApp(TRAINING);
  await screen.findByRole('button', { name: 'OK' });
  return app;
}

describe('invitations pendant une partie', () => {
  it('Entraînement : rien ne s’affiche pendant la série, puis au bilan', { timeout: 90_000 }, async () => {
    const app = await startSeries();
    serverSays('duel:invite', invite);
    serverSays('arena:invite', arenaInvite);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByText(/te propose un duel|t’invite en Duel/)).not.toBeInTheDocument();
    await finishSeries(app);
    expect(await screen.findByText(/te propose un duel en direct : Maths/)).toBeInTheDocument();
    expect(screen.getByText(/t’invite en Duel/)).toBeInTheDocument();
  });

  it('expirées avant la fin : rien au bilan, et rien n’est envoyé à leur auteur', { timeout: 90_000 }, async () => {
    const app = await startSeries();
    serverSays('duel:invite', invite);
    serverSays('arena:invite', arenaInvite);
    serverSays('duel:closed', 'd1');
    serverSays('arena:closed', 'a1');
    await finishSeries(app);
    expect(screen.queryByText(/te propose un duel|t’invite en Duel/)).not.toBeInTheDocument();
    // Le refus vient de l'expiration côté serveur : l'appareil de l'invité n'ajoute rien.
    expect(emitted()).not.toContain('duel:respond');
    expect(emitted()).not.toContain('arena:respond');
  });

  it('le rappel d’un duel commencé attend aussi la fin de la partie', async () => {
    await startSeries();
    const fighter = { ...from, lives: 5, shield: false, roundsWon: 0, away: false };
    serverSays('duel', { id: 'd1', subject: 'maths', phase: 'playing', you: fighter, opponent: fighter });
    expect(screen.queryByText('Votre duel a commencé !')).not.toBeInTheDocument();
  });

  it('un message reste affiché comme avant', async () => {
    await startSeries();
    serverSays('chat', { from, text: 'Bien joué !', at: Date.now() });
    expect(screen.getByRole('alert')).toHaveTextContent('Bien joué !');
  });

  it('toute adresse de partie sans autre signal (Défi) : l’invitation attend d’en sortir', async () => {
    const { user } = renderApp('/partie/defi/chrono/maths');
    await screen.findByRole('link', { name: /Retour/ }).catch(() => screen.findByRole('button', { name: /Retour/ }));
    serverSays('duel:invite', invite);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Retour/ }));
    expect(await screen.findByText(/te propose un duel/)).toBeInTheDocument();
  });

  it('Arène : en attente pendant le combat, affichée dès qu’il est fini', async () => {
    renderApp('/arene');
    await screen.findByRole('button', { name: /Duel en direct/ });
    const arena: ArenaView = {
      id: 'a0',
      chapterId: 'm5-calcul',
      hostId: from.id,
      phase: 'playing',
      players: [],
      turnId: null,
      turn: 1,
      question: null,
      deadline: null,
      waitingFor: null,
      last: null,
      winnerId: null,
    };
    serverSays('arena', arena);
    serverSays('duel:invite', invite);
    expect(screen.queryByText(/te propose un duel/)).not.toBeInTheDocument();
    serverSays('arena', { ...arena, phase: 'over' });
    expect(await screen.findByText(/te propose un duel/)).toBeInTheDocument();
  });
});
