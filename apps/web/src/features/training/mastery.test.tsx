import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { chaptersOf, getChapter } from '@epicademie/content';
import { SUBJECTS, type Chest, type MasteryClaim, type MasteryReward, type SkillProgress } from '@epicademie/shared';
import { cupsIn } from '../../testing/cups.ts';
import { medalsIn } from '../../testing/medals.ts';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

/** Libellés retirés de l'Entraînement : aucune annonce par notion, aucun conseil de Questy. */
const BANNED = /à gagner|médaille visée|prochaine médaille|tu peux t’aider|je te conseille|épreuve du chapitre/i;

const CHAPTER = '/jouer/entrainement/maths/m5-calcul';
const calcul = getChapter('m5-calcul')!;
const best = (skillId: string, value: number): SkillProgress => ({
  skillId,
  stage: 1,
  due: null,
  attempts: 5,
  correct: 5,
  recent: [],
  maintained: 0,
  best: value,
  lastPracticed: '2026-11-20',
});
const bronze: MasteryReward = { kind: 'chapitre', target: 'm5-calcul', tier: 'bronze' };

describe('chemin d’un chapitre', () => {
  it('notions avec médaille, puis le coffre du prochain palier, puis la médaille du chapitre', async () => {
    const [first] = calcul.skills;
    renderApp(CHAPTER, { skills: [best(first!.id, 5)], rewards: [bronze] });
    const path = await screen.findByRole('list', { name: 'Chemin des notions' });
    expect(await within(path).findByText(`1/${calcul.skills.length} en argent`)).toBeInTheDocument();
    const steps = within(path).getAllByRole('listitem');
    expect(steps).toHaveLength(calcul.skills.length + 2);
    expect(steps.at(-2)).toHaveTextContent('Coffre d’argent');
    expect(steps.at(-1)).toHaveTextContent('Médaille de bronze');
    expect(medalsIn(steps.at(-1)!)).toEqual(['bronze']);
    expect(cupsIn(document.body)).toEqual([]);
    expect(document.body.textContent).not.toMatch(BANNED);
  });

  it('sans palier : coffre de bronze et médaille du chapitre pas encore gagnée', async () => {
    renderApp(CHAPTER);
    const path = await screen.findByRole('list', { name: 'Chemin des notions' });
    expect(await within(path).findByText(`0/${calcul.skills.length} en bronze`)).toBeInTheDocument();
    expect(path).toHaveTextContent('Coffre de bronze');
    // Pas encore gagnée : l'emplacement de médaille gris, rien d'autre.
    const last = within(path).getAllByRole('listitem').at(-1)!;
    expect(last).toHaveTextContent('Médaille du chapitre');
    expect(last).toHaveTextContent('Pas encore gagnée');
    expect(medalsIn(last)).toEqual(['aucune']);
    expect(last.querySelectorAll('img')).toHaveLength(1);
    expect(cupsIn(document.body)).toEqual([]);
  });

  it('rattrapage : les coffres en attente s’ouvrent à la suite sur le même écran', async () => {
    const chest = (medal: 'bronze' | 'argent'): Chest => ({
      rarity: 'commun',
      medal,
      grand: false,
      from: calcul.title,
      items: {},
      coins: 40,
      rubies: 0,
      hero: null,
    });
    const pending: MasteryClaim = {
      rewards: [bronze, { ...bronze, tier: 'argent' }],
      chests: [chest('bronze'), chest('argent')],
    };
    const { user, server } = renderApp(CHAPTER, { pending });
    for (const name of ['bronze', 'd’argent']) {
      await user.click(await screen.findByRole('button', { name: 'Ouvrir le coffre' }));
      expect(screen.getByRole('dialog', { name: new RegExp(name) })).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Continuer' }));
    }
    const news = screen.getByRole('list', { name: 'Médailles et titres gagnés' });
    expect(news).toHaveTextContent('Médaille d’argent : Calcul mental');
    expect(medalsIn(news)).toEqual(['argent']);
    await user.click(screen.getByRole('button', { name: 'Ranger mes récompenses' }));
    expect(screen.queryByRole('region', { name: 'Récompenses gagnées' })).not.toBeInTheDocument();
    expect(server.calls.filter((c) => c.path.endsWith('/mastery-rewards/claim'))).toHaveLength(1);
  });
});

