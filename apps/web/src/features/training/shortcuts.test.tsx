import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { emptyLearning } from '../../testing/fakeApi.ts';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

/** Rapport avec une révision due (et à retravailler) sur « m5-priorites » (chapitre m5-operations). */
const report = { ...emptyLearning(), dueReviews: ['m5-priorites'], toRework: ['m5-priorites'] };

describe('Entraînement : la carte « Aujourd’hui » au-dessus du choix manuel de matière', () => {
  it('titre en h1 masqué visuellement (sr-only), carte « Aujourd’hui » et raccourcis présents, choix manuel conservé', async () => {
    localStorage.clear();
    renderApp('/jouer/entrainement');
    const h1 = await screen.findByRole('heading', { level: 1, name: 'Entraînement : choisis ta matière' });
    expect(h1).toHaveClass('sr-only');
    expect(screen.getByRole('button', { name: 'Retour' })).toBeInTheDocument();
    // La carte « Aujourd’hui » : révisions du jour, reprendre, surprends-moi.
    const card = await screen.findByRole('heading', { name: 'Aujourd’hui' });
    expect(card.closest('section')).toHaveAccessibleName('Aujourd’hui');
    expect(screen.getByRole('button', { name: /^Révisions du jour/ })).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: /^Surprends-moi/ })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Chemin des matières' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Maths' })).toBeInTheDocument();
  });

  it('« Surprends-moi » lance en un toucher la notion à revoir suggérée par le moteur', async () => {
    localStorage.clear();
    const { user, address } = renderApp('/jouer/entrainement', { learning: report });
    await user.click(await screen.findByRole('button', { name: /^Surprends-moi/ }));
    expect(address()).toBe('/partie/entrainement/m5-operations/m5-priorites');
  });

  it('sans rien à revoir, « Surprends-moi » propose le début du programme de la classe', async () => {
    localStorage.clear();
    const { user, address } = renderApp('/jouer/entrainement');
    await user.click(await screen.findByRole('button', { name: /^Surprends-moi/ }));
    expect(address()).toMatch(/^\/partie\/entrainement\/m5-/);
  });

  it('« Révisions du jour » lance la révision due (toutes matières confondues)', async () => {
    localStorage.clear();
    const { user, address } = renderApp('/jouer/entrainement', { learning: report });
    await user.click(await screen.findByRole('button', { name: /Révisions du jour \(1\)/ }));
    expect(address()).toBe('/partie/entrainement/m5-operations/m5-priorites');
  });

  it('sans révision due, « Révisions du jour » explique qu’il n’y a rien à réviser', async () => {
    localStorage.clear();
    const { user } = renderApp('/jouer/entrainement');
    await user.click(await screen.findByRole('button', { name: /^Révisions du jour$/ }));
    expect(await screen.findByRole('status')).toHaveTextContent('Rien à réviser aujourd’hui !');
  });

  it('« Reprendre : Maths, Fractions » rouvre la dernière matière/classe/chapitre jouée', async () => {
    localStorage.clear();
    localStorage.setItem(
      'epicademie:derniere-partie-entrainement',
      JSON.stringify({ subject: 'maths', chapterId: 'm5-fractions', grade: '5e' }),
    );
    const { user, address } = renderApp('/jouer/entrainement');
    await user.click(await screen.findByRole('button', { name: /Reprendre : Maths, Fractions/ }));
    expect(address()).toBe('/jouer/entrainement/maths/m5-fractions');
    localStorage.clear();
  });

  it('sans dernière partie mémorisée, pas de bouton « Reprendre »', async () => {
    localStorage.clear();
    renderApp('/jouer/entrainement');
    await screen.findByRole('button', { name: /^Surprends-moi/ });
    expect(screen.queryByRole('button', { name: /^Reprendre/ })).not.toBeInTheDocument();
  });

  it('Français grisé (« à venir »), le toucher explique « arrive bientôt »', async () => {
    localStorage.clear();
    const { user } = renderApp('/jouer/entrainement');
    const tile = await screen.findByRole('button', { name: 'Français, à venir' });
    expect(tile).toHaveAttribute('aria-disabled', 'true');
    await user.click(tile);
    expect(await screen.findByRole('status')).toHaveTextContent('Français arrive bientôt !');
  });
});
