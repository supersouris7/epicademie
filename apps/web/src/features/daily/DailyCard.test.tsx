import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { questProgress, weekDays, weekOf } from '@epicademie/engine';
import { makeDaily, makeFire } from '../../testing/fakeApi.ts';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

/** L'encadré du feu de la semaine, puis celui des missions. */
const fire = () => screen.findByRole('region', { name: 'Feu de la semaine' });
const quests = () => screen.findByRole('region', { name: /^Missions du jour/ });
/** Aucun message de perte, de rappel pressant ni de durée. */
const FORBIDDEN = /perdu|perds|raté|manqu|zéro|expire|dernière chance|dépêche|notification|minute|heure|révis|revoir/i;

const line = (region: HTMLElement) => within(region).getByRole('list', { name: /^Feu de la semaine/ });
const stations = (region: HTMLElement) => within(line(region)).getAllByTestId('week-station');
const missions = (region: HTMLElement) => within(region).getByRole('list', { name: 'Missions' });
const fireDay = (logs: number, pending: readonly number[] = []) =>
  makeDaily('2026-12-12', { fire: makeFire('2026-12-12', logs, pending) });
/** Ce que porte chaque station : ~ allumée, . éteinte. */
const drawn = (region: HTMLElement) =>
  stations(region)
    .map((s) => (s.dataset.played === 'true' ? '~' : '.'))
    .join(' ');
/** État des trois objectifs sous la ligne : C assombri, A à ouvrir/ouvert, ✓ attribué. */
const goals = (region: HTMLElement) => {
  const coin = within(region).getByTestId('fire-goal-2');
  const chest = within(region).getByTestId('coffre-flamme');
  const item = within(region).getByTestId('fire-goal-7');
  const mark = (el: HTMLElement) =>
    el.dataset.granted === 'true'
      ? el.dataset.state === 'claimed'
        ? 'O'
        : el.dataset.state === 'ready'
          ? 'A'
          : '✓'
      : 'C';
  return `${mark(coin)} ${chest.dataset.state ?? ''} ${mark(item)}`;
};

