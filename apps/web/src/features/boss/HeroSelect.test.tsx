import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { localToday } from '../../shared/lib/dates.ts';
import { makeProfile } from '../../testing/fakeApi.ts';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

const newcomer = { profiles: [makeProfile({ heroChosen: false })] };
const select = () => screen.findByRole('dialog', { name: 'Choisis ton héros' });
const emperor = () => screen.queryByRole('dialog', { name: 'L’Empereur du Savoir' });

describe('Mode Histoire : choix du héros', () => {
  it('premier lancement : écran arcade, puis l’Empereur ; le choix est enregistré', async () => {
    const { user, server } = renderApp('/jouer/boss', newcomer);
    const dialog = await select();
    const radios = within(within(dialog).getByRole('radiogroup', { name: 'Ton héros' })).getAllByRole('radio');
    expect(radios).toHaveLength(2);
    expect(within(dialog).getByRole('radio', { name: /Lina/ })).toBeChecked();
    expect(emperor()).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Maths' })).not.toBeInTheDocument();

    // Toucher sélectionne sans rien enregistrer ; le héros choisi fête ça, les autres attendent.
    await user.click(within(dialog).getByRole('radio', { name: /Alex/ }));
    expect(within(dialog).getByRole('radio', { name: /Alex/ })).toBeChecked();
    expect(dialog.querySelector('[data-sprite="characters/alex/anim-victory"]')).not.toBeNull();
    expect(dialog.querySelector('[data-sprite="characters/lina/anim-idle"]')).not.toBeNull();
    expect(server.calls.some((c) => c.method === 'PATCH')).toBe(false);

    await user.click(within(dialog).getByRole('button', { name: 'Choisir' }));
    expect(await screen.findByRole('dialog', { name: 'L’Empereur du Savoir' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'Choisis ton héros' })).not.toBeInTheDocument();
    expect(server.calls.find((c) => c.method === 'PATCH')?.body).toEqual({ hero: 'alex' });
  });

  it('premier lancement : « Retour » ramène à l’accueil sans rien choisir', async () => {
    const { user, server } = renderApp('/jouer/boss', newcomer);
    await user.click(within(await select()).getByRole('button', { name: 'Retour' }));
    expect(await screen.findByRole('list', { name: 'Jouer' })).toBeInTheDocument();
    expect(server.calls.some((c) => c.method === 'PATCH')).toBe(false);
  });

  it('échec d’enregistrement : message, et on reste sur l’écran', async () => {
    const { user } = renderApp('/jouer/boss', {
      ...newcomer,
      setup: (server) =>
        server.override('updateProfile', () => {
          throw new Error('panne');
        }),
    });
    await user.click(within(await select()).getByRole('button', { name: 'Choisir' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/pas pu être enregistré/);
    expect(await select()).toBeInTheDocument();
  });

  it('héros déjà choisi : directement les matières ; le bouton rouvre l’écran', async () => {
    localStorage.setItem(`epicademie.empereur.${makeProfile().id}`, localToday());
    const { user, server } = renderApp('/jouer/boss');
    const open = await screen.findByRole('button', { name: 'Sélectionner un héros' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(open);
    await user.click(within(await select()).getByRole('button', { name: 'Retour' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sélectionner un héros' }));
    await user.click(within(await select()).getByRole('radio', { name: /Alex/ }));
    await user.click(screen.getByRole('button', { name: 'Choisir' }));
    expect(await screen.findByRole('button', { name: 'Maths' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(server.profiles.get(makeProfile().id)?.hero).toBe('alex');
  });

  it('le bouton de choix reste réservé au Mode Histoire', async () => {
    renderApp('/jouer/entrainement', newcomer);
    expect(await screen.findByRole('button', { name: 'Maths' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sélectionner un héros' })).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
