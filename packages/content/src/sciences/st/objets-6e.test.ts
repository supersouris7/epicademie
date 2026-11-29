import { describe, expect, it } from 'vitest';
import { check } from '../../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../../glossaires.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { createRng } from '../../rng.ts';
import { sensIssues } from '../../sens.ts';
import { getSource } from '../../sources.ts';
import type { Level, Question } from '../../types.ts';
import { validateVariants } from '../../validate.ts';
import { FAITS_OBJETS_6E } from './donnees-6e-objets.ts';
import { EXIGENCE, TRIS, type Critere } from './familles-materiaux-6e.ts';
import { CAS, PARTIES } from './fonctions-objets-6e.ts';
import { ST_CHAPTERS } from './index.ts';
import { ETAPES, MOMENTS } from './objets-environnement-6e.ts';
import { DOSSIERS, QUESTIONS_DOSSIER, REPRESENTATIONS } from './representations-6e.ts';

const chapitre = ST_CHAPTERS.find((c) => c.id === 't6-materiaux-objets');
const notions = chapitre?.skills ?? [];
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];

const tirages = (id: string, level: Level, n = 300): Question[] => {
  const s = notions.find((x) => x.id === id);
  if (!s) throw new Error(id);
  return Array.from({ length: n }, (_, seed) => ({
    traps: [],
    targetSeconds: 30,
    ...s.generate(createRng(seed), level),
    skillId: s.id,
    level,
    seed,
  }));
};

const lignes = (q: Question) => (q.figure?.kind === 'document' ? q.figure.lines : []);
const ecrit = (q: Question, text: string) => check(q, { kind: 'text', text }).correct;
const juste = (q: Question, v: number) => check(q, { kind: 'number', text: String(v) }).correct;

