// Choix du héros sur l'écran arcade : à la création du profil et dans sa modification, plus dans le Mode Histoire.
import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { localToday } from '../../shared/lib/dates.ts';
import { makeProfile } from '../../testing/fakeApi.ts';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

const select = () => screen.findByRole('dialog', { name: 'Choisis ton héros' });
const noSelect = () => expect(screen.queryByRole('dialog', { name: 'Choisis ton héros' })).not.toBeInTheDocument();
const edit = `/profils/${makeProfile().id}/modifier`;

type User = ReturnType<typeof renderApp>['user'];

async function createProfile(user: User, submit: string | RegExp) {
  await user.type(await screen.findByPlaceholderText('Ex. Léa'), 'Noé');
  await user.click(screen.getByRole('button', { name: 'Un garçon' }));
  await user.type(screen.getByLabelText('Date de naissance'), '2014-03-09');
  await user.click(await screen.findByRole('button', { name: 'Oui' }));
  await user.click(screen.getByRole('button', { name: submit }));
}

describe('création du profil : choix du héros', () => {
  it('écran arcade avant de jouer, sans retour ; le choix est enregistré puis le jeu s’ouvre', async () => {
    const { user, server } = renderApp('/profils/nouveau', { profiles: [], profileId: null });
    await createProfile(user, /C’est parti/);
    const dialog = await select();
    const radios = within(within(dialog).getByRole('radiogroup', { name: 'Ton héros' })).getAllByRole('radio');
    expect(radios).toHaveLength(2);
    expect(within(dialog).queryByRole('button', { name: 'Retour' })).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Mon joueur' })).not.toBeInTheDocument();

    // Toucher sélectionne sans rien enregistrer ; le héros choisi fête ça, les autres attendent.
    await user.click(within(dialog).getByRole('radio', { name: /Lina/ }));
    expect(within(dialog).getByRole('radio', { name: /Lina/ })).toBeChecked();
    expect(dialog.querySelector('[data-sprite="characters/lina/anim-victory"]')).not.toBeNull();
    expect(dialog.querySelector('[data-sprite="characters/alex/anim-idle"]')).not.toBeNull();
    expect(server.calls.some((c) => c.method === 'PATCH')).toBe(false);

    await user.click(within(dialog).getByRole('button', { name: 'Choisir' }));
    expect(await screen.findByRole('group', { name: 'Mon joueur' })).toHaveTextContent('Noé');
    noSelect();
    expect(server.calls.find((c) => c.method === 'PATCH')?.body).toEqual({ hero: 'lina' });
  });

  it('à l’inscription : l’enfant reçoit l’appareil avant de choisir son héros', async () => {
    const { user } = renderApp('/profils/nouveau?pour=enfant&bienvenue=1', { profiles: [], profileId: null });
    await createProfile(user, 'Créer son profil et jouer');
    const start = await screen.findByRole('button', { name: /^C’est parti, Noé\s!$/ });
    noSelect();
    await user.click(start);
    await user.click(within(await select()).getByRole('button', { name: 'Choisir' }));
    expect(await screen.findByRole('group', { name: 'Mon joueur' })).toHaveTextContent('Noé');
  });

  it('échec d’enregistrement : message, et on reste sur l’écran', async () => {
    const { user } = renderApp('/profils/nouveau', {
      profiles: [],
      profileId: null,
      setup: (server) =>
        server.override('updateProfile', () => {
          throw new Error('panne');
        }),
    });
    await createProfile(user, /C’est parti/);
    await user.click(within(await select()).getByRole('button', { name: 'Choisir' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/pas pu être enregistré/);
    expect(await select()).toBeInTheDocument();
  });

  it('depuis l’Espace parent : pas d’écran arcade, retour à la liste des profils', async () => {
    const { user } = renderApp('/parent/profils/nouveau');
    await createProfile(user, 'Ajouter cet enfant');
    expect(await screen.findByRole('heading', { level: 1, name: 'Profils des enfants' })).toBeInTheDocument();
    noSelect();
  });
});

describe('modifier mon profil', () => {
  it('« Modifier les profils » sur le choix du joueur ; héros changé sans mot de passe parent, saisie gardée', async () => {
    const { user, server } = renderApp('/', { profileId: null, parent: false });
    await user.click(await screen.findByRole('button', { name: 'Modifier les profils' }));
    await user.click(await screen.findByRole('button', { name: 'Modifier le profil de Léa' }));
    expect(await screen.findByRole('heading', { name: 'Modifier mon profil' })).toBeInTheDocument();
    const name = screen.getByPlaceholderText('Ex. Léa');
    expect(name).toHaveValue('Léa');
    expect(screen.getByRole('button', { name: 'Avatar 07' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('group', { name: 'Ta classe' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Ton héros' })).toHaveTextContent('Lina');
    await user.type(name, 'na');

    await user.click(screen.getByRole('button', { name: 'Changer de héros' }));
    await user.click(within(await select()).getByRole('radio', { name: /Alex/ }));
    await user.click(screen.getByRole('button', { name: 'Choisir' }));
    expect(await screen.findByRole('group', { name: 'Ton héros' })).toHaveTextContent('Alex');
    noSelect();
    expect(screen.queryByRole('dialog', { name: 'Espace parent' })).not.toBeInTheDocument();
    expect(screen.getByPlaceholderText('Ex. Léa')).toHaveValue('Léana');
    expect(server.profiles.get(makeProfile().id)?.hero).toBe('alex');

    // Retour au choix du joueur, d'où l'on vient.
    await user.click(screen.getByRole('button', { name: 'Retour' }));
    expect(await screen.findByRole('button', { name: /^Léa, Niveau/ })).toBeInTheDocument();
  });

  it('enregistrer ramène au choix du joueur', async () => {
    const { user } = renderApp('/', { profileId: null });
    await user.click(await screen.findByRole('button', { name: 'Modifier les profils' }));
    await user.click(await screen.findByRole('button', { name: 'Modifier le profil de Léa' }));
    await user.click(await screen.findByRole('button', { name: 'Enregistrer' }));
    expect(await screen.findByRole('button', { name: /^Léa, Niveau/ })).toBeInTheDocument();
  });

  it('« Retour » de l’écran arcade : rien ne change', async () => {
    const { user, server } = renderApp(edit);
    await user.click(await screen.findByRole('button', { name: 'Changer de héros' }));
    await user.click(within(await select()).getByRole('radio', { name: /Alex/ }));
    await user.click(within(await select()).getByRole('button', { name: 'Retour' }));
    expect(screen.getByRole('group', { name: 'Ton héros' })).toHaveTextContent('Lina');
    expect(server.calls.some((c) => c.method === 'PATCH')).toBe(false);
  });
});

describe('Mode Histoire : plus de choix du héros', () => {
  it('ni écran imposé (héros jamais choisi) ni bouton ; l’Empereur et les matières restent', async () => {
    renderApp('/jouer/boss', { profiles: [makeProfile({ heroChosen: false })] });
    expect(await screen.findByRole('dialog', { name: 'L’Empereur du Savoir' })).toBeInTheDocument();
    noSelect();
    expect(screen.queryByRole('button', { name: 'Sélectionner un héros' })).not.toBeInTheDocument();
  });

  it('les matières s’affichent directement', async () => {
    localStorage.setItem(`epicademie.empereur.${makeProfile().id}`, localToday());
    renderApp('/jouer/boss');
    expect(await screen.findByRole('button', { name: 'Maths' })).toBeInTheDocument();
    noSelect();
    expect(screen.queryByRole('button', { name: 'Sélectionner un héros' })).not.toBeInTheDocument();
  });
});
