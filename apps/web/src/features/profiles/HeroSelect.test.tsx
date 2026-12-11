// Choix du héros sur l'écran arcade : à la création du profil et dans sa modification, plus dans le Mode Histoire.
import { screen, waitFor, within } from '@testing-library/react';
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
    expect(radios).toHaveLength(3); // Alex, Lina et Pixel
    expect(within(dialog).queryByRole('button', { name: 'Retour' })).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Mon joueur' })).not.toBeInTheDocument();

    // Toucher sélectionne sans rien enregistrer ; le héros choisi fête ça, les autres attendent.
    await user.click(within(dialog).getByRole('radio', { name: /Lina/ }));
    expect(within(dialog).getByRole('radio', { name: /Lina/ })).toBeChecked();
    expect(dialog.querySelector('[data-sprite="lina/victoire"]')).not.toBeNull();
    expect(dialog.querySelector('[data-sprite="alex/attente"]')).not.toBeNull();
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
  it('« Modifier mon profil » dans les paramètres ; héros changé sans mot de passe parent, saisie gardée', async () => {
    const { user, server } = renderApp('/parametres', { parent: false });
    await user.click(await screen.findByRole('button', { name: 'Modifier mon profil' }));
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

    // Retour : on quitte l'écran de modification.
    await user.click(screen.getByRole('button', { name: 'Retour' }));
    expect(screen.queryByRole('heading', { name: 'Modifier mon profil' })).not.toBeInTheDocument();
  });

  it('enregistrer quitte l’écran de modification', async () => {
    const { user } = renderApp('/parametres');
    await user.click(await screen.findByRole('button', { name: 'Modifier mon profil' }));
    await user.click(await screen.findByRole('button', { name: 'Enregistrer' }));
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Modifier mon profil' })).not.toBeInTheDocument());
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

describe('choix du joueur : « Modifier » à côté de chaque profil', () => {
  it('ouvre « Modifier mon profil » (prénom, classe, avatar, héros) ; le retour ramène au choix du joueur', async () => {
    const { user, address } = renderApp('/', { profileId: null });
    const modify = await screen.findByRole('button', { name: 'Modifier le profil de Léa' });
    await user.click(modify);
    expect(await screen.findByRole('heading', { name: 'Modifier mon profil' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Ex. Léa')).toHaveValue('Léa');
    expect(screen.getByRole('group', { name: 'Ta classe' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Avatar 07' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('group', { name: 'Ton héros' })).toHaveTextContent('Lina');
    await user.click(screen.getByRole('button', { name: 'Retour' }));
    expect(await screen.findByRole('button', { name: /^Léa/ })).toBeInTheDocument();
    expect(address()).toBe('/');
  });
});

describe('Mode Histoire : choix du héros façon arcade', () => {
  it('premier lancement (héros jamais choisi) : l’écran arcade d’abord, sans « Retour » ni scène de l’Empereur ; le choix est enregistré', async () => {
    localStorage.clear();
    const { user, server } = renderApp('/jouer/boss', { profiles: [makeProfile({ heroChosen: false })] });
    const dialog = await select();
    // Un seul dialogue à l’écran : la scène du méga boss attend la fin du choix.
    expect(screen.queryByRole('dialog', { name: 'L’Empereur du Savoir' })).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: 'Retour' })).not.toBeInTheDocument();

    // Toucher sélectionne sans rien enregistrer.
    await user.click(within(dialog).getByRole('radio', { name: /Alex/ }));
    expect(server.calls.some((c) => c.method === 'PATCH')).toBe(false);
    await user.click(within(dialog).getByRole('button', { name: 'Choisir' }));
    noSelect();
    expect(server.calls.find((c) => c.method === 'PATCH')?.body).toEqual({ hero: 'alex' });
    // Le marqueur « héros choisi » est posé sur le profil.
    expect(server.profiles.get(makeProfile().id)?.heroChosen).toBe(true);
    // Puis la scène du méga boss (une fois par jour), inchangée.
    expect(await screen.findByRole('dialog', { name: 'L’Empereur du Savoir' })).toBeInTheDocument();
  });

  it('premier lancement, Empereur déjà vu : après le choix, directement les matières', async () => {
    localStorage.setItem(`epicademie.empereur.${makeProfile().id}`, localToday());
    const { user } = renderApp('/jouer/boss', { profiles: [makeProfile({ heroChosen: false })] });
    await user.click(within(await select()).getByRole('button', { name: 'Choisir' }));
    noSelect();
    expect(await screen.findByRole('button', { name: 'Maths' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('lancements suivants (héros déjà choisi) : directement les matières, avec « Sélectionner un héros » au-dessus', async () => {
    localStorage.setItem(`epicademie.empereur.${makeProfile().id}`, localToday());
    renderApp('/jouer/boss');
    expect(await screen.findByRole('button', { name: 'Maths' })).toBeInTheDocument();
    noSelect();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sélectionner un héros' })).toBeInTheDocument();
  });

  it('« Sélectionner un héros » rouvre l’écran arcade : « Retour » ne change rien, « Choisir » enregistre', async () => {
    localStorage.setItem(`epicademie.empereur.${makeProfile().id}`, localToday());
    const { user, server } = renderApp('/jouer/boss');
    await user.click(await screen.findByRole('button', { name: 'Sélectionner un héros' }));
    const dialog = await select();
    expect(within(dialog).getByRole('button', { name: 'Retour' })).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Retour' }));
    noSelect();
    expect(server.calls.some((c) => c.method === 'PATCH')).toBe(false);

    await user.click(screen.getByRole('button', { name: 'Sélectionner un héros' }));
    const again = await select();
    await user.click(within(again).getByRole('radio', { name: /Pixel/ }));
    await user.click(within(again).getByRole('button', { name: 'Choisir' }));
    noSelect();
    expect(server.calls.find((c) => c.method === 'PATCH')?.body).toEqual({ hero: 'pixel' });
    expect(server.profiles.get(makeProfile().id)?.hero).toBe('pixel');
    expect(await screen.findByRole('button', { name: 'Maths' })).toBeInTheDocument();
  });

  it('les autres modes n’ont ni écran imposé ni bouton « Sélectionner un héros »', async () => {
    localStorage.setItem(`epicademie.empereur.${makeProfile().id}`, localToday());
    renderApp('/jouer/entrainement', { profiles: [makeProfile({ heroChosen: false })] });
    expect(await screen.findByRole('heading', { name: /Entraînement/ })).toBeInTheDocument();
    noSelect();
    expect(screen.queryByRole('button', { name: 'Sélectionner un héros' })).not.toBeInTheDocument();
  });
});
