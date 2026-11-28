import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { getSource } from '../sources.ts';
import { sensIssues } from '../sens.ts';
import { validateVariants } from '../validate.ts';
import type { Level, Question } from '../types.ts';
import { FAITS_ORTHOGRAPHE_6E, MOTS_INVARIABLES_6E, SERIES } from './orthographe-6e.donnees.ts';
import { F6_ORTHOGRAPHE, completer } from './orthographe-6e.ts';

const skills = F6_ORTHOGRAPHE;
const HOMOPHONES = skills.slice(0, 5);
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const tirages = (id: string, level: Level) => Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));
const trous = (q: Question) => {
  if (q.answer.kind !== 'cloze') throw new Error('forme inattendue');
  return q.answer.blanks.map((b) => (b.mode === 'text' ? (b.accepted[0] ?? '') : ''));
};
const lignes = (q: Question) => {
  if (q.figure?.kind !== 'document') throw new Error('forme inattendue');
  return q.figure.lines;
};
const juste = (q: Question) => {
  if (q.answer.kind !== 'choice') throw new Error('forme inattendue');
  return q.answer.options[q.answer.correct] ?? '';
};
const serieDe = (id: string) => {
  const serie = SERIES[HOMOPHONES.findIndex((s) => s.id === id)];
  if (!serie) throw new Error(`série inconnue : ${id}`);
  return serie;
};
/** Toutes les phrases d'une série avec le seul mot qui convient. */
const banque = (id: string) =>
  serieDe(id).emplois.flatMap((e) => [...e.simples, ...e.difficiles].map((phrase) => ({ phrase, mot: e.mot })));
const motDe = (id: string, enonce: string) => banque(id).find((x) => enonce.includes(`« ${x.phrase} »`))?.mot;

describe('francais 6e — orthographe', () => {
  it('le chapitre compte les six notions du lot, à 5 niveaux, avec un sens conforme', () => {
    expect(skills.map((s) => s.id)).toEqual([
      'f6-cest-sest-sait',
      'f6-quand-quant-quen',
      'f6-peu-peut',
      'f6-ni-ny',
      'f6-sans-sen',
      'f6-mots-invariables',
    ]);
    for (const s of skills) {
      expect(s.levels).toBe(5);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
    }
  });

  it('faits et notions citent des sources du registre ; les termes en gras sont définis', () => {
    expect(new Set(FAITS_ORTHOGRAPHE_6E.map((f) => f.id)).size).toBe(FAITS_ORTHOGRAPHE_6E.length);
    for (const f of FAITS_ORTHOGRAPHE_6E) {
      expect(getSource(f.source), f.id).toBeDefined();
      expect(f.citation.trim().length, f.id).toBeGreaterThan(7);
    }
    for (const s of skills) {
      expect(s.lesson.sources).toContain('francais-cycle3-2025');
      for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
      for (const term of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(term, SUBJECT_GLOSSARIES.francais ?? []), term).toBe(true);
    }
  });

  it('questions valides et distinctes aux 5 niveaux, pièges expliqués', () => {
    for (const s of skills) {
      const enonces = new Set<string>();
      for (const level of LEVELS) {
        const qs = tirages(s.id, level);
        expect(validateVariants(qs), `${s.id} N${level}`).toEqual([]);
        if (level <= 3) expect(qs.every((q) => q.traps.length >= 2)).toBe(true);
        enonces.add(qs.map((q) => q.prompt).join('|'));
      }
      expect(enonces.size, s.id).toBe(5);
    }
  });

  it('lisibilité : aucun signalement du détecteur', () => {
    for (const s of skills) {
      const report = analyzeSkill(s, { id: 'f6-orthographe', subject: 'francais', grade: '6e' });
      expect(report.counts, s.id).toEqual({});
    }
  });
});

