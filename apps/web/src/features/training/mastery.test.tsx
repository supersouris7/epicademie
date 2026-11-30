import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { chaptersOf, getChapter } from '@epicademie/content';
import type { Chest, MasteryClaim, MasteryReward, SkillProgress } from '@epicademie/shared';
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
  it('notions avec médaille, puis le coffre du prochain palier, puis la coupe', async () => {
    const [first] = calcul.skills;
    renderApp(CHAPTER, { skills: [best(first!.id, 5)], rewards: [bronze] });
    const path = await screen.findByRole('list', { name: 'Chemin des notions' });
    expect(await within(path).findByText(`1/${calcul.skills.length} en argent`)).toBeInTheDocument();
    const steps = within(path).getAllByRole('listitem');
    expect(steps).toHaveLength(calcul.skills.length + 2);
    expect(steps.at(-2)).toHaveTextContent('Coffre d’argent');
    expect(steps.at(-1)).toHaveTextContent('Coupe de bronze');
    expect(document.body.textContent).not.toMatch(BANNED);
  });

  it('sans palier : coffre de bronze et coupe pas encore gagnée', async () => {
    renderApp(CHAPTER);
    const path = await screen.findByRole('list', { name: 'Chemin des notions' });
    expect(await within(path).findByText(`0/${calcul.skills.length} en bronze`)).toBeInTheDocument();
    expect(path).toHaveTextContent('Coffre de bronze');
    expect(path).toHaveTextContent('Pas encore gagnée');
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
    expect(screen.getByRole('list', { name: 'Coupes et trophées gagnés' })).toHaveTextContent('Coupe d’argent');
    await user.click(screen.getByRole('button', { name: 'Ranger mes récompenses' }));
    expect(screen.queryByRole('region', { name: 'Récompenses gagnées' })).not.toBeInTheDocument();
    expect(server.calls.filter((c) => c.path.endsWith('/mastery-rewards/claim'))).toHaveLength(1);
  });
});

describe('chemin d’une matière', () => {
  const chapters = chaptersOf('maths', '5e');

  it('chapitres avec leur coupe, puis grand coffre, trophée et titre', async () => {
    renderApp('/jouer/entrainement/maths', { rewards: [bronze] });
    const path = await screen.findByRole('list', { name: 'Chemin des chapitres' });
    expect(await within(path).findByText(/Coupe de bronze/)).toBeInTheDocument();
    expect(path).toHaveTextContent(`Chapitres : 1/${chapters.length} en bronze`);
    const steps = within(path).getAllByRole('listitem');
    expect(steps.slice(-3).map((s) => s.textContent)).toEqual([
      expect.stringContaining('Grand coffre de bronze'),
      expect.stringContaining('Trophée de la matière'),
      expect.stringContaining('Titre de la matière'),
    ]);
    expect(screen.queryByRole('region', { name: 'Mon titre' })).not.toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(BANNED);
  });

  it('matière gagnée : trophée, titre sous le pseudo, palier suivant', async () => {
    renderApp('/jouer/entrainement/maths', { rewards: [{ kind: 'matiere', target: 'maths:5e', tier: 'bronze' }] });
    expect(await screen.findByRole('region', { name: 'Mon titre' })).toHaveTextContent('Espoir en Maths · 5e');
    const path = screen.getByRole('list', { name: 'Chemin des chapitres' });
    expect(path).toHaveTextContent('Grand coffre d’argent');
    expect(path).toHaveTextContent('Trophée de bronze');
  });
});

describe('Entraînement sans annonces', () => {
  it('menu : un seul message sur les coffres ; plus d’encart « Aujourd’hui »', async () => {
    renderApp('/jouer/entrainement');
    expect(await screen.findByRole('note')).toHaveTextContent('Complète un chapitre pour gagner son coffre !');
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
