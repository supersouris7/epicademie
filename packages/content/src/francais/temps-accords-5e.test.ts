import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { memoIssues, questionIssues } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { validateVariants } from '../validate.ts';
import type { Level, Question, Skill } from '../types.ts';
import { F5_ACCORDS } from './accords-5e.ts';
import {
  A_ACCORDER,
  A_PLURALISER,
  ATTRIBUTIFS,
  AVEC_COI,
  AVEC_ETRE,
  AVOIR_APRES,
  AVOIR_AVANT,
  EMPLOIS_ATTRIBUTIFS,
  FAITS_ACCORDS_5E,
  GNS,
  PARTICIPES,
  QCM_AVOIR,
  SUJETS_DIFFICILES,
  SUJETS_ELOIGNES,
  SUJETS_MULTIPLES,
  forme,
  juste,
} from './accords-5e.donnees.ts';
import { F5_TEMPS_MODES, VERBES_ASPECT, avecPronom, formeAccomplie, formeSimple } from './temps-modes-5e.ts';
import {
  CHOIX_ACTION,
  CHOIX_FOND,
  EMPLOIS,
  FAITS_TEMPS_MODES_5E,
  ORDRES,
  PASSAGES,
  SCENES,
  TEXTES_VALEURS,
} from './temps-modes-5e.donnees.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const tirages = (id: string, level: Level) => Array.from({ length: 120 }, (_, seed) => generate(id, level, seed));
const reponseJuste = (q: Question) => {
  const a = q.answer;
  if (a.kind !== 'cloze') return true;
  return check(q, {
    kind: 'cloze',
    answers: a.blanks.map((b) => (b.mode === 'list' ? (b.options[b.correct] ?? '') : (b.accepted[0] ?? ''))),
  }).correct;
};

const controles = (skills: readonly Skill[]) => {
  it.each(skills.map((s) => [s.id, s] as const))('%s : valide, distincte aux 5 niveaux, lisible', (id, skill) => {
    expect(skill.levels).toBe(5);
    expect(sensIssues(skill)).toEqual([]);
    expect(skill.sens?.length).toBeGreaterThan(0);
    expect(memoIssues(skill, '5e')).toEqual([]);
    for (const source of skill.lesson.sources ?? []) expect(getSource(source), source).toBeDefined();
    for (const term of skill.lesson.memo.flatMap(boldTerms))
      expect(isDefined(term, SUBJECT_GLOSSARIES.francais ?? []), term).toBe(true);
    const enonces = new Set<string>();
    let pieges = 0;
    for (const level of LEVELS) {
      const qs = tirages(id, level);
      expect(validateVariants(qs), `N${level}`).toEqual([]);
      expect(new Set(qs.map((q) => JSON.stringify([q.prompt, q.figure, q.answer]))).size, `N${level}`).toBeGreaterThan(
        5,
      );
      enonces.add(qs.map((q) => JSON.stringify([q.prompt, q.answer])).join('|'));
      pieges = Math.max(pieges, ...qs.map((q) => q.traps.length));
      for (const q of qs) {
        expect(JSON.stringify(q)).not.toContain('undefined');
        expect(reponseJuste(q), q.prompt).toBe(true);
        expect(questionIssues(q, '5e'), `N${level} ${q.prompt} ${q.hint} ${q.steps.join(' / ')}`).toEqual([]);
      }
    }
    expect(enonces.size).toBe(5);
    expect(pieges).toBeGreaterThanOrEqual(2);
  });
};

