import { describe, expect, it } from 'vitest';
import { ARENA_MAX_TURNS, type ArenaPlayer } from '@epicademie/shared';
import { arenaTarget, endArena, playArenaTurn, startArena, type ArenaState } from './arena.ts';

const p = (id: string, ready = true): ArenaPlayer => ({ id, name: id, hero: 'alex', hearts: 0, ready });

describe('arène', () => {
  it('démarre avec les joueurs prêts, 3 cœurs chacun ; il en faut 2', () => {
    const s = startArena([p('a'), p('b'), p('c', false)]);
    expect(s.players.map((x) => [x.id, x.hearts])).toEqual([
      ['a', 3],
      ['b', 3],
    ]);
    expect(() => startArena([p('a'), p('b', false)])).toThrow();
  });

  it('bonne réponse : attaque l’adversaire le plus en forme ; erreur : perd un cœur ; tour suivant', () => {
    let s = startArena([p('a'), p('b'), p('c')]);
    s = playArenaTurn(s, true); // a attaque b (ex æquo : le suivant)
    expect(s.last).toMatchObject({ playerId: 'a', correct: true, targetId: 'b' });
    expect(s.players.map((x) => x.hearts)).toEqual([3, 2, 3]);
    expect(s.current).toBe(1);
    s = playArenaTurn(s, true); // b vise le plus de cœurs : c (3) avant a (3) dans l'ordre
    expect(s.last?.targetId).toBe('c');
    s = playArenaTurn(s, false, true); // c : temps écoulé
    expect(s.last).toMatchObject({ playerId: 'c', correct: false, timeout: true, targetId: null });
    expect(s.players.map((x) => x.hearts)).toEqual([3, 2, 1]);
    expect(arenaTarget(s)).toBe(1);
  });

  it('les éliminés passent leur tour ; le dernier debout gagne', () => {
    let s = startArena([p('a'), p('b')]);
    for (let i = 0; i < 3; i++) {
      s = playArenaTurn(s, true); // a touche b
      if (!s.over) s = playArenaTurn(s, false); // b se trompe… puis encore
    }
    expect(s.over).toBe(true);
    expect(s.winnerId).toBe('a');
  });

  /** Dernier tour possible : `a` (l'hôte) et `b` à égalité de cœurs, bonnes réponses données. */
  const lastTurn = (a: number, b: number): ArenaState => ({
    ...startArena([p('a'), p('b')]),
    current: 1,
    turn: ARENA_MAX_TURNS - 1,
    correct: { a, b },
  });
  const hurt = (s: ArenaState, hearts: number[]): ArenaState => ({
    ...s,
    players: s.players.map((x, i) => ({ ...x, hearts: hearts[i] ?? 0 })),
  });

  it('limite de tours : le plus de cœurs gagne, même avec moins de bonnes réponses', () => {
    // `b` se trompe au dernier tour : 2 cœurs contre 3.
    expect(playArenaTurn(lastTurn(0, 9), false).winnerId).toBe('a');
  });

  it('cœurs égaux : le plus de bonnes réponses gagne (le dernier tour compte), pas l’hôte', () => {
    const s = playArenaTurn(hurt(lastTurn(4, 5), [2, 3]), false);
    expect(s.players.map((x) => x.hearts)).toEqual([2, 2]);
    expect(s).toMatchObject({ over: true, winnerId: 'b' });
    // La bonne réponse du dernier tour départage : `b` passe devant.
    const t = playArenaTurn(hurt(lastTurn(4, 4), [3, 2]), true);
    expect(t.correct).toEqual({ a: 4, b: 5 });
    expect(t.winnerId).toBe('b');
  });

  it('égalité parfaite : match nul, aucun gagnant désigné par l’ordre', () => {
    const s = playArenaTurn(hurt(lastTurn(4, 4), [2, 3]), false);
    expect(s).toMatchObject({ over: true, winnerId: null });
  });

  it('compte les bonnes réponses de chacun', () => {
    let s = startArena([p('a'), p('b')]);
    s = playArenaTurn(s, true);
    s = playArenaTurn(s, false);
    s = playArenaTurn(s, true);
    expect(s.correct).toEqual({ a: 2 });
  });

  it('fin après un départ : le joueur restant gagne sans perdre de cœur', () => {
    const s = endArena(hurt(startArena([p('a'), p('b')]), [0, 1]));
    expect(s).toMatchObject({ over: true, winnerId: 'b', last: null });
    expect(s.players[1]?.hearts).toBe(1);
    expect(endArena(s)).toBe(s);
  });
});

describe('arène : critique et combo', () => {
  const two = () =>
    startArena(['a', 'b'].map((id) => ({ id, name: id, hero: 'alex' as const, hearts: 0, ready: true })));

  it('juste et rapide : critique, sans effet sur les cœurs', () => {
    const fast = playArenaTurn(two(), true, false, true);
    const slow = playArenaTurn(two(), true, false, false);
    expect(fast.last?.critical).toBe(true);
    expect(slow.last?.critical).toBe(false);
    expect(fast.players.map((p) => p.hearts)).toEqual(slow.players.map((p) => p.hearts));
    expect(playArenaTurn(two(), false, false, true).last?.critical).toBe(false);
  });

  it('bonnes réponses d’affilée comptées par joueur ; une erreur remet à zéro', () => {
    const three = startArena(
      ['a', 'b', 'c'].map((id) => ({ id, name: id, hero: 'alex' as const, hearts: 0, ready: true })),
    );
    // a juste, b faux, c juste, a juste.
    let s = [true, false, true, true].reduce((st, ok) => playArenaTurn(st, ok), three);
    expect(s.players.map((p) => p.combo)).toEqual([2, 0, 1]);
    // b juste, c faux, a : temps écoulé.
    s = playArenaTurn(playArenaTurn(s, true), false);
    s = playArenaTurn(s, false, true);
    expect(s.players.map((p) => p.combo)).toEqual([0, 1, 0]);
  });
});
