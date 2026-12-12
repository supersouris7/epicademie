import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { getSource } from '../sources.ts';
import { validateVariants } from '../validate.ts';
import type { Level, Question } from '../types.ts';
import { PERSONNES } from './present.donnees.ts';
import {
  ER_GER,
  ER_REGULIERS,
  ER_VARIANTES,
  FAITS_PASSE_SIMPLE,
  HUIT_IRREGULIERS,
  IR_DEUXIEME,
  VERBES_IMPARFAIT,
  VERBES_PS,
  VOYELLE_FAUTIVE,
  imparfait,
  passeSimple,
  present,
} from './passe-simple.donnees.ts';
import { FCM2_PASSE_SIMPLE, FINALES, RECITS_5, formeLigne, modele } from './passe-simple.ts';

const skills = FCM2_PASSE_SIMPLE;
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const tirages = (id: string, level: Level) => Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));
const saisie = (q: Question) => {
  if (q.answer.kind !== 'text') throw new Error('forme inattendue');
  return q.answer.accepted[0] ?? '';
};
const juste = (q: Question) => {
  if (q.answer.kind !== 'choice') throw new Error('forme inattendue');
  return q.answer.options[q.answer.correct] ?? '';
};
const TOUTES = VERBES_PS.flatMap((v) => PERSONNES.map((p) => passeSimple(v, p)));

describe('francais cm2 — le passé simple', () => {
  it('le chapitre compte les cinq notions du lot, à 5 niveaux', () => {
    expect(skills.map((s) => s.id)).toEqual([
      'fcm2-passe-simple-1er-groupe',
      'fcm2-passe-simple-2e-groupe',
      'fcm2-passe-simple-etre-avoir',
      'fcm2-passe-simple-irreguliers',
      'fcm2-passe-simple-ou-imparfait',
    ]);
    for (const s of skills) expect(s.levels).toBe(5);
  });

  it('faits et notions citent des sources du registre ; les termes en gras sont définis', () => {
    expect(new Set(FAITS_PASSE_SIMPLE.map((f) => f.id)).size).toBe(FAITS_PASSE_SIMPLE.length);
    for (const f of FAITS_PASSE_SIMPLE) {
      expect(getSource(f.source), f.id).toBeDefined();
      expect(f.citation.trim().length, f.id).toBeGreaterThan(7);
    }
    for (const s of skills) {
      for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
      for (const term of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(term, SUBJECT_GLOSSARIES.francais ?? []), term).toBe(true);
    }
  });

  it('questions valides et distinctes aux 5 niveaux, au moins deux pièges expliqués', () => {
    for (const s of skills) {
      let niveauxAvecPieges = 0;
      const enonces = new Set<string>();
      for (const level of LEVELS) {
        const qs = tirages(s.id, level);
        expect(validateVariants(qs), `${s.id} N${level}`).toEqual([]);
        if (qs.every((q) => q.traps.length >= 2)) niveauxAvecPieges++;
        enonces.add(qs.map((q) => q.prompt).join('|'));
        for (const q of qs) {
          if (q.answer.kind !== 'text') continue;
          for (const text of q.answer.accepted) expect(check(q, { kind: 'text', text }).correct).toBe(true);
        }
      }
      expect(niveauxAvecPieges, s.id).toBeGreaterThanOrEqual(3);
      expect(enonces.size, s.id).toBe(5);
    }
  });
});

