import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

describe('accueil : bande Campus', () => {
  it('absente avant la première partie terminée', async () => {
    renderApp('/hub', { campus: { available: false, coins: 500 } });
    await screen.findByRole('list', { name: 'Jouer' });
    expect(screen.queryByRole('region', { name: 'Campus' })).not.toBeInTheDocument();
  });

  it('présente ensuite, mène au campus en un toucher ; « Nouveau projet » seulement si un projet est finançable', async () => {
    const { user, address } = renderApp('/hub', { campus: { available: true, coins: 60 } });
    const band = await screen.findByRole('region', { name: 'Campus' });
    expect(within(band).getByText('Nouveau projet')).toBeInTheDocument();
    await user.click(within(band).getByRole('button', { name: /Campus/ }));
    expect(address()).toBe('/campus');
  });

  it('sans assez de pièces : pas de pastille', async () => {
    renderApp('/hub', { campus: { available: true, coins: 59 } });
    const band = await screen.findByRole('region', { name: 'Campus' });
    expect(within(band).queryByText('Nouveau projet')).not.toBeInTheDocument();
  });
});

describe('Campus : plan, arbre, fiche projet', () => {
  it('le plan montre les 4 emplacements avec leur état écrit ; le bouton du bas ouvre les projets', async () => {
    const { user, address } = renderApp('/campus', { campus: { available: true, coins: 10 } });
    const plan = await screen.findByRole('list', { name: 'Plan du campus' });
    expect(
      within(plan)
        .getAllByRole('button')
        .map((b) => b.getAttribute('aria-label')),
    ).toEqual(['Mare : libre', 'Ruisseau : libre', 'Labo : verrouillé', 'Serre : verrouillé']);
    expect(screen.getByRole('status', { name: '10 pièces' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Carnet' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Voir les projets' }));
    expect(address()).toBe('/campus/projets');
  });

  it('l’arbre liste les projets avec prix et état ; le capteur de pH est « bientôt » et sans achat', async () => {
    const { user } = renderApp('/campus/projets', { campus: { available: true, coins: 10 } });
    const tree = await screen.findByRole('list', { name: 'Projets de l’Écologie' });
    expect(
      within(tree)
        .getAllByRole('button')
        .map((b) => b.getAttribute('aria-label')),
    ).toEqual([
      'Construire la station de la mare, 60 pièces, finançable',
      'Ajouter un poste au ruisseau, 150 pièces, verrouillé',
      'Installer le panneau d’observation, 250 pièces, verrouillé',
      'Capteur de pH, 3 diamants, bientôt',
    ]);
    await user.click(within(tree).getByRole('button', { name: /Capteur de pH/ }));
    const sheet = await screen.findByRole('dialog', { name: 'Capteur de pH' });
    expect(within(sheet).getByText(/pas encore en vente/)).toBeInTheDocument();
    expect(within(sheet).queryByRole('button', { name: /Financer/ })).not.toBeInTheDocument();
  });

  it('fiche sans assez de pièces : prix, déblocage, « Encore n pièces », bouton inactif', async () => {
    const { user, address } = renderApp('/campus/projets/n1', { campus: { available: true, coins: 35 } });
    const sheet = await screen.findByRole('dialog', { name: 'Construire la station de la mare' });
    expect(within(sheet).getByText(/Mare ou ruisseau/)).toBeInTheDocument();
    expect(within(sheet).getByText(/60 pièces/)).toBeInTheDocument();
    expect(within(sheet).getByText(/Débloque la campagne/)).toBeInTheDocument();
    expect(within(sheet).getByText('Encore 25 pièces. Tu les gagnes en jouant.')).toBeInTheDocument();
    expect(within(sheet).getByRole('button', { name: 'Financer · 60 pièces' })).toBeDisabled();
    await user.click(within(sheet).getByRole('button', { name: 'Fermer' }));
    expect(address()).toBe('/campus/projets');
  });

  it('une fiche de projet verrouillé dit quoi terminer d’abord', async () => {
    renderApp('/campus/projets/n2', { campus: { available: true, coins: 500 } });
    const sheet = await screen.findByRole('dialog', { name: 'Ajouter un poste au ruisseau' });
    expect(within(sheet).getByText(/Termine d’abord : Construire la station de la mare/)).toBeInTheDocument();
    expect(within(sheet).queryByRole('button', { name: /Financer/ })).not.toBeInTheDocument();
  });
});

