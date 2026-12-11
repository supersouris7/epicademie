import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

describe('Entraînement : choix de la matière', () => {
  it('titre en h1 masqué visuellement (sr-only), « Surprends-moi » et « Révisions du jour » retirés, choix manuel conservé', async () => {
    localStorage.clear();
    renderApp('/jouer/entrainement');
    const h1 = await screen.findByRole('heading', { level: 1, name: 'Entraînement : choisis ta matière' });
    expect(h1).toHaveClass('sr-only');
    expect(screen.getByRole('button', { name: 'Retour' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Surprends-moi/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Révisions du jour/ })).not.toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Chemin des matières' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Maths' })).toBeInTheDocument();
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
    await screen.findByRole('list', { name: 'Chemin des matières' });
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
