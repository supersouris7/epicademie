import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { sensIssues } from '../sens.ts';
import { getSource, isAllowedUrl } from '../sources.ts';
import { skillLevels, type Level, type Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { FAITS } from './comparer-4e-faits.ts';
import { ENGLISH_COMPARE_4E_CHAPTER as CHAPTER } from './comparer-4e.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const questions = (id: string, level: Level) => Array.from({ length: 600 }, (_, i) => generate(id, level, i + 1));
const find = (id: string, level: Level, part: string) => {
  const q = questions(id, level).find((x) => x.prompt.includes(part));
  if (!q) throw new Error(`question introuvable : ${part}`);
  return q;
};
const text = (q: Question, t: string) => check(q, { kind: 'text', text: t }).correct;
const accepts = (q: Question, ...answers: string[]) => {
  for (const a of answers) expect(text(q, a), `${q.prompt} → ${a}`).toBe(true);
};
const refuses = (q: Question, ...answers: string[]) => {
  for (const a of answers) expect(text(q, a), `${q.prompt} → ${a}`).toBe(false);
};
const expected = (q: Question) => {
  if (q.answer.kind !== 'cloze') throw new Error('texte à trous attendu');
  return q.answer.blanks.map((b) => (b.mode === 'list' ? b.options[b.correct]! : b.accepted[0]!));
};
const lines = (q: Question) => (q.figure?.kind === 'document' ? q.figure.lines : []);
/** « Price: 80 pounds; Weight: 12 kg » → valeurs par libellé. */
const valuesOf = (line: string) =>
  new Map([...line.matchAll(/(?:— |; )([^:]+): (\d+)/g)].map((m) => [m[1]!, Number(m[2])]));

describe('anglais 4e : comparer', () => {
  it('5 notions à 5 niveaux, sources, sens et mots en gras définis', () => {
    expect(CHAPTER.skills.map((s) => s.id)).toEqual([
      'a4-comparatif',
      'a4-superlatif',
      'a4-as-as',
      'a4-degres',
      'a4-partitifs',
    ]);
    expect(CHAPTER.skills[0]!.version).toBe(2);
    for (const skill of CHAPTER.skills) {
      expect(skillLevels(skill)).toBe(5);
      expect(skill.lesson.sources).toContain('anglais-college-2025');
      expect(sourceIssues(skill)).toEqual([]);
      expect(glossaryIssues({ skill, chapter: CHAPTER })).toEqual([]);
      expect(skill.sens?.length).toBeGreaterThan(0);
      expect(sensIssues(skill)).toEqual([]);
      for (const id of skill.lesson.sources ?? [])
        expect(
          FAITS.some((f) => f.sourceId === id),
          `${skill.id} ${id}`,
        ).toBe(true);
    }
  });

  it('chaque fait cite une source du registre (domaine autorisé) et une citation non vide', () => {
    expect(new Set(FAITS.map((f) => f.id)).size).toBe(FAITS.length);
    for (const f of FAITS) {
      const src = getSource(f.sourceId);
      expect(src, f.id).toBeDefined();
      expect(isAllowedUrl(src!.url), f.id).toBe(true);
      expect(f.quote.trim().length, f.id).toBeGreaterThan(0);
    }
  });

  it('questions valides, niveaux distincts, au moins deux erreurs typiques, 6 variantes par niveau', () => {
    for (const skill of CHAPTER.skills) {
      const byLevel = LEVELS.map((l) => questions(skill.id, l));
      for (const qs of byLevel) {
        expect(validateVariants(qs), skill.id).toEqual([]);
        const variants = new Set(qs.map((q) => JSON.stringify([q.prompt, q.figure, q.answer])));
        expect(variants.size, skill.id).toBeGreaterThanOrEqual(6);
      }
      expect(new Set(byLevel.map((qs) => qs.map((q) => q.prompt).join('|'))).size, skill.id).toBe(5);
      const reasons = new Set(byLevel.flatMap((qs) => qs.flatMap((q) => q.traps.map((t) => t.why))));
      expect(reasons.size, skill.id).toBeGreaterThanOrEqual(2);
    }
  }, 120_000);

  it('comparatif : terminaison, doublement, y, adjectif long et formes irrégulières', () => {
    accepts(find('a4-comparatif', 3, '« big »'), 'bigger', 'Bigger.');
    refuses(find('a4-comparatif', 3, '« big »'), 'biger', 'more big', 'biggest');
    accepts(find('a4-comparatif', 3, '« happy »'), 'happier');
    refuses(find('a4-comparatif', 3, '« happy »'), 'happyer', 'more happy');
    accepts(find('a4-comparatif', 4, '« far »'), 'farther than', 'further than');
    refuses(find('a4-comparatif', 4, '« far »'), 'farer than', 'further', 'further that');
    accepts(find('a4-comparatif', 4, '« good »'), 'better than');
    refuses(find('a4-comparatif', 4, '« good »'), 'gooder than', 'more better than', 'better');
    refuses(find('a4-comparatif', 4, '« dangerous »'), 'dangerouser than', 'most dangerous than');
  });

  it('superlatif : the obligatoire, irréguliers', () => {
    accepts(find('a4-superlatif', 3, '« hot »'), 'the hottest');
    refuses(find('a4-superlatif', 3, '« hot »'), 'hottest', 'the hotter', 'the most hot');
    accepts(find('a4-superlatif', 4, '« far »'), 'the farthest', 'the furthest');
    refuses(find('a4-superlatif', 4, '« bad »'), 'the baddest', 'the most worst', 'worst');
  });

  it('niveau 5 comparatif et superlatif : l’élément choisi suit les valeurs de la fiche', () => {
    const HIGH: Record<string, string> = {
      expensive: 'Price|One night',
      heavy: 'Weight',
      old: 'Age',
      popular: 'Votes from visitors|Votes from pupils',
      long: 'Length',
    };
    const LOW: Record<string, string> = {
      cheap: 'Price|One night',
      light: 'Weight',
      new: 'Age',
      near: 'Distance to the beach|Distance from school',
    };
    for (const id of ['a4-comparatif', 'a4-superlatif'])
      for (const q of questions(id, 5)) {
        const answers = expected(q);
        expect(check(q, { kind: 'cloze', answers }).correct).toBe(true);
        if (q.answer.kind !== 'cloze') continue;
        const adjectives = [...q.answer.parts.join('|').matchAll(/\((\w+)\)/g)].map((m) => m[1]!);
        expect(adjectives).toHaveLength(3);
        adjectives.forEach((adj, i) => {
          const labels = (HIGH[adj] ?? LOW[adj]!).split('|');
          const values = lines(q).map((l) => {
            const found = [...valuesOf(l)].find(([label]) => labels.includes(label));
            return found![1];
          });
          const target = HIGH[adj] ? Math.max(...values) : Math.min(...values);
          const winner = lines(q)[values.indexOf(target)]!;
          expect(winner.toLowerCase().startsWith(answers[2 * i]!.toLowerCase()), `${id} ${adj}`).toBe(true);
        });
      }
  }, 60_000);

  it('niveau 5 : le mémo ne donne aucune forme irrégulière demandée', () => {
    for (const id of ['a4-comparatif', 'a4-superlatif'])
      for (const q of questions(id, 5)) expect(expected(q).join()).not.toMatch(/better|best|worse|worst|farth|furth/);
  });

  it('as … as : égalité, infériorité, so après not seulement', () => {
    const q = find('a4-as-as', 3, '« tall »');
    accepts(q, 'as tall as', 'just as tall as');
    refuses(q, 'so tall as', 'as tall than', 'as taller as', 'taller than');
    const less = find('a4-as-as', 4, 'A train is faster than a bus');
    accepts(less, 'not as fast as', 'not so fast as');
    refuses(less, 'as fast as', 'not as faster as', 'faster than');
    const same = find('a4-as-as', 4, 'both thirteen');
    // Sans l’adjectif imposé, « as young as » serait aussi juste.
    expect(same.prompt).toContain('et « old »');
    accepts(same, 'as old as');
    refuses(same, 'not as old as', 'older than');
  });

  it('as … as niveau 5 : chaque réponse suit les deux valeurs, trois relations différentes', () => {
    for (const q of questions('a4-as-as', 5)) {
      const [a, b] = lines(q).map((l) => [...valuesOf(l).values()]);
      const answers = expected(q);
      const kinds = answers.map((answer, i) => {
        const kind = a![i] === b![i] ? 'same' : a![i]! < b![i]! ? 'less' : 'more';
        if (kind === 'same') expect(answer).toMatch(/^as \w+ as$/);
        else if (kind === 'less') expect(answer).toMatch(/^not as \w+ as$/);
        else expect(answer).toMatch(/ than$/);
        return kind;
      });
      expect(new Set(kinds).size).toBe(3);
    }
  }, 60_000);

  it('adverbes de degré : place de enough et so much, synonymes acceptés', () => {
    const good = find('a4-degres', 4, 'assez bon');
    accepts(good, 'good enough');
    refuses(good, 'enough good', 'quite good');
    accepts(find('a4-degres', 4, 'tellement meilleur'), 'so much better');
    refuses(find('a4-degres', 4, 'tellement meilleur'), 'so better', 'so much good', 'much so better');
    accepts(find('a4-degres', 4, 'plutôt à la mode'), 'quite fashionable', 'fairly fashionable');
    accepts(find('a4-degres', 4, 'presque prêt'), 'almost ready', 'nearly ready');
    accepts(find('a4-degres', 4, 'un peu plus âgé'), 'a bit older than', 'slightly older than');
  });

  it('adverbes de degré : ordre jamais déjà rangé ; niveau 5, chaque mot de la liste sert une fois', () => {
    for (const q of questions('a4-degres', 3)) {
      if (q.answer.kind !== 'order') throw new Error('ordre attendu');
      expect(q.answer.correct).not.toEqual(q.answer.items.map((_, i) => i));
    }
    for (const q of questions('a4-degres', 5)) {
      const used = expected(q)
        .map((a) => /so much|enough|almost|extremely|quite/.exec(a)?.[0])
        .sort();
      expect(used).toEqual(['almost', 'enough', 'extremely', 'quite', 'so much']);
    }
  }, 60_000);

  it('adverbes de degré niveau 1 : trois sens, sans phrase française à corriger', () => {
    for (const q of questions('a4-degres', 1)) {
      if (q.answer.kind !== 'choice') throw new Error('QCM attendu');
      expect([...q.answer.options].sort()).toEqual(['extrêmement', 'plutôt', 'presque']);
    }
  });

  it('partitifs : pronom complément, of, groupe général ou précis', () => {
    const most = find('a4-partitifs', 3, '« la plupart d’entre nous »');
    accepts(most, 'Most of us');
    refuses(most, 'Most of we', 'Most us', 'Most of our', 'Most of them');
    const general = find('a4-partitifs', 4, 'la plupart des enfants');
    accepts(general, 'Most');
    refuses(general, 'Most of', 'Most of the');
    const mine = find('a4-partitifs', 4, 'la plupart de mes amis');
    accepts(mine, 'Most of my');
    refuses(mine, 'Most my', 'Most');
    accepts(find('a4-partitifs', 4, 'tous mes cousins'), 'All my', 'All of my');
    // « ces » se traduit par these ou those : l’énoncé précise toujours lequel.
    const here = find('a4-partitifs', 4, 'certains de ces livres (ici)');
    accepts(here, 'Some of these');
    refuses(here, 'Some of those', 'Some these');
    accepts(find('a4-partitifs', 4, 'certaines de ces photos (là-bas)'), 'Some of those');
  });

  it('partitifs niveau 5 : quantité d’après les nombres, pronom d’après la première ligne', () => {
    for (const q of questions('a4-partitifs', 5)) {
      const [note, total, ...rows] = lines(q);
      const size = Number(/\d+/.exec(total!)![0]);
      const who = note!.includes('I am not') ? 'them' : 'us';
      expected(q).forEach((answer, i) => {
        const count = Number(/\d+/.exec(rows[i]!)![0]);
        const part = count === size ? 'all' : count === 0 ? 'none' : count > size / 2 ? 'most' : 'some';
        expect(answer).toBe(`${part} of ${who}`);
      });
    }
  }, 60_000);
});