describe('Campus : financement et campagne', () => {
  it('parcours : financer (60 débités), construction, campagne avec erreur et conséquence, résultat, carnet', async () => {
    const { user, address } = renderApp('/campus/projets/n1', { campus: { available: true, coins: 100 } });
    await user.click(await screen.findByRole('button', { name: 'Financer · 60 pièces' }));

    // E4 : le campus réapparaît, la cabane est construite, le solde a baissé.
    expect(await screen.findByText('Station construite !')).toBeInTheDocument();
    expect(address()).toBe('/campus');
    expect(screen.getByRole('status', { name: '40 pièces' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mare : station construite' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Lancer la recherche' }));

    // E5 : une carte par écran, relevé en vrai tableau, choix en bas.
    expect(await screen.findByRole('table', { name: 'Relevé' })).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: 'Libellules' })).toBeInTheDocument();
    expect(screen.getByText(/J’ai vu 5 libellules/)).toBeInTheDocument();
    expect(screen.getByText('Carte 1 sur 2')).toBeInTheDocument();
    expect(screen.getByText('Mots à connaître')).toBeInTheDocument();

    // E5b : une erreur montre sa conséquence, puis « Réessayer » ; le choix essayé est grisé.
    await user.click(screen.getByRole('button', { name: 'Supposé' }));
    expect(await screen.findByRole('status', { name: 'Ce qui se passe' })).toHaveTextContent(/panneau afficherait/);
    expect(screen.queryByRole('group', { name: 'Ta réponse' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(screen.getByRole('button', { name: 'Supposé, déjà essayé' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Observé' }));

    // Carte 2 puis résultat (E6).
    expect(await screen.findByText('Carte 2 sur 2')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Supposé' }));
    const result = await screen.findByRole('region', { name: 'Ta décision' });
    expect(result).toHaveTextContent('J’ai décidé : comparer la mare au ruisseau');
    expect(result).toHaveTextContent('Je me suis appuyé sur :');
    const next = screen.getByRole('region', { name: 'Et ensuite' });
    expect(next).toHaveTextContent('Ajouter un poste au ruisseau');
    expect(next).toHaveTextContent('150 pièces');
    expect(next).toHaveTextContent('Ton solde : 40 pièces');

    await user.click(screen.getByRole('button', { name: 'Retour au campus' }));
    expect(address()).toBe('/campus');
    // Le projet suivant est finançable : le bouton principal propose les projets.
    expect(await screen.findByRole('button', { name: 'Voir les projets' })).toBeInTheDocument();

    // E7 : le carnet garde la décision.
    await user.click(screen.getByRole('button', { name: 'Carnet' }));
    const entry = await screen.findByText(/J’ai décidé :/);
    expect(entry.closest('li')).toHaveTextContent('Station de la mare · Observer');
  });

  it('le bouton principal propose la recherche d’un projet financé', async () => {
    const { user, address } = renderApp('/campus', { campus: { available: true, coins: 0, funded: ['n1'] } });
    await user.click(await screen.findByRole('button', { name: 'Lancer : Observer' }));
    expect(address()).toBe('/campus/recherche/n1');
    expect(await screen.findByRole('table')).toBeInTheDocument();
  });

  it('une recherche non financée affiche le refus du serveur et un retour', async () => {
    const { user, address } = renderApp('/campus/recherche/n2', { campus: { available: true, coins: 500 } });
    expect(await screen.findByRole('alert')).toHaveTextContent('Finance d’abord ce projet.');
    await user.click(screen.getByRole('button', { name: 'Retour au campus' }));
    expect(address()).toBe('/campus');
  });

  it('carnet vide : un message d’attente', async () => {
    renderApp('/campus/carnet', { campus: { available: true, coins: 0 } });
    expect(await screen.findByText('Ton carnet se remplira après ta première recherche.')).toBeInTheDocument();
  });
});
