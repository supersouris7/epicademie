// « Mon héros » dans le menu matière du Mode Histoire : voir son personnage et en changer.
import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AVAILABLE_HEROES, HERO_NAMES } from '@epicademie/shared';
import { renderApp } from '../../testing/renderApp.tsx';
import { makeProfile } from '../../testing/fakeApi.ts';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

const HERO_DIALOG = { name: 'Choisis ton héros' };

describe('Mode Histoire : Mon héros', () => {
  it('montre le héros du profil à côté de l’équipement, sans écran de choix ouvert', async () => {
    renderApp('/jouer/boss/maths');
    const mine = await screen.findByRole('region', { name: 'Mon héros' });
    expect(within(mine).getByText(HERO_NAMES[makeProfile().hero])).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Équipe-toi pour ce combat' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog', HERO_DIALOG)).toBeNull();
  });

  it('toucher « Mon héros » ouvre le choix parmi les héros disponibles ; le choix est enregistré sur le profil', async () => {
    const { user } = renderApp('/jouer/boss/maths');
    const mine = await screen.findByRole('region', { name: 'Mon héros' });
    await user.click(within(mine).getByRole('button', { name: /Changer de héros/ }));
    const dialog = await screen.findByRole('dialog', HERO_DIALOG);
    expect(within(dialog).getAllByRole('radio')).toHaveLength(AVAILABLE_HEROES.length);
    const other = AVAILABLE_HEROES.find((h) => h !== makeProfile().hero)!;
    await user.click(within(dialog).getByRole('radio', { name: new RegExp(HERO_NAMES[other]) }));
    await user.click(within(dialog).getByRole('button', { name: 'Choisir' }));
    expect(screen.queryByRole('dialog', HERO_DIALOG)).toBeNull();
    const after = await screen.findByRole('region', { name: 'Mon héros' });
    expect(await within(after).findByText(HERO_NAMES[other])).toBeInTheDocument();
  });

  it('« Retour » referme le choix sans rien changer', async () => {
    const { user } = renderApp('/jouer/boss/maths');
    const mine = await screen.findByRole('region', { name: 'Mon héros' });
    await user.click(within(mine).getByRole('button', { name: /Changer de héros/ }));
    const dialog = await screen.findByRole('dialog', HERO_DIALOG);
    await user.click(within(dialog).getByRole('button', { name: 'Retour' }));
    expect(screen.queryByRole('dialog', HERO_DIALOG)).toBeNull();
    expect(within(mine).getByText(HERO_NAMES[makeProfile().hero])).toBeInTheDocument();
  });

  it('le choix remplace le menu : plein écran hors de l’encadré, fond inerte, retour propre au bouton', async () => {
    const { user, container } = renderApp('/jouer/boss/maths');
    const mine = await screen.findByRole('region', { name: 'Mon héros' });
    const opener = within(mine).getByRole('button', { name: /Changer de héros/ });
    await user.click(opener);
    const dialog = await screen.findByRole('dialog', HERO_DIALOG);
    // Hors de l'encadré (dont l'isolation de pile l'aurait mis sous les tuiles) et du menu.
    expect(mine).not.toContainElement(dialog);
    expect(container).not.toContainElement(dialog);
    // Le menu derrière ne reçoit ni clic ni focus, ni défilement.
    expect(container.inert).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    expect(dialog).toHaveClass('fixed', 'inset-0');
    expect(dialog.contains(document.activeElement)).toBe(true);
    await user.click(within(dialog).getByRole('button', { name: 'Retour' }));
    expect(container.inert).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(screen.queryByRole('dialog', HERO_DIALOG)).toBeNull();
    expect(opener).toHaveFocus();
  });
});
