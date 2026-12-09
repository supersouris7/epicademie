import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { MasteryReward } from '@epicademie/shared';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

/** En-tête de « Mes progrès » : mon avatar dans le contour du meilleur titre de classe, et ce titre. */

const classe = (target: string, tier: MasteryReward['tier']): MasteryReward => ({ kind: 'classe', target, tier });
const header = () => screen.findByRole('region', { name: 'Mon titre' });
const frameOf = (el: Element) => el.querySelector('img[data-frame]')?.getAttribute('src');

describe('Mes progrès : contour et titre', () => {
  it('sans titre de classe : contour de base et premier titre à gagner', async () => {
    renderApp('/progres', { rewards: [{ kind: 'matiere', target: 'maths:5e', tier: 'or' }] });
    const mine = await header();
    expect(frameOf(mine)).toContain('frames/base.webp');
    expect(mine).toHaveTextContent('Léa');
    expect(mine).toHaveTextContent('Prochain titre : Coach de 5e');
    expect(mine).not.toHaveTextContent('Virtuose');
    // Grande barre vers le premier titre : 20 % des notions de la classe.
    const bar = within(mine).getByRole('progressbar', { name: 'Progression vers Coach de 5e' });
    expect(bar).toHaveAttribute('aria-valuenow', '0');
    expect(Number(bar.getAttribute('aria-valuemax'))).toBeGreaterThan(0);
    expect(mine).toHaveTextContent('notions médaillées pour l’obtenir');
  });

  it('le meilleur titre de classe donne le contour et le texte, sans choix', async () => {
    renderApp('/progres', { rewards: [classe('5e', 'bronze'), classe('5e', 'or'), classe('6e', 'argent')] });
    const mine = await header();
    expect(frameOf(mine)).toContain('frames/or.webp');
    expect(mine).toHaveTextContent('Maître de 5e');
    expect(mine).not.toHaveTextContent(/Coach|Champion/);
    expect(mine).toHaveTextContent('Prochain titre : Grand maître de 5e');
    expect(within(mine).queryByRole('button')).not.toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/ceinture|insigne/i);
  });
});
