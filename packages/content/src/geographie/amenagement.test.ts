import { describe, expect, it } from 'vitest';
import { createRng } from '../rng.ts';
import { getSource } from '../sources.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { validateVariants } from '../validate.ts';
import { NOTIONS, SKILLS } from './amenagement.ts';
import { GEOGRAPHIE_CHAPTERS } from './index.ts';
import { PROGRAMME_C4 } from './kit.ts';

const chapter = GEOGRAPHIE_CHAPTERS.find((c) => c.id === 'g3-amenager-territoire');

describe('géographie 3e — Aménager le territoire', () => {
  it('publie les trois notions du lot, à 5 niveaux', () => {
    expect(NOTIONS.map((n) => n.id)).toEqual([
      'g3-amenager-inegalites',
      'g3-territoires-ultramarins',
      'g3-acteurs-amenagement',
    ]);
    for (const s of SKILLS) expect(s.levels).toBe(5);
    expect(chapter?.grade).toBe('3e');
    expect(chapter?.skills).toEqual(SKILLS);
  });

  it('génère des questions valides à chaque niveau, sources et glossaire complets', () => {
    for (const skill of SKILLS) {
      const levels = [1, 2, 3, 4, 5] as const;
      const questions = levels.flatMap((level) =>
        Array.from({ length: 60 }, (_, seed) => ({
          traps: [],
          targetSeconds: 20,
          ...skill.generate(createRng(seed), level),
          skillId: skill.id,
          level,
          seed,
        })),
      );
      expect(validateVariants(questions), skill.id).toEqual([]);
      expect(sourceIssues(skill), skill.id).toEqual([]);
      expect(glossaryIssues({ skill, chapter: { subject: 'geographie' } }), skill.id).toEqual([]);
      expect(skill.generate(createRng(1), 5).figure).toMatchObject({
        kind: 'document',
        credit: 'Texte écrit pour l’exercice, d’après le programme de troisième.',
      });
    }
  });

  it('explique en 3 ou 4 bulles guidées, sans aucun signalement de lisibilité', () => {
    for (const skill of SKILLS) {
      const report = analyzeSkill(skill, chapter!);
      expect({ counts: report.counts, words: report.words }, skill.id).toEqual({ counts: {}, words: [] });
    }
  });

  it('donne à chaque notion les quatre types de sens, sourcés', () => {
    for (const s of SKILLS) {
      expect(sensIssues(s), s.id).toEqual([]);
      expect(s.sens?.map((x) => x.type).sort(), s.id).toEqual(['histoire', 'metier', 'savais-tu', 'usage']);
      for (const x of s.sens ?? []) expect(s.lesson.sources, s.id).toContain(x.source);
    }
  });

  it('cite le programme du cycle 4 en source et en leçon', () => {
    for (const s of SKILLS) {
      expect(s.lesson.sources?.[0], s.id).toBe(PROGRAMME_C4);
      expect(s.lesson.source, s.id).toContain('cycle 4');
      expect(s.lesson.source, s.id).toContain('troisième');
    }
  });

  it('cite une source du registre et une citation non vide pour chaque fait', () => {
    for (const n of NOTIONS) {
      const all = [...n.faits, ...n.libres, ...n.docs.flatMap((d) => [...d.qs, ...(d.ecrire ?? [])])];
      for (const f of all) {
        expect(getSource(f.src ?? PROGRAMME_C4), n.id).toBeDefined();
        expect(f.quote.trim().length, n.id).toBeGreaterThan(15);
        expect(f.explain.trim().length, n.id).toBeGreaterThan(0);
        expect(f.bulles?.length, n.id).toBe(2);
      }
    }
  });

  it('prévoit des erreurs typiques expliquées et assez de matière par niveau', () => {
    for (const n of NOTIONS) {
      expect(n.faits.length, n.id).toBeGreaterThanOrEqual(6);
      expect(n.paires3.length, n.id).toBe(3);
      expect(n.paires5.length, n.id).toBe(5);
      expect(n.libres.length, n.id).toBeGreaterThanOrEqual(4);
      expect(n.docs.length, n.id).toBeGreaterThanOrEqual(3);
      for (const f of n.faits) expect(f.wrong.length, n.id).toBeGreaterThanOrEqual(3);
      for (const l of n.libres) expect(l.traps.length, n.id).toBeGreaterThanOrEqual(2);
      for (const d of n.docs) {
        for (const q of d.qs) expect(q.wrong.length, n.id).toBeGreaterThanOrEqual(2);
        for (const q of d.ecrire ?? []) expect(q.traps.length, n.id).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('ne donne aucune proposition au niveau 5 des inégalités et de l’outre-mer, comme au niveau 4', () => {
    for (const skill of SKILLS.slice(0, 2)) {
      for (let seed = 0; seed < 60; seed++) {
        const q = skill.generate(createRng(seed), 5);
        expect(q.figure, skill.id).toMatchObject({ kind: 'document' });
        expect(q.answer.kind, q.prompt).toBe('text');
      }
    }
  });

  it('cite pour le statut de Lunaire la définition des DROM', () => {
    const doc = NOTIONS.flatMap((n) => n.docs).find((d) => d.title === 'Deux statuts voisins');
    const lunaire = doc?.ecrire?.find((q) => q.accepted[0] === 'DROM');
    expect(lunaire?.quote).toContain('DROM, départements et régions d’outre-mer');
    expect(lunaire?.src).toBe('geoconfluences-drom');
  });

  it('propose au niveau 3 quatre propositions dont la bonne dans les trous à liste', () => {
    for (const n of NOTIONS) {
      for (const f of n.faits) {
        if (!f.choix) continue;
        expect(new Set(f.choix).size, f.q).toBe(4);
        expect(f.choix, f.q).toContain(f.gap[2][0]);
      }
    }
  });

  it('n’offre au niveau 3 aucune réponse défendable en plus de la bonne', () => {
    const faits = NOTIONS.flatMap((n) => n.faits);
    const choixDe = (reponse: string) => faits.find((f) => f.gap[2][0] === reponse)?.choix;
    expect(choixDe('inégalités')).toEqual(['inégalités', 'saisons', 'couleurs', 'langues']);
    expect(choixDe('enclavement')).toEqual(['enclavement', 'étalement urbain', 'surpopulation', 'urbanisation']);
    expect(choixDe('moins')).toEqual(['moins', 'plus', 'autant', 'des salaires élevés']);
    expect(choixDe('élevés')).toBeUndefined();
    expect(faits.find((f) => f.gap[2][0] === 'élevés')?.gap[2]).toEqual(['élevés', 'eleves', 'chers', 'hauts']);
  });

  it('appuie les réponses de l’enquête à Brisolles sur la source qui les soutient', () => {
    const doc = NOTIONS.flatMap((n) => n.docs).find((d) => d.title === 'L’enquête à Brisolles');
    const quoteOf = (q: string) => doc?.qs.find((x) => x.q === q)?.quote;
    expect(quoteOf('Que montre la ligne 3 ?')).toContain('un groupe opposé');
    expect(quoteOf('D’après la ligne 4, qui prend la décision finale ?')).toContain('par les pouvoirs publics');
  });
});
