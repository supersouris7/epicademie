import { describe, expect, it } from 'vitest';
import { generate, getChapter } from '../catalog.ts';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { validateVariants } from '../validate.ts';
import type { Level } from '../types.ts';
import { BANQUES_CULTURE_3E, F3_CULTURE, FAITS_CULTURE_3E } from './culture-3e.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const tirages = (id: string, level: Level) => Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));

describe('francais 3e — culture littéraire', () => {
  it('quatre notions publiées, à 5 niveaux avec un sens conforme', () => {
    expect(getChapter('f3-culture-litteraire')?.skills.map((s) => s.id)).toEqual([
      'f3-recit-reel',
      'f3-amour-poesie',
      'f3-scene-cite',
      'f3-ecrivains-engages',
    ]);
    for (const s of F3_CULTURE) {
      expect(s.levels).toBe(5);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
    }
  });

  it('faits sourcés dans le registre ; les termes en gras sont définis', () => {
    for (const f of FAITS_CULTURE_3E) {
      expect(getSource(f.source), f.source).toBeDefined();
      expect(f.citation.trim().length, f.id).toBeGreaterThan(7);
    }
    for (const s of F3_CULTURE) {
      expect(s.lesson.sources).toContain('francais-cycle4-2026');
      for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
      for (const term of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(term, SUBJECT_GLOSSARIES.francais ?? []), term).toBe(true);
    }
  });

  it('questions valides, formes par niveau et au moins deux pièges expliqués', () => {
    for (const s of F3_CULTURE) {
      for (const level of LEVELS) {
        const qs = tirages(s.id, level);
        expect(validateVariants(qs), `${s.id} N${level}`).toEqual([]);
        for (const q of qs)
          if (q.answer.kind === 'choice' || q.answer.kind === 'text')
            expect(q.traps.length, q.prompt).toBeGreaterThanOrEqual(2);
      }
      for (const q of tirages(s.id, 1)) expect(q.answer.kind === 'choice' && q.answer.options.length).toBe(3);
      for (const q of tirages(s.id, 3)) expect(q.answer.kind).toBe('text');
      for (const q of tirages(s.id, 4))
        if (q.answer.kind === 'match') expect(q.answer.left).toHaveLength(5);
        else expect(q.answer.kind).toBe('text');
      for (const q of tirages(s.id, 5)) expect(q.answer.kind === 'cloze' && q.answer.blanks.length).toBe(4);
    }
  }, 60_000);

  it('aucun signalement du détecteur de lisibilité', () => {
    const chapter = getChapter('f3-culture-litteraire');
    if (!chapter) throw new Error('chapitre absent');
    for (const s of chapter.skills)
      expect({ id: s.id, counts: analyzeSkill(s, chapter).counts }).toEqual({ id: s.id, counts: {} });
  });

  it('texte long : le mot à écrire se lit dans le texte et aucun autre trou ne le souffle', () => {
    for (const b of BANQUES_CULTURE_3E)
      for (const l of b.longs) {
        const mot = l.saisie.accepted[0]?.toLowerCase() ?? '';
        expect(l.lignes.join(' ').toLowerCase(), l.titre).toContain(mot);
        const autres = [l.titre, l.saisie.etiquette, ...l.trous.flatMap((x) => [x.etiquette, x.bon, ...x.faux])];
        expect(autres.join(' | ').toLowerCase(), l.titre).not.toContain(mot);
      }
  });

  it('saisies : écritures justes acceptées sans accent, pièges refusés', () => {
    for (const s of F3_CULTURE)
      for (const level of [3, 4] as const)
        for (const q of tirages(s.id, level)) {
          if (q.answer.kind !== 'text') continue;
          const nu = (q.answer.accepted[0] ?? '').normalize('NFD').replace(/\p{M}/gu, '');
          expect(check(q, { kind: 'text', text: nu }).correct, nu).toBe(true);
          for (const trap of q.traps)
            if ('text' in trap) expect(check(q, { kind: 'text', text: trap.text }).correct, trap.text).toBe(false);
        }
  }, 60_000);
});
