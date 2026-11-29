import { describe, expect, it } from 'vitest';
import { analyzeSkill } from '../../lisibilite.ts';
import { createRng } from '../../rng.ts';
import { sensIssues } from '../../sens.ts';
import type { Level, QuestionDraft } from '../../types.ts';
import { ST_CHAPTERS } from './index.ts';

const chapitre = ST_CHAPTERS.find((c) => c.id === 'vcm1-vivant');
if (!chapitre) throw new Error('chapitre absent');
const tirages = (id: string, level: Level): QuestionDraft[] => {
  const skill = chapitre.skills.find((s) => s.id === id);
  if (!skill) throw new Error(id);
  return Array.from({ length: 200 }, (_, seed) => skill.generate(createRng(seed), level));
};
const NIVEAUX = [1, 2, 3, 4, 5] as const;

describe('sciences CM1 « Le vivant » : repasse', () => {
  it.each(chapitre.skills)('$id : détecteur muet, sens sourcé, version 2', (skill) => {
    expect(analyzeSkill(skill, chapitre).counts).toEqual({});
    expect(skill.sens?.length).toBe(1);
    expect(sensIssues(skill)).toEqual([]);
    expect(skill.version).toBe(2);
    expect(skill.lesson.sources).toContain('cycle3-st-2026');
  });

  it.each(chapitre.skills)('$id : la dernière bulle donne la réponse en gras, au moins deux pièges', (skill) => {
    for (const level of NIVEAUX)
      for (const q of tirages(skill.id, level)) {
        expect(q.steps.at(-1), q.prompt).toContain('**');
        if (q.answer.kind === 'choice') expect(q.traps?.length, q.prompt).toBeGreaterThanOrEqual(2);
      }
  });

  it('le développement s’arrête au programme du CM1 : ni cycle des plantes ni métamorphose', () => {
    for (const level of NIVEAUX)
      for (const q of tirages('vcm1-developpement', level))
        expect(JSON.stringify(q)).not.toMatch(/germination|plantule|graine|fruit|chrysalide/i);
  });

  it('les animaux : plus de régimes ni d’activité physique (hors programme du CM1)', () => {
    for (const level of NIVEAUX)
      for (const q of tirages('vcm1-besoins-animaux', level))
        expect(JSON.stringify(q)).not.toMatch(/vore\b|activité physique/i);
  });

  it('les calculs du niveau 5 sont justes', () => {
    for (const id of ['vcm1-besoins-animaux', 'vcm1-developpement'])
      for (const q of tirages(id, 5)) {
        if (q.answer.kind !== 'number') continue;
        const calcul = /(\d+) − (\d+)/.exec(q.steps.join(' '));
        expect(q.answer.value.d).toBe(1);
        expect(q.answer.value.n).toBe(Number(calcul?.[1]) - Number(calcul?.[2]));
        const document = JSON.stringify(q.figure);
        for (const n of [calcul?.[1], calcul?.[2]]) expect(document).toContain(n);
      }
  });

  it('un mode de reproduction demandé n’est jamais écrit dans l’énoncé ni l’indice', () => {
    for (const level of [4, 5] as const)
      for (const q of tirages('vcm1-developpement', level)) {
        if (q.answer.kind !== 'text') continue;
        const mot = q.answer.accepted[0] ?? '';
        expect(`${q.prompt} ${q.hint}`.toLowerCase()).not.toContain(mot);
      }
  });

  it('besoins des végétaux : en saisie, l’énoncé n’écrit pas la réponse', () => {
    for (const level of [3, 4] as const)
      for (const q of tirages('vcm1-besoins-vegetaux', level)) {
        if (q.answer.kind !== 'text') continue;
        for (const mot of q.answer.accepted) expect(q.prompt.toLowerCase()).not.toMatch(new RegExp(`\\b${mot}\\b`));
      }
  });
});
