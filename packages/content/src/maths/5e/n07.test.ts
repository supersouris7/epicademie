import { describe, expect, it } from 'vitest';
import { createRng } from '../../rng.ts';
import type { Level, QuestionDraft } from '../../types.ts';
import { probabilites } from './probabilites.ts';
import { proportionnalite } from './proportionnalite.ts';
import { statistiques } from './statistiques.ts';

/* Chaque réponse est refaite à partir de l'énoncé et de la figure, sans le générateur. */

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const SKILLS = [...statistiques.skills, ...probabilites.skills, ...proportionnalite.skills];
const NOTIONS = [
  'm5-effectifs-frequences',
  'm5-moyenne',
  'm5-diagrammes',
  'm5-probas-vocab',
  'm5-probas-calcul',
  'm5-probas-frequences',
  'm5-propor-reconnaitre',
  'm5-propor-calcul',
  'm5-pourcentages',
  'm5-coefficient',
];
const skill = (id: string) => SKILLS.find((s) => s.id === id)!;
const draws = (id: string, level: Level) =>
  Array.from({ length: 200 }, (_, seed) => skill(id).generate(createRng(seed + 1), level));

const dec = (text: string) => Number(text.replace(/\s/g, '').replace(',', '.'));
/** Valeur d'une écriture : « {3/4} », « 0,75 », « 75 % ». */
function read(text: string): number {
  const f = /^\{(\d+)\/(\d+)\}$/.exec(text);
  if (f) return Number(f[1]) / Number(f[2]);
  return text.includes('%') ? dec(text.replace('%', '')) / 100 : dec(text);
}
function answer(q: QuestionDraft): number {
  const a = q.answer;
  if (a.kind === 'number' || a.kind === 'fraction')
    return a.value.n / a.value.d / (a.kind === 'number' && a.unit === '%' ? 100 : 1);
  if (a.kind === 'choice') return read(a.options[a.correct]!);
  throw new Error(`Réponse inattendue : ${q.prompt}`);
}
const close = (q: QuestionDraft, expected: number) => expect(answer(q), q.prompt).toBeCloseTo(expected, 8);
const rowsOf = (q: QuestionDraft) => {
  if (q.figure?.kind !== 'table') throw new Error('Tableau attendu');
  return q.figure.rows;
};
const barsOf = (q: QuestionDraft) => {
  if (q.figure?.kind !== 'bars') throw new Error('Diagramme attendu');
  return q.figure.bars;
};
const sum = (list: readonly number[]) => list.reduce((a, b) => a + b, 0);
const numbers = (text: string) => (text.match(/\d+(?:,\d+)?/g) ?? []).map(dec);
const category = (q: QuestionDraft) => /« ([^»]+) »/.exec(q.prompt)![1]!;

describe('forme commune', () => {
  it('5 niveaux, programme cité, sens, 3 ou 4 étapes dont la dernière donne la réponse en gras', () => {
    expect(SKILLS.filter((s) => NOTIONS.includes(s.id))).toHaveLength(10);
    for (const id of NOTIONS) {
      const s = skill(id);
      expect(s.levels, id).toBe(5);
      expect(s.version, id).toBe(2);
      expect(s.lesson.sources, id).toContain('maths-cycle4-2026');
      expect(s.sens?.length, id).toBeGreaterThan(0);
      for (const level of LEVELS)
        for (const q of draws(id, level)) {
          expect(q.steps.length, id).toBeGreaterThanOrEqual(3);
          expect(q.steps.length, id).toBeLessThanOrEqual(4);
          expect(q.steps.at(-1), id).toContain('**');
        }
    }
  });
});

