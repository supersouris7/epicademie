import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { questProgress, weekDays, weekOf } from '@epicademie/engine';
import { makeDaily, makeStreak } from '../../testing/fakeApi.ts';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

/** L'encadré de la série, puis celui des missions. */
const fire = () => screen.findByRole('region', { name: 'Série quotidienne' });
const quests = () => screen.findByRole('region', { name: /^Missions du jour/ });
/** Aucun message de perte, de rappel pressant ni de durée. */
const FORBIDDEN = /perdu|perds|raté|manqu|zéro|expire|dernière chance|dépêche|notification|minute|heure|révis|revoir/i;

const line = (region: HTMLElement) => within(region).getByRole('list', { name: /^Série quotidienne/ });
const steps = (region: HTMLElement) => within(line(region)).getAllByRole('listitem');
const missions = (region: HTMLElement) => within(region).getByRole('list', { name: 'Missions' });
const streakDay = (days: number) => makeDaily('2026-12-12', { streak: makeStreak(days) });
/** Semaine du samedi 12/12/2026 (lundi 07 → dimanche 13, tout en décembre). */
const WEEK = weekOf('2026-12-12');
/**
 * Jours joués cette semaine : les `n` premiers jours de la semaine ; pour 2, lundi + jeudi
 * (deux jours joués non consécutifs comptent pour 2 pastilles).
 */
const playedWeek = (n: number): Record<string, readonly string[]> => ({
  '2026-12': n === 2 ? [WEEK[0]!, WEEK[3]!] : WEEK.slice(0, n),
});
/** Ce que porte chaque pastille : C coffre pas gagné, A coffre à ouvrir, O coffre ouvert, F flamme, . pastille grise. */
const drawn = (region: HTMLElement) =>
  steps(region)
    .map((step) => {
      const chest = within(step).queryByTestId('streak-chest');
      if (chest) return { opened: 'O', ready: 'A', locked: 'C' }[chest.dataset.state ?? 'locked'];
      if (within(step).queryByTestId('streak-flame')) return 'F';
      return within(step).queryByTestId('fire-pill')?.dataset.reached === 'true' ? '~' : '.';
    })
    .join(' ');
/** La seule récompense sous la barre : « 4:C » (jour du coffre : C cadenas, A à ouvrir, O ouvert). */
const next = (region: HTMLElement) => {
  const tile = within(region).getByTestId(/^coffre-serie-\d$/);
  const state = { claimed: 'O', ready: 'A', locked: 'C' }[tile.dataset.state ?? ''];
  return `${tile.dataset.testid?.slice(-1)}:${state}`;
};

