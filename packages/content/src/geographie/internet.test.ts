import { describe, expect, it } from 'vitest';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import type { Level } from '../types.ts';
import { NOTIONS, SKILLS } from './internet.ts';
import { PROGRAMME } from './kit.ts';

describe('géographie cm2 — Communiquer grâce à Internet', () => {
  it('compte les quatre notions du lot, à 5 niveaux', () => {
    expect(NOTIONS.map((n) => n.id)).toEqual([
      'gcm2-internet-reseau',
      'gcm2-internet-cables',
      'gcm2-internet-inegalites',
      'gcm2-internet-usages',
    ]);
    for (const s of SKILLS) expect(s.levels).toBe(5);
  });

  it('cite une source du registre et une citation non vide pour chaque fait', () => {
    for (const n of NOTIONS) {
      const all = [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.qs)];
      for (const f of all) {
        expect(getSource(f.src ?? PROGRAMME), n.id).toBeDefined();
        expect(f.quote.trim().length, n.id).toBeGreaterThan(20);
        expect(f.explain.trim().length, n.id).toBeGreaterThan(0);
      }
    }
  });

  it('prévoit au moins deux erreurs typiques expliquées par fait', () => {
    for (const n of NOTIONS) {
      for (const f of n.faits) {
        expect(f.wrong.length, n.id).toBeGreaterThanOrEqual(3);
        for (const w of f.wrong) expect(w.why.trim().length, n.id).toBeGreaterThan(0);
      }
      for (const l of n.libres) expect(l.traps.length, n.id).toBeGreaterThanOrEqual(2);
      for (const d of n.docs) for (const q of d.qs) expect(q.wrong.length, n.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('propose assez de matière pour varier les niveaux', () => {
    for (const n of NOTIONS) {
      expect(n.faits.length, n.id).toBeGreaterThanOrEqual(4);
      expect(n.paires3.length, n.id).toBe(3);
      expect(n.paires5.length, n.id).toBe(5);
      expect(n.libres.length, n.id).toBeGreaterThanOrEqual(3);
      expect(n.docs.length, n.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('accepte les synonymes justes en saisie', () => {
    const accepted = (id: string) => {
      const n = NOTIONS.find((x) => x.id === id);
      return [...(n?.faits.flatMap((f) => f.gap[2]) ?? []), ...(n?.libres.flatMap((l) => l.accepted) ?? [])];
    };
    expect(accepted('gcm2-internet-reseau')).toEqual(expect.arrayContaining(['planétaire', 'informations']));
    expect(accepted('gcm2-internet-inegalites')).toContain('chuté');
    expect(accepted('gcm2-internet-usages')).toEqual(expect.arrayContaining(['instantanéité', 'personnelle']));
  });

  it('place la réponse dans chaque trou à liste, et propose un texte à lire par notion de plus', () => {
    for (const n of NOTIONS) {
      for (const f of n.faits) if (f.choix) expect(f.choix, f.q).toContain(f.gap[2][0]);
      expect(n.docs.length, n.id).toBeGreaterThanOrEqual(3);
    }
  });

  it('ne déclenche plus aucun indice du détecteur', () => {
    for (const s of SKILLS) {
      const report = analyzeSkill(s, { id: 'gcm2-internet', subject: 'geographie', grade: 'cm2' });
      expect({ id: s.id, counts: report.counts, words: report.words }).toEqual({ id: s.id, counts: {}, words: [] });
    }
  });

  it('donne à chaque notion sa version 2 et un sens conforme', () => {
    for (const s of SKILLS) {
      expect(s.version, s.id).toBe(2);
      expect(s.sens, s.id).toHaveLength(1);
      expect(sensIssues(s), s.id).toEqual([]);
    }
  });

  it('guide chaque question : indice propre, et réponse en gras dans la dernière bulle seulement', () => {
    for (const n of NOTIONS) {
      const all = [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.qs)];
      for (const f of all) {
        expect(f.indice?.length, f.q).toBeGreaterThan(0);
        expect(f.bulles, f.q).toHaveLength(2);
      }
    }
    for (const s of SKILLS) {
      for (const level of [1, 2, 3, 4, 5] as Level[]) {
        for (let seed = 1; seed <= 20; seed++) {
          const q = s.generate(createRng(seed), level);
          if (q.answer.kind === 'match') continue;
          expect(q.steps.at(-1), q.prompt).toMatch(/\*\*.+\*\*/);
          expect(q.steps.slice(0, -1).join(' '), q.prompt).not.toContain('**');
        }
      }
    }
  });

  it('n’écrit pas la réponse saisie dans l’indice ni dans les bulles qui précèdent', () => {
    for (const n of NOTIONS) {
      const saisies = [
        ...n.libres.map((l) => ({ ...l, reponses: l.accepted })),
        ...n.faits.map((f) => ({ ...f, reponses: f.gap[2] })),
      ];
      for (const x of saisies) {
        const aides = [x.indice ?? '', ...(x.bulles ?? [])].join(' ').toLowerCase();
        for (const a of x.reponses.filter((r) => r.length > 3)) expect(aides, x.q).not.toContain(a.toLowerCase());
      }
    }
  });
});
