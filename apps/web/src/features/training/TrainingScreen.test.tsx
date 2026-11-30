import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

describe('écran Entraînement', () => {
  it('titre explicite et matières affichées', async () => {
    renderApp('/jouer/entrainement');
    expect(await screen.findByRole('heading', { level: 1, name: 'Entraînement : choisis ta matière' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Maths' })).toBeInTheDocument();
  });

  it('proposition de chapitre : texte foncé (contraste AA)', async () => {
    renderApp('/jouer/entrainement/maths');
    expect(await screen.findByText(/^Je te propose ·/)).toHaveClass('text-[color:var(--text-on-light)]');
  });
});
