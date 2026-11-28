import { describe, expect, it } from 'vitest';
import { check } from '../check.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import type { Level, Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { RELECTURES } from './relectures.ts';
import { PREUVES } from './se-reperer-sources.ts';
import { EVENEMENTS, SKILLS, centuryOf, toRoman } from './se-reperer.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];

/** Notions reprises au programme 2026 ; « avant et après J.-C. » reste en version 1, inchangée. */
const REPRISES = SKILLS.filter((s) => s.id !== 'hcm1-avant-apres-jc');

const questions = (id: string, level: Level, count = 200): Question[] => {
  const s = SKILLS.find((x) => x.id === id)!;
  return Array.from({ length: count }, (_, seed) => ({
    traps: [],
    targetSeconds: 30,
    ...s.generate(createRng(seed), level),
    skillId: id,
    level,
    seed,
  }));
};

describe('histoire cm1 — Se repérer dans le temps', () => {
  it('garde les quatre identifiants du chapitre (progression des élèves), en 5 niveaux', () => {
    expect(SKILLS.map((s) => s.id)).toEqual([
      'hcm1-siecles-romains',
      'hcm1-frise-chronologique',
      'hcm1-avant-apres-jc',
      'hcm1-ordonner-evenements',
    ]);
    for (const s of SKILLS) expect(s.levels, s.id).toBe(5);
  });

  it('cite pour chaque fait une source du registre et une citation exacte', () => {
    for (const p of Object.values(PREUVES)) {
      expect(getSource(p.source), p.source).toBeDefined();
      expect(p.quote.trim().length, p.source).toBeGreaterThan(10);
    }
    for (const s of SKILLS) for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
  });

  it('produit des questions valides et différentes à chaque niveau', { timeout: 60_000 }, () => {
    for (const s of SKILLS) {
      const prompts = LEVELS.map((level) => {
        const qs = questions(s.id, level);
        expect(validateVariants(qs), `${s.id} niveau ${level}`).toEqual([]);
        return [...new Set(qs.map((q) => q.prompt))].sort().join('|');
      });
      expect(new Set(prompts).size, s.id).toBe(5);
    }
  });

  it('prévoit au moins deux erreurs typiques expliquées pour chaque choix et chaque saisie', () => {
    for (const s of REPRISES) {
      for (const q of LEVELS.flatMap((level) => questions(s.id, level))) {
        if (q.answer.kind !== 'choice' && q.answer.kind !== 'text') continue;
        expect(q.traps.length, q.prompt).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('écrit les chiffres romains et calcule les siècles', () => {
    expect([1, 4, 6, 9, 11, 13, 14, 18, 19, 21].map(toRoman)).toEqual([
      'I',
      'IV',
      'VI',
      'IX',
      'XI',
      'XIII',
      'XIV',
      'XVIII',
      'XIX',
      'XXI',
    ]);
    expect([1, 100, 101, 800, 1789, 1800, 1801, 2000, 2001].map(centuryOf)).toEqual([1, 1, 2, 8, 18, 18, 19, 20, 21]);
  });

  it('juge juste le siècle écrit en chiffres romains ou arabes, et faux le siècle voisin', () => {
    for (const q of questions('hcm1-siecles-romains', 4)) {
      const year = Number(/année (\d+)/.exec(q.prompt)![1]);
      const c = Math.floor((year - 1) / 100) + 1;
      const answer = (text: string) => check(q, { kind: 'text', text }).correct;
      expect(answer(`${toRoman(c)}e siècle`), q.prompt).toBe(true);
      expect(answer(`${c}e`), q.prompt).toBe(true);
      expect(answer(`${c + 1}e`), q.prompt).toBe(false);
      expect(answer(`${c - 1}e`), q.prompt).toBe(false);
    }
  });

  it('niveau 5 de la frise : repères désignés par leur nom, frise variable, années en 00 au bon siècle', () => {
    const qs = questions('hcm1-frise-chronologique', 5);
    expect(new Set(qs.map((q) => JSON.stringify([q.prompt, q.figure]))).size).toBeGreaterThanOrEqual(20);
    for (const q of qs) {
      const figure = q.figure as unknown as { lines: string[] };
      const marks = new Map(
        figure.lines.flatMap((l) => {
          const m = /^│ (\d+) : (.+)$/.exec(l);
          return m ? [[m[2]!, Number(m[1])] as const] : [];
        }),
      );
      expect(marks.size).toBeGreaterThanOrEqual(4);
      expect(marks.size).toBeLessThanOrEqual(6);
      // Jamais de proposition au niveau 5 : le niveau 4 est déjà en saisie.
      if (q.answer.kind !== 'text') throw new Error('saisie attendue');
      expect(q.prompt).not.toMatch(/\d/);
      const years = [...marks.values()];
      const named = [...q.prompt.matchAll(/« ([^»]+) »/g)].map((m) => marks.get(m[1]!)!);
      const roman = /repère du ([IVX]+)e siècle/.exec(q.prompt)?.[1];
      if (roman) {
        const c = Array.from({ length: 21 }, (_, i) => i + 1).find((n) => toRoman(n) === roman)!;
        const inCentury = years.filter((y) => centuryOf(y) === c);
        expect(inCentury, q.prompt).toHaveLength(1);
        expect(years).toContain((c - 1) * 100);
        named.push(inCentury[0]!);
      }
      expect(named, q.prompt).toHaveLength(2);
      const gap = Math.abs(named[1]! - named[0]!);
      expect(gap).toBeGreaterThan(0);
      expect(q.answer.accepted[0], q.prompt).toBe(String(gap));
    }
  });

  it('frise : une durée écrite en lettres est acceptée comme en chiffres', () => {
    const words: Record<number, string> = { 3: 'trois', 4: 'quatre', 6: 'six', 9: 'neuf' };
    const seen = new Set<string>();
    for (const q of questions('hcm1-frise-chronologique', 4)) {
      if (q.answer.kind !== 'text') throw new Error('saisie attendue');
      const n = Number(q.answer.accepted[0]);
      const unit = q.prompt.includes('siècles') ? 'siècles' : 'ans';
      const word = words[unit === 'ans' ? n / 100 : n];
      if (!word) continue;
      const text = unit === 'ans' ? `${word} cents ans` : `${word} siècles`;
      expect(check(q, { kind: 'text', text }).correct, `${q.prompt} ${text}`).toBe(true);
      seen.add(unit);
    }
    expect([...seen].sort()).toEqual(['ans', 'siècles']);
    // Au niveau 5 la durée est quelconque : les trois orthographes d’un nombre composé sont admises.
    const tens = ['vingt', 'trente', 'quarante', 'cinquante', 'soixante'];
    const units = ['deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf'];
    const long = questions('hcm1-frise-chronologique', 5).find(
      (q) => q.answer.kind === 'text' && /^4[2-6][2-9]$/.test(q.answer.accepted[0]!),
    )!;
    if (long.answer.kind !== 'text') throw new Error('saisie attendue');
    const [, t, u] = long.answer.accepted[0]!;
    const end = [tens[Number(t) - 2]!, units[Number(u) - 2]!];
    for (const text of [
      `quatre-cent-${end.join('-')} ans`,
      `quatre cent ${end.join('-')} ans`,
      `quatre cent ${end.join(' ')}`,
    ]) {
      expect(check(long, { kind: 'text', text }).correct, text).toBe(true);
    }
  });

  it('l’indice du niveau 4 ne nomme aucun événement à ranger', () => {
    for (const q of questions('hcm1-ordonner-evenements', 4)) {
      expect(q.hint, q.prompt).not.toMatch(
        /Moyen Âge|Colomb|Vinci|Magellan|Nantes|Louis|Code noir|doléances|Bastille|privilèges|Déclaration|femmes/i,
      );
    }
  });

  it('siècles et frise : programme 2026, aucune référence au texte de 2020 ni à Charlemagne', () => {
    for (const s of REPRISES) {
      expect(s.lesson.source, s.id).toContain('BO n° 22 du 28 mai 2026');
      expect(s.lesson.sources, s.id).toContain('hg-cycle3-2026');
      expect(s.lesson.sources, s.id).not.toContain('cycle3-2020');
      expect(s.sens?.[0]?.source, s.id).not.toBe('cycle3-2020');
      const texte = LEVELS.flatMap((level) => questions(s.id, level));
      expect(JSON.stringify([s.lesson, s.sens, texte]), s.id).not.toMatch(/Charlemagne|2020, version/);
    }
  });

  it('niveau 5 de la frise : une seule note, tous les repères sont inventés', () => {
    for (const q of questions('hcm1-frise-chronologique', 5)) {
      const { lines } = q.figure as unknown as { lines: string[] };
      expect(lines[0]).toBe('Ces repères sont inventés pour l’exercice.');
    }
  });

  it('niveau 1 des siècles : l’indice des lettres renvoie au mémo sans classer la réponse', () => {
    const lettres = questions('hcm1-siecles-romains', 1).filter((q) => q.prompt.includes('que vaut la lettre'));
    expect(new Set(lettres.map((q) => q.prompt)).size).toBe(3);
    for (const q of lettres) expect(q.hint, q.prompt).toBe('Souviens-toi des trois lettres du mémo.');
  });

  it('avant et après J.-C. : notion conservée en version 1, avec sa relecture', () => {
    const jc = SKILLS.find((s) => s.id === 'hcm1-avant-apres-jc')!;
    expect(jc.version).toBe(1);
    expect(RELECTURES).toContainEqual(expect.objectContaining({ skillId: jc.id, version: 1, verdict: 'ok' }));
    for (const level of LEVELS) expect(validateVariants(questions(jc.id, level)), `niveau ${level}`).toEqual([]);
  });

  it('niveau 5 ordonner : quatre repères à dater de mémoire, un événement inventé à calculer, un seul ordre', () => {
    const mots: Record<string, number> = { dix: 10, vingt: 20, trente: 30, quarante: 40, cinquante: 50 };
    const moments: readonly (readonly [string, string])[] = [
      ['l’arrivée de Christophe Colomb en Amérique', 'Christophe Colomb débarque en Amérique'],
      ['le début du séjour de Léonard de Vinci en France', 'Léonard de Vinci commence son séjour en France'],
      ['l’édit de Nantes', 'L’édit de Nantes'],
      ['le début du règne de Louis XIV', 'Le règne de Louis XIV commence'],
      ['le « Code noir »', 'L’édit royal sur les esclaves, appelé « Code noir »'],
      ['la rédaction des cahiers de doléances', 'Les cahiers de doléances sont rédigés'],
      ['la prise de la Bastille', 'La Bastille est prise'],
      ['l’abolition des privilèges', 'Les privilèges sont abolis'],
      ['la Déclaration des droits', 'La Déclaration des droits de l’homme et du citoyen'],
      ['la marche des femmes', 'Des femmes marchent sur Versailles'],
    ];
    const time = (label: string) => EVENEMENTS.find((e) => e.label === label)!.t;
    for (const q of questions('hcm1-ordonner-evenements', 5, 1000)) {
      if (q.answer.kind !== 'order') throw new Error('ordre attendu');
      const { lines } = q.figure as unknown as { lines: string[] };
      expect(lines).toHaveLength(5);
      expect(lines.join(' ')).not.toMatch(/\d/);
      const known = lines.flatMap((l) => /^Repère d’histoire : (.+)\.$/.exec(l)?.[1] ?? []);
      expect(known).toHaveLength(4);
      // Le mémo ne donne que Colomb, Nantes et la Bastille.
      expect(known.filter((l) => /Vinci|Magellan|Louis XIV|Code noir/.test(l)).length).toBeGreaterThanOrEqual(2);
      const [, name, word, side, anchor] = lines
        .map((l) => /^Événement inventé : « (.+) », (\S+) ans (après|avant) (.+)\.$/.exec(l))
        .find((m) => m)!;
      const label = moments.find(([m]) => m === anchor)![1];
      expect(known).toContain(label);
      const invented = Math.floor(time(label)) + (side === 'après' ? 1 : -1) * mots[word!]!;
      for (const l of known) expect(Math.abs(invented - time(l)), lines.join(' ')).toBeGreaterThanOrEqual(5);
      const { items, correct } = q.answer;
      const ordered = correct.map((i) => (items[i] === name ? invented : time(items[i]!)));
      expect(ordered, lines.join(' ')).toEqual([...ordered].sort((a, b) => a - b));
      expect(new Set(ordered).size).toBe(items.length);
    }
  });

  it('ordonner : l’énoncé ne cite jamais les éléments à ranger dans l’ordre juste', { timeout: 60_000 }, () => {
    let checked = 0;
    for (const level of [3, 4, 5] as const) {
      for (const q of questions('hcm1-ordonner-evenements', level, 2000)) {
        const lines = (q.figure as unknown as { lines: string[] } | undefined)?.lines;
        // Où chaque élément est cité : dans le document au niveau 5, dans l’énoncé sinon.
        const place = (label: string) => {
          if (lines)
            return lines.findIndex(
              (l) => l.startsWith(`Repère d’histoire : ${label}.`) || l.includes(`: « ${label} »,`),
            );
          const e = EVENEMENTS.find((x) => label.startsWith(x.label))!;
          return q.prompt.indexOf(e.court);
        };
        const right =
          q.answer.kind === 'order'
            ? q.answer.correct.map((i) => (q.answer as { items: readonly string[] }).items[i]!)
            : q.answer.kind === 'match'
              ? [...q.answer.left].sort(
                  (a, b) => EVENEMENTS.findIndex((e) => e.label === a) - EVENEMENTS.findIndex((e) => e.label === b),
                )
              : [];
        const places = right.map(place);
        expect(places, q.prompt).not.toContain(-1);
        expect(places, `${level} ${q.seed} ${q.prompt}`).not.toEqual([...places].sort((a, b) => a - b));
        checked++;
      }
    }
    expect(checked).toBe(6000);
  });

  it('ordonner : la période du Moyen Âge n’est ni proposée au niveau 1 ni à associer au niveau 4', () => {
    for (const q of questions('hcm1-ordonner-evenements', 1)) {
      expect(JSON.stringify(q.answer)).not.toContain('Moyen Âge');
    }
    for (const q of questions('hcm1-ordonner-evenements', 4)) {
      if (q.answer.kind === 'match') expect(q.prompt).not.toContain('Moyen Âge');
    }
    const comparaisons = questions('hcm1-ordonner-evenements', 3).filter((q) => q.prompt.includes('Moyen Âge'));
    expect(comparaisons.length).toBeGreaterThan(0);
    for (const q of comparaisons) expect(q.steps[1]).toMatch(/finit en 1300 : il vient avant 1\d{3}\./);
  });

  it('ordonner niveau 2 : juste après ou juste avant, au moins dix énoncés, la réponse est la plus proche', () => {
    const qs = questions('hcm1-ordonner-evenements', 2, 1000);
    expect(new Set(qs.map((q) => q.prompt)).size).toBeGreaterThanOrEqual(10);
    const time = (text: string) => EVENEMENTS.find((e) => text.includes(`${e.label} (`))!.t;
    for (const q of qs) {
      if (q.answer.kind !== 'choice') throw new Error('choix attendu');
      const way = q.prompt.includes('juste après') ? 1 : -1;
      const start = time(q.prompt);
      const gaps = q.answer.options.map((o) => (time(o) - start) * way);
      const right = gaps[q.answer.correct]!;
      expect(right, q.prompt).toBe(Math.min(...gaps.filter((g) => g > 0)));
    }
  });

  it('ordonner : seuls les repères du CM1 2026 des quatre thèmes, cités du programme en vigueur', () => {
    expect(EVENEMENTS.map((e) => e.date)).toEqual([
      'du XIe au XIIIe siècle',
      'en 1492',
      'en 1515',
      'de 1519 à 1522',
      'en 1598',
      'en 1643',
      'en 1685',
      'au printemps 1789',
      'le 14 juillet 1789',
      'dans la nuit du 4 août 1789',
      'le 26 août 1789',
      'les 5 et 6 octobre 1789',
    ]);
    for (const e of EVENEMENTS) expect(e.preuve.source, e.label).toBe('hg-cycle3-2026');
    const skill = SKILLS.find((x) => x.id === 'hcm1-ordonner-evenements')!;
    expect(skill.lesson.sources).toContain('hg-cycle3-2026');
    expect(skill.lesson.sources).not.toContain('cycle3-2020');
    const texte = LEVELS.flatMap((level) => questions(skill.id, level));
    expect(JSON.stringify([skill.lesson, texte])).not.toMatch(/Charlemagne|Louis IX|Napoléon|empire romain|J\.-C/);
  });

  it('ordonner : les explications ne citent aucune date absente de la question, deux ou trois par bulle', () => {
    for (const level of [1, 2, 3, 4] as const) {
      for (const q of questions('hcm1-ordonner-evenements', level)) {
        // Au niveau 4, les dates sont justement à retrouver : seule la charge des bulles est contrôlée.
        for (const step of q.steps) expect(step.match(/\b1[0-9]{3}\b/g)?.length ?? 0, step).toBeLessThanOrEqual(3);
        if (level === 4 || q.answer.kind === 'match') continue;
        const shown = JSON.stringify([q.prompt, q.answer]);
        for (const step of q.steps) {
          for (const date of step.match(/\b1[0-9]{3}\b|\b[IVX]+e\b/g) ?? []) {
            // L’année 1300, fin du XIIIe siècle, explique la comparaison avec la période du Moyen Âge.
            if (date !== '1300' || !shown.includes('Moyen Âge')) expect(shown, step).toContain(date);
          }
        }
      }
    }
  });

  it('repasse : mêmes identifiants, version 2, un sens conforme par notion', () => {
    for (const s of REPRISES) {
      expect(s.version, s.id).toBe(2);
      expect(s.sens?.length, s.id).toBe(1);
      expect(sensIssues(s), s.id).toEqual([]);
    }
  });

  it('le détecteur ne signale plus rien', () => {
    for (const s of REPRISES) {
      const report = analyzeSkill(s, { id: 'hcm1-se-reperer', subject: 'histoire', grade: 'cm1' });
      expect({ id: s.id, counts: report.counts, words: report.words }).toEqual({ id: s.id, counts: {}, words: [] });
    }
  });

  it('la dernière bulle donne la réponse en gras, et l’indice ne la souffle pas', () => {
    for (const s of REPRISES) {
      for (const q of LEVELS.flatMap((level) => questions(s.id, level))) {
        expect(q.steps.at(-1), q.prompt).toContain('**');
        if (q.answer.kind !== 'choice') continue;
        const right = q.answer.options[q.answer.correct]!.toLowerCase();
        expect(q.hint.toLowerCase(), q.prompt).not.toContain(right);
      }
    }
  });

  it('chaque calcul écrit dans les explications est juste', () => {
    let checked = 0;
    for (const s of SKILLS) {
      for (const q of LEVELS.flatMap((level) => questions(s.id, level))) {
        for (const [, left, result] of q.steps.join(' ').matchAll(/(\d+(?: [+−] \d+)+) = (\d+)/g)) {
          const [first, ...rest] = left!.split(' ');
          let total = Number(first);
          for (let i = 0; i < rest.length; i += 2) total += (rest[i] === '+' ? 1 : -1) * Number(rest[i + 1]);
          expect(total, q.steps.join(' ')).toBe(Number(result));
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(100);
  });

  it('niveau 5 des siècles : saisie sans proposition, siècle de l’objet le plus ancien ou le plus récent', () => {
    for (const q of questions('hcm1-siecles-romains', 5)) {
      expect(q.answer.kind).toBe('text');
      const { lines } = q.figure as unknown as { lines: string[] };
      const years = lines.map((l) => Number(/(\d+)\.$/.exec(l)![1]));
      const wanted = q.prompt.includes('récent') ? Math.max(...years) : Math.min(...years);
      const c = Math.ceil(wanted / 100);
      expect(check(q, { kind: 'text', text: `${toRoman(c)}e siècle` }).correct, lines.join(' ')).toBe(true);
      expect(check(q, { kind: 'text', text: `${toRoman(c + 1)}e siècle` }).correct).toBe(false);
    }
  });

  it('accepte les écritures justes d’un siècle et d’une durée', () => {
    for (const q of questions('hcm1-siecles-romains', 4)) {
      const c = centuryOf(Number(/année (\d+)/.exec(q.prompt)![1]));
      for (const text of [`le ${toRoman(c)}e siècle`, `au ${c}e siècle`]) {
        if (c > 1) expect(check(q, { kind: 'text', text }).correct, `${q.prompt} ${text}`).toBe(true);
      }
    }
    const fifteen = questions('hcm1-siecles-romains', 4).find((q) => q.steps.at(-1)!.includes('XVe '))!;
    expect(check(fifteen, { kind: 'text', text: 'Quinzième siècle' }).correct).toBe(true);
    for (const q of questions('hcm1-frise-chronologique', 4)) {
      if (q.answer.kind !== 'text') continue;
      const n = q.answer.accepted[0]!;
      const unit = q.prompt.includes('siècles') ? 'siècles' : 'ans';
      expect(check(q, { kind: 'text', text: `${n} ${unit}` }).correct, q.prompt).toBe(true);
    }
  });

  it('range les événements du plus ancien au plus récent', () => {
    const labels = EVENEMENTS.map((e) => e.label);
    expect([...EVENEMENTS].sort((a, b) => a.t - b.t).map((e) => e.label)).toEqual(labels);
    for (const level of [3, 4] as const) {
      for (const q of questions('hcm1-ordonner-evenements', level)) {
        if (q.answer.kind !== 'order') continue;
        const { items, correct } = q.answer;
        const ranks = correct.map((i) => labels.findIndex((l) => items[i]!.startsWith(l)));
        expect(ranks, q.prompt).toEqual([...ranks].sort((a, b) => a - b));
        expect(ranks).not.toContain(-1);
      }
    }
  });
});