describe('accueil : carte du jour', () => {
  it('deux encadrés : série vide, puis trois missions et coffre fermé, sans phrase ni message de perte', async () => {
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
    expect(within(region).getByRole('heading', { name: 'Série quotidienne' })).toBeInTheDocument();
    expect(line(region)).toHaveAccessibleName('Série quotidienne : 0 jour cette semaine');
    expect(steps(region)).toHaveLength(7);
    // Aucune lettre de jour sous les pastilles (les pastilles comptent les jours joués, pas les jours de la semaine).
    expect(line(region).textContent.replace('10', '')).toBe('');
    expect(region).toHaveTextContent('0 jour cette semaine');
    expect(drawn(region)).toBe('. . . C . . C');
    // Mini-coffres sur la barre, non cliquables ; dessous, seulement la prochaine récompense, avec un cadenas.
    expect(within(line(region)).queryByRole('button')).toBeNull();
    expect(next(region)).toBe('4:C');
    // Trait jaune vide (0 jour cette semaine), pas de flamme.
    expect(within(region).getByTestId('fire-fill')).toHaveAttribute('data-days', '0');
    expect(within(region).queryAllByTestId('streak-flame')).toHaveLength(0);
    expect(within(region).queryByRole('button')).not.toBeInTheDocument();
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
    // Le coffre du jour n'est qu'une petite icône dans l'en-tête : pas de coffre dessiné seul dans l'encadré.
    expect(within(list).getByTestId('mini-coffre')).toBeInTheDocument();
    expect(within(list).queryByTestId('coffre-du-jour')).not.toBeInTheDocument();
    expect(within(list).queryByText('Récompenses')).not.toBeInTheDocument();
    for (const frame of [region, list]) {
      expect(frame.textContent).not.toMatch(/Fais les quêtes|bûche/);
      expect(frame.textContent).not.toMatch(FORBIDDEN);
    }
  });

  it('coffre gagné à ouvrir : sous la barre, un appui l’ouvre (butin montré), puis il reste ouvert', async () => {
    localStorage.setItem('epicademie.flamme.11111111-1111-4111-8111-111111111111', '2026-12-12');
    const { user, server } = renderApp('/jour', {
      daily: makeDaily('2026-12-12', { streak: makeStreak(4, [4]) }),
      playedMonths: playedWeek(4),
    });
    const region = await fire();
    await waitFor(() => expect(drawn(region)).toBe('F F F A . . C'));
    expect(next(region)).toBe('4:A');
    await user.click(within(region).getByTestId('coffre-serie-4'));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /Ouvrir le coffre/ }));
    expect(await screen.findByText('+35 pièces')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Continuer' }));
    expect(server.calls.filter((c) => c.path.endsWith('/daily/streak/open'))).toHaveLength(1);
    await waitFor(() => expect(next(region)).toBe('7:C'));
    expect(drawn(region)).toBe('F F F O . . C');
    // Le remplissage jaune atteint la 4e pastille (4 jours joués cette semaine).
    expect(within(region).getByTestId('fire-fill')).toHaveAttribute('data-days', '4');
    expect(within(region).queryByRole('button')).not.toBeInTheDocument();
  });

  it.each([
    [1, 1, 'F . . C . . C', '4:C'],
    // Lundi + jeudi joués (non consécutifs) : 2 pastilles atteintes, les pièces du 2e jour gagnées.
    [2, 2, 'F F . C . . C', '4:C'],
    [3, 3, 'F F F C . . C', '4:C'],
    [4, 4, 'F F F O . . C', '7:C'],
    [7, 7, 'F F F O F F O', '7:O'],
  ])(
    '%i jours joués cette semaine : barre remplie en jaune, flamme en sprites sur chaque pastille atteinte, prochaine récompense dessous',
    async (days, burning, expected, reward) => {
      renderApp('/jour', { daily: streakDay(days), playedMonths: playedWeek(days) });
      const region = await fire();
      // La barre compte les jours joués cette semaine, lus dans le calendrier (requête séparée).
      await waitFor(() => expect(drawn(region)).toBe(expected));
      expect(next(region)).toBe(reward);
      // Remplissage jaune selon les jours joués cette semaine.
      expect(within(region).getByTestId('fire-fill')).toHaveAttribute('data-days', String(burning));
      expect(line(region)).toHaveAccessibleName(
        `Série quotidienne : ${days} ${days > 1 ? 'jours' : 'jour'} cette semaine`,
      );
      expect(region).toHaveTextContent(`${days} ${days > 1 ? 'jours' : 'jour'} cette semaine`);
      // Toutes les pastilles restent dans le DOM ; les atteintes sont jaunes.
      const pills = within(line(region)).getAllByTestId('fire-pill');
      expect(pills).toHaveLength(7);
      expect(pills.filter((pill) => pill.dataset.reached === 'true')).toHaveLength(burning);
      // Une flamme en sprites par pastille atteinte sans coffre (les coffres posent par-dessus),
      // portant le rang de sa pastille.
      const flames = within(line(region)).getAllByTestId('streak-flame');
      const flameDays = expected
        .split(' ')
        .map((c, i) => (c === 'F' ? String(i + 1) : null))
        .filter((d) => d !== null);
      expect(flames.map((f) => f.dataset.day)).toEqual(flameDays);
      for (const flame of flames) {
        // Taille couvrant entièrement la pastille (1,875 rem de diamètre, bordure comprise).
        const box = within(flame).getByTestId('flame');
        expect(box.style.width).toBe('2.1rem');
        expect(box.style.height).toBe('2.1rem');
        // renderApp simule « réduire les animations » : première image figée (boucle animée couverte par Flame.test.tsx).
        expect(box).toHaveAttribute('data-still', 'true');
        expect(box.querySelector('img')!.className).not.toContain('flame-sprites');
      }
      expect(within(region).queryByTestId('fire-trail')).toBeNull();
    },
  );

  it('coffres : image ouverte une fois atteints, fermée avant', async () => {
    renderApp('/jour', { daily: streakDay(5), playedMonths: playedWeek(5) });
    const images = within(await fire()).getAllByTestId('streak-chest');
    expect(images.map((i) => i.getAttribute('src')?.includes('-ouvert'))).toEqual([true, false]);
  });

  it('les récompenses sont dites aux lecteurs d’écran, gagnées ou à gagner ; dessous, la prochaine récompense', async () => {
    renderApp('/jour', { daily: streakDay(5), playedMonths: playedWeek(5) });
    const region = await fire();
    await waitFor(() => expect(drawn(region)).toBe('F F F O F . C'));
    const labels = steps(region).map((s) => s.getAttribute('aria-label'));
    expect(labels[3]).toBe('4 jours : atteint, coffre d’argent ouvert');
    expect(labels[6]).toBe('7 jours : pas encore, coffre d’or à gagner');
    expect(labels[0]).toBe('1 jour : atteint');
    expect(within(region).queryByTestId('coffre-serie-4')).not.toBeInTheDocument();
    expect(within(region).getByTestId('coffre-serie-7')).toHaveTextContent(/^Coffre du 7e jour$/);
  });

  it.each([
    [1, 'false'],
    [2, 'true'],
  ])('récompense du 2e jour à %i jour(s) joué(s) cette semaine : gagnée = %s', async (days, won) => {
    renderApp('/jour', { daily: streakDay(days), playedMonths: playedWeek(days) });
    const region = await fire();
    const coin = within(region)
      .getAllByTestId('streak-prize')
      .find((p) => p.dataset.day === '2');
    await waitFor(() => expect(coin?.dataset.won).toBe(won));
  });

  it('seul un coffre gagné à ouvrir a son halo animé', async () => {
    renderApp('/jour', { daily: makeDaily('2026-12-12', { streak: makeStreak(5, [4]) }), playedMonths: playedWeek(5) });
    const region = await fire();
    expect(within(region).getAllByTestId('chest-aura')).toHaveLength(1);
    expect(within(region).getByTestId('chest-aura').nextElementSibling).toHaveAttribute('data-state', 'ready');
  });

  it('un coffre gagné pas encore ouvert est dit « à ouvrir »', async () => {
    renderApp('/jour', { daily: makeDaily('2026-12-12', { streak: makeStreak(5, [4]) }), playedMonths: playedWeek(5) });
    const tile = within(await fire()).getByTestId('coffre-serie-4');
    expect(tile).toHaveAttribute('data-state', 'ready');
    expect(tile).toHaveTextContent('Touche pour ouvrir');
  });

  it('une mission mène au jeu qui la remplit', async () => {
    const { user } = renderApp('/jour');
    await user.click(within(await quests()).getByRole('button', { name: /Affronte un boss/ }));
    expect(await screen.findByRole('heading', { name: /^Histoire$/ })).toBeInTheDocument();
  });

  it('deux missions sur trois : deux cases cochées, avancement, pas encore de bouton', async () => {
    const daily = makeDaily('2026-11-30', {
      quests: [questProgress('seul', 3), questProgress('boss', 1), questProgress('serie', 1)],
    });
    renderApp('/jour', { daily });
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
    expect(within(region).getByTestId('mini-coffre')).toBeInTheDocument();
    expect(within(region).queryByRole('button', { name: /Ouvrir le coffre du jour/ })).not.toBeInTheDocument();
  });

  it('missions faites : bouton « Ouvrir le coffre du jour » sous la liste, puis en-tête « Coffre ouvert »', async () => {
    const daily = makeDaily('2026-11-30', {
      quests: [questProgress('seul', 5), questProgress('boss', 1), questProgress('serie', 1)],
      chest: { ready: true, opened: false },
    });
    const { user, server } = renderApp('/jour', { daily });
    const region = await quests();
    expect(within(region).getByRole('heading', { name: 'Missions du jour · 3/3' })).toBeInTheDocument();
    expect(within(missions(region)).queryByRole('button')).not.toBeInTheDocument();
    expect(missions(region)).toHaveTextContent('Affronte un boss : fait');
    expect(missions(region)).toHaveTextContent('5 réponses seul du premier coup : fait, 5/5');
    // Toujours pas de coffre dessiné seul : le bouton sous la liste, et le mini-coffre dans l'en-tête.
    expect(within(region).queryByTestId('coffre-du-jour')).not.toBeInTheDocument();
    expect(within(region).getByTestId('mini-coffre')).toBeInTheDocument();
    const open = within(region).getByRole('button', { name: 'Ouvrir le coffre du jour' });
    expect(open).toHaveAttribute('data-testid', 'ouvrir-coffre-du-jour');
    await user.click(open);
    expect(await screen.findByText('Un coffre de bronze !')).toBeInTheDocument();
    await waitFor(() => expect(within(region).getByTestId('coffre-ouvert')).toHaveTextContent('Coffre ouvert'));
    expect(within(region).queryByTestId('ouvrir-coffre-du-jour')).not.toBeInTheDocument();
    expect(server.calls.filter((c) => c.method === 'POST' && c.path.endsWith('/daily/chest'))).toHaveLength(1);
  });

  it('coffre du jour déjà ouvert : en-tête « Coffre ouvert » coché, aucun bouton', async () => {
    const daily = makeDaily('2026-11-30', {
      quests: [questProgress('seul', 5), questProgress('boss', 1), questProgress('serie', 1)],
      chest: { ready: true, opened: true },
    });
    renderApp('/jour', { daily });
    const region = await quests();
    expect(within(region).getByRole('heading', { name: /Missions du jour · 3\/3 Coffre ouvert/ })).toBeInTheDocument();
    expect(within(region).getByTestId('coffre-ouvert')).toBeInTheDocument();
    expect(within(region).queryByTestId('mini-coffre')).not.toBeInTheDocument();
    expect(within(region).queryByRole('button', { name: /coffre/i })).not.toBeInTheDocument();
  });
});

