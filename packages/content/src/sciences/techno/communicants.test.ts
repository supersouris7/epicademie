import { describe, expect, it } from 'vitest';
import { check } from '../../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../../glossaires.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { createRng } from '../../rng.ts';
import { sensIssues } from '../../sens.ts';
import { getSource } from '../../sources.ts';
import type { Level, Question, Skill } from '../../types.ts';
import { validateVariants } from '../../validate.ts';
import { FAITS_COMMUNICANTS } from './donnees-communicants.ts';
import { TECHNO_CHAPTERS } from './index.ts';

const chapitre = TECHNO_CHAPTERS.find((c) => c.id === 't4-objets-communicants')!;
const notions: readonly Skill[] = chapitre.skills;
const LEVELS = [1, 2, 3, 4, 5] as const;

const tirages = (s: Skill, level: Level, n = 300): Question[] =>
  Array.from({ length: n }, (_, seed) => ({
    traps: [],
    targetSeconds: 30,
    ...s.generate(createRng(seed), level),
    skillId: s.id,
    level,
    seed,
  }));

const notion = (id: string): Skill => notions.find((s) => s.id === id)!;
const juste = (q: Question, text: string) => check(q, { kind: 'text', text }).correct;
const attendu = (q: Question) => (q.answer.kind === 'number' ? q.answer.value.n / q.answer.value.d : NaN);
const lignes = (q: Question) => (q.figure?.kind === 'document' ? q.figure.lines : []);

