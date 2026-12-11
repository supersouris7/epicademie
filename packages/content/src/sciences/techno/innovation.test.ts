import { describe, expect, it } from 'vitest';
import { check } from '../../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../../glossaires.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { createRng } from '../../rng.ts';
import { sensIssues } from '../../sens.ts';
import { getSource } from '../../sources.ts';
import type { Level, Question, Skill } from '../../types.ts';
import { validateVariants } from '../../validate.ts';
import { FAITS_INNOVATION } from './donnees-innovation.ts';
import { TECHNO_CHAPTERS } from './index.ts';

const chapitre = TECHNO_CHAPTERS.find((c) => c.id === 't3-innovation-cycle-vie')!;
const notions: readonly Skill[] = chapitre.skills;
const LEVELS = [1, 2, 3, 4, 5] as const;

const tirages = (s: Skill, level: Level, n = 300): Question[] =>
  Array.from({ length: n }, (_, seed) => ({
    traps: [],
    targetSeconds: 30,
    ...s.generate(createRng(seed), level),
    skillId: s.id,
    level,
    seed,
  }));

const notion = (id: string): Skill => notions.find((s) => s.id === id)!;
const lignes = (q: Question) => (q.figure?.kind === 'document' ? q.figure.lines : []);
const reponse = (q: Question) => (q.answer.kind === 'text' ? q.answer.accepted[0]! : '');
const bonne = (q: Question) => (q.answer.kind === 'choice' ? q.answer.options[q.answer.correct] : undefined);
const nb = (t: string) => Number(t.replace(',', '.'));

