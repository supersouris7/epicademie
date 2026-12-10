import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { validateVariants } from '../validate.ts';
import type { Level, Question } from '../types.ts';
import {
  ACCOMPLIS,
  BORNEES,
  CONDITIONNELS,
  CONTEXTES,
  FAITS_MODES_4E,
  FORMES_4E,
  FUTURS,
  INDICATIFS,
  MELANGES,
  NON_BORNEES,
  PASSAGES_COND,
  SUBJONCTIFS,
  formeDe,
} from './modes-4e.donnees.ts';
import {
  ANTECEDENTS,
  ANTECEDENTS_DIFFICILES,
  FAITS_ACCORDS_4E,
  GROUPES,
  PRONOMINALES,
  SUJETS,
  VERBES_ACCORD,
  VERBES_RELATIF,
  groupeAccorde,
  participeAttendu,
} from './accords-4e.donnees.ts';
import { F4_ACCORDS } from './accords-4e.ts';
import { F4_MODES } from './modes-4e.ts';

const skills = [...F4_MODES, ...F4_ACCORDS];
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const tirages = (id: string, level: Level) => Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));
const juste = (q: Question, text: string) => check(q, { kind: 'text', text }).correct;
const ligne = (q: Question) => (q.figure?.kind === 'document' ? (q.figure.lines[0] ?? '') : '');
const attendu = (q: Question) => (q.answer.kind === 'text' ? (q.answer.accepted[0] ?? '') : '');
const groupe = (nom: string) => {
  const g = GROUPES.find((x) => x.nom[0] === nom);
  if (!g) throw new Error(`groupe inconnu : ${nom}`);
  return g;
};

describe('francais 4e — modes, valeurs et accords', () => {
  it('les huit notions du référentiel, à 5 niveaux', () => {
    expect(skills.map((s) => s.id)).toEqual([
      'f4-valeurs-conditionnel',
      'f4-aspect',
      'f4-valeurs-subjonctif',
      'f4-verbes-irreguliers',
      'f4-accord-determinant-indefini',
      'f4-accord-sujet-personnes',
      'f4-accord-relatif-sujet',
      'f4-participe-pronominaux',
    ]);
    for (const s of skills) expect(s.levels).toBe(5);
  });

  it('faits, notions et sens citent des sources du registre ; les termes en gras sont définis', () => {
    for (const f of [...FAITS_MODES_4E, ...FAITS_ACCORDS_4E]) {
      expect(getSource(f.source), f.source).toBeDefined();
      expect(f.citation.trim().length, f.id).toBeGreaterThan(0);
    }
    for (const s of skills) {
      expect(s.lesson.sources, s.id).toContain('francais-cycle4-2026');
      for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
      for (const term of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(term, SUBJECT_GLOSSARIES.francais ?? []), term).toBe(true);
    }
  });

  it.each(skills.map((s) => [s.id, s] as const))(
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
      const report = analyzeSkill(s, { id: 'f4-modes-valeurs', subject: 'francais', grade: '4e' });
      expect(report.counts).toEqual({});
    },
  );
});

