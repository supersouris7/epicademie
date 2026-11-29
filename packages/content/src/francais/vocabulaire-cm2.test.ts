import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill, sentences, wordCount } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { validateVariants } from '../validate.ts';
import type { Level, Question } from '../types.ts';
import {
  EXPRESSIONS,
  FAITS_VOCABULAIRE_CM2,
  FAMILLES,
  GROUPES,
  PAIRES,
  PREFIXES,
  SUFFIXES,
  faitVocabulaireCm2,
} from './vocabulaire-cm2.donnees.ts';
import { FCM2_VOCABULAIRE } from './vocabulaire-cm2.ts';

const skills = FCM2_VOCABULAIRE;
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const tirages = (id: string, level: Level) => Array.from({ length: 300 }, (_, seed) => generate(id, level, seed));
const saisie = (text: string) => ({ kind: 'text' as const, text });
const trouve = (id: string, level: Level, morceau: string) => {
  const q = tirages(id, level).find((x: Question) => x.prompt.includes(morceau));
  if (!q) throw new Error(`aucune question « ${morceau} »`);
  return q;
};

describe('francais cm2 — vocabulaire', () => {
  it('le chapitre compte les six notions du lot, à 5 niveaux', () => {
    expect(skills.map((s) => s.id)).toEqual([
      'fcm2-familles-de-mots',
      'fcm2-prefixes',
      'fcm2-suffixes',
      'fcm2-synonymes-antonymes',
      'fcm2-mot-generique',
      'fcm2-expressions-locutions',
    ]);
    for (const s of skills) expect(s.levels).toBe(5);
  });

  it('faits et notions citent des sources du registre ; les termes en gras sont définis', () => {
    expect(new Set(FAITS_VOCABULAIRE_CM2.map((f) => f.id)).size).toBe(FAITS_VOCABULAIRE_CM2.length);
    for (const f of FAITS_VOCABULAIRE_CM2) {
      expect(getSource(f.source), f.id).toBeDefined();
      expect(f.citation.trim().length, f.id).toBeGreaterThan(7);
    }
    for (const s of skills) {
      for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
      for (const term of [...s.lesson.memo, ...tirages(s.id, 1).flatMap((q) => q.steps.slice(0, 1))].flatMap(boldTerms))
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
      expect(niveauxAvecPieges, s.id).toBeGreaterThanOrEqual(2);
      expect(enonces.size, s.id).toBe(5);
    }
  });

  it('niveaux 1 et 2 : QCM à 3 puis 4 propositions, ou association de 3 paires', () => {
    for (const s of skills) {
      for (const level of [1, 2] as const) {
        for (const q of tirages(s.id, level)) {
          if (q.answer.kind === 'choice') expect(q.answer.options, q.prompt).toHaveLength(level + 2);
          else if (q.answer.kind === 'match' && level === 2) expect(q.answer.left, q.prompt).toHaveLength(3);
          else throw new Error(`forme inattendue : ${q.prompt}`);
        }
      }
    }
  });

  it('niveaux 3 et 4 : saisie sans propositions, ou association de 5 paires au niveau 4', () => {
    for (const s of skills) {
      for (const q of tirages(s.id, 3)) expect(q.answer.kind, q.prompt).toBe('text');
      for (const q of tirages(s.id, 4)) {
        if (q.answer.kind === 'match') expect(q.answer.left, q.prompt).toHaveLength(5);
        else expect(q.answer.kind, q.prompt).toBe('text');
      }
    }
  });

  it('niveau 5 : un texte de 4 lignes, un trou par ligne', () => {
    for (const s of skills) {
      for (const q of tirages(s.id, 5)) {
        if (q.figure?.kind !== 'document' || q.answer.kind !== 'cloze') throw new Error('forme inattendue');
        expect(q.figure.lines, q.prompt).toHaveLength(4);
        expect(q.answer.blanks).toHaveLength(4);
        for (const line of q.figure.lines) expect(line).not.toContain('{}');
        for (const blank of q.answer.blanks)
          if (blank.mode === 'list') expect(new Set(blank.options).size).toBe(blank.options.length);
      }
    }
  });
});

