import { describe, expect, it } from 'vitest';
import {
  EMPTY_OPERATION,
  canComma,
  cellKey,
  cellLabel,
  clearAll,
  colsOf,
  rowsOf,
  eraseCell,
  focusCell,
  moveFocus,
  rankName,
  readRow,
  resultValue,
  setKind,
  toggleComma,
  typeDigit,
  type CellRef,
  type OperationState,
} from './operation.ts';

const at = (s: string, i: number, rank: number): CellRef => ({ row: { s: s as 'o', i }, rank });
const type = (state: OperationState, cell: CellRef, digits: string) =>
  Array.from(digits).reduce(typeDigit, focusCell(state, cell));

describe('opération posée : saisie', () => {
  it('résultat, retenues, produits partiels : un chiffre par case, puis la case de gauche', () => {
    const s = type(EMPTY_OPERATION, at('r', 0, 0), '743');
    expect(s.cells[cellKey(at('r', 0, 0))]).toBe('7');
    expect(s.cells[cellKey(at('r', 0, 1))]).toBe('4');
    expect(s.cells[cellKey(at('r', 0, 2))]).toBe('3');
    expect(s.focus).toEqual(at('r', 0, 3));
  });
  it('nombre posé : saisi de gauche à droite, calé sur les unités', () => {
    let s = type(EMPTY_OPERATION, at('o', 0, 3), '347');
    expect(s.cells[cellKey(at('o', 0, 0))]).toBe('7');
    expect(s.cells[cellKey(at('o', 0, 1))]).toBe('4');
    expect(s.cells[cellKey(at('o', 0, 2))]).toBe('3');
    expect(readRow(s, { s: 'o', i: 0 })).toBe('347');
    expect(s.focus).toEqual(at('o', 0, 0));
    s = eraseCell(s);
    expect(readRow(s, { s: 'o', i: 0 })).toBe('34');
    expect(s.cells[cellKey(at('o', 0, 2))]).toBeUndefined();
    // Au plus 8 chiffres : le suivant est refusé.
    expect(readRow(type(EMPTY_OPERATION, at('o', 0, 0), '123456789'), { s: 'o', i: 0 })).toBe('12345678');
  });
  it('nombre posé avec virgule : de gauche à droite à partir de la case touchée', () => {
    let s = toggleComma(focusCell(EMPTY_OPERATION, at('o', 0, 1)));
    s = type(s, at('o', 0, 2), '524');
    expect(s.cells[cellKey(at('o', 0, 2))]).toBe('5');
    expect(s.cells[cellKey(at('o', 0, 1))]).toBe('2');
    expect(s.cells[cellKey(at('o', 0, 0))]).toBe('4');
    expect(readRow(s, { s: 'o', i: 0 })).toBe('52,4');
  });
  it('à la dernière colonne à gauche, la case choisie ne bouge plus', () => {
    const s = type(EMPTY_OPERATION, at('r', 0, 7), '12');
    expect(s.focus).toEqual(at('r', 0, 7));
    expect(s.cells[cellKey(at('r', 0, 7))]).toBe('2');
  });
  it('ignore ce qui n’est pas un chiffre', () => {
    expect(typeDigit(EMPTY_OPERATION, 'a')).toBe(EMPTY_OPERATION);
  });
  it('effacer : la case, puis la précédente vers la droite ; tout effacer garde la structure', () => {
    let s = type(EMPTY_OPERATION, at('r', 0, 0), '12');
    expect(s.focus).toEqual(at('r', 0, 2));
    s = eraseCell(s);
    expect(s.focus).toEqual(at('r', 0, 1));
    expect(s.cells[cellKey(at('r', 0, 1))]).toBeUndefined();
    s = eraseCell(eraseCell(s));
    expect(Object.keys(s.cells)).toHaveLength(0);
    const full = clearAll(setKind(type(EMPTY_OPERATION, at('r', 0, 0), '99'), 'soustraction'));
    expect(full.cells).toEqual({});
    expect(full.kind).toBe('soustraction');
  });
  it('flèches : gauche, droite, haut, bas', () => {
    let s = focusCell(EMPTY_OPERATION, at('o', 0, 1));
    expect(moveFocus(s, 'left').focus).toEqual(at('o', 0, 2));
    expect(moveFocus(s, 'right').focus).toEqual(at('o', 0, 0));
    expect(moveFocus(s, 'down').focus).toEqual(at('o', 1, 1));
    s = focusCell(s, at('c', 0, 1));
    expect(moveFocus(s, 'up').focus).toEqual(at('c', 0, 1));
  });
});

