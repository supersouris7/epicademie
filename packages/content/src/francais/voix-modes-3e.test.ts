import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { validateVariants } from '../validate.ts';
import type { Level } from '../types.ts';
import { texteForme } from './conjugaison-3e.donnees.ts';
import {
  FAITS_VOIX_MODES_3E,
  INDICATIFS,
  LIGNES_TEMPS,
  PASSAGES_TEMPS,
  PASSES,
  SI_PASSE,
  SI_PRESENT,
  SUBJONCTIFS,
  VOIX,
  faitVoixModes3e,
  forme,
  phraseConj,
} from './voix-modes-3e.donnees.ts';
import { F3_VOIX_MODES } from './voix-modes-3e.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const tirages = (id: string, level: Level) => Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));

describe('francais 3e — voix, modes et valeurs', () => {
  it('les quatre notions, à 5 niveaux', () => {
    expect(F3_VOIX_MODES.map((s) => s.id)).toEqual([
      'f3-voix-active-passive',
      'f3-subjonctif-conjonctions',
      'f3-conditionnel-temps-mode',
      'f3-valeurs-aspect-temps',
    ]);
    for (const s of F3_VOIX_MODES) expect(s.levels).toBe(5);
  });

  it('sources du registre, faits cités, sens et termes en gras définis', () => {
    for (const s of F3_VOIX_MODES) {
      expect(s.lesson.sources, s.id).toContain('francais-cycle4-2026');
      for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
      for (const term of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(term, SUBJECT_GLOSSARIES.francais ?? []), term).toBe(true);
    }
    for (const f of FAITS_VOIX_MODES_3E) expect(f.citation.length, f.id).toBeGreaterThan(20);
    expect(() => faitVoixModes3e('inconnu')).toThrow();
  });

  it('voix : chaque phrase passive reprend l’agent, le patient et le verbe de la phrase active', () => {
    for (const r of VOIX) {
      expect(r.actif, r.actif).toContain(r.verbeActif);
      expect(r.passif, r.passif).toContain(r.verbePassif);
      expect(r.passif.toLowerCase(), r.passif).toContain(`par ${r.agent}`);
      expect(r.actif.toLowerCase(), r.actif).toContain(r.agent);
      expect(r.actif.toLowerCase(), r.actif).toContain(r.patient);
      expect(r.passif.toLowerCase(), r.passif).toContain(r.patient);
      expect(r.tempsFaux).not.toBe(r.verbePassif);
    }
  });

  it('subjonctif : le verbe de la phrase est celui de la table, et il diffère de l’indicatif', () => {
    for (const r of SUBJONCTIFS) {
      expect(forme(r, 'subj-present'), phraseConj(r, '…')).not.toBe(forme(r, 'ind-present'));
      expect(forme(r, 'subj-present')).not.toBe(forme(r, 'ind-futur'));
      expect(forme(r, 'subj-present')).not.toBe(forme(r, 'ind-imparfait'));
    }
    for (const r of INDICATIFS) expect(forme(r, 'ind-present')).not.toBe(forme(r, 'subj-present'));
    for (const r of PASSES) expect(forme(r, 'subj-passe')).not.toBe(forme(r, 'ind-passe-compose'));
  });

  it('conditionnel : la forme attendue ne se confond avec aucune autre forme proposée', () => {
    for (const r of SI_PRESENT) {
      const juste = texteForme(r.verbe, 'cond-present', r.p);
      expect(juste).not.toBe(texteForme(r.verbe, 'ind-futur', r.p));
      expect(juste).not.toBe(texteForme(r.verbe, 'ind-imparfait', r.p));
    }
    for (const r of SI_PASSE) {
      const juste = texteForme(r.verbe, 'cond-passe', r.p);
      expect(juste).not.toBe(texteForme(r.verbe, 'ind-pqp', r.p));
      expect(juste).not.toBe(texteForme(r.verbe, 'cond-present', r.p));
    }
  });

  it('valeurs : chaque phrase contient son verbe et chaque texte a trois valeurs différentes', () => {
    for (const x of LIGNES_TEMPS) expect(x.phrase, x.phrase).toContain(x.verbe);
    for (const p of PASSAGES_TEMPS) {
      for (const x of p.lignes) expect(x.phrase, x.phrase).toContain(x.verbe);
      expect(new Set(p.lignes.map((x) => x.valeur)).size, p.titre).toBe(3);
    }
  });

  it.each(F3_VOIX_MODES.map((s) => [s.id, s] as const))(
    '%s : questions valides, variées, avec pièges, sans signalement de lisibilité',
    (id, s) => {
      let niveauxAvecPieges = 0;
      for (const level of LEVELS) {
        const qs = tirages(id, level);
        expect(validateVariants(qs), `${id} N${level}`).toEqual([]);
        expect(
          new Set(qs.map((q) => JSON.stringify([q.prompt, q.figure, q.answer]))).size,
          `${id} N${level}`,
        ).toBeGreaterThanOrEqual(6);
        if (qs.every((q) => q.traps.length >= 2)) niveauxAvecPieges++;
      }
      expect(niveauxAvecPieges).toBeGreaterThanOrEqual(1);
      const report = analyzeSkill(s, { id: 'f3-voix-modes', subject: 'francais', grade: '3e' });
      expect(report.counts).toEqual({});
    },
  );
});
