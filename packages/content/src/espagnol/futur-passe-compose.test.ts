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
import { FAITS_FUTUR_COMPOSE, FUTUR_IRREGULIERS, HABER, PARTICIPES } from './futur-passe-compose-faits.ts';
import { FUTUR_SKILLS } from './futur.ts';
import { ESPAGNOL_CHAPTERS } from './index.ts';
import { PASSE_COMPOSE_SKILLS } from './passe-compose.ts';
import { PERSONS } from './present-reguliers-faits.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const skills = [...FUTUR_SKILLS, ...PASSE_COMPOSE_SKILLS];
const many = (id: string, level: Level, n = 200) => Array.from({ length: n }, (_, seed) => generate(id, level, seed));
const find = (id: string, level: Level, wanted: (q: Question) => boolean): Question => {
  const q = many(id, level, 900).find(wanted);
  if (!q) throw new Error(`question introuvable : ${id} niveau ${level}`);
  return q;
};
const typed = (q: Question, text: string) => check(q, { kind: 'text', text });
const filled = (q: Question, ...answers: string[]) => check(q, { kind: 'cloze', answers });
const chapterOf = (id: string) => ESPAGNOL_CHAPTERS.find((c) => c.skills.some((s) => s.id === id))!;

describe('espagnol 3e : futur et passé composé', () => {
  it('6 notions à 5 niveaux, identifiants historiques conservés, sources, sens, glossaire, lisibilité', () => {
    expect(skills.map((s) => [s.id, s.version])).toEqual([
      ['e3-futur', 2],
      ['e3-futur-irreguliers', 1],
      ['e3-futur-emploi', 1],
      ['e3-preterito-perfecto', 2],
      ['e3-participes-irreguliers', 1],
      ['e3-perfecto-o-indefinido', 1],
    ]);
    for (const s of skills) {
      const chapter = chapterOf(s.id);
      expect(skillLevels(s)).toBe(5);
      expect(s.lesson.sources).toContain('cycle4-2020');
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
    for (const f of FAITS_FUTUR_COMPOSE) {
      const src = getSource(f.sourceId);
      expect(src, f.id).toBeDefined();
      expect(isAllowedUrl(src!.url), f.id).toBe(true);
      expect(cited.has(f.sourceId), f.id).toBe(true);
      expect(f.quote.trim().length, f.id).toBeGreaterThan(0);
    }
    expect(new Set(FAITS_FUTUR_COMPOSE.map((f) => f.id)).size).toBe(FAITS_FUTUR_COMPOSE.length);
  });

  it('formes : concordance avec le relevé RAE', () => {
    for (const { stem, forms } of Object.values(FUTUR_IRREGULIERS))
      for (const [i, end] of ['é', 'ás', 'á', 'emos', 'éis', 'án'].entries())
        expect(forms[PERSONS[i]!]).toBe(`${stem}${end}`);
    for (const p of PERSONS) expect(CONJUGAISONS.hablar.passeCompose[p]).toBe(`${HABER[p]} hablado`);
    for (const v of ['hacer', 'escribir', 'abrir', 'decir'] as const)
      expect(CONJUGAISONS[v].passeCompose.yo).toBe(`he ${PARTICIPES[v].participle}`);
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

  it('futur : accent exigé, infinitif entier, radicaux irréguliers', () => {
    const q = find('e3-futur', 4, (x) => x.prompt.includes('(cantar)') && x.prompt.includes('mi hermano'));
    expect(typed(q, 'cantará').correct).toBe(true);
    expect(typed(q, 'cantara').why).toMatch(/accent/);
    expect(typed(q, 'cantá').why).toMatch(/infinitif/);
    const p = find('e3-futur-irreguliers', 4, (x) => x.prompt.includes('(poner)') && x.prompt.includes('mi abuela'));
    expect(typed(p, 'pondrá').correct).toBe(true);
    expect(typed(p, 'ponerá').why).toMatch(/irrégulier/);
    expect(typed(p, 'ponrá').why).toMatch(/« d »/);
  });

  it('niveau 5 : messages à rapporter', () => {
    const tell = (x: Question) => x.prompt.includes('ce que dit Clara');
    expect(filled(find('e3-futur', 5, tell), 'cantará', 'comerá', 'escribirá').correct).toBe(true);
    expect(filled(find('e3-futur-irreguliers', 5, tell), 'hará', 'pondrá', 'tendrá').correct).toBe(true);
    expect(filled(find('e3-preterito-perfecto', 5, tell), 'ha cantado', 'ha comido', 'ha estado').correct).toBe(true);
    expect(filled(find('e3-participes-irreguliers', 5, tell), 'ha abierto', 'ha puesto', 'ha hecho').correct).toBe(
      true,
    );
    const time = find('e3-futur-emploi', 5, (x) => x.prompt.includes('en parlant de Clara'));
    expect(filled(time, 'cantó', 'estudia', 'bailará').correct).toBe(true);
    const past = find('e3-perfecto-o-indefinido', 5, (x) => x.prompt.includes('en parlant de Clara'));
    expect(filled(past, 'fue', 'ha estudiado').correct).toBe(true);
    expect(filled(past, 'ha ido', 'estudió').correct).toBe(false);
  });

  it('passé composé : deux mots, participe irrégulier', () => {
    const q = find('e3-preterito-perfecto', 4, (x) => x.prompt.includes('(comer)') && x.prompt.includes('mis padres'));
    expect(typed(q, 'han comido').correct).toBe(true);
    expect(typed(q, 'han comer').why).toMatch(/participe/);
    const i = find('e3-participes-irreguliers', 4, (x) => x.prompt.includes('(volver)') && x.prompt.includes('usted'));
    expect(typed(i, 'ha vuelto').correct).toBe(true);
    expect(typed(i, 'ha volvido').why).toMatch(/irrégulier/);
  });

  it('emploi : les mots de temps décident', () => {
    const today = find('e3-perfecto-o-indefinido', 3, (x) => x.prompt.includes('« Hoy yo … (cantar)'));
    expect(typed(today, 'he cantado').correct).toBe(true);
    expect(typed(today, 'canté').why).toMatch(/passé simple/);
    const later = find('e3-futur-emploi', 4, (x) => x.prompt.includes('« Mañana yo … (cantar)'));
    expect(typed(later, 'cantaré').correct).toBe(true);
    expect(typed(later, 'canto').why).toMatch(/présent/);
  });
});
