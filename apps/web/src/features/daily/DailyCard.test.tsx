import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { questProgress } from '@epicademie/engine';
import { makeDaily } from '../../testing/fakeApi.ts';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

const card = () => screen.findByRole('region', { name: 'Quêtes du jour' });
/** Aucun message de perte, de rappel pressant ni de durée. */
const FORBIDDEN = /perdu|perds|raté|manqu|expire|dernière chance|dépêche|notification|minute|heure|révis|revoir/i;

const line = (region: HTMLElement) => within(region).getByRole('list', { name: /^Feu de la semaine/ });
const missions = (region: HTMLElement) => within(region).getByRole('list', { name: 'Missions' });
/** Semaine du 30/11 avec les jours de ces rangs joués (0 = lundi). */
const playedWeek = (...ranks: number[]) => makeDaily().week.map((d, i) => ({ ...d, played: ranks.includes(i) }));

describe('accueil : carte du jour', () => {
  it('ligne du feu, trois étapes, trois missions et coffre fermé, sans phrase ni message de perte', async () => {
    renderApp('/hub');
    const region = await card();
    expect(line(region)).toHaveAccessibleName('Feu de la semaine : 0 jour joué');
    expect(within(line(region)).getAllByRole('listitem')).toHaveLength(7);
    expect(line(region)).toHaveTextContent('LMMJVSD');
    expect(within(region).queryByTestId('flame')).not.toBeInTheDocument();
    expect(region).toHaveTextContent('2 jours : 10 pièces, à gagner');
    expect(region).toHaveTextContent('Le coffre de flamme est fermé');
    expect(region).not.toHaveTextContent('4 j');
    expect(within(line(region)).queryByTestId('fire-fill')).toBeNull();
    expect(region).toHaveTextContent('7 jours : objet bonus, à gagner');
    expect(within(missions(region)).getAllByRole('listitem')).toHaveLength(3);
    expect(
      within(region).getByRole('button', { name: 'Sans aide : Trouve 5 réponses seul du premier coup, 0/5' }),
    ).toHaveTextContent('Sans aide');
    expect(within(region).queryByRole('button', { name: /coffre/i })).not.toBeInTheDocument();
    expect(region).toHaveTextContent('Le coffre du jour est fermé');
    expect(region.textContent).not.toMatch(/Fais les quêtes|bûche|Feu de la semaine/);
    expect(region.textContent).not.toMatch(FORBIDDEN);
  });

  it('barre remplie jusqu’au dernier jour joué, flamme sur sa pastille, étapes reçues dites', async () => {
    const daily = makeDaily('2026-12-03', {
      week: playedWeek(0, 2),
      fire: { logs: 2, goal: 4, complete: false },
      fireSteps: [
        { days: 2, granted: true, item: null },
        { days: 7, granted: false, item: null },
      ],
    });
    renderApp('/hub', { daily });
    const region = await card();
    const stations = within(line(region)).getAllByRole('listitem');
    expect(stations.map((s) => s.getAttribute('aria-label'))).toEqual([
      'lundi : joué',
      'mardi : pas allumé',
      'mercredi : joué',
      'jeudi : pas allumé',
      'vendredi : pas allumé',
      'samedi : pas allumé',
      'dimanche : pas allumé',
    ]);
    expect(stations[3]).toHaveAttribute('aria-current', 'date');
    expect(within(stations[2]!).getByTestId('flame').querySelectorAll('img')).toHaveLength(1);
    expect(within(region).getAllByTestId('flame')).toHaveLength(1);
    const filled = within(region)
      .getAllByTestId('fire-pill')
      .map((p) => p.classList.contains('bg-gold'));
    expect(filled).toEqual([true, true, true, false, false, false, false]);
    expect(within(region).getByTestId('fire-fill').style.width).toBe('calc(33.3333% - 0.666667rem)');
    expect(region).toHaveTextContent('2 jours : 10 pièces, reçu');
  });

  it('semaine complète : barre pleine, flamme sur le dimanche', async () => {
    const daily = makeDaily('2026-12-06', { week: playedWeek(0, 1, 2, 3, 4, 5, 6) });
    renderApp('/hub', { daily });
    const region = await card();
    expect(within(region).getByTestId('fire-fill').style.width).toBe('calc(100% - 2rem)');
    const stations = within(line(region)).getAllByRole('listitem');
    expect(within(stations[6]!).getByTestId('flame')).toBeInTheDocument();
  });

  it('objet bonus reçu : son nom est dit', async () => {
    const daily = makeDaily('2026-12-06', {
      fireSteps: [
        { days: 2, granted: true, item: null },
        { days: 7, granted: true, item: 'soin' },
      ],
    });
    renderApp('/hub', { daily });
    expect(await card()).toHaveTextContent('7 jours : objet bonus, Soin, reçu');
  });

  it('une mission mène au jeu qui la remplit', async () => {
    const { user } = renderApp('/hub');
    await user.click(within(await card()).getByRole('button', { name: /Affronte un boss/ }));
    expect(await screen.findByRole('heading', { name: /Mode Histoire/ })).toBeInTheDocument();
  });

  it('missions faites : cochées, et le coffre s’ouvre une fois, avec son Indice', async () => {
    const daily = makeDaily('2026-11-30', {
      quests: [questProgress('seul', 5), questProgress('boss', 1), questProgress('serie', 1)],
      chest: { ready: true, opened: false },
    });
    const { user, server } = renderApp('/hub', { daily });
    const region = await card();
    expect(within(missions(region)).queryByRole('button')).not.toBeInTheDocument();
    expect(missions(region)).toHaveTextContent('Boss : Affronte un boss, faite');
    await user.click(within(region).getByRole('button', { name: 'Ouvrir le coffre du jour' }));
    expect(await screen.findByText('Un coffre d’équipement !')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Ouvrir le coffre du jour' })).not.toBeInTheDocument();
    expect(region).toHaveTextContent('Le coffre du jour est ouvert');
    expect(server.calls.filter((c) => c.method === 'POST' && c.path.endsWith('/daily/chest'))).toHaveLength(1);
  });
});

describe('accueil : coffre de flamme', () => {
  it('feu incomplet : coffre fermé à sa place', async () => {
    renderApp('/hub', { daily: makeDaily('2026-11-30', { fire: { logs: 2, goal: 4, complete: false } }) });
    const region = await card();
    expect(region).toHaveTextContent('Le coffre de flamme est fermé');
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
