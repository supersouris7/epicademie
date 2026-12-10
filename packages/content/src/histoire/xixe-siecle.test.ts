import { describe, expect, it } from 'vitest';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import type { Level } from '../types.ts';
import { getSource } from '../sources.ts';
import { GLOSSAIRE } from './glossaire.ts';
import { PREUVES } from './xixe-siecle-sources.ts';
import { NOTIONS, SKILLS } from './xixe-siecle.ts';

const preuves = (n: (typeof NOTIONS)[number]) => [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.qs), ...n.frise];

const ecrites = (n: (typeof NOTIONS)[number]) => [
  ...n.libres.map((l) => ({ ...l, montre: l.q })),
  ...n.docs.flatMap((d) => d.qs.map((q) => ({ ...q, montre: [d.title, ...d.lines, q.q].join(' ') }))),
];

/** La réponse figure-t-elle, en mots entiers, dans le texte montré ? */
const contient = (texte: string, reponse: string) =>
  new RegExp(`(?<!\\p{L}|\\d)${reponse.toLowerCase()}(?!\\p{L}|\\d)`, 'u').test(texte.toLowerCase());

describe('histoire 4e — L’Europe et le monde au XIXe siècle', () => {
  it('repasse : mêmes identifiants, 5 niveaux, version 2, un sens conforme par notion', () => {
    expect(SKILLS.map((s) => s.id)).toEqual([
      'h4-revolution-industrielle',
      'h4-conquetes-coloniales',
      'h4-abolition-esclavage',
    ]);
    for (const s of SKILLS) {
      expect([s.levels, s.version, s.sens?.length], s.id).toEqual([5, 2, 1]);
      expect(sensIssues(s), s.id).toEqual([]);
    }
  });

  it('cite pour chaque fait une source du registre, déclarée par la notion, et une citation', () => {
    for (const p of Object.values(PREUVES)) {
      expect(getSource(p.source), p.source).toBeDefined();
      expect(p.quote.trim().length, p.source).toBeGreaterThan(10);
    }
    NOTIONS.forEach((n, i) => {
      for (const p of preuves(n)) {
        expect(p.source, n.id).toBeDefined();
        expect(SKILLS[i]!.lesson.sources, n.id).toContain(p.source);
      }
      expect(SKILLS[i]!.lesson.sources, n.id).toContain('cycle4-2020');
      expect(SKILLS[i]!.lesson.sources, n.id).toContain('eduscol-4e-xixe');
    });
  });

  it('prévoit des erreurs typiques expliquées et assez de matière', () => {
    for (const n of NOTIONS) {
      expect(n.faits.length, n.id).toBeGreaterThanOrEqual(6);
      expect(n.paires3.length, n.id).toBe(3);
      expect(n.paires5.length, n.id).toBe(5);
      expect(n.libres.length, n.id).toBeGreaterThanOrEqual(3);
      expect(n.docs.length, n.id).toBeGreaterThanOrEqual(2);
      for (const f of n.faits) expect(f.wrong.length, n.id).toBeGreaterThanOrEqual(3);
      for (const l of ecrites(n)) {
        expect(l.traps.length, n.id).toBeGreaterThanOrEqual(2);
        const accepted = new Set(l.accepted.map((a) => a.toLowerCase()));
        expect(
          l.traps.filter((x) => accepted.has(x.text.toLowerCase())),
          l.q,
        ).toEqual([]);
      }
    }
  });

  it('range chaque frise du plus ancien au plus récent', () => {
    for (const n of NOTIONS) {
      expect(n.frise.length, n.id).toBeGreaterThanOrEqual(4);
      // Premier nombre écrit ; « milieu du XVe siècle » (sans chiffre arabe) précède toutes les années du chapitre.
      const years = n.frise.map((r) => Number(/\d+/.exec(r.date)?.[0] ?? 1400));
      expect(
        [...years].sort((a, b) => a - b),
        n.id,
      ).toEqual(years);
      expect(new Set(years).size, n.id).toBe(years.length);
    }
  });

  it('saisie : ni la consigne, ni le document, ni l’indice ne contiennent une réponse acceptée', () => {
    for (const n of NOTIONS) {
      for (const l of ecrites(n)) {
        for (const answer of l.accepted) {
          expect(contient(`${l.montre} ${l.indice}`, answer), `${l.q} → ${answer}`).toBe(false);
        }
      }
      for (const f of n.faits) {
        const [avant, apres, accepted] = f.gap;
        for (const answer of accepted) {
          expect(contient(`${avant} … ${apres} ${f.indice}`, answer), `${avant} → ${answer}`).toBe(false);
        }
        expect(contient(f.indice, f.a), f.q).toBe(false);
      }
    }
  });

  it('remise en ordre : la réponse reprend les dates de la frise, dans l’ordre', () => {
    for (const n of NOTIONS) {
      const annees = (texte: string) => texte.match(/\d{4}/g);
      expect(annees(n.ordre!.reponse), n.id).toEqual(annees(n.frise.map((r) => r.date.slice(0, 4)).join(' ')));
    }
  });

  it('le détecteur ne signale plus rien et la dernière bulle donne la réponse en gras', () => {
    for (const s of SKILLS) {
      const report = analyzeSkill(s, { id: 'h4-europe-monde-xixe', subject: 'histoire', grade: '4e' });
      expect({ id: s.id, counts: report.counts, words: report.words }).toEqual({ id: s.id, counts: {}, words: [] });
      for (const level of [1, 2, 3, 4, 5] as readonly Level[]) {
        for (let seed = 1; seed <= 30; seed++) {
          expect(s.generate(createRng(seed), level).steps.at(-1), `${s.id} N${level}`).toContain('**');
        }
      }
    }
  });

  it('définit au glossaire les termes nouveaux, sans doublon de forme', () => {
    const forms = GLOSSAIRE.flatMap((g) => [...new Set(g.forms.map((f) => f.toLowerCase()))]);
    for (const w of [
      'industrialisation',
      'révolution industrielle',
      'salariat',
      'question sociale',
      'socialisme',
      'émigration',
      'métropole',
      'protectorat',
      'indigènes',
      'société coloniale',
      'abolition',
      'abolitionniste',
      'décret',
      'affranchi',
      'autochtones',
      'colons',
      'syndicats',
      'convention',
    ]) {
      expect(
        forms.filter((f) => f === w),
        w,
      ).toHaveLength(1);
    }
  });
});
