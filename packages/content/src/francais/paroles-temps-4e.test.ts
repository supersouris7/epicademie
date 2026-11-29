import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { validateVariants } from '../validate.ts';
import type { Level, Question } from '../types.ts';
import type { SujetC } from './conjugaison-6e.donnees.ts';
import {
  CITATIONS,
  ECHANGES,
  EXPOSES,
  FAITS_PAROLES_4E,
  PERSONNELS,
  REPERES,
  TRANSPOSITIONS,
  indirect4,
} from './paroles-4e.donnees.ts';
import { F4_PAROLES } from './paroles-4e.ts';
import {
  ACTIONS,
  FAITS_TEMPS_PASSIF_4E,
  PARTICIPES,
  TEMPS4,
  TEXTES_PASSIFS,
  compose4,
  phrasePassive,
  queDevant,
  type Temps4,
} from './temps-passif-4e.donnees.ts';
import { F4_TEMPS_PASSIF } from './temps-passif-4e.ts';

const skills = [...F4_PAROLES, ...F4_TEMPS_PASSIF];
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const tirages = (id: string, level: Level) => Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));
const juste = (q: Question, text: string) => check(q, { kind: 'text', text }).correct;
const lignes = (q: Question) => (q.figure?.kind === 'document' ? q.figure.lines : []);
const attendu = (q: Question) => (q.answer.kind === 'text' ? (q.answer.accepted[0] ?? '') : '');
const trous = (q: Question) =>
  q.answer.kind === 'cloze'
    ? q.answer.blanks.map((b) => (b.mode === 'list' ? (b.options[b.correct] ?? '') : (b.accepted[0] ?? '')))
    : [];

