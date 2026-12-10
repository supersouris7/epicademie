import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource, isAllowedUrl } from '../sources.ts';
import { skillLevels, type Level, type Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { CONJUGAISONS } from './conjugaisons.generated.ts';
import { ESPAGNOL_CHAPTERS } from './index.ts';
import {
  ENDINGS_PS,
  FAITS_PASSE_SIMPLE,
  IRREGULIERS,
  PASSE_SIMPLE,
  PASSE_SIMPLE_RELEVE,
  REGULIERS,
  VERBES,
  group,
} from './passe-simple-faits.ts';
import { PASSE_SIMPLE_SKILLS as skills } from './passe-simple.ts';
import { PERSONS } from './present-reguliers-faits.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const many = (id: string, level: Level, n = 200) => Array.from({ length: n }, (_, seed) => generate(id, level, seed));
const find = (id: string, level: Level, wanted: (q: Question) => boolean): Question => {
  const q = many(id, level, 900).find(wanted);
  if (!q) throw new Error(`question introuvable : ${id} niveau ${level}`);
  return q;
};
const typed = (q: Question, text: string) => check(q, { kind: 'text', text });
const filled = (q: Question, ...answers: string[]) => check(q, { kind: 'cloze', answers });
const chapter = ESPAGNOL_CHAPTERS.find((c) => c.id === 'e4-passe')!;

describe('espagnol 4e : le passé simple', () => {
  it('3 notions à 5 niveaux, identifiant historique conservé, sources, sens, glossaire, lisibilité', () => {
    expect(skills.map((s) => [s.id, s.version])).toEqual([
      ['e4-preterito-indefinido', 2],
      ['e4-passe-simple-irreguliers', 1],
      ['e4-passe-simple-emploi', 1],
    ]);
    expect(chapter.skills).toEqual(skills);
    for (const s of skills) {
      expect(skillLevels(s)).toBe(5);
      expect(s.lesson.sources).toContain('espagnol-college-2025');
      expect(sourceIssues(s)).toEqual([]);
      expect(glossaryIssues({ skill: s, chapter })).toEqual([]);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
      const report = analyzeSkill(s, chapter);
      expect({ counts: report.counts, words: report.words }, s.id).toEqual({ counts: {}, words: [] });
    }
  });

  it('chaque fait cite une source du registre, citée par une notion, avec une citation', () => {
    const cited = new Set(skills.flatMap((s) => [...(s.lesson.sources ?? []), ...(s.sens ?? []).map((x) => x.source)]));
    for (const f of FAITS_PASSE_SIMPLE) {
      const src = getSource(f.sourceId);
      expect(src, f.id).toBeDefined();
      expect(isAllowedUrl(src!.url), f.id).toBe(true);
      expect(cited.has(f.sourceId), f.id).toBe(true);
      expect(f.quote.trim().length, f.id).toBeGreaterThan(0);
    }
    expect(new Set(FAITS_PASSE_SIMPLE.map((f) => f.id)).size).toBe(FAITS_PASSE_SIMPLE.length);
  });

  it('le relevé concorde avec le tableau généré et les terminaisons ; irréguliers du programme', () => {
    expect(Object.keys(VERBES).sort()).toEqual(Object.keys(PASSE_SIMPLE_RELEVE).sort());
    for (const v of [...REGULIERS, ...IRREGULIERS]) expect(PASSE_SIMPLE[v], v).toEqual(CONJUGAISONS[v].passeSimple);
    for (const v of REGULIERS)
      for (const p of PERSONS) expect(PASSE_SIMPLE[v][p]).toBe(`${v.slice(0, -2)}${ENDINGS_PS[group(v)][p]}`);
    expect([...IRREGULIERS].sort()).toEqual(['estar', 'hacer', 'ir', 'ser', 'tener']);
    expect(PASSE_SIMPLE.ir).toEqual(PASSE_SIMPLE.ser);
  });

  it('5 niveaux valides sur 200 graines, avec des erreurs typiques expliquées', () => {
    for (const s of skills) {
      const reasons = new Set<string>();
      for (const level of LEVELS) {
        const questions = many(s.id, level);
        expect(validateVariants(questions), `${s.id} niveau ${level}`).toEqual([]);
        for (const q of questions)
          for (const t of q.traps) {
            expect(t.why.length).toBeGreaterThan(0);
            reasons.add(t.why);
          }
      }
      expect(reasons.size, s.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('réguliers : l’accent est exigé, le mélange des familles est expliqué', () => {
    const q = find(
      'e4-preterito-indefinido',
      4,
      (x) => x.prompt.includes('(cantar)') && x.prompt.includes('mi hermano'),
    );
    expect(typed(q, 'cantó').correct).toBe(true);
    expect(typed(q, 'canto').why).toMatch(/accent/);
    expect(typed(q, 'cantió').why).toMatch(/famille/);
  });

  it('irréguliers : radical, « hizo », pas d’accent ; ir et ser partagent « fue »', () => {
    const id = 'e4-passe-simple-irreguliers';
    const h = find(id, 4, (x) => x.prompt.includes('(hacer)') && x.prompt.includes('mi abuela'));
    expect(typed(h, 'hizo').correct).toBe(true);
    expect(typed(h, 'hico').why).toMatch(/« z »/);
    expect(typed(h, 'hizó').why).toMatch(/Pas d’accent/);
    expect(typed(h, 'hació').why).toMatch(/radical/);
    for (const v of ['ir', 'ser']) {
      const q = find(id, 4, (x) => x.prompt.includes(`(${v})`) && x.prompt.includes('mi hermano'));
      expect(typed(q, 'fue').correct).toBe(true);
      expect(typed(q, 'fué').correct).toBe(false);
    }
  });

  it('niveau 5 des conjugaisons : trois formes tirées d’un message, à « él » ou à « tú »', () => {
    for (const s of skills.slice(0, 2))
      for (const q of many(s.id, 5, 40)) {
        expect(q.figure?.kind, s.id).toBe('document');
        if (q.answer.kind !== 'cloze') throw new Error('texte à trous attendu');
        expect(q.answer.blanks).toHaveLength(3);
      }
    const ask = (x: Question) => x.prompt.includes('de Clara') && x.prompt.includes('tú');
    expect(filled(find('e4-preterito-indefinido', 5, ask), 'cantaste', 'comiste', 'escribiste').correct).toBe(true);
    const tell = (x: Question) => x.prompt.includes('ce que Clara a fait');
    expect(filled(find('e4-passe-simple-irreguliers', 5, tell), 'fue', 'hizo', 'estuvo').correct).toBe(true);
  });

  it('emploi : le repère de temps décide entre passé simple et imparfait', () => {
    const past = find('e4-passe-simple-emploi', 4, (x) => x.prompt.includes('« Ayer yo … (ir)'));
    expect(typed(past, 'fui').correct).toBe(true);
    expect(typed(past, 'iba').why).toMatch(/passé simple/);
    const habit = find('e4-passe-simple-emploi', 4, (x) => x.prompt.includes('todos los días, yo … (ir)'));
    expect(typed(habit, 'iba').correct).toBe(true);
    expect(typed(habit, 'fui').why).toMatch(/imparfait/);
    const story = find('e4-passe-simple-emploi', 5, (x) => x.prompt.includes('Clara'));
    expect(filled(story, 'iba', 'fue').correct).toBe(true);
    expect(filled(story, 'fue', 'iba').correct).toBe(false);
  });
});