describe('sciences 6e : « Matériaux et objets techniques »', () => {
  it('porte les quatre notions, en technologie 6e, à 5 niveaux', () => {
    expect(chapitre?.grade).toBe('6e');
    expect(chapitre?.domain).toBe('technologie');
    expect(notions.map((s) => s.id)).toEqual([
      't6-familles-materiaux',
      't6-besoin-fonction-solution',
      't6-representer-objet',
      't6-objets-environnement',
    ]);
    for (const s of notions) expect(s.levels, s.id).toBe(5);
  });

  it('sources, sens et mots en gras : tout est cité et défini', () => {
    expect(new Set(FAITS_OBJETS_6E.map((f) => f.id)).size).toBe(FAITS_OBJETS_6E.length);
    for (const s of notions) {
      for (const id of s.lesson.sources ?? []) {
        expect(getSource(id), id).toBeDefined();
        expect(
          FAITS_OBJETS_6E.some((f) => f.source === id),
          `${s.id} ${id}`,
        ).toBe(true);
      }
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
      for (const t of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(t, SUBJECT_GLOSSARIES.sciences ?? []), t).toBe(true);
    }
  });

  it('lisibilité : aucun signalement', () => {
    for (const s of notions) {
      const r = analyzeSkill(s, { id: 't6-materiaux-objets', subject: 'sciences', grade: '6e' });
      expect({ id: s.id, counts: r.counts, words: r.words }).toEqual({ id: s.id, counts: {}, words: [] });
    }
  });

  it('questions valides aux 5 niveaux, distinctes, 3 ou 4 bulles et au moins deux pièges', () => {
    for (const s of notions) {
      const prompts = LEVELS.map((level) => {
        const qs = tirages(s.id, level);
        expect(validateVariants(qs), `${s.id} ${level}`).toEqual([]);
        for (const q of qs) {
          expect(q.steps.length, q.prompt).toBeGreaterThanOrEqual(3);
          expect(q.steps.length, q.prompt).toBeLessThanOrEqual(4);
          expect(q.steps.at(-1), q.prompt).toContain('**');
        }
        return qs.map((q) => JSON.stringify([q.prompt, q.figure, q.answer])).join('|');
      });
      expect(new Set(prompts).size, s.id).toBe(5);
      const pieges = new Set(LEVELS.flatMap((l) => tirages(s.id, l).flatMap((q) => q.traps.map((t) => t.why))));
      expect(pieges.size, s.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('matériaux : un seul échantillon remplit les deux conditions demandées', () => {
    expect(TRIS.length).toBeGreaterThanOrEqual(6);
    const attendu: Record<Critere, readonly [string, string]> = {
      aimant: ['attiré par l’aimant', 'non attiré par l’aimant'],
      transparent: ['on voit à travers', 'on ne voit pas à travers'],
      choc: ['résiste au choc', 'se casse au choc'],
      chaleur: ['la chaleur passe vite', 'la chaleur passe lentement'],
    };
    for (const q of tirages('t6-familles-materiaux', 5)) {
      const demandes = (Object.keys(EXIGENCE) as Critere[]).flatMap((c) =>
        EXIGENCE[c].flatMap((texte, i) =>
          new RegExp(`(doit|et) ${texte}[ .]`).test(q.prompt) ? [attendu[c][i] ?? ''] : [],
        ),
      );
      expect(demandes, q.prompt).toHaveLength(2);
      const bons = lignes(q).filter((l) => {
        const resultats = l.slice(4, -1).split(' ; ');
        return demandes.every((d) => resultats.includes(d));
      });
      expect(bons, q.prompt).toHaveLength(1);
      expect(ecrit(q, bons[0]?.charAt(0) ?? ''), q.prompt).toBe(true);
    }
  });

  it('fonctions : chaque élément a une seule fonction et la bonne solution est retrouvée', () => {
    expect(new Set(PARTIES.map((p) => p.solution)).size).toBe(PARTIES.length);
    expect(new Set(PARTIES.map((p) => p.fonction)).size).toBe(PARTIES.length);
    for (const q of tirages('t6-besoin-fonction-solution', 5)) {
      const cas = CAS.find((c) => lignes(q).includes(`Besoin : ${c.besoin}.`));
      const ligne = lignes(q).find((l) => l.endsWith(`: ${cas?.solutions[0]}.`));
      expect(ecrit(q, /Solution (\w)/.exec(ligne ?? '')?.[1] ?? ''), q.prompt).toBe(true);
    }
  });

  it('représentations : le document demandé correspond au but', () => {
    for (const q of tirages('t6-representer-objet', 5)) {
      const but = QUESTIONS_DOSSIER.find((x) => q.prompt.endsWith(`pour ${x.but}.`));
      expect(but, q.prompt).toBeDefined();
      const ligne = lignes(q).find((l) => but && l.endsWith(DOSSIERS[but.juste]));
      expect(ecrit(q, /Document (\w)/.exec(ligne ?? '')?.[1] ?? ''), q.prompt).toBe(true);
    }
    expect(new Set(QUESTIONS_DOSSIER.map((x) => x.juste))).toEqual(new Set(REPRESENTATIONS));
  });

  it('environnement : les étapes se rangent dans l’ordre du cycle de vie', () => {
    let vus = 0;
    for (const q of tirages('t6-objets-environnement', 3)) {
      if (q.answer.kind !== 'order') continue;
      const a = q.answer;
      const m = MOMENTS.find((x) => ETAPES.some((e) => a.items.includes(x.textes[e])));
      const rangs = a.correct.map((i) => ETAPES.findIndex((e) => m?.textes[e] === a.items[i]));
      expect(rangs, q.prompt).toEqual([...rangs].sort((x, y) => x - y));
      expect(rangs, q.prompt).not.toContain(-1);
      vus += 1;
    }
    expect(vus).toBeGreaterThan(0);
  });

  it('environnement : masses sur douze ans recalculées depuis le document', () => {
    const vus = new Set<string>();
    for (const q of tirages('t6-objets-environnement', 5)) {
      const modeles = lignes(q).flatMap((l) => {
        const m = /^Modèle (\w) : un exemplaire contient (\d+) g de matière et dure (\d+) ans?\.$/.exec(l);
        return m ? [{ lettre: m[1] ?? '', total: (12 / Number(m[3])) * Number(m[2]), duree: Number(m[3]) }] : [];
      });
      expect(modeles, q.prompt).toHaveLength(2);
      for (const m of modeles) expect(Number.isInteger(12 / m.duree)).toBe(true);
      if (q.answer.kind === 'number') {
        const l = /le modèle (\w) pendant/.exec(q.prompt)?.[1];
        expect(juste(q, modeles.find((m) => m.lettre === l)?.total ?? -1), q.prompt).toBe(true);
        vus.add('masse');
      } else {
        const [a, b] = [...modeles].sort((x, y) => x.total - y.total);
        expect(a?.total, q.prompt).toBeLessThan(b?.total ?? 0);
        expect(ecrit(q, a?.lettre ?? ''), q.prompt).toBe(true);
        vus.add((a?.duree ?? 0) > (b?.duree ?? 0) ? 'long' : 'court');
      }
    }
    expect([...vus].sort()).toEqual(['court', 'long', 'masse']);
  });
});