describe('données', () => {
  it('chaque réponse citée figure dans sa citation', () => {
    for (const p of PAIRES) {
      expect(faitVocabulaireCm2(p.faitId).citation, `${p.mot} → ${p.reponse}`).toContain(p.reponse);
      expect(p.phrase).toContain('{}');
      expect(p.autreClasse[1]).not.toBe(p.classe);
    }
    for (const g of GROUPES)
      for (const m of g.particuliers)
        expect(faitVocabulaireCm2(m.faitId).citation.toLowerCase(), m.mot).toContain(
          g.generique === 'instrument de musique' ? 'instrument' : g.generique,
        );
  });

  it('mots construits : préfixe au début, mot simple dans la famille', () => {
    for (const p of PREFIXES) {
      expect(p.mot, p.mot).toBe(`${p.prefixe.replace('-', '')}${p.base}`);
      expect(p.phrase).toContain('{}');
      if (p.prefixe === 'im-') expect(p.base).toMatch(/^[mbp]/);
      if (p.prefixe === 'in-') expect(p.base).not.toMatch(/^[mbp]/);
    }
    for (const s of SUFFIXES) {
      expect(s.mot.endsWith(s.suffixe.replace('-', '')), s.mot).toBe(true);
      expect(s.phrase).toContain('{}');
    }
    for (const f of FAMILLES) expect(f.membres.map((m) => m.mot)).not.toContain(f.intrus?.mot);
  });

  it('phrases à préfixe négatif : pas d’adjectif masculin après un sujet féminin', () => {
    for (const p of PREFIXES.filter((x) => (x.prefixe === 'in-' || x.prefixe === 'im-') && !x.mot.endsWith('e')))
      expect(p.phrase, p.mot).not.toMatch(/(\b[Ll]a \p{L}+|[Ee]lle) (est|reste) \{\}/u);
  });

  it('expressions : le mot à retrouver figure dans le texte', () => {
    for (const e of EXPRESSIONS) {
      expect(e.texte, e.texte).toContain(e.trou);
      expect(e.piege[0]).not.toBe(e.sens);
    }
    expect(new Set(EXPRESSIONS.map((e) => e.sens)).size).toBe(EXPRESSIONS.length);
  });
});

