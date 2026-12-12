import { choice, num, traps } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import { fmt, r } from '../../rational.ts';
import type { Level, QuestionDraft, Rich, Sens, SensType, Skill } from '../../types.ts';
import { bossOf } from '../kit.ts';
import { S, C } from './commun.ts';

/**
 * Lot ma-3e-n04 : les notions du chapitre « Statistiques » passent à 5 niveaux.
 * Programme de 3e en vigueur pour le brevet : cycle 4 (BOEN n° 31 du 30 juillet 2020, version Éduscol),
 * extrait « Troisième — Statistiques ».
 */
const PROG = 'cycle4-2020';

/** Phrase de « sens » appuyée sur un passage exact du programme du cycle 4 (2020). */
const sens = (type: SensType, text: string, citation: string): Sens => ({ type, text, source: PROG, citation });

/** Notion existante portée à 5 niveaux : identifiant conservé, version 2, sens et sources du registre. */
const N5 = (
  id: string,
  title: string,
  objective: string,
  memo: readonly Rich[],
  why: Sens | readonly Sens[],
  generate: (rng: Rng, level: Level) => QuestionDraft,
): Skill => {
  const s = S(id, title, objective, memo, generate);
  const list: readonly Sens[] = Array.isArray(why) ? (why as readonly Sens[]) : [why as Sens];
  return { ...s, levels: 5, version: 2, sens: list, lesson: { ...s.lesson, sources: [PROG, 'maths-cycle4-2026'] } };
};

// ——— Statistiques ———

