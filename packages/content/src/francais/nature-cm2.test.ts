import { describe, expect, it } from 'vitest';
import { chapterOfAnySkill, generate } from '../catalog.ts';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { validateVariants } from '../validate.ts';
import type { Level, Question } from '../types.ts';
import {
  ACCORDS,
  DIRECTS,
  EXEMPLES_MEMO_NATURE_CM2,
  FAITS_NATURE_CM2,
  INDIRECTS,
  INVARIABLES,
  LIGNES_INVARIABLES,
  LIGNES_PREP,
  PHRASES_PREP,
  PHRASES_SUB,
  PREPOSITIONS,
  PREPS_RARES,
  REPRISES,
  SUBS_RARES,
  UN_INVARIABLE,
} from './nature-cm2.donnees.ts';
import { FCM2_NATURE } from './nature-cm2.ts';

const skills = FCM2_NATURE;
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
/** Toutes les questions d'une notion à un niveau, sur de nombreuses graines. */
const tirages = (id: string, level: Level) => Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));
const mots = (texte: string) => texte.toLowerCase().match(/[a-zàâçéèêëîïôûù]+/g) ?? [];
const compte = (texte: string, liste: readonly string[]) => mots(texte).filter((m) => liste.includes(m)).length;
const conjonctions = [...new Set(PHRASES_SUB.map((p) => p.conj))];

