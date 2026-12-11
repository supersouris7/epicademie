import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { sensIssues } from '../sens.ts';
import { getSource, isAllowedUrl } from '../sources.ts';
import { skillLevels, type Level, type Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { ESPAGNOL_CHAPTERS } from './index.ts';
import { FAITS_GOUTS_QUANTITES } from './gouts-quantites-faits.ts';
import { GOUTS_QUANTITES_SKILLS as skills } from './gouts-quantites.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const many = (id: string, level: Level, n = 200) => Array.from({ length: n }, (_, seed) => generate(id, level, seed));
const find = (id: string, level: Level, wanted: string): Question => {
  const q = many(id, level, 600).find((x) => x.prompt.includes(wanted));
  if (!q) throw new Error(`question introuvable : ${id} niveau ${level} « ${wanted} »`);
  return q;
};
const typed = (q: Question, text: string) => check(q, { kind: 'text', text });

describe('espagnol 5e : goûts et quantités', () => {
  it('4 notions à 5 niveaux dans le chapitre, sources, sens et termes définis', () => {
    expect(skills.map((s) => [s.id, s.version])).toEqual([
      ['e5-gustar', 1],
      ['e5-muy-mucho', 1],
      ['e5-poco-mucho', 1],
      ['e5-ordinaux', 1],
    ]);
    const chapter = ESPAGNOL_CHAPTERS.find((c) => c.id === 'e5-gouts-quantites')!;
    expect(chapter.skills).toEqual(skills);
    for (const s of skills) {
      expect(skillLevels(s)).toBe(5);
      expect(s.lesson.sources).toContain('espagnol-college-2025');
      expect(sourceIssues(s)).toEqual([]);
      expect(glossaryIssues({ skill: s, chapter })).toEqual([]);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
    }
  });

  it('chaque fait cite une source du registre (domaine autorisé), citée par une notion, avec une citation', () => {
    const cited = new Set(skills.flatMap((s) => [...(s.lesson.sources ?? []), ...(s.sens ?? []).map((x) => x.source)]));
    for (const f of FAITS_GOUTS_QUANTITES) {
      const src = getSource(f.sourceId);
      expect(src, f.id).toBeDefined();
      expect(isAllowedUrl(src!.url), f.id).toBe(true);
      expect(cited.has(f.sourceId), f.id).toBe(true);
      expect(f.quote.trim().length, f.id).toBeGreaterThan(0);
    }
    expect(new Set(FAITS_GOUTS_QUANTITES.map((f) => f.id)).size).toBe(FAITS_GOUTS_QUANTITES.length);
  });

  it('5 niveaux valides sur 200 graines, avec au moins deux erreurs typiques expliquées', () => {
    for (const s of skills) {
      const reasons = new Set<string>();
      for (const level of LEVELS) {
        const questions = many(s.id, level);
        expect(validateVariants(questions), `${s.id} niveau ${level}`).toEqual([]);
        for (const q of questions)
          for (const t of q.traps) {
            expect(t.why.length, `${s.id} niveau ${level}`).toBeGreaterThan(0);
            reasons.add(t.why);
          }
      }
      expect(reasons.size, s.id).toBeGreaterThanOrEqual(2);
    }
  });

  it.each([
    ['los caballos', 'gustan', 'gusta'],
    ['nadar', 'gusta', 'gustan'],
    ['las verduras', 'gustan', 'gusta'],
  ])('gustar niveau 4 : « %s » demande « %s »', (wanted, good, wrong) => {
    const q = many('e5-gustar', 4, 600).find(
      (x) => x.prompt.includes(wanted) && x.answer.kind === 'text' && x.answer.accepted[0] === good,
    );
    expect(q, wanted).toBeDefined();
    expect(typed(q!, good).correct).toBe(true);
    expect(typed(q!, `${good}.`).correct).toBe(true);
    expect(typed(q!, wrong).correct).toBe(false);
    expect(typed(q!, wrong).why).toBeTruthy();
  });

  it('gustar niveau 3 : deux trous, le petit mot et le verbe', () => {
    for (const q of many('e5-gustar', 3, 60)) {
      if (q.answer.kind !== 'cloze') throw new Error('texte à trous attendu');
      expect(q.answer.blanks).toHaveLength(2);
      const [pron, verb] = q.answer.blanks;
      if (pron?.mode !== 'text' || verb?.mode !== 'text') throw new Error('saisie attendue');
      expect(['me', 'te', 'le']).toContain(pron.accepted[0]);
      expect(['gusta', 'gustan']).toContain(verb.accepted[0]);
    }
  });

  it.each([
    ['más alto que yo', 'mucho', 'muy'],
    ['mejor que yo', 'mucho', 'muy'],
    ['cerca', 'muy', 'mucho'],
    ['simpática', 'muy', 'mucho'],
  ])('muy ou mucho niveau 4 : « %s » demande « %s »', (wanted, good, wrong) => {
    const q = find('e5-muy-mucho', 4, wanted);
    expect(typed(q, good).correct).toBe(true);
    expect(typed(q, wrong).correct).toBe(false);
    expect(typed(q, wrong).why).toBeTruthy();
  });

  it.each([
    ['agua', 'mucha', 'mucho'],
    ['hambre', 'mucha', 'mucho'],
    ['frío', 'mucho', 'muy'],
    ['sed', 'mucha', 'muy'],
  ])('poco et mucho niveau 4 : « %s » demande « %s »', (wanted, good, wrong) => {
    const q = many('e5-poco-mucho', 4, 600).find(
      (x) => x.prompt.includes(`… ${wanted}`) && x.answer.kind === 'text' && x.answer.accepted[0] === good,
    );
    expect(q, wanted).toBeDefined();
    expect(typed(q!, good).correct).toBe(true);
    expect(typed(q!, wrong).correct).toBe(false);
  });

  it('ordinaux niveau 4 : « primer » et « tercer » devant un nom masculin singulier', () => {
    const answers = new Set(
      many('e5-ordinaux', 4, 300).flatMap((q) => (q.answer.kind === 'text' ? [q.answer.accepted[0]] : [])),
    );
    for (const w of ['primer', 'tercer', 'primera', 'segundo', 'cuartas']) expect(answers.has(w), w).toBe(true);
    const q = find('e5-ordinaux', 4, 'Vivo en el');
    const primero = many('e5-ordinaux', 4, 300).find(
      (x) => x.prompt.includes('(1.º)') && x.prompt.includes('Vivo en el'),
    );
    expect(primero).toBeDefined();
    expect(typed(primero!, 'primer').correct).toBe(true);
    expect(typed(primero!, 'primero').correct).toBe(false);
    expect(typed(primero!, 'primero').why).toMatch(/apocope/);
    expect(q).toBeDefined();
  });

  it('niveau 5 : un document et trois phrases à compléter, qui ne recopient pas le document', () => {
    for (const s of skills)
      for (const q of many(s.id, 5, 50)) {
        expect(q.answer.kind, s.id).toBe('cloze');
        expect(q.figure?.kind, s.id).toBe('document');
        if (q.answer.kind !== 'cloze' || q.figure?.kind !== 'document') continue;
        const { parts, blanks } = q.answer;
        expect(blanks, s.id).toHaveLength(3);
        const text = q.figure.lines.join(' ');
        blanks.forEach((b, i) => {
          if (b.mode !== 'text') return;
          const next = (parts[i + 1] ?? '').trim().split(' ')[0] ?? '';
          expect(text, `${s.id} : ${b.accepted[0]} ${next}`).not.toContain(`${b.accepted[0]} ${next}`);
        });
      }
  });
});
