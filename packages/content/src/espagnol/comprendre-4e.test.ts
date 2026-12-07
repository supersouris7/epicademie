import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource, isAllowedUrl } from '../sources.ts';
import { skillLevels, type Level, type Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { ESPAGNOL_CHAPTERS } from './index.ts';
import { FAITS_COMPRENDRE_4E, REPERES } from './comprendre-4e-faits.ts';
import { COMPRENDRE_4E_SKILLS as skills } from './comprendre-4e.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const many = (id: string, level: Level, n = 200) => Array.from({ length: n }, (_, seed) => generate(id, level, seed));
const typed = (q: Question, text: string) => check(q, { kind: 'text', text }).correct;
const lines = (q: Question) => (q.figure?.kind === 'document' ? q.figure.lines.join('\n') : '');
const HOUR: Record<string, number> = { tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8 };

describe('espagnol 4e : écouter et comprendre', () => {
  const chapter = ESPAGNOL_CHAPTERS.find((c) => c.id === 'e4-ecouter-comprendre')!;

  it('3 notions à 5 niveaux, sources, sens, termes définis et explications lisibles', () => {
    expect(chapter.grade).toBe('4e');
    expect(chapter.skills).toEqual(skills);
    expect(skills.map((s) => s.id)).toEqual(['e4-message-court', 'e4-dialogue', 'e4-reperes-culturels']);
    for (const s of skills) {
      expect(skillLevels(s)).toBe(5);
      expect(sourceIssues(s)).toEqual([]);
      expect(glossaryIssues({ skill: s, chapter })).toEqual([]);
      expect(sensIssues(s), s.id).toEqual([]);
      expect(s.sens?.length).toBeGreaterThan(0);
      expect(analyzeSkill(s, chapter).counts, s.id).toEqual({});
    }
  });

  it('chaque fait cite une source du registre avec une citation ; chaque repère renvoie à un fait', () => {
    const cited = new Set(skills.flatMap((s) => s.lesson.sources ?? []));
    for (const f of FAITS_COMPRENDRE_4E) {
      const src = getSource(f.sourceId);
      expect(src, f.id).toBeDefined();
      expect(isAllowedUrl(src!.url), f.id).toBe(true);
      expect(cited.has(f.sourceId), f.id).toBe(true);
      expect(f.quote.trim()).not.toBe('');
    }
    const ids = new Set(FAITS_COMPRENDRE_4E.map((f) => f.id));
    expect(ids.size).toBe(FAITS_COMPRENDRE_4E.length);
    for (const r of REPERES) expect(ids.has(r.factId), r.id).toBe(true);
  });

  it('5 niveaux valides sur 200 graines, avec au moins deux erreurs typiques expliquées', () => {
    for (const s of skills) {
      const reasons = new Set<string>();
      for (const level of LEVELS) {
        const questions = many(s.id, level);
        expect(validateVariants(questions), `${s.id} niveau ${level}`).toEqual([]);
        expect(new Set(questions.map((q) => JSON.stringify([q.prompt, q.figure, q.answer]))).size).toBeGreaterThan(5);
        for (const q of questions) for (const t of q.traps) reasons.add(t.why);
      }
      expect(reasons.size, s.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('message : l’heure attendue est la dernière annoncée, jamais l’ancienne', () => {
    for (const level of [3, 4] as const)
      for (const q of many('e4-message-court', level)) {
        if (q.answer.kind !== 'text' || !q.prompt.includes('heure')) continue;
        const all = [...lines(q).matchAll(/a las (\p{L}+)/gu)].map((m) => HOUR[m[1]!]!);
        const n = all.at(-1)!;
        for (const ok of [`${n}`, `${n + 12} h`, `${n}h`]) expect(typed(q, ok), ok).toBe(true);
        for (const old of all.slice(0, -1)) expect(typed(q, `${old}`)).toBe(false);
      }
  });

  it('message : la chronologie suit le repas, quel que soit l’ordre des lignes', () => {
    const orders = many('e4-message-court', 5).filter((q) => q.answer.kind === 'order');
    expect(orders.length).toBeGreaterThan(0);
    for (const q of orders) {
      if (q.answer.kind !== 'order') continue;
      const { items, correct } = q.answer;
      expect(items[correct[1]!]).toBe('Déjeuner');
    }
  });

  it('dialogue niveau 4 : la personne attendue est celle qui dit « Voy contigo »', () => {
    for (const q of many('e4-dialogue', 4)) {
      const name = /(\p{L}+) : Pues yo termino/u.exec(lines(q))![1]!;
      expect(typed(q, name), lines(q)).toBe(true);
      expect(typed(q, name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase())).toBe(true);
    }
  });

  it('culture : aucun accord au singulier avec un repère au pluriel', () => {
    const whys = many('e4-reperes-culturels', 1, 300).flatMap((q) => q.traps.map((t) => t.why));
    expect(whys.some((w) => w.includes('les pyramides'))).toBe(true);
    for (const w of whys) expect(w).not.toMatch(/les pyramides aztèques (n’)?est/);
  });

  it('culture : aucune contraction oubliée dans les énoncés (« à le », « de les »)', () => {
    for (const q of many('e4-reperes-culturels', 1, 300)) expect(q.prompt).not.toMatch(/ (à|de) (le|les) /);
  });

  it('culture : écritures françaises et sans accent acceptées, aucun repère ambigu en saisie', () => {
    for (const q of many('e4-reperes-culturels', 3, 300)) {
      expect(q.prompt).not.toMatch(/aqueduc|autoportraits/);
      if (q.prompt.includes('Fallas')) expect(typed(q, 'Valence') && typed(q, 'valencia')).toBe(true);
      if (q.prompt.includes('Las Meninas')) expect(typed(q, 'Velazquez')).toBe(true);
    }
  });
});