describe('banques et réponses des homophones', () => {
  it('chaque phrase a un seul trou, n’apparaît qu’une fois et ne contient pas un mot de la série', () => {
    for (const s of HOMOPHONES) {
      const phrases = banque(s.id).map((x) => x.phrase);
      expect(new Set(phrases).size, s.id).toBe(phrases.length);
      for (const phrase of phrases) {
        expect(phrase.split('…'), phrase).toHaveLength(2);
        // « ni … ni » : le premier « ni » reste écrit dans la phrase.
        for (const e of serieDe(s.id).emplois.filter((x) => x.mot !== 'ni'))
          expect(phrase.toLowerCase().split(/[^\p{L}’]+/u), phrase).not.toContain(e.mot);
      }
    }
  });

  it('niveaux 1 et 3 : le mot attendu est celui de la phrase, les autres sont refusés', () => {
    for (const s of HOMOPHONES) {
      for (const q of tirages(s.id, 1)) {
        expect(juste(q)).toBe(motDe(s.id, q.prompt));
        if (q.answer.kind === 'choice') expect(q.answer.options).toHaveLength(3);
      }
      for (const q of tirages(s.id, 3)) {
        const mot = motDe(s.id, q.prompt) ?? '';
        expect(check(q, { kind: 'text', text: mot }).correct, q.prompt).toBe(true);
        expect(check(q, { kind: 'text', text: mot.replace('’', "'").toUpperCase() }).correct).toBe(true);
        for (const t of q.traps) if ('text' in t) expect(check(q, { kind: 'text', text: t.text }).correct).toBe(false);
      }
    }
  });

  it('niveau 2 : une seule des quatre phrases est bien écrite', () => {
    for (const s of HOMOPHONES) {
      const bonnes = new Set(banque(s.id).map((x) => completer(x.phrase, x.mot)));
      for (const q of tirages(s.id, 2)) {
        if (q.answer.kind !== 'choice') throw new Error('forme inattendue');
        expect(q.answer.options).toHaveLength(4);
        expect(q.answer.options.filter((o) => bonnes.has(o))).toEqual([juste(q)]);
      }
    }
  });

  it('niveau 3 : trois mots au choix, autant qu’au niveau 1', () => {
    for (const s of HOMOPHONES) {
      const { emplois, intrus } = serieDe(s.id);
      const choix = [...emplois.map((e) => e.mot), ...(intrus ? [intrus.mot] : [])];
      expect(choix, s.id).toHaveLength(3);
      for (const q of tirages(s.id, 3)) {
        const consigne = q.prompt.split(' : « ')[0] ?? '';
        for (const mot of choix) expect(consigne, q.prompt).toContain(`« ${mot} »`);
      }
    }
  });

  it('niveaux 4 et 5 : saisie sans propositions, le son désigne le mot attendu', () => {
    for (const s of HOMOPHONES) {
      const { son, emplois } = serieDe(s.id);
      expect(emplois.map((e) => e.mot)).not.toContain(son);
      for (const level of [4, 5] as const)
        for (const q of tirages(s.id, level)) {
          if (q.answer.kind !== 'cloze') throw new Error('forme inattendue');
          expect(q.answer.blanks.every((b) => b.mode === 'text')).toBe(true);
          expect(q.prompt).toContain(`comme « ${son} »`);
          const consigne = q.prompt.split(' A. « ')[0] ?? '';
          for (const e of emplois) expect(consigne, q.prompt).not.toContain(`« ${e.mot} »`);
        }
    }
  });

  it('niveau 4 : deux phrases moins fréquentes, deux mots différents', () => {
    for (const s of HOMOPHONES) {
      const rares = serieDe(s.id).emplois.flatMap((e) => e.difficiles.map((phrase) => ({ phrase, mot: e.mot })));
      for (const q of tirages(s.id, 4)) {
        if (q.answer.kind !== 'cloze') throw new Error('forme inattendue');
        const [a = '', b = '', c = ''] = q.answer.parts;
        const [fin = '', debut = ''] = b.split(' B. ');
        const attendus = [`${a.slice(3)}…${fin}`, `${debut}…${c}`].map(
          (phrase) => rares.find((x) => x.phrase === phrase)?.mot,
        );
        expect(trous(q)).toEqual(attendus);
        expect(new Set(attendus).size).toBe(2);
      }
    }
  });

  it('niveau 5 : chaque ligne porte une erreur, tous les mots de la série sont attendus', () => {
    for (const s of HOMOPHONES) {
      const mots = serieDe(s.id).emplois.map((e) => e.mot);
      for (const q of tirages(s.id, 5)) {
        const reponses = trous(q);
        expect(q.prompt).toMatch(/^Corrige /);
        expect(q.prompt).not.toMatch(/entre .* ou /);
        expect(reponses).toHaveLength(4);
        expect([...new Set(reponses)].sort()).toEqual([...mots].sort());
        lignes(q).forEach((ligne, i) => {
          const x = banque(s.id).find((y) => mots.some((m) => m !== y.mot && completer(y.phrase, m) === ligne));
          expect(x?.mot, ligne).toBe(reponses[i]);
        });
      }
    }
  });
});

