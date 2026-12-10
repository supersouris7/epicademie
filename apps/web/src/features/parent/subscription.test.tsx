import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

describe('version gratuite et abonnement', () => {
  it('chapitres de l’abonnement marqués d’un cadenas ; le 1er chapitre reste ouvert', async () => {
    const { user } = renderApp('/jouer/entrainement/maths?classe=5e', { premium: false });
    // Le 1er chapitre (Calcul mental) : bouton de la liste (le dernier ; le 1er est la suggestion).
    const free = (await screen.findAllByRole('button', { name: /Calcul mental/ })).at(-1);
    await waitFor(() => expect(screen.getAllByText('Abonnement').length).toBeGreaterThan(0));
    expect(free).not.toHaveTextContent('Abonnement');
    await user.click(screen.getByRole('button', { name: /Nombres relatifs/ }));
    expect(await screen.findByText(/demande à tes parents/)).toBeInTheDocument();
    // Toujours sur la liste des chapitres.
    expect(screen.getByRole('heading', { name: /Entraînement · Maths/ })).toBeInTheDocument();
  });

  it('avec l’abonnement : aucun cadenas', async () => {
    renderApp('/jouer/entrainement/maths?classe=5e', { premium: true });
    await screen.findByRole('button', { name: /Nombres relatifs/ });
    expect(screen.queryByText('Abonnement')).not.toBeInTheDocument();
  });

  it('paiement de l’année (simulateur) : accès complet, historique des paiements', async () => {
    const { user } = renderApp('/parent/abonnement', { premium: false });
    expect(await screen.findByRole('heading', { name: 'Version gratuite' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Payer l’année scolaire — 24,99/ }));
    expect(await screen.findByRole('heading', { name: 'Simulateur de paiement' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Paiement accepté' }));
    expect(await screen.findByRole('heading', { name: 'Abonnement actif' })).toBeInTheDocument();
    expect(screen.getByText(/Tous les chapitres sont ouverts jusqu’au 31 août 2027/)).toBeInTheDocument();
    expect(screen.getByText(/Payé/)).toBeInTheDocument();
  });

  it('paiement accepté : prix TTC avec TVA, facture téléchargeable, remboursement dans la fenêtre', async () => {
    const { user } = renderApp('/parent/abonnement', { premium: false });
    await user.click(await screen.findByRole('button', { name: /Payer l’année scolaire — 24,99/ }));
    await user.click(await screen.findByRole('button', { name: 'Paiement accepté' }));
    expect(await screen.findByRole('heading', { name: 'Abonnement actif' })).toBeInTheDocument();
    // Prix TTC décomposé (TVA 20 % incluse).
    expect(screen.getByText(/TVA à 20 % = 4,16 €.*hors taxes 20,83 €/)).toBeInTheDocument();
    // Facture du paiement payé, et lien vers les CGV + support.
    const facture = await screen.findByRole('link', { name: /Facture FAC-2026-0001/ });
    expect(facture).toHaveAttribute('href', expect.stringMatching(/\/parent\/abonnement\/facture\//));
    expect(screen.getByRole('link', { name: 'Conditions générales de vente' })).toHaveAttribute('href', '/cgv');
    expect(screen.getByRole('link', { name: 'support@test' })).toBeInTheDocument();
    // Remboursement dans la fenêtre de 14 jours : accès révoqué, statut « Remboursé ».
    await user.click(screen.getByRole('button', { name: /Rembourser ce paiement/ }));
    expect(await screen.findByText(/Remboursé \(accès/)).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Version gratuite' })).toBeInTheDocument();
  });

  it('page CGV publique : éditeur, prix TTC, remboursement, support', async () => {
    renderApp('/cgv');
    expect(await screen.findByRole('heading', { name: 'Conditions générales de vente' })).toBeInTheDocument();
    expect(await screen.findByText(/Version 1\.0 du 10 décembre 2026/)).toBeInTheDocument();
    expect(screen.getByText(/Épicadémie \(test\)/)).toBeInTheDocument();
    expect(screen.getByText(/14 jours suivant le paiement/)).toBeInTheDocument();
  });

  it('paiement refusé : reste en version gratuite, l’échec est dans l’historique', async () => {
    const { user } = renderApp('/parent/abonnement', { premium: false });
    await user.click(await screen.findByRole('button', { name: /Payer l’année scolaire/ }));
    await user.click(await screen.findByRole('button', { name: 'Paiement refusé' }));
    expect(await screen.findByRole('heading', { name: 'Version gratuite' })).toBeInTheDocument();
    // L'historique se met à jour après le retour du simulateur.
    expect(await screen.findByText(/Paiement refusé \(accès/)).toBeInTheDocument();
  });

  it('ancienne adresse et retour de paiement : on reste dans l’Espace parent', async () => {
    renderApp('/abonnement?paiement=annule', { premium: false });
    expect(await screen.findByText(/Paiement annulé/)).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Rubriques de l’Espace parent' })).toBeInTheDocument();
  });
});