describe('banques : modes et valeurs', () => {
  it('chaque verbe annoncé figure dans sa phrase', () => {
    for (const x of [...CONDITIONNELS, ...FUTURS, ...BORNEES, ...NON_BORNEES, ...SUBJONCTIFS, ...INDICATIFS])
      expect(x.phrase, x.verbe).toContain(x.verbe);
    for (const m of MELANGES) {
      expect(m.phrase).toContain(m.cours.forme);
      expect(m.phrase).toContain(m.entier.forme);
    }
    for (const a of ACCOMPLIS) expect(a.simple).toContain(a.verbeSimple);
  });

  it('les terminaisons suivent le temps annoncé', () => {
    for (const c of CONDITIONNELS) expect(c.verbe.toLowerCase()).toMatch(/r(ais|ait|ions|iez|aient)$/);
    for (const p of PASSAGES_COND) {
      expect(p.forme).toMatch(/r(ais|ait|ions|iez|aient)$/);
      expect(p.present).toContain(p.futur);
    }
    for (const a of NON_BORNEES) expect(a.verbe).toMatch(/(ait|aient|ions)$/);
    for (const m of MELANGES) {
      expect(m.cours.forme).toMatch(/(ait|aient|ions)$/);
      expect(m.entier.autre).toMatch(/(ait|aient|ions)$/);
    }
  });

  it('formes irrégulières : un échantillon écrit à part', () => {
    expect(formeDe('aller', 'futur', 0)).toBe('irai');
    expect(formeDe('faire', 'present', 4)).toBe('faites');
    expect(formeDe('dire', 'present', 4)).toBe('dites');
    expect(formeDe('venir', 'passeSimple', 5)).toBe('vinrent');
    expect(formeDe('courir', 'conditionnel', 0)).toBe('courrais');
    expect(formeDe('envoyer', 'futur', 3)).toBe('enverrons');
    expect(formeDe('recevoir', 'present', 5)).toBe('reçoivent');
    for (const v of Object.values(FORMES_4E)) for (const t of Object.values(v)) expect(t).toHaveLength(6);
    expect(new Set(CONTEXTES.map((c) => c.temps)).size).toBe(5);
  });

  it('verbes irréguliers N3 : avec ou sans pronom ; un autre temps échoue', () => {
    for (const q of tirages('f4-verbes-irreguliers', 3)) {
      if (q.answer.kind !== 'text') throw new Error('forme inattendue');
      for (const a of q.answer.accepted) expect(juste(q, a.toUpperCase())).toBe(true);
      for (const t of q.traps) if ('text' in t) expect(juste(q, t.text)).toBe(false);
    }
  });

  it('subjonctif N3 : la valeur avec ou sans article ; la phrase ne la nomme pas', () => {
    for (const q of tirages('f4-valeurs-subjonctif', 3)) {
      const x = SUBJONCTIFS.find((y) => y.phrase === ligne(q));
      if (!x) throw new Error('phrase inconnue');
      expect(x.annoncee).toBe(false);
      expect(juste(q, x.valeur)).toBe(true);
      expect(x.phrase.toLowerCase()).not.toContain(x.valeur);
      expect(juste(q, x.valeur === 'ordre' ? 'doute' : 'ordre')).toBe(false);
    }
  });

  it('subjonctif N3 : les mots des explications sont acceptés, avec ou sans article', () => {
    const mots: Readonly<Record<string, readonly string[]>> = {
      souhait: ['espoir', 'un espoir', 'l’espoir'],
      regret: ['déception', 'une déception', 'la déception'],
      doute: ['hésitation', 'une hésitation', 'l’hésitation'],
      ordre: ['commande', 'une commande', 'la commande', 'injonction', 'une injonction', 'l’injonction'],
      anticipation: ['attente', 'une attente', 'l’attente'],
    };
    const vues = new Set<string>();
    for (const q of tirages('f4-valeurs-subjonctif', 3)) {
      const x = SUBJONCTIFS.find((y) => y.phrase === ligne(q));
      if (!x) throw new Error('phrase inconnue');
      vues.add(x.valeur);
      for (const [valeur, liste] of Object.entries(mots))
        for (const mot of liste) expect(juste(q, mot), `${x.valeur} : ${mot}`).toBe(valeur === x.valeur);
    }
    expect(vues.size).toBe(5);
  });

  it('conditionnel N3 : le futur de la phrase de départ est refusé', () => {
    for (const q of tirages('f4-valeurs-conditionnel', 3)) {
      const p = PASSAGES_COND.find((x) => ligne(q).endsWith(x.present));
      expect(attendu(q)).toBe(p?.forme);
      expect(juste(q, p?.futur ?? '')).toBe(false);
    }
  });

  it('aspect N3 : écrire la forme ; l’autre temps est refusé', () => {
    for (const q of tirages('f4-aspect', 3)) {
      const verbes = MELANGES.flatMap((m) => [
        { v: m.cours, aspect: 'non borné', phrase: m.phrase },
        { v: m.entier, aspect: 'borné', phrase: m.phrase },
      ]);
      const x = verbes.find((y) => ligne(q) === y.phrase.replace(y.v.forme, `… (${y.v.infinitif})`));
      if (!x) throw new Error('phrase inconnue');
      expect(q.prompt).toContain(`à l’aspect ${x.aspect}.`);
      expect(attendu(q)).toBe(x.v.forme);
      expect(juste(q, x.v.autre)).toBe(false);
      if (x.v.forme === 'dînions') expect(juste(q, 'dinions')).toBe(true);
    }
  });

  it('aspect N5 : trois formes à écrire en contexte, une par aspect', () => {
    for (const q of tirages('f4-aspect', 5)) {
      if (q.answer.kind !== 'cloze' || q.figure?.kind !== 'document') throw new Error('forme inattendue');
      expect(q.answer.blanks.map((b) => b.mode)).toEqual(['text', 'text', 'text']);
      const lu = q.figure.lines.join(' ');
      for (const aspect of ['aspect borné', 'aspect non borné', 'aspect accompli']) expect(lu).toContain(aspect);
    }
  });

  it('aspect N4 : la forme composée au même moment', () => {
    for (const q of tirages('f4-aspect', 4)) {
      const a = ACCOMPLIS.find((x) => x.simple === ligne(q));
      expect(attendu(q)).toBe(a?.compose);
      expect(juste(q, a?.verbeSimple ?? '')).toBe(false);
    }
  });
});