describe('accueil : carte du jour', () => {
  it('deux encadrés : feu éteint, puis trois pastilles de missions et coffre fermé, sans phrase ni message de perte', async () => {
    renderApp('/jour');
    const region = await fire();
    const list = await quests();
    expect(region.compareDocumentPosition(list)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(region.parentElement).toBe(list.parentElement);
    // Deux cadres séparés, toujours empilés : jamais côte à côte, même sur tablette/PC.
    expect(region.parentElement?.className).not.toContain('md:grid');
    expect(region).toHaveClass('cartoon', 'bg-surface');
    expect(list).toHaveClass('cartoon', 'bg-surface');
    expect(screen.queryByText('Quêtes du jour')).not.toBeInTheDocument();
    expect(within(region).getByRole('heading', { name: 'Feu de la semaine' })).toBeInTheDocument();
    expect(line(region)).toHaveAccessibleName('Feu de la semaine : 0 jour joué');
    expect(stations(region)).toHaveLength(7);
    expect(drawn(region)).toBe('. . . . . . .');
    // Pas de flamme sans jour joué ; objectifs assombris, coffre verrouillé.
    expect(within(region).queryByTestId('flame')).not.toBeInTheDocument();
    expect(region.querySelector('[data-flame-target]')).toBeNull();
    expect(goals(region)).toBe('C locked C');
    // Lettres des stations (plan de métro), sans texte d'explication.
    expect(line(region)).toHaveTextContent('L');
    expect(line(region)).toHaveTextContent('D');
    expect(region.textContent).not.toMatch(/jour d|jours d|affil|série quotidienne/i);
    expect(within(missions(list)).getAllByTestId('mission-pill')).toHaveLength(3);
    expect(within(list).getAllByRole('heading')).toHaveLength(1);
    expect(within(list).getByRole('heading', { name: 'Missions du jour · 0/3' })).toBeInTheDocument();
    for (const pill of within(list).getAllByTestId('mission-pill')) {
      expect(pill).toHaveAttribute('data-checked', 'false');
    }
    // En-tête des missions : le mini-coffre ; le coffre du jour est au bout de la rangée des pastilles.
    expect(within(list).getByTestId('mini-coffre')).toBeInTheDocument();
    const row = within(list).getByRole('button', { name: /Coffre du jour/ }).parentElement!;
    expect(within(row).getByRole('list', { name: 'Missions' })).toBeInTheDocument();
    expect(within(list).getByTestId('coffre-du-jour')).toHaveAttribute('data-state', 'locked');
    for (const frame of [region, list]) {
      expect(frame.textContent).not.toMatch(FORBIDDEN);
    }
  });

  it('jours joués : stations allumées, flamme sur le dernier jour joué, objectifs selon les étapes', async () => {
    renderApp('/jour', { daily: fireDay(5, [4]) });
    const region = await fire();
    expect(line(region)).toHaveAccessibleName('Feu de la semaine : 5 jours joués');
    expect(drawn(region)).toBe('~ ~ ~ ~ ~ . .');
    // La flamme est posée sur la dernière station jouée (la 5e).
    const target = within(line(region)).getByTestId('flame').parentElement!;
    expect(target).toHaveAttribute('data-flame-target');
    expect(target.closest('li')).toBe(stations(region)[4]!.closest('li'));
    expect(within(target).getByTestId('flame')).toBeInTheDocument();
    // Objectifs : 2 jours → attribué (✓), 4 → coffre à ouvrir (A), 7 → pas encore (C).
    expect(goals(region)).toBe('✓ ready C');
  });

  it('coffre de flamme gagné à ouvrir : un appui sur son objectif l’ouvre (butin montré), puis il reste ouvert', async () => {
    localStorage.setItem('epicademie.flamme.11111111-1111-4111-8111-111111111111', '2026-12-12');
    const { user, server } = renderApp('/jour', { daily: fireDay(4, [4]) });
    const region = await fire();
    expect(goals(region)).toBe('✓ ready C');
    await user.click(within(region).getByTestId('coffre-flamme'));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /Ouvrir le coffre/ }));
    expect(await screen.findByText('+65 pièces')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Continuer' }));
    expect(server.calls.filter((c) => c.path.endsWith('/daily/fire/chest'))).toHaveLength(1);
    await waitFor(() => expect(goals(region)).toBe('✓ claimed C'));
  });

  it('étape 7 jours : objet bonus attribué, objectif allumé', async () => {
    renderApp('/jour', { daily: fireDay(7) });
    const region = await fire();
    expect(drawn(region)).toBe('~ ~ ~ ~ ~ ~ ~');
    expect(goals(region)).toBe('✓ claimed ✓');
    expect(within(region).getByTestId('fire-goal-7')).toHaveAttribute('data-granted', 'true');
  });

  it('une mission mène au jeu qui la remplit', async () => {
    const { user } = renderApp('/jour');
    await user.click(within(await quests()).getByRole('button', { name: /Boss/ }));
    expect(await screen.findByRole('heading', { name: /^Histoire$/ })).toBeInTheDocument();
  });

  it('deux missions sur trois : deux pastilles cochées, anneau de progression, coffre verrouillé', async () => {
    const daily = makeDaily('2026-11-30', {
      quests: [questProgress('seul', 3), questProgress('boss', 1), questProgress('serie', 1)],
    });
    renderApp('/jour', { daily });
    const region = await quests();
    expect(within(region).getByRole('heading', { name: 'Missions du jour · 2/3' })).toBeInTheDocument();
    expect(
      within(missions(region))
        .getAllByTestId('mission-pill')
        .map((b) => b.getAttribute('data-checked')),
    ).toEqual(['false', 'true', 'true']);
    // Anneau de progression sur la mission comptée (3/5), coche sur les missions faites.
    expect(
      within(missions(region))
        .getByRole('button', { name: 'Seul : pas encore, 3 sur 5' })
        .querySelector('svg circle.stroke-\\[var\\(--gold\\)\\]'),
    ).not.toBeNull();
    expect(within(region).getByTestId('mini-coffre')).toBeInTheDocument();
    expect(within(region).queryByRole('button', { name: /Ouvrir le coffre du jour/ })).not.toBeInTheDocument();
    expect(within(region).getByTestId('coffre-du-jour')).toHaveAttribute('data-state', 'locked');
  });

  it('missions faites : pastilles cochées, et le coffre du jour s’ouvre une fois, au bout de la rangée', async () => {
    const daily = makeDaily('2026-11-30', {
      quests: [questProgress('seul', 5), questProgress('boss', 1), questProgress('serie', 1)],
      chest: { ready: true, opened: false },
    });
    const { user, server } = renderApp('/jour', { daily });
    const region = await quests();
    expect(within(region).getByRole('heading', { name: 'Missions du jour · 3/3' })).toBeInTheDocument();
    expect(within(missions(region)).queryByRole('button')).not.toBeInTheDocument();
    expect(within(region).getByTestId('mini-coffre')).toBeInTheDocument();
    expect(within(region).getByTestId('coffre-du-jour')).toHaveAttribute('data-state', 'ready');
    await user.click(within(region).getByTestId('coffre-du-jour'));
    expect(await screen.findByText('Un coffre de bronze !')).toBeInTheDocument();
    await waitFor(() => expect(within(region).getByTestId('coffre-ouvert')).toHaveTextContent('Coffre ouvert'));
    expect(within(region).queryByTestId('ouvrir-coffre-du-jour')).not.toBeInTheDocument();
    expect(server.calls.filter((c) => c.method === 'POST' && c.path.endsWith('/daily/chest'))).toHaveLength(1);
  });

  it('coffre du jour déjà ouvert : en-tête « Coffre ouvert » coché, coffre ouvert au bout de la rangée', async () => {
    const daily = makeDaily('2026-11-30', {
      quests: [questProgress('seul', 5), questProgress('boss', 1), questProgress('serie', 1)],
      chest: { ready: true, opened: true },
    });
    renderApp('/jour', { daily });
    const region = await quests();
    expect(within(region).getByRole('heading', { name: /Missions du jour · 3\/3 Coffre ouvert/ })).toBeInTheDocument();
    expect(within(region).getByTestId('coffre-ouvert')).toBeInTheDocument();
    expect(within(region).queryByTestId('mini-coffre')).not.toBeInTheDocument();
    // Le coffre du jour reste au bout de la rangée des pastilles, ouvert et non rouvrable.
    expect(within(region).getByTestId('coffre-du-jour')).toHaveAttribute('data-state', 'claimed');
  });
});

