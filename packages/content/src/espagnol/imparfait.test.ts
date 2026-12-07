import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { sensIssues } from '../sens.ts';
import { getSource, isAllowedUrl } from '../sources.ts';
import { skillLevels, type Level, type Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { CONJUGAISONS } from './conjugaisons.generated.ts';
import {
  ENDINGS_IMP,
  FAITS_IMPARFAIT,
  IMPARFAIT,
  IMPARFAIT_RELEVE,
  IRREGULIERS,
  REGULIERS,
  VERBES,
  group,
  type Verb,
} from './imparfait-faits.ts';
import { ESPAGNOL_CHAPTERS } from './index.ts';
import { IMPARFAIT_SKILLS as skills } from './imparfait.ts';
import { PERSONS } from './present-reguliers-faits.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const many = (id: string, level: Level, n = 200) => Array.from({ length: n }, (_, seed) => generate(id, level, seed));
const find = (id: string, level: Level, wanted: (q: Question) => boolean): Question => {
  const q = many(id, level, 600).find(wanted);
  if (!q) throw new Error(`question introuvable : ${id} niveau ${level}`);
  return q;
};
const typed = (q: Question, text: string) => check(q, { kind: 'text', text });
const forms = (v: Verb) => PERSONS.map((p) => IMPARFAIT[v][p]);
const stem = (v: Verb) => v.slice(0, -2);

describe('espagnol 4e : l’imparfait', () => {
  it('3 notions à 5 niveaux dans le chapitre, sources, sens et termes définis', () => {
    expect(skills.map((s) => [s.id, s.version])).toEqual([
      ['e4-imparfait-terminaisons', 1],
      ['e4-imparfait-ir-ser-ver', 1],
      ['e4-imparfait-emploi', 1],
    ]);
    const chapter = ESPAGNOL_CHAPTERS.find((c) => c.id === 'e4-imparfait')!;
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
    for (const f of FAITS_IMPARFAIT) {
      const src = getSource(f.sourceId);
      expect(src, f.id).toBeDefined();
      expect(isAllowedUrl(src!.url), f.id).toBe(true);
      expect(cited.has(f.sourceId), f.id).toBe(true);
      expect(f.quote.trim().length, f.id).toBeGreaterThan(0);
    }
    expect(new Set(FAITS_IMPARFAIT.map((f) => f.id)).size).toBe(FAITS_IMPARFAIT.length);
  });

  it('les phrases d’exemple du Plan curricular sont citées telles quelles', () => {
    const quotes = FAITS_IMPARFAIT.map((f) => f.quote);
    for (const q of ['Mi madre era alta.', 'Iba todos los días al colegio.', 'Era invierno.', 'Eran las cinco.'])
      expect(quotes).toContain(q);
  });

  it('les formes du relevé suivent les terminaisons du programme et les tableaux du dictionnaire', () => {
    for (const v of REGULIERS)
      PERSONS.forEach((p, i) => expect(forms(v)[i], `${v} ${p}`).toBe(`${stem(v)}${ENDINGS_IMP[group(v)][p]}`));
    // ir : iba ; ser : era ; ver : veía (accent sur le í à toutes les personnes).
    PERSONS.forEach((p, i) => {
      const ar = ENDINGS_IMP.ar[p];
      expect(forms('ir')[i]).toBe(`${p === 'nosotros' ? 'í' : 'i'}${ar.replace(/^[aá]/, '')}`);
      expect(forms('ser')[i]).toBe(`${p === 'nosotros' ? 'ér' : 'er'}${ar.replace(/^[aá]b/, '')}`);
      expect(forms('ver')[i]).toBe(`ve${ENDINGS_IMP.er[p]}`);
    });
    expect(Object.keys(IMPARFAIT_RELEVE).sort()).toEqual([...REGULIERS, ...IRREGULIERS].sort());
    expect(Object.keys(VERBES).sort()).toEqual(Object.keys(IMPARFAIT_RELEVE).sort());
    // Le présent de ser et d’ir (propositions fausses) vient des tableaux déjà relevés.
    expect(CONJUGAISONS.ser.present.yo).toBe('soy');
    expect(CONJUGAISONS.ir.present.yo).toBe('voy');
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

  it('terminaisons : « cantaba » (-ar) et « comía » (-er), le mélange des familles est expliqué', () => {
    const q = find(
      'e4-imparfait-terminaisons',
      4,
      (x) => x.prompt.includes('(cantar)') && x.prompt.includes('Mi hermano'),
    );
    expect(typed(q, 'cantaba').correct).toBe(true);
    expect(typed(q, 'cantaba.').correct).toBe(true);
    expect(typed(q, 'cantía').why).toMatch(/-aba/);
    const c = find(
      'e4-imparfait-terminaisons',
      4,
      (x) => x.prompt.includes('(comer)') && x.prompt.includes('Clara y yo'),
    );
    expect(typed(c, 'comíamos').correct).toBe(true);
    expect(typed(c, 'comiamos').why).toMatch(/accent/);
    expect(typed(c, 'comábamos').why).toMatch(/-ía/);
  });

  it('ir, ser, ver : formes à part, modèle régulier expliqué', () => {
    const q = find('e4-imparfait-ir-ser-ver', 4, (x) => x.prompt.includes('(ir)') && x.prompt.includes('Clara y yo'));
    expect(typed(q, 'íbamos').correct).toBe(true);
    expect(typed(q, 'ibamos').why).toMatch(/accent/);
    expect(typed(q, 'íamos').why).toMatch(/irrégulier/);
    const v = find('e4-imparfait-ir-ser-ver', 4, (x) => x.prompt.includes('(ver)') && x.prompt.includes('Mi abuela'));
    expect(typed(v, 'veía').correct).toBe(true);
    expect(typed(v, 'vía').why).toMatch(/irrégulier/);
  });

  it('emploi : l’heure s’accorde (era / eran), nosotros prend son accent', () => {
    const one = find('e4-imparfait-emploi', 4, (x) => x.prompt.includes('la una'));
    expect(typed(one, 'era').correct).toBe(true);
    expect(typed(one, 'eran').why).toMatch(/singulier|un seul/);
    const five = find('e4-imparfait-emploi', 4, (x) => x.prompt.includes('las cinco'));
    expect(typed(five, 'eran').correct).toBe(true);
    expect(typed(five, 'era').why).toMatch(/pluriel/);
    const we = find('e4-imparfait-emploi', 4, (x) => x.prompt.includes('Mi hermano y yo'));
    expect(typed(we, 'éramos').correct).toBe(true);
    expect(typed(we, 'eramos').why).toMatch(/accent/);
  });

  it('emploi, niveau 5 : une seule ligne juste dans le document', () => {
    for (const q of many('e4-imparfait-emploi', 5, 40)) {
      expect(q.figure?.kind).toBe('document');
      expect(q.answer.kind).toBe('choice');
      expect(q.traps.length).toBe(3);
    }
  });

  it('conjugaison, niveau 5 : un document et une réécriture à la 3e personne', () => {
    for (const s of skills.slice(0, 2))
      for (const q of many(s.id, 5, 20)) {
        expect(q.figure?.kind, s.id).toBe('document');
        expect(q.answer.kind, s.id).toBe('cloze');
      }
  });
});