describe('repasse : explications, sens et indices', () => {
  it('plus aucun signalement du détecteur, un sens sourcé par notion', () => {
    for (const s of skills) {
      const r = analyzeSkill(s, { id: 'fcm2-passe-simple', subject: 'francais', grade: 'cm2' });
      expect({ counts: r.counts, words: r.words }, s.id).toEqual({ counts: {}, words: [] });
      expect(s.sens, s.id).toHaveLength(1);
      expect(sensIssues(s), s.id).toEqual([]);
    }
  });

  it('la dernière bulle donne la réponse en gras ; l’indice ne la contient pas', () => {
    for (const s of skills)
      for (const level of LEVELS)
        for (const q of tirages(s.id, level)) {
          const fin = q.steps.at(-1) ?? '';
          const reponses =
            q.answer.kind === 'text'
              ? [q.answer.accepted[0] ?? '']
              : q.answer.kind === 'cloze'
                ? q.answer.blanks.flatMap((b) => (b.mode === 'text' ? b.accepted : []))
                : q.answer.kind === 'choice'
                  ? [juste(q)]
                  : q.answer.kind === 'match'
                    ? q.answer.right
                    : [];
          expect(fin).toContain('**');
          for (const r of reponses) {
            expect(fin, q.prompt).toContain(r.replace(/\.$/, ''));
            if (r !== 'imparfait' && r !== 'passé simple')
              expect(q.hint.split(/[^\p{L}]+/u), `${q.hint} / ${r}`).not.toContain(r);
          }
        }
  });

  it('le mémo ne donne aucune réponse du niveau 5 mot pour mot', () => {
    for (const s of skills) {
      const mots = new Set(s.lesson.memo.join(' ').split(/[^\p{L}]+/u));
      for (const q of tirages(s.id, 5)) {
        if (q.answer.kind !== 'cloze') throw new Error('forme inattendue');
        for (const b of q.answer.blanks) if (b.mode === 'text') expect(mots, s.id).not.toContain(b.accepted[0]);
      }
    }
  });

  it('les formes données par « radical + terminaison » redonnent la forme relevée', () => {
    let vues = 0;
    for (const q of ([3, 4] as const).flatMap((l) => tirages('fcm2-passe-simple-irreguliers', l))) {
      for (const bulle of q.steps) {
        const m = /Ajoute « -(\S+) » au radical « (\S+) » du verbe « (\S+) »/.exec(bulle);
        if (!m) continue;
        vues++;
        const v = HUIT_IRREGULIERS.find((x) => x === m[3]);
        expect(
          PERSONNES.map((p) => (v ? passeSimple(v, p) : '')),
          bulle,
        ).toContain(`${m[2]}${m[1]}`);
      }
    }
    expect(vues).toBe(400);
  });
});

describe('formes du passé simple', () => {
  it('chaque forme relevée suit son modèle de terminaisons (-a, -i, -u, -in)', () => {
    for (const v of VERBES_PS)
      for (const p of PERSONNES)
        expect(passeSimple(v, p), `${v} ${p}`).toMatch(new RegExp(`${FINALES[modele(v)][p]}$`));
    expect(passeSimple('aller', 'ils')).toBe('allèrent');
    expect(passeSimple('venir', 'nous')).toBe('vînmes');
    expect(passeSimple('avoir', 'je')).toBe('eus');
  });

  it('les formes fautives tentantes ne sont jamais une forme juste', () => {
    for (const v of VERBES_PS) for (const f of VOYELLE_FAUTIVE[v]) expect(TOUTES, `${v} ${f}`).not.toContain(f);
  });

  it('passé simple et imparfait ne se confondent jamais', () => {
    for (const v of VERBES_IMPARFAIT)
      for (const p of PERSONNES) expect(imparfait(v, p), `${v} ${p}`).not.toBe(passeSimple(v, p));
  });
});

