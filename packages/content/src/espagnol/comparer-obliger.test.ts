import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { sensIssues } from '../sens.ts';
import { getSource, isAllowedUrl } from '../sources.ts';
import { skillLevels, type Level, type Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { FAITS_COMPARER_OBLIGER } from './comparer-obliger-faits.ts';
import { COMPARER_OBLIGER_SKILLS as skills } from './comparer-obliger.ts';
import { ESPAGNOL_CHAPTERS } from './index.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const many = (id: string, level: Level, n = 200) => Array.from({ length: n }, (_, seed) => generate(id, level, seed));
const find = (id: string, level: Level, wanted: (q: Question) => boolean): Question => {
  const q = many(id, level, 800).find(wanted);
  if (!q) throw new Error(`question introuvable : ${id} niveau ${level}`);
  return q;
};
const typed = (q: Question, text: string) => check(q, { kind: 'text', text });
const filled = (q: Question, ...answers: string[]) => check(q, { kind: 'cloze', answers });

describe('espagnol 4e : comparer et obliger', () => {
  it('6 notions à 5 niveaux dans le chapitre, sources, sens et termes définis', () => {
    expect(skills.map((s) => s.id)).toEqual([
      'e4-comparatifs',
      'e4-mayor-menor',
      'e4-hay-que',
      'e4-tener-que',
      'e4-usted-ustedes',
      'e4-apocope',
    ]);
    const chapter = ESPAGNOL_CHAPTERS.find((c) => c.id === 'e4-comparer-obliger')!;
    expect(chapter.skills).toEqual(skills);
    for (const s of skills) {
      expect(skillLevels(s)).toBe(5);
      expect(sourceIssues(s)).toEqual([]);
      expect(glossaryIssues({ skill: s, chapter })).toEqual([]);
      expect(sensIssues(s), s.id).toEqual([]);
    }
  });

  it('chaque fait cite une source autorisée, citée par une notion', () => {
    const cited = new Set(skills.flatMap((s) => [...(s.lesson.sources ?? []), ...(s.sens ?? []).map((x) => x.source)]));
    for (const f of FAITS_COMPARER_OBLIGER) {
      expect(isAllowedUrl(getSource(f.sourceId)!.url), f.id).toBe(true);
      expect(cited.has(f.sourceId), f.id).toBe(true);
      expect(f.quote.trim().length, f.id).toBeGreaterThan(0);
    }
  });

  it('5 niveaux valides, 3 ou 4 bulles, au moins 6 questions différentes par niveau', () => {
    for (const s of skills)
      for (const level of LEVELS) {
        const qs = many(s.id, level);
        expect(validateVariants(qs), `${s.id} ${level}`).toEqual([]);
        expect(new Set(qs.map((q) => JSON.stringify([q.prompt, q.answer]))).size).toBeGreaterThanOrEqual(6);
        for (const q of qs) expect(q.steps.length, `${s.id} ${level}`).toBeLessThanOrEqual(4);
      }
  });

  it('comparatifs : accord exigé et « que yo » au niveau 5', () => {
    const q = find(
      'e4-comparatifs',
      4,
      (x) => x.prompt.includes('« Lucía » à « Pablo »') && x.prompt.includes('« alto »'),
    );
    expect(typed(q, 'Lucía es menos alta que Pablo.').correct).toBe(true);
    expect(typed(q, 'Lucía es menos alto que Pablo').why).toMatch(/accorde/);
    const five = find('e4-comparatifs', 5, () => true);
    if (five.answer.kind !== 'cloze') throw new Error('texte à trous attendu');
    const right = five.answer.blanks.map((b) => (b.mode === 'text' ? b.accepted[0]! : ''));
    expect(right[1]).toBe('yo');
    expect(five.prompt).toContain('compare avec toi');
    expect(filled(five, ...right).correct).toBe(true);
  });

  it('mayor / menor : jamais « más mayor », pluriel au niveau 4', () => {
    const q = find('e4-mayor-menor', 4, (x) => x.answer.kind === 'text' && x.answer.accepted.includes('mayores'));
    expect(typed(q, 'mayores').correct).toBe(true);
    expect(typed(q, 'mayor').correct).toBe(false);
    expect(typed(q, 'más mayores').why).toMatch(/más/);
  });

  it('hay que : infinitif gardé, pronom collé au niveau 5', () => {
    const q = find('e4-hay-que', 4, (x) => x.prompt.includes('beber agua'));
    expect(typed(q, 'hay que beber agua').correct).toBe(true);
    expect(typed(q, 'Hay beber agua').why).toMatch(/que/);
    const five = find('e4-hay-que', 5, (x) => x.prompt.includes('« leer » puis « abrir »'));
    expect(filled(five, 'hay que leerlo', 'hay que abrirlas').correct).toBe(true);
    expect(filled(five, 'lo hay que leer', 'hay que abrirlas').correct).toBe(false);
  });

  it('tener que et vouvoiement : 3e personne, « usted » accepté après le verbe', () => {
    const t = find('e4-tener-que', 4, (x) => x.prompt.includes('Clara y yo'));
    expect(typed(t, 'tenemos que').correct).toBe(true);
    const spain = find('e4-tener-que', 4, (x) => x.prompt.includes('Tú y Gonzalo'));
    expect(spain.prompt).toContain('En Espagne');
    const v = find('e4-usted-ustedes', 4, (x) => x.prompt.includes('Señora directora') && x.prompt.includes('tienes'));
    expect(typed(v, 'tiene').correct).toBe(true);
    expect(typed(v, 'tiene usted').correct).toBe(true);
    expect(typed(v, 'usted tiene').correct).toBe(true);
    expect(typed(v, 'tienes').why).toMatch(/tutoie/);
  });

  it('apocope : devant, derrière et féminin', () => {
    const ask = (text: string) => find('e4-apocope', 4, (x) => x.prompt.includes(text));
    expect(typed(ask('Es una … idea'), 'gran').correct).toBe(true);
    expect(typed(ask('una ciudad …'), 'grande').correct).toBe(true);
    expect(typed(ask('¿Tienes … problema'), 'algún').correct).toBe(true);
    expect(typed(ask('¿Tienes … problema'), 'alguno').correct).toBe(false);
    expect(typed(ask('la … semana'), 'primera').correct).toBe(true);
    expect(typed(ask('libro muy …'), 'bueno').correct).toBe(true);
  });
});
