import { describe, expect, it } from 'vitest';
import type { Profile } from '@epicademie/shared';
import { createPresence, type PlayerSocket } from './presence.ts';

const socket = () => ({ connected: true, emit: () => true }) as unknown as PlayerSocket;
const player = (id: string, name: string) =>
  ({ id, name, hero: 'alex', avatar: { style: 'portrait', seed: '07' } }) as unknown as Profile;

describe('présence : famille et amis', () => {
  it('chacun voit sa famille et ses amis actifs, jamais les autres enfants', () => {
    const p = createPresence();
    p.join(socket(), player('lea', 'Léa'), 'f1', ['tom']);
    p.join(socket(), player('zoe', 'Zoé'), 'f1');
    p.join(socket(), player('tom', 'Tom'), 'f2', ['lea']);
    p.join(socket(), player('max', 'Max'), 'f3');
    const names = (id: string) => p.visibleTo(id, () => false).map((x) => `${x.name}${x.friend ? ' (ami)' : ''}`);
    expect(names('lea')).toEqual(['Léa', 'Zoé', 'Tom (ami)']);
    expect(names('tom')).toEqual(['Léa (ami)', 'Tom']);
    expect(names('max')).toEqual(['Max']);
    expect(p.linked('lea', 'tom')).toBe(true);
    expect(p.linked('lea', 'max')).toBe(false);
    expect(p.linked('zoe', 'tom')).toBe(false);
    // Vu d'un seul joueur connecté (l'autre peut être coupé).
    expect(p.reaches('lea', 'absent', 'f1')).toBe(true);
    expect(p.reaches('lea', 'tom', 'f2')).toBe(true);
    expect(p.reaches('zoe', 'tom', 'f2')).toBe(false);
    expect(p.reaches('absent', 'tom', 'f2')).toBe(false);
  });

  it('le palier du titre de classe accompagne le joueur ; absent sans titre', () => {
    const p = createPresence();
    p.join(socket(), { ...player('lea', 'Léa'), classTier: 'or' }, 'f1');
    p.join(socket(), player('zoe', 'Zoé'), 'f1');
    const [lea, zoe] = p.visibleTo('zoe', () => false);
    expect(lea).toMatchObject({ classTier: 'or' });
    expect(zoe).not.toHaveProperty('classTier');
  });

  it('amitié retirée : plus visibles, et la passerelle est prévenue', () => {
    const p = createPresence();
    p.join(socket(), player('lea', 'Léa'), 'f1', ['tom']);
    p.join(socket(), player('tom', 'Tom'), 'f2', ['lea']);
    let changes = 0;
    p.onChanged(() => changes++);
    p.setFriends('lea', []);
    p.setFriends('tom', []);
    p.changed();
    expect(p.linked('lea', 'tom')).toBe(false);
    expect(changes).toBe(1);
  });
});