describe('chemin d’une matière', () => {
  const chapters = chaptersOf('maths', '5e');

  it('chapitres avec leur médaille, puis grand coffre et titre', async () => {
    renderApp('/jouer/entrainement/maths', { rewards: [bronze] });
    const path = await screen.findByRole('list', { name: 'Chemin des chapitres' });
    expect(await within(path).findByText(/Médaille de bronze/)).toBeInTheDocument();
    expect(path).toHaveTextContent(`Chapitres : 1/${chapters.length} en bronze`);
    const steps = within(path).getAllByRole('listitem');
    expect(steps.slice(-2).map((s) => s.textContent)).toEqual([
      expect.stringContaining('Grand coffre de bronze'),
      expect.stringContaining('Titre de la matière'),
    ]);
    expect(path).not.toHaveTextContent('Trophée de la matière');
    expect(screen.queryByRole('region', { name: 'Mon titre' })).not.toBeInTheDocument();
    // Une médaille par chapitre, seule la première gagnée ; le titre de la matière a sa coupe, en gris.
    expect(medalsIn(path)).toEqual(['bronze', ...Array<string>(chapters.length - 1).fill('aucune')]);
    expect(within(steps.at(-1)!).getByTestId('subject-cup')).toHaveClass('grayscale');
    expect(cupsIn(document.body)).toEqual(['bronze']);
    expect(document.body.textContent).not.toMatch(BANNED);
  });

  it('matière gagnée : titre sous le pseudo, palier suivant, sans étape trophée', async () => {
    renderApp('/jouer/entrainement/maths', { rewards: [{ kind: 'matiere', target: 'maths:5e', tier: 'bronze' }] });
    expect(await screen.findByRole('region', { name: 'Mon titre' })).toHaveTextContent('Espoir en Maths · 5e');
    const path = screen.getByRole('list', { name: 'Chemin des chapitres' });
    expect(path).toHaveTextContent('Grand coffre d’argent');
    expect(path).not.toHaveTextContent('Trophée de bronze');
  });

  it('titre de matière : une seule coupe, au bout du chemin, après le grand coffre', async () => {
    renderApp('/jouer/entrainement/maths', {
      rewards: ['bronze', 'argent', 'or'].map((tier) => ({
        kind: 'matiere' as const,
        target: 'maths:5e',
        tier: tier as 'bronze' | 'argent' | 'or',
      })),
    });
    const path = await screen.findByRole('list', { name: 'Chemin des chapitres' });
    await waitFor(() => expect(cupsIn(document.body)).toEqual(['or']));
    const [chestStep, titleStep] = within(path).getAllByRole('listitem').slice(-2);
    expect(chestStep).toHaveTextContent('Grand coffre de diamant');
    expect(titleStep).toHaveTextContent('Virtuose en Maths · 5e');
    expect(within(titleStep!).getByTestId('subject-cup')).not.toHaveClass('grayscale');
  });
});

