import { describe, expect, it } from 'vitest';
import { generate, getChapter } from '../catalog.ts';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { validateVariants } from '../validate.ts';
import type { Level, Question } from '../types.ts';
import {
  CHRONOLOGIES,
  DOCUMENTS_REGLES,
  DOSSIERS_6E,
  ENIGMES_6E,
  EXTRAITS_PIEGES,
  FAITS_LECTURE_6E,
  FAUSSES_PISTES,
  GENRES,
  IMPLICITES_PROCHES,
  IMPLICITES_SIMPLES,
  LONGS_GENRES,
  LONGS_INFERENCE,
  LONGS_MOTS,
  LONGS_RECITS,
  MOTS_6E,
  PAIRES_6E,
  POLYSEMIE_6E,
  REPRISES_6E,
  RESUMES_FINS,
  RESUMES_SIMPLES,
  RETOURS_ARRIERE,
} from './lecture-6e.donnees.ts';
import { F6_LECTURE, ecrituresLigne, ecrituresNombre, enLettres, maximum } from './lecture-6e.ts';

const skills = F6_LECTURE;
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const tirages = (id: string, level: Level) => Array.from({ length: 300 }, (_, seed) => generate(id, level, seed));
const saisie = (text: string) => ({ kind: 'text' as const, text });
const lignes = (q: Question) => (q.figure?.kind === 'document' ? q.figure.lines : []);
const trouve = (id: string, level: Level, morceau: string) => {
  const q = tirages(id, level).find((x) => `${x.prompt} ${lignes(x).join(' ')}`.includes(morceau));
  if (!q) throw new Error(`aucune question « ${morceau} »`);
  return q;
};
const normal = (s: string) => s.toLowerCase().replace(/[’']/g, '’');
const mots = (t: string): string[] => normal(t).match(/[\p{L}’-]+/gu) ?? [];

describe('francais 6e — lire et comprendre', () => {
  it('le chapitre est publié avec cinq notions à 5 niveaux, chacune avec un sens conforme', () => {
    expect(getChapter('f6-lecture')?.skills.map((s) => s.id)).toEqual([
      'f6-comprendre-recit',
      'f6-implicite',
      'f6-genres-textes',
      'f6-document-composite',
      'f6-sens-mot',
    ]);
    for (const s of skills) {
      expect(s.levels).toBe(5);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
    }
    expect(new Set(skills.flatMap((s) => s.sens?.map((x) => x.type) ?? [])).size).toBeGreaterThanOrEqual(3);
  });

  it('faits et notions citent des sources du registre ; les termes en gras sont définis', () => {
    expect(new Set(FAITS_LECTURE_6E.map((f) => f.id)).size).toBe(FAITS_LECTURE_6E.length);
    for (const f of FAITS_LECTURE_6E) {
      expect(getSource(f.source), f.source).toBeDefined();
      expect(f.citation.trim().length, f.id).toBeGreaterThan(7);
    }
    for (const s of skills) {
      expect(s.lesson.sources).toContain('francais-cycle3-2025');
      for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
      for (const term of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(term, SUBJECT_GLOSSARIES.francais ?? []), term).toBe(true);
    }
  });

  it('questions valides aux 5 niveaux, niveaux distincts, au moins deux pièges expliqués', () => {
    for (const s of skills) {
      const enonces = new Set<string>();
      let niveauxAvecPieges = 0;
      for (const level of LEVELS) {
        const qs = tirages(s.id, level);
        expect(validateVariants(qs), `${s.id} N${level}`).toEqual([]);
        if (qs.some((q) => q.traps.length >= 2)) niveauxAvecPieges++;
        enonces.add(qs.map((q) => q.prompt).join('|'));
      }
      expect(niveauxAvecPieges, s.id).toBeGreaterThanOrEqual(2);
      expect(enonces.size, s.id).toBe(5);
    }
  }, 60_000);

  it('aucun signalement du détecteur de lisibilité', () => {
    const chapter = getChapter('f6-lecture');
    if (!chapter) throw new Error('chapitre absent');
    for (const s of skills) {
      const report = analyzeSkill(s, chapter);
      expect({ id: s.id, counts: report.counts }).toEqual({ id: s.id, counts: {} });
    }
  });

  it('niveaux 1 et 2 : QCM à 3 puis 4 propositions, ou association de 3 paires', () => {
    for (const s of skills) {
      for (const level of [1, 2] as const) {
        for (const q of tirages(s.id, level)) {
          if (q.answer.kind === 'choice') expect(q.answer.options, q.prompt).toHaveLength(level + 2);
          else if (q.answer.kind === 'match') expect(q.answer.left, q.prompt).toHaveLength(3);
          else throw new Error(`forme inattendue : ${q.prompt}`);
        }
      }
    }
  });

  it('niveaux 3 et 4 : on produit la réponse (saisie, ordre ou 5 paires)', () => {
    for (const s of skills) {
      for (const level of [3, 4] as const) {
        for (const q of tirages(s.id, level)) {
          if (q.answer.kind === 'match') expect(q.answer.left, q.prompt).toHaveLength(5);
          else expect(['text', 'order'], q.prompt).toContain(q.answer.kind);
        }
      }
    }
  });

  it('niveau 5 : un document long, trois listes puis un mot à écrire', () => {
    for (const s of skills) {
      for (const q of tirages(s.id, 5)) {
        expect(lignes(q).length, q.prompt).toBeGreaterThanOrEqual(4);
        if (q.answer.kind !== 'cloze') throw new Error('forme inattendue');
        expect(q.answer.blanks.map((b) => b.mode)).toEqual(['list', 'list', 'list', 'text']);
      }
    }
  });
});

describe('données', () => {
  it('récits et déductions : propositions distinctes, ordres sans doublon', () => {
    for (const c of [...RESUMES_SIMPLES, ...IMPLICITES_SIMPLES])
      expect(new Set([c.bon, ...c.faux.map(([f]) => f)]).size, c.bon).toBe(3);
    for (const c of [...RESUMES_FINS, ...IMPLICITES_PROCHES])
      expect(new Set([c.bon, ...c.faux.map(([f]) => f)]).size, c.bon).toBe(4);
    for (const c of CHRONOLOGIES) expect(new Set(c.ordre).size, c.titre).toBe(4);
    for (const c of RETOURS_ARRIERE) expect(new Set(c.ordre).size, c.titre).toBe(5);
    for (const l of [...LONGS_RECITS, ...LONGS_INFERENCE, ...LONGS_GENRES])
      for (const t of l.trous) expect(new Set([t.bon, ...t.faux]).size, t.etiquette).toBe(3);
  });

  it('reprises : le prénom attendu et le piège sont dans le texte', () => {
    for (const r of REPRISES_6E) {
      const texte = r.lignes.join(' ');
      expect(texte, r.titre).toContain(r.accepted[0]);
      expect(texte, r.titre).toContain(r.pieges[0]?.[0]);
    }
  });

  it('déductions à écrire : le mot attendu n’est pas écrit dans le texte', () => {
    for (const e of ENIGMES_6E) {
      const texte = mots(e.lignes.join(' '));
      for (const a of e.accepted) expect(texte, a).not.toContain(normal(a));
    }
    expect(new Set(PAIRES_6E.map(([, d]) => d)).size).toBe(PAIRES_6E.length);
    expect(FAUSSES_PISTES.length).toBeGreaterThanOrEqual(8);
  });

  it('documents : un seul maximum, un seul minimum, des nombres distincts', () => {
    for (const d of DOSSIERS_6E) {
      const valeurs = d.lignes.map(([, v]) => v);
      expect(new Set(valeurs).size, d.titre).toBe(valeurs.length);
      expect(maximum(d)[1]).toBe(Math.max(...valeurs));
    }
  });

  it('noms de lignes : avec ou sans article', () => {
    expect(ecrituresLigne('les Fous', 'Équipe')).toContain('Fous');
    expect(ecrituresLigne('jeudi', 'Jour')).toContain('le jeudi');
    expect(ecrituresLigne('6e C', 'Classe')).toContain('la 6e C');
    expect(ecrituresLigne('premier étage', 'Étage')).toContain('1er étage');
    expect(ecrituresLigne('premier étage', 'Étage')).toContain('le premier');
    expect(ecrituresLigne('6e C', 'Classe')).toContain('la 6ème C');
  });

  it('corrections de relecture : réponses et preuves fidèles au texte', () => {
    const meteo = trouve('f6-implicite', 3, 'Quel temps fait-il ?');
    expect(check(meteo, saisie('il neige')).correct).toBe(true);
    expect(check(meteo, saisie('il a neigé')).correct).toBe(false);

    const bibliotheque = REPRISES_6E.find((r) => r.titre === 'La bibliothèque');
    expect(bibliotheque?.lignes[0]).toBe('Armand, le bibliothécaire au gilet vert, conseille Louison.');

    const herisson = EXTRAITS_PIEGES.find((e) => e.lignes.join(' ').includes('hérisson'));
    expect(herisson?.preuve).toBe('Observe : une fée et des bottes magiques, mais aucune morale ne conclut.');
  });

  it('mineurs de relecture : réponses en trop refusées, « radis » intact', () => {
    const metier = trouve('f6-implicite', 3, 'Quel métier fait cet homme ?');
    expect(check(metier, saisie('boulanger')).correct).toBe(true);
    expect(check(metier, saisie('boulangère')).correct).toBe(false);

    expect(GENRES.mythe.accepted).not.toContain('récit des origines');
    expect(ecrituresLigne('radis', 'Légume')).not.toContain('radi');
    expect(ecrituresLigne('carottes', 'Légume')).toContain('carotte');
    expect(DOCUMENTS_REGLES.map(([partie]) => partie)).not.toContain('Texte');
    for (const [mot, autre] of [
      ['harassés', 'harassé'],
      ['vocifère', 'vociférer'],
      ['blottit', 'blottir'],
      ['dédaigne', 'dédaigner'],
    ] as const)
      expect(MOTS_6E.find((m) => m.mot === mot)?.accepted, mot).not.toContain(autre);

    expect(JSON.stringify([RESUMES_SIMPLES, RESUMES_FINS, CHRONOLOGIES, IMPLICITES_PROCHES])).not.toMatch(/\btrac\b/);
  });

  it('écritures justes acceptées : unité courte ou symbole, article, « soeur » sans ligature', () => {
    for (const t of ['12', 'douze livres', '12 livres', '12 livres empruntés'])
      expect(ecrituresNombre(12, 'livres empruntés'), t).toContain(t);
    for (const t of ['8 kg', '8kg', 'huit kilos']) expect(ecrituresNombre(8, 'kilos récoltés'), t).toContain(t);
    expect(ecrituresNombre(14, 'millimètres de pluie')).toContain('14 mm');
    expect(ecrituresLigne('courges', 'Légume')).toContain('la courge');
    expect(ecrituresLigne('radis', 'Légume')).toContain('le radis');
    expect(ecrituresLigne('6e A', 'Classe')).toContain('6A');
    for (const [question, reponse] of [
      ['Dans quel lieu sommes-nous ?', 'dans la piscine'],
      ['De quel instrument joue Léna ?', 'au piano'],
      ['Dans quel lieu se déroule la scène ?', 'dans la cour d’école'],
    ] as const)
      expect(check(trouve('f6-implicite', 3, question), saisie(reponse)).correct, reponse).toBe(true);
    expect(check(trouve('f6-implicite', 4, 'farine'), saisie('sa soeur')).correct).toBe(true);
  });

  it('textes longs : le libellé à écrire ne souffle aucune proposition', () => {
    for (const l of [...LONGS_RECITS, ...LONGS_INFERENCE, ...LONGS_GENRES])
      for (const x of l.trous) expect(normal(l.saisie.etiquette), l.titre).not.toContain(normal(x.bon));
  });

  it('textes longs : aucune écriture à saisir ne répète l’article déjà dans la phrase', () => {
    for (const l of [...LONGS_RECITS, ...LONGS_INFERENCE, ...LONGS_GENRES])
      for (const a of l.saisie.accepted) expect(a, l.titre).not.toMatch(/^(le|la|les|un|une|des|de|du|son) /);
  });

  it('textes à trous : chaque proposition forme une phrase correcte (élision, « de les »)', () => {
    const phrases = skills.flatMap((s) =>
      tirages(s.id, 5).flatMap((q) => {
        const a = q.answer;
        if (a.kind !== 'cloze') return [];
        return a.blanks.flatMap((b, i) => (b.mode === 'list' ? b.options.map((o) => `${a.parts[i]}${o}`) : []));
      }),
    );
    expect(phrases.length).toBeGreaterThan(0);
    for (const p of phrases) expect(p).not.toMatch(/(?<![\p{L}])(?:que [aàeéèiouh]|de les? )/iu);
  });

  it('nombres en lettres', () => {
    expect([3, 17, 20, 21, 29, 41, 60].map(enLettres)).toEqual([
      'trois',
      'dix-sept',
      'vingt',
      'vingt et un',
      'vingt-neuf',
      'quarante et un',
      'soixante',
    ]);
  });

  it('mots : dans leur phrase, sens distincts ; textes longs cohérents', () => {
    const ids = new Set(FAITS_LECTURE_6E.map((f) => f.id));
    for (const m of MOTS_6E) {
      expect(m.lignes.join(' ').toLowerCase(), m.mot).toContain(m.mot.toLowerCase());
      expect(new Set([m.sens, ...m.faux.map(([f]) => f)]).size, m.mot).toBe(3);
      expect(ids.has(m.faitId), m.mot).toBe(true);
    }
    expect(new Set(MOTS_6E.map((m) => m.sens)).size).toBe(MOTS_6E.length);
    expect(new Set(POLYSEMIE_6E.flat().map((e) => e.sens)).size).toBe(POLYSEMIE_6E.flat().length);
    for (const groupe of POLYSEMIE_6E) for (const e of groupe) expect(e.phrase.toLowerCase(), e.sens).toContain(e.mot);
    for (const t of LONGS_MOTS) {
      for (const m of [...t.mots, t.ecrire.mot]) expect(t.lignes.join(' ').toLowerCase(), m).toContain(m);
      expect(t.mots).not.toContain(t.ecrire.mot);
      expect(MOTS_6E.find((m) => m.mot === t.ecrire.mot)?.sens, t.titre).toBe(t.ecrire.sens);
    }
  });
});

describe('correction des réponses', () => {
  it('reprise : le prénom attendu, l’autre expliqué', () => {
    const q = trouve('f6-comprendre-recit', 4, 'la boulangère');
    expect(check(q, saisie('rosalie')).correct).toBe(true);
    expect(check(q, saisie('Alban')).why).toContain('ne le désigne pas');
    const duel = trouve('f6-comprendre-recit', 4, 'l’enchanteur');
    for (const t of ['Basile', 'le magicien', 'le magicien Basile'])
      expect(check(duel, saisie(t)).correct, t).toBe(true);
  });

  it('retour en arrière : seul l’ordre attendu est juste', () => {
    const q = trouve('f6-comprendre-recit', 4, 'La médaille');
    if (q.answer.kind !== 'order') throw new Error('forme inattendue');
    expect(check(q, { kind: 'order', order: [...q.answer.correct] }).correct).toBe(true);
    expect(check(q, { kind: 'order', order: [...q.answer.correct].reverse() }).correct).toBe(false);
  });

  it('implicite : variantes acceptées, fausse piste expliquée', () => {
    const ecole = trouve('f6-implicite', 3, 'préau');
    for (const t of ['collège', 'au college', 'une école']) expect(check(ecole, saisie(t)).correct, t).toBe(true);
    const gateau = trouve('f6-implicite', 4, 'farine');
    expect(check(gateau, saisie('sa sœur')).correct).toBe(true);
    expect(check(gateau, saisie('Bruno')).why).toContain('miettes');
  });

  it('genres : accents et article facultatifs, genre voisin expliqué', () => {
    const p = trouve('f6-genres-textes', 4, 'Un vieux marin');
    for (const t of ['poeme', 'un poème', 'poésie']) expect(check(p, saisie(t)).correct, t).toBe(true);
    expect(check(p, saisie('conte')).why).toContain('merveilleux');
  });

  it('document : le maximum en toutes lettres ou en chiffres, selon la question', () => {
    const q = tirages('f6-document-composite', 4).find(
      (x) => x.prompt.includes('dernière phrase') && lignes(x).some((l) => l.includes('club lecture')),
    );
    if (!q) throw new Error('question absente');
    expect(check(q, saisie('Jeudi')).correct).toBe(true);
    expect(check(q, saisie('mardi')).why).toContain('plus petite');
  });

  it('dictionnaire : le numéro du sens, en chiffres ou en lettres', () => {
    const q = tirages('f6-sens-mot', 4).find((x) => x.answer.kind === 'text');
    if (q?.answer.kind !== 'text') throw new Error('question absente');
    const n = Number(q.answer.accepted[0]);
    const phrase = lignes(q).at(-1)?.replace('Phrase : ', '');
    const sens = POLYSEMIE_6E.flat().find((e) => e.phrase === phrase)?.sens;
    expect(lignes(q)[n - 1]).toBe(`Sens ${n} : ${sens}.`);
    expect(check(q, saisie(enLettres(n))).correct).toBe(true);
  });
});
