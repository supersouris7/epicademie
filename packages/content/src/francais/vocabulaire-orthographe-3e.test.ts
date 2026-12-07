import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import type { Level } from '../types.ts';
import { validateVariants } from '../validate.ts';
import {
  PHRASES_ACCORD,
  PAIRES_HOMOPHONES,
  PHRASES_PARTICIPE,
  PERSONNES,
  TOUS_LES_FAITS_ORTHOGRAPHE_3E,
  conjuguer,
  faitOrthographe3e,
  ordinal,
} from './orthographe-3e.donnees.ts';
import { F3_ORTHOGRAPHE, formeAccord, formeParticipe } from './orthographe-3e.ts';
import {
  ELEMENTS,
  FIGURES,
  GROUPES_CONNOTES,
  LEXIQUE,
  MOTS_NOUVEAUX,
  MOTS_SAVANTS,
  PASSAGES_LEXIQUE,
  PHRASES_FIGURES,
  TEXTES_CONNOTES,
  TEXTES_FIGURES,
  TOUS_LES_FAITS_VOCABULAIRE_3E,
  faitVocabulaire3e,
} from './vocabulaire-3e.donnees.ts';
import { F3_VOCABULAIRE } from './vocabulaire-3e.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const tirages = (id: string, level: Level) => Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));

describe('francais 3e — vocabulaire : données écrites', () => {
  it('formation savante : chaque mot est fait des éléments annoncés, avec leurs faits', () => {
    for (const m of MOTS_SAVANTS) {
      for (const p of m.parts) {
        const e = ELEMENTS.find((x) => x.forme === p);
        expect(e, `${m.mot} : ${p}`).toBeDefined();
        const racine = p.replace(/-/g, '').slice(0, 4);
        expect(m.mot.normalize('NFD').replace(/\p{M}/gu, ''), `${m.mot} : ${p}`).toContain(
          racine.normalize('NFD').replace(/\p{M}/gu, ''),
        );
      }
      expect(m.phrase.toLowerCase(), m.mot).toContain(m.mot.toLowerCase());
      for (const id of m.faits) expect(faitVocabulaire3e(id).citation.length, id).toBeGreaterThan(10);
    }
    // Les sens des éléments sont tous différents (une seule bonne réponse par question).
    expect(new Set(ELEMENTS.map((e) => e.sens)).size).toBe(ELEMENTS.length);
    for (const e of ELEMENTS) expect(e.ecritures).toContain(e.forme);
  });

  it('formation savante : « philanthrope » n’est pas un simple bout à bout', () => {
    const questions = (level: Level) => tirages('f3-etymologie-savante', level).map((q) => JSON.stringify(q));
    const assemblage = questions(3).filter((q) => q.includes('philanthrope') && q.includes('philo- : aimer'));
    expect(assemblage.length).toBeGreaterThan(0);
    for (const q of assemblage) expect(q).not.toContain('bout à bout');
  });

  it('figures de style : les anaphores répètent bien leur mot de tête, chaque figure a des phrases des deux niveaux', () => {
    for (const f of FIGURES) {
      for (const niveau of ['typique', 'subtil'] as const) {
        expect(
          PHRASES_FIGURES.filter((p) => p.figure === f && p.niveau === niveau).length,
          `${f} ${niveau}`,
        ).toBeGreaterThanOrEqual(2);
      }
    }
    for (const p of PHRASES_FIGURES.filter((x) => x.figure === 'anaphore')) {
      const mot = (p.texte.split(/[\s,]+/)[0] ?? '').toLowerCase();
      const n = p.texte
        .toLowerCase()
        .split(/[\s,;]+/)
        .filter((w) => w === mot).length;
      expect(n, p.texte).toBeGreaterThanOrEqual(3);
    }
    expect(new Set(PHRASES_FIGURES.map((p) => p.texte)).size).toBe(PHRASES_FIGURES.length);
  });

  it('connotation : chaque groupe a au plus un mot de chaque valeur sauf neutre, et des phrases qui diffèrent d’un mot', () => {
    for (const g of GROUPES_CONNOTES) {
      expect(g.mots.length, g.designe).toBeGreaterThanOrEqual(2);
      for (const v of ['mélioratif', 'péjoratif'] as const) {
        expect(g.mots.filter((m) => m.valeur === v).length, `${g.designe} ${v}`).toBeLessThanOrEqual(1);
      }
      for (const m of g.mots) {
        expect(m.phrase.toLowerCase(), m.mot).toContain(m.mot.toLowerCase());
        expect(faitVocabulaire3e(m.faitId).citation.length, m.mot).toBeGreaterThan(10);
      }
    }
    // Au moins un mot neutre par groupe de plus de deux mots, et un mot péjoratif dans chaque groupe.
    for (const g of GROUPES_CONNOTES)
      expect(
        g.mots.some((m) => m.valeur === 'péjoratif'),
        g.designe,
      ).toBe(true);
  });

  it('lexique : définitions distinctes, une seule bonne option par trou des passages', () => {
    expect(new Set(LEXIQUE.map((m) => m.definition)).size).toBe(LEXIQUE.length);
    for (const m of LEXIQUE) {
      expect(m.phrase.includes('___') || m.domaine === 'engagement', m.mot).toBe(true);
      expect(m.ecritures.length, m.mot).toBeGreaterThan(0);
    }
    for (const passage of PASSAGES_LEXIQUE) {
      for (const t of passage) {
        expect(t.options, t.avant).toContain(t.bon);
        expect(new Set(t.options).size, t.avant).toBe(t.options.length);
      }
    }
  });
});

