import { describe, expect, it } from 'vitest';
import { generate, getChapter } from '../catalog.ts';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { validateVariants } from '../validate.ts';
import type { Level, Question } from '../types.ts';
import { BANQUES_CULTURE_5E, F5_CULTURE, FAITS_CULTURE_5E } from './culture-5e.ts';
import { BANQUES_LECTURE_5E, F5_LECTURE, FAITS_LECTURE_5E } from './lecture-5e.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const NOTIONS = [...F5_LECTURE, ...F5_CULTURE];
const banques = [...BANQUES_LECTURE_5E, ...BANQUES_CULTURE_5E];
const tirages = (id: string, level: Level) => Array.from({ length: 300 }, (_, seed) => generate(id, level, seed));
const lignes = (q: Question) => (q.figure?.kind === 'document' ? q.figure.lines : []);

describe('francais 5e — lire et comprendre, culture littéraire', () => {
  it('deux chapitres publiés, quatre notions chacun, à 5 niveaux avec un sens conforme', () => {
    expect(getChapter('f5-lecture')?.skills.map((s) => s.id)).toEqual([
      'f5-comprendre-recit',
      'f5-personnages-valeurs',
      'f5-poeme-images-sonorites',
      'f5-texte-theatral',
    ]);
    expect(getChapter('f5-culture-litteraire')?.skills.map((s) => s.id)).toEqual([
      'f5-destins-heros',
      'f5-voyage-poesie',
      'f5-theatre-societe',
      'f5-recits-plaire-instruire',
    ]);
    for (const s of NOTIONS) {
      expect(s.levels).toBe(5);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
    }
  });

  it('faits et notions citent le programme et le registre ; les termes en gras sont définis', () => {
    for (const f of [...FAITS_LECTURE_5E, ...FAITS_CULTURE_5E]) {
      expect(getSource(f.source), f.source).toBeDefined();
      expect(f.citation.trim().length, f.id).toBeGreaterThan(7);
    }
    for (const s of NOTIONS) {
      expect(s.lesson.sources).toContain('francais-cycle4-2026');
      for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
      for (const term of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(term, SUBJECT_GLOSSARIES.francais ?? []), term).toBe(true);
    }
  });

  it('questions valides aux 5 niveaux, niveaux distincts, au moins deux pièges expliqués', () => {
    for (const s of NOTIONS) {
      const enonces = new Set<string>();
      for (const level of LEVELS) {
        const qs = tirages(s.id, level);
        expect(validateVariants(qs), `${s.id} N${level}`).toEqual([]);
        for (const q of qs)
          if (q.answer.kind === 'choice' || q.answer.kind === 'text')
            expect(q.traps.length, q.prompt).toBeGreaterThanOrEqual(2);
        enonces.add(qs.map((q) => `${q.prompt} ${lignes(q).join(' ')}`).join('|'));
      }
      expect(enonces.size, s.id).toBe(5);
    }
  }, 60_000);

  it('aucun signalement du détecteur de lisibilité', () => {
    for (const id of ['f5-lecture', 'f5-culture-litteraire']) {
      const chapter = getChapter(id);
      if (!chapter) throw new Error('chapitre absent');
      for (const s of chapter.skills) {
        const report = analyzeSkill(s, chapter);
        expect({ id: s.id, counts: report.counts }).toEqual({ id: s.id, counts: {} });
      }
    }
  });

  it('formes par niveau : QCM à 3 puis 4 choix ou 3 paires, saisie, puis texte à quatre trous', () => {
    for (const s of NOTIONS) {
      for (const q of tirages(s.id, 1)) expect(q.answer.kind === 'choice' && q.answer.options.length, s.id).toBe(3);
      for (const q of tirages(s.id, 2)) {
        if (q.answer.kind === 'choice') expect(q.answer.options, q.prompt).toHaveLength(4);
        else expect(q.answer.kind === 'match' && q.answer.left.length, q.prompt).toBe(3);
      }
      for (const q of tirages(s.id, 3)) expect(q.answer.kind, s.id).toBe('text');
      for (const q of tirages(s.id, 4))
        if (q.answer.kind === 'match') expect(q.answer.left, s.id).toHaveLength(5);
        else expect(['text', 'order'], s.id).toContain(q.answer.kind);
      for (const q of tirages(s.id, 5)) expect(q.answer.kind === 'cloze' && q.answer.blanks.length, s.id).toBe(4);
    }
  }, 60_000);

  it('banques : assez de textes, réponses saisies présentes ou tirées de la question, colonnes distinctes', () => {
    for (const b of banques) {
      expect(b.decouvrir.length).toBeGreaterThanOrEqual(6);
      expect(b.ecrire.length).toBeGreaterThanOrEqual(6);
      expect(b.longs.length).toBeGreaterThanOrEqual(4);
      for (const pool of [b.paires, b.cinq]) expect(new Set(pool.map((p) => p[1])).size).toBe(pool.length);
      // Le mot à écrire d'un texte long se lit dans ce texte : une seule réponse possible.
      for (const l of b.longs)
        expect(l.lignes.join(' ').toLowerCase(), l.titre).toContain(l.saisie.accepted[0]?.toLowerCase());
    }
  });

  it('texte long : les autres trous ne soufflent jamais le mot à écrire', () => {
    for (const b of banques)
      for (const l of b.longs) {
        const trous = l.trous.flatMap((x) => [x.etiquette, x.bon, ...x.faux]);
        const textes = [...trous, l.saisie.etiquette, l.titre].join(' | ').toLowerCase();
        for (const mot of l.saisie.accepted) expect(textes, l.titre).not.toContain(mot.toLowerCase());
      }
  });

  it('les saisies acceptent les écritures sans accent et refusent les pièges', () => {
    for (const s of NOTIONS)
      for (const level of [3, 4] as const)
        for (const q of tirages(s.id, level)) {
          if (q.answer.kind !== 'text') continue;
          const juste = q.answer.accepted[0] ?? '';
          const nu = juste.normalize('NFD').replace(/\p{M}/gu, '');
          expect(check(q, { kind: 'text', text: nu }).correct, nu).toBe(true);
          for (const t of q.traps)
            if ('text' in t) expect(check(q, { kind: 'text', text: t.text }).correct, t.text).toBe(false);
        }
  }, 60_000);
});