describe('correction des réponses', () => {
  it('famille : « boiser » ne suffit pas pour « reboiser »', () => {
    const q = trouve('fcm2-familles-de-mots', 4, '« reboiser »');
    expect(check(q, saisie('bois')).correct).toBe(true);
    expect(check(q, saisie('boiser')).why).toContain('plus court');
  });

  it('préfixe : « inpoli » est refusé avec la règle du « im- »', () => {
    const q = trouve('fcm2-prefixes', 4, '« poli »');
    expect(check(q, saisie('impoli')).correct).toBe(true);
    expect(check(q, saisie('inpoli')).why).toContain('im-');
  });

  it('suffixe : « garçonet » à un seul n est refusé', () => {
    const q = trouve('fcm2-suffixes', 4, 'petit garçon');
    expect(check(q, saisie('garçonnet')).correct).toBe(true);
    expect(check(q, saisie('garçonet')).correct).toBe(false);
  });

  it('synonyme : un mot d’une autre classe est refusé et expliqué', () => {
    const q = trouve('fcm2-synonymes-antonymes', 3, 'synonyme du nom « victoire »');
    expect(check(q, saisie('triomphe')).correct).toBe(true);
    expect(check(q, saisie('triompher')).why).toContain('verbe');
  });

  it('antonyme : « déroute » accepté pour « victoire »', () => {
    const q = trouve('fcm2-synonymes-antonymes', 3, 'antonyme du nom « victoire »');
    for (const mot of ['défaite', 'déroute']) expect(check(q, saisie(mot)).correct).toBe(true);
  });

  it('famille : le verbe défendable est accepté, « flore » est expliqué', () => {
    for (const [mot, verbe] of [
      ['chanteur', 'chanter'],
      ['chantonner', 'chanter'],
      ['campeur', 'camper'],
    ] as const)
      expect(check(trouve('fcm2-familles-de-mots', 3, `« ${mot} »`), saisie(verbe)).correct, mot).toBe(true);
    expect(check(trouve('fcm2-familles-de-mots', 4, '« floral »'), saisie('flore')).why).toContain('fleur');
  });

  it('préfixe : la consigne impose in- ou im-, « malpoli » est expliqué', () => {
    const q = trouve('fcm2-prefixes', 4, '« poli »');
    expect(q.prompt).toContain('« in- » ou « im- »');
    expect(check(q, saisie('malpoli')).why).toContain('in-');
  });

  it('suffixe : le féminin est accepté quand le genre n’est pas imposé', () => {
    for (const [sens, mots] of [
      ['qui coiffe', ['coiffeur', 'coiffeuse']],
      ['qui cherche', ['chercheur', 'chercheuse']],
      ['qui patine', ['patineur', 'patineuse']],
    ] as const) {
      const q = trouve('fcm2-suffixes', 4, sens);
      for (const mot of mots) expect(check(q, saisie(mot)).correct, mot).toBe(true);
    }
  });

  it('synonymes et antonymes : autres réponses de même initiale et longueur', () => {
    for (const [consigne, mots] of [
      ['synonyme du verbe « encourager »', ['stimuler', 'soutenir']],
      ['synonyme du verbe « monter »', ['grimper', 'grandir', 'grossir']],
      ['antonyme de l’adjectif « prudent »', ['imprudent', 'intrépide']],
      ['antonyme du nom « victoire »', ['défaite', 'déroute', 'débâcle']],
      ['synonyme de l’adjectif « fragile »', ['frêle', 'fluet']],
      ['antonyme de l’adjectif « fragile »', ['solide', 'stable']],
    ] as const) {
      const q = [3, 4]
        .flatMap((n) => tirages('fcm2-synonymes-antonymes', n as Level))
        .find((x) => x.prompt.startsWith(`Écris un ${consigne}`));
      if (!q) throw new Error(consigne);
      for (const mot of mots) {
        expect(check(q, saisie(mot)).correct, mot).toBe(true);
        expect([mot.charAt(0), mot.length]).toEqual([mots[0].charAt(0), mots[0].length]);
      }
    }
  });

  it('mot générique : un mot trop large est refusé et expliqué', () => {
    const q = trouve('fcm2-mot-generique', 3, '« chaise »');
    expect(q.prompt).toContain('le plus précis');
    expect(check(q, saisie('meuble')).why).toContain('trop large');
  });

  it('mot générique : un mot particulier est refusé', () => {
    const q = trouve('fcm2-mot-generique', 3, '« chaise »');
    expect(check(q, saisie('sièges')).correct).toBe(true);
    expect(check(q, saisie('chaise')).correct).toBe(false);
  });

  it('expression : « coeur » sans ligature est accepté', () => {
    const q = trouve('fcm2-expressions-locutions', 3, 'sur la main');
    for (const mot of ['cœur', 'coeur']) expect(check(q, saisie(mot)).correct).toBe(true);
  });
});

