import { describe, expect, it } from 'vitest';
import { check } from '../../check.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { createRng } from '../../rng.ts';
import { sensIssues } from '../../sens.ts';
import type { Level, Question, QuestionDraft } from '../../types.ts';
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

  it('classer : une case demandée « au pluriel » refuse le singulier', () => {
    for (const q of tirages('vcm1-classer', 4)) {
      if (q.answer.kind !== 'cloze') continue;
      const blank = q.answer.blanks[0];
      if (blank?.mode !== 'text') throw new Error(q.prompt);
      expect(blank.accepted.length).toBeGreaterThan(0);
      for (const mot of blank.accepted) expect(mot).toMatch(/^(?!(une?|les) ).*[sx]$/);
    }
  });

  it('classer : au niveau 4, « les » déjà écrit ne peut pas être répété', () => {
    for (const draft of tirages('vcm1-classer', 4)) {
      if (draft.answer.kind !== 'cloze') continue;
      const [groupe, boite] = draft.answer.blanks;
      if (groupe?.mode !== 'text' || boite?.mode !== 'text') throw new Error(draft.prompt);
      const q = draft as Question;
      const reponse = (g: string) => check(q, { kind: 'cloze', answers: [g, boite.accepted[0] ?? ''] }).correct;
      for (const mot of groupe.accepted) {
        expect(reponse(mot), mot).toBe(true);
        expect(reponse(`les ${mot}`), mot).toBe(false);
      }
    }
  });

  it('besoins des végétaux : au niveau 1, l’énoncé ne nomme pas le manque en sels', () => {
    for (const q of tirages('vcm1-besoins-vegetaux', 1)) expect(q.prompt).not.toContain('sans sels minéraux');
  });

  it('les animaux : au niveau 4, aucune réponse à recopier dans l’énoncé', () => {
    for (const q of tirages('vcm1-besoins-animaux', 4)) {
      expect(['number', 'order']).toContain(q.answer.kind);
      if (q.answer.kind === 'number') expect(q.prompt).not.toMatch(/\d/);
    }
  });

  it('les animaux : au niveau 2, hors flèche à l’envers, un piège relie un chasseur et un végétal', () => {
    for (const q of tirages('vcm1-besoins-animaux', 2)) {
      if (q.answer.kind !== 'choice') continue;
      const { options, correct } = q.answer;
      const envers = options[correct]?.split(' → ').reverse().join(' → ');
      for (const [i, piege] of options.entries())
        if (i !== correct && piege !== envers) {
          expect(piege, q.prompt).toMatch(/héron|chouette/);
          expect(piege, q.prompt).toMatch(/herbe|salade|glands|rosier/);
        }
    }
  });

  it('les animaux : au niveau 2, aucune flèche piège n’est vraie dans une autre chaîne', () => {
    const repas = new Set<string>();
    for (const q of tirages('vcm1-besoins-animaux', 2))
      if (q.answer.kind === 'choice') repas.add(q.answer.options[q.answer.correct] ?? '');
    for (const q of tirages('vcm1-besoins-animaux', 2)) {
      if (q.answer.kind !== 'choice') continue;
      const { options, correct } = q.answer;
      for (const [i, piege] of options.entries()) if (i !== correct) expect(repas, q.prompt).not.toContain(piege);
    }
  });
});