describe('essai par « je »', () => {
  it('aucune phrase avec « s’en » n’a un tour impersonnel, où l’essai échoue', () => {
    const sen = SERIES.flatMap((s) => s.emplois).find((e) => e.mot === 's’en');
    for (const phrase of [...(sen?.simples ?? []), ...(sen?.difficiles ?? [])])
      expect(phrase).not.toMatch(/\bil (ne )?faut\b/iu);
  });
});

describe('mots invariables', () => {
  const [, , , , , invariables] = skills;
  const id = invariables?.id ?? '';

  it('banque : début plus court que le mot, trois fautes distinctes, classe attestée par la citation', () => {
    for (const x of MOTS_INVARIABLES_6E) {
      expect(x.mot.startsWith(x.debut), x.mot).toBe(true);
      expect(x.debut.length).toBeLessThan(x.mot.length);
      expect(new Set([x.mot, ...x.fautes]).size, x.mot).toBe(4);
      expect(x.phrase.split('…'), x.mot).toHaveLength(2);
      const fait = FAITS_ORTHOGRAPHE_6E.find((f) => f.id === x.fait);
      expect(fait?.citation.toLowerCase(), x.mot).toContain(x.classe);
    }
  });

  it('niveau 3 : le début donné écarte les autres mots qui conviendraient', () => {
    const debut = (mot: string) => MOTS_INVARIABLES_6E.find((x) => x.mot === mot)?.debut ?? '';
    // « aussi » et « par-dessus » complètent aussi la phrase : le début doit les exclure.
    expect('aussi'.startsWith(debut('aussitôt'))).toBe(false);
    expect('par-dessus'.startsWith(debut('parmi'))).toBe(false);
  });

  it('niveaux 1 à 4 : la bonne écriture est attendue, chaque faute refusée', () => {
    for (const q of tirages(id, 1)) if (q.answer.kind === 'choice') expect(q.answer.options).toHaveLength(3);
    for (const q of tirages(id, 2)) if (q.answer.kind === 'choice') expect(q.answer.options).toHaveLength(4);
    for (const level of [3, 4] as const)
      for (const q of tirages(id, level)) {
        if (q.answer.kind !== 'text') throw new Error('forme inattendue');
        const x = MOTS_INVARIABLES_6E.find((m) => m.mot === (q.answer.kind === 'text' ? q.answer.accepted[0] : ''));
        expect(x?.niveau).toBe(level === 3 ? 'courant' : 'difficile');
        for (const faute of x?.fautes ?? []) expect(check(q, { kind: 'text', text: faute }).correct).toBe(false);
      }
  });

  it('une dernière lettre fautive est signalée comme telle', () => {
    const why = tirages(id, 2)
      .flatMap((q) => q.traps)
      .map((t) => JSON.stringify(t));
    const ailleure = why.find((w) => w.includes('« ailleurs »') && w.includes('dernière lettre'));
    expect(ailleure).toBeDefined();
  });

  it('niveau 5 : quatre lignes fautives, la correction est attendue', () => {
    for (const q of tirages(id, 5)) {
      const reponses = trous(q);
      expect(reponses).toHaveLength(4);
      lignes(q).forEach((ligne, i) => {
        const x = MOTS_INVARIABLES_6E.find((m) => m.mot === reponses[i]);
        // Aucun mot courant (dont les exemples du mémo) au niveau le plus difficile.
        expect(x?.niveau, ligne).toBe('difficile');
        expect(x?.fautes.map((f) => completer(x.phrase, f))).toContain(ligne);
      });
    }
  });
});