describe('repasse du vocabulaire : explications, sens et difficulté', () => {
  const chapitre = { id: 'fcm2-vocabulaire', subject: 'francais', grade: 'cm2' } as const;

  it.each(skills.map((s) => [s.id, s] as const))('%s : le détecteur ne signale plus rien', (_, skill) => {
    const rapport = analyzeSkill(skill, chapitre);
    expect({ counts: rapport.counts, words: rapport.words }).toEqual({ counts: {}, words: [] });
  });

  it('chaque notion est en version 2 et dit pourquoi l’apprendre, citation à l’appui', () => {
    for (const s of skills) {
      expect(s.version, s.id).toBe(2);
      expect(s.sens, s.id).toHaveLength(1);
      expect(sensIssues(s), s.id).toEqual([]);
      for (const sens of s.sens ?? []) expect(FAITS_VOCABULAIRE_CM2.map((f) => f.citation)).toContain(sens.citation);
    }
  });

  it('3 ou 4 bulles, courtes, et la dernière donne la réponse en gras', () => {
    for (const s of skills)
      for (const level of LEVELS)
        for (const q of tirages(s.id, level)) {
          expect(q.steps.length, q.prompt).toBeGreaterThanOrEqual(3);
          expect(q.steps.length, q.prompt).toBeLessThanOrEqual(4);
          for (const bulle of q.steps) {
            expect(sentences(bulle, /(?<=[.!?…])\s+/).length, bulle).toBeLessThanOrEqual(2);
            expect(wordCount(bulle), bulle).toBeLessThanOrEqual(30);
          }
          const fin = q.steps.at(-1) ?? '';
          expect(fin, q.prompt).toMatch(/\*\*.+\*\*/);
          if (q.answer.kind === 'text') expect(fin).toContain(q.answer.accepted[0]);
          if (q.answer.kind === 'choice') expect(fin).toContain(q.answer.options[q.answer.correct]);
        }
  });

  it('association : chaque paire juste est donnée en gras dans l’explication', () => {
    for (const s of skills)
      for (const level of [2, 4] as const)
        for (const q of tirages(s.id, level)) {
          if (q.answer.kind !== 'match') continue;
          const { left, right, pairs } = q.answer;
          const texte = q.steps.join(' ');
          left.forEach((a, i) => expect(texte).toContain(`${a} → ${right[pairs[i] ?? -1]}`));
        }
  });

  it('mot générique, niveau 4 : le groupe de l’intrus est refusé, celui des trois autres accepté', () => {
    const qs = tirages('fcm2-mot-generique', 4).filter((q) => q.answer.kind === 'text');
    expect(qs.length).toBeGreaterThan(0);
    for (const q of qs) {
      const cites = [...q.prompt.matchAll(/« ([^»]+) »/g)].map((m) => m[1] ?? '');
      const groupes = cites.map((mot) => GROUPES.find((g) => g.particuliers.some((p) => p.mot === mot)));
      const bon = groupes.find((g) => groupes.filter((x) => x === g).length === 3);
      const autre = groupes.find((g) => g !== bon);
      expect(cites).toHaveLength(4);
      expect(check(q, saisie(bon?.generique ?? '')).correct, q.prompt).toBe(true);
      expect(check(q, saisie(autre?.generique ?? '')).why, q.prompt).toContain('intrus');
    }
  });

  it('niveau 5 : la relation inverse et le mot trop large font partie des propositions', () => {
    const options = (id: string) =>
      tirages(id, 5).flatMap((q) =>
        q.answer.kind === 'cloze' ? q.answer.blanks.map((b) => (b.mode === 'list' ? b.options : [])) : [],
      );
    for (const o of options('fcm2-mot-generique'))
      expect(o.some((x) => GROUPES.some((g) => g.larges[0] === x))).toBe(true);
    expect(options('fcm2-synonymes-antonymes').some((o) => o.includes('victoire') || o.includes('défaite'))).toBe(true);
    for (const o of options('fcm2-expressions-locutions')) expect(o).toHaveLength(4);
  });

  it('expressions : « tomber dans les pommes » n’est jamais demandé sans la première lettre', () => {
    for (const q of tirages('fcm2-expressions-locutions', 4)) expect(q.prompt).not.toContain('tomber dans les ___');
  });

  it('niveau 4 : préfixes et suffixes en saisie, jamais une définition qui montre la réponse', () => {
    for (const id of ['fcm2-prefixes', 'fcm2-suffixes'])
      for (const q of tirages(id, 4)) expect(q.answer.kind, q.prompt).toBe('text');
    expect(check(trouve('fcm2-prefixes', 3, '« coiffer »'), saisie('decoiffer')).correct).toBe(true);
  });

  it('les écritures sans accent ou au féminin sont acceptées', () => {
    expect(check(trouve('fcm2-suffixes', 4, 'petit garçon'), saisie('garconnet')).correct).toBe(true);
    expect(check(trouve('fcm2-suffixes', 4, 'met en danger'), saisie('dangereuse')).correct).toBe(true);
    expect(
      check(trouve('fcm2-synonymes-antonymes', 3, 'antonyme du nom « victoire »'), saisie('defaite')).correct,
    ).toBe(true);
  });
});
