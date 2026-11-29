import { describe, expect, it } from 'vitest';
import { createRng } from '../rng.ts';
import { getSource } from '../sources.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { validateVariants } from '../validate.ts';
import { check } from '../check.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import type { Level } from '../types.ts';
import { NOTIONS, SKILLS } from './faible-densite.ts';
import { PROGRAMME } from './kit.ts';

describe('géographie 6e — Habiter un espace de faible densité', () => {
  it('compte les quatre notions du lot, à 5 niveaux', () => {
    expect(NOTIONS.map((n) => n.id)).toEqual([
      'g6-fortes-contraintes',
      'g6-espaces-agricoles',
      'g6-habiter-rural',
      'g6-vocabulaire-faible-densite',
    ]);
    for (const s of SKILLS) expect(s.levels).toBe(5);
  });

  it('génère des questions valides à chaque niveau, sources et glossaire complets', () => {
    for (const skill of SKILLS) {
      const levels = [1, 2, 3, 4, 5] as const;
      const questions = levels.flatMap((level) =>
        Array.from({ length: 40 }, (_, seed) => ({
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
      expect(skill.generate(createRng(1), 5).figure?.kind).toBe('document');
    }
  });

  it('cite une source du registre et une citation non vide pour chaque fait', () => {
    for (const n of NOTIONS) {
      const all = [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.ecrire ?? [])];
      for (const f of all) {
        expect(getSource(f.src ?? PROGRAMME), n.id).toBeDefined();
        expect(f.quote.trim().length, n.id).toBeGreaterThan(20);
        expect(f.explain.trim().length, n.id).toBeGreaterThan(0);
      }
    }
  });

  it('prévoit des erreurs typiques expliquées et assez de matière par niveau', () => {
    for (const n of NOTIONS) {
      expect(n.faits.length, n.id).toBeGreaterThanOrEqual(4);
      expect(n.paires3.length, n.id).toBe(3);
      expect(n.paires5.length, n.id).toBe(5);
      expect(n.libres.length, n.id).toBeGreaterThanOrEqual(3);
      expect(n.docs.length, n.id).toBeGreaterThanOrEqual(2);
      for (const f of n.faits) expect(f.wrong.length, n.id).toBeGreaterThanOrEqual(3);
      for (const l of n.libres) expect(l.traps.length, n.id).toBeGreaterThanOrEqual(2);
      for (const d of n.docs) for (const q of d.ecrire ?? []) expect(q.traps.length, n.id).toBeGreaterThanOrEqual(2);
    }
  });

  describe('repasse des quatre notions', () => {
    const chapitre = { id: 'g6-faible-densite', subject: 'geographie', grade: '6e' } as const;
    const tirages = (skill: (typeof SKILLS)[number], level: Level) =>
      Array.from({ length: 80 }, (_, seed) => skill.generate(createRng(seed), level));
    const juge = (accepted: readonly string[], text: string) =>
      check({ answer: { kind: 'text', accepted }, traps: [] } as unknown as Parameters<typeof check>[0], {
        kind: 'text',
        text,
      }).correct;
    const ecrites = (n: (typeof NOTIONS)[number]) => [...n.libres, ...n.docs.flatMap((d) => d.ecrire ?? [])];

    it('porte la version 2 et un sens conforme, de types variés', () => {
      for (const s of SKILLS) {
        expect(s.version, s.id).toBe(2);
        expect(s.sens, s.id).toHaveLength(1);
        expect(sensIssues(s), s.id).toEqual([]);
      }
      expect(new Set(SKILLS.map((s) => s.sens?.[0]?.type)).size).toBeGreaterThanOrEqual(3);
    });

    it('ne déclenche plus rien au détecteur', () => {
      for (const s of SKILLS) expect(analyzeSkill(s, chapitre).counts, s.id).toEqual({});
    });

    it('explique en 3 ou 4 bulles dont la dernière donne la réponse en gras', () => {
      for (const s of SKILLS) {
        for (const level of [1, 2, 3, 4, 5] as const) {
          for (const q of tirages(s, level)) {
            expect(q.steps.length, s.id).toBeGreaterThanOrEqual(3);
            expect(q.steps.length, s.id).toBeLessThanOrEqual(4);
            expect(q.steps.at(-1), s.id).toMatch(/\*\*.+\*\*/);
          }
        }
      }
    });

    it('fait écrire la réponse au niveau 5, avec au moins six questions et sans la souffler', () => {
      for (const n of NOTIONS) {
        expect(n.docs.flatMap((d) => d.ecrire ?? []).length, n.id).toBeGreaterThanOrEqual(6);
      }
      for (const s of SKILLS) {
        for (const q of tirages(s, 5)) {
          expect(q.answer.kind, s.id).toBe('text');
          if (q.answer.kind !== 'text') continue;
          for (const a of q.answer.accepted) {
            const mot = new RegExp(`(?<!\\p{L})${a}(?!\\p{L})`, 'iu');
            expect(q.hint, `${s.id} ${q.prompt}`).not.toMatch(mot);
            expect(q.steps.slice(0, -1).join(' '), `${s.id} ${q.prompt}`).not.toMatch(mot);
          }
        }
      }
    });

    it('ne souffle pas le mot manquant dans les textes à trous', () => {
      for (const s of SKILLS) {
        for (const q of tirages(s, 3)) {
          if (q.answer.kind !== 'cloze') continue;
          const blank = q.answer.blanks[0]!;
          const reponse = blank.mode === 'list' ? blank.options[blank.correct]! : blank.accepted[0]!;
          const mot = new RegExp(`(?<!\\p{L})${reponse}(?!\\p{L})`, 'iu');
          expect([q.hint, ...q.steps.slice(0, -1)].join(' '), `${s.id} ${reponse}`).not.toMatch(mot);
        }
      }
    });

    it('refuse chaque piège écrit et accepte articles, genre, nombre et absence d’accents', () => {
      for (const n of NOTIONS) {
        for (const l of ecrites(n)) {
          for (const t of l.traps) expect(juge(l.accepted, t.text), `${n.id} ${l.q} ${t.text}`).toBe(false);
          for (const a of l.accepted) expect(a, n.id).not.toMatch(/^(la|le) [aeéiouœ]/);
        }
      }
      const toutes = NOTIONS.flatMap(ecrites).flatMap((l) => l.accepted);
      expect(toutes).toEqual(
        expect.arrayContaining([
          'l’adaptation',
          'une céréalière',
          'cerealier',
          'prairie',
          'vivriere',
          'ecoumene',
          'sedentaires',
          'residence secondaire',
          'permafrost',
        ]),
      );
    });

    it('accepte les synonymes justes et impose l’initiale quand plusieurs mots conviennent', () => {
      const question = (debut: string) => {
        const trouvees = NOTIONS.flatMap(ecrites).filter((l) => l.q.includes(debut));
        expect(trouvees.length, debut).toBeGreaterThan(0);
        return trouvees;
      };
      const attendues: readonly (readonly [string, readonly string[]])[] = [
        ['à quoi sert cette réserve', ['à préserver', 'à conserver', 'garder', 'la garder', 'la conserver']],
        ['cette variété des êtres vivants', ['la diversité des espèces']],
        ['désigne cette opposition', ['une confrontation']],
        ['ces produits à transformer', ['ressources minières']],
        ['produit des céréales', ['un céréaliculteur', 'une céréalicultrice', 'cerealiculteur']],
        ['qui produit des céréales', ['la céréalicultrice']],
        ['nourrit le bétail sur place', ['pacage']],
        ['ce recul d’un espace rural', ['la désertification', 'le dépeuplement', 'depeuplement']],
        ['appelle-t-on ces logements', ['logements secondaires']],
      ];
      for (const [debut, reponses] of attendues) {
        for (const l of question(debut)) {
          for (const r of reponses) expect(juge(l.accepted, r), `${l.q} ${r}`).toBe(true);
        }
      }
      const initiales = [
        ['l’image qu’on se fait', 'r'],
        ['qualifie cette agriculture', 'v'],
        ['ces circulations de marchandises', 'f'],
        ['Les éleveurs de passage', 'n'],
      ] as const;
      for (const [debut, lettre] of initiales) {
        for (const l of question(debut)) expect(l.q).toContain(`commençant par « ${lettre} »`);
      }
      const trou = NOTIONS.flatMap((n) => n.faits).find((f) => f.gap[1] === ' est l’espace habité par l’humanité.');
      expect(trou?.gap[2]).toEqual(expect.arrayContaining(['œkoumène', 'oekoumène']));
    });

    it('propose au moins quatre mots dans chaque trou à liste, dont la réponse', () => {
      for (const n of NOTIONS) {
        for (const f of n.faits) {
          if (!f.choix) continue;
          expect(f.choix.length, f.q).toBeGreaterThanOrEqual(4);
          expect(f.choix, f.q).toContain(f.gap[2][0]);
        }
      }
    });

    it('n’interroge pas sur les consignes de classe', () => {
      for (const n of NOTIONS) {
        const enonces = [...n.faits, ...ecrites(n)].map((f) => f.q).join(' ');
        expect(enonces, n.id).not.toMatch(/Éduscol|programme|en classe/);
      }
    });
  });
});