describe('statistiques', () => {
  it('effectifs et fréquences', () => {
    for (const q of draws('m5-effectifs-frequences', 1)) {
      const rows = rowsOf(q);
      const k = rows[0]!.indexOf(category(q));
      close(q, dec(rows[1]![k]!));
    }
    for (const q of draws('m5-effectifs-frequences', 2)) close(q, sum(rowsOf(q)[1]!.slice(1).map(dec)));
    for (const level of [3, 4] as const)
      for (const q of draws('m5-effectifs-frequences', level)) {
        const rows = rowsOf(q);
        const counts = rows[1]!.slice(1).map(dec);
        const k = rows[0]!.indexOf(category(q)) - 1;
        const total = level === 3 ? counts.at(-1)! : sum(counts);
        const f = counts[k]! / total;
        close(q, q.prompt.includes('pourcentage') ? f : f);
      }
    for (const q of draws('m5-effectifs-frequences', 5)) {
      const rows = rowsOf(q);
      const total = numbers(q.prompt.split('Calcule')[0]!).at(-1)!;
      const known = rows[1]!
        .slice(1)
        .filter((c) => c !== '?')
        .map(dec);
      expect(rows[1]).toContain('?');
      close(q, (total - sum(known)) / total);
    }
  });

  it('moyenne', () => {
    for (const level of [1, 2, 3, 4] as const)
      for (const q of draws('m5-moyenne', level)) {
        const list = q.prompt.split(' : ')[1]!.split('. ')[0]!.split(' ; ').map(dec);
        close(q, sum(list) / list.length);
      }
    for (const q of draws('m5-moyenne', 5)) {
      const [before, after] = q.prompt.split('Quelle note');
      const known = numbers(before!.split(' à ')[0]!);
      const [, n, target] = /moyenne des (\d+) soit (\d+)/.exec(after!)!;
      expect(known).toHaveLength(Number(n) - 1);
      expect((sum(known) + answer(q)) / Number(n)).toBeCloseTo(Number(target), 8);
    }
  });

  it('diagramme : lecture, plus haute barre, total, rapport, pourcentage', () => {
    for (const q of draws('m5-diagrammes', 1)) {
      const bars = barsOf(q);
      const hits = bars.filter((b) => q.prompt.toLowerCase().includes(b.label.toLowerCase()));
      expect(hits).toHaveLength(1);
      close(q, hits[0]!.value);
    }
    for (const q of draws('m5-diagrammes', 2)) {
      const bars = barsOf(q);
      const most = q.prompt.includes('plus');
      const best = bars.reduce((m, b) => ((most ? b.value > m.value : b.value < m.value) ? b : m));
      const a = q.answer;
      if (a.kind !== 'choice') throw new Error('QCM attendu');
      expect(a.options[a.correct]).toBe(best.label);
    }
    for (const q of draws('m5-diagrammes', 3)) close(q, sum(barsOf(q).map((b) => b.value)));
    for (const q of draws('m5-diagrammes', 4)) {
      const [a, b] = [...q.prompt.matchAll(/« ([^»]+) »/g)].map((m) => barsOf(q).find((x) => x.label === m[1])!);
      close(q, a!.value / b!.value);
    }
    for (const q of draws('m5-diagrammes', 5)) {
      const bars = barsOf(q);
      const hit = bars.find((b) => q.prompt.includes(`« ${b.label} »`))!;
      close(q, hit.value / sum(bars.map((b) => b.value)));
    }
  });
});

describe('probabilités', () => {
  it('vocabulaire : nombre d’issues, probabilité 0 ou 1', () => {
    for (const q of draws('m5-probas-vocab', 3)) {
      const n = Number(/de 1 à (\d+)|(\d+) faces|(\d+) secteurs/.exec(q.prompt)!.slice(1).find(Boolean));
      const event = /obtenir (.+) »/.exec(q.prompt)![1]!;
      const ok = (x: number) =>
        event === 'un nombre pair'
          ? x % 2 === 0
          : event === 'un nombre impair'
            ? x % 2 === 1
            : event === 'un multiple de 3'
              ? x % 3 === 0
              : event === 'un multiple de 5'
                ? x % 5 === 0
                : event === 'un nombre strictement supérieur à 4'
                  ? x > 4
                  : event === 'un nombre strictement inférieur à 3'
                    ? x < 3
                    : 6 % x === 0;
      close(q, Array.from({ length: n }, (_, i) => i + 1).filter(ok).length);
    }
    for (const q of draws('m5-probas-vocab', 4).filter((x) => x.answer.kind === 'number')) {
      const n = Number(/de 1 à (\d+)|(\d+) faces|(\d+) secteurs/.exec(q.prompt)!.slice(1).find(Boolean));
      const k = Number(/(?:à|supérieur à) (\d+) »/.exec(q.prompt)![1]);
      close(q, q.prompt.includes('inférieur ou égal') ? (k >= n ? 1 : 0) : k >= n ? 0 : 1);
    }
  });

  it('calculer une probabilité', () => {
    for (const q of draws('m5-probas-calcul', 1)) {
      const [red, blue] = numbers(q.prompt.split('On tire')[0]!);
      close(q, red! / (red! + blue!));
    }
    for (const q of draws('m5-probas-calcul', 3)) {
      const counts = numbers(q.prompt.split('On tire')[0]!);
      const color = /soit (\w+) ?\?/.exec(q.prompt)![1]!;
      const k = ['rouge', 'bleue', 'verte'].indexOf(color);
      close(q, counts[k]! / sum(counts));
    }
    for (const q of draws('m5-probas-calcul', 4)) {
      if (q.prompt.includes('chance sur')) close(q, 1 / numbers(q.prompt.split('Écris')[0]!).at(-1)!);
      else {
        const [total, fav] = numbers(q.prompt);
        close(q, fav! / total!);
      }
    }
    for (const q of draws('m5-probas-calcul', 5)) {
      const [red, blue, k] = numbers(q.prompt.split('On tire')[0]!);
      const add = q.prompt.includes('ajoute');
      close(q, add ? (red! + k!) / (red! + blue! + k!) : red! / (red! + blue! - k!));
    }
  });

  it('fréquences', () => {
    for (const q of draws('m5-probas-frequences', 3)) {
      const [total, wins] = numbers(q.prompt);
      close(q, wins! / total!);
    }
    for (const q of draws('m5-probas-frequences', 4)) {
      const rows = rowsOf(q);
      const total = sum(rows[1]!.slice(1).map(dec));
      expect(total, q.prompt).toBe(numbers(q.prompt)[0]);
      const face = Number(/face (\d)/.exec(q.prompt)![1]);
      close(q, dec(rows[1]![face]!) / total);
    }
    for (const q of draws('m5-probas-frequences', 5)) {
      const [n1, w1, n2, w2] = numbers(q.prompt);
      close(q, (w1! + w2!) / (n1! + n2!));
    }
  });
});