describe('opération posée : la grille grandit toute seule', () => {
  const operands = (s: OperationState) => rowsOf(s).filter((r) => r.s === 'o').length;
  it('3 colonnes au départ ; une de plus à gauche quand la plus à gauche est remplie', () => {
    expect(colsOf(EMPTY_OPERATION)).toBe(3);
    expect(colsOf(type(EMPTY_OPERATION, at('o', 0, 0), '47'))).toBe(3);
    expect(colsOf(type(EMPTY_OPERATION, at('o', 0, 0), '347'))).toBe(4);
    expect(colsOf(type(EMPTY_OPERATION, at('r', 0, 0), '4321'))).toBe(5);
    expect(colsOf(type(EMPTY_OPERATION, at('o', 0, 0), '123456789'))).toBe(8);
  });
  it('2 lignes au départ ; en addition une de plus quand la dernière est remplie, 4 au plus', () => {
    expect(operands(EMPTY_OPERATION)).toBe(2);
    let s = type(EMPTY_OPERATION, at('o', 0, 0), '5');
    expect(operands(s)).toBe(2);
    s = type(s, at('o', 1, 0), '8');
    expect(operands(s)).toBe(3);
    s = type(type(s, at('o', 2, 0), '1'), at('o', 3, 0), '2');
    expect(operands(s)).toBe(4);
  });
  it('soustraction et multiplication : 2 nombres ; produits partiels : 2, puis 3', () => {
    const sub = setKind(type(type(EMPTY_OPERATION, at('o', 0, 0), '5'), at('o', 1, 0), '8'), 'soustraction');
    expect(operands(sub)).toBe(2);
    const mult = setKind(EMPTY_OPERATION, 'multiplication');
    const partials = (s: OperationState) => rowsOf(s).filter((r) => r.s === 'p').length;
    expect(partials(mult)).toBe(2);
    expect(partials(type(mult, at('p', 1, 0), '6'))).toBe(3);
  });
  it('les chiffres restent alignés par rang quand la grille grandit', () => {
    const s = type(EMPTY_OPERATION, at('o', 0, 0), '47');
    const bigger = type(s, at('o', 0, 0), '3');
    expect(bigger.cells[cellKey(at('o', 0, 0))]).toBe('3');
    expect(readRow(s, { s: 'o', i: 0 })).toBe('47');
    expect(readRow(bigger, { s: 'o', i: 0 })).toBe('473');
  });
  it('la case choisie reste dans la grille quand une ligne disparaît', () => {
    const s = setKind(focusCell(EMPTY_OPERATION, at('o', 0, 0)), 'multiplication');
    const back = setKind(focusCell(s, at('p', 1, 0)), 'addition');
    expect(rowsOf(back).some((r) => r.s === back.focus.row.s && r.i === back.focus.row.i)).toBe(true);
  });
});

describe('opération posée : résultat et virgule', () => {
  it('lit le résultat écrit, sans rien calculer', () => {
    const s = type(type(type(EMPTY_OPERATION, at('o', 0, 0), '347'), at('o', 1, 0), '58'), at('r', 0, 0), '504');
    expect(resultValue(s)).toBe('405');
    // Un résultat faux est recopié tel quel : l'outil ne corrige pas.
    expect(resultValue(type(EMPTY_OPERATION, at('r', 0, 0), '99'))).toBe('99');
  });
  it('rien d’écrit ou case vide au milieu : rien à envoyer', () => {
    expect(resultValue(EMPTY_OPERATION)).toBeNull();
    const gap = focusCell(typeDigit(focusCell(EMPTY_OPERATION, at('r', 0, 2)), '4'), at('r', 0, 0));
    expect(resultValue(typeDigit(gap, '7'))).toBeNull();
  });
  it('la virgule se pose à droite de la case choisie, alignée sur toutes les lignes en addition', () => {
    let s = focusCell(EMPTY_OPERATION, at('o', 0, 1));
    expect(canComma(s)).toBe(true);
    s = toggleComma(s);
    expect(s.commas).toMatchObject({ o0: 1, o1: 1, r0: 1 });
    expect(toggleComma(s).commas).toEqual({});
    expect(canComma(focusCell(s, at('o', 0, 0)))).toBe(false);
    expect(canComma(focusCell(s, at('c', 0, 1)))).toBe(false);
  });
  it('résultat décimal : 12,5 et 0,25', () => {
    const s = type(toggleComma(focusCell(EMPTY_OPERATION, at('r', 0, 1))), at('r', 0, 0), '521');
    expect(resultValue(s)).toBe('12,5');
    const small = type(toggleComma(focusCell(EMPTY_OPERATION, at('r', 0, 2))), at('r', 0, 0), '520');
    expect(resultValue(small)).toBe('0,25');
    // « ,5 » sans le 0 des unités : incomplet.
    expect(resultValue(type(toggleComma(focusCell(EMPTY_OPERATION, at('r', 0, 1))), at('r', 0, 0), '5'))).toBeNull();
  });
  it('multiplication : la virgule est propre à chaque ligne', () => {
    const m = setKind(EMPTY_OPERATION, 'multiplication');
    const s = toggleComma(focusCell(m, at('o', 0, 1)));
    expect(s.commas).toEqual({ o0: 1 });
    expect(canComma(focusCell(s, at('p', 0, 2)))).toBe(false);
  });
});

describe('opération posée : noms des cases', () => {
  it('rangs entiers et décimaux', () => {
    expect(rankName(1, 0)).toBe('dizaines');
    expect(rankName(0, 1)).toBe('dixièmes');
    expect(rankName(1, 1)).toBe('unités');
    expect(rankName(3, 1)).toBe('centaines');
  });
  it('« dizaines, ligne 2 » avec le chiffre écrit', () => {
    const s = type(EMPTY_OPERATION, at('o', 1, 1), '58');
    expect(cellLabel(s, at('o', 1, 1))).toBe('dizaines, ligne 2 : 5');
    expect(cellLabel(s, at('o', 1, 0))).toBe('unités, ligne 2 : 8');
    expect(cellLabel(s, at('r', 0, 2))).toBe('centaines, résultat : vide');
  });
});
