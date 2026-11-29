import { describe, expect, it } from 'vitest';
import { createRng } from '../rng.ts';
import { getSource } from '../sources.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { validateVariants } from '../validate.ts';
import type { Level } from '../types.ts';
import { LIGNES_COMMUNES } from './communes-insee.ts';
import { PAYS_UE, REGIONS } from './donnees.generated.ts';
import { GEOGRAPHIE_CHAPTERS } from './index.ts';
import { PROGRAMME_C4 } from './kit.ts';
import { ENTREES, LIGNES_REGIONS, NOTIONS as REPERES, SKILLS as SKILLS_REPERES } from './reperes-brevet.ts';
import { NOTIONS as METHODE, SKILLS as SKILLS_METHODE, questionEchelle } from './methode-brevet.ts';

const LEVELS = [1, 2, 3, 4, 5] as const;
const NOTIONS = [...REPERES, ...METHODE];
const SKILLS = [...SKILLS_REPERES, ...SKILLS_METHODE];
const chapter = GEOGRAPHIE_CHAPTERS.find((c) => c.id === 'g3-reperes-brevet')!;
const questions = (id: string, level: Level, n = 80) => {
  const skill = SKILLS.find((s) => s.id === id)!;
  return Array.from({ length: n }, (_, seed) => ({
    traps: [],
    targetSeconds: 20,
    ...skill.generate(createRng(seed), level),
    skillId: skill.id,
    level,
    seed,
  }));
};
const citees = (n: (typeof NOTIONS)[number]) => [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.ecrire ?? [])];