describe('proportionnalité', () => {
  const ratios = (q: QuestionDraft) => {
    const rows = rowsOf(q);
    const xs = rows[0]!.slice(1).map(dec);
    const ys = rows[1]!.slice(1).map(dec);
    return xs.map((x, i) => ys[i]! / x);
  };
  const isProportional = (q: QuestionDraft) => ratios(q).every((k) => Math.abs(k - ratios(q)[0]!) < 1e-9);

  it('tableaux : vrai exactement quand les quotients sont égaux', () => {
    for (const level of [2, 3, 5] as const)
      for (const q of draws('m5-propor-reconnaitre', level)) {
        const a = q.answer;
        if (a.kind !== 'choice') throw new Error('QCM attendu');
        const text = a.options[a.correct]!;
        expect(text.startsWith('Oui') || text === 'Vrai', q.prompt).toBe(isProportional(q));
      }
  });

  it('graphique : vrai exactement quand les points sont alignés avec 0', () => {
    for (const q of draws('m5-propor-reconnaitre', 4)) {
      if (q.figure?.kind !== 'chart') throw new Error('Graphique attendu');
      const pts = q.figure.points.filter((p) => p.x > 0);
      const through0 = q.figure.points[0]!.y === 0;
      const k = pts[0]!.y / pts[0]!.x;
      const aligned = pts.every((p) => Math.abs(p.y / p.x - k) < 1e-9);
      const a = q.answer;
      if (a.kind !== 'choice') throw new Error('QCM attendu');
      expect(a.options[a.correct] === 'Vrai', q.prompt).toBe(through0 && aligned);
    }
  });

  it('calculer avec la proportionnalité', () => {
    for (const q of draws('m5-propor-calcul', 1)) {
      const [, qty, target] = numbers(q.prompt);
      close(q, (qty! * target!) / 4);
    }
    for (const q of draws('m5-propor-calcul', 2)) {
      const [, qty, target] = numbers(q.prompt);
      close(q, (qty! * target!) / 4);
    }
    for (const q of draws('m5-propor-calcul', 3)) {
      const [unit, qty] = numbers(q.prompt);
      close(q, unit! * qty!);
    }
    for (const q of draws('m5-propor-calcul', 4)) {
      const [n, total, m] = numbers(q.prompt);
      close(q, (total! / n!) * m!);
    }
    for (const q of draws('m5-propor-calcul', 5)) {
      const [total, n, money] = numbers(q.prompt);
      close(q, money! / (total! / n!));
    }
  });

  it('pourcentages', () => {
    for (const level of [1, 2] as const)
      for (const q of draws('m5-pourcentages', level)) {
        const [t, x] = numbers(q.prompt);
        close(q, (t! * x!) / 100);
      }
    for (const q of draws('m5-pourcentages', 3)) {
      const [votes, total] = numbers(q.prompt);
      close(q, votes! / total!);
    }
    for (const q of draws('m5-pourcentages', 4)) {
      const [x, t] = numbers(q.prompt);
      close(q, (t! * x!) / 100);
    }
    for (const q of draws('m5-pourcentages', 5)) {
      const [x, t] = numbers(q.prompt);
      close(q, x! - (t! * x!) / 100);
    }
  });

  it('prix unitaire, vitesse, échelle', () => {
    for (const q of draws('m5-coefficient', 1)) {
      const [a, b] = numbers(q.prompt);
      const a0 = q.answer;
      if (a0.kind !== 'choice') throw new Error('QCM attendu');
      const right = /(\d+) ÷ (\d+)/.exec(a0.options[a0.correct] ?? '');
      if (!right) throw new Error(`Calcul attendu : ${q.prompt}`);
      expect(Number(right[1])).toBe(q.prompt.includes('km') ? a : b);
      expect(Number(right[2])).toBe(q.prompt.includes('km') ? b : a);
    }
    for (const q of draws('m5-coefficient', 2)) {
      const [n, total] = numbers(q.prompt);
      close(q, total! / n!);
    }
    for (const q of draws('m5-coefficient', 3)) {
      const [d, h] = numbers(q.prompt);
      close(q, d! / h!);
    }
    for (const q of draws('m5-coefficient', 4)) {
      const [, scale, cm] = numbers(q.prompt.replace(/(\d)\s(\d{3})/g, '$1$2'));
      close(q, (cm! * scale!) / 100000);
    }
    for (const q of draws('m5-coefficient', 5)) {
      const [, scale, cm, speed] = numbers(q.prompt.replace(/(\d)\s(\d{3})/g, '$1$2'));
      close(q, (60 * ((cm! * scale!) / 100000)) / speed!);
    }
  });
});
