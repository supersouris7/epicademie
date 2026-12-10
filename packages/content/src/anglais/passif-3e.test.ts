import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource, isAllowedUrl } from '../sources.ts';
import { skillLevels, type Level, type Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { FAITS } from './passif-3e-faits.ts';
import { ENGLISH_PASSIVE_3E_CHAPTER as CHAPTER, passiveForms, verbForms } from './passif-3e.ts';
import { IRREGULAR_VERBS } from './verbs.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const questions = (id: string, level: Level) => Array.from({ length: 400 }, (_, i) => generate(id, level, i + 1));
const find = (id: string, level: Level, part: string) => {
  const q = questions(id, level).find((x) => x.prompt.includes(part));
  if (!q) throw new Error(`question introuvable : ${part}`);
  return q;
};
const text = (q: Question, t: string) => check(q, { kind: 'text', text: t }).correct;
const accepts = (q: Question, ...answers: string[]) => {
  for (const a of answers) expect(text(q, a), `${q.prompt} → ${a}`).toBe(true);
};
const refuses = (q: Question, ...answers: string[]) => {
  for (const a of answers) expect(text(q, a), `${q.prompt} → ${a}`).toBe(false);
};
const expected = (q: Question) => {
  if (q.answer.kind !== 'cloze') throw new Error('texte à trous attendu');
  return q.answer.blanks.map((b) => (b.mode === 'list' ? b.options[b.correct]! : b.accepted[0]!));
};

describe('anglais 3e : la voix passive', () => {
  it('4 notions à 5 niveaux, sources, sens et mots en gras définis', () => {
    expect(CHAPTER.skills.map((s) => s.id)).toEqual([
      'a3-passif-present',
      'a3-passif-preterit',
      'a3-passif-by',
      'a3-passif-actif',
    ]);
    for (const skill of CHAPTER.skills) {
      expect(skillLevels(skill)).toBe(5);
      expect(skill.lesson.sources).toContain('anglais-college-2025');
      expect(sourceIssues(skill)).toEqual([]);
      expect(glossaryIssues({ skill, chapter: CHAPTER })).toEqual([]);
      expect(skill.sens?.length).toBeGreaterThan(0);
      expect(sensIssues(skill)).toEqual([]);
      for (const id of skill.lesson.sources ?? [])
        expect(
          FAITS.some((f) => f.sourceId === id),
          `${skill.id} ${id}`,
        ).toBe(true);
      for (const s of skill.sens ?? [])
        expect(
          FAITS.some((f) => f.sourceId === s.source && f.quote === s.citation),
          s.text,
        ).toBe(true);
    }
  });

  it('chaque fait cite une source du registre (domaine autorisé) et une citation non vide', () => {
    expect(new Set(FAITS.map((f) => f.id)).size).toBe(FAITS.length);
    for (const f of FAITS) {
      const src = getSource(f.sourceId);
      expect(src, f.id).toBeDefined();
      expect(isAllowedUrl(src!.url), f.id).toBe(true);
      expect(f.quote.trim().length, f.id).toBeGreaterThan(0);
    }
  });

  it('questions valides, niveaux distincts, au moins deux erreurs typiques', () => {
    for (const skill of CHAPTER.skills) {
      const byLevel = LEVELS.map((l) => questions(skill.id, l));
      for (const qs of byLevel) {
        expect(validateVariants(qs), skill.id).toEqual([]);
        expect(new Set(qs.map((q) => JSON.stringify([q.prompt, q.figure]))).size, skill.id).toBeGreaterThanOrEqual(6);
      }
      expect(new Set(byLevel.map((qs) => qs.map((q) => q.prompt).join('|'))).size, skill.id).toBe(5);
      const reasons = new Set(byLevel.flatMap((qs) => qs.flatMap((q) => q.traps.map((t) => t.why))));
      expect(reasons.size, skill.id).toBeGreaterThanOrEqual(2);
    }
  }, 120_000);

  it('aucun signalement de lisibilité', () => {
    for (const skill of CHAPTER.skills) expect(analyzeSkill(skill, CHAPTER).counts, skill.id).toEqual({});
  }, 60_000);

  it('niveau 5 : document de 4 trous, réponses attendues jugées justes', () => {
    for (const skill of CHAPTER.skills)
      for (const q of questions(skill.id, 5)) {
        expect(q.figure?.kind, skill.id).toBe('document');
        const answers = expected(q);
        expect(answers.length).toBe(4);
        expect(check(q, { kind: 'cloze', answers }).correct, q.prompt).toBe(true);
      }
  }, 60_000);

  it('formes : be selon la personne et le temps, contraction et négation', () => {
    expect(passiveForms('present', 'one', false, 'made')).toEqual(['is made', '’s made']);
    expect(passiveForms('present', 'many', true, 'sold')).toEqual(['are not sold', 'aren’t sold']);
    expect(passiveForms('present', 'I', true, 'taught')).toEqual(['am not taught', '’m not taught']);
    expect(passiveForms('past', 'many', false, 'found')).toEqual(['were found']);
    expect(passiveForms('past', 'one', true, 'repaired')).toEqual(['was not repaired', 'wasn’t repaired']);
  });

  it('participes : ceux du tableau cité pour les irréguliers, -ed ou -d sinon', () => {
    for (const v of IRREGULAR_VERBS) expect(verbForms(v.base).participle).toBe(v.participle);
    expect(verbForms('paint').participle).toBe('painted');
    expect(verbForms('invite').participle).toBe('invited');
  });

  it('présent : accord, participe, pas de forme active', () => {
    const fence = find('a3-passif-present', 3, '(verbe : paint)');
    accepts(fence, 'is painted', 'Is painted.', "'s painted");
    refuses(fence, 'are painted', 'was painted', 'is painting', 'paints', 'is paint');
    const sell = find('a3-passif-present', 4, 'These books');
    accepts(sell, 'are sold');
    refuses(sell, 'is sold', 'are selled', 'sell', '’re sold');
    const me = find('a3-passif-present', 4, '« I …');
    accepts(me, 'am taught', '’m taught');
    refuses(me, 'is taught', 'am teached');
  });

  it('prétérit : was ou were, participe irrégulier', () => {
    const photos = find('a3-passif-preterit', 4, '(verbe : take)');
    accepts(photos, 'were taken');
    refuses(photos, 'was taken', 'were took', 'are taken', 'were taked', 'took');
  });

  it('by : auteur et pronom complément', () => {
    const sister = find('a3-passif-by', 3, 'my sister');
    accepts(sister, 'by my sister', 'By my sister.');
    refuses(sister, 'my sister', 'from my sister', 'with my sister');
    const tom = find('a3-passif-by', 4, '(auteur : Tom)');
    accepts(tom, 'by him');
    refuses(tom, 'by he', 'by Tom', 'him');
  });

  it('actif ou passif : voix, temps et transformation', () => {
    const active = find('a3-passif-actif', 3, '« Tom … the fence');
    accepts(active, 'painted');
    refuses(active, 'was painted', 'was painting');
    const passive = find('a3-passif-actif', 3, '« The fence … by Tom');
    accepts(passive, 'was painted');
    refuses(passive, 'painted', 'is painted', 'were painted');
    const window = find('a3-passif-actif', 4, 'Tom broke the window');
    accepts(window, 'The window was broken by Tom.', 'the window was broken by tom');
    refuses(window, 'The window was broke by Tom', 'The window is broken by Tom', 'The window was broken');
    const news = find('a3-passif-actif', 4, 'Maya writes');
    accepts(news, 'The newsletter is written by Maya', 'The newsletter’s written by Maya.');
    refuses(news, 'The newsletter was written by Maya', 'The newsletter is wrote by Maya');
  });
});
