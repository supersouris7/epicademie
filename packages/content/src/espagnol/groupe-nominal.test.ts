import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { getSource, isAllowedUrl } from '../sources.ts';
import { skillLevels, type Level, type Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { ESPAGNOL_CHAPTERS } from './index.ts';
import { FAITS_GROUPE_NOMINAL } from './groupe-nominal-faits.ts';
import { GROUPE_NOMINAL_SKILLS as skills } from './groupe-nominal.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const many = (id: string, level: Level, n = 200) => Array.from({ length: n }, (_, seed) => generate(id, level, seed));
const find = (id: string, level: Level, wanted: string): Question => {
  const q = many(id, level, 600).find((x) => x.prompt.includes(wanted));
  if (!q) throw new Error(`question introuvable : ${id} niveau ${level} « ${wanted} »`);
  return q;
};
const typed = (q: Question, text: string) => check(q, { kind: 'text', text });

describe('espagnol 5e : le groupe nominal', () => {
  it('5 notions à 5 niveaux dans le chapitre, avec sources, sens et termes définis', () => {
    expect(skills.map((s) => s.id)).toEqual([
      'e5-genre-nombre',
      'e5-articles',
      'e5-possessifs',
      'e5-demonstratifs',
      'e5-pays-sans-article',
    ]);
    const chapter = ESPAGNOL_CHAPTERS.find((c) => c.id === 'e5-groupe-nominal')!;
    expect(chapter.skills).toEqual(skills);
    for (const s of skills) {
      expect(skillLevels(s)).toBe(5);
      expect(s.lesson.sources).toContain('espagnol-college-2025');
      expect(s.sens?.length).toBeGreaterThan(0);
      expect(sourceIssues(s)).toEqual([]);
      expect(glossaryIssues({ skill: s, chapter })).toEqual([]);
    }
  });

  it('chaque fait cite une source du registre (domaine autorisé) avec une citation', () => {
    for (const f of FAITS_GROUPE_NOMINAL) {
      const src = getSource(f.sourceId);
      expect(src, f.id).toBeDefined();
      expect(isAllowedUrl(src!.url), f.id).toBe(true);
      expect(f.quote.trim().length, f.id).toBeGreaterThan(0);
    }
    expect(new Set(FAITS_GROUPE_NOMINAL.map((f) => f.id)).size).toBe(FAITS_GROUPE_NOMINAL.length);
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

  it('chaque niveau propose au moins 6 questions différentes', () => {
    for (const s of skills)
      for (const level of LEVELS)
        expect(
          new Set(many(s.id, level, 100).map((q) => q.prompt)).size,
          `${s.id} niveau ${level}`,
        ).toBeGreaterThanOrEqual(6);
  });

  it('genre et nombre : les cas à particularité sont expliqués', () => {
    const lapiz = find('e5-genre-nombre', 4, 'pluriel de « lápiz »');
    expect(typed(lapiz, 'lápices').correct).toBe(true);
    expect(typed(lapiz, 'lapices').correct).toBe(true);
    expect(typed(lapiz, 'lápizes').why).toMatch(/z/);
    const mano = find('e5-genre-nombre', 4, '« … mano »');
    expect(typed(mano, 'la').correct).toBe(true);
    expect(typed(mano, 'el').why).toMatch(/féminin/);
    const pianista = find('e5-genre-nombre', 4, 'Es Inés');
    expect(typed(pianista, 'la').correct).toBe(true);
    expect(typed(pianista, 'el').correct).toBe(false);
  });

  it('articles : le 2e mot reprend une chose déjà citée avec l’article défini', () => {
    const q = find('e5-articles', 4, 'Tengo … perro');
    if (q.answer.kind !== 'cloze') throw new Error('texte à trous attendu');
    expect(check(q, { kind: 'cloze', answers: ['un', 'El'] }).correct).toBe(true);
    expect(check(q, { kind: 'cloze', answers: ['el', 'el'] }).correct).toBe(false);
  });

  it('possessifs : « tu » sans accent, qui parle et à qui', () => {
    const q = find('e5-possessifs', 4, 'de ce qui est à');
    const good = q.answer.kind === 'text' ? (q.answer.accepted[0] ?? '') : '';
    expect(['mi', 'mis', 'tu', 'tus']).toContain(good);
    expect(typed(q, good).correct).toBe(true);
    expect(typed(q, good.startsWith('t') ? 'tú' : 'mí').correct).toBe(false);
  });

  it('démonstratifs : le genre difficile est expliqué', () => {
    const q = find('e5-demonstratifs', 4, '« … problema »');
    expect(typed(q, 'este').correct).toBe(true);
    expect(typed(q, 'esta').why).toBeTruthy();
  });

  it('pays : pas d’article, sauf les exceptions du texte officiel', () => {
    const q = find('e5-pays-sans-article', 4, 'le Salvador');
    expect(typed(q, 'El Salvador').correct).toBe(true);
    expect(typed(q, 'Salvador').correct).toBe(false);
    const canaries = find('e5-pays-sans-article', 4, 'les îles Canaries');
    expect(typed(canaries, 'las islas Canarias').correct).toBe(true);
    const e = find('e5-pays-sans-article', 3, '(l’Espagne)');
    expect(typed(e, 'España').correct).toBe(true);
    expect(typed(e, 'la España').why).toMatch(/article/);
  });

  it('niveau 5 : un document et trois phrases à compléter, qui ne recopient pas le document', () => {
    for (const s of skills)
      for (const q of many(s.id, 5, 60)) {
        expect(q.answer.kind, s.id).toBe('cloze');
        expect(q.figure?.kind, s.id).toBe('document');
        if (q.answer.kind !== 'cloze' || q.figure?.kind !== 'document') continue;
        const { parts, blanks } = q.answer;
        expect(blanks, s.id).toHaveLength(3);
        const text = q.figure.lines.join(' ').toLowerCase();
        blanks.forEach((b, i) => {
          if (b.mode !== 'text') return;
          const before = (parts[i] ?? '').trim().split(' ').slice(-2).join(' ');
          const after = (parts[i + 1] ?? '').trim().split(' ')[0] ?? '';
          const copied = `${before} ${b.accepted[0]} ${after}`.toLowerCase();
          expect(text, `${s.id} : ${copied}`).not.toContain(copied);
        });
      }
  });
});
