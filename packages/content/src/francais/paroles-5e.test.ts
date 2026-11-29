import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { memoIssues, questionIssues } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { validateVariants } from '../validate.ts';
import type { Level, Question, Skill } from '../types.ts';
import { F5_FORMES } from './formes-5e.ts';
import { FAITS_FORMES_5E, compose5, forme5 } from './formes-5e.donnees.ts';
import { F5_PAROLES } from './paroles-5e.ts';
import { DIALOGUES, FAITS_PAROLES_5E, MOTS, PIEGEES, REPLIQUES } from './paroles-5e.donnees.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const tirages = (id: string, level: Level) => Array.from({ length: 120 }, (_, seed) => generate(id, level, seed));
const juste = (q: Question) => {
  const a = q.answer;
  if (a.kind === 'cloze')
    return check(q, {
      kind: 'cloze',
      answers: a.blanks.map((b) => (b.mode === 'list' ? (b.options[b.correct] ?? '') : (b.accepted[0] ?? ''))),
    }).correct;
  return true;
};

const controles = (skills: readonly Skill[]) => {
  it.each(skills.map((s) => [s.id, s] as const))('%s : valide, distincte aux 5 niveaux, lisible', (id, skill) => {
    expect(skill.levels).toBe(5);
    expect(sensIssues(skill)).toEqual([]);
    expect(skill.sens?.length).toBeGreaterThan(0);
    expect(memoIssues(skill, '5e')).toEqual([]);
    for (const source of skill.lesson.sources ?? []) expect(getSource(source), source).toBeDefined();
    for (const term of skill.lesson.memo.flatMap(boldTerms))
      expect(isDefined(term, SUBJECT_GLOSSARIES.francais ?? []), term).toBe(true);
    const enonces = new Set<string>();
    let pieges = 0;
    for (const level of LEVELS) {
      const qs = tirages(id, level);
      expect(validateVariants(qs), `N${level}`).toEqual([]);
      expect(new Set(qs.map((q) => JSON.stringify([q.prompt, q.figure, q.answer]))).size, `N${level}`).toBeGreaterThan(
        5,
      );
      enonces.add(qs.map((q) => JSON.stringify([q.prompt, q.answer])).join('|'));
      pieges = Math.max(pieges, ...qs.map((q) => q.traps.length));
      for (const q of qs) {
        expect(JSON.stringify(q)).not.toContain('undefined');
        expect(juste(q), q.prompt).toBe(true);
        expect(questionIssues(q, '5e'), `N${level} ${q.prompt} ${q.hint} ${q.steps.join(' / ')}`).toEqual([]);
      }
    }
    expect(enonces.size).toBe(5);
    expect(pieges).toBeGreaterThanOrEqual(2);
  });
};

