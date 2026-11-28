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
  ADJECTIFS_ANIMES,
  ADJECTIFS_GN,
  FAITS_ACCORDS,
  FEMININS,
  FEMININS_DU_MEMO,
  NOMS_ANIMES,
  NOMS_SIMPLES,
  PHRASES_PLURIEL,
  PLURIELS_ALS,
  PLURIELS_AUX,
  PLURIELS_DU_MEMO,
  PLURIELS_EAU,
  PLURIELS_OU_S,
  PLURIELS_OU_X,
  SUJETS_PARTICIPE_PIEGES,
  SUJETS_PIEGES,
  VERBES_ER,
  VERBE_DU_MEMO,
  accorderParticipe,
  conjuguer,
  faitAccord,
} from './accords.donnees.ts';
import { FCM1_ACCORDS } from './accords.ts';

const skills = FCM1_ACCORDS;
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

describe('francais cm1 — les accords', () => {
  it('le chapitre compte les six notions du lot, à 5 niveaux', () => {
    expect(skills.map((s) => s.id)).toEqual([
      'fcm1-genre-nombre',
      'fcm1-pluriels',
      'fcm1-feminin',
      'fcm1-accord-gn',
      'fcm1-accord-sujet-verbe',
      'fcm1-participe-etre',
    ]);
    for (const s of skills) expect(s.levels).toBe(5);
  });

  it('faits et notions citent des sources du registre ; les termes en gras sont définis', () => {
    expect(new Set(FAITS_ACCORDS.map((f) => f.id)).size).toBe(FAITS_ACCORDS.length);
    for (const f of FAITS_ACCORDS) {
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
        if (qs.some((q) => q.traps.length >= 2)) niveauxAvecPieges++;
        enonces.add(qs.map((q) => q.prompt).join('|'));
      }
      expect(niveauxAvecPieges, s.id).toBeGreaterThanOrEqual(3);
      expect(enonces.size, s.id).toBe(5);
    }
  });
});

