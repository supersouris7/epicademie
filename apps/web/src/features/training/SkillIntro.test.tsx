import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

const FICHE = '/jouer/entrainement/maths/m5-calcul/m5-tables';
const target = () => screen.getByText(/^Médaille visée/).closest('[aria-live]');

describe('Entraînement : de l’accueil à la série', () => {
  it('3 touchers : Entraînement, la carte « Aujourd’hui », « C’est parti »', async () => {
    const { user, server } = renderApp('/hub');
    await user.click(await screen.findByRole('button', { name: /^Entraînement/ }));
    await user.click(await screen.findByRole('button', { name: /Pour commencer/ }));
    await user.click(await screen.findByRole('button', { name: 'C’est parti' }));
    expect(await screen.findByRole('progressbar', { name: 'Progression de la série' })).toBeInTheDocument();
    expect(server.calls.some((c) => c.path === '/sessions')).toBe(true);
  });

  it('fiche : « Le truc à retenir », un exemple résolu et le coffre à gagner, avant la série', async () => {
    const { server } = renderApp(FICHE);
    const memo = await screen.findByRole('region', { name: 'Le truc à retenir' });
    expect(within(memo).getByText(/^Source :/)).toBeInTheDocument();
    const example = screen.getByRole('region', { name: 'Un exemple' });
    expect(within(example).getByRole('list', { name: 'Résolution pas à pas' })).toBeInTheDocument();
    expect(example).toHaveTextContent('Réponse :');
    expect(screen.getByTestId('next-chest')).toHaveTextContent('À gagner : coffre de bronze');
    expect(server.calls.some((c) => c.path === '/sessions')).toBe(false);
  });

  it('fiche : « C’est parti » dans une barre opaque en bas, avec la marge de sécurité', async () => {
    renderApp(FICHE);
    const bar = (await screen.findByRole('button', { name: 'C’est parti' })).parentElement;
    expect(bar).toHaveClass('sticky', 'bottom-0', 'bg-bg', 'border-t-2', 'mt-auto');
    expect(bar?.className).toContain('env(safe-area-inset-bottom)');
  });

  it('chemin : chaque notion montre son prochain coffre, aucun au Diamant ; l’Épreuve est au bout', async () => {
    const { user } = renderApp('/jouer/entrainement/maths/m5-calcul', {
      skills: [
        {
          skillId: 'm5-tables',
          stage: 1,
          due: null,
          attempts: 5,
          correct: 5,
          recent: [],
          maintained: 0,
          best: 5,
          lastPracticed: '2026-11-20',
        },
      ],
    });
    const steps = within(await screen.findByRole('list', { name: 'Chemin des notions' })).getAllByRole('button');
    expect(steps.at(-1)).toHaveTextContent('Épreuve du chapitre');
    const tables = screen.getByRole('button', { name: /Tables de multiplication/ });
    expect(await within(tables).findByText('À gagner : coffre de diamant')).toBeInTheDocument();
    await user.click(tables);
    expect(await screen.findByRole('button', { name: 'C’est parti' })).toBeInTheDocument();
  });

  it('la médaille visée passe à Or au 1er Indice, dans une zone annoncée', async () => {
    const { user } = renderApp('/partie/entrainement/m5-calcul/m5-tables', {
      inventory: { bouclier: 0, soin: 0, indice: 2 },
    });
    await screen.findByRole('button', { name: 'OK' });
    const zone = target();
    expect(zone).toHaveAttribute('aria-live', 'polite');
    expect(zone).toHaveTextContent('Médaille visée : Diamant');
    await user.click(screen.getByRole('button', { name: /^Utiliser un Indice/ }));
    await screen.findByText('Indice :');
    expect(target()).toBe(zone);
    expect(zone).toHaveTextContent('Médaille visée : Or');
  });

  it('la médaille visée passe à Or au 1er rattrapage', async () => {
    const { user } = renderApp('/partie/entrainement/m5-calcul/m5-tables');
    await screen.findByRole('button', { name: 'OK' });
    await user.keyboard('-1{Enter}');
    await screen.findByText(/Essaie encore !/);
    expect(target()).toHaveTextContent('Médaille visée : Or');
  });

  it('Épreuve du chapitre : pas de médaille visée', async () => {
    renderApp('/partie/entrainement/m5-calcul/epreuve');
    await screen.findByRole('button', { name: 'OK' });
    expect(screen.queryByText(/Médaille visée/)).not.toBeInTheDocument();
  });
});