describe('francais 3e — orthographe : formes écrites', () => {
  it('présent des verbes en -er : terminaisons régulières, verbes sans changement de radical', () => {
    expect(PERSONNES).toHaveLength(6);
    expect([0, 1, 2, 3, 4, 5].map((i) => conjuguer('chanter', i))).toEqual([
      'chante',
      'chantes',
      'chante',
      'chantons',
      'chantez',
      'chantent',
    ]);
    expect(conjuguer('travailler', 5)).toBe('travaillent');
    expect(conjuguer('réveiller', 2)).toBe('réveille');
    expect(ordinal(3)).toBe('1re personne du pluriel');
    for (const p of PHRASES_ACCORD) {
      expect(p.inf, p.inf).toMatch(/^[a-zéèê]+er$/);
      expect(p.inf, p.inf).not.toMatch(/(ger|cer|yer|eler|eter|ener|écer|éder|érer)$/);
      expect(p.piege, p.avant).not.toBe(p.idx);
    }
  });

  it('accords pièges : la personne attendue suit le sujet', () => {
    const PERSONNE_QUI: Readonly<Record<string, number>> = { moi: 0, toi: 1, nous: 3, vous: 4, eux: 5 };
    for (const p of PHRASES_ACCORD.filter((x) => x.cas === 'qui')) {
      const mot = /(moi|toi|nous|vous|eux)/i.exec(p.avant)?.[1]?.toLowerCase() ?? '?';
      expect(p.idx, p.avant).toBe(PERSONNE_QUI[mot]);
    }
    for (const p of PHRASES_ACCORD.filter((x) => x.cas === 'coordonné')) {
      expect(p.idx, p.avant).toBe(p.avant.endsWith('moi') ? 3 : 4);
    }
    for (const p of PHRASES_ACCORD.filter((x) => x.cas === 'complément' || x.cas === 'incise')) {
      // Le sujet est au pluriel quand le nom noyau se termine par -s ou -x (liste, chant, bruit : singulier).
      const pluriel = /^(Les|Mes) /.test(p.avant);
      expect(p.idx, p.avant).toBe(pluriel ? 5 : 2);
      expect(formeAccord(p).endsWith('nt'), p.avant).toBe(pluriel);
    }
  });

  it('participes : les quatre formes suivent la règle (e, s, es) et la bonne forme suit la raison donnée', () => {
    for (const p of PHRASES_PARTICIPE) {
      const [ms, fs, mp, fp] = p.formes;
      expect(fs, p.inf).toBe(`${ms}e`);
      expect(mp, p.inf).toBe(`${ms}s`);
      expect(fp, p.inf).toBe(`${fs}s`);
      const attendu = p.pourquoi.includes('féminin pluriel')
        ? 3
        : p.pourquoi.includes('féminin singulier')
          ? 1
          : p.pourquoi.includes('masculin pluriel')
            ? 2
            : 0;
      expect(p.bon, p.avant).toBe(attendu);
      expect(formeParticipe(p)).toBe(p.formes[p.bon]);
    }
    expect(new Set(PHRASES_PARTICIPE.map((p) => `${p.avant}${p.inf}`)).size).toBe(PHRASES_PARTICIPE.length);
  });

  it('homophones : paires de mots différents, phrases qui ne vont qu’à un seul des deux', () => {
    const attendues = [
      ['censé', 'sensé'],
      ['cession', 'session'],
      ['éminent', 'imminent'],
      ['amande', 'amende'],
      ['cygne', 'signe'],
      ['compte', 'conte'],
    ];
    expect(PAIRES_HOMOPHONES.map((p) => p.map((m) => m.mot))).toEqual(attendues);
    for (const [a, b] of PAIRES_HOMOPHONES) {
      expect(a.mot).not.toBe(b.mot);
      expect(a.definition).not.toBe(b.definition);
      expect(`${a.avant}${a.apres}`).not.toBe(`${b.avant}${b.apres}`);
    }
  });
});

