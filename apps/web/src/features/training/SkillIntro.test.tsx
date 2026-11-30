import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

const FICHE = '/jouer/entrainement/maths/m5-calcul/m5-tables';

describe('Entraînement : de l’accueil à la série', () => {
  it('fiche : « Le truc à retenir », un exemple résolu, avant la série', async () => {
    const { server } = renderApp(FICHE);
    const memo = await screen.findByRole('region', { name: 'Le truc à retenir' });
    expect(within(memo).getByText(/^Source :/)).toBeInTheDocument();
    const example = screen.getByRole('region', { name: 'Un exemple' });
    expect(within(example).getByRole('list', { name: 'Résolution pas à pas' })).toBeInTheDocument();
    expect(example).toHaveTextContent('Réponse :');
    expect(server.calls.some((c) => c.path === '/sessions')).toBe(false);
  });

  it('fiche : « C’est parti » dans une barre opaque en bas, avec la marge de sécurité', async () => {
    renderApp(FICHE);
    const bar = (await screen.findByRole('button', { name: 'C’est parti' })).parentElement;
    expect(bar).toHaveClass('sticky', 'bottom-0', 'bg-bg', 'border-t-2', 'mt-auto');
    expect(bar?.className).toContain('env(safe-area-inset-bottom)');
  });

  it('ancienne adresse de l’Épreuve : retour au chemin du chapitre', async () => {
    renderApp('/jouer/entrainement/maths/m5-calcul/epreuve');
    expect(await screen.findByRole('list', { name: 'Chemin des notions' })).toBeInTheDocument();
  });
});
