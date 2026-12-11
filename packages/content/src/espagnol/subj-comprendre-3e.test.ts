import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource, isAllowedUrl } from '../sources.ts';
import { skillLevels, type Level, type Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { FAITS_COMPRENDRE_3E } from './comprendre-3e-faits.ts';
import { CONJUGAISONS } from './conjugaisons.generated.ts';
import { SUBJ_IMPARFAIT } from './conjugaisons-subj.generated.ts';
import { ESPAGNOL_CHAPTERS } from './index.ts';
import { FAITS_SUBJ_IMPARFAIT } from './subj-imparfait-faits.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const many = (id: string, level: Level, n = 200) => Array.from({ length: n }, (_, seed) => generate(id, level, seed));
const typed = (q: Question, text: string) => check(q, { kind: 'text', text }).correct;

describe('espagnol 3e : subjonctif imparfait, écouter et comprendre', () => {
  const chapters = ['e3-subjonctif-imparfait', 'e3-ecouter-comprendre'].map((id) =>
    ESPAGNOL_CHAPTERS.find((c) => c.id === id)!,
  );
  const entries = chapters.flatMap((chapter) => chapter.skills.map((skill) => ({ chapter, skill })));

  it('6 notions à 5 niveaux : sources, sens, termes définis et explications lisibles', () => {
    expect(entries.map((e) => e.skill.id)).toEqual([
      'e3-subj-imparfait-formation',
      'e3-subj-imparfait-hypothese',
      'e3-subj-imparfait-reconnaitre',
      'e3-document-audio',
      'e3-opinion',
      'e3-reperes-culturels',
    ]);
    for (const { skill, chapter } of entries) {
      expect(chapter.grade).toBe('3e');
      expect(skillLevels(skill)).toBe(5);
      expect(sourceIssues(skill), skill.id).toEqual([]);
      expect(glossaryIssues({ skill, chapter }), skill.id).toEqual([]);
      expect(skill.sens?.length).toBeGreaterThan(0);
      expect(sensIssues(skill), skill.id).toEqual([]);
      const report = analyzeSkill(skill, chapter);
      expect({ counts: report.counts, words: report.words }, skill.id).toEqual({ counts: {}, words: [] });
    }
  });

  it('chaque fait cite une source institutionnelle avec une citation', () => {
    const facts = [...FAITS_SUBJ_IMPARFAIT, ...FAITS_COMPRENDRE_3E];
    expect(new Set(facts.map((f) => f.id)).size).toBe(facts.length);
    for (const f of facts) {
      const source = getSource(f.sourceId);
      expect(source, f.id).toBeDefined();
      expect(isAllowedUrl(source!.url), f.id).toBe(true);
      expect(f.quote.trim()).not.toBe('');
    }
  });

  it('les formes relevées suivent le passé simple « ellos » (la méthode des étapes est juste)', () => {
    const END = { yo: '', tu: 's', el: '', nosotros: 'mos', vosotros: 'is', ellos: 'n' } as const;
    const plain = (t: string) => t.normalize('NFD').replace(/́/g, '');
    for (const [verb, table] of Object.entries(SUBJ_IMPARFAIT)) {
      const stem = CONJUGAISONS[verb as keyof typeof SUBJ_IMPARFAIT].passeSimple.ellos.slice(0, -3);
      for (const [person, [ra, se]] of Object.entries(table as Record<string, readonly [string, string]>)) {
        const end = END[person as keyof typeof END];
        expect(plain(ra), verb).toBe(plain(`${stem}ra${end}`));
        expect(plain(se), verb).toBe(plain(`${stem}se${end}`));
      }
    }
  });

  it('5 niveaux valides sur 200 graines, variés, avec au moins deux erreurs expliquées', () => {
    for (const { skill } of entries) {
      const reasons = new Set<string>();
      for (const level of LEVELS) {
        const questions = many(skill.id, level);
        expect(validateVariants(questions), `${skill.id} niveau ${level}`).toEqual([]);
        expect(new Set(questions.map((q) => JSON.stringify([q.prompt, q.figure, q.answer]))).size).toBeGreaterThan(5);
        for (const q of questions) for (const t of q.traps) reasons.add(t.why);
      }
      expect(reasons.size, skill.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('saisie : les séries « -ra » et « -se » sont toutes deux acceptées, pas le conditionnel', () => {
    for (const q of many('e3-subj-imparfait-formation', 3)) {
      if (q.answer.kind !== 'text') throw new Error('saisie attendue');
      const [ra, , se] = q.answer.accepted;
      expect(typed(q, ra!) && typed(q, se!), q.prompt).toBe(true);
      expect(se, q.prompt).toMatch(/se|se(s|is|n|mos)/);
    }
  });

  it('« fuera » : ser et ir sont acceptés', () => {
    const found = many('e3-subj-imparfait-reconnaitre', 4).filter((q) => /« fu[eé]/.test(q.prompt));
    expect(found.length).toBeGreaterThan(0);
    for (const q of found) expect(typed(q, 'ser') && typed(q, 'ir') && typed(q, 'ser o ir')).toBe(true);
  });

  it('reconnaître niveau 5 : les verbes attendus sont dans le texte, dans l’ordre', () => {
    for (const q of many('e3-subj-imparfait-reconnaitre', 5)) {
      if (q.answer.kind !== 'cloze' || q.figure?.kind !== 'document') throw new Error('texte à trous attendu');
      const text = q.figure.lines.join(' ');
      const at = q.answer.blanks.map((b) => (b.mode === 'text' ? text.indexOf(` ${b.accepted[0]} `) : -1));
      expect(
        at.every((i) => i >= 0),
        text,
      ).toBe(true);
      expect(at).toEqual([...at].sort((a, b) => a - b));
    }
  });

  it('document sonore : l’ancienne information est refusée après la correction', () => {
    for (const q of many('e3-document-audio', 4)) {
      const trap = q.traps[0];
      if (!trap || !('text' in trap)) throw new Error('piège attendu');
      const old = trap.text;
      expect(typed(q, old), q.prompt).toBe(false);
      expect(q.audio).toBeUndefined();
    }
  });
});
