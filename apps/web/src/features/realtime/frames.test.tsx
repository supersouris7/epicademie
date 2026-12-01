import { act, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { OnlinePlayer } from '@epicademie/shared';
import { CharacterAvatar } from '../../shared/ui/game/CharacterAvatar.tsx';
import { makeProfile } from '../../testing/fakeApi.ts';
import { sockets } from '../../testing/fakeSocket.ts';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

/** Contour d'avatar (meilleur titre de classe) : sélection du profil et écrans multijoueur. */

const avatar = { style: 'portrait', seed: '07' } as const;
const tom: OnlinePlayer = {
  id: '22222222-2222-4222-8222-222222222222',
  name: 'Tom',
  hero: 'alex',
  avatar,
  busy: false,
  classTier: 'or',
};
const zoe: OnlinePlayer = {
  id: '33333333-3333-4333-8333-333333333333',
  name: 'Zoé',
  hero: 'lina',
  avatar,
  busy: false,
};
const serverSays = (event: string, arg: unknown) => {
  act(() => {
    sockets.at(-1)?.fire(event, arg);
  });
};
const framesIn = (el: Element) => [...el.querySelectorAll('img[data-frame]')].map((i) => i.getAttribute('data-frame'));

describe('CharacterAvatar', () => {
  it('sans l’option : aucun contour, avatar à la taille demandée', () => {
    const { container } = render(<CharacterAvatar avatar={avatar} size={44} />);
    expect(container.querySelectorAll('img')).toHaveLength(1);
    expect(container.querySelector('img')).toHaveAttribute('width', '44');
    expect(framesIn(container)).toEqual([]);
  });

  it('avec un contour : son image puis l’avatar', () => {
    const { container } = render(<CharacterAvatar avatar={avatar} size={96} frame="diamant" />);
    const [frame, face] = container.querySelectorAll('img');
    expect(frame?.getAttribute('src')).toContain('rewards/frames/diamant.webp');
    expect(face?.getAttribute('src')).toContain('avatars/07.webp');
  });
});

describe('contour des joueurs', () => {
  it('sélection du profil : contour du meilleur titre de classe, sinon de base', async () => {
    renderApp('/', {
      profileId: null,
      profiles: [
        makeProfile({ classTier: 'argent' }),
        makeProfile({ id: '44444444-4444-4444-8444-444444444444', name: 'Noé' }),
      ],
    });
    expect(framesIn(await screen.findByRole('button', { name: /^(?!Modifier).*Léa/ }))).toEqual(['argent']);
    expect(framesIn(screen.getByRole('button', { name: /^(?!Modifier).*Noé/ }))).toEqual(['base']);
  });

  it('menu principal : aucun contour sur la barre du joueur', async () => {
    renderApp('/multi', { profiles: [makeProfile({ classTier: 'or' })] });
    await screen.findByRole('button', { name: /Joueurs connectés/ });
    expect(document.querySelectorAll('img[data-frame]')).toHaveLength(0);
  });

  it('joueurs connectés : chacun avec son contour', async () => {
    renderApp('/connectes');
    await screen.findByRole('heading', { name: 'Joueurs connectés' });
    serverSays('presence', [tom, zoe]);
    const list = screen.getByRole('list', { name: 'Joueurs connectés' });
    await waitFor(() => expect(framesIn(list)).toEqual(['or', 'base']));
  });

  it('Duel : adversaires et invitation reçue', async () => {
    renderApp('/arene/duel');
    await screen.findByRole('heading', { name: 'Duel en direct' });
    serverSays('presence', [tom]);
    const list = screen.getByRole('list', { name: 'Joueurs à défier' });
    expect(framesIn(list)).toEqual(['or']);
    serverSays('duel:invite', { duelId: 'd1', from: { id: tom.id, name: 'Tom', hero: 'alex' }, subject: 'maths' });
    expect(framesIn(screen.getByRole('alert'))).toEqual(['or']);
  });

  it('Duels : liste des adversaires et invitation reçue', async () => {
    renderApp('/arene');
    await screen.findByRole('heading', { name: 'Duels' });
    serverSays('presence', [tom]);
    expect(framesIn(screen.getByRole('group', { name: 'Adversaires' }))).toEqual(['or']);
    serverSays('arena:invite', {
      arenaId: 'a1',
      chapterId: 'm5-calcul',
      from: { id: tom.id, name: 'Tom', hero: 'alex' },
    });
    expect(framesIn(await screen.findByRole('alert'))).toEqual(['or']);
  });

  it('Mes amis : l’ami avec son contour', async () => {
    const { user } = renderApp('/amis');
    await user.type(await screen.findByPlaceholderText(/Son code/), 'tom234');
    await user.click(screen.getByRole('button', { name: 'Ajouter' }));
    const list = screen.getByRole('list', { name: 'Mes amis' });
    await within(list).findByText(/Demande envoyée/);
    expect(framesIn(list)).toEqual(['base']);
  });
});
