import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { chaptersOf } from '@epicademie/content';
import type { SkillProgress } from '@epicademie/shared';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

const due = (skillId: string): SkillProgress => ({
  skillId,
  stage: 2,
  due: '2026-01-01',
  attempts: 10,
  correct: 10,
  recent: Array.from({ length: 10 }, () => true),
  maintained: 0,
  best: 5,
  lastPracticed: '2025-12-25',
});
const ENGLISH = chaptersOf('anglais', '5e')[0]!.skills[0]!.id;

describe('écran Entraînement', () => {
  it('titre explicite et matières affichées', async () => {
    renderApp('/jouer/entrainement');
    expect(await screen.findByRole('heading', { level: 1, name: 'Entraînement : choisis ta matière' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Maths' })).toBeInTheDocument();
  });

  it('ni « Surprends-moi » ni « Révisions du jour », même avec des notions à revoir', async () => {
    renderApp('/jouer/entrainement', { skills: [due(ENGLISH), due('m5-tables')] });
    expect(await screen.findByRole('button', { name: 'Maths' })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('button', { name: /Surprends-moi|Révisions du jour/ })).toBeNull());
  });

  it('page d’une matière : pas de « Révisions du jour », la notion à revoir reste signalée', async () => {
    renderApp('/jouer/entrainement/maths', { skills: [due('m5-tables')] });
    expect(await screen.findByText('1 à revoir')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Révisions du jour/ })).not.toBeInTheDocument();
  });

  it('proposition de chapitre : texte foncé (contraste AA)', async () => {
    renderApp('/jouer/entrainement/maths');
    expect(await screen.findByText(/^Je te propose ·/)).toHaveClass('text-[color:var(--text-on-light)]');
  });

  it('révisions : le bilan reste affiché quand plus rien n’est à revoir', { timeout: 90_000 }, async () => {
    const { user, server } = renderApp('/partie/entrainement/revisions/toutes', { skills: [due('m5-tables')] });
    const key = /^(OK|Je ne sais pas : un indice)$/;
    await screen.findByRole('button', { name: key });
    // Après la partie, la notion n'est plus à revoir.
    server.override('listSkills', () => []);
    const finished = () => server.calls.some((c) => c.path.endsWith('/finish'));
    for (let i = 0; i < 80 && !finished(); i++) {
      const step = screen.queryByRole('button', { name: /^Suivant|^Continuer$|Oui, j’essaie/ });
      if (step) {
        await user.click(step);
        continue;
      }
      const ok = await screen.findByRole('button', { name: key }, { timeout: 4000 }).catch(() => null);
      if (!ok) continue;
      // Toujours faux (−1), au 1er comme au 2e essai.
      await user.keyboard('-1{Enter}');
      if (await screen.findByText(/Essaie encore !/).catch(() => null)) await user.keyboard('-1{Enter}');
      await waitFor(() => expect(screen.queryByRole('button', { name: key })).not.toBeInTheDocument());
    }
    expect(finished()).toBe(true);
    await waitFor(() => expect(server.calls.filter((c) => c.path.endsWith('/skills')).length).toBeGreaterThan(1));
    expect(await screen.findByText(/On s’accroche/)).toBeInTheDocument();
  });
});
