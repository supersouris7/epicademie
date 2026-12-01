import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { medalled } from '../../testing/medals.ts';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

const MESSAGE = 'Gagne encore 2 médailles en Maths à l’Entraînement pour débloquer ce défi !';

describe('défis verrouillés', () => {
  it('choix de la matière : cadenas seul sur la tuile, « 3/5 médailles » dans la fenêtre, puis Entraînement', async () => {
    const { user } = renderApp('/jouer/survie', { skills: medalled(3) });
    const maths = await screen.findByRole('button', { name: 'Maths : verrouillé, 3 médailles sur 5' });
    expect(maths).not.toHaveTextContent('3/5');
    await user.click(maths);
    const dialog = screen.getByRole('alertdialog', { name: 'Pas encore débloqué' });
    expect(dialog).toHaveTextContent(
      '3/5 médailles en Maths : gagne encore 2 médailles à l’Entraînement pour débloquer ce défi !',
    );
    await user.click(screen.getByRole('button', { name: 'Plus tard' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    await user.click(maths);
    await user.click(screen.getByRole('button', { name: 'M’entraîner' }));
    // Chapitres de maths à l'Entraînement.
    expect((await screen.findAllByRole('button', { name: /Calcul mental/ })).length).toBeGreaterThan(0);
  });

  it('matière débloquée à 5 notions de bronze : on joue, les autres restent verrouillées', async () => {
    const { user } = renderApp('/jouer/survie', { skills: medalled(5) });
    expect(await screen.findByRole('button', { name: /^Anglais : verrouillé, 0 médaille sur 5$/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Maths' }));
    expect(await screen.findByRole('button', { name: /C’est parti/ })).toBeInTheDocument();
  });

  it('accès direct à un défi verrouillé : pas de départ, ce qu’il reste à gagner', async () => {
    renderApp('/partie/defi/chrono/maths', { skills: medalled(3) });
    expect(await screen.findByText(MESSAGE)).toBeInTheDocument();
    expect(screen.getByText('Maths : verrouillé, 3 médailles sur 5')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /C’est parti/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'M’entraîner' })).toBeInTheDocument();
  });

  it('une notion désactivée ne compte pas', async () => {
    renderApp('/partie/defi/chrono/maths', { skills: medalled(5), disabled: ['m5-euclide'] });
    expect(await screen.findByText(/Gagne encore 1 médaille en Maths/)).toBeInTheDocument();
  });

  it('accueil : tuiles Défis verrouillées tant qu’aucune matière n’est débloquée', async () => {
    const { user } = renderApp('/hub', { skills: medalled(3) });
    for (const mode of ['Contre-la-montre', 'Survie']) {
      expect(
        await screen.findByRole('button', { name: `${mode} : verrouillé, 3 médailles sur 5 en Maths` }),
      ).toHaveTextContent('Maths : 3/5 médailles');
    }
    await user.click(screen.getByRole('button', { name: /^Survie/ }));
    expect(screen.getByRole('alertdialog')).toHaveTextContent(MESSAGE);
    await user.click(screen.getByRole('button', { name: 'M’entraîner' }));
    expect((await screen.findAllByRole('button', { name: /Calcul mental/ })).length).toBeGreaterThan(0);
  });

  it('accueil pendant le chargement : tuiles verrouillées, sans compteur ni explication', async () => {
    // La progression ne répond jamais.
    const { user } = renderApp('/hub', {
      setup: (server) => {
        const real = server.fetch;
        Object.assign(server, {
          fetch: (...args: Parameters<typeof fetch>) =>
            /\/profiles\/[^/]+\/skills/.test(args[0] as string)
              ? new Promise<Response>(() => undefined)
              : real(...args),
        });
      },
    });
    const tile = await screen.findByRole('button', { name: 'Survie : chargement' });
    expect(tile).not.toHaveTextContent(/médaille/);
    await user.click(tile);
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Défis' })).toBeInTheDocument();
  });

  it('accueil sans aucune médaille : l’explication ne cite pas de matière', async () => {
    const { user } = renderApp('/hub');
    await user.click(await screen.findByRole('button', { name: 'Survie : verrouillé, 0 médaille sur 5' }));
    expect(screen.getByRole('alertdialog')).toHaveTextContent(
      'Gagne 5 médailles dans une matière à l’Entraînement pour débloquer ce défi !',
    );
  });
});
