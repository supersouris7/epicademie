import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { validateVariants } from '../validate.ts';
import type { Level } from '../types.ts';
import {
  EPITHETES,
  FAITS_GN,
  GROUPES_LONGS,
  GROUPES_PAR_CONSTRUCTION,
  GROUPES_RECIT,
  LIGNES_CONSTRUCTIONS,
  NOM_CONSTRUCTION,
  OBJETS_PRONOMS,
  OBJETS_SIMPLES,
  PAIRES_EPITHETES,
  SUJETS_SIMPLES,
  texteDe,
  type Construction,
} from './groupe-nominal.donnees.ts';
import { FCM1_GROUPE_NOMINAL } from './groupe-nominal.ts';

const skills = FCM1_GROUPE_NOMINAL;
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const sansAccent = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '');
/** Toutes les questions d'une notion à un niveau, sur de nombreuses graines. */
const tirages = (id: string, level: Level) => Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));

describe('francais cm1 — le groupe nominal', () => {
  it('le chapitre compte les quatre notions du lot, à 5 niveaux', () => {
    expect(skills.map((s) => s.id)).toEqual([
      'fcm1-gn-noyau',
      'fcm1-gn-composition',
      'fcm1-adjectif-epithete',
      'fcm1-gn-pronom',
    ]);
    for (const s of skills) expect(s.levels).toBe(5);
  });

  it('faits et notions citent des sources du registre ; les termes en gras sont définis', () => {
    for (const f of FAITS_GN) {
      expect(getSource(f.source), f.id).toBeDefined();
      expect(f.citation.trim().length, f.id).toBeGreaterThan(10);
    }
    for (const s of skills) {
      for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
      for (const term of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(term, SUBJECT_GLOSSARIES.francais ?? []), term).toBe(true);
    }
  });

  it('questions valides aux 5 niveaux, réponse juste acceptée, pièges refusés et expliqués', () => {
    for (const s of skills) {
      let niveauxAvecPieges = 0;
      for (const level of LEVELS) {
        const qs = tirages(s.id, level);
        expect(validateVariants(qs), `${s.id} N${level}`).toEqual([]);
        if (qs.some((q) => q.traps.length >= 2)) niveauxAvecPieges++;
        for (const q of qs) {
          if (q.answer.kind !== 'text') continue;
          for (const text of q.answer.accepted) expect(check(q, { kind: 'text', text }).correct).toBe(true);
        }
      }
      expect(niveauxAvecPieges, s.id).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('repasse du groupe nominal', () => {
  const chapitre = { id: 'fcm1-groupe-nominal', subject: 'francais' as const, grade: 'cm1' as const };

  it('version 2, un sens conforme et rien à reprendre selon le détecteur', () => {
    for (const s of skills) {
      expect(s.version, s.id).toBe(2);
      expect(s.sens?.length, s.id).toBe(1);
      expect(sensIssues(s), s.id).toEqual([]);
      const rapport = analyzeSkill(s, chapitre);
      expect({ counts: rapport.counts, words: rapport.words }, s.id).toEqual({ counts: {}, words: [] });
    }
  });

  it('la dernière bulle donne la réponse en gras', () => {
    for (const s of skills)
      for (const level of LEVELS)
        for (const q of tirages(s.id, level)) expect(q.steps.at(-1), q.prompt).toMatch(/\*\*.+\*\*/);
  });
});

describe('banques de phrases du groupe nominal', () => {
  const mots = (texte: string) => texte.replace(/\./g, '').toLowerCase().split(' ');

  it('chaque groupe simple a un seul adjectif, chaque groupe long en a deux', () => {
    for (const p of [...SUJETS_SIMPLES, ...OBJETS_SIMPLES]) {
      expect([p.avant, p.apres].filter(Boolean), texteDe(p)).toHaveLength(1);
    }
    for (const p of GROUPES_LONGS) expect([p.avant, p.apres].filter(Boolean), texteDe(p)).toHaveLength(2);
  });

  it('les constructions annoncées ont le bon nombre de mots', () => {
    const longueur: Record<Construction, number> = { dn: 2, dan: 3, dna: 3, dana: 4 };
    for (const [c, groupes] of Object.entries(GROUPES_PAR_CONSTRUCTION))
      for (const g of groupes) expect(mots(g), g).toHaveLength(longueur[c as Construction]);
    for (const [texte, groupes] of LIGNES_CONSTRUCTIONS)
      for (const [g, c] of groupes) {
        expect(texte).toContain(g);
        expect(mots(g), g).toHaveLength(longueur[c]);
      }
    expect(new Set(LIGNES_CONSTRUCTIONS.map(([t]) => t)).size).toBe(LIGNES_CONSTRUCTIONS.length);
  });

  it('le décompte du niveau 5 correspond aux lignes affichées', () => {
    for (const q of tirages('fcm1-gn-composition', 5)) {
      if (q.figure?.kind !== 'document' || q.answer.kind !== 'number') throw new Error('forme inattendue');
      const c = (['dna', 'dan', 'dn'] as const).find((x) => q.prompt.endsWith(`: ${NOM_CONSTRUCTION[x]}.`));
      const attendu = q.figure.lines
        .flatMap((l) => LIGNES_CONSTRUCTIONS.find(([t]) => t === l)?.[1] ?? [])
        .filter(([, x]) => x === c).length;
      expect(attendu).toBeGreaterThan(0);
      expect(check(q, { kind: 'number', text: String(attendu) }).correct, q.prompt).toBe(true);
    }
  });

  it('épithète : chaque adjectif touche son nom, sans verbe d’état (attribut réservé au CM2)', () => {
    const colle = (texte: string, nom: string, adjectif: string) =>
      [`${nom} ${adjectif}`, `${adjectif} ${nom}`].some((g) => texte.toLowerCase().includes(g));
    for (const e of EPITHETES) expect(colle(e.texte, e.nom, e.adjectif), e.texte).toBe(true);
    for (const e of PAIRES_EPITHETES) {
      for (const i of [0, 1] as const) expect(colle(e.texte, e.noms[i], e.adjectifs[i]), e.texte).toBe(true);
      expect(e.texte.indexOf(e.adjectifs[0])).toBeLessThan(e.texte.indexOf(e.verbe));
      expect(e.texte.indexOf(e.adjectifs[1])).toBeGreaterThan(e.texte.indexOf(e.verbe));
    }
    for (const texte of [...[...EPITHETES, ...PAIRES_EPITHETES].map((e) => e.texte), ...GROUPES_LONGS.map(texteDe)])
      expect(texte).not.toMatch(/ (est|sont|semblent?|paraît|devient|restent?) /);
  });

  it('nom noyau au niveau 5 : phrases neuves, un seul groupe avec adjectif par ligne', () => {
    for (const p of GROUPES_RECIT) {
      expect([p.avant, p.apres].filter(Boolean).length, texteDe(p)).toBeGreaterThan(0);
      expect(`${p.debut} ${p.fin}`).toContain(`${p.autre?.det} ${p.autre?.nom}`);
      expect([...SUJETS_SIMPLES, ...OBJETS_SIMPLES, ...GROUPES_LONGS].map(texteDe)).not.toContain(texteDe(p));
    }
  });

  it('épithète au niveau 2 : l’adjectif du nom demandé, pas celui de l’autre nom', () => {
    for (const q of tirages('fcm1-adjectif-epithete', 2)) {
      const e = PAIRES_EPITHETES.find((x) => q.prompt.includes(x.texte));
      const i = e?.noms.findIndex((n) => q.prompt.includes(`du nom « ${n} »`)) ?? -1;
      if (!e || i < 0 || q.answer.kind !== 'choice') throw new Error('forme inattendue');
      expect(q.answer.options[q.answer.correct]).toContain(e.adjectifs[i]);
    }
  });

  it('épithète aux niveaux 4 et 5 : les adjectifs attendus, dans l’ordre de lecture', () => {
    for (const q of tirages('fcm1-adjectif-epithete', 4)) {
      const p = GROUPES_LONGS.find((x) => q.prompt.includes(texteDe(x)));
      if (!p || q.answer.kind !== 'cloze') throw new Error('forme inattendue');
      expect(q.answer.blanks.map((b) => b.mode === 'text' && b.accepted[0])).toEqual([p.avant, p.apres]);
    }
    for (const q of tirages('fcm1-adjectif-epithete', 5)) {
      if (q.answer.kind !== 'cloze' || q.figure?.kind !== 'document') throw new Error('forme inattendue');
      const attendu = q.figure.lines.flatMap((l) => PAIRES_EPITHETES.find((e) => e.texte === l)?.adjectifs ?? []);
      expect(new Set(q.figure.lines).size).toBe(3);
      expect(q.answer.blanks.map((b) => b.mode === 'text' && b.accepted[0])).toEqual(attendu);
    }
  });

  it('nom noyau : le nom seul est juste, le déterminant devant le nom est refusé et expliqué', () => {
    const groupes = [...OBJETS_SIMPLES, ...GROUPES_LONGS];
    for (const level of [3, 4] as const) {
      for (const q of tirages('fcm1-gn-noyau', level)) {
        const p = groupes.find((g) => q.prompt.includes(texteDe(g)));
        if (!p || q.answer.kind !== 'text') throw new Error('forme inattendue');
        expect(q.answer.accepted[0]).toBe(p.nom);
        for (const a of q.answer.accepted) expect(sansAccent(a)).toBe(sansAccent(p.nom));
        const faux = check(q, { kind: 'text', text: `${p.det} ${p.nom}` });
        expect(faux.correct).toBe(false);
        expect(JSON.stringify(faux)).toContain('écris le nom seul');
        if (p.autre) {
          const autre = check(q, { kind: 'text', text: p.autre.nom });
          expect(autre.correct).toBe(false);
          expect(JSON.stringify(autre)).toContain('un autre groupe nominal');
        }
      }
    }
    for (const q of tirages('fcm1-gn-noyau', 5)) {
      if (q.answer.kind !== 'cloze') throw new Error('forme inattendue');
      if (q.figure?.kind !== 'document') throw new Error('forme inattendue');
      for (const [i, b] of q.answer.blanks.entries()) {
        const p = GROUPES_RECIT.find((g) => texteDe(g) === (q.figure?.kind === 'document' && q.figure.lines[i]));
        if (!p || b.mode !== 'text') throw new Error('forme inattendue');
        expect(b.accepted[0]).toBe(p.nom);
        for (const a of b.accepted) expect(sansAccent(a)).toBe(sansAccent(p.nom));
      }
    }
  });

  it('les accents manquants sont tolérés en saisie', () => {
    for (const s of skills)
      for (const level of LEVELS)
        for (const q of tirages(s.id, level)) {
          if (q.answer.kind !== 'text') continue;
          const [bon = ''] = q.answer.accepted;
          expect(check(q, { kind: 'text', text: sansAccent(bon) }).correct, q.prompt).toBe(true);
        }
  });

  it('pronoms compléments : les verbes commencent par une consonne', () => {
    for (const o of OBJETS_PRONOMS) expect(o.verbe).toMatch(/^[^aeéèiouh]/);
  });

  it('le pronom seul à la place du groupe est jugé juste, le groupe gardé est refusé', () => {
    for (const q of tirages('fcm1-gn-pronom', 3)) {
      const [, phrase = ''] = /: « (.*) »$/.exec(q.prompt) ?? [];
      expect(check(q, { kind: 'text', text: phrase }).correct).toBe(false);
    }
  });
});