describe('francais 5e — emploi des temps et des modes', () => {
  it('le chapitre compte les quatre notions', () => {
    expect(F5_TEMPS_MODES.map((s) => s.id)).toEqual([
      'f5-valeurs-temps',
      'f5-premier-arriere-plan',
      'f5-indicatif-imperatif',
      'f5-accompli-non-accompli',
    ]);
  });

  controles(F5_TEMPS_MODES);

  it('chaque fait porte une source du registre et une citation, sans doublon d’identifiant', () => {
    for (const faits of [FAITS_TEMPS_MODES_5E, FAITS_ACCORDS_5E]) {
      for (const f of faits) {
        expect(getSource(f.source), f.id).toBeDefined();
        expect(f.citation.trim().length, f.id).toBeGreaterThan(7);
      }
      expect(new Set(faits.map((f) => f.id)).size).toBe(faits.length);
    }
  });

  it('valeurs : le verbe étudié est écrit dans la phrase, une seule fois par texte', () => {
    for (const e of EMPLOIS) expect(e.phrase, e.phrase).toContain(e.verbe);
    for (const t of TEXTES_VALEURS) {
      const texte = t.lignes.join(' ');
      for (const [verbe] of t.cibles) expect(texte, t.titre).toMatch(new RegExp(`${verbe}[^.]*\\([ABC]\\)`, 'u'));
      expect(texte, t.titre).toContain(t.anterieur);
    }
  });

  it('valeurs : le verbe est accepté seul ou avec les pronoms qui le précèdent', () => {
    expect(avecPronom('Tu le liras lorsque je l’aurai terminé.', 'aurai terminé')).toEqual([
      'aurai terminé',
      'l’aurai terminé',
      'je l’aurai terminé',
    ]);
    expect(avecPronom('Elle les avait cueillies à l’aube.', 'avait cueillies')).toContain('les avait cueillies');
    expect(avecPronom('Le vent avait ouvert une porte.', 'avait ouvert')).toEqual(['avait ouvert']);
  });

  it('plans : les verbes sont dans le texte, le temps choisi suit le repère', () => {
    for (const s of SCENES) {
      expect(s.fond).toContain(s.verbeFond);
      expect(s.action).toContain(s.verbeAction);
    }
    for (const p of PASSAGES)
      for (const v of [...p.fond, ...p.premier]) expect(p.lignes.join(' '), p.titre).toContain(v);
    expect(CHOIX_FOND.every((c) => c.juste === 'imp' && c.imp.endsWith('ait') === !c.imp.endsWith('aient'))).toBe(true);
    expect(CHOIX_ACTION.every((c) => c.juste === 'ps')).toBe(true);
  });

  it('impératif : pas de « s » à la 2e personne des verbes en -er, aucun sujet', () => {
    for (const o of ORDRES) {
      expect(o.imp.startsWith(o.verbeImp)).toBe(true);
      expect(o.ind).toContain(o.verbeInd);
      if (o.ind.startsWith('Tu ') && o.verbeInd.endsWith('es')) expect(`${o.verbeImp.toLowerCase()}s`).toBe(o.verbeInd);
      expect(o.faute).not.toBe(o.verbeImp.toLowerCase());
    }
  });

  it('aspect : formes simples et composées de référence', () => {
    const elle = { texte: 'Elle', personne: 'il', genre: 'f' } as const;
    const ils = { texte: 'Ils', personne: 'ils', genre: 'm' } as const;
    expect(formeSimple({ s: elle, v: 'chanter', t: 'imparfait' })).toBe('chantait');
    expect(formeAccomplie({ s: elle, v: 'chanter', t: 'présent' })).toBe('a chanté');
    expect(formeAccomplie({ s: elle, v: 'aller', t: 'imparfait' })).toBe('était allée');
    expect(formeAccomplie({ s: ils, v: 'venir', t: 'futur simple' })).toBe('seront venus');
    expect(formeAccomplie({ s: ils, v: 'finir', t: 'passé simple' })).toBe('eurent fini');
    for (const v of VERBES_ASPECT)
      for (const t of ['présent', 'imparfait', 'futur simple', 'passé simple'] as const) {
        expect(formeSimple({ s: elle, v, t }).split(' '), v).toHaveLength(1);
        expect(formeAccomplie({ s: elle, v, t }).split(' '), v).toHaveLength(2);
      }
  });
});

describe('francais 5e — les accords', () => {
  it('le chapitre compte les cinq notions', () => {
    expect(F5_ACCORDS.map((s) => s.id)).toEqual([
      'f5-chaine-accord-gn',
      'f5-accord-attribut',
      'f5-accord-sujet-eloigne',
      'f5-participe-passe',
      'f5-verbes-attributifs',
    ]);
  });

  controles(F5_ACCORDS);

  it('groupes nominaux : les quatre propositions du niveau 2 sont distinctes', () => {
    for (const g of GNS) expect(new Set([g.adj, g.fauxAdj, g.adjComplement]).size, g.nom).toBe(3);
    for (const x of A_PLURALISER) expect(x.pluriel[0]).toBe('les');
  });

  it('saisie : la forme à écrire diffère toujours de la forme donnée', () => {
    for (const x of A_ACCORDER) expect(x.forme, x.avant).not.toBe(x.base);
    for (const q of tirages('f5-accord-attribut', 3)) {
      if (q.answer.kind !== 'text') throw new Error('forme inattendue');
      expect(q.prompt).not.toContain(`« ${q.answer.accepted[0] ?? ''} »`);
    }
  });

  it('sujet : le verbe juste est au nombre annoncé et les pluriels finissent en -ent ou -aient', () => {
    for (const a of [...SUJETS_ELOIGNES, ...SUJETS_MULTIPLES, ...SUJETS_DIFFICILES]) {
      expect(a.formes[1], a.infinitif).toMatch(a.temps === 'présent' ? /ent$/ : /aient$/);
      if (a.temps === 'imparfait') expect(a.formes[0]).toMatch(/ait$/);
      expect(juste(a)).toBe(a.formes[a.nombre === 'sg' ? 0 : 1]);
    }
    expect(SUJETS_MULTIPLES.every((a) => a.nombre === 'pl' && a.avant.includes(' et '))).toBe(true);
  });

  it('participes : terminaisons régulières, invariable avec un COD placé après ou un COI', () => {
    for (const [ms, fs, mp, fp] of Object.values(PARTICIPES)) {
      expect(fs).toBe(`${ms}e`);
      expect(mp).toBe(ms.endsWith('s') ? ms : `${ms}s`);
      expect(fp).toBe(`${ms}es`);
    }
    for (const p of [...AVOIR_APRES, ...AVEC_COI]) expect(p.rang, p.avant).toBe(0);
    for (const p of [...AVEC_ETRE, ...AVOIR_AVANT]) expect(forme(p).length).toBeGreaterThan(1);
    for (const q of QCM_AVOIR) {
      const ecrites = [forme(q.juste), ...q.faux.map((r) => PARTICIPES[q.juste.infinitif][r])];
      expect(new Set(ecrites).size, q.juste.avant).toBe(4);
    }
  });

  it('verbes attributifs : le verbe et l’attribut sont dans la phrase', () => {
    for (const x of ATTRIBUTIFS) {
      expect(x.phrase).toContain(x.verbes[0]);
      expect(x.phrase).toContain(x.attribut);
    }
    for (const e of EMPLOIS_ATTRIBUTIFS) {
      expect(e.phrase).toContain(e.verbe);
      expect(e.attributif).toBe(e.attribut !== undefined);
    }
  });
});