describe('chemin des matières', () => {
  const rewards: MasteryReward[] = [{ kind: 'matiere', target: 'maths:5e', tier: 'argent' }];
  const chapters5e = (subject: string) => chaptersOf(subject, '5e');
  const withContent = SUBJECTS.filter((s) => s.available && chaptersOf(s.id, '5e').length > 0);

  it('chaque matière avec sa relique colorée par les éclats, puis le méga coffre et le titre de la classe', async () => {
    renderApp('/jouer/entrainement', {
      rewards,
      setup: (server) => {
        server.overview.records = [
          { chapterId: 'm5-calcul', wins: 1, bestHearts: 3, bestMedal: 'or', firstWonAt: '2026-11-19T10:00:00.000Z' },
        ];
      },
    });
    const path = await screen.findByRole('list', { name: 'Chemin des matières' });
    expect(path.tagName).toBe('OL');
    const maths = within(path).getByRole('button', { name: 'Maths' });
    const bosses = chapters5e('maths').filter((c) => c.boss).length;
    await waitFor(() => expect(maths).toHaveAccessibleDescription(`Éclats de la relique : 1/${bosses}`));
    expect(within(maths).getByRole('img', { name: `1 boss vaincus sur ${bosses} en Maths` })).toBeInTheDocument();
    expect(within(path).getByRole('button', { name: 'Anglais' })).toHaveAccessibleDescription(
      `Éclats de la relique : 0/${chapters5e('anglais').filter((c) => c.boss).length}`,
    );
    expect(cupsIn(document.body)).toEqual([]);
    const steps = within(path).getAllByRole('listitem');
    expect(steps).toHaveLength(SUBJECTS.length + 2);
    expect(steps.at(-2)).toHaveTextContent('Méga coffre de bronze');
    expect(steps.at(-2)).toHaveTextContent(`Matières : 1/${withContent.length} en bronze`);
    // Tuile du titre : le prochain contour à gagner, sans emblème.
    const tile = steps.at(-1)!;
    expect(tile).toHaveTextContent('Prochain titre : Coach de 5e');
    expect(tile).toHaveTextContent(`Toutes les matières en bronze · 1/${withContent.length}`);
    expect(tile.querySelector('img[data-frame="bronze"]')?.getAttribute('src')).toContain('frames/bronze.webp');
  });

  it('palier de classe gagné : prochain contour sur la tuile, méga coffre suivant', async () => {
    renderApp('/jouer/entrainement', { rewards: [{ kind: 'classe', target: '5e', tier: 'bronze' }] });
    const path = await screen.findByRole('list', { name: 'Chemin des matières' });
    expect(await within(path).findByText('Prochain titre : Champion de 5e')).toBeInTheDocument();
    expect(path).toHaveTextContent('Méga coffre d’argent');
    expect(path.querySelector('img[data-frame="argent"]')).not.toBeNull();
    expect(cupsIn(document.body)).toEqual([]);
  });

  it('« Mes titres » : fenêtre modale, cinq contours, nom seul, halo sur le titre porté', async () => {
    const { user } = renderApp('/jouer/entrainement', {
      rewards: [{ kind: 'classe', target: '5e', tier: 'bronze' }],
    });
    const tile = await screen.findByRole('button', { name: /Prochain titre : Champion de 5e/ });
    await user.click(tile);
    const dialog = screen.getByRole('dialog', { name: 'Mes titres' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    const close = within(dialog).getByRole('button', { name: 'Fermer' });
    expect(close).toHaveFocus();
    const items = within(dialog).getAllByRole('listitem');
    expect(items.map((i) => i.getAttribute('data-frame'))).toEqual(['base', 'bronze', 'argent', 'or', 'diamant']);
    expect(items[0]).toHaveTextContent('Débutant');
    expect(items[1]).toHaveTextContent('Coach');
    expect(items[1]).not.toHaveTextContent('de 5e');
    expect(items[1]).toHaveAttribute('aria-current', 'true');
    expect(items[0]).not.toHaveAttribute('aria-current');
    // Non gagnés : verrouillés ; la condition n'est donnée que pour le prochain.
    expect(items[2]).toHaveTextContent('Champion (verrouillé)');
    expect(items[3]).toHaveTextContent('Maître (verrouillé)');
    expect(items[2]).toHaveTextContent('Toutes les matières en argent');
    expect(items[3]).not.toHaveTextContent('Toutes les matières');
    expect(items[0]).not.toHaveTextContent('Toutes les matières');
    expect(dialog).not.toHaveTextContent(/ton titre/i);
    await user.tab();
    expect(close).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(tile).toHaveFocus();
  });

  it('titre de classe au diamant : contour diamant, « Grand maître de 5e »', async () => {
    renderApp('/jouer/entrainement', { rewards: [{ kind: 'classe', target: '5e', tier: 'diamant' }] });
    const path = await screen.findByRole('list', { name: 'Chemin des matières' });
    expect(await within(path).findByText('Grand maître de 5e')).toBeInTheDocument();
    expect(path.querySelector('img[data-frame="diamant"]')).not.toBeNull();
  });

  it('rattrapage : le méga coffre s’ouvre sur le parcours et annonce le titre', async () => {
    const reward: MasteryReward = { kind: 'classe', target: '5e', tier: 'bronze' };
    const mega: Chest = {
      rarity: 'epique',
      medal: 'bronze',
      grand: true,
      mega: true,
      from: 'Toutes les matières · 5e',
      items: {},
      coins: 400,
      rubies: 3,
      hero: null,
    };
    const { user } = renderApp('/jouer/entrainement', { pending: { rewards: [reward], chests: [mega] } });
    await user.click(await screen.findByRole('button', { name: 'Ouvrir le coffre' }));
    expect(screen.getByRole('dialog', { name: 'Méga coffre de bronze' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Continuer' }));
    const news = screen.getByRole('list', { name: 'Médailles et titres gagnés' });
    expect(news).toHaveTextContent('Nouveau titre : Coach de 5e');
    // L'avatar du joueur dans le nouveau contour, pas d'emblème.
    await waitFor(() => expect(news.querySelector('img[data-frame="bronze"]')).not.toBeNull());
  });
});

describe('Entraînement sans annonces', () => {
  it('menu : aucun encadré d’explication ; plus d’encart « Aujourd’hui »', async () => {
    renderApp('/jouer/entrainement');
    expect(await screen.findByRole('list', { name: 'Chemin des matières' })).toBeInTheDocument();
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
    expect(screen.queryByText(/Aujourd’hui|Pour commencer|Reprendre/)).not.toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(BANNED);
  });

  it.each(['m5-calcul/m5-tables', 'm5-espace/m5-disque'])(
    'série %s : barre de progression seule, aucune bulle de conseil',
    async (path) => {
      renderApp(`/partie/entrainement/${path}`);
      await screen.findByRole('progressbar', { name: 'Progression de la série' });
      await screen.findAllByRole('button', { name: /^(OK|Ta réponse.*)$/ });
      expect(document.body.textContent).not.toMatch(BANNED);
    },
  );
});
