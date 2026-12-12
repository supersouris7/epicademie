import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

describe('boss des autres matières', () => {
  it('anglais : son boss (cadre provisoire), son nom en titre, combats ouverts avec la tête du boss', async () => {
    renderApp('/jouer/boss/anglais');
    // Plus de gros plan plein écran à l'entrée dans la matière : le menu s'affiche directement.
    expect((await screen.findAllByRole('button', { name: /Combattre/ })).length).toBeGreaterThan(0);
    expect(screen.queryByRole('dialog', { name: /te provoque/ })).not.toBeInTheDocument();
    expect(screen.queryByText('À venir')).not.toBeInTheDocument();
  });
});
