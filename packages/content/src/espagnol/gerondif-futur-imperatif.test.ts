import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { sensIssues } from '../sens.ts';
import { getSource, isAllowedUrl } from '../sources.ts';
import { skillLevels, type Level, type Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { CONJUGAISONS } from './conjugaisons.generated.ts';
import { PRESENT_4E } from './conjugaisons-4e.generated.ts';
import {
  ENCLISE,
  FAITS_GERONDIF_FUTUR_IMPERATIF,
  FUTUR_PROCHE,
  GERONDIO_IRREGULIER,
  GERONDIO_REGULIER,
  IMPERATIF_REGULIER,
  TU_IRREGULIER,
} from './gerondif-futur-imperatif-faits.ts';
import { GERONDIF_FUTUR_IMPERATIF_SKILLS as skills, gerundReg } from './gerondif-futur-imperatif.ts';
import { ESPAGNOL_CHAPTERS } from './index.ts';
import { PRESENT } from './present-irreguliers-faits.ts';
import { noAccent } from './present-reguliers.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const many = (id: string, level: Level, n = 200) => Array.from({ length: n }, (_, seed) => generate(id, level, seed));
const find = (id: string, level: Level, wanted: (q: Question) => boolean): Question => {
  const q = many(id, level, 600).find(wanted);
  if (!q) throw new Error(`question introuvable : ${id} niveau ${level}`);
  return q;
};
const typed = (q: Question, text: string) => check(q, { kind: 'text', text });
const cloze = (q: Question, ...answers: string[]) => check(q, { kind: 'cloze', answers });
const tables: Record<string, { present: Record<string, string> } | undefined> = { ...CONJUGAISONS, ...PRESENT_4E };

describe('espagnol 4e : gérondif, futur proche, impératif', () => {
  it('4 notions à 5 niveaux dans le chapitre, sources, sens et termes définis', () => {
    expect(skills.map((s) => [s.id, s.version])).toEqual([
      ['e4-estar-gerondio', 1],
      ['e4-ir-a-infinitivo', 1],
      ['e4-imperativo', 1],
      ['e4-enclisis', 1],
    ]);
    const chapter = ESPAGNOL_CHAPTERS.find((c) => c.id === 'e4-gerondif-futur-imperatif')!;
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
    for (const f of FAITS_GERONDIF_FUTUR_IMPERATIF) {
      const src = getSource(f.sourceId);
      expect(src, f.id).toBeDefined();
      expect(isAllowedUrl(src!.url), f.id).toBe(true);
      expect(cited.has(f.sourceId), f.id).toBe(true);
      expect(f.quote.trim().length, f.id).toBeGreaterThan(0);
    }
    expect(new Set(FAITS_GERONDIF_FUTUR_IMPERATIF.map((f) => f.id)).size).toBe(FAITS_GERONDIF_FUTUR_IMPERATIF.length);
  });

  it('gérondif : règle des modèles amar, temer, partir ; cas à part relevés dans le DPD', () => {
    expect(gerundReg('amar')).toBe('amando');
    expect(gerundReg('temer')).toBe('temiendo');
    expect(gerundReg('partir')).toBe('partiendo');
    expect(gerundReg('jugar')).toBe('jugando');
    for (const x of GERONDIO_REGULIER) expect(x.v.slice(-2)).toMatch(/ar|er|ir/);
    expect(GERONDIO_IRREGULIER.map((x) => [x.v, x.g])).toEqual([
      ['leer', 'leyendo'],
      ['decir', 'diciendo'],
      ['pedir', 'pidiendo'],
      ['dormir', 'durmiendo'],
      ['venir', 'viniendo'],
    ]);
    for (const x of GERONDIO_IRREGULIER) expect(x.g, x.v).not.toBe(gerundReg(x.v));
  });

  it('impératif : « tú » = « él » du présent pour les réguliers, « vosotros » = infinitif en -d', () => {
    for (const x of IMPERATIF_REGULIER) {
      expect(x.tu, x.v).toBe(tables[x.v]?.present.el);
      expect(x.vos, x.v).toBe(`${x.v.slice(0, -1)}d`);
    }
    // Cellules « imperativo » des modèles : formes à part de « tú », « vosotros » régulier.
    expect(TU_IRREGULIER.map((x) => [x.v, x.tu, x.vos])).toEqual([
      ['decir', 'di', 'decid'],
      ['hacer', 'haz', 'haced'],
      ['poner', 'pon', 'poned'],
      ['salir', 'sal', 'salid'],
      ['tener', 'ten', 'tened'],
      ['venir', 'ven', 'venid'],
    ]);
    for (const x of TU_IRREGULIER) {
      expect(x.vos, x.v).toBe(`${x.v.slice(0, -1)}d`);
      expect(x.tu, x.v).not.toBe(tables[x.v]?.present.el ?? PRESENT[x.v as keyof typeof PRESENT].el);
    }
  });

  it('futur proche : « ir » au présent conforme au dictionnaire', () => {
    expect(PRESENT.ir).toEqual({ yo: 'voy', tu: 'vas', el: 'va', nosotros: 'vamos', vosotros: 'vais', ellos: 'van' });
    expect(tables.ir?.present).toEqual(PRESENT.ir);
    for (const x of FUTUR_PROCHE) expect(x.v.slice(-2)).toMatch(/ar|er|ir/);
  });

  it('enclise : le résultat est la base + le pronom, avec tilde seulement si le mot devient une esdrújula', () => {
    const syllables = (w: string) =>
      (
        noAccent(w)
          .replace(/qu|gu(?=[ei])/g, 'k')
          .match(/[aeo][iu]?|[iu][aeo]?|[aeiou]/g) ?? []
      ).length;
    for (const e of ENCLISE) {
      expect(noAccent(e.result), e.result).toBe(`${e.base}${e.pron}`);
      const tilde = noAccent(e.result) !== e.result;
      // Impératif d'une syllabe : llano en -e ; infinitif : llano en -o/-a/-e ; imperatif et gérondif de 2 syllabes ou plus : esdrújula.
      const expected = e.kind === 'gerondif' || (e.kind === 'imperatif' && syllables(e.base) >= 2);
      expect(tilde, e.result).toBe(expected);
      if (e.kind === 'gerondif') expect(e.base, e.result).toMatch(/(ando|iendo|yendo)$/);
      if (e.kind === 'infinitif') expect(e.base, e.result).toMatch(/(ar|er|ir)$/);
    }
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

  it('gérondif : « cantando » est juste, « cantiendo » rappelle le groupe, « durmiendo » refuse « dormiendo »', () => {
    const q = find('e4-estar-gerondio', 3, (x) => x.prompt.includes('« cantar »'));
    expect(cloze(q, 'cantando').correct).toBe(true);
    expect(cloze(q, 'cantar').correct).toBe(false);
    const d = find('e4-estar-gerondio', 4, (x) => x.prompt.includes('(dormir)'));
    expect(typed(d, 'durmiendo').correct).toBe(true);
    expect(typed(d, 'dormiendo').why).toMatch(/à part/);
    const l = find('e4-estar-gerondio', 4, (x) => x.prompt.includes('(leer)'));
    expect(typed(l, 'leyendo.').correct).toBe(true);
    expect(typed(l, 'leer').why).toMatch(/infinitif/);
    const e = find('e4-estar-gerondio', 2, (x) => x.prompt.includes('« cantar »'));
    expect(e.answer.kind).toBe('choice');
  });

  it('futur proche : « vamos a cantar », sans « a » ou avec le gérondif refusés avec une explication', () => {
    const q = find('e4-ir-a-infinitivo', 4, (x) => x.prompt.includes('Clara y yo') && x.prompt.includes('« cantar »'));
    expect(typed(q, 'vamos a cantar').correct).toBe(true);
    expect(typed(q, 'vamos cantar').why).toMatch(/« a »/);
    expect(typed(q, 'vamos a cantando').why).toMatch(/infinitif/);
    expect(typed(q, 'van a cantar').why).toMatch(/van/);
    const c = find('e4-ir-a-infinitivo', 3, (x) => x.prompt.includes('Nous allons') && x.prompt.includes('a cantar'));
    expect(cloze(c, 'vamos').correct).toBe(true);
    expect(cloze(c, 'van').correct).toBe(false);
  });

  it('impératif : « escucha » pour un élève, « escuchad » pour la classe ; « haz » et « hacer »', () => {
    const t = find('e4-imperativo', 3, (x) => x.prompt.includes('(tú)') && x.prompt.includes('(escuchar)'));
    expect(cloze(t, 'escucha').correct).toBe(true);
    expect(cloze(t, 'escuchad').correct).toBe(false);
    const v = find('e4-imperativo', 3, (x) => x.prompt.includes('(vosotros)') && x.prompt.includes('(abrir)'));
    expect(cloze(v, 'abrid').correct).toBe(true);
    const h = find('e4-imperativo', 4, (x) => x.prompt.includes('(tú)') && x.prompt.includes('(hacer)'));
    expect(typed(h, 'haz').correct).toBe(true);
    expect(typed(h, 'hace').why).toMatch(/régulière/);
    expect(typed(h, 'hacer').why).toMatch(/infinitif/);
    const w = find('e4-imperativo', 4, (x) => x.prompt.includes('(vosotros)') && x.prompt.includes('(venir)'));
    expect(typed(w, 'venid').correct).toBe(true);
    expect(typed(w, 'ven').why).toMatch(/tú/);
  });

  it('enclise : « dime » en un mot, « ábrelo » avec sa tilde, « comiéndolo » toujours accentué', () => {
    const a = find('e4-enclisis', 3, (x) => x.prompt.includes('« di » + « me »'));
    expect(typed(a, 'dime').correct).toBe(true);
    expect(typed(a, 'di me').why).toMatch(/un seul mot/);
    expect(typed(a, 'di-me').why).toMatch(/trait d’union/);
    const b = find('e4-enclisis', 4, (x) => x.prompt.includes('« abre » + « lo »'));
    expect(typed(b, 'ábrelo').correct).toBe(true);
    expect(typed(b, 'abrelo').why).toMatch(/tilde/);
    const g = find('e4-enclisis', 4, (x) => x.prompt.includes('« comiendo » + « lo »'));
    expect(typed(g, 'comiéndolo').correct).toBe(true);
    expect(typed(g, 'comiendolo').correct).toBe(false);
  });

  it('niveau 5 : un document et une réponse en deux blancs', () => {
    for (const s of skills)
      for (const q of many(s.id, 5, 20)) {
        expect(q.figure?.kind, s.id).toBe('document');
        expect(q.answer.kind, s.id).toBe('cloze');
      }
    const q = find('e4-estar-gerondio', 5, (x) => x.prompt.includes('(leer)') && x.prompt.includes('(beber)'));
    expect(cloze(q, 'está leyendo', 'están bebiendo').correct).toBe(true);
    expect(cloze(q, 'está leyendo', 'está bebiendo').correct).toBe(false);
  });
});
