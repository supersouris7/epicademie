import { describe, expect, it } from 'vitest';
import { analyzeSkill } from '../../lisibilite.ts';
import { createRng } from '../../rng.ts';
import { sensIssues } from '../../sens.ts';
import type { Level, Skill } from '../../types.ts';
import { ST_CHAPTERS } from './index.ts';

const chapitre = ST_CHAPTERS.find((c) => c.id === 'pcm1-mouvement-energie')!;
const notion = (id: string): Skill => chapitre.skills.find((s) => s.id === id)!;
const questions = (id: string, level: Level) =>
  Array.from({ length: 200 }, (_, i) => notion(id).generate(createRng(i + 1), level));

/** Nombre de petites unités dans une grande (table indépendante du générateur). */
const FACTEURS: Readonly<Record<string, number>> = { 'km m': 1000, 'm cm': 100, 'cm mm': 10, 'h min': 60, 'min s': 60 };

describe('sciences CM1 : repasse « Mouvement et énergie »', () => {
  it.each(chapitre.skills.map((s) => [s.id, s] as const))('%s : sens conforme et détecteur muet', (_, skill) => {
    expect(skill.sens?.length).toBeGreaterThan(0);
    expect(sensIssues(skill)).toEqual([]);
    const report = analyzeSkill(skill, chapitre);
    expect({ counts: report.counts, words: report.words }).toEqual({ counts: {}, words: [] });
  });

  it('les conversions, durées et distances ont la bonne réponse', () => {
    let calculs = 0;
    for (const level of [3, 4, 5] as const) {
      for (const q of questions('pcm1-mouvement', level)) {
        if (q.answer.kind === 'match') {
          const { left, right, pairs } = q.answer;
          left.forEach((l, i) => {
            const [v, grande] = l.split(' ');
            const droite = right[pairs[i]!]!.split(' ');
            const petite = droite.pop()!;
            expect(Number(droite.join('')), l).toBe(Number(v) * FACTEURS[`${grande} ${petite}`]!);
            calculs++;
          });
        }
        if (q.answer.kind !== 'number') continue;
        const texte = [q.prompt, ...(q.figure?.kind === 'document' ? q.figure.lines : [])].join(' ');
        const simple = /Convertis : (\d+) (\w+) = \? (\w+)/.exec(q.prompt);
        const double = /Convertis en \w+ : (\d+) (\w+) (\d+) (\w+)\./.exec(q.prompt);
        const heures = [...texte.matchAll(/(\d+) h (\d+)/g)].map((m) => Number(m[1]) * 60 + Number(m[2]));
        const marques = [...texte.matchAll(/marque (\d+) cm/g)].map((m) => Number(m[1]));
        let attendu: number;
        if (simple) attendu = Number(simple[1]) * FACTEURS[`${simple[2]} ${simple[3]}`]!;
        else if (double) attendu = Number(double[1]) * FACTEURS[`${double[2]} ${double[4]}`]! + Number(double[3]);
        else if (q.prompt.includes('en mètres')) attendu = (marques[1]! - marques[0]!) / 100;
        else attendu = (heures[1]! - heures[0]!) * (q.prompt.includes('en secondes') ? 60 : 1);
        expect(q.answer.value, texte).toEqual({ n: attendu, d: 1 });
        calculs++;
      }
    }
    expect(calculs).toBeGreaterThan(300);
  });

  it('une réponse écrite n’est soufflée ni par l’énoncé, ni par le texte, ni par l’indice', () => {
    for (const id of ['pcm1-sources-energie', 'pcm1-formes-energie']) {
      for (const level of [3, 5] as const) {
        for (const q of questions(id, level)) {
          if (q.answer.kind !== 'text') continue;
          const mot = q.answer.accepted[0]!;
          const lu = [q.prompt, q.hint, ...(q.figure?.kind === 'document' ? q.figure.lines : [])].join(' ');
          expect(lu.toLowerCase(), `${id} N${level}`).not.toMatch(new RegExp(`(?<!\\p{L})${mot}(?!\\p{L})`, 'u'));
        }
      }
    }
  });
});