describe('banques de mots et de phrases des accords', () => {
  it('chaque pluriel irrégulier est attesté par sa citation', () => {
    for (const p of [...PLURIELS_EAU, ...PLURIELS_AUX, ...PLURIELS_ALS]) {
      expect(faitAccord(p.fait).citation.toLowerCase(), p.s).toContain(p.p);
    }
    for (const p of PLURIELS_OU_X) expect(faitAccord(p.fait).citation).toContain(p.s);
    for (const p of PLURIELS_OU_S) expect(faitAccord('serie-ou').citation).not.toContain(p.s);
    for (const p of PLURIELS_AUX) expect(p.p).toBe(`${p.s.slice(0, -2)}aux`);
    for (const p of PLURIELS_ALS) expect(p.p).toBe(`${p.s}s`);
  });

  it('chaque féminin est attesté par sa citation (forme entière ou suffixe)', () => {
    for (const f of FEMININS) {
      const citation = faitAccord(f.fait).citation.toLowerCase();
      const suffixes = [...citation.matchAll(/(?:-|, )([a-zà-ü]+)/g)].map((m) => m[1] ?? '');
      expect(citation.includes(f.f) || suffixes.some((x) => f.f.endsWith(x)), `${f.m} → ${f.f} : ${citation}`).toBe(
        true,
      );
    }
    for (const m of [...NOMS_ANIMES, ...ADJECTIFS_ANIMES])
      expect(
        FEMININS.some((f) => f.m === m),
        m,
      ).toBe(true);
  });

  it('chaque phrase à compléter vise un nom connu, une seule fois', () => {
    const connus = [...PLURIELS_EAU, ...PLURIELS_AUX, ...PLURIELS_OU_X, ...PLURIELS_OU_S, ...PLURIELS_ALS];
    for (const [, mot] of PHRASES_PLURIEL)
      expect(
        connus.some((p) => p.s === mot),
        mot,
      ).toBe(true);
  });

  it('conjugaison et participe', () => {
    expect(VERBES_ER.map((v) => conjuguer(v, 'ils'))).toContain('chantent');
    expect(conjuguer('jouer', 'tu')).toBe('joues');
    expect(accorderParticipe('parti', { genre: 'f', nombre: 'pl' })).toBe('parties');
    for (const x of SUJETS_PIEGES)
      expect(conjuguer(x.infinitif, x.fausse), x.debut).not.toBe(conjuguer(x.infinitif, x.personne));
  });

  it('niveau 5 : la forme fautive affichée est refusée, la correction est acceptée', () => {
    for (const q of tirages('fcm1-accord-sujet-verbe', 5)) {
      const justes = trous(q);
      expect(check(q, { kind: 'cloze', answers: justes }).correct).toBe(true);
      lignes(q).forEach((l, i) => expect(l.split(' ')).not.toContain(justes[i]));
    }
    for (const q of tirages('fcm1-accord-gn', 5)) {
      const justes = trous(q);
      lignes(q).forEach((l, i) => expect(l.toLowerCase().startsWith(`${justes[i]} `), l).toBe(false));
      expect(justes.every((g) => g.startsWith('les '))).toBe(true);
    }
    for (const q of tirages('fcm1-participe-etre', 5)) {
      const justes = trous(q);
      expect(justes).toHaveLength(6);
      for (let i = 0; i < 6; i += 2) expect(['est', 'sont']).toContain(justes[i]);
    }
  });

  it('genre et nombre niveau 5 : le décompte correspond aux lignes', () => {
    for (const q of tirages('fcm1-genre-nombre', 5)) {
      if (q.answer.kind !== 'number') throw new Error('forme inattendue');
      expect(new Set(lignes(q)).size).toBe(5);
      const pluriel = q.prompt.includes('pluriel');
      const feminin = q.prompt.includes('féminin');
      const n = lignes(q).filter((l) => {
        const [det = '', nom = ''] = l.replace('Je trouve ', '').replace('.', '').split(' ');
        const estPluriel = det === 'des';
        const racine = estPluriel ? nom.slice(0, -1) : nom;
        const estFeminin = ['table', 'fleur', 'porte', 'pomme', 'maison', 'robe', 'chaise', 'balle', 'lampe', 'valise'];
        return estPluriel === pluriel && estFeminin.includes(racine) === feminin;
      }).length;
      expect(check(q, { kind: 'number', text: String(n) }).correct, q.prompt).toBe(true);
    }
  });

  it('genre et nombre : aucun nom à deux genres (« un livre », « une livre »)', () => {
    expect(NOMS_SIMPLES.map((x) => x.nom)).not.toContain('livre');
  });

  it('groupe nominal niveau 2 : on part de « le » ou « la », dont le pluriel est « les »', () => {
    for (const q of tirages('fcm1-accord-gn', 2)) {
      expect(q.prompt).toMatch(/de « (le|la) /);
      if (q.answer.kind !== 'choice') throw new Error('forme inattendue');
      for (const choix of q.answer.options) expect(JSON.stringify(choix)).toContain('les ');
    }
  });

  it('participe : accorder avec le nom le plus proche est refusé et expliqué', () => {
    const q = tirages('fcm1-participe-etre', 4).find((x) => x.prompt.includes('La sœur de mes voisins'));
    if (q?.answer.kind !== 'text') throw new Error('forme inattendue');
    const juste = q.answer.accepted[0] ?? '';
    expect(juste.endsWith('e')).toBe(true);
    const faux = check(q, { kind: 'text', text: `${juste.slice(0, -1)}s` });
    expect(faux.correct).toBe(false);
    expect(JSON.stringify(faux)).toContain('féminin singulier');
  });
});