const effectifsCumules = N5(
  'm3-effectifs-cumules',
  'Effectifs cumulés croissants',
  'Calculer des effectifs cumulés croissants',
  [
    'L’**effectif cumulé croissant** d’une valeur est le nombre de données inférieures ou égales à cette valeur.',
    'On l’obtient en additionnant les effectifs au fur et à mesure, du plus petit au plus grand.',
  ],
  sens(
    'usage',
    'L’effectif cumulé croissant répond à « combien d’élèves ont au plus 2 frères et sœurs ? ».',
    'Calculer des effectifs cumulés croissants.',
  ),
  (rng, level) => {
    if (level === 1) {
      const vals = [0, 1, 2];
      const eff = vals.map(() => rng.int(1, 9));
      const [e0 = 0, e1 = 0, e2 = 0] = eff;
      const cum = e0 + e1;
      return {
        prompt: 'Nombre de frères et sœurs des élèves. Combien d’élèves ont au plus 1 frère ou sœur ?',
        figure: {
          kind: 'table',
          header: true,
          rows: [
            ['Frères et sœurs', ...vals.map(String)],
            ['Effectif', ...eff.map(String)],
          ],
        },
        ...choice(rng, String(cum), [
          { label: String(e1), why: '« Au plus 1 » compte aussi l’effectif de la valeur 0.' },
          { label: String(e0 + e1 + e2), why: '« Au plus 1 » ne compte pas la valeur 2.' },
        ]),
        hint: 'Additionne les effectifs des valeurs 0 et 1.',
        steps: [
          'Cherche les valeurs « au plus 1 » : 0 et 1.',
          `Additionne leurs effectifs : ${eff[0]} + ${eff[1]}.`,
          `Conclus : **${cum}** élèves.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 2 || level === 3) {
      const vals = [0, 1, 2, 3, 4];
      const eff = vals.map(() => rng.int(1, 9));
      const k = rng.int(1, 4);
      const cum = eff.slice(0, k + 1).reduce((a, b) => a + b, 0);
      const total = eff.reduce((a, b) => a + b, 0);
      const table = {
        kind: 'table' as const,
        header: true,
        rows: [
          ['Frères et sœurs', ...vals.map(String)],
          ['Effectif', ...eff.map(String)],
        ],
      };
      const bars = {
        kind: 'bars' as const,
        title: 'Nombre de frères et sœurs',
        bars: vals.map((v, i) => ({ label: String(v), value: eff[i] ?? 0 })),
      };
      return {
        prompt:
          level === 3
            ? `Diagramme en barres du nombre de frères et sœurs. Quel est l’effectif cumulé croissant de la valeur ${k} ?`
            : `Nombre de frères et sœurs des élèves. Quel est l’effectif cumulé croissant de la valeur ${k} ?`,
        figure: level === 3 ? bars : table,
        answer: num(cum),
        traps: traps(r(cum), [
          [eff[k] ?? 0, 'L’effectif cumulé additionne aussi les valeurs avant.'],
          [total, 'Le cumul de la dernière valeur seulement est le total.'],
        ]),
        hint: `Additionne les effectifs des valeurs de 0 à ${k}.`,
        steps: [
          `Repère les effectifs des valeurs 0 à ${k} : ${eff.slice(0, k + 1).join(', ')}.`,
          'Additionne-les au fur et à mesure.',
          `Conclus : **${cum}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      const vals = [8, 10, 12, 14, 16];
      const eff = vals.map(() => rng.int(1, 9));
      const k = rng.int(1, 4);
      const cum = eff.slice(0, k + 1).reduce((a, b) => a + b, 0);
      const cumPrec = eff.slice(0, k).reduce((a, b) => a + b, 0);
      return {
        prompt: `Notes au dernier contrôle. Quel est l’effectif cumulé croissant de la note ${vals[k]} ?`,
        figure: {
          kind: 'table',
          header: true,
          rows: [
            ['Note', ...vals.map(String)],
            ['Effectif', ...eff.map(String)],
          ],
        },
        answer: num(cum),
        traps: traps(r(cum), [
          [eff[k] ?? 0, `Le cumulé de la note ${vals[k] ?? 0} n’est pas l’effectif de la note ${vals[k] ?? 0} seule.`],
          [cumPrec, 'Il manque l’effectif de la valeur demandée.'],
        ]),
        hint: `Additionne les effectifs des notes de ${vals[0]} à ${vals[k]}.`,
        steps: [
          `Repère les effectifs jusqu’à la note ${vals[k]} : ${eff.slice(0, k + 1).join(' + ')}.`,
          'Additionne-les.',
          `Conclus : **${cum}** élèves.`,
        ],
        targetSeconds: 40,
      };
    }
    const v1 = rng.int(8, 12);
    const v2 = v1 + rng.pick([2, 3, 4]);
    const c1 = rng.int(5, 12);
    const c2 = c1 + rng.int(3, 9);
    return {
      prompt: `Effectifs cumulés croissants des notes : note ${v1} → ${c1} ; note ${v2} → ${c2}. Quel est l’effectif de la note ${v2} ?`,
      answer: num(c2 - c1),
      traps: traps(r(c2 - c1), [
        [c2, 'Ça, c’est le cumulé de la note ' + String(v2) + ', pas son effectif.'],
        [c1, 'C’est le cumulé de la note ' + String(v1) + '.'],
      ]),
      hint: 'L’effectif d’une valeur = son cumulé moins le cumulé de la valeur précédente.',
      steps: [
        `Repère les deux cumulés : ${c1} (note ${v1}) et ${c2} (note ${v2}).`,
        `Soustrais : ${c2} − ${c1}.`,
        `Conclus : **${c2 - c1}** élèves.`,
      ],
      targetSeconds: 40,
    };
  },
);

/** Série rangée de n valeurs entières. */
const serie = (rng: Rng, n: number) => Array.from({ length: n }, () => rng.int(1, 20)).sort((a, b) => a - b);

/** Position du quartile (arrondie au-dessus), comme en classe de 3e. */
const posQuartile = (n: number, which: 'Q1' | 'Q3') => Math.ceil((which === 'Q1' ? n : 3 * n) / 4);

const quartiles = N5(
  'm3-quartiles',
  'Quartiles et médiane',
  'Donner les quartiles et la médiane d’une série donnée sous forme de tableau d’effectifs ou de diagramme en barres',
  [
    'Le premier **quartile** Q1 laisse un quart des valeurs en dessous ; le troisième quartile Q3 en laisse trois quarts.',
    'Avec N valeurs rangées, Q1 est à la position N ÷ 4 arrondie au-dessus, et Q3 à 3N ÷ 4.',
  ],
  sens(
    'usage',
    'Les quartiles découpent une série en quatre parts égales : on compare des notes ou des tailles d’un coup d’œil.',
    'Donner les quartiles et la médiane d’une série donnée sous forme de tableau d’effectifs ou de diagramme en barres.',
  ),
  (rng, level) => {
    if (level === 1) {
      const vals = serie(rng, 8);
      const q1 = vals[posQuartile(8, 'Q1') - 1] ?? 0;
      return {
        prompt: `Série rangée (8 valeurs) : ${vals.join(' ; ')}. Choisis la valeur de Q1.`,
        ...choice(rng, String(q1), [
          { label: String(vals[4]), why: 'La valeur du milieu, c’est la médiane (50 %).' },
          { label: String(vals[7]), why: 'La plus grande valeur, c’est le maximum, pas Q1.' },
        ]),
        hint: 'Q1 est à la position 8 ÷ 4 = 2e valeur.',
        steps: [
          'Calcule la position : 8 ÷ 4 = 2.',
          'Compte 2 valeurs rangées depuis le début.',
          `Conclus : Q1 = **${q1}**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 2) {
      const vals = serie(rng, 11);
      const med = vals[5] ?? 0;
      return {
        prompt: `Série rangée (11 valeurs) : ${vals.join(' ; ')}. Choisis la médiane.`,
        ...choice(rng, String(med), [
          { label: String(vals[3]), why: '11 ÷ 4 ≈ 3 : c’est proche de Q1, pas de la médiane.' },
          { label: String(vals[8]), why: 'C’est proche de Q3 (75 %), pas de la médiane.' },
        ]),
        hint: 'La médiane partage la série en deux : 5 valeurs de chaque côté.',
        steps: [
          'Compte les valeurs : 11 au total.',
          'Repère la 6e valeur rangée : 5 valeurs de chaque côté.',
          `Conclus : la médiane vaut **${med}**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 3 || level === 4) {
      const n = level === 3 ? rng.pick([8, 12, 20]) : rng.pick([11, 15]);
      const vals = serie(rng, n);
      const which = rng.pick(['Q1', 'Q3'] as const);
      const pos = posQuartile(n, which);
      const v = vals[pos - 1] ?? 0;
      const med = vals[Math.floor(n / 2)] ?? 0;
      const bas = posQuartile(n, which === 'Q1' ? 'Q3' : 'Q1');
      return {
        prompt: `Série rangée (${n} valeurs) : ${vals.join(' ; ')}. Quel est le ${which === 'Q1' ? 'premier' : 'troisième'} quartile ?`,
        answer: num(v),
        traps: traps(r(v), [
          [med, 'Ça, c’est autour de la médiane (50 %).'],
          [vals[bas - 1] ?? 0, 'C’est l’autre quartile.'],
        ]),
        hint: `Position de ${which} : ${which === 'Q1' ? `${n} ÷ 4` : `3 × ${n} ÷ 4`}, arrondie au-dessus.`,
        steps: [
          `Calcule la position : ${which === 'Q1' ? `${n} ÷ 4` : `3 × ${n} ÷ 4`} = ${fmt(r(which === 'Q1' ? n : 3 * n, 4))} → ${pos}e valeur.`,
          `Compte ${pos} valeurs rangées.`,
          `Conclus : ${which} = **${v}**.`,
        ],
        targetSeconds: 50,
      };
    }
    const notes = [8, 10, 12, 14, 16];
    const eff = notes.map(() => rng.int(1, 4));
    const n = eff.reduce((a, b) => a + b, 0);
    const vals = notes.flatMap((note, i) => Array.from({ length: eff[i] ?? 0 }, () => note));
    const pos = posQuartile(n, 'Q1');
    const q1 = vals[pos - 1] ?? 0;
    const med = vals[Math.floor(n / 2)] ?? 0;
    return {
      prompt: `Notes au contrôle (${n} élèves). Quel est le premier quartile Q1 ?`,
      figure: {
        kind: 'table',
        header: true,
        rows: [
          ['Note', ...notes.map(String)],
          ['Effectif', ...eff.map(String)],
        ],
      },
      answer: num(q1),
      traps: traps(r(q1), [
        [med, 'La médiane partage la classe en deux, pas en quatre.'],
        [notes[notes.length - 1] ?? 0, 'La note la plus haute est le maximum.'],
      ]),
      hint: `Déplie le tableau en ${n} notes rangées, puis position ${pos} (${n} ÷ 4 arrondi au-dessus).`,
      steps: [
        `Décompose le tableau en ${n} notes rangées de 8 à 16.`,
        `Calcule la position de Q1 : ${n} ÷ 4 = ${fmt(r(n, 4))} → ${pos}e note.`,
        `Conclus : Q1 = **${q1}**.`,
      ],
      targetSeconds: 60,
    };
  },
);

const interpreter = N5(
  'm3-interpreter-stats',
  'Comprendre une boîte à moustaches',
  'Construire et utiliser des boites à moustache pour représenter les valeurs de position d’une série statistique',
  [
    'Une **boîte à moustaches** montre min, Q1, médiane, Q3 et max d’une série.',
    'La moitié des valeurs se trouvent entre Q1 et Q3 ; un quart en dessous de Q1, un quart au-dessus de Q3.',
  ],
  sens(
    'usage',
    'La boîte à moustaches résume une série en cinq valeurs : on compare deux classes d’un coup d’œil.',
    'Construire et utiliser des boites à moustache pour représenter les valeurs de position d’une série statistique.',
  ),
  (rng, level) => {
    const q1 = rng.int(5, 9);
    const med = q1 + rng.int(1, 3);
    const q3 = med + rng.int(1, 4);
    if (level === 1 || level === 2 || level === 3) {
      const q =
        level === 1
          ? {
              p: `Sur une boîte à moustaches, Q1 = ${q1}. Au moins quel pourcentage des valeurs est inférieur ou égal à Q1 ?`,
              a: '25 %',
              w: ['50 %', '75 %'],
            }
          : level === 2
            ? {
                p: `Sur une boîte à moustaches, la médiane vaut ${med}. Au moins quel pourcentage des valeurs est inférieur ou égal à la médiane ?`,
                a: '50 %',
                w: ['25 %', '75 %'],
              }
            : {
                p: `Sur une boîte à moustaches, Q3 = ${q3}. Au moins quel pourcentage des valeurs est inférieur ou égal à Q3 ?`,
                a: '75 %',
                w: ['25 %', '50 %'],
              };
      return {
        prompt: q.p,
        ...choice(
          rng,
          q.a,
          q.w.map((w) => ({ label: w, why: 'Q1 → 25 %, médiane → 50 %, Q3 → 75 %.' })),
        ),
        hint: 'Les quartiles coupent la série en quatre parts égales.',
        steps: [
          'Compte les parts : un quart sous Q1, la moitié sous la médiane, trois quarts sous Q3.',
          'Repère la valeur demandée dans l’énoncé.',
          `Conclus : **${q.a}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 4) {
      return {
        prompt: `Boîte à moustaches d’une série : min = ${q1 - 3}, Q1 = ${q1}, médiane = ${med}, Q3 = ${q3}, max = ${q3 + 4}. Quel pourcentage des valeurs se trouvent entre Q1 et Q3 ?`,
        ...choice(rng, '50 %', [
          { label: '25 %', why: 'Un quart des valeurs est sous Q1 ; un autre est au-dessus de Q3.' },
          { label: '75 %', why: '75 % des valeurs sont sous Q3, mais pas toutes entre Q1 et Q3.' },
        ]),
        hint: 'La boîte elle-même, entre Q1 et Q3, contient la moitié des valeurs.',
        steps: [
          'Repère Q1 et Q3 sur la boîte.',
          'Compte les quarts entre Q1 et Q3 : deux sur quatre.',
          'Conclus : **50 %**.',
        ],
        targetSeconds: 30,
      };
    }
    const min = q1 - 3;
    const max = q3 + 4;
    const ecart = q3 - q1;
    return {
      prompt: `Boîte à moustaches d’une série de notes : min = ${min}, Q1 = ${q1}, médiane = ${med}, Q3 = ${q3}, max = ${max}. Quel est l’écart interquartile Q3 − Q1 ?`,
      answer: num(ecart),
      traps: traps(r(ecart), [
        [max - min, 'Ça, c’est l’étendue (max − min), pas l’écart interquartile.'],
        [med, 'La médiane est une valeur de position, pas un écart.'],
      ]),
      hint: 'Soustrais Q1 à Q3.',
      steps: [
        `Repère Q3 = ${q3} et Q1 = ${q1}.`,
        `Soustrais : ${q3} − ${q1}.`,
        `Conclus : l’écart interquartile vaut **${ecart}**.`,
      ],
      targetSeconds: 35,
    };
  },
);

export const statistiques = C(
  'm3-statistiques',
  'donnees',
  'Statistiques',
  [effectifsCumules, quartiles, interpreter],
  bossOf(
    [
      S(
        'm3-boss-stats-concours',
        'Problème : la sélection',
        'Comprendre et interpréter des données statistiques',
        ['« Le quart des meilleurs » : ce sont les valeurs au-dessus de Q3.'],
        (rng) => {
          const q3 = rng.int(13, 16);
          const note = q3 + rng.pick([-2, -1, 1, 2]);
          const ok = note >= q3;
          return {
            prompt: `Au concours, Q3 = ${q3}. Le quart des meilleurs (notes ≥ Q3) est sélectionné. Avec ${note}, Jade est-elle sûre d’être sélectionnée ?`,
            ...choice(
              rng,
              ok ? 'Oui' : 'Non',
              [{ label: ok ? 'Non' : 'Oui', why: `Compare ${note} à Q3 = ${q3}.` }],
              true,
            ),
            hint: 'Compare la note à Q3.',
            steps: [`${note} ${ok ? '≥' : '<'} ${q3}.`, `**${ok ? 'Oui' : 'Non'}**.`],
            targetSeconds: 25,
          };
        },
      ),
      S(
        'm3-boss-stats-temperature',
        'Problème : deux villes',
        'Comprendre et interpréter des données statistiques',
        ['L’écart Q3 − Q1 (écart interquartile) mesure la dispersion de la moitié centrale des valeurs.'],
        (rng) => {
          const a1 = rng.int(8, 12);
          const a3 = a1 + rng.int(2, 4);
          const b1 = rng.int(5, 9);
          const b3 = b1 + rng.int(8, 12);
          return {
            prompt: `Ville A : Q1 = ${a1} °C, Q3 = ${a3} °C. Ville B : Q1 = ${b1} °C, Q3 = ${b3} °C. Quelle ville a des températures les plus régulières ?`,
            ...choice(
              rng,
              'La ville A',
              [{ label: 'La ville B', why: `Q3 − Q1 vaut ${b3 - b1} pour B contre ${a3 - a1} pour A.` }],
              true,
            ),
            hint: 'Compare les écarts Q3 − Q1.',
            steps: [
              `A : ${a3} − ${a1} = ${a3 - a1}. B : ${b3} − ${b1} = ${b3 - b1}.`,
              'Le plus petit écart : **la ville A**.',
            ],
            targetSeconds: 35,
          };
        },
      ),
    ],
    [
      S(
        'm3-boss-stats-piege',
        'Piège : la médiane et la moyenne',
        'Comprendre et interpréter des données statistiques',
        ['La médiane n’est pas forcément proche de la moyenne : une valeur extrême tire la moyenne.'],
        (rng) => {
          const base = rng.int(10, 14);
          const vals = [base, base, base + 1, base + 1, base + 40];
          const mean = r(
            vals.reduce((a, b) => a + b, 0),
            5,
          );
          return {
            prompt: `Série : ${vals.join(' ; ')}. Quelle est la médiane ?`,
            answer: num(base + 1),
            traps: traps(r(base + 1), [[mean, 'Ça, c’est la moyenne, tirée vers le haut par la valeur extrême.']]),
            hint: 'La valeur du milieu, une fois rangées.',
            steps: [
              'Les valeurs sont déjà rangées : la 3e est au milieu.',
              `Médiane : **${base + 1}** (la moyenne vaut ${fmt(mean)}).`,
            ],
            targetSeconds: 25,
          };
        },
      ),
    ],
  ),
);
