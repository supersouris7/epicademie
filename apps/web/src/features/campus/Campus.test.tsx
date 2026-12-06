import { screen, within } from '@testing-library/react';
import { campusQuestions } from '@epicademie/content';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

const open = { available: true } as const;

describe('accueil : bande Campus', () => {
  it('absente avant la première partie terminée', async () => {
    renderApp('/hub', { campus: { available: false, coins: 500 } });
    await screen.findByRole('list', { name: 'Jouer' });
    expect(screen.queryByRole('region', { name: 'Campus' })).not.toBeInTheDocument();
  });

  it('présente ensuite et mène au campus', async () => {
    const { user, address } = renderApp('/hub', { campus: { ...open, coins: 100 } });
    const band = await screen.findByRole('region', { name: 'Campus' });
    await user.click(within(band).getByRole('button', { name: /Campus/ }));
    expect(address()).toBe('/campus');
  });

  it('pas de pastille « Nouveau projet » tant qu’aucun équipement n’est à construire ou à améliorer', async () => {
    renderApp('/hub', { campus: { ...open, coins: 500 } });
    const band = await screen.findByRole('region', { name: 'Campus' });
    expect(within(band).queryByText('Nouveau projet')).not.toBeInTheDocument();
  });
});

describe('Campus Université : vue, arbre et détail', () => {
  it('bandeau, compteurs, arbre de recherche et détail de la Station (verrouillée au départ)', async () => {
    renderApp('/campus', { campus: { ...open, coins: 340 } });
    expect(await screen.findByText('Université')).toBeInTheDocument();
    expect(screen.getByText('1 équipement construit sur 4')).toBeInTheDocument();
    expect(screen.getByRole('status', { name: '340 pièces' })).toBeInTheDocument();
    expect(screen.getByRole('status', { name: '6 diamants' })).toBeInTheDocument();
    const tree = screen.getByRole('region', { name: 'Arbre de recherche' });
    expect(
      within(tree)
        .getAllByRole('button')
        .map((b) => b.getAttribute('aria-label')),
    ).toEqual([
      'Jardin expérimental, niveau 1 / 3',
      'Station de la mare, verrouillé',
      'Observatoire, verrouillé',
      'Serre écologique, verrouillé',
    ]);
    // La Station est choisie d'abord : sa règle dit quoi faire, le bouton est inactif.
    const detail = screen.getByRole('region', { name: 'Détail : Station de la mare' });
    expect(within(detail).getByText('Projet de recherche')).toBeInTheDocument();
    expect(within(detail).getByText('Termine une campagne avec Jardin expérimental.')).toBeInTheDocument();
    expect(within(detail).getByRole('button', { name: 'Financer · 110 pièces' })).toBeDisabled();
    expect(within(detail).queryByRole('button', { name: /campagne/ })).not.toBeInTheDocument();
  });

  it('le Jardin : niveau, pastilles, amélioration à 100 pièces après une campagne seulement', async () => {
    const { user } = renderApp('/campus', { campus: { ...open, coins: 340 } });
    await user.click(await screen.findByRole('button', { name: /^Jardin expérimental/ }));
    const detail = screen.getByRole('region', { name: 'Détail : Jardin expérimental' });
    expect(within(detail).getByText('Équipement · Niveau 1 / 3')).toBeInTheDocument();
    expect(within(detail).getByRole('button', { name: 'Améliorer · 100 pièces' })).toBeDisabled();
    expect(within(detail).getByRole('button', { name: 'Lancer la campagne de validation' })).toBeEnabled();
  });
});

describe('Campus Université : campagne, construction, carnet', () => {
  it('parcours : campagne du Jardin, Station financée, campagne avec explications, score au carnet', async () => {
    const { user } = renderApp('/campus', { campus: { ...open, coins: 340 } });
    await user.click(await screen.findByRole('button', { name: /^Jardin expérimental/ }));
    await user.click(screen.getByRole('button', { name: 'Lancer la campagne de validation' }));

    // Fenêtre de campagne : une question à la fois, explication après chaque réponse.
    const questions = campusQuestions('jardin', 1, { seed: null, offset: 0, ph: false });
    let dialog = await screen.findByRole('dialog', { name: 'Biodiversité' });
    for (const [i, q] of questions.entries()) {
      expect(within(dialog).getByText(`Question ${i + 1} / ${questions.length}`)).toBeInTheDocument();
      expect(within(dialog).getByText(q.text)).toBeInTheDocument();
      await user.click(within(dialog).getByRole('button', { name: q.answer ? 'Vrai' : 'Faux' }));
      expect(await within(dialog).findByText(new RegExp(`Bonne réponse\\. ${q.explanation}`))).toBeInTheDocument();
      expect(within(dialog).getByRole('button', { name: 'Vrai' })).toBeDisabled();
      const last = i === questions.length - 1;
      await user.click(
        within(dialog).getByRole('button', { name: last ? 'Enregistrer la campagne' : 'Question suivante' }),
      );
      if (!last) dialog = screen.getByRole('dialog');
    }
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(await screen.findByText('Campagne enregistrée · 3/3')).toBeInTheDocument();

    // La Station est ouverte : financement à 110 pièces, une campagne gratuite ensuite.
    await user.click(screen.getByRole('button', { name: /^Station de la mare/ }));
    await user.click(await screen.findByRole('button', { name: 'Financer · 110 pièces' }));
    expect(await screen.findByText('Équipement prêt pour une campagne.')).toBeInTheDocument();
    expect(screen.getByRole('status', { name: '230 pièces' })).toBeInTheDocument();
    expect(screen.getByText('2 équipements construits sur 4')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Installer un capteur de pH · 3 diamants' })).toBeEnabled();

    // Carnet de terrain : thème, niveau, score.
    await user.click(screen.getByRole('tab', { name: 'Carnet 1' }));
    const book = screen.getByRole('region', { name: 'Carnet de terrain' });
    expect(within(book).getByText('Biodiversité · Niveau 1')).toBeInTheDocument();
    expect(within(book).getByText('3/3')).toBeInTheDocument();
  });

  it('une mauvaise réponse donne la bonne réponse et l’explication, la campagne se termine avec le score', async () => {
    const { user } = renderApp('/campus', { campus: { ...open, coins: 0 } });
    await user.click(await screen.findByRole('button', { name: /^Jardin expérimental/ }));
    await user.click(screen.getByRole('button', { name: 'Lancer la campagne de validation' }));
    const first = campusQuestions('jardin', 1, { seed: null, offset: 0, ph: false })[0];
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: first?.answer ? 'Faux' : 'Vrai' }));
    expect(
      await within(dialog).findByText(new RegExp(`Réponse attendue : ${first?.answer ? 'vrai' : 'faux'}\\.`)),
    ).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Fermer la campagne' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('carnet vide : un message d’attente', async () => {
    const { user } = renderApp('/campus', { campus: { ...open, coins: 0 } });
    await user.click(await screen.findByRole('tab', { name: 'Carnet' }));
    expect(screen.getByText('Tes campagnes terminées apparaîtront ici.')).toBeInTheDocument();
  });
});
