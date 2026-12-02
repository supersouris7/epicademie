import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

describe('amis', () => {
  it('Mes amis : mon code, ajout par code (erreur puis demande envoyée), retrait', async () => {
    const { user } = renderApp('/amis');
    expect(await screen.findByText('LEA7K2')).toBeInTheDocument();
    const input = screen.getByPlaceholderText(/Son code/);
    await user.type(input, 'zzzzzz');
    await user.click(screen.getByRole('button', { name: 'Ajouter' }));
    expect(await screen.findByText(/Aucun joueur avec ce code/)).toBeInTheDocument();
    await user.clear(input);
    await user.type(input, 'tom234');
    await user.click(screen.getByRole('button', { name: 'Ajouter' }));
    const list = screen.getByRole('list', { name: 'Mes amis' });
    expect(await within(list).findByText(/Demande envoyée/)).toBeInTheDocument();
    await user.click(within(list).getByRole('button', { name: 'Retirer Tom' }));
    expect(await within(list).findByText(/Pas encore d’ami/)).toBeInTheDocument();
  });

  it('accueil : « Mes amis » dans la section multijoueur ; la bannière des joueurs connectés est dans « Mes amis »', async () => {
    const { user } = renderApp('/hub');
    await user.click(await screen.findByRole('button', { name: 'Mes amis' }));
    expect(await screen.findByRole('heading', { name: 'Mes amis' })).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: /Joueurs connectés/ })).toBeInTheDocument();
  });

  it('accueil : plus de bannière des joueurs connectés', async () => {
    renderApp('/hub');
    expect(await screen.findByRole('group', { name: 'Mon joueur' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Joueurs connectés/ })).not.toBeInTheDocument();
  });

  it('plus aucun classement : ni accès depuis l’accueil, ni page', async () => {
    renderApp('/hub');
    expect(await screen.findByRole('button', { name: 'Mes amis' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Se comparer|Classement/i })).not.toBeInTheDocument();
  });
});