describe('banques et réponses du passé simple', () => {
  it('-ger et -cer : le e ou la cédille avant a, jamais avant è', () => {
    const vus = new Set<string>();
    for (const q of tirages('fcm2-passe-simple-1er-groupe', 4)) {
      const v = ER_VARIANTES.find((x) => q.prompt.includes(`« ${x} »`));
      if (!v) throw new Error(`verbe inattendu : ${q.prompt}`);
      vus.add(v);
      const mot = saisie(q);
      const ils = mot.endsWith('èrent');
      if (ER_GER.includes(v)) expect(/ge[aâ]/.test(mot), mot).toBe(!ils);
      else expect(/ç[aâ]/.test(mot), mot).toBe(!ils);
      expect(/geè|çè/.test(mot), mot).toBe(false);
      expect(q.traps.length).toBeGreaterThanOrEqual(2);
    }
    expect(vus.size).toBe(ER_VARIANTES.length);
  });

  it('2e groupe : pas de -iss- au passé simple, refusé avec son explication', () => {
    for (const q of tirages('fcm2-passe-simple-2e-groupe', 4)) {
      const mot = saisie(q);
      const v = IR_DEUXIEME.find((x) => q.prompt.includes(`« ${x} »`));
      expect(v, q.prompt).toBeDefined();
      expect(mot).not.toContain('iss');
      if (/(îmes|îtes|irent)$/.test(mot)) {
        const faux = mot.replace(/(îmes|îtes|irent)$/, 'iss$1');
        const r = check(q, { kind: 'text', text: faux });
        expect(r.correct).toBe(false);
        expect(r.why).toContain('-iss-');
      }
    }
  });

  it('être et avoir : niveau 4, association de cinq sujets à cinq formes différentes', () => {
    for (const q of tirages('fcm2-passe-simple-etre-avoir', 4)) {
      if (q.answer.kind !== 'match') throw new Error('forme inattendue');
      expect(q.answer.left).toHaveLength(5);
      expect(new Set(q.answer.right).size).toBe(5);
      if (q.prompt.includes('« avoir »')) expect(q.answer.left).not.toContain('Je');
    }
  });

  it('irréguliers : les huit verbes du programme sont travaillés, accent exigé avec nous et vous', () => {
    const vus = new Set<string>();
    for (const q of tirages('fcm2-passe-simple-irreguliers', 4)) {
      const v = HUIT_IRREGULIERS.find((x) => q.prompt.includes(`« ${x} »`));
      if (!v) throw new Error(`verbe inattendu : ${q.prompt}`);
      vus.add(v);
      const mot = saisie(q);
      expect(mot).toMatch(/[âîû]/);
      expect(
        check(q, { kind: 'text', text: mot.replace(/[âîû]/, (c) => ({ â: 'a', î: 'i', û: 'u' })[c] ?? c) }).correct,
      ).toBe(false);
    }
    expect([...vus].sort()).toEqual([...HUIT_IRREGULIERS].sort());
  });

  it('passé simple ou imparfait : la réponse suit la marque de temps', () => {
    const imparfaits = new Set(VERBES_IMPARFAIT.flatMap((v) => PERSONNES.map((p) => imparfait(v, p))));
    const estImparfait = (texte: string) => texte.split(/[\s’.«»]+/).some((m) => imparfaits.has(m));
    for (const q of tirages('fcm2-passe-simple-ou-imparfait', 1))
      expect(juste(q), q.prompt).toBe(estImparfait(q.prompt) ? 'imparfait' : 'passé simple');
  });

  it('passé simple ou imparfait, niveau 5 : produire les formes demandées dans un récit suivi', () => {
    const lignes = RECITS_5.flatMap((r) => r.lignes);
    for (const l of lignes) {
      // Jamais une forme identique au présent : la saisie prouve le temps demandé.
      expect(formeLigne(l), l.avant).not.toBe(present(l.v, l.p));
      expect(formeLigne(l)).toBe(l.t === 'imparfait' ? imparfait(l.v, l.p) : passeSimple(l.v, l.p));
    }
    const formes = new Map(lignes.map((l) => [`${l.avant} (${l.v}, ${l.t}) ${l.apres}`, formeLigne(l)]));
    const reguliers = new Set<string>([...ER_REGULIERS, ...IR_DEUXIEME]);
    const vus = new Set<string>();
    for (const q of tirages('fcm2-passe-simple-ou-imparfait', 5)) {
      if (q.answer.kind !== 'cloze' || q.figure?.kind !== 'document') throw new Error('forme inattendue');
      const { lines, title } = q.figure;
      vus.add(title ?? '');
      expect(lines).toHaveLength(4);
      expect(lines.some((x) => x.includes(', imparfait)'))).toBe(true);
      expect(lines.some((x) => x.includes(', passé simple)'))).toBe(true);
      const verbes = lines.map((x) => /\((\S+), /.exec(x)?.[1] ?? '');
      expect(verbes.some((v) => reguliers.has(v))).toBe(true);
      expect(verbes.some((v) => !reguliers.has(v))).toBe(true);
      q.answer.blanks.forEach((b, i) => {
        if (b.mode !== 'text') throw new Error('saisie attendue');
        expect(b.accepted).toEqual([formes.get(lines[i] ?? '')]);
      });
    }
    expect(vus.size).toBe(RECITS_5.length);
  });
});