describe('géographie 3e — Repères et méthode (brevet)', () => {
  it('publie les quatre notions du lot, à 5 niveaux', () => {
    expect(SKILLS.map((s) => [s.id, s.version, s.levels])).toEqual([
      ['g3-reperes-france', 1, 5],
      ['g3-reperes-ue', 1, 5],
      ['g3-lire-carte', 1, 5],
      ['g3-croquis', 1, 5],
    ]);
    expect(chapter.grade).toBe('3e');
    expect(chapter.skills).toEqual(SKILLS);
  });

  it('génère des questions valides, avec sources, glossaire et sens', () => {
    for (const skill of SKILLS) {
      expect(validateVariants(LEVELS.flatMap((l) => questions(skill.id, l))), skill.id).toEqual([]);
      expect(sourceIssues(skill), skill.id).toEqual([]);
      expect(glossaryIssues({ skill, chapter }), skill.id).toEqual([]);
      expect(skill.sens?.length, skill.id).toBeGreaterThan(0);
      expect(sensIssues(skill), skill.id).toEqual([]);
      expect(skill.lesson.sources?.[0], skill.id).toBe(PROGRAMME_C4);
      expect(skill.lesson.source, skill.id).toContain('troisième');
    }
  });

  it('explique sans adulte : aucun signalement du détecteur de lisibilité', () => {
    for (const skill of SKILLS) {
      const report = analyzeSkill(skill, chapter);
      expect({ id: skill.id, counts: report.counts }).toEqual({ id: skill.id, counts: {} });
    }
  });

  it('cite une source du registre et une citation pour chaque fait, toutes déclarées par la notion', () => {
    for (const [i, n] of NOTIONS.entries()) {
      for (const f of citees(n)) {
        const id = f.src ?? PROGRAMME_C4;
        expect(getSource(id), `${n.id} ${id}`).toBeDefined();
        expect(f.quote.trim().length, n.id).toBeGreaterThan(10);
        expect(SKILLS[i]!.lesson.sources, `${n.id} ${id}`).toContain(id);
      }
    }
  });

  it('prévoit des erreurs typiques expliquées et assez de matière par niveau', () => {
    for (const n of NOTIONS) {
      expect(n.faits.length, n.id).toBeGreaterThanOrEqual(6);
      expect(n.libres.length, n.id).toBeGreaterThanOrEqual(5);
      expect(n.docs.length, n.id).toBeGreaterThanOrEqual(3);
      for (const f of n.faits) {
        expect(f.wrong.length, f.q).toBeGreaterThanOrEqual(3);
        if (f.choix) expect(f.choix, f.q).toContain(f.gap[2][0]);
        // La réponse du texte à trous ne figure pas déjà dans la phrase.
        for (const a of f.gap[2]) expect(`${f.gap[0]} ${f.gap[1]}`.split(/\P{L}+/u), f.q).not.toContain(a);
      }
      for (const l of n.libres) expect(l.traps.length, l.q).toBeGreaterThanOrEqual(2);
      for (const d of n.docs) {
        expect(d.qs, d.title).toEqual([]);
        expect(d.ecrire?.length, d.title).toBeGreaterThanOrEqual(2);
        for (const q of d.ecrire ?? []) expect(q.traps.length, q.q).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('monte en difficulté : trois choix, puis saisie, puis texte à lire sans proposition', () => {
    for (const s of SKILLS) {
      for (const q of questions(s.id, 1)) {
        expect(q.answer.kind === 'choice' && q.answer.options.length, s.id).toBe(3);
      }
      expect(
        questions(s.id, 3).every((q) => ['cloze', 'order', 'zone', 'text'].includes(q.answer.kind)),
        s.id,
      ).toBe(true);
      expect(
        questions(s.id, 4).every((q) => ['text', 'match', 'zone'].includes(q.answer.kind)),
        s.id,
      ).toBe(true);
      for (const q of questions(s.id, 5)) {
        expect(q.figure?.kind, s.id).toBe('document');
        expect(q.answer.kind, s.id).toBe('text');
      }
    }
  });

  it('interroge sur la carte : zones à toucher aux niveaux 3 et 4, différentes d’un niveau à l’autre', () => {
    for (const id of ['g3-reperes-france', 'g3-reperes-ue', 'g3-croquis']) {
      const cibles = (level: Level) =>
        new Set(
          questions(id, level, 300)
            .filter((q) => q.answer.kind === 'zone')
            .map((q) => (q.answer.kind === 'zone' ? q.answer.zone : '')),
        );
      expect(cibles(3).size, id).toBeGreaterThanOrEqual(3);
      expect(cibles(4).size, id).toBeGreaterThanOrEqual(2);
    }
  });

  it('donne les chefs-lieux et les régions des fichiers du Code officiel géographique', () => {
    for (const [ville, ligne] of Object.entries(LIGNES_REGIONS)) {
      const [code, commune, , , nom] = ligne.split(',').map((c) => c.replaceAll('"', ''));
      expect(REGIONS.find((r) => r.code === code)?.chefLieu, ville).toBe(ville);
      expect(REGIONS.find((r) => r.code === code)?.name, ville).toBe(nom);
      expect(
        LIGNES_COMMUNES.some((l) => l.includes(`"${commune}"`) && l.includes(`"${ville}"`)),
        ville,
      ).toBe(true);
    }
    // Les lignes « Communes » citées pour l’outre-mer sont des lignes exactes du fichier.
    for (const f of citees(REPERES[0]!).filter((x) => x.src === 'insee-cog-2025-communes')) {
      expect(LIGNES_COMMUNES).toContain(f.quote);
    }
  });

  it('donne les dates d’entrée relevées sur les fiches de pays, avec une année cohérente', () => {
    for (const [zone, { annee, quote }] of Object.entries(ENTREES)) {
      expect(getSource(`ue-pays-${zone}`), zone).toBeDefined();
      expect(quote, zone).toContain(annee);
      expect(
        PAYS_UE.some((p) => getSource(`ue-pays-${zone}`)?.title.includes(`« ${p.name} »`)),
        zone,
      ).toBe(true);
    }
    // Les paires et les questions de dates suivent la table.
    const annees = new Set(Object.values(ENTREES).map((e) => e.annee));
    for (const f of REPERES[1]!.faits.filter((x) => /^\d{4}$/.test(x.a))) {
      expect(annees, f.q).toContain(f.a);
      for (const w of f.wrong) expect(w.label, f.q).not.toBe(f.a);
      expect(new Set(f.wrong.map((w) => w.label)).size, f.q).toBe(f.wrong.length);
    }
  });

  it('calcule juste les distances à partir de l’échelle', () => {
    for (let seed = 0; seed < 300; seed++) {
      const q = questionEchelle(createRng(seed));
      const [, km, cm] = /1 cm représente (\d+) km\..*tu mesures (\d+) cm/s.exec(q.prompt)!;
      const attendu = String(Number(km) * Number(cm));
      expect(q.answer.kind === 'text' && q.answer.accepted[0], q.prompt).toBe(attendu);
      for (const t of q.traps ?? []) expect('text' in t && t.text, q.prompt).not.toBe(attendu);
    }
    // Niveau 4 : calcul inverse (longueur sur la carte).
    for (let seed = 0; seed < 300; seed++) {
      const q = questionEchelle(createRng(seed), true);
      const [, km, reel] = /1 cm représente (\d+) km et .* sont à (\d+) km/s.exec(q.prompt)!;
      const attendu = String(Number(reel) / Number(km));
      expect(q.answer.kind === 'text' && q.answer.accepted[0], q.prompt).toBe(attendu);
      for (const t of q.traps ?? []) expect('text' in t && t.text, q.prompt).not.toBe(attendu);
    }
    // Texte à lire : 1 cm = 50 km, 3 cm.
    const doc = METHODE[0]!.docs[0]!.ecrire!.find((q) => q.q.includes('3 cm'))!;
    expect(doc.accepted[0]).toBe(String(50 * 3));
  });
});
