import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { chaptersOf, isFreeChapter } from '@epicademie/content';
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
const started = (server: ReturnType<typeof renderApp>['server']) =>
  server.calls.find((c) => c.path === '/sessions')?.body as
    { chapterId: string; subject: string; skillId: string | null } | undefined;

describe('écran Entraînement', () => {
  it('titre explicite et matières affichées', async () => {
    renderApp('/jouer/entrainement');
    expect(await screen.findByRole('heading', { level: 1, name: 'Entraînement : choisis ta matière' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Maths' })).toBeInTheDocument();
    // Rien à revoir : pas de bouton de révisions.
    expect(screen.queryByRole('button', { name: /Révisions du jour/ })).not.toBeInTheDocument();
  });

  it('sous-titre de « Surprends-moi » : texte foncé (contraste AA)', async () => {
    renderApp('/jouer/entrainement');
    const subtitle = await screen.findByText('Je choisis pour toi, et c’est parti !');
    expect(subtitle).toHaveClass('text-[color:var(--text-on-light)]');
  });

  it('proposition de chapitre : texte foncé (contraste AA)', async () => {
    renderApp('/jouer/entrainement/maths');
    expect(await screen.findByText(/^Je te propose ·/)).toHaveClass('text-[color:var(--text-on-light)]');
  });

  it('« Surprends-moi » : partie lancée en 2 touches depuis l’accueil', async () => {
    const { user, server } = renderApp('/hub');
    await user.click(await screen.findByRole('button', { name: /Entraînement/ }));
    const surprise = await screen.findByRole('button', { name: /Surprends-moi/ });
    await waitFor(() => expect(surprise).toBeEnabled());
    await user.click(surprise);
    expect(await screen.findByRole('progressbar', { name: 'Progression de la série' })).toBeInTheDocument();
    await waitFor(() => expect(started(server)?.skillId).toEqual(expect.any(String)));
  });

  it('« Surprends-moi » en version gratuite : un chapitre ouvert', async () => {
    const { user, server } = renderApp('/jouer/entrainement', { premium: false });
    const surprise = await screen.findByRole('button', { name: /Surprends-moi/ });
    await waitFor(() => expect(surprise).toBeEnabled());
    await user.click(surprise);
    await waitFor(() => expect(started(server)).toBeDefined());
    expect(isFreeChapter(started(server)!.chapterId)).toBe(true);
  });

  it('autres modes : ni « Surprends-moi » ni titre changé', async () => {
    renderApp('/jouer/chrono');
    expect(await screen.findByRole('heading', { level: 1, name: 'Contre-la-montre' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Surprends-moi/ })).not.toBeInTheDocument();
  });

  it('révisions du jour toutes matières, depuis l’écran Entraînement', async () => {
    const { user, server } = renderApp('/jouer/entrainement', { skills: [due(ENGLISH), due('m5-tables')] });
    const reviews = await screen.findByRole('button', { name: /Révisions du jour/ });
    expect(reviews).toHaveTextContent('2 notion(s)');
    await user.click(reviews);
    await screen.findByRole('progressbar', { name: 'Progression de la série' });
    await waitFor(() => expect(started(server)).toMatchObject({ chapterId: 'revisions', skillId: null }));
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
