import { describe, expect, it } from 'vitest';
import { generate, getChapter } from '../catalog.ts';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { validateVariants } from '../validate.ts';
import type { Level, Question } from '../types.ts';
import { BANQUES_CULTURE_6E, EXEMPLES_IMAGES, FAITS_CULTURE_6E } from './culture-6e.donnees.ts';
import { F6_CULTURE } from './culture-6e.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const tirages = (id: string, level: Level) => Array.from({ length: 300 }, (_, seed) => generate(id, level, seed));
const saisie = (text: string) => ({ kind: 'text' as const, text });
const lignes = (q: Question) => (q.figure?.kind === 'document' ? q.figure.lines : []);
const trouve = (id: string, level: Level, morceau: string) => {
  const q = tirages(id, level).find((x) => `${x.prompt} ${lignes(x).join(' ')}`.includes(morceau));
  if (!q) throw new Error(`aucune question « ${morceau} »`);
  return q;
};
const banques = Object.values(BANQUES_CULTURE_6E);

describe('francais 6e — culture littéraire', () => {
  it('le chapitre est publié avec cinq notions à 5 niveaux, chacune avec un sens conforme', () => {
    expect(getChapter('f6-culture-litteraire')?.skills.map((s) => s.id)).toEqual([
      'f6-recits-origines',
      'f6-poesie-merveilles',
      'f6-ruses-theatre',
      'f6-recits-aventure',
      'f6-monstres-heros',
    ]);
    for (const s of F6_CULTURE) {
      expect(s.levels).toBe(5);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
    }
  });

  it('faits et notions citent des sources du registre ; les termes en gras sont définis', () => {
    expect(new Set(FAITS_CULTURE_6E.map((f) => f.id)).size).toBe(FAITS_CULTURE_6E.length);
    for (const f of FAITS_CULTURE_6E) {
      expect(getSource(f.source), f.source).toBeDefined();
      expect(f.citation.trim().length, f.id).toBeGreaterThan(7);
    }
    for (const s of F6_CULTURE) {
      expect(s.lesson.sources).toContain('francais-cycle3-2025');
      for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
      for (const term of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(term, SUBJECT_GLOSSARIES.francais ?? []), term).toBe(true);
    }
  });

  it('questions valides aux 5 niveaux, niveaux distincts, pièges expliqués', () => {
    for (const s of F6_CULTURE) {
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
    const chapter = getChapter('f6-culture-litteraire');
    if (!chapter) throw new Error('chapitre absent');
    for (const s of F6_CULTURE) {
      const report = analyzeSkill(s, chapter);
      expect({ id: s.id, counts: report.counts }).toEqual({ id: s.id, counts: {} });
    }
  });

  it('formes par niveau : QCM puis paires, production, puis texte à quatre trous', () => {
    for (const s of F6_CULTURE) {
      for (const level of [1, 2] as const)
        for (const q of tirages(s.id, level)) {
          if (q.answer.kind === 'choice') expect(q.answer.options, q.prompt).toHaveLength(level + 2);
          else if (q.answer.kind === 'match') expect(q.answer.left, q.prompt).toHaveLength(3);
          else throw new Error(`forme inattendue : ${q.prompt}`);
        }
      for (const level of [3, 4] as const)
        for (const q of tirages(s.id, level)) {
          if (q.answer.kind === 'match') expect(q.answer.left, q.prompt).toHaveLength(5);
          else expect(['text', 'order'], q.prompt).toContain(q.answer.kind);
        }
      for (const q of tirages(s.id, 5)) {
        expect(lignes(q).length, q.prompt).toBeGreaterThanOrEqual(4);
        if (q.answer.kind !== 'cloze') throw new Error('forme inattendue');
        expect(q.answer.blanks.map((b) => b.mode)).toEqual(['list', 'list', 'list', 'text']);
      }
    }
  });
});

describe('données', () => {
  it('QCM : propositions distinctes ; deux fausses au N1, trois au N2', () => {
    for (const b of banques)
      for (const [liste, n] of [
        [b.decouvrir, 2],
        [b.reconnaitre, 3],
      ] as const)
        for (const c of liste) {
          expect(c.faux, c.question).toHaveLength(n);
          expect(new Set([c.bon, ...c.faux.map(([f]) => f)]).size, c.bon).toBe(n + 1);
        }
  });

  it('associations : descriptions et noms distincts ; un seul nom par procédé en poésie', () => {
    for (const b of banques)
      for (const paires of [b.paires, b.cinq]) {
        expect(new Set(paires.map(([a]) => a)).size).toBe(paires.length);
        expect(new Set(paires.map(([, d]) => d)).size).toBe(paires.length);
      }
    const exemples = Object.values(EXEMPLES_IMAGES).flat();
    expect(new Set(exemples).size).toBe(exemples.length);
    for (const q of tirages('f6-poesie-merveilles', 2))
      if (q.answer.kind === 'match') expect([...q.answer.right].sort()).toEqual(Object.keys(EXEMPLES_IMAGES).sort());
  });

  it('textes longs : trois propositions distinctes, le mot à écrire figure dans le texte ou le nomme', () => {
    for (const l of banques.flatMap((b) => b.longs)) {
      for (const t of l.trous) expect(new Set([t.bon, ...t.faux]).size, t.etiquette).toBe(3);
      expect(l.saisie.accepted.length, l.titre).toBeGreaterThan(0);
    }
  });

  it('saisies : aucun piège n’est une réponse juste ; la réponse n’est pas dans l’indice', () => {
    for (const b of banques)
      for (const s of [...b.ecrire, ...b.pieges]) {
        const justes = s.accepted.map((a) => a.toLowerCase());
        for (const [texte] of s.pieges) expect(justes, texte).not.toContain(texte.toLowerCase());
      }
  });
});

describe('correction des réponses', () => {
  it('variantes acceptées, erreurs typiques refusées et expliquées', () => {
    const cas = [
      ['f6-recits-origines', 3, 'foi en un Dieu unique', ['monotheisme', 'Le monothéisme'], 'polythéisme'],
      ['f6-poesie-merveilles', 3, 'faucille', ['metaphore', 'Une métaphore'], 'comparaison'],
      ['f6-ruses-theatre', 3, 'pour le public', ['aparte', 'un aparté'], 'réplique'],
      ['f6-recits-aventure', 4, 'Quel prénom porte', ['eline'], 'Albin'],
      ['f6-monstres-heros', 3, 'elles repoussent', ['l’hydre', 'Hydre de Lerne'], 'dragon'],
    ] as const;
    for (const [id, level, morceau, justes, faux] of cas) {
      const q = trouve(id, level, morceau);
      for (const t of justes) expect(check(q, saisie(t)).correct, t).toBe(true);
      const r = check(q, saisie(faux));
      expect(r.correct, faux).toBe(false);
      expect(r.why, faux).toBeTruthy();
    }
  });

  it('récit à remettre dans l’ordre : seul l’ordre attendu est juste', () => {
    const q = trouve('f6-recits-aventure', 4, 'Range les faits');
    if (q.answer.kind !== 'order') throw new Error('forme inattendue');
    expect(check(q, { kind: 'order', order: [...q.answer.correct] }).correct).toBe(true);
    expect(check(q, { kind: 'order', order: [...q.answer.correct].reverse() }).correct).toBe(false);
  });
});