describe('francais cm2 — nature des mots', () => {
  it('le chapitre compte les cinq notions du lot, à 5 niveaux', () => {
    expect(skills.map((s) => s.id)).toEqual([
      'fcm2-prepositions',
      'fcm2-conjonctions-subordination',
      'fcm2-pronoms-complements',
      'fcm2-variations-pronom',
      'fcm2-mots-variables',
    ]);
    for (const s of skills) expect(s.levels).toBe(5);
  });

  it('faits et notions citent des sources du registre ; les termes en gras sont définis', () => {
    for (const f of FAITS_NATURE_CM2) {
      expect(getSource(f.source), f.id).toBeDefined();
      expect(f.citation.trim().length, f.id).toBeGreaterThan(10);
    }
    for (const s of skills) {
      for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
      for (const term of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(term, SUBJECT_GLOSSARIES.francais ?? []), term).toBe(true);
    }
  });

  it('questions valides aux 5 niveaux, réponse juste acceptée, pièges expliqués', () => {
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

  it('niveau 4 : association de cinq paires proposée dans chaque notion', () => {
    for (const s of skills) {
      const paires = tirages(s.id, 4).filter((q) => q.answer.kind === 'match' && q.answer.left.length === 5);
      expect(paires.length, s.id).toBeGreaterThan(0);
    }
  });
});

describe('banques de phrases', () => {
  it('une seule préposition par phrase, qui est bien celle attendue', () => {
    for (const p of PHRASES_PREP) {
      expect(compte(p.texte, PREPOSITIONS), p.texte).toBe(1);
      expect(mots(p.texte)).toEqual(expect.arrayContaining([p.prep, p.det, p.nom, p.verbe]));
    }
  });

  it('les décomptes annoncés correspondent aux mots des lignes, sans forme contractée', () => {
    for (const l of LIGNES_PREP) {
      expect(compte(l.texte, PREPOSITIONS), l.texte).toBe(l.n);
      expect(compte(l.texte, ['du', 'au', 'aux', 'des', 'sous', 'vers', 'devant', 'derrière']), l.texte).toBe(0);
    }
    for (const l of LIGNES_INVARIABLES) {
      expect(compte(l.texte, INVARIABLES), l.texte).toBe(l.n);
      // Aucun autre mot invariable ne doit se glisser dans les lignes.
      expect(compte(l.texte, ['bien', 'vite', 'peu', 'aussi', 'ne', 'pas', 'à', 'de', 'après', 'avant']), l.texte).toBe(
        0,
      );
    }
    for (const p of UN_INVARIABLE) {
      expect(compte(p.texte, INVARIABLES), p.texte).toBe(1);
      expect(mots(p.texte)).toContain(p.mot);
    }
  });

  it('chaque phrase complexe a une seule conjonction de subordination', () => {
    for (const p of PHRASES_SUB) {
      const texte = `${p.principale} ${p.sub}.`.toLowerCase();
      expect(p.sub.startsWith(`${p.conj} `), texte).toBe(true);
      expect(conjonctions.filter((c) => new RegExp(`(^| )${c} `).test(texte))).toEqual([p.conj]);
    }
    for (const p of SUBS_RARES) expect(p.texte.toLowerCase()).toContain(p.accepted[1] ?? p.conj);
  });

  it('pronoms : verbes à consonne, direct sans « à », indirect avec « à » ou « au(x) »', () => {
    for (const r of [...DIRECTS, ...INDIRECTS, ...REPRISES]) expect(r.verbe).toMatch(/^[^aeéèiouh]/);
    for (const r of DIRECTS) {
      expect(['le', 'la', 'les']).toContain(r.pronom);
      expect(r.groupe).not.toMatch(/^(à|au|aux) /);
    }
    for (const r of INDIRECTS) {
      expect(['lui', 'leur']).toContain(r.pronom);
      expect(r.groupe).toMatch(/^(à|au|aux) /);
    }
  });

  it('au pluriel, les mots invariables ne changent pas', () => {
    for (const a of ACCORDS) {
      expect(a.parts).toHaveLength(a.trous.length + 1);
      for (const [s, p] of a.trous) if ((INVARIABLES as readonly string[]).includes(s)) expect(p).toBe(s);
    }
  });
});

/** Les réponses que la dernière bulle doit donner. */
function reponses(q: Question): readonly string[] {
  const a = q.answer;
  switch (a.kind) {
    case 'text':
      return [(a.accepted[0] ?? '').replace(/\.$/, '')];
    case 'choice':
      return [a.options[a.correct] ?? ''];
    case 'number':
      return [String(a.value.n)];
    case 'cloze':
      return a.blanks.map((b) => (b.mode === 'text' ? (b.accepted[0] ?? '') : (b.options[b.correct] ?? '')));
    case 'match':
      // Les libellés longs sont raccourcis dans la bulle : on contrôle le début de chaque réponse.
      return a.pairs.map((i) => (a.right[i] ?? '').split(' (')[0] ?? '');
    default:
      throw new Error(`forme inattendue : ${a.kind}`);
  }
}

describe('repasse de la nature des mots : explications, sens et saisies', () => {
  it('le détecteur ne signale plus rien, et chaque notion en version 2 a un sens sourcé', () => {
    for (const s of skills) {
      const chapter = chapterOfAnySkill(s.id);
      if (!chapter) throw new Error(`chapitre inconnu : ${s.id}`);
      const { counts, words } = analyzeSkill(s, chapter);
      expect({ id: s.id, counts, words }).toEqual({ id: s.id, counts: {}, words: [] });
      expect(s.version, s.id).toBe(2);
      expect(s.sens, s.id).toHaveLength(1);
      expect(sensIssues(s), s.id).toEqual([]);
    }
  });

  it('3 ou 4 bulles ; la dernière donne la réponse en gras', () => {
    for (const s of skills)
      for (const level of LEVELS)
        for (const q of tirages(s.id, level)) {
          expect(q.steps.length, q.prompt).toBeGreaterThanOrEqual(3);
          expect(q.steps.length, q.prompt).toBeLessThanOrEqual(4);
          const fin = q.steps.at(-1) ?? '';
          expect(fin, q.prompt).toContain('**');
          for (const reponse of reponses(q)) expect(fin.toLowerCase(), q.prompt).toContain(reponse.toLowerCase());
        }
  });

  it('les exemples des mémos ne figurent dans aucune question', () => {
    const memos = skills.flatMap((s) => s.lesson.memo).join(' ');
    for (const exemple of EXEMPLES_MEMO_NATURE_CM2) expect(memos).toContain(exemple);
    for (const s of skills)
      for (const level of LEVELS)
        for (const q of tirages(s.id, level)) {
          const vu = JSON.stringify([q.prompt, q.figure, q.answer]).toLowerCase();
          for (const exemple of EXEMPLES_MEMO_NATURE_CM2) expect(vu).not.toContain(exemple.toLowerCase());
        }
  });

  it('pronom à écrire au niveau 3 : l’énoncé ne donne jamais la réponse', () => {
    for (const q of tirages('fcm2-variations-pronom', 3)) {
      if (q.answer.kind !== 'text') throw new Error('forme inattendue');
      expect(q.prompt).not.toContain(`« ${q.answer.accepted[0] ?? ''} »`);
    }
  });

  it('chaque préposition rare est suivie du groupe annoncé', () => {
    for (const p of PREPS_RARES) expect(p.texte).toContain(`${p.prep} ${p.suite}.`);
  });

  it('saisie : accents, trait d’union, point final et autres écritures justes sont acceptés', () => {
    const juste = (id: string, level: Level, enonce: string, texte: string) => {
      const q = tirages(id, level).find((x) => x.answer.kind === 'text' && JSON.stringify(x).includes(enonce));
      if (!q) throw new Error(`question introuvable : ${enonce}`);
      expect(check(q, { kind: 'text', text: texte }).correct, texte).toBe(true);
    };
    juste('fcm2-prepositions', 3, 'malgré la pluie', 'malgre.');
    juste('fcm2-prepositions', 4, 'au-dessus de la ville', 'au dessus de');
    juste('fcm2-conjonctions-subordination', 4, 'Dès que le feu', 'des que');
    juste('fcm2-pronoms-complements', 4, 'Grand-mère sourit', 'grand mere lui sourit');
    juste('fcm2-pronoms-complements', 5, 'promène les chiens', 'Il les promene chaque soir.');
    juste('fcm2-variations-pronom', 4, '3e personne du singulier, masculin, sujet', 'On');
    juste('fcm2-mots-variables', 4, 'dans la cour', 'Les petites filles chantent souvent dans la cour.');
    juste('fcm2-mots-variables', 4, 'dans la cour', 'Les petites filles chantent souvent dans les cours.');
    juste('fcm2-mots-variables', 4, 'arrive demain', 'Les grandes voitures arrivent demain.');
  });
});
