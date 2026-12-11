import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

describe('écran Entraînement', () => {
  it('titre masqué visuellement (sr-only), flèche de retour seule en haut, matières affichées', async () => {
    renderApp('/jouer/entrainement');
    expect(await screen.findByRole('heading', { level: 1, name: 'Entraînement : choisis ta matière' })).toHaveClass(
      'sr-only',
    );
    expect(screen.getByRole('button', { name: 'Retour' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Maths' })).toBeInTheDocument();
  });

  it('chapitres : pas d’encadré « Je te propose », le joueur choisit lui-même', async () => {
    renderApp('/jouer/entrainement/maths');
    expect(await screen.findByRole('list', { name: 'Chemin des chapitres' })).toBeVisible();
    expect(screen.queryByText(/Je te propose/)).toBeNull();
  });
});