describe('technologie 3e : « Innovation et cycle de vie »', () => {
  it('porte les quatre notions du lot, à 5 niveaux, en 3e et en technologie', () => {
    expect([chapitre.subject, chapitre.grade, chapitre.domain]).toEqual(['sciences', '3e', 'technologie']);
    expect(notions.map((s) => s.id)).toEqual([
      't3-inventions-innovations',
      't3-evolution-objets',
      't3-cycle-vie',
      't3-impact-environnemental',
    ]);
    for (const s of notions) {
      expect(s.levels, s.id).toBe(5);
      expect(s.lesson.source, s.id).toContain('classe de 3e');
    }
  });

  it('faits : identifiants uniques, source du registre, citation non vide', () => {
    expect(new Set(FAITS_INNOVATION.map((f) => f.id)).size).toBe(FAITS_INNOVATION.length);
    for (const f of FAITS_INNOVATION) {
      expect(getSource(f.source), f.id).toBeDefined();
      expect(f.citation.trim().length, f.id).toBeGreaterThan(5);
    }
  });

  it('chaque source citée porte un fait ; mots du mémo définis ; sens sourcé', () => {
    for (const s of notions) {
      for (const id of s.lesson.sources ?? []) {
        expect(getSource(id), id).toBeDefined();
        expect(
          FAITS_INNOVATION.some((f) => f.source === id),
          `${s.id} ${id}`,
        ).toBe(true);
      }
      for (const t of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(t, SUBJECT_GLOSSARIES.sciences ?? []), t).toBe(true);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
    }
  });

  it('questions valides aux 5 niveaux, niveaux distincts, au moins deux pièges expliqués', () => {
    for (const s of notions) {
      const prompts = LEVELS.map((level) => {
        const qs = tirages(s, level);
        expect(validateVariants(qs), `${s.id} ${level}`).toEqual([]);
        for (const q of qs) {
          expect(q.steps.at(-1), `${s.id} ${level}`).toContain('**');
          expect(q.prompt, s.id).not.toMatch(/à les? |de les? |de une? |undefined|NaN/);
        }
        return qs.map((q) => q.prompt).join('|');
      });
      expect(new Set(prompts).size, s.id).toBe(5);
      const pieges = new Set(LEVELS.flatMap((l) => tirages(s, l).flatMap((q) => q.traps.map((t) => t.why))));
      expect(pieges.size, s.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('lisibilité : aucun indice du détecteur', () => {
    for (const s of notions) expect(analyzeSkill(s, chapitre).counts, s.id).toEqual({});
  });

  it('chaîne découverte → effet : l’ordre juste est celui du récit, au niveau 3', () => {
    for (const q of tirages(notion('t3-inventions-innovations'), 3)) {
      if (q.answer.kind !== 'order') throw new Error('forme inattendue');
      const rang = q.answer.correct.map((i) => q.answer.kind === 'order' && q.answer.items[i]);
      expect(String(rang[0])).toMatch(/^Des chercheurs découvrent/);
      expect(String(rang[1])).toMatch(/inventent/);
      expect(String(rang[2])).toMatch(/améliore/);
      expect(String(rang[3])).toMatch(/^Dans la société/);
    }
  });

  it('document du niveau 5 (inventions) : la ligne choisie est l’amélioration', () => {
    for (const q of tirages(notion('t3-inventions-innovations'), 5)) {
      if (q.answer.kind !== 'choice' || q.figure?.kind !== 'document') continue;
      const n = Number(/(\d+)$/.exec(q.answer.options[q.answer.correct]!)?.[1]);
      expect(lignes(q)[n - 1], q.prompt).toMatch(/améliore/);
      expect(lignes(q).filter((l) => l.includes('améliore')).length).toBe(1);
    }
  });

  it('lignée : le rangement suit les nombres du tableau', () => {
    for (const q of tirages(notion('t3-evolution-objets'), 3)) {
      if (q.answer.kind !== 'order') throw new Error('forme inattendue');
      const valeurs = q.answer.correct.map((i) =>
        nb(/\(([\d,]+) /.exec(String(q.answer.kind === 'order' && q.answer.items[i]))![1]!),
      );
      const decroit = q.prompt.includes('du plus grand au plus petit');
      const trie = [...valeurs].sort((a, b) => (decroit ? b - a : a - b));
      expect(valeurs, q.prompt).toEqual(trie);
      expect(new Set(valeurs).size).toBe(valeurs.length);
    }
  });

  it('évolution : une seule phrase cite la cause écrite dans le document', () => {
    for (const q of tirages(notion('t3-evolution-objets'), 5)) {
      if (q.answer.kind !== 'choice') throw new Error('forme inattendue');
      const cause = lignes(q)
        .at(-1)!
        .replace(/^[^:]+: /, '')
        .replace(/\.$/, '');
      const ouverture = lignes(q).at(-1)!.startsWith('Besoin') ? 'Le besoin a changé' : 'Une contrainte sociétale';
      const citent = q.answer.options.filter((o) => o.startsWith(ouverture) && o.includes(cause));
      expect(citent, q.prompt).toEqual([q.answer.options[q.answer.correct]]);
    }
  });

  it('cycle de vie, niveau 3 : l’étape écrite est celle du plus grand bilan', () => {
    for (const q of tirages(notion('t3-cycle-vie'), 3)) {
      const l = lignes(q).map((x) => /^(.+) : (\d+) kg/.exec(x)!);
      const max = l.reduce((m, x) => (Number(x[2]) > Number(m[2]) ? x : m));
      expect(reponse(q).toLowerCase(), q.prompt).toBe(max[1]!.toLowerCase());
      expect(new Set(l.map((x) => x[2])).size).toBe(l.length);
    }
  });

  it('cycle de vie, niveau 4 : le coût par an est le prix divisé par la durée', () => {
    for (const q of tirages(notion('t3-cycle-vie'), 4)) {
      const m = /coûte (\d+) € et dure (\d+) ans/.exec(q.prompt);
      if (!m) continue;
      expect(Number(m[1]) % Number(m[2])).toBe(0);
      expect(nb(reponse(q)), q.prompt).toBe(Number(m[1]) / Number(m[2]));
      expect(check(q, { kind: 'text', text: `${reponse(q)} €` }).correct).toBe(true);
    }
  });

  it('cycle de vie, niveau 5 : l’objet choisi coûte le moins par an ; l’argument cite durée et fin de vie', () => {
    for (const q of tirages(notion('t3-cycle-vie'), 5)) {
      const l = lignes(q);
      if (q.prompt.includes('année d’utilisation')) {
        const coûts = l.map((x) => {
          const m = /^(Objet \w) : (\d+) €, durée de vie (\d+) ans\.$/.exec(x)!;
          return { nom: m[1]!, par: Number(m[2]) / Number(m[3]) };
        });
        expect(coûts[0]!.par).not.toBe(coûts[1]!.par);
        const meilleur = coûts.reduce((m, x) => (x.par < m.par ? x : m));
        expect(bonne(q), q.prompt).toBe(meilleur.nom);
      } else {
        expect(bonne(q), q.prompt).toMatch(/objet B.*dure \d+ ans contre \d+.*recyclent/);
        expect(l[1]).toMatch(/recyclables/);
      }
    }
  });

  it('impact, niveau 3 : l’économie est l’écart annuel multiplié par la durée', () => {
    for (const q of tirages(notion('t3-impact-environnemental'), 3)) {
      const m = /A consomme (\d+) kWh par an et un modèle B en consomme (\d+)\..* pendant (\d+) ans/.exec(q.prompt)!;
      expect(nb(reponse(q)), q.prompt).toBe((Number(m[1]) - Number(m[2])) * Number(m[3]));
      expect(Number(m[2])).toBeGreaterThan(0);
    }
  });

  it('impact, niveau 5 : un seul objet répond à la règle donnée', () => {
    for (const q of tirages(notion('t3-impact-environnemental'), 5)) {
      const l = lignes(q).map((x) =>
        /^(Objet \w) : (\d+) kWh par an, (?:durée de vie (\d+) ans|indice de réparabilité ([\d,]+) sur 10)\.$/.exec(x)!,
      );
      if (q.prompt.includes('durée de vie')) {
        const totaux = l.map((x) => ({ nom: x[1]!, t: Number(x[2]) * Number(x[3]) }));
        const min = Math.min(...totaux.map((x) => x.t));
        expect(totaux.filter((x) => x.t === min)).toHaveLength(1);
        expect(bonne(q)).toBe(totaux.find((x) => x.t === min)!.nom);
      } else {
        const limite = Number(/au plus (\d+) kWh/.exec(q.prompt)![1]);
        const ok = l.filter((x) => Number(x[2]) <= limite).map((x) => ({ nom: x[1]!, note: nb(x[4]!) }));
        const max = Math.max(...ok.map((x) => x.note));
        expect(ok.filter((x) => x.note === max)).toHaveLength(1);
        expect(bonne(q)).toBe(ok.find((x) => x.note === max)!.nom);
      }
    }
  });
});
