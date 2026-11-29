import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { sensIssues } from '../sens.ts';
import { getSource, isAllowedUrl } from '../sources.ts';
import { skillLevels, type Level, type Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { FAITS } from './hypothese-3e-faits.ts';
import {
  BEFORE_PLAIN,
  BEFORE_TRICKY,
  ENGLISH_HYPOTHESIS_3E_CHAPTER as CHAPTER,
  HYPOTHESIS_VERBS,
  forms,
  wishForms,
} from './hypothese-3e.ts';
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

describe('anglais 3e : hypothèse et regret', () => {
  it('4 notions à 5 niveaux, sources, sens et mots en gras définis', () => {
    expect(CHAPTER.skills.map((s) => s.id)).toEqual([
      'a3-if-present',
      'a3-if-preterit',
      'a3-wish-preterit',
      'a3-wish-past-perfect',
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

  it('les prétérits et participes irréguliers suivent le tableau du British Council', () => {
    for (const v of HYPOTHESIS_VERBS) {
      const row = IRREGULAR_VERBS.find((x) => x.base === v.base);
      if (!row) continue;
      expect(row.past, v.base).toContain(v.past);
      expect(v.participle, v.base).toBe(row.participle);
    }
    for (const w of [...BEFORE_PLAIN, ...BEFORE_TRICKY])
      expect(
        HYPOTHESIS_VERBS.some((v) => v.base === w.base),
        w.base,
      ).toBe(true);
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

  it('niveau 5 : document de 4 trous, réponse attendue jugée juste', () => {
    for (const skill of CHAPTER.skills)
      for (const q of questions(skill.id, 5)) {
        expect(q.figure?.kind, skill.id).toBe('document');
        const answers = expected(q);
        expect(answers.length).toBe(4);
        expect(check(q, { kind: 'cloze', answers }).correct, q.prompt).toBe(true);
      }
  }, 60_000);

  it('formes : will et would contractés, were et was, négations', () => {
    const no = { who: 'we', base: 'play', rest: '', neg: true };
    expect(forms('first', 'result', no)).toEqual(['won’t play', 'will not play', '’ll not play']);
    expect(forms('second', 'cond', { who: 'I', base: 'be', rest: '', neg: false })).toEqual(['were', 'was']);
    expect(forms('second', 'cond', { who: 'we', base: 'be', rest: '', neg: false })).toEqual(['were']);
    expect(wishForms('before', { who: 'I', base: 'eat', neg: true })).toEqual([
      'hadn’t eaten',
      'had not eaten',
      '’d not eaten',
    ]);
    expect(wishForms('now', { who: 'she', base: 'have to', neg: true })).toEqual(['didn’t have to', 'did not have to']);
  });

  it('if + présent : jamais will après if, accord à la 3e personne', () => {
    const rain = find('a3-if-present', 3, '« If it … tomorrow');
    accepts(rain, 'rains', 'rains.');
    refuses(rain, 'will rain', 'rain', 'rained');
    const stay = find('a3-if-present', 3, 'we … at home');
    accepts(stay, 'will stay', '’ll stay', "'ll stay");
    refuses(stay, 'would stay', 'stay', 'will to stay');
    const hurry = find('a3-if-present', 4, '(verbe : not hurry)');
    accepts(hurry, 'doesn’t hurry', 'does not hurry');
    refuses(hurry, 'don’t hurry', 'won’t hurry', 'didn’t hurry');
  });

  it('if + prétérit : would dans la conséquence, were ou was', () => {
    const you = find('a3-if-preterit', 4, '(verbe : be)');
    accepts(you, 'were', 'was');
    refuses(you, 'am', 'would be');
    const garden = find('a3-if-preterit', 3, 'we … a dog');
    accepts(garden, 'would adopt', '’d adopt');
    refuses(garden, 'will adopt', 'adopted');
  });

  it('wish : le verbe recule au prétérit, ni présent ni will', () => {
    const dog = find('a3-wish-preterit', 3, '« I don’t have a dog. »');
    accepts(dog, 'had');
    refuses(dog, 'have', 'will have', 'had had', 'didn’t have');
    const shy = find('a3-wish-preterit', 4, '« He is shy. »');
    accepts(shy, 'were', 'was');
    refuses(shy, 'is', 'would be');
    const rain = find('a3-wish-preterit', 4, '« It rains all the time here. »');
    accepts(rain, 'didn’t rain', 'did not rain');
    refuses(rain, 'doesn’t rain', 'wouldn’t rain');
  });

  it('wish passé : had + participe passé, contraction acceptée', () => {
    const coach = find('a3-wish-past-perfect', 3, 'my coach');
    accepts(coach, 'had listened', '’d listened', 'had listened.');
    refuses(coach, 'listened', 'have listened', 'had listen', 'would have listened');
    const cake = find('a3-wish-past-perfect', 4, 'too much cake');
    accepts(cake, 'hadn’t eaten', 'had not eaten');
    refuses(cake, 'hadn’t ate', 'didn’t eat', 'had eaten');
  });

  it('regret, niveau 5 : présent au prétérit, passé au past perfect', () => {
    for (const q of questions('a3-wish-past-perfect', 5)) {
      const answers = expected(q);
      expect(
        answers.filter((a) => a.startsWith('had ') || a.startsWith('hadn’t ')).length,
        q.prompt,
      ).toBeGreaterThanOrEqual(2);
    }
  });
});