describe('francais 4e — paroles rapportées, registres, temps composés et voix passive', () => {
  it('les dix notions du référentiel, à 5 niveaux', () => {
    expect(skills.map((s) => s.id)).toEqual([
      'f4-identifier-registre',
      'f4-registre-oral-scolaire',
      'f4-discours-direct-indirect',
      'f4-alternance-direct-indirect',
      'f4-plus-que-parfait',
      'f4-passe-anterieur',
      'f4-futur-anterieur',
      'f4-conditionnel-passe',
      'f4-participes-passes',
      'f4-voix-passive',
    ]);
    for (const s of skills) expect(s.levels).toBe(5);
  });

  it('faits, notions et sens citent des sources du registre ; les termes en gras sont définis', () => {
    for (const f of [...FAITS_PAROLES_4E, ...FAITS_TEMPS_PASSIF_4E]) {
      expect(getSource(f.source), f.id).toBeDefined();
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
      const report = analyzeSkill(s, { id: 'f4-paroles-registres', subject: 'francais', grade: '4e' });
      expect(report.counts).toEqual({});
    },
  );
});

describe('formes conjuguées (table écrite à la main, indépendante du générateur)', () => {
  const s = (texte: string, personne: SujetC['personne'], genre: 'm' | 'f' = 'm'): SujetC => ({
    texte,
    personne,
    genre,
  });
  it.each([
    ['chanter', s('nous', 'nous'), 'avions chanté', 'eûmes chanté', 'aurons chanté', 'aurions chanté'],
    ['faire', s('vous', 'vous'), 'aviez fait', 'eûtes fait', 'aurez fait', 'auriez fait'],
    ['voir', s('tu', 'tu'), 'avais vu', 'eus vu', 'auras vu', 'aurais vu'],
    ['prendre', s('ils', 'ils'), 'avaient pris', 'eurent pris', 'auront pris', 'auraient pris'],
    ['dire', s('il', 'il'), 'avait dit', 'eut dit', 'aura dit', 'aurait dit'],
    ['partir', s('elles', 'ils', 'f'), 'étaient parties', 'furent parties', 'seront parties', 'seraient parties'],
    ['venir', s('elle', 'il', 'f'), 'était venue', 'fut venue', 'sera venue', 'serait venue'],
    ['tomber', s('ils', 'ils'), 'étaient tombés', 'furent tombés', 'seront tombés', 'seraient tombés'],
    ['aller', s('il', 'il'), 'était allé', 'fut allé', 'sera allé', 'serait allé'],
  ] as const)('%s', (v, sujet, ...formes) => {
    expect(TEMPS4.map((t: Temps4) => compose4(t, v, sujet))).toEqual(formes);
  });

  it('être, avoir, pouvoir et vouloir', () => {
    expect(TEMPS4.map((t) => compose4(t, 'être', s('il', 'il')))).toEqual([
      'avait été',
      'eut été',
      'aura été',
      'aurait été',
    ]);
    expect(compose4('plus-que-parfait', 'avoir', s('elle', 'il', 'f'))).toBe('avait eu');
    expect(compose4('futur antérieur', 'pouvoir', s('nous', 'nous'))).toBe('aurons pu');
    expect(compose4('conditionnel passé', 'vouloir', s('tu', 'tu'))).toBe('aurais voulu');
  });

  it('« que » s’élide devant « il » et « elle »', () => {
    expect(['il', 'elles', 'tu', 'la voyageuse'].map(queDevant)).toEqual([
      'qu’il',
      'qu’elles',
      'que tu',
      'que la voyageuse',
    ]);
  });

  it('N3 : la forme seule ou avec son sujet passe ; le passé composé échoue', () => {
    for (const q of tirages('f4-plus-que-parfait', 3)) {
      const forme = attendu(q);
      expect(juste(q, forme)).toBe(true);
      expect(juste(q, forme.replace(/^av/u, 'a').replace(/ais |ait |ions |iez |aient /u, ' '))).toBe(false);
      expect(lignes(q)[0]).toContain('…………');
    }
  });

  it('passé antérieur N1 à N3 : sans « nous » ni « vous »', () => {
    for (const level of [1, 3] as const) {
      for (const q of tirages('f4-passe-anterieur', level)) {
        const texte = `${q.prompt} ${lignes(q).join(' ')}`;
        expect(texte).not.toMatch(/(?<![\p{L}])(nous|vous) /u);
      }
    }
  });
});

describe('participes passés', () => {
  it('le féminin ajoute un « e » au masculin ; la fin annoncée est la bonne ; aucune faute n’est juste', () => {
    for (const p of PARTICIPES) {
      expect(p.feminin, p.verbe).toBe(`${p.masculin}e`);
      expect(p.masculin.endsWith(p.fin.slice(1)), p.verbe).toBe(true);
      expect(p.fautes, p.verbe).not.toContain(p.masculin);
      expect(new Set(p.fautes).size, p.verbe).toBe(3);
    }
    expect(new Set(PARTICIPES.map((p) => p.fin))).toEqual(new Set(['-é', '-i', '-u', '-s', '-t']));
  });

  it('N4 : seuls les participes à consonne muette ; le féminin échoue', () => {
    for (const q of tirages('f4-participes-passes', 4)) {
      const p = PARTICIPES.find((x) => x.masculin === attendu(q));
      expect(['-s', '-t']).toContain(p?.fin);
      expect(juste(q, p?.feminin ?? '')).toBe(false);
    }
  });
});

describe('voix passive', () => {
  it('exemples relus à la main : accord et temps de « être »', () => {
    const roses = ACTIONS.find((a) => a.patient === 'les roses');
    const repas = ACTIONS.find((a) => a.patient === 'le repas');
    if (!roses || !repas) throw new Error('action absente');
    expect(phrasePassive(roses, 'présent')).toBe('Les roses sont arrosées par le jardinier.');
    expect(phrasePassive(roses, 'passé composé')).toBe('Les roses ont été arrosées par le jardinier.');
    expect(phrasePassive(repas, 'futur')).toBe('Le repas sera préparé par la cuisinière.');
    expect(phrasePassive(repas, 'imparfait')).toBe('Le repas était préparé par la cuisinière.');
  });

  it('N5 : un texte de trois phrases, trois temps et trois accords ; chaque trou attend la phrase passive', () => {
    for (const t of TEXTES_PASSIFS) {
      expect(new Set(t.phrases.map((p) => p.temps)).size, t.titre).toBe(3);
      expect(new Set(t.phrases.map((p) => `${p.action.genre}${p.action.pluriel}`)).size, t.titre).toBe(3);
    }
    for (const q of tirages('f4-voix-passive', 5)) {
      const t = TEXTES_PASSIFS.find((x) => x.titre === (q.figure?.kind === 'document' ? q.figure.title : ''));
      const attendus = t?.phrases.map((p) => phrasePassive(p.action, p.temps).replace(/\.$/u, '').toLowerCase());
      expect(trous(q).map((x) => x.toLowerCase())).toEqual(attendus);
      expect(check(q, { kind: 'cloze', answers: trous(q) }).correct).toBe(true);
      expect(check(q, { kind: 'cloze', answers: lignes(q) }).correct).toBe(false);
    }
  });

  it('N5 : exemple relu à la main', () => {
    const t = TEXTES_PASSIFS.find((x) => x.titre === 'La fête de l’école');
    expect(t?.phrases.map((p) => phrasePassive(p.action, p.temps))).toEqual([
      'La salle a été décorée par les élèves.',
      'Les gâteaux sont préparés par le cuisinier.',
      'Le spectacle sera présenté par la directrice.',
    ]);
  });
});

describe('registres', () => {
  it('oral N5 : trois lignes à saisir ; inversion et « est-ce que » passent, la ligne de départ échoue', () => {
    for (const q of tirages('f4-registre-oral-scolaire', 5)) {
      const e = EXPOSES.find((x) => x.titre === (q.figure?.kind === 'document' ? q.figure.title : ''));
      const choisies = lignes(q).map((oral) => e?.lignes.find((l) => l.oral === oral));
      expect(q.answer.kind === 'cloze' && q.answer.blanks.map((b) => b.mode)).toEqual(['text', 'text', 'text']);
      for (const variante of [0, 1]) {
        const answers = choisies.map((l) => (l?.justes[variante] ?? l?.justes[0] ?? '').replace(' ?', '?'));
        expect(check(q, { kind: 'cloze', answers }).correct, answers.join(' ')).toBe(true);
      }
      expect(check(q, { kind: 'cloze', answers: lignes(q) }).correct).toBe(false);
    }
    for (const l of EXPOSES.flatMap((e) => e.lignes)) {
      if (!l.oral.endsWith('?')) continue;
      expect(l.justes.filter((j) => j.includes('est-ce qu'))).toHaveLength(1);
      expect(l.justes.filter((j) => /-(?:t-)?ils? /u.test(j))).toHaveLength(1);
    }
  });

  it('N1 : aucune question avec inversion n’est à classer (registre discuté)', () => {
    for (const q of tirages('f4-identifier-registre', 1)) expect(lignes(q)[0]).not.toMatch(/-(?:tu|vous|ils?) /u);
  });
});

describe('discours indirect', () => {
  it('chaque transposition garde le sens : mot de liaison, pronom et temps', () => {
    for (const c of CITATIONS) expect(c.mot === 'si').toBe(c.paroles.endsWith('?'));
    for (const p of PERSONNELS) expect(p.paroles).toBe(`Je ${p.formeJe} ${p.fin}.`);
    for (const t of TRANSPOSITIONS) {
      if (t.changement === 'présent') expect(t.forme).toMatch(/ait$/u);
      if (t.changement === 'futur') expect(t.forme).toMatch(/rait$/u);
      if (t.changement === 'passé composé') expect(t.forme).toMatch(/^avait /u);
      expect(t.fautes).not.toContain(t.forme);
    }
    for (const r of REPERES) expect(r.paroles.toLowerCase()).toContain(r.repere);
  });

  it('N3 : « qu’il » avec une apostrophe droite passe', () => {
    for (const q of tirages('f4-discours-direct-indirect', 3)) {
      const [qu, verbe] = trous(q);
      expect(check(q, { kind: 'cloze', answers: [(qu ?? '').replace('’', "'"), verbe ?? ''] }).correct).toBe(true);
      expect(check(q, { kind: 'cloze', answers: [`que ${(qu ?? '').slice(3)}`, verbe ?? ''] }).correct).toBe(false);
    }
  });

  it('N5 : « le jour suivant » vaut « le lendemain » ; « demain » échoue', () => {
    for (const q of tirages('f4-discours-direct-indirect', 5)) {
      const reponses = trous(q);
      const autres = reponses.map((x) =>
        x === 'le lendemain' ? 'le jour suivant' : x === 'la veille' ? 'le jour précédent' : x,
      );
      expect(check(q, { kind: 'cloze', answers: autres }).correct).toBe(true);
      const gardes = reponses.map((x) => (x === 'le lendemain' ? 'demain' : x === 'la veille' ? 'hier' : x));
      expect(check(q, { kind: 'cloze', answers: gardes }).correct).toBe(false);
    }
  });

  it('alternance N3 : seuls « que » et « si » sont demandés, avec une espace avant la suite', () => {
    for (const q of tirages('f4-alternance-direct-indirect', 3)) {
      expect(['que', 'qu’', 'si']).toContain(trous(q)[0]);
      if (q.answer.kind === 'cloze' && trous(q)[0] !== 'qu’') expect(q.answer.parts[1]).toMatch(/^ /u);
    }
  });

  it('alternance N5 : une question et une réponse à écrire ; les paroles citées ou inversées échouent', () => {
    const repliques = ECHANGES.flatMap((e) => [e.premiere, e.seconde]);
    for (const q of tirages('f4-alternance-direct-indirect', 5)) {
      const aEcrire = lignes(q)
        .filter((l) => l.includes('à rapporter'))
        .map((l) => repliques.find((r) => l.endsWith(`« ${r.paroles} »`)));
      expect(aEcrire).toHaveLength(2);
      expect(aEcrire.filter((r) => r?.paroles.endsWith('?'))).toHaveLength(1);
      expect(lignes(q).filter((l) => !l.includes('à rapporter'))).toHaveLength(2);
      expect(check(q, { kind: 'cloze', answers: trous(q) }).correct).toBe(true);
      const inversees = aEcrire.map((r) => `${r?.mot} ${r?.inversee}`);
      expect(check(q, { kind: 'cloze', answers: inversees }).correct).toBe(false);
      const citees = aEcrire.map((r) => `« ${r?.paroles} »`);
      expect(check(q, { kind: 'cloze', answers: citees }).correct).toBe(false);
    }
  });

  it('alternance N4 : la proposition passe ; la question inversée échoue', () => {
    for (const q of tirages('f4-alternance-direct-indirect', 4)) {
      const r = ECHANGES.flatMap((e) => [e.premiere, e.seconde]).find((x) => indirect4(x).endsWith(attendu(q)));
      expect(r, attendu(q)).toBeDefined();
      expect(juste(q, attendu(q).replace(/\.$/, ''))).toBe(true);
      expect(juste(q, `${r?.mot} ${r?.inversee} ?`)).toBe(false);
    }
  });
});
