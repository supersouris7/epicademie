import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { questProgress } from '@epicademie/engine';
import { makeDaily } from '../../testing/fakeApi.ts';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

/** L'encadré du feu, puis celui des missions. */
const fire = () => screen.findByRole('region', { name: 'Feu de la semaine' });
const quests = () => screen.findByRole('region', { name: /^Missions du jour/ });
/** Aucun message de perte, de rappel pressant ni de durée. */
const FORBIDDEN = /perdu|perds|raté|manqu|expire|dernière chance|dépêche|notification|minute|heure|révis|revoir/i;

const line = (region: HTMLElement) => within(region).getByRole('list', { name: /^Feu de la semaine/ });
const missions = (region: HTMLElement) => within(region).getByRole('list', { name: 'Missions' });
/** Semaine du 30/11 avec les jours de ces rangs joués (0 = lundi). */
const playedWeek = (...ranks: number[]) => makeDaily().week.map((d, i) => ({ ...d, played: ranks.includes(i) }));

describe('accueil : carte du jour', () => {
  it('deux encadrés : feu vide, puis trois missions et coffre fermé, sans phrase ni message de perte', async () => {
    renderApp('/hub');
    const region = await fire();
    const list = await quests();
    expect(region.compareDocumentPosition(list)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(region.parentElement).toBe(list.parentElement);
    expect(screen.queryByText('Quêtes du jour')).not.toBeInTheDocument();
    expect(within(region).getByRole('heading', { name: 'Feu de la semaine' })).toBeInTheDocument();
    expect(line(region)).toHaveAccessibleName('Feu de la semaine : 0 jour joué');
    expect(within(line(region)).getAllByRole('listitem')).toHaveLength(7);
    // Plus de lettres des jours : les pastilles comptent les jours joués.
    expect(line(region)).toHaveTextContent(/^$/);
    expect(region).toHaveTextContent('0 jour cette semaine');
    expect(within(region).queryByTestId('flame')).not.toBeInTheDocument();
    expect(region).toHaveTextContent('2 jours : 10 pièces, à gagner');
    expect(region).toHaveTextContent('Le coffre de flamme est fermé');
    expect(region).not.toHaveTextContent('4 j');
    expect(within(line(region)).queryByTestId('fire-fill')).toBeNull();
    expect(region).toHaveTextContent('7 jours : objet bonus, à gagner');
    expect(within(region).queryByRole('list', { name: 'Missions' })).not.toBeInTheDocument();
    expect(within(missions(list)).getAllByRole('listitem')).toHaveLength(3);
    expect(within(list).getAllByRole('heading')).toHaveLength(1);
    expect(within(list).getByRole('heading', { name: 'Missions du jour · 0/3' })).toBeInTheDocument();
    const row = within(list).getByRole('button', { name: '5 réponses seul du premier coup : pas encore, 0/5' });
    expect(row).toHaveTextContent('5 réponses seul du premier coup0/5');
    expect(row).toHaveClass('min-h-11');
    for (const box of within(list).getAllByTestId('mission-box')) {
      expect(box).toHaveAttribute('data-checked', 'false');
    }
    expect(screen.queryByRole('button', { name: /coffre/i })).not.toBeInTheDocument();
    expect(list).toHaveTextContent('Le coffre du jour est fermé');
    for (const frame of [region, list]) {
      expect(frame.textContent).not.toMatch(/Fais les quêtes|bûche/);
      expect(frame.textContent).not.toMatch(FORBIDDEN);
    }
  });

  it('lundi et jeudi joués : deux pastilles, flamme sur la deuxième, pièces reçues', async () => {
    const daily = makeDaily('2026-12-03', {
      week: playedWeek(0, 3),
      fire: { logs: 2, goal: 4, complete: false },
      fireSteps: [
        { days: 2, granted: true, item: null },
        { days: 7, granted: false, item: null },
      ],
    });
    renderApp('/hub', { daily });
    const region = await fire();
    expect(line(region)).toHaveAccessibleName('Feu de la semaine : 2 jours joués');
    const stations = within(line(region)).getAllByRole('listitem');
    expect(stations.map((s) => s.getAttribute('aria-label'))).toEqual([
      '1 jour : atteint',
      '2 jours : atteint',
      '3 jours : pas encore',
      '4 jours : pas encore',
      '5 jours : pas encore',
      '6 jours : pas encore',
      '7 jours : pas encore',
    ]);
    expect(within(stations[1]!).getByTestId('flame').querySelectorAll('img')).toHaveLength(1);
    expect(within(region).getAllByTestId('flame')).toHaveLength(1);
    const filled = within(region)
      .getAllByTestId('fire-pill')
      .map((p) => p.classList.contains('bg-gold'));
    expect(filled).toEqual([true, true, false, false, false, false, false]);
    expect(within(region).getByTestId('fire-fill').style.width).toBe('calc(16.6667% - 0.333333rem)');
    expect(region).toHaveTextContent('2 jours cette semaine');
    expect(region).toHaveTextContent('2 jours : 10 pièces, reçu');
  });

  it('un seul jour joué, même le dimanche : flamme sur la première pastille, pas de trait jaune', async () => {
    renderApp('/hub', { daily: makeDaily('2026-12-06', { week: playedWeek(6) }) });
    const region = await fire();
    const stations = within(line(region)).getAllByRole('listitem');
    expect(within(stations[0]!).getByTestId('flame')).toBeInTheDocument();
    expect(within(region).queryByTestId('fire-fill')).toBeNull();
    expect(region).toHaveTextContent('1 jour cette semaine');
  });

  it('semaine complète : barre pleine, flamme sur la septième pastille', async () => {
    const daily = makeDaily('2026-12-06', { week: playedWeek(0, 1, 2, 3, 4, 5, 6) });
    renderApp('/hub', { daily });
    const region = await fire();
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
    expect(await fire()).toHaveTextContent('7 jours : objet bonus, Soin, reçu');
  });

  it('une mission mène au jeu qui la remplit', async () => {
    const { user } = renderApp('/hub');
    await user.click(within(await quests()).getByRole('button', { name: /Affronte un boss/ }));
    expect(await screen.findByRole('heading', { name: /Mode Histoire/ })).toBeInTheDocument();
  });

  it('deux missions sur trois : deux cases cochées, avancement, pas encore de bouton', async () => {
    const daily = makeDaily('2026-11-30', {
      quests: [questProgress('seul', 3), questProgress('boss', 1), questProgress('serie', 1)],
    });
    renderApp('/hub', { daily });
    const region = await quests();
    expect(within(region).getByRole('heading', { name: 'Missions du jour · 2/3' })).toBeInTheDocument();
    expect(
      within(region)
        .getAllByTestId('mission-box')
        .map((b) => b.getAttribute('data-checked')),
    ).toEqual(['false', 'true', 'true']);
    expect(
      within(missions(region)).getByRole('button', { name: '5 réponses seul du premier coup : pas encore, 3/5' }),
    ).toBeInTheDocument();
    expect(missions(region)).toHaveTextContent('Affronte un boss : fait');
    expect(within(region).queryByRole('button', { name: /coffre du jour/ })).not.toBeInTheDocument();
  });

  it('missions faites : cochées, et le coffre s’ouvre une fois, avec son Indice', async () => {
    const daily = makeDaily('2026-11-30', {
      quests: [questProgress('seul', 5), questProgress('boss', 1), questProgress('serie', 1)],
      chest: { ready: true, opened: false },
    });
    const { user, server } = renderApp('/hub', { daily });
    const region = await quests();
    expect(within(missions(region)).queryByRole('button')).not.toBeInTheDocument();
    expect(region).toHaveTextContent('Missions du jour · 3/3');
    expect(missions(region)).toHaveTextContent('Affronte un boss : fait');
    expect(missions(region)).toHaveTextContent('5 réponses seul du premier coup : fait, 5/5');
    expect(region).toHaveTextContent('Le coffre du jour est prêt');
    await user.click(within(region).getByRole('button', { name: 'Ouvrir le coffre du jour' }));
    expect(await screen.findByText('Un coffre d’équipement !')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Ouvrir le coffre du jour' })).not.toBeInTheDocument();
    expect(region).toHaveTextContent('Coffre ouvert');
    expect(server.calls.filter((c) => c.method === 'POST' && c.path.endsWith('/daily/chest'))).toHaveLength(1);
  });
});

describe('accueil : coffre de flamme', () => {
  it('feu incomplet : coffre fermé à sa place', async () => {
    renderApp('/hub', { daily: makeDaily('2026-11-30', { fire: { logs: 2, goal: 4, complete: false } }) });
    const region = await fire();
    expect(region).toHaveTextContent('Le coffre de flamme est fermé');
    expect(within(region).queryByRole('button', { name: /coffre de flamme/ })).not.toBeInTheDocument();
  });

  it('feu complet : le coffre s’ouvre une fois, puis reste ouvert', async () => {
    const daily = makeDaily('2026-11-30', {
      fire: { logs: 5, goal: 4, complete: true },
      fireChest: { ready: true, opened: false },
    });
    const { user, server } = renderApp('/hub', { daily });
    const region = await fire();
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