describe('technologie 4e : « Objets communicants »', () => {
  it('porte les quatre notions du lot, à 5 niveaux, en 4e et en technologie', () => {
    expect([chapitre.subject, chapitre.grade, chapitre.domain]).toEqual(['sciences', '4e', 'technologie']);
    expect(notions.map((s) => s.id)).toEqual([
      't4-reseau-protocole',
      't4-adresse',
      't4-programme-evenements',
      't4-donnees-echangees',
    ]);
    for (const s of notions) {
      expect(s.levels, s.id).toBe(5);
      expect(s.lesson.source, s.id).toContain('classe de 4e');
    }
  });

  it('faits : identifiants uniques, source du registre, citation non vide', () => {
    expect(new Set(FAITS_COMMUNICANTS.map((f) => f.id)).size).toBe(FAITS_COMMUNICANTS.length);
    for (const f of FAITS_COMMUNICANTS) {
      expect(getSource(f.source), f.id).toBeDefined();
      expect(f.citation.trim().length, f.id).toBeGreaterThan(5);
    }
  });

  it('chaque source citée porte un fait ; mots du mémo définis ; sens sourcé', () => {
    for (const s of notions) {
      for (const id of s.lesson.sources ?? []) {
        expect(getSource(id), id).toBeDefined();
        expect(
          FAITS_COMMUNICANTS.some((f) => f.source === id),
          `${s.id} ${id}`,
        ).toBe(true);
      }
      for (const t of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(t, SUBJECT_GLOSSARIES.sciences ?? []), t).toBe(true);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
    }
  });

  it('questions valides aux 5 niveaux, niveaux distincts, au moins deux pièges expliqués', () => {
    for (const s of notions) {
      const prompts = LEVELS.map((level) => {
        const qs = tirages(s, level);
        expect(validateVariants(qs), `${s.id} ${level}`).toEqual([]);
        for (const q of qs) {
          expect(q.steps.at(-1), `${s.id} ${level}`).toContain('**');
          expect(q.prompt, s.id).not.toMatch(/à les? |de les? |de une? |undefined/);
        }
        return qs.map((q) => q.prompt).join('|');
      });
      expect(new Set(prompts).size, s.id).toBe(5);
      const pieges = new Set(LEVELS.flatMap((l) => tirages(s, l).flatMap((q) => q.traps.map((t) => t.why))));
      expect(pieges.size, s.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('lisibilité : aucun indice du détecteur', () => {
    for (const s of notions) expect(analyzeSkill(s, chapitre).counts, s.id).toEqual({});
  });

  it('saisies : un seul terme accepté, majuscules tolérées', () => {
    const familles: readonly [string, readonly string[]][] = [
      ['t4-reseau-protocole', ['réseau local', 'Internet', 'protocole', 'routeur', 'liaison', 'commutateur']],
      ['t4-donnees-echangees', ['nombre', 'mot', 'booléen', 'liste']],
      ['t4-programme-evenements', ['allumée', 'éteinte', 'en marche', 'arrêté', 'ouvert', 'fermé']],
    ];
    for (const [id, mots] of familles)
      for (const level of LEVELS)
        for (const q of tirages(notion(id), level)) {
          if (q.answer.kind !== 'text') continue;
          expect(mots.filter((m) => juste(q, m)).length, q.prompt).toBeLessThanOrEqual(1);
          expect(juste(q, q.answer.accepted[0]!.toUpperCase()), q.prompt).toBe(true);
        }
  });

  it('adresses : au niveau 3 la réponse est celle du tableau ; au niveau 4 une seule adresse est libre', () => {
    const s = notion('t4-adresse');
    for (const q of tirages(s, 3)) {
      const cible = /: (.+)\.$/.exec(q.prompt)?.[1]?.toLowerCase();
      const ligne = lignes(q).find((l) => l.toLowerCase().startsWith(`${cible} :`));
      expect(q.answer.kind === 'text' && ligne?.endsWith(q.answer.accepted[0]!), q.prompt).toBe(true);
    }
    for (const q of tirages(s, 4)) {
      const trouvees = q.prompt.match(/\d+\.\d+\.\d+\.\d+/g) ?? [];
      const [debut, fin, ...prises] = trouvees as string[];
      const num = (a: string) => Number(a.split('.')[3]);
      const plage = Array.from({ length: num(fin!) - num(debut!) + 1 }, (_, i) => num(debut!) + i);
      expect(plage.length).toBe(5);
      const libres = plage.filter((n) => !prises.map(num).includes(n));
      expect(libres.length, q.prompt).toBe(1);
      expect(q.answer.kind === 'text' && num(q.answer.accepted[0]!), q.prompt).toBe(libres[0]);
    }
  });

  it('adresses, niveau 5 : une seule proposition est valable, libre et dans le réseau', () => {
    for (const q of tirages(notion('t4-adresse'), 5)) {
      if (q.answer.kind !== 'choice') throw new Error('forme inattendue');
      const l = lignes(q);
      const reseau = /Réseau local : (.+)\.x/.exec(l[0] ?? '')?.[1] ?? '';
      const prises = [l[1], l[2]].map((x) => x?.split(': ')[1] ?? '');
      const valables = q.answer.options.filter((o) => {
        const a = o;
        const n = a.split('.').map(Number);
        return (
          n.length === 4 && n.every((x) => x >= 0 && x <= 255) && a.startsWith(`${reseau}.`) && !prises.includes(a)
        );
      });
      expect(valables, l.join(' ')).toEqual([q.answer.options[q.answer.correct]]);
    }
  });

  it('événements : le journal compte exactement les faits programmés ; l’état final suit la dernière règle', () => {
    const s = notion('t4-programme-evenements');
    for (const q of tirages(s, 4)) {
      const evenement = /« (.+) »/.exec(q.prompt)?.[1];
      const k = lignes(q).filter((l) => l.endsWith(`: ${evenement}.`)).length;
      expect(attendu(q), q.prompt).toBe(k);
    }
    for (const q of tirages(s, 5)) {
      const l = lignes(q);
      const regles = l.slice(0, 2).map((x) => /^Quand (.+) : (.+)\.$/.exec(x)!);
      let marche = false;
      for (const fait of l.slice(2)) {
        const texte = fait.replace(/^Fait \d+ : /, '').replace(/\.$/, '');
        const r1 = regles[0]![1] === texte;
        const r2 = regles[1]![1] === texte;
        if (r1) marche = true;
        if (r2) marche = false;
      }
      const etatFinal = q.answer.kind === 'text' ? q.answer.accepted[0]! : '';
      const positifs = ['allumée', 'en marche', 'ouvert'];
      expect(positifs.includes(etatFinal), `${l.join(' ')} → ${etatFinal}`).toBe(marche);
    }
  });

  it('bits : la réponse est le nombre de 1 de la suite', () => {
    for (const q of tirages(notion('t4-donnees-echangees'), 4)) {
      const suite = /Il envoie : ([01 ]+)\./.exec(q.prompt)?.[1]?.split(' ') ?? [];
      expect(attendu(q), q.prompt).toBe(suite.filter((b) => b === '1').length);
    }
  });

  it('messages : une description désigne un seul message', () => {
    for (const q of tirages(notion('t4-donnees-echangees'), 5)) {
      if (q.answer.kind !== 'cloze') throw new Error('forme inattendue');
      const l = lignes(q);
      expect(l).toHaveLength(4);
      expect(new Set(q.answer.blanks.map((b) => (b.mode === 'list' ? b.correct : -1))).size).toBe(2);
    }
  });
});
