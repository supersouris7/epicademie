import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource, isAllowedUrl } from '../sources.ts';
import { skillLevels, type Level, type Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { SUBJONCTIF } from './conjugaisons-3e.generated.ts';
import { FAITS_GROUPE_NOMINAL_3E } from './groupe-nominal-3e-faits.ts';
import { GROUPE_NOMINAL_3E_SKILLS } from './groupe-nominal-3e.ts';
import { ESPAGNOL_CHAPTERS } from './index.ts';
import { FAITS_SUBJONCTIF } from './subjonctif-faits.ts';
import { SUBJONCTIF_SKILLS } from './subjonctif.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const skills = [...SUBJONCTIF_SKILLS, ...GROUPE_NOMINAL_3E_SKILLS];
const many = (id: string, level: Level, n = 200) => Array.from({ length: n }, (_, seed) => generate(id, level, seed));
const find = (id: string, level: Level, wanted: (q: Question) => boolean): Question => {
  const q = many(id, level, 900).find(wanted);
  if (!q) throw new Error(`question introuvable : ${id} niveau ${level}`);
  return q;
};
const typed = (q: Question, text: string) => check(q, { kind: 'text', text });
const filled = (q: Question, ...answers: string[]) => check(q, { kind: 'cloze', answers });
const chapterOf = (id: string) => ESPAGNOL_CHAPTERS.find((c) => c.skills.some((s) => s.id === id))!;

describe('espagnol 3e : subjonctif présent et groupe nominal', () => {
  it('8 notions à 5 niveaux, sources, sens, glossaire, lisibilité', () => {
    expect(skills).toHaveLength(8);
    for (const s of skills) {
      const chapter = chapterOf(s.id);
      expect(skillLevels(s)).toBe(5);
      expect(s.lesson.sources).toContain('espagnol-college-2025');
      expect(sourceIssues(s), s.id).toEqual([]);
      expect(glossaryIssues({ skill: s, chapter }), s.id).toEqual([]);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
      const report = analyzeSkill(s, chapter);
      expect({ counts: report.counts, words: report.words }, s.id).toEqual({ counts: {}, words: [] });
    }
  });

  it('chaque fait cite une source du registre, citée par une notion, avec une citation', () => {
    const cited = new Set(skills.flatMap((s) => [...(s.lesson.sources ?? []), ...(s.sens ?? []).map((x) => x.source)]));
    const facts = [...FAITS_SUBJONCTIF, ...FAITS_GROUPE_NOMINAL_3E];
    for (const f of facts) {
      const src = getSource(f.sourceId);
      expect(src, f.id).toBeDefined();
      expect(isAllowedUrl(src!.url), f.id).toBe(true);
      expect(cited.has(f.sourceId), f.id).toBe(true);
      expect(f.quote.trim().length, f.id).toBeGreaterThan(0);
    }
    expect(new Set(facts.map((f) => f.id)).size).toBe(facts.length);
  });

  it('formes : les réguliers suivent le modèle (voyelle inversée)', () => {
    for (const v of ['hablar', 'cantar', 'bailar', 'comer', 'beber', 'vivir', 'abrir'] as const) {
      const end = v.endsWith('ar') ? 'e' : 'a';
      expect(SUBJONCTIF[v].yo).toBe(`${v.slice(0, -2)}${end}`);
      expect(SUBJONCTIF[v].tu).toBe(`${v.slice(0, -2)}${end}s`);
    }
  });

  it('5 niveaux valides sur 200 graines, avec au moins 2 pièges expliqués', () => {
    for (const s of skills) {
      const reasons = new Set<string>();
      for (const level of LEVELS) {
        const questions = many(s.id, level);
        expect(validateVariants(questions), `${s.id} niveau ${level}`).toEqual([]);
        for (const q of questions) for (const t of q.traps) reasons.add(t.why);
      }
      expect(reasons.size, s.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('formation : irréguliers, accent et forme trop régulière', () => {
    const q = find('e3-subjonctif-formation', 4, (x) => x.prompt.includes('(tener)') && x.prompt.includes('mi abuela'));
    expect(typed(q, 'tenga').correct).toBe(true);
    expect(typed(q, 'tena').why).toMatch(/modèle/);
    const wish = find('e3-subjonctif-formation', 5, (x) => x.prompt.includes('en parlant de Clara'));
    expect(filled(wish, 'tenga', 'haga', 'vaya').correct).toBe(true);
  });

  it('souhait et défense : ordre rapporté et impératif négatif', () => {
    const order = find('e3-subjonctif-souhait', 4, (x) => x.prompt.includes('« Ven '));
    expect(typed(order, 'vengas').correct).toBe(true);
    expect(typed(order, 'ven').why).toMatch(/impératif/);
    const ban = find('e3-subjonctif-defense', 4, (x) => x.prompt.includes('« ¡Haz ruido!'));
    expect(filled(ban, 'hagas').correct).toBe(true);
    expect(filled(ban, 'haz').correct).toBe(false);
  });

  it('emplois : habitude à l’indicatif, avenir au subjonctif', () => {
    const q = find(
      'e3-subjonctif-emplois',
      5,
      (x) => x.figure?.kind === 'document' && x.figure.title!.includes('Clara'),
    );
    expect(filled(q, 'trabajo', 'coma', 'vengas').correct).toBe(true);
    expect(filled(q, 'trabaje', 'como', 'vienes').correct).toBe(false);
  });

  it('groupe nominal : diminutifs, mot commun et lo + adjectif', () => {
    const d = find('e3-diminutifs', 4, (x) => x.prompt.includes('« pan »'));
    expect(typed(d, 'panecillo').correct).toBe(true);
    expect(typed(d, 'panillo').correct).toBe(false);
    const m = find('e3-mots-polysemiques', 4, (x) => x.prompt.includes('Me duele'));
    expect(typed(m, 'muñeca').correct).toBe(true);
    const lo = find('e3-lo-adjectif', 4, (x) => x.prompt.includes('de las vacaciones'));
    expect(typed(lo, 'Lo mejor').correct).toBe(true);
    expect(typed(lo, 'las mejores').why).toMatch(/idée/);
  });

  it('lo niveau 4 : adjectif espagnol donné, sauf mejor et peor dits dans les étapes', () => {
    for (const q of many('e3-lo-adjectif', 4)) {
      const answer = /\*\*lo (\S+?)\*\*/.exec(q.steps.join(' '))![1]!;
      if (answer === 'mejor' || answer === 'peor') expect(q.steps[0]).toContain(`se dit « ${answer} »`);
      else expect(q.prompt).toContain(`avec l’adjectif « ${answer} »`);
    }
  });

  it('lo niveau 5 : adjectif accordé à reprendre dans le texte, jamais donné tel quel', () => {
    const q = find('e3-lo-adjectif', 5, (x) => x.prompt.includes('Clara'));
    expect(filled(q, 'lo bonito', 'lo malo').correct).toBe(true);
    expect(filled(q, 'lo bonitos', 'lo malas').correct).toBe(false);
    for (const x of many('e3-lo-adjectif', 5)) {
      expect(x.answer.kind === 'cloze' && x.answer.parts.join(' ')).not.toContain('(');
    }
  });

  it('diminutifs niveau 5 : chaque texte demande une forme du niveau 4', () => {
    const special = /solecito|corazoncito|mujercita|arbolillo|panecillo/;
    for (const q of many('e3-diminutifs', 5)) expect(q.steps.join(' ')).toMatch(special);
    const q = find('e3-diminutifs', 5, (x) => x.prompt.includes('Clara'));
    expect(filled(q, 'gatito', 'solecito', 'abuelita').correct).toBe(true);
    expect(filled(q, 'gatito', 'solito', 'abuelita').correct).toBe(false);
  });

  it('mots polysémiques niveau 5 : mot commun à saisir, sans liste de choix', () => {
    for (const q of many('e3-mots-polysemiques', 5)) expect(q.answer.kind).toBe('text');
    const q = find(
      'e3-mots-polysemiques',
      5,
      (x) => x.figure?.kind === 'document' && x.figure.lines.join(' ').includes('Me duele'),
    );
    expect(typed(q, 'muñeca').correct).toBe(true);
    expect(typed(q, 'piso').correct).toBe(false);
  });
});
