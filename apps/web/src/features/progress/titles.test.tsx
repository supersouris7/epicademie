import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { MasteryReward, TitleChoice } from '@epicademie/shared';
import { makeProfile } from '../../testing/fakeApi.ts';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

/**
 * En-tête de « Mes progrès » : la ceinture du titre de classe choisi avec l'insigne du titre de
 * matière dans l'emplacement rond, le libellé des titres portés, et la fenêtre pour les changer.
 */

const classe = (target: string, tier: MasteryReward['tier']): MasteryReward => ({ kind: 'classe', target, tier });
const matiere = (target: string, tier: MasteryReward['tier']): MasteryReward => ({ kind: 'matiere', target, tier });
const header = () => screen.findByRole('region', { name: 'Mon titre' });
const beltOf = (el: Element) => el.querySelector('img[data-belt]')?.getAttribute('src');
const slotOf = (el: Element) => el.querySelector('img[data-slot]')?.getAttribute('src') ?? null;

describe('Mes progrès : ceinture et insigne portés', () => {
  it('sans titre et sans choix : ceinture de base, aucun insigne, bouton pour changer', async () => {
    renderApp('/progres', { rewards: [matiere('maths:5e', 'or')] });
    const mine = await header();
    expect(beltOf(mine)).toContain('ceinture-base.webp');
    expect(slotOf(mine)).toBeNull();
    expect(mine).toHaveTextContent('Léa');
    expect(mine).toHaveTextContent('Aucun titre pour l’instant');
    expect(mine).toHaveTextContent('Prochain titre : Coach de 5e');
    const bar = within(mine).getByRole('progressbar', { name: 'Progression vers Coach de 5e' });
    expect(bar).toHaveAttribute('aria-valuenow', '0');
    expect(Number(bar.getAttribute('aria-valuemax'))).toBeGreaterThan(0);
    expect(mine).toHaveTextContent('notions médaillées pour l’obtenir');
    expect(within(mine).getByRole('button', { name: 'Changer de titre' })).toBeVisible();
  });

  it('choix enregistré et rechargé : ceinture et insigne choisis, libellé complet', async () => {
    const titleChoice: TitleChoice = {
      belt: { grade: '5e', tier: 'or' },
      insignia: { target: 'maths:5e', tier: 'argent' },
    };
    renderApp('/progres', {
      profiles: [makeProfile({ titleChoice })],
      rewards: [classe('5e', 'or'), classe('6e', 'bronze'), matiere('maths:5e', 'argent')],
    });
    const mine = await header();
    expect(beltOf(mine)).toContain('ceinture-or.webp');
    expect(slotOf(mine)).toContain('insigne-maths-argent.webp');
    expect(mine).toHaveTextContent('Maître de 5e · Spécialiste en Maths · 5e');
    expect(mine).toHaveTextContent('Prochain titre : Grand maître de 5e');
  });

  it('la fenêtre « Changer de titre » n’offre que les titres gagnés, et applique le choix', async () => {
    const user = userEvent.setup();
    renderApp('/progres', { rewards: [classe('5e', 'bronze'), matiere('maths:5e', 'argent')] });
    const mine = await header();
    await user.click(within(mine).getByRole('button', { name: 'Changer de titre' }));
    const picker = await screen.findByRole('dialog', { name: 'Changer de titre' });
    // La fenêtre apparaît en fondu : attendre que l'opacité soit posée avant de contrôler la visibilité.
    await vi.waitFor(() => expect(picker).toBeVisible());
    // Ceinture de base toujours disponible, plus les titres de classe gagnés seulement.
    const belts = within(within(picker).getByRole('list', { name: 'Ceintures gagnées' }));
    expect(belts.getByRole('button', { name: 'Ceinture de base' })).toBeVisible();
    expect(belts.getByRole('button', { name: 'Coach de 5e' })).toBeVisible();
    expect(belts.queryByRole('button', { name: /Champion/ })).not.toBeInTheDocument();
    // Insignes : aucun, plus les titres de matière gagnés seulement.
    const insignias = within(within(picker).getByRole('list', { name: 'Insignes gagnés' }));
    expect(insignias.getByRole('button', { name: 'Aucun insigne' })).toBeVisible();
    expect(insignias.getByRole('button', { name: /Spécialiste en Maths/ })).toBeVisible();
    expect(insignias.queryByRole('button', { name: /Virtuose/ })).not.toBeInTheDocument();
    await user.click(belts.getByRole('button', { name: 'Coach de 5e' }));
    await user.click(insignias.getByRole('button', { name: /Spécialiste en Maths/ }));
    await user.click(within(picker).getByRole('button', { name: 'Fermer' }));
    expect(picker).not.toBeInTheDocument();
    expect(beltOf(mine)).toContain('ceinture-bronze.webp');
    expect(slotOf(mine)).toContain('insigne-maths-argent.webp');
    expect(mine).toHaveTextContent('Coach de 5e · Spécialiste en Maths · 5e');
  });
});