describe('accueil : coffres de flamme rattrapés', () => {
  beforeEach(() => localStorage.clear());

  const won = {
    rarity: 'legendaire' as const,
    startRarity: 'epique' as const,
    from: 'Feu de la semaine',
    items: { soin: 1 },
    coins: 40,
    diamonds: 0,
    hero: null,
  };

  it('ouverture du jour déjà passée : coffre montré d’office, puis signalé vu, sans message de perte', async () => {
    localStorage.setItem('epicademie.flamme.11111111-1111-4111-8111-111111111111', '2026-12-12');
    const { user, server } = renderApp('/jour', { daily: fireDay(7), fireChests: [won] });
    const dialog = await screen.findByRole('dialog', { name: 'Un coffre d’or !' });
    expect(dialog).toHaveTextContent('Feu de la semaine');
    const seen = () => server.calls.filter((c) => c.path.endsWith('/daily/fire/seen'));
    await waitFor(() => expect(seen()).toHaveLength(1));
    expect(seen()[0]?.body).toEqual({ weeks: ['2026-11-30'] });
    await user.click(within(dialog).getByRole('button', { name: /Ouvrir le coffre/ }));
    expect(await screen.findByText('+40 pièces')).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/perdu|raté|manqu|expire|trop tard/i);
  });

  it('première ouverture du jour : le coffre rattrapé s’ouvre depuis l’ouverture, une seule fois', async () => {
    localStorage.removeItem('epicademie.flamme.11111111-1111-4111-8111-111111111111');
    // L'ouverture du jour se joue à l'accueil (début de session) ; le feu est ensuite dans « Aujourd'hui ».
    // (renderApp est en animations réduites : pas d'écran animé, le coffre est montré directement.)
    const { user } = renderApp('/hub', { daily: fireDay(7), fireChests: [won] });
    expect(screen.queryByTestId('daily-opening')).not.toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: /Ouvrir le coffre/ }));
    await user.click(await screen.findByRole('button', { name: 'Continuer' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: 'Missions' }));
    expect(await fire()).toBeInTheDocument();
    // Le coffre n'est pas montré une seconde fois sur la ligne.
    expect(screen.queryByRole('button', { name: /Ouvrir le coffre/ })).not.toBeInTheDocument();
  });
});

describe('Espace parent : jours joués', () => {
  it('montre les jours de la semaine (inchangé)', async () => {
    const week = weekDays(weekOf('2026-11-30'), new Set(['2026-11-30', '2026-12-01']));
    renderApp('/parent/enfant/11111111-1111-4111-8111-111111111111', {
      playedDays: { today: '2026-12-02', week, previousWeek: weekDays(weekOf('2026-11-23'), new Set()), goal: 4 },
    });
    const region = await screen.findByRole('region', { name: 'Jours joués' });
    expect(region).toHaveTextContent('Cette semaine : 2 jours joués');
    expect(region).toHaveTextContent('La semaine d’avant : 0 jour joué.');
    expect(within(region).getByRole('listitem', { name: 'lundi : joué' })).toBeInTheDocument();
  });
});