describe('banques : les accords', () => {
  it('déterminant indéfini : genre et nombre', () => {
    expect(groupeAccorde('chaque', groupe('maison'))).toBe('chaque maison ancienne');
    expect(groupeAccorde('aucun', groupe('maison'))).toBe('aucune maison ancienne');
    expect(groupeAccorde('certains', groupe('rue'))).toBe('certaines rues étroites');
    expect(groupeAccorde('plusieurs', groupe('gâteau'))).toBe('plusieurs gâteaux délicieux');
    expect(groupeAccorde('quelques', groupe('cahier'))).toBe('quelques cahiers neufs');
  });

  it('sujet de plusieurs personnes : « moi » l’emporte, puis « toi » et « vous »', () => {
    for (const s of SUJETS) {
      const attenduPronom = /\bmoi\b/i.test(s.texte) ? 'nous' : /\b(toi|vous)\b/i.test(s.texte) ? 'vous' : null;
      if (attenduPronom) expect(s.pronom, s.texte).toBe(attenduPronom);
      else expect(['ils', 'elles'], s.texte).toContain(s.pronom);
    }
    for (const v of VERBES_ACCORD) {
      expect(v.present).toHaveLength(6);
      expect(v.futur).toHaveLength(6);
    }
    expect(VERBES_ACCORD.find((v) => v.inf === 'préparer')?.present[3]).toBe('préparons');
  });

  it('relatif sujet : le mot cité figure avant « qui »', () => {
    for (const a of ANTECEDENTS) expect(a.debut.toLowerCase()).toContain(a.mot.toLowerCase());
  });

  it('relatif sujet : une consigne dont les propositions mêlent deux temps nomme le temps', () => {
    let melanges = 0;
    for (const id of ['f4-accord-relatif-sujet', 'f4-accord-sujet-personnes'] as const) {
      for (const level of LEVELS) {
        for (const q of tirages(id, level)) {
          if (q.answer.kind !== 'choice') continue;
          const choix = q.answer.options;
          const temps = (['present', 'futur'] as const).filter((t) =>
            [...VERBES_RELATIF, ...VERBES_ACCORD].some((v) => v[t].some((f) => choix.includes(f))),
          );
          if (temps.length < 2) continue;
          melanges++;
          expect(q.prompt, q.prompt).toMatch(/au (présent|futur)/);
        }
      }
    }
    expect(melanges).toBeGreaterThan(0);
  });

  it('relatif sujet N5 : antécédents difficiles, personnes distinctes, présent et futur indiqués', () => {
    for (const q of tirages('f4-accord-relatif-sujet', 5)) {
      if (q.figure?.kind !== 'document') throw new Error('forme inattendue');
      const antecedents = q.figure.lines.map((l) => ANTECEDENTS_DIFFICILES.find((a) => l.startsWith(`${a.debut} …`)));
      expect(antecedents.every((a) => a !== undefined)).toBe(true);
      expect(new Set(antecedents.map((a) => a?.personne)).size).toBe(3);
      const lu = q.figure.lines.join(' ');
      expect(lu).toContain(', présent)');
      expect(lu).toContain(', futur simple)');
    }
  });

  it('participe passé : « essentiel » réservé aux verbes qui n’existent qu’avec « se »', () => {
    const essentiels = new Set(['absenter', 'écrier', 'souvenir', 'repentir', 'évanouir', 'écrouler', 'abstenir']);
    for (const x of PRONOMINALES.filter((p) => p.regle === 'essentiel')) expect(essentiels, x.debut).toContain(x.verbe);
  });

  it('participe passé : invariable si le COD suit ou si « se » est COI', () => {
    const de = (debut: string, verbe: string) => {
      const x = PRONOMINALES.find((p) => p.debut === debut && p.verbe === verbe);
      if (!x) throw new Error(`phrase inconnue : ${debut} ${verbe}`);
      return participeAttendu(x);
    };
    expect(de('Elles se sont', 'laver')).toBe('lavées');
    expect(de('Elle s’est', 'brosser')).toBe('brossé');
    expect(de('Elles se sont', 'parler')).toBe('parlé');
    expect(de('Les rois se sont', 'succéder')).toBe('succédé');
    expect(de('Ma sœur s’est', 'évanouir')).toBe('évanouie');
    expect(de('Les places se sont', 'vendre')).toBe('vendues');
    for (const q of tirages('f4-participe-pronominaux', 4)) {
      expect(juste(q, attendu(q).toUpperCase())).toBe(true);
    }
  });
});