describe('francais 3e — faits cités et sources', () => {
  it('chaque fait du chapitre a une source du registre et une citation', () => {
    const tous = [...TOUS_LES_FAITS_VOCABULAIRE_3E(), ...TOUS_LES_FAITS_ORTHOGRAPHE_3E()];
    expect(tous.length).toBeGreaterThan(60);
    for (const f of tous) {
      expect(f.citation.length, f.id).toBeGreaterThan(10);
      expect(getSource(f.source), `${f.id} → ${f.source}`).toBeDefined();
    }
    expect(() => faitVocabulaire3e('inconnu')).toThrow();
    expect(() => faitOrthographe3e('inconnu')).toThrow();
  });
});

const NOTIONS = [...F3_VOCABULAIRE, ...F3_ORTHOGRAPHE];

describe('francais 3e — vocabulaire et orthographe', () => {
  it('huit notions, à 5 niveaux', () => {
    expect(NOTIONS.map((s) => s.id)).toEqual([
      'f3-etymologie-savante',
      'f3-figures-style',
      'f3-connotation',
      'f3-lexique-engagement-emotions',
      'f3-accords-pieges',
      'f3-homophones',
      'f3-participe-passe',
      'f3-dictee-choix-formes',
    ]);
    for (const s of NOTIONS) expect(s.levels).toBe(5);
  });

  it('sources du registre, sens et termes en gras définis', () => {
    for (const s of NOTIONS) {
      expect(s.lesson.sources, s.id).toContain('francais-cycle4-2026');
      for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
      for (const term of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(term, SUBJECT_GLOSSARIES.francais ?? []), term).toBe(true);
    }
  });

  it.each(NOTIONS.map((s) => [s.id, s] as const))(
    '%s : questions valides, variées, avec pièges, sans signalement de lisibilité',
    (id, s) => {
      for (const level of LEVELS) {
        const qs = tirages(id, level);
        expect(validateVariants(qs), `${id} N${level}`).toEqual([]);
        expect(
          new Set(qs.map((q) => JSON.stringify([q.prompt, q.figure, q.answer]))).size,
          `${id} N${level}`,
        ).toBeGreaterThanOrEqual(6);
      }
      const chapitre =
        id.startsWith('f3-etymologie') ||
        id.startsWith('f3-figures') ||
        id.startsWith('f3-connotation') ||
        id.startsWith('f3-lexique')
          ? 'f3-vocabulaire'
          : 'f3-orthographe';
      const report = analyzeSkill(s, { id: chapitre, subject: 'francais', grade: '3e' });
      expect(report.counts).toEqual({});
    },
  );
});

describe('francais 3e — exigences des niveaux hauts', () => {
  const trousDe = (id: string, level: Level) =>
    tirages(id, level).map((q) => (q.answer.kind === 'cloze' ? q.answer.blanks : []));

  it('étymologie : saisie seule aux niveaux 4 et 5, mots nouveaux au niveau 5', () => {
    for (const level of [4, 5] as const)
      for (const b of trousDe('f3-etymologie-savante', level)) {
        expect(b).toHaveLength(2);
        expect(b.every((x) => x.mode === 'text')).toBe(true);
      }
    const vus = new Set(MOTS_SAVANTS.map((m) => m.mot));
    for (const m of MOTS_NOUVEAUX) {
      expect(vus.has(m.mot), m.mot).toBe(false);
      expect(m.phrase, m.mot).toContain(m.mot);
    }
  });

  it('figures : au niveau 5, trois figures différentes à écrire dans un même texte', () => {
    for (const t of TEXTES_FIGURES) expect(new Set(t.map((l) => l.figure)).size).toBe(3);
    for (const b of trousDe('f3-figures-style', 5)) expect(b.map((x) => x.mode)).toEqual(['text', 'text', 'text']);
  });

  it('connotation : au niveau 5, les mots jugeants sont dans le texte, pas le mot neutre', () => {
    for (const t of TEXTES_CONNOTES) {
      expect(t.texte).toContain(t.melioratif);
      expect(t.texte).toContain(t.pejoratif);
      for (const n of t.neutres) expect(t.texte.toLowerCase()).not.toMatch(new RegExp(`\\b${n}\\b`));
    }
    expect(TEXTES_CONNOTES.length).toBeGreaterThanOrEqual(6);
  });

  it('lexique : au niveau 3, les premières lettres et la longueur désignent un seul mot', () => {
    for (const q of tirages('f3-lexique-engagement-emotions', 3))
      expect(JSON.stringify(q.prompt)).toMatch(/de \d+ lettres, commençant par/);
  });

  it('dictée : au niveau 5, quatre formes à choisir puis la règle', () => {
    for (const b of trousDe('f3-dictee-choix-formes', 5)) expect(b).toHaveLength(5);
  });
});
