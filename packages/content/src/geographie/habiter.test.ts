import { describe, expect, it } from 'vitest';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import type { Level } from '../types.ts';
import { NOTIONS, SKILLS } from './habiter.ts';
import { PROGRAMME } from './kit.ts';

describe('géographie cm2 — Mieux habiter', () => {
  it('compte les quatre notions du lot, à 5 niveaux', () => {
    expect(NOTIONS.map((n) => n.id)).toEqual([
      'gcm2-nature-ville',
      'gcm2-recycler',
      'gcm2-ecoquartier',
      'gcm2-transition',
    ]);
    for (const s of SKILLS) expect(s.levels).toBe(5);
  });

  it('cite une source du registre et une citation non vide pour chaque fait', () => {
    for (const n of NOTIONS) {
      const all = [...n.faits, ...n.libres, ...n.docs.flatMap((d) => [...d.qs, ...(d.ecrire ?? [])])];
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
      expect(n.docs.length, n.id).toBeGreaterThanOrEqual(3);
    }
  });

  it('annonce la classe de CM2 sur chaque texte à lire', () => {
    for (const s of SKILLS) {
      expect(s.lesson.source).toContain('classe de CM2');
      for (let seed = 0; seed < 20; seed++) {
        const { figure } = s.generate(createRng(seed), 5);
        expect(figure?.kind === 'document' ? figure.credit : '').toContain('CM2');
      }
    }
  });

  it('fait ranger les choix face aux déchets dans l’ordre de priorité cité', () => {
    const skill = SKILLS.find((s) => s.id === 'gcm2-recycler')!;
    expect(skill.lesson.sources).toContain('ecologie-economie-circulaire');
    const orders = Array.from({ length: 20 }, (_, seed) => skill.generate(createRng(seed), 3)).flatMap((q) =>
      q.answer.kind === 'order' ? [{ ...q, answer: q.answer }] : [],
    );
    expect(orders.length).toBeGreaterThan(0);
    for (const q of orders) {
      expect(q.answer.correct.map((i) => q.answer.items[i])).toEqual([
        'éviter de produire le déchet',
        'réutiliser un déchet',
        'recycler',
        'valoriser d’une autre façon',
      ]);
      expect(q.prompt).not.toContain('plus petit');
      expect(q.steps.at(-1)).toContain('**éviter de produire le déchet**');
    }
  });

  it('ne déclenche plus aucun indice du détecteur', () => {
    for (const s of SKILLS) {
      const report = analyzeSkill(s, { id: 'gcm2-habiter', subject: 'geographie', grade: 'cm2' });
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
      const all = [...n.faits, ...n.libres, ...n.docs.flatMap((d) => [...d.qs, ...(d.ecrire ?? [])])];
      for (const f of all) {
        expect(f.indice?.length, f.q).toBeGreaterThan(0);
        expect(f.bulles, f.q).toHaveLength(2);
      }
    }
    for (const s of SKILLS) {
      for (const level of [1, 2, 3, 4, 5] as Level[]) {
        for (let seed = 1; seed <= 30; seed++) {
          const q = s.generate(createRng(seed), level);
          if (q.answer.kind === 'match') continue;
          expect(q.steps.at(-1), q.prompt).toMatch(/\*\*.+\*\*/);
          expect(q.steps.slice(0, -1).join(' '), q.prompt).not.toContain('**');
        }
      }
    }
  });

  it('n’écrit pas la réponse saisie dans l’énoncé, l’indice ni les bulles qui précèdent', () => {
    for (const n of NOTIONS) {
      const ecrites = [...n.libres, ...n.docs.flatMap((d) => d.ecrire ?? [])];
      const saisies = [
        ...ecrites.map((l) => ({ ...l, enonce: l.q, reponses: l.accepted })),
        ...n.faits.map((f) => ({ ...f, enonce: `${f.gap[0]} ${f.gap[1]}`, reponses: f.gap[2] })),
      ];
      for (const x of saisies) {
        const aides = [x.indice ?? '', ...(x.bulles ?? [])];
        // « développement » fait partie de l’énoncé : seules les réponses d’au moins quatre lettres comptent.
        for (const a of x.reponses.filter((r) => r.length > 3)) {
          const mot = new RegExp(`(?<![\\p{L}-])${a}(?![\\p{L}])`, 'iu');
          for (const texte of [x.enonce, ...aides]) expect(texte, x.q).not.toMatch(mot);
        }
      }
    }
  });

  it('refuse les pièges parmi les réponses acceptées', () => {
    for (const n of NOTIONS) {
      for (const l of [...n.libres, ...n.docs.flatMap((d) => d.ecrire ?? [])]) {
        for (const t of l.traps) expect(l.accepted, l.q).not.toContain(t.text);
      }
    }
  });

  it('fait écrire les trous du niveau 3, sauf listes d’au moins quatre propositions proches', () => {
    for (const n of NOTIONS) {
      const listes = n.faits.flatMap((f) => (f.choix ? [f.choix] : []));
      expect(listes.length, n.id).toBeLessThanOrEqual(1);
      for (const choix of listes) expect(choix.length, n.id).toBeGreaterThanOrEqual(4);
    }
  });

  it('ne donne aucune aide au niveau 4 : ni début de mot, ni titre de la notion, ni redite d’une couleur', () => {
    for (const n of NOTIONS) {
      for (const l of n.libres) {
        expect(l.q).not.toMatch(/(commence par|en) « \p{L}+ »/u);
        expect(l.q).not.toMatch(/couleur de la trame/);
        expect(l.accepted).not.toContain('transition');
      }
    }
  });

  it('n’emploie plus « berge », que la source citée ne définit pas', () => {
    expect(JSON.stringify(NOTIONS)).not.toMatch(/berge/i);
  });
});
