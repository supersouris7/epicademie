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
import { ESPAGNOL_CHAPTERS } from './index.ts';
import { FAITS_PRESENT_IRREGULIERS, PRESENT, PRESENT_RELEVE, VERBES, type Verb } from './present-irreguliers-faits.ts';
import { PRESENT_IRREGULIERS_SKILLS as skills } from './present-irreguliers.ts';
import { ENDINGS, PERSONS } from './present-reguliers-faits.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const many = (id: string, level: Level, n = 200) => Array.from({ length: n }, (_, seed) => generate(id, level, seed));
const find = (id: string, level: Level, wanted: (q: Question) => boolean): Question => {
  const q = many(id, level, 600).find(wanted);
  if (!q) throw new Error(`question introuvable : ${id} niveau ${level}`);
  return q;
};
const typed = (q: Question, text: string) => check(q, { kind: 'text', text });
const cloze = (q: Question, text: string) => check(q, { kind: 'cloze', answers: [text] });
const forms = (v: Verb) => PERSONS.map((p) => PRESENT[v][p]);
const stem = (v: Verb) => v.slice(0, -2);
const end = (v: Verb, p: (typeof PERSONS)[number]) => ENDINGS[v.slice(-2) as 'ar' | 'er' | 'ir'][p];

describe('espagnol 4e : présent irrégulier', () => {
  it('5 notions à 5 niveaux dans le chapitre, identifiant historique conservé, sources, sens et termes définis', () => {
    expect(skills.map((s) => [s.id, s.version])).toEqual([
      ['e4-present-diphtongue', 1],
      ['e4-present-alternance', 1],
      ['e4-present-irreguliers', 2],
      ['e4-present-zco', 1],
      ['e4-present-orthographe', 1],
    ]);
    const chapter = ESPAGNOL_CHAPTERS.find((c) => c.id === 'e4-irreguliers')!;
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
    for (const f of FAITS_PRESENT_IRREGULIERS) {
      const src = getSource(f.sourceId);
      expect(src, f.id).toBeDefined();
      expect(isAllowedUrl(src!.url), f.id).toBe(true);
      expect(cited.has(f.sourceId), f.id).toBe(true);
      expect(f.quote.trim().length, f.id).toBeGreaterThan(0);
    }
    expect(new Set(FAITS_PRESENT_IRREGULIERS.map((f) => f.id)).size).toBe(FAITS_PRESENT_IRREGULIERS.length);
  });

  it('les formes du relevé concordent avec les tableaux du dictionnaire (relevés du 20/11 et du 06/12/2026)', () => {
    const rae: Record<string, { present: Record<string, string> } | undefined> = { ...CONJUGAISONS, ...PRESENT_4E };
    for (const v of Object.keys(VERBES) as Verb[]) {
      const table = rae[v]?.present;
      expect(table, v).toBeDefined();
      expect(PERSONS.map((p) => table?.[p] ?? '').join(' '), v).toBe(PRESENT_RELEVE[v]);
    }
  });

  it('les formes suivent la règle enseignée', () => {
    // Diphtongue : yo, tú, él, ellos changent la voyelle du radical ; nosotros et vosotros gardent le radical.
    const changed = { poder: 'pued', volver: 'vuelv', empezar: 'empiez' } as const;
    for (const v of ['poder', 'volver', 'empezar'] as const)
      PERSONS.forEach((p, i) =>
        expect(forms(v)[i], `${v} ${p}`).toBe(
          `${['nosotros', 'vosotros'].includes(p) ? stem(v) : changed[v]}${end(v, p)}`,
        ),
      );
    // Alternance : e → i aux mêmes personnes ; « decir » a un yo à part.
    for (const [v, alt] of [
      ['decir', 'dic'],
      ['repetir', 'repit'],
    ] as const)
      PERSONS.forEach((p, i) => {
        const expected =
          v === 'decir' && p === 'yo' ? 'digo' : `${['nosotros', 'vosotros'].includes(p) ? stem(v) : alt}${end(v, p)}`;
        expect(forms(v)[i], `${v} ${p}`).toBe(expected);
      });
    // Verbes en -zco : seul yo est irrégulier.
    for (const v of ['reconocer', 'conocer', 'ofrecer', 'agradecer'] as const)
      PERSONS.forEach((p, i) =>
        expect(forms(v)[i], `${v} ${p}`).toBe(p === 'yo' ? `${stem(v).slice(0, -1)}zco` : `${stem(v)}${end(v, p)}`),
      );
    // Coger : j devant o, g devant e.
    PERSONS.forEach((p, i) => expect(forms('coger')[i]).toBe(p === 'yo' ? 'cojo' : `cog${end('coger', p)}`));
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

  it('diphtongue : « puedo » est juste, « podo » rappelle la diphtongue, « puedemos » rappelle que nosotros ne change pas', () => {
    const yo = find('e4-present-diphtongue', 4, (x) => x.prompt.includes('(poder)') && x.prompt.includes('Clara y yo'));
    expect(typed(yo, 'podemos').correct).toBe(true);
    expect(typed(yo, 'puedemos').why).toMatch(/ne change pas/);
    const mi = find('e4-present-diphtongue', 4, (x) => x.prompt.includes('(poder)') && x.prompt.includes('Mi hermano'));
    expect(typed(mi, 'puede.').correct).toBe(true);
    expect(typed(mi, 'pode').why).toMatch(/diphtongue/);
  });

  it('alternance : « digo » (et non « dico ») est expliqué, vosotros garde le « e »', () => {
    const q = find(
      'e4-present-alternance',
      2,
      (x) => x.prompt.includes('« decir »') && x.prompt.includes('« Yo …') && x.answer.kind === 'choice',
    );
    const options = q.answer.kind === 'choice' ? q.answer.options : [];
    const dico = options.indexOf('dico');
    if (dico >= 0) expect(q.traps.find((t) => 'option' in t && t.option === dico)?.why).toMatch(/cas à part/);
    const v = find(
      'e4-present-alternance',
      4,
      (x) => x.prompt.includes('(repetir)') && x.prompt.includes('tú y Gonzalo'),
    );
    expect(typed(v, 'repetís').correct).toBe(true);
    expect(typed(v, 'repitís').why).toMatch(/ne change pas/);
    const d = find('e4-present-alternance', 4, (x) => x.prompt.includes('(decir)') && x.prompt.includes('Mi hermano'));
    expect(typed(d, 'dice').correct).toBe(true);
    expect(typed(d, 'dece').why).toMatch(/alternance/);
  });

  it('irréguliers : « tiene » est juste, « tenge » rappelle que le g n’existe qu’avec yo', () => {
    const t = find('e4-present-irreguliers', 4, (x) => x.prompt.includes('(tener)') && x.prompt.includes('Mi hermano'));
    expect(typed(t, 'tiene').correct).toBe(true);
    expect(typed(t, 'tenge').why).toMatch(/yo/);
    const s = find('e4-present-irreguliers', 3, (x) => x.prompt.includes('« saber »') && x.answer.kind === 'cloze');
    const yo = many('e4-present-irreguliers', 3, 600).find(
      (x) => x.prompt.includes('« saber »') && x.answer.kind === 'cloze' && x.steps.at(-1)?.includes('**sé**'),
    );
    expect(s.answer.kind).toBe('cloze');
    expect(cloze(yo!, 'sé').correct).toBe(true);
    expect(cloze(yo!, 'se').correct).toBe(false);
  });

  it('-zco : « conozco » seulement avec yo ; coger : « cojo » devant o, « coges » devant e', () => {
    const q = find('e4-present-zco', 4, (x) => x.prompt.includes('(conocer)') && x.prompt.includes('Mi hermano'));
    expect(typed(q, 'conoce').correct).toBe(true);
    expect(typed(q, 'conozce').why).toMatch(/yo/);
    const c = find('e4-present-orthographe', 4, (x) => x.prompt.includes('Javier y yo'));
    expect(typed(c, 'cogemos').correct).toBe(true);
    expect(typed(c, 'cojemos').why).toMatch(/g/);
  });

  it('niveau 5 : un document et une réécriture à la 3e personne', () => {
    for (const s of skills)
      for (const q of many(s.id, 5, 20)) {
        expect(q.figure?.kind, s.id).toBe('document');
        expect(q.answer.kind, s.id).toBe('cloze');
      }
  });
});
