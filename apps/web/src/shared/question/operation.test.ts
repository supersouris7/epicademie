import { describe, expect, it } from 'vitest';
import {
  EMPTY_OPERATION,
  canComma,
  cellKey,
  cellLabel,
  clearAll,
  eraseCell,
  focusCell,
  moveFocus,
  rankName,
  readRow,
  resultValue,
  setCols,
  setKind,
  setOperands,
  toggleComma,
  typeDigit,
  type CellRef,
  type OperationState,
} from './operation.ts';

const at = (s: string, i: number, rank: number): CellRef => ({ row: { s: s as 'o', i }, rank });
const type = (state: OperationState, cell: CellRef, digits: string) =>
  Array.from(digits).reduce(typeDigit, focusCell(state, cell));

describe('opération posée : saisie', () => {
  it('un chiffre par case, puis passage à la case de gauche', () => {
    const s = type(EMPTY_OPERATION, at('o', 0, 0), '743');
    expect(s.cells[cellKey(at('o', 0, 0))]).toBe('7');
    expect(s.cells[cellKey(at('o', 0, 1))]).toBe('4');
    expect(s.cells[cellKey(at('o', 0, 2))]).toBe('3');
    expect(s.focus).toEqual(at('o', 0, 3));
  });
  it('à la dernière colonne à gauche, la case choisie ne bouge plus', () => {
    const s = type(setCols(EMPTY_OPERATION, 4), at('o', 0, 3), '12');
    expect(s.focus).toEqual(at('o', 0, 3));
    expect(s.cells[cellKey(at('o', 0, 3))]).toBe('2');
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
    const full = clearAll(setKind(type(EMPTY_OPERATION, at('o', 0, 0), '99'), 'soustraction'));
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

describe('opération posée : lignes et colonnes', () => {
  it('2 lignes par défaut, 4 au plus pour l’addition, 2 pour les autres', () => {
    expect(EMPTY_OPERATION.operands).toBe(2);
    expect(setOperands(setOperands(EMPTY_OPERATION, 9), 9).operands).toBe(4);
    expect(setOperands(EMPTY_OPERATION, 1).operands).toBe(2);
    expect(setKind(setOperands(EMPTY_OPERATION, 4), 'multiplication').operands).toBe(2);
    expect(setOperands(setKind(EMPTY_OPERATION, 'soustraction'), 3).operands).toBe(2);
  });
  it('les chiffres restent alignés par rang quand on change de colonnes', () => {
    const s = setCols(type(EMPTY_OPERATION, at('o', 0, 0), '47'), 8);
    expect(s.cells[cellKey(at('o', 0, 0))]).toBe('4');
    expect(s.cells[cellKey(at('o', 0, 1))]).toBe('7');
    expect(readRow(s, { s: 'o', i: 0 })).toBe('74');
  });
  it('la case choisie reste dans la grille quand une ligne ou une colonne disparaît', () => {
    expect(setCols(focusCell(EMPTY_OPERATION, at('o', 0, 5)), 4).focus.rank).toBe(3);
    const s = setOperands(focusCell(setOperands(EMPTY_OPERATION, 3), at('o', 2, 0)), 2);
    expect(s.focus.row).toEqual({ s: 'o', i: 1 });
  });
});

describe('opération posée : résultat et virgule', () => {
  it('lit le résultat écrit, sans rien calculer', () => {
    const s = type(type(type(EMPTY_OPERATION, at('o', 0, 0), '743'), at('o', 1, 0), '85'), at('r', 0, 0), '504');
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
    const s = type(EMPTY_OPERATION, at('o', 1, 1), '5');
    expect(cellLabel(s, at('o', 1, 1))).toBe('dizaines, ligne 2 : 5');
    expect(cellLabel(s, at('o', 1, 0))).toBe('unités, ligne 2 : vide');
    expect(cellLabel(s, at('r', 0, 2))).toBe('centaines, résultat : vide');
  });
});