describe('repasse des accords : explications, sens et questions', () => {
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
          const a = q.answer;
          const reponses =
            a.kind === 'text'
              ? [a.accepted[0] ?? '']
              : a.kind === 'choice'
                ? [a.options[a.correct] ?? '']
                : a.kind === 'number'
                  ? [String(a.value.n)]
                  : a.kind === 'cloze'
                    ? trous(q)
                    : [];
          expect(fin, q.prompt).toContain('**');
          for (const r of reponses) expect(fin.toLowerCase(), q.prompt).toContain(r.toLowerCase());
        }
  });

  it('les exemples du mémo ne sont jamais à écrire aux niveaux 3 à 5', () => {
    for (const level of [3, 4, 5] as const) {
      for (const q of tirages('fcm1-pluriels', level)) {
        const ecrits = q.answer.kind === 'text' ? [q.answer.accepted[0] ?? ''] : trous(q);
        for (const mot of PLURIELS_DU_MEMO) {
          expect(ecrits).not.toContain(`${mot}s`);
          expect(ecrits).not.toContain(`${mot.slice(0, -2)}aux`);
        }
      }
      for (const q of tirages('fcm1-feminin', level)) {
        const ecrits = q.answer.kind === 'text' ? [q.answer.accepted[0] ?? ''] : trous(q);
        for (const m of FEMININS_DU_MEMO) expect(ecrits).not.toContain(FEMININS.find((f) => f.m === m)?.f);
      }
    }
    for (const q of tirages('fcm1-accord-sujet-verbe', 3)) expect(q.prompt).not.toContain(`« ${VERBE_DU_MEMO} »`);
    expect(SUJETS_PIEGES.map((x) => x.infinitif)).not.toContain(VERBE_DU_MEMO);
  });

  it('remarques de relecture : exemples du mémo, mots hors notion et groupes peu réalistes écartés', () => {
    for (const q of tirages('fcm1-pluriels', 1))
      for (const mot of PLURIELS_DU_MEMO) expect(q.prompt).not.toContain(`« un ${mot} »`);
    for (const q of tirages('fcm1-feminin', 2))
      for (const m of FEMININS_DU_MEMO) expect(q.prompt).not.toMatch(new RegExp(`« (un )?${m} »`));
    expect(JSON.stringify(PHRASES_PLURIEL)).not.toContain('menuisier');
    expect(ADJECTIFS_GN.map((a) => a.m)).not.toContain('lourd');
  });

  it('accord sujet-verbe niveau 3 : chaque forme fausse a sa propre explication', () => {
    for (const q of tirages('fcm1-accord-sujet-verbe', 3))
      expect(new Set(q.traps.map((t) => JSON.stringify(t))).size).toBe(q.traps.length);
    const why = tirages('fcm1-accord-sujet-verbe', 3).flatMap((q) => q.traps.map((t) => JSON.stringify(t)));
    expect(why.some((w) => w.includes('La fin -ons va avec « nous »'))).toBe(true);
  });

  it('pluriels : les niveaux 3 et 4 n’écrivent jamais le même nom', () => {
    const ecrits = (level: Level) => new Set(tirages('fcm1-pluriels', level).map((q) => q.prompt));
    const n3 = ecrits(3);
    expect([...ecrits(4)].filter((p) => n3.has(p))).toEqual([]);
  });

  it('féminin d’un nom : accepté avec ou sans « une »', () => {
    const q = tirages('fcm1-feminin', 3).find((x) => x.prompt.includes('du nom'));
    if (q?.answer.kind !== 'text') throw new Error('forme inattendue');
    expect(check(q, { kind: 'text', text: `une ${q.answer.accepted[0]}` }).correct).toBe(true);
  });

  it('participe niveau 4 : une seule difficulté de plus (le sujet), sans négation', () => {
    for (const q of tirages('fcm1-participe-etre', 4)) {
      expect(q.prompt).not.toMatch(/ pas /);
      expect(SUJETS_PARTICIPE_PIEGES.some((s) => q.prompt.includes(s.texte))).toBe(true);
    }
  });

  it('aucun verbe familier dans les phrases', () => {
    expect([...VERBES_ER, ...SUJETS_PIEGES.map((x) => x.infinitif)]).not.toContain('rigoler');
  });
});
