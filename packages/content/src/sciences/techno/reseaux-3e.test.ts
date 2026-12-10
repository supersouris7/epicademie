import { describe, expect, it } from 'vitest';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../../glossaires.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { createRng } from '../../rng.ts';
import { sensIssues } from '../../sens.ts';
import { getSource } from '../../sources.ts';
import type { Level, Question, Skill } from '../../types.ts';
import { validateVariants } from '../../validate.ts';
import { FAITS_RESEAUX_3E } from './donnees-reseaux-3e.ts';
import { TECHNO_CHAPTERS } from './index.ts';

const chapitre = TECHNO_CHAPTERS.find((c) => c.id === 't3-reseaux-cybersecurite')!;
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
const attendu = (q: Question) => (q.answer.kind === 'number' ? q.answer.value.n / q.answer.value.d : NaN);
const lignes = (q: Question) => (q.figure?.kind === 'document' ? q.figure.lines : []);

describe('technologie 3e : « Réseaux et cybersécurité »', () => {
  it('porte les quatre notions du lot, à 5 niveaux, en 3e et en technologie', () => {
    expect([chapitre.subject, chapitre.grade, chapitre.domain]).toEqual(['sciences', '3e', 'technologie']);
    expect(notions.map((s) => s.id)).toEqual([
      't3-donnees-stockage',
      't3-internet',
      't3-cybersecurite',
      't3-usages-responsables',
    ]);
    for (const s of notions) {
      expect(s.levels, s.id).toBe(5);
      expect(s.lesson.source, s.id).toContain('classe de 3e');
    }
  });

  it('faits : identifiants uniques, source du registre, citation non vide', () => {
    expect(new Set(FAITS_RESEAUX_3E.map((f) => f.id)).size).toBe(FAITS_RESEAUX_3E.length);
    for (const f of FAITS_RESEAUX_3E) {
      expect(getSource(f.source), f.id).toBeDefined();
      expect(f.citation.trim().length, f.id).toBeGreaterThan(5);
    }
  });

  it('chaque source citée porte un fait ; mots du mémo définis ; sens sourcé', () => {
    for (const s of notions) {
      for (const id of s.lesson.sources ?? []) {
        expect(getSource(id), id).toBeDefined();
        expect(
          FAITS_RESEAUX_3E.some((f) => f.source === id),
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
          expect(q.prompt, s.id).not.toMatch(/à les? |de les? |de une? |undefined/);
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

  it('stockage : conversions, durées et lectures en binaire recalculées', () => {
    const s = notion('t3-donnees-stockage');
    const lus = (q: Question) => lignes(q);
    for (const level of [3, 4, 5] as const)
      for (const q of tirages(s, level)) {
        const l = lus(q);
        const n = attendu(q);
        if (l.length === 2 && l[0]!.startsWith('Poids')) {
          const poids = l[0]!.split(': ')[1]!.split(' ').map(Number);
          const bits = l[1]!.split(': ')[1]!.split(' ').map(Number);
          expect(n, q.prompt).toBe(bits.reduce((a, b, i) => a + b * poids[i]!, 0));
        } else if (q.prompt.includes('en bits')) {
          expect(n, q.prompt).toBe(8 * Number(/(\d+) octets/.exec(q.prompt)![1]));
        } else if (q.prompt.includes('Écris sa taille en')) {
          expect(n, q.prompt).toBe(1000 * Number(/pèse (\d+)/.exec(q.prompt)![1]));
        } else if (q.prompt.includes('clé USB')) {
          const [, go, mo] = /(\d+) Go de mémoire.*pèse (\d+) Mo/.exec(q.prompt)!;
          expect(n, q.prompt).toBe((Number(go) * 1000) / Number(mo));
        } else if (q.prompt.includes('mémoire libre')) {
          const total = Number(/a (\d+) Go/.exec(q.prompt)![1]) * 1000;
          const [photos, musique, film] = l.map((x) => Number(x.split(': ')[1]!.replace(/[^\d]/g, '')));
          expect(n, q.prompt).toBe(total - photos! - musique! / 1000 - film! * 1000);
        }
      }
  });

  it('internet : débits et chemins recalculés dans les tables de routage', () => {
    const s = notion('t3-internet');
    const suivant = (tables: readonly string[], routeur: string, dest: string) => {
      const t = tables.find((x) => x.startsWith(`Table de ${routeur} :`))!;
      return new RegExp(`réseau ${dest} → (R\\d|livraison directe)`).exec(t)![1]!;
    };
    const chemin = (q: Question, depart: string, dest: string) => {
      const out = [depart];
      for (let courant = suivant(lignes(q), depart, dest); courant !== 'livraison directe';) {
        out.push(courant);
        courant = suivant(lignes(q), courant, dest);
      }
      return out;
    };
    for (const q of tirages(s, 3)) {
      if (q.answer.kind === 'text') {
        const [, depart, dest] = /routeur (R\d) avec pour destination le réseau (\w)/.exec(q.prompt)!;
        expect(q.answer.accepted[0], q.prompt).toBe(suivant(lignes(q), depart!, dest!));
      } else {
        const [, taille, debit] = /de (\d+) Mo .* de (\d+) Mo par/.exec(q.prompt)!;
        expect(attendu(q), q.prompt).toBe(Number(taille) / Number(debit));
      }
    }
    for (const q of tirages(s, 4)) {
      if (q.answer.kind === 'order') {
        const [, depart, dest] = /routeur (R\d) vers le réseau (\w)/.exec(q.prompt)!;
        const attendue = chemin(q, depart!, dest!);
        expect(
          q.answer.correct.map((i) => (q.answer.kind === 'order' ? q.answer.items[i] : '')),
          q.prompt,
        ).toEqual(attendue);
      } else {
        const [, go, debit] = /de (\d+) Go .* débit de (\d+) Mo/.exec(q.prompt)!;
        expect(attendu(q), q.prompt).toBe((Number(go) * 1000) / Number(debit));
      }
    }
    for (const q of tirages(s, 5)) {
      if (lignes(q)[0]?.startsWith('Table')) {
        const [, depart, dest] = /part du routeur (R\d) vers le réseau (\w)/.exec(q.prompt)!;
        expect(attendu(q), q.prompt).toBe(chemin(q, depart!, dest!).length);
      } else {
        const [, mo, debit] = /de (\d+) Mo .* de (\d+) mégabits/.exec(q.prompt)!;
        expect(attendu(q), q.prompt).toBe((Number(mo) * 8) / Number(debit));
      }
    }
  });

  it('cybersécurité : les décomptes de données personnelles sont recalculés', () => {
    const personnelles = [
      'nom de famille',
      'adresse électronique',
      'position',
      'numéro de téléphone',
      'identifiant',
      'adresse postale',
    ];
    const s = notion('t3-cybersecurite');
    for (const level of [4, 5] as const)
      for (const q of tirages(s, level).filter((x) => x.answer.kind === 'number')) {
        const k = lignes(q).filter((x) => personnelles.some((p) => x.includes(p))).length;
        expect(attendu(q), q.prompt).toBe(k);
      }
  });

  it('usages : le numéro désigné est celui du fait demandé', () => {
    const s = notion('t3-usages-responsables');
    const mots: Record<string, RegExp> = {
      'une usurpation d’identité': /faux profil|nom et la photo/,
      'du cyberharcèlement': /méchants|moque/,
      'une atteinte à la vie privée': /sans lui demander|conversation privée/,
      'une reproduction illicite d’une œuvre': /photographe|chanson/,
      'un accès frauduleux à un compte': /mot de passe d’un camarade|session d’un camarade/,
    };
    for (const q of tirages(s, 5)) {
      const cible = /représente (.+)\.$/.exec(q.prompt)![1]!;
      const ligne = lignes(q)[attendu(q) - 1]!;
      expect(mots[cible]!.test(ligne), `${q.prompt} / ${ligne}`).toBe(true);
    }
  });
});
