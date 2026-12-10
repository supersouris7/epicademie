import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

describe('choix des notions', () => {
  it('un chapitre retiré du programme ne s’ouvre plus, même par son adresse', async () => {
    renderApp('/jouer/entrainement/geographie/gcm1-se-loger');
    expect(await screen.findByRole('heading', { name: /Entraînement ·/ })).toBeInTheDocument();
    expect(screen.queryByText('Se loger, travailler, avoir des loisirs')).not.toBeInTheDocument();
  });

  it('chaque notion affiche sa médaille en premier (tout à gauche), en grand', async () => {
    renderApp('/jouer/entrainement/maths/m5-calcul');
    const medals = await screen.findAllByTestId('notion-medal');
    expect(medals.length).toBeGreaterThan(0);
    for (const m of medals) {
      expect(m.parentElement?.firstElementChild).toBe(m);
      expect(within(m).getByRole('img', { name: 'Pas encore de médaille' })).toBeInTheDocument();
    }
  });

  it('chaque notion affiche son prochain coffre, fermé, à côté de sa médaille', async () => {
    renderApp('/jouer/entrainement/maths/m5-calcul');
    // Profil neuf : prochaine médaille = bronze, donc un coffre de bronze sur chaque notion.
    const chests = await screen.findAllByRole('img', { name: 'Prochain coffre : Coffre de bronze' });
    expect(chests.length).toBe((await screen.findAllByTestId('notion-medal')).length);
    for (const img of chests) {
      expect(img).toHaveAttribute('src', expect.stringContaining('chests/commun'));
      expect(img.closest('[data-testid="notion-next-chest"]')).not.toBeNull();
    }
  });

  it('notion à une médaille d’or : le prochain coffre affiché est le coffre de diamant', async () => {
    renderApp('/jouer/entrainement/maths/m5-calcul', {
      skills: [
        {
          skillId: 'm5-tables',
          stage: 3,
          due: null,
          attempts: 5,
          correct: 5,
          recent: [],
          maintained: 0,
          best: 5,
          lastPracticed: '2026-12-01',
        },
      ],
    });
    const img = await screen.findByRole('img', { name: 'Prochain coffre : Coffre de diamant' });
    expect(img).toHaveAttribute('src', expect.stringContaining('chests/legendaire'));
    expect(img.closest('[data-testid="notion-next-chest"]')).not.toBeNull();
  });
});
