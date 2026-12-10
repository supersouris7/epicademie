import { describe, expect, it } from 'vitest';
import { getSource } from '../sources.ts';
import { zoneIds } from '../cartes.ts';
import { createRng } from '../rng.ts';
import { check } from '../check.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import type { Level } from '../types.ts';
import { PROGRAMME } from './kit.ts';
import { METROPOLES, NOTIONS, SKILLS } from './metropole.ts';

describe('géographie 6e — Habiter une métropole', () => {
  it('compte les cinq notions du lot, à 5 niveaux', () => {
    expect(NOTIONS.map((n) => n.id)).toEqual([
      'g6-metropoles-monde',
      'g6-ville-peripheries',
      'g6-mobilites',
      'g6-vocabulaire-urbain',
      'g6-ville-demain',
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

  it('prévoit des erreurs typiques expliquées et assez de matière pour les niveaux', () => {
    for (const n of NOTIONS) {
      for (const f of n.faits) {
        expect(f.wrong.length, n.id).toBeGreaterThanOrEqual(3);
        for (const w of f.wrong) expect(w.why.trim().length, n.id).toBeGreaterThan(0);
        if (f.choix) expect(f.choix, n.id).toContain(f.gap[2][0]);
      }
      for (const l of n.libres) expect(l.traps.length, n.id).toBeGreaterThanOrEqual(2);
      for (const d of n.docs) {
        for (const q of d.qs) expect(q.wrong.length, n.id).toBeGreaterThanOrEqual(2);
        for (const q of d.ecrire ?? []) expect(q.traps.length, n.id).toBeGreaterThanOrEqual(2);
      }
      expect(n.faits.length, n.id).toBeGreaterThanOrEqual(5);
      expect(n.paires3.length, n.id).toBe(3);
      expect(n.paires5.length, n.id).toBe(5);
      expect(n.libres.length, n.id).toBeGreaterThanOrEqual(3);
      expect(n.docs.length, n.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('propose au moins six questions différentes au niveau 5', () => {
    for (const n of NOTIONS) {
      expect(n.docs.flatMap((d) => [...d.qs, ...(d.ecrire ?? [])]).length, n.id).toBeGreaterThanOrEqual(6);
    }
  });

  it('n’interroge ni sur les consignes de classe ni sur des seuils statistiques', () => {
    for (const n of NOTIONS) {
      const enonces = [...n.faits, ...n.libres, ...n.docs.flatMap((d) => [...d.qs, ...(d.ecrire ?? [])])]
        .map((f) => f.q)
        .join(' ');
      expect(enonces, n.id).not.toMatch(/Éduscol|programme|en classe|%|PIB/);
    }
  });

  it('annonce la classe de sixième dans la leçon et sous les textes à lire', () => {
    for (const s of SKILLS) {
      expect(s.lesson.source).toContain('classe de sixième');
      const { figure } = s.generate(createRng(1), 5);
      expect(figure?.kind === 'document' ? figure.credit : '').toContain('sixième');
    }
  });

  it('fait localiser les grandes métropoles sur le planisphère', () => {
    const skill = SKILLS.find((s) => s.id === 'g6-metropoles-monde')!;
    expect(skill.lesson.sources).toContain('ghsl-atlas-2018');
    const questions = ([1, 3] as const).flatMap((level) =>
      Array.from({ length: 40 }, (_, seed) => skill.generate(createRng(seed), level)).filter(
        (q) => q.figure?.kind === 'map',
      ),
    );
    expect(questions.some((q) => q.answer.kind === 'zone')).toBe(true);
    expect(questions.some((q) => q.answer.kind === 'choice')).toBe(true);
    for (const m of METROPOLES) {
      expect(zoneIds('monde')).toContain(m.continent);
      expect(skill.lesson.sources).toContain(m.src);
      expect(getSource(m.src), m.nom).toBeDefined();
    }
    expect(new Set(METROPOLES.map((m) => m.continent))).toContain('europe');
    expect(new Set(METROPOLES.map((m) => m.continent))).toContain('afrique');
    for (const q of questions) expect(q.steps.join(' ')).not.toMatch(/Most of them/);
  });

  it('fait ranger les espaces du centre vers la périphérie', () => {
    const skill = SKILLS.find((s) => s.id === 'g6-ville-peripheries')!;
    const orders = Array.from({ length: 20 }, (_, seed) => skill.generate(createRng(seed), 3)).flatMap((q) =>
      q.answer.kind === 'order' ? [q.answer] : [],
    );
    expect(orders.length).toBeGreaterThan(0);
    for (const a of orders) {
      expect(a.correct.map((i) => a.items[i])).toEqual(['la ville-centre', 'la banlieue', 'la couronne']);
    }
  });

  describe('repasse des quatre premières notions', () => {
    const repassees = SKILLS.slice(0, 4);
    const chapitre = { id: 'g6-habiter-metropole', subject: 'geographie', grade: '6e' } as const;
    const tirages = (skill: (typeof SKILLS)[number], level: Level) =>
      Array.from({ length: 60 }, (_, seed) => skill.generate(createRng(seed), level));

    it('porte la version 2 et un sens conforme', () => {
      for (const s of repassees) {
        expect(s.version, s.id).toBe(2);
        expect(s.sens, s.id).toHaveLength(1);
        expect(sensIssues(s), s.id).toEqual([]);
      }
    });

    it('ne déclenche plus rien au détecteur', () => {
      for (const s of repassees) expect(analyzeSkill(s, chapitre).counts, s.id).toEqual({});
    });

    it('explique en 3 ou 4 bulles dont la dernière donne la réponse en gras', () => {
      for (const s of repassees) {
        for (const level of [1, 2, 3, 4, 5] as const) {
          for (const q of tirages(s, level)) {
            expect(q.steps.length, s.id).toBeGreaterThanOrEqual(3);
            expect(q.steps.length, s.id).toBeLessThanOrEqual(4);
            expect(q.steps.at(-1), s.id).toMatch(/\*\*.+\*\*/);
          }
        }
      }
    });

    it('demande d’écrire la réponse au niveau 5, sans la donner dans l’indice', () => {
      for (const s of repassees) {
        for (const q of tirages(s, 5)) {
          expect(q.answer.kind, s.id).toBe('text');
          if (q.answer.kind !== 'text') continue;
          const indice = q.hint.toLowerCase();
          for (const a of q.answer.accepted) expect(indice, `${s.id} ${q.prompt}`).not.toContain(a.toLowerCase());
        }
      }
    });

    it('accepte article et absence d’accents, et refuse chaque piège', () => {
      for (const n of NOTIONS.slice(0, 4)) {
        for (const l of [...n.libres, ...n.docs.flatMap((d) => d.ecrire ?? [])]) {
          const answer = { kind: 'text', accepted: l.accepted } as const;
          for (const t of l.traps) {
            expect(
              check({ answer, traps: [] } as unknown as Parameters<typeof check>[0], { kind: 'text', text: t.text })
                .correct,
              `${n.id} ${t.text}`,
            ).toBe(false);
          }
          for (const a of l.accepted) expect(a, n.id).not.toMatch(/^(la|le) [aeéiou]|^une (habitant|urbain)$/i);
        }
      }
      const accepted = NOTIONS[0]!.libres.flatMap((l) => l.accepted);
      expect(accepted).toEqual(expect.arrayContaining(['metropole', 'une métropole', 'l’habitant', 'visiteur']));
    });

    it('accepte le féminin, le pluriel invariable et les synonymes attendus à l’écrit', () => {
      const [monde, , mobilites, vocabulaire] = NOTIONS;
      const questions = (n: (typeof NOTIONS)[number]) => [...n.libres, ...n.docs.flatMap((d) => d.ecrire ?? [])];
      const verifie = (n: (typeof NOTIONS)[number], enonce: RegExp, formes: readonly string[]) => {
        const q = questions(n).find((l) => enonce.test(l.q));
        expect(q, String(enonce)).toBeDefined();
        const question = { answer: { kind: 'text', accepted: q!.accepted }, traps: [] };
        for (const text of formes) {
          expect(
            check(question as unknown as Parameters<typeof check>[0], { kind: 'text', text }).correct,
            `${n.id} ${q!.q} ${text}`,
          ).toBe(true);
        }
      };
      const touriste = ['une touriste', 'la touriste'];
      verifie(monde!, /venue quelques jours/, touriste);
      verifie(monde!, /chaque membre de la famille/, touriste);
      verifie(monde!, /théâtres et les concerts/, ['artistique', 'culturelle']);
      verifie(mobilites!, /quatre lettres/, ['flux', 'un flux', 'des flux', 'les flux']);
      const immeubles = [
        'des gratte-ciel',
        'les gratte-ciel',
        'tour',
        'une tour',
        'la tour',
        'les tours',
        'building',
        'des buildings',
        'les buildings',
      ];
      verifie(vocabulaire!, /immeuble très élevé/, immeubles);
      verifie(vocabulaire!, /immeubles du centre/, immeubles);
    });

    it('réserve la carte aux trois premiers niveaux', () => {
      for (const level of [4, 5] as const) {
        expect(tirages(SKILLS[0]!, level).some((q) => q.figure?.kind === 'map')).toBe(false);
      }
    });

    it('propose au moins quatre mots dans chaque trou à liste', () => {
      for (const n of NOTIONS.slice(0, 4)) {
        for (const f of n.faits) if (f.choix) expect(f.choix.length, f.q).toBeGreaterThanOrEqual(4);
      }
    });
  });
});
