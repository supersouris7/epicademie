import { describe, expect, it } from 'vitest';
import { createRng } from '../rng.ts';
import { getSource } from '../sources.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { validateVariants } from '../validate.ts';
import type { Level } from '../types.ts';
import { PAYS_UE } from './donnees.generated.ts';
import { GEOGRAPHIE_CHAPTERS } from './index.ts';
import { PROGRAMME_C4 } from './kit.ts';
import { EN_EURO, HORS_EURO, NOTIONS, SKILLS } from './union-europeenne.ts';
import { PAYS_3E } from './union-europeenne-pays.ts';

const LEVELS = [1, 2, 3, 4, 5] as const;
const chapter = GEOGRAPHIE_CHAPTERS.find((c) => c.id === 'g3-union-europeenne')!;
const questions = (id: string, level: Level, n = 60) => {
  const skill = SKILLS.find((s) => s.id === id)!;
  return Array.from({ length: n }, (_, seed) => ({
    traps: [],
    targetSeconds: 20,
    ...skill.generate(createRng(seed), level),
    skillId: skill.id,
    level,
    seed,
  }));
};

describe('géographie 3e — La France et l’Union européenne', () => {
  it('publie les notions du lot à 5 niveaux, en gardant les identifiants existants', () => {
    expect(SKILLS.map((s) => [s.id, s.version, s.levels])).toEqual([
      ['g3-ue-territoire', 1, 5],
      ['g3-ue-capitales', 2, 5],
      ['g3-ue-euro', 2, 5],
      ['g3-france-europe-monde', 1, 5],
    ]);
    expect(chapter.grade).toBe('3e');
    expect(chapter.skills).toEqual(SKILLS);
  });

  it('génère des questions valides, avec sources, glossaire et sens', () => {
    for (const skill of SKILLS) {
      expect(validateVariants(LEVELS.flatMap((l) => questions(skill.id, l))), skill.id).toEqual([]);
      expect(sourceIssues(skill), skill.id).toEqual([]);
      expect(glossaryIssues({ skill, chapter }), skill.id).toEqual([]);
      expect(skill.sens?.length, skill.id).toBeGreaterThan(0);
      expect(sensIssues(skill), skill.id).toEqual([]);
      expect(skill.lesson.sources?.[0], skill.id).toBe(PROGRAMME_C4);
    }
  });

  it('explique sans adulte : aucun signalement du détecteur de lisibilité', () => {
    for (const skill of SKILLS) {
      const report = analyzeSkill(skill, chapter);
      expect({ id: skill.id, counts: report.counts }).toEqual({ id: skill.id, counts: {} });
    }
  });

  it('cite une source du registre et une citation pour chaque fait', () => {
    for (const n of NOTIONS) {
      for (const f of [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.ecrire ?? [])]) {
        expect(getSource(f.src ?? PROGRAMME_C4), `${n.id} ${f.src}`).toBeDefined();
        expect(f.quote.trim().length, n.id).toBeGreaterThan(10);
      }
    }
  });

  it('cite toutes les sources employées par les questions, quel que soit le tirage', () => {
    for (const [i, n] of NOTIONS.entries()) {
      const used = [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.ecrire ?? [])].map(
        (f) => f.src ?? PROGRAMME_C4,
      );
      for (const id of used) expect(SKILLS[i]!.lesson.sources, n.id).toContain(id);
    }
  });

  it('donne les capitales et la zone euro des données relevées sur le site de l’Union européenne', () => {
    expect(PAYS_3E).toHaveLength(PAYS_UE.length);
    for (const p of PAYS_3E) {
      const releve = PAYS_UE.find((c) => c.name === p.nom);
      expect(releve?.capital.split(';')[0], p.zone).toBe(p.capitale);
      expect(releve?.euro, p.zone).toBe(p.monnaie === 'euro');
      expect(getSource(`ue-pays-${p.zone}`)?.title, p.zone).toContain(`« ${p.nom} »`);
    }
    expect(EN_EURO).toHaveLength(21);
    expect(HORS_EURO).toHaveLength(6);
    expect(new Set([...EN_EURO, ...HORS_EURO]).size).toBe(27);
  });

  it('juge la zone euro sans erreur : une seule réponse juste dans les questions à choix', () => {
    const article = new Map(PAYS_3E.map((p) => [p.article, p.monnaie === 'euro']));
    for (const level of [1, 2] as const) {
      for (const q of questions('g3-ue-euro', level, 200)) {
        if (q.answer.kind !== 'choice' || !q.prompt.includes('Lequel de ces États')) continue;
        const euro = !q.prompt.includes('n’utilise pas');
        const justes = q.answer.options.filter((o) => article.get(o) === euro);
        expect(justes, q.prompt).toEqual([q.answer.options[q.answer.correct]]);
      }
    }
  });

  it('monte en difficulté : choix, puis saisie, puis saisie sans proposition, puis texte à lire', () => {
    for (const s of SKILLS) {
      for (const q of questions(s.id, 1)) {
        expect(q.answer.kind === 'choice' && q.answer.options.length, s.id).toBe(3);
      }
      expect(
        questions(s.id, 3).every((q) => q.answer.kind === 'cloze' || q.answer.kind === 'order'),
        s.id,
      ).toBe(true);
      expect(
        questions(s.id, 4).every((q) => q.answer.kind === 'text' || q.answer.kind === 'match'),
        s.id,
      ).toBe(true);
      for (const q of questions(s.id, 5)) {
        expect(q.figure?.kind, s.id).toBe('document');
        // Pas plus de choix ni d’aide qu’au niveau 4 : saisie sans proposition.
        expect(q.answer.kind, s.id).toBe('text');
      }
    }
  });

  it('prévoit des erreurs typiques expliquées et assez de matière par niveau', () => {
    for (const n of NOTIONS) {
      expect(n.faits.length, n.id).toBeGreaterThanOrEqual(5);
      expect(n.libres.length, n.id).toBeGreaterThanOrEqual(5);
      expect(n.docs.length, n.id).toBeGreaterThanOrEqual(3);
      for (const f of n.faits) {
        expect(f.wrong.length, f.q).toBeGreaterThanOrEqual(3);
        if (f.choix) expect(f.choix, f.q).toContain(f.gap[2][0]);
      }
      for (const l of n.libres) expect(l.traps.length, l.q).toBeGreaterThanOrEqual(2);
      for (const d of n.docs) {
        expect(d.qs, d.title).toEqual([]);
        expect(d.ecrire?.length, d.title).toBeGreaterThanOrEqual(2);
        for (const q of d.ecrire ?? []) expect(q.traps.length, q.q).toBeGreaterThanOrEqual(2);
      }
    }
  });
});
