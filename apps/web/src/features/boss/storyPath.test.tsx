// Mode Histoire en parcours : matières jusqu'à l'Empereur verrouillé, chapitres jusqu'à la relique.
import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { chaptersOf } from '@epicademie/content';
import { SUBJECTS, type BossRecord } from '@epicademie/shared';
import { renderApp } from '../../testing/renderApp.tsx';
import { markEmperorSeen } from './emperor.ts';
import { makeProfile, type FakeApi } from '../../testing/fakeApi.ts';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

const bossIds = (subject: string) =>
  chaptersOf(subject, '5e')
    .filter((c) => c.boss)
    .map((c) => c.id);

/** Boss des chapitres donnés déjà vaincus. */
const won = (ids: readonly string[]) => (server: FakeApi) =>
  server.override('bossOverview', () => ({
    records: ids.map((chapterId): BossRecord => ({
      chapterId,
      wins: 1,
      bestHearts: 2,
      bestMedal: 'argent',
      firstWonAt: '2026-11-01T10:00:00.000Z',
    })),
    inventory: { bouclier: 0, soin: 0, indice: 0 },
    equipped: [],
  }));

const withRelic = SUBJECTS.filter((s) => s.available && bossIds(s.id).length > 0);

describe('Mode Histoire : choix de la matière en parcours', () => {
  it('liste ordonnée des matières, qui finit sur l’Empereur verrouillé avec les reliques reconstituées', async () => {
    localStorage.clear();
    markEmperorSeen(makeProfile().id);
    renderApp('/jouer/boss', { setup: won([...bossIds('maths'), ...bossIds('anglais'), bossIds('histoire')[0]!]) });
    const path = await screen.findByRole('list', { name: 'Chemin des matières' });
    expect(path.tagName).toBe('UL');
    expect(within(path).getAllByRole('listitem')).toHaveLength(SUBJECTS.length);
    const final = screen.getByRole('list', { name: 'Boss final' });
    const emperor = await within(final).findByRole('button', {
      name: `L’Empereur du Savoir : verrouillé, 2 reliques sur ${withRelic.length}. Revoir sa présentation`,
    });
    expect(emperor).toHaveTextContent(`Verrouillé · Reliques reconstituées : 2/${withRelic.length}`);
    const steps = within(final).getAllByRole('listitem');
    expect(steps.at(-1)).toContainElement(emperor);
    expect(within(path).getByRole('button', { name: 'Maths' })).toHaveAccessibleDescription('Relique reconstituée !');
    expect(within(path).getByRole('button', { name: 'Histoire' })).toHaveAccessibleDescription(
      `Éclats rassemblés : 1/${bossIds('histoire').length}`,
    );
  });

  it('sans victoire : « verrouillé, 0 relique » ; toucher une matière ouvre ses chapitres', async () => {
    localStorage.clear();
    markEmperorSeen(makeProfile().id);
    const { user } = renderApp('/jouer/boss');
    expect(
      await screen.findByRole('button', {
        name: `L’Empereur du Savoir : verrouillé, 0 relique sur ${withRelic.length}. Revoir sa présentation`,
      }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Maths' }));
    expect(await screen.findByRole('list', { name: 'Chemin des boss' })).toBeInTheDocument();
  });
});

describe('Mode Histoire : présentation de l’Empereur', () => {
  const tileName = /^L’Empereur du Savoir : verrouillé/;

  it('première ouverture : jouée', async () => {
    localStorage.clear();
    renderApp('/jouer/boss');
    expect(await screen.findByRole('dialog', { name: 'L’Empereur du Savoir' })).toBeInTheDocument();
  });

  it('déjà vue : pas d’animation ; toucher la tuile la rejoue', async () => {
    localStorage.clear();
    markEmperorSeen(makeProfile().id);
    const { user } = renderApp('/jouer/boss');
    const tile = await screen.findByRole('button', { name: tileName });
    expect(screen.queryByRole('dialog', { name: 'L’Empereur du Savoir' })).toBeNull();
    await user.click(tile);
    expect(await screen.findByRole('dialog', { name: 'L’Empereur du Savoir' })).toBeInTheDocument();
  });
});

describe('Mode Histoire : chemin des chapitres d’une matière', () => {
  it.each([
    ['en cours', 1, `Éclats rassemblés : 1/${bossIds('maths').length}`],
    ['reconstituée', bossIds('maths').length, 'Relique reconstituée !'],
  ])('mène à la relique de la matière (%s)', async (_label, count, detail) => {
    renderApp('/jouer/boss/maths', { setup: won(bossIds('maths').slice(0, count)) });
    const path = await screen.findByRole('list', { name: 'Chemin des boss' });
    expect(path.tagName).toBe('OL');
    const image = await within(path).findByRole('img', {
      name: `${count} boss vaincus sur ${bossIds('maths').length} en Maths`,
    });
    const steps = within(path).getAllByRole('listitem');
    expect(steps).toHaveLength(chaptersOf('maths', '5e').length + 1);
    expect(steps.at(-1)).toContainElement(image);
    expect(steps.at(-1)).toHaveTextContent('Cristal des maths');
    expect(steps.at(-1)).toHaveTextContent(detail);
    // Cadenas tant que la relique n'est pas reconstituée.
    const locked = count < bossIds('maths').length;
    expect(within(steps.at(-1)!).queryAllByTestId('lock-badge')).toHaveLength(locked ? 1 : 0);
    expect(within(path).getAllByText(/vaincu 1 fois/)).toHaveLength(count);
  });
});