describe('accueil : coffres de la série', () => {
  beforeEach(() => localStorage.clear());

  const won = {
    rarity: 'legendaire' as const,
    startRarity: 'epique' as const,
    from: 'Série quotidienne',
    items: { soin: 1 },
    coins: 40,
    diamonds: 0,
    hero: null,
  };

  it('ouverture du jour déjà passée : coffre montré d’office, puis signalé vu, sans message de perte', async () => {
    localStorage.setItem('epicademie.flamme.11111111-1111-4111-8111-111111111111', '2026-12-12');
    const { user, server } = renderApp('/jour', {
      daily: streakDay(7),
      streakChests: [won],
      playedMonths: playedWeek(7),
    });
    const dialog = await screen.findByRole('dialog', { name: 'Un coffre d’or !' });
    expect(dialog).toHaveTextContent('Série quotidienne');
    const seen = () => server.calls.filter((c) => c.path.endsWith('/daily/streak/seen'));
    await waitFor(() => expect(seen()).toHaveLength(1));
    expect(seen()[0]?.body).toEqual({ keys: [{ cycle: '2026-11-23', days: 4 }] });
    await user.click(within(dialog).getByRole('button', { name: /Ouvrir le coffre/ }));
    expect(await screen.findByText('+40 pièces')).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/perdu|raté|manqu|expire|trop tard/i);
  });

  it('première ouverture du jour : le coffre s’ouvre depuis l’ouverture, une seule fois', async () => {
    localStorage.removeItem('epicademie.flamme.11111111-1111-4111-8111-111111111111');
    // L'ouverture du jour se joue à l'accueil (début de session) ; la série est ensuite dans « Aujourd'hui ».
    const { user } = renderApp('/hub', { daily: streakDay(7), streakChests: [won] });
    await user.click(await screen.findByRole('button', { name: 'Récupérer ta récompense' }));
    await user.click(await screen.findByRole('button', { name: /Ouvrir le coffre/ }));
    await user.click(await screen.findByRole('button', { name: 'Continuer' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: 'Missions' }));
    expect(screen.queryByRole('button', { name: /Ouvrir le coffre/ })).not.toBeInTheDocument();
    expect(await fire()).toBeInTheDocument();
  });
});

describe('Espace parent : jours joués', () => {
  it('montre les jours de la semaine et explique la série de feu', async () => {
    const week = weekDays(weekOf('2026-11-30'), new Set(['2026-11-30', '2026-12-01']));
    renderApp('/parent/enfant/11111111-1111-4111-8111-111111111111', {
      playedDays: { today: '2026-12-02', week, previousWeek: weekDays(weekOf('2026-11-23'), new Set()), goal: 4 },
    });
    const region = await screen.findByRole('region', { name: 'Jours joués' });
    expect(region).toHaveTextContent('Cette semaine : 2 jours joués');
    expect(region).toHaveTextContent('Sa série : elle compte les jours joués d’affilée');
    expect(region).not.toHaveTextContent(/feu de la semaine|bûche|lundi :? ?le feu/i);
    expect(region).toHaveTextContent('La semaine d’avant : 0 jour joué.');
    expect(within(region).getByRole('listitem', { name: 'lundi : joué' })).toBeInTheDocument();
  });
});
