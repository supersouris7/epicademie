import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { questProgress } from '@epicademie/engine';
import { makeDaily } from '../../testing/fakeApi.ts';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

const card = () => screen.findByRole('region', { name: 'Quêtes du jour' });
/** Aucun message de perte, de rappel pressant ni de durée. */
const FORBIDDEN = /perdu|perds|raté|manqu|expire|dernière chance|dépêche|notification|minute|heure|révis|revoir/i;

describe('accueil : carte du jour', () => {
  it('feu, trois quêtes et coffre fermé, sans message de perte ni de durée', async () => {
    renderApp('/hub');
    const region = await card();
    expect(region).toHaveTextContent('Feu de la semaine : 0/4');
    expect(within(region).getAllByRole('listitem')).toHaveLength(3);
    expect(within(region).getByRole('button', { name: /Trouve 5 réponses seul du premier coup 0\/5/ })).toBeEnabled();
    expect(region).toHaveTextContent('Fais les quêtes pour ouvrir le coffre du jour.');
    expect(within(region).queryByRole('button', { name: /coffre/i })).not.toBeInTheDocument();
    expect(region).toHaveTextContent('Le coffre du jour est fermé');
    expect(region).toHaveTextContent('Le coffre de flamme est fermé0/4');
    expect(region.textContent).not.toMatch(FORBIDDEN);
  });

  it('une quête mène au jeu qui la remplit', async () => {
    const { user } = renderApp('/hub');
    await user.click(within(await card()).getByRole('button', { name: /Affronte un boss/ }));
    expect(await screen.findByRole('heading', { name: /Mode Histoire/ })).toBeInTheDocument();
  });

  it('quêtes faites : le coffre s’ouvre une fois, avec son Indice', async () => {
    const daily = makeDaily('2026-11-30', {
      quests: [questProgress('seul', 5), questProgress('boss', 1), questProgress('serie', 1)],
      chest: { ready: true, opened: false },
      fire: { logs: 4, goal: 4, complete: true },
      fireChest: { ready: true, opened: true },
    });
    const { user, server } = renderApp('/hub', { daily });
    const region = await card();
    expect(region).toHaveTextContent('Feu complet !');
    await user.click(within(region).getByRole('button', { name: 'Ouvrir le coffre du jour' }));
    expect(await screen.findByText('Un coffre d’équipement !')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Ouvrir le coffre du jour' })).not.toBeInTheDocument();
    expect(region).toHaveTextContent('Le coffre du jour est ouvert');
    expect(server.calls.filter((c) => c.method === 'POST' && c.path.endsWith('/daily/chest'))).toHaveLength(1);
  });

  it('coffre déjà ouvert : rendez-vous demain', async () => {
    renderApp('/hub', { daily: makeDaily('2026-11-30', { chest: { ready: true, opened: true } }) });
    expect(await card()).toHaveTextContent('Coffre du jour ouvert. De nouvelles quêtes arrivent demain.');
    expect(await card()).toHaveTextContent('Le coffre du jour est ouvert');
  });
});

describe('accueil : coffre de flamme', () => {
  it('feu incomplet : coffre fermé avec l’avancée', async () => {
    renderApp('/hub', { daily: makeDaily('2026-11-30', { fire: { logs: 2, goal: 4, complete: false } }) });
    const region = await card();
    expect(region).toHaveTextContent('Le coffre de flamme est fermé2/4');
    expect(within(region).queryByRole('button', { name: /coffre de flamme/ })).not.toBeInTheDocument();
  });

  it('feu complet : le coffre s’ouvre une fois, puis reste ouvert', async () => {
    const daily = makeDaily('2026-11-30', {
      fire: { logs: 5, goal: 4, complete: true },
      fireChest: { ready: true, opened: false },
    });
    const { user, server } = renderApp('/hub', { daily });
    const region = await card();
    await user.click(within(region).getByRole('button', { name: 'Ouvrir le coffre de flamme' }));
    expect(await screen.findByRole('dialog', { name: 'Un coffre d’équipement !' })).toBeInTheDocument();
    expect(region).toHaveTextContent('Le coffre de flamme est ouvert');
    expect(screen.queryByRole('button', { name: 'Ouvrir le coffre de flamme' })).not.toBeInTheDocument();
    expect(server.calls.filter((c) => c.method === 'POST' && c.path.endsWith('/daily/fire-chest'))).toHaveLength(1);
  });

  it('semaine passée non ouverte : coffre montré d’office, sans message de perte', async () => {
    const { user, server } = renderApp('/hub', {
      missedFireChests: [
        { rarity: 'epique', from: 'Flamme de la semaine', items: { soin: 1 }, coins: 40, rubies: 0, hero: null },
      ],
    });
    const dialog = await screen.findByRole('dialog', { name: 'Un coffre d’équipement !' });
    expect(dialog).toHaveTextContent('Flamme de la semaine');
    // Affiché : signalé vu au serveur, une fois.
    const seen = () => server.calls.filter((c) => c.path.endsWith('/daily/fire-chest/seen'));
    await waitFor(() => expect(seen()).toHaveLength(1));
    expect(seen()[0]?.body).toEqual({ weeks: ['2026-11-23'] });
    await user.click(within(dialog).getByRole('button', { name: 'Ouvrir le coffre' }));
    expect(screen.getByText('+40 pièces')).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/perdu|raté|manqu|expire|trop tard/i);
  });
});

describe('Espace parent : jours joués', () => {
  it('montre les jours de la semaine et le feu', async () => {
    const week = makeDaily().week.map((d, i) => ({ ...d, played: i < 2 }));
    renderApp('/parent/enfant/11111111-1111-4111-8111-111111111111', {
      playedDays: { today: '2026-12-02', week, previousWeek: makeDaily('2026-11-23').week, goal: 4 },
    });
    const region = await screen.findByRole('region', { name: 'Jours joués' });
    expect(region).toHaveTextContent('Cette semaine : 2 jours joués');
    expect(region).toHaveTextContent('Feu de la semaine : 2 sur 4');
    expect(region).toHaveTextContent('La semaine d’avant : 0 jour joué.');
    expect(within(region).getByRole('listitem', { name: 'lundi : joué' })).toBeInTheDocument();
  });
});