describe('francais 5e — paroles rapportées et registres', () => {
  it('le chapitre compte les quatre notions', () => {
    expect(F5_PAROLES.map((s) => s.id)).toEqual([
      'f5-discours-direct-indirect',
      'f5-ponctuation-dialogue',
      'f5-registres-langue',
      'f5-oral-ecrit',
    ]);
  });

  it('chaque fait porte une source du registre et une citation', () => {
    for (const f of [...FAITS_PAROLES_5E, ...FAITS_FORMES_5E]) {
      expect(getSource(f.source), f.id).toBeDefined();
      expect(f.citation.trim().length, f.id).toBeGreaterThan(7);
    }
    expect(new Set(FAITS_PAROLES_5E.map((f) => f.id)).size).toBe(FAITS_PAROLES_5E.length);
  });

  controles(F5_PAROLES);

  it('données : paroles citées, verbes présents dans leur phrase, mots dans leur phrase', () => {
    for (const r of REPLIQUES) {
      expect(r.direct).toContain(`« ${r.paroles} »`);
      expect(r.indirect).not.toMatch(/[«»?]/);
    }
    for (const p of PIEGEES) expect(p.phrase, p.phrase).toContain(p.verbes[0]);
    for (const p of PIEGEES) expect(p.phrase.includes('«'), p.phrase).toBe(p.type === 'direct');
    for (const m of MOTS) expect(m.phrase.toLowerCase(), m.mot).toContain(m.mot);
    for (const d of DIALOGUES) expect(d.fin.endsWith('.')).toBe(true);
  });

  it('le sujet inversé après le verbe est accepté', () => {
    for (const q of tirages('f5-discours-direct-indirect', 5)) {
      if (q.answer.kind !== 'cloze' || q.figure?.kind !== 'document') throw new Error('forme inattendue');
      if (!q.figure.lines.some((l) => l.includes('précise-t-elle'))) continue;
      expect(q.answer.blanks.some((b) => b.mode === 'text' && b.accepted.includes('précise-t-elle'))).toBe(true);
    }
  });

  it('dialogue : le niveau 5 demande neuf signes dans l’ordre', () => {
    for (const q of tirages('f5-ponctuation-dialogue', 5)) {
      if (q.answer.kind !== 'cloze') throw new Error('forme inattendue');
      expect(q.answer.blanks.map((b) => (b.mode === 'list' ? b.options[b.correct] : ''))).toEqual([
        ':',
        '«',
        '—',
        ',',
        ',',
        '—',
        ',',
        ',',
        '»',
      ]);
    }
  });

  it('registres : une association n’a jamais deux équivalents courants identiques', () => {
    for (const q of tirages('f5-registres-langue', 4)) {
      if (q.answer.kind !== 'match') throw new Error('forme inattendue');
      expect(new Set(q.answer.right).size).toBe(5);
    }
  });
});

describe('francais 5e — formes verbales', () => {
  it('le chapitre compte les cinq notions', () => {
    expect(F5_FORMES.map((s) => s.id)).toEqual([
      'f5-radical-terminaison',
      'f5-temps-simples',
      'f5-temps-composes',
      'f5-passe-futur-anterieur',
      'f5-radical-variable',
    ]);
  });

  controles(F5_FORMES);

  it('passé antérieur et futur antérieur : auxiliaire et accord', () => {
    const elles = { texte: 'elles', personne: 'ils' as const, genre: 'f' as const };
    const il = { texte: 'il', personne: 'il' as const, genre: 'm' as const };
    expect(compose5('passé antérieur', 'chanter', il)).toBe('eut chanté');
    expect(compose5('futur antérieur', 'chanter', il)).toBe('aura chanté');
    expect(compose5('passé antérieur', 'partir', elles)).toBe('furent parties');
    expect(compose5('futur antérieur', 'venir', elles)).toBe('seront venues');
  });

  it('temps simples : formes de référence', () => {
    expect(forme5('passé simple', 'venir', 'il')).toBe('vint');
    expect(forme5('conditionnel présent', 'pouvoir', 'nous')).toBe('pourrions');
    expect(forme5('impératif présent', 'chanter', 'tu')).toBe('chante');
    const pieges = tirages('f5-temps-simples', 4).flatMap((q) => q.traps);
    expect(pieges.some((p) => 'text' in p && p.why.includes('« s » avec « tu »'))).toBe(true);
  });

  it('présent contre temps composés : jamais une forme commune avec le passé simple', () => {
    for (const q of tirages('f5-temps-composes', 1)) {
      if (q.figure?.kind !== 'document') throw new Error('forme inattendue');
      expect(q.figure.lines[0]).not.toMatch(/^(Il|Elle) (finit|choisit|remplit|réussit|dit) /);
    }
  });

  it('textes à compléter : chaque trou est précédé et suivi de son texte, sans mot collé', () => {
    for (const id of ['f5-temps-composes', 'f5-passe-futur-anterieur', 'f5-temps-simples', 'f5-radical-variable'])
      for (const q of tirages(id, 5)) {
        if (q.answer.kind !== 'cloze') throw new Error('forme inattendue');
        const texte = q.answer.parts.join('___');
        expect(texte, id).toMatch(/___ \([^)]+, [^)]+\) /);
        expect(texte, id).not.toMatch(/\.\p{L}| {2}/u);
      }
  });
});
