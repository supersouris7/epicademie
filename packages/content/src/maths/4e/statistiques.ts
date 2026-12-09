import { choice, distinct, num, traps } from '../../build.ts';
import { fmt, isDecimal, r, sub, cmp, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, SensType, Skill } from '../../types.ts';
import { bossOf, NAMES, sgn } from '../kit.ts';
import { S, C } from './commun.ts';

/**
 * Lot ma-4e-n05 : chapitre Statistiques porté à 5 niveaux.
 * Chaque citation reprend mot pour mot le programme de mathématiques du cycle 4 (BO n°10 du 5 mars 2026).
 */
const PROGRAMME = 'maths-cycle4-2026';

const sens = (type: SensType, text: string, citation: string): Sens => ({ type, text, source: PROGRAMME, citation });

/** Notion à 5 niveaux (version 2) : objectif officiel, source du registre et sens. */
function notion(
  id: string,
  title: string,
  officialObjective: string,
  memo: readonly Rich[],
  why: readonly Sens[],
  generate: (rng: Rng, level: Level) => QuestionDraft,
  options: { readonly advice?: 'calculatrice' } = {},
): Skill {
  const s = S(id, title, officialObjective, memo, generate, options);
  return { ...s, levels: 5, version: 2, sens: why, lesson: { ...s.lesson, sources: [PROGRAMME] } };
}

/** Moyenne pondérée de `vals` pondérées par `eff`, en imposant une écriture décimale à 2 chiffres max. */
function weightedMean(vals: readonly number[], eff: readonly number[]): { mean: Rational; sum: number; total: number } {
  const total = eff.reduce((a, b) => a + b, 0);
  const sum = vals.reduce((s, v, i) => s + v * (eff[i] ?? 0), 0);
  return { mean: r(sum, total), sum, total };
}

const estDecimale = (x: Rational) => isDecimal(x) && (fmt(x).split(',')[1]?.length ?? 0) <= 2;

// ——— Statistiques ———

const moyennePonderee = notion(
  'm4-moyenne-ponderee',
  'Moyenne pondérée',
  'Calculer une moyenne pondérée dans le cas d’une série discrète de petits effectifs présentée sous forme de données brutes, d’un tableau ou d’un diagramme en barres',
  [
    'La **moyenne pondérée** tient compte de l’**effectif** de chaque valeur.',
    'Multiplie chaque valeur par son effectif, additionne, puis divise par l’**effectif total**.',
    'Exemple : 3 notes de 12 et 1 note de 16 donnent (3 × 12 + 16) ÷ 4 = 13.',
  ],
  [
    sens(
      'usage',
      'La moyenne pondérée résume des données réelles pour dégager des informations pertinentes.',
      'analyser et à comparer, en particulier pour dégager des informations pertinentes',
    ),
  ],
  (rng, level): QuestionDraft => {
    if (level === 1) {
      for (;;) {
        const a = rng.int(8, 14);
        const b = a + rng.int(2, 6);
        const ea = rng.int(1, 3);
        const eb = ea + rng.int(1, 3);
        const { mean } = weightedMean([a, b], [ea, eb]);
        if (!estDecimale(mean)) continue;
        return {
          prompt: 'Voici le tableau des notes d’un contrôle. Choisis la moyenne de la classe.',
          figure: {
            kind: 'table',
            header: true,
            rows: [
              ['Note', String(a), String(b)],
              ['Effectif', String(ea), String(eb)],
            ],
          },
          ...choice(rng, fmt(mean), [
            {
              label: fmt(r(a + b, 2)),
              why: 'Les deux notes n’ont pas le même effectif : ce n’est pas la moyenne simple.',
            },
            {
              label: String(a),
              why: 'Chaque note compte selon son effectif : la moyenne est plus grande que la plus petite note.',
            },
          ]),
          hint: 'Multiplie chaque note par son effectif avant de diviser.',
          steps: [
            `Multiplie : ${a} × ${ea} et ${b} × ${eb}.`,
            `Additionne, puis divise par l’effectif total ${ea + eb}.`,
            `Choisis **${fmt(mean)}**.`,
          ],
          targetSeconds: 30,
        };
      }
    }
    if (level === 2) {
      for (;;) {
        const vals = distinct(rng, 3, () => rng.int(6, 18)).sort((a, b) => a - b);
        const sumVals = vals.reduce((s, v) => s + v, 0);
        if (sumVals % 3 !== 0) continue;
        const eff = vals.map(() => rng.int(1, 5));
        const { mean, sum, total } = weightedMean(vals, eff);
        const simple = r(sumVals, 3);
        if (!estDecimale(mean)) continue;
        if (mean.n * simple.d === simple.n * mean.d) continue;
        return {
          prompt: 'Voici le tableau des notes d’un contrôle. Choisis la moyenne pondérée de la classe.',
          figure: {
            kind: 'table',
            header: true,
            rows: [
              ['Note', ...vals.map(String)],
              ['Effectif', ...eff.map(String)],
            ],
          },
          ...choice(rng, fmt(mean), [
            { label: fmt(simple), why: 'Ce tableau a des effectifs différents : ce n’est pas la moyenne simple.' },
            {
              label: String(vals[2] ?? 0),
              why: 'La moyenne tient compte de toutes les notes, pas seulement de la plus grande.',
            },
            { label: String(sum), why: 'Il ne faut pas oublier de diviser par l’effectif total.' },
          ]),
          hint: 'Somme des (note × effectif), divisée par l’effectif total.',
          steps: [
            `Multiplie chaque note par son effectif : ${vals.map((v, i) => `${v} × ${eff[i]}`).join(' + ')}.`,
            `Divise par l’effectif total : ${total}.`,
            `Choisis **${fmt(mean)}**.`,
          ],
          targetSeconds: 40,
        };
      }
    }
    if (level === 3) {
      const vals = distinct(rng, 3, () => rng.int(8, 18)).sort((a, b) => a - b);
      for (;;) {
        const eff = vals.map(() => rng.int(1, 6));
        const { mean, sum, total } = weightedMean(vals, eff);
        if (!estDecimale(mean)) continue;
        return {
          prompt: 'Voici les notes d’un contrôle. Écris la moyenne de la classe.',
          figure: {
            kind: 'table',
            header: true,
            rows: [
              ['Note', ...vals.map(String)],
              ['Effectif', ...eff.map(String)],
            ],
          },
          answer: num(mean),
          traps: traps(mean, [
            [
              r(
                vals.reduce((s, v) => s + v, 0),
                3,
              ),
              'Les effectifs sont différents : ce n’est pas la moyenne simple.',
            ],
            [sum, 'Il faut encore diviser par l’effectif total.'],
          ]),
          hint: 'Multiplie chaque note par son effectif, additionne, puis divise par l’effectif total.',
          steps: [
            `Calcule la somme pondérée : ${vals.map((v, i) => `${v} × ${eff[i]}`).join(' + ')} = ${sum}, sur ${total} notes.`,
            `Divise : ${sum} ÷ ${total}.`,
            `Écris **${fmt(mean)}**.`,
          ],
          targetSeconds: 60,
        };
      }
    }
    if (level === 4) {
      const vals = distinct(rng, 3, () => rng.int(7, 19)).sort((a, b) => a - b);
      for (;;) {
        const eff = vals.map(() => rng.int(1, 4));
        const total = eff.reduce((a, b) => a + b, 0);
        if (total < 6 || total > 12) continue;
        const { mean, sum } = weightedMean(vals, eff);
        if (!estDecimale(mean)) continue;
        const brut = rng.shuffle(vals.flatMap((v, i) => Array.from({ length: eff[i] ?? 0 }, () => v)));
        return {
          prompt: `Voici les notes de ${rng.pick(NAMES)} à ${total} contrôles : ${brut.join(', ')}. Écris sa moyenne.`,
          answer: num(mean),
          traps: traps(mean, [
            [
              r(
                vals.reduce((s, v) => s + v, 0),
                3,
              ),
              'Certaines notes reviennent plusieurs fois : compte chaque occurrence.',
            ],
            [sum, 'Il faut diviser la somme par le nombre de notes.'],
          ]),
          hint: 'Compte combien de fois chaque note revient, puis applique la moyenne pondérée.',
          steps: [
            `Compte les effectifs : ${vals.map((v, i) => `${v} revient ${eff[i]} fois`).join(' ; ')}.`,
            `Calcule la somme : ${vals.map((v, i) => `${v} × ${eff[i]}`).join(' + ')} = ${sum}, sur ${total} notes.`,
            `Écris **${fmt(mean)}**.`,
          ],
          targetSeconds: 70,
        };
      }
    }
    const vals = distinct(rng, 4, () => rng.int(5, 20)).sort((a, b) => a - b);
    for (;;) {
      const eff = vals.map(() => rng.int(1, 5));
      const { mean } = weightedMean(vals, eff);
      if (!estDecimale(mean)) continue;
      return {
        prompt: 'Voici le diagramme en barres des notes d’un contrôle. Écris la moyenne de la classe.',
        figure: {
          kind: 'bars',
          title: 'Notes du contrôle (nombre d’élèves)',
          bars: vals.map((v, i) => ({ label: String(v), value: eff[i] ?? 0 })),
        },
        answer: num(mean),
        traps: traps(mean, [
          [
            r(
              vals.reduce((s, v) => s + v, 0),
              4,
            ),
            'La hauteur de chaque barre est un effectif : ce n’est pas la moyenne simple.',
          ],
          [Math.max(...vals), 'La moyenne tient compte des effectifs de toutes les notes.'],
        ]),
        hint: 'La hauteur de chaque barre dit combien d’élèves ont eu cette note.',
        steps: [
          `Lis les effectifs : ${vals.map((v, i) => `${v} → ${eff[i]}`).join(' ; ')}.`,
          `Multiplie chaque note par son effectif, additionne, divise par l’effectif total.`,
          `Écris **${fmt(mean)}**.`,
        ],
        targetSeconds: 80,
      };
    }
  },
  { advice: 'calculatrice' },
);

const mediane = notion(
  'm4-mediane',
  'Médiane d’une série',
  'Déterminer une médiane et l’interpréter dans le cas d’une série de petit effectif présentée sous forme de données brutes',
  [
    'On range les valeurs de la **série statistique** dans l’ordre croissant. La **médiane** est la valeur du milieu : autant de valeurs en dessous qu’au-dessus.',
    'Avec un nombre pair de valeurs, la médiane est la moyenne des deux valeurs du milieu.',
  ],
  [
    sens(
      'usage',
      'La médiane décrit le milieu d’une série de données, comme un salaire typique.',
      'Déterminer une médiane et l’interpréter dans le cas d’une série de petit effectif présentée sous forme de données brutes.',
    ),
  ],
  (rng, level): QuestionDraft => {
    const n = level === 1 ? 5 : level === 2 ? 7 : level === 3 ? 6 : level === 4 ? 8 : 11;
    const max = level >= 4 ? 40 : 30;
    const vals = Array.from({ length: n }, () => rng.int(1, max));
    const sorted = [...vals].sort((a, b) => a - b);
    const med = n % 2 === 1 ? r(sorted[(n - 1) / 2] ?? 0) : r((sorted[n / 2 - 1] ?? 0) + (sorted[n / 2] ?? 0), 2);
    const contexte =
      level === 4
        ? `Voici les durées des appels de ${rng.pick(NAMES)} (en minutes) :`
        : level === 5
          ? 'Voici les températures relevées pendant 11 jours (°C) :'
          : 'Voici une série de valeurs :';
    return {
      prompt: `${contexte} ${vals.join(' ; ')}. Écris la médiane.`,
      answer: num(med),
      traps: traps(med, [
        [vals[Math.floor(n / 2)] ?? 0, 'Il faut d’abord ranger les valeurs dans l’ordre croissant.'],
        [
          r(
            vals.reduce((s, v) => s + v, 0),
            n,
          ),
          'La médiane n’est pas la moyenne de la série.',
        ],
        ...(n % 2 === 0
          ? [[sorted[n / 2 - 1] ?? 0, 'Avec un nombre pair, prends la moyenne des deux valeurs du milieu.'] as const]
          : []),
      ]),
      hint: 'Range les valeurs dans l’ordre croissant, puis prends celle du milieu.',
      steps: [
        `Range dans l’ordre croissant : ${sorted.join(' ; ')}.`,
        n % 2 === 1
          ? `Prends la valeur du milieu : la ${(n + 1) / 2}e.`
          : `Prends les deux valeurs du milieu (${sorted[n / 2 - 1]} et ${sorted[n / 2]}) et fais leur moyenne.`,
        `Écris **${fmt(med)}**.`,
      ],
      targetSeconds: level >= 4 ? 70 : 40,
    };
  },
);

const etendue = notion(
  'm4-etendue',
  'Étendue d’une série',
  'Calculer et interpréter l’étendue d’une série présentée sous forme de données brutes, d’un tableau, d’un diagramme en barres, d’un diagramme circulaire',
  [
    'L’**étendue** d’une **série statistique** est un écart : plus grande valeur − plus petite valeur.',
    'Elle dit si les valeurs sont serrées ou très écartées les unes des autres.',
  ],
  [
    sens(
      'histoire',
      'Willem Kersseboom a publié au XVIIIe siècle les premiers Essais d’arithmétique politique.',
      'Le premier traité des Essais d’arithmétique politique de Willem Kersseboom (XVIIIe s.).',
    ),
  ],
  (rng, level): QuestionDraft => {
    if (level === 1) {
      const vals = distinct(rng, 4, () => rng.int(2, 20));
      const max = Math.max(...vals);
      const min = Math.min(...vals);
      return {
        prompt: `Longueurs de quatre sauts (en m) : ${vals.join(' ; ')}. Choisis l’étendue.`,
        ...choice(rng, `${max - min} m`, [
          { label: `${max} m`, why: 'L’étendue est un écart : plus grande valeur − plus petite valeur.' },
          { label: `${min} m`, why: 'L’étendue n’est pas la plus petite valeur.' },
        ]),
        hint: 'Soustrais la plus petite longueur à la plus grande.',
        steps: [
          `Repère la plus grande valeur : ${max}.`,
          `Repère la plus petite : ${min}.`,
          `Choisis **${max - min} m**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 2) {
      const vals = distinct(rng, 6, () => rng.int(2, 30));
      const max = Math.max(...vals);
      const min = Math.min(...vals);
      return {
        prompt: `Scores de six parties : ${vals.join(' ; ')}. Écris l’étendue.`,
        answer: num(max - min),
        traps: traps(r(max - min), [
          [max, 'L’étendue est un écart, pas la plus grande valeur.'],
          [max + min, 'C’est une soustraction, pas une addition.'],
        ]),
        hint: 'Plus grande valeur − plus petite valeur.',
        steps: [
          `Repère la plus grande valeur (${max}) et la plus petite (${min}).`,
          `Soustrais : ${max} − ${min}.`,
          `Écris **${max - min}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const vals = distinct(rng, 6, () => rng.int(-5, 35));
      const max = Math.max(...vals);
      const min = Math.min(...vals);
      return {
        prompt: `Températures relevées (°C) : ${vals.map(sgn).join(' ; ')}. Écris l’étendue.`,
        answer: num(max - min, '°C'),
        traps: traps(r(max - min), [
          [max, 'L’étendue est un écart : plus grande − plus petite.'],
          [max + min, 'Attention au signe de la plus petite valeur.'],
        ]),
        hint: 'Plus grande valeur − plus petite valeur (attention aux négatifs).',
        steps: [
          `Repère la plus grande (${sgn(max)}) et la plus petite (${sgn(min)}).`,
          `Soustrais : ${sgn(max)} − ${min < 0 ? `(${sgn(min)})` : min}.`,
          `Écris **${max - min} °C**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 4) {
      const vals = distinct(rng, 4, () => rng.int(4, 20)).sort((a, b) => a - b);
      const eff = vals.map(() => rng.int(1, 5));
      const max = vals[vals.length - 1] ?? 0;
      const min = vals[0] ?? 0;
      const { mean } = weightedMean(vals, eff);
      return {
        prompt: 'Voici le tableau des notes d’un contrôle. Écris l’étendue des notes.',
        figure: {
          kind: 'table',
          header: true,
          rows: [
            ['Note', ...vals.map(String)],
            ['Effectif', ...eff.map(String)],
          ],
        },
        answer: num(max - min),
        traps: traps(r(max - min), [
          [max, 'L’étendue est un écart entre la plus grande et la plus petite note.'],
          [mean, 'Les effectifs ne servent pas pour l’étendue : ce n’est pas une moyenne.'],
        ]),
        hint: 'L’étendue ne dépend que de la plus grande et de la plus petite valeur.',
        steps: [
          `Lis la ligne « Note » : plus grande ${max}, plus petite ${min}.`,
          `Soustrais : ${max} − ${min}.`,
          `Écris **${max - min}**.`,
        ],
        targetSeconds: 40,
      };
    }
    const vals = distinct(rng, 10, () => rng.int(-8, 38));
    const max = Math.max(...vals);
    const min = Math.min(...vals);
    return {
      prompt: `Quantités de pluie tombées en mm sur 10 jours : ${vals.map(sgn).join(' ; ')}. Écris l’étendue.`,
      answer: num(max - min, 'mm'),
      traps: traps(r(max - min), [
        [max, 'L’étendue est un écart : plus grande − plus petite.'],
        [max + min, 'Avec une valeur négative, la soustraction agrandit l’écart.'],
      ]),
      hint: 'Plus grande valeur − plus petite valeur, en faisant attention aux signes.',
      steps: [
        `Repère la plus grande (${sgn(max)}) et la plus petite (${sgn(min)}).`,
        `Soustrais : ${sgn(max)} − ${min < 0 ? `(${sgn(min)})` : min}.`,
        `Écris **${max - min} mm**.`,
      ],
      targetSeconds: 60,
    };
  },
);

const valeurExtreme = notion(
  'm4-valeur-extreme',
  'Moyenne, médiane et valeur extrême',
  'Comprendre l’évolution de la médiane et de la moyenne quand on ajoute une valeur extrême',
  [
    'Une **valeur extrême** très grande fait beaucoup monter la **moyenne**, car la moyenne additionne toutes les valeurs.',
    'La **médiane** bouge à peine : elle ne dépend que du rang des valeurs dans la série.',
  ],
  [
    sens(
      'usage',
      'Savoir qu’une valeur extrême fausse la moyenne évite de mauvaises décisions.',
      'de les éclairer pour prendre des décisions et de les mettre en garde sur des manipulations par des présentations trompeuses',
    ),
  ],
  (rng, level): QuestionDraft => {
    if (level === 1) {
      const n = rng.int(7, 12);
      return {
        prompt: `Dans une rue, ${n} familles ont des salaires proches, et un milliardaire emménage. Quel indicateur change beaucoup ?`,
        ...choice(rng, 'La moyenne', [
          {
            label: 'La médiane',
            why: 'La médiane dépend du rang des valeurs : une seule valeur énorme la bouge à peine.',
          },
          { label: 'Aucun des deux', why: 'La moyenne additionne toutes les valeurs : elle grimpe beaucoup.' },
        ]),
        hint: 'Quel indicateur utilise la somme de toutes les valeurs ?',
        steps: [
          'Cherche l’indicateur qui additionne toutes les valeurs.',
          'Regarde : une valeur énorme fait grimper la moyenne.',
          'Remarque : la médiane bouge à peine, c’est **la moyenne** qui change beaucoup.',
        ],
        targetSeconds: 25,
      };
    }
    if (level === 2) {
      for (;;) {
        const avant = distinct(rng, 4, () => rng.int(6, 16)).sort((a, b) => a - b);
        const ajout = rng.int(18, 30);
        const apres = [...avant, ajout];
        const moyA = r(
          avant.reduce((s, v) => s + v, 0),
          4,
        );
        const moyB = r(
          apres.reduce((s, v) => s + v, 0),
          5,
        );
        const medA = r((avant[1] ?? 0) + (avant[2] ?? 0), 2);
        const sorted = [...apres].sort((a, b) => a - b);
        const medB = r(sorted[2] ?? 0);
        const gainMoy = sub(moyB, moyA);
        const gainMed = sub(medB, medA);
        if (cmp(gainMoy, gainMed) <= 0) continue;
        return {
          prompt: `Notes d’une classe : ${avant.join(', ')}. Un nouvel élève a ${ajout}. Que deviennent les indicateurs ?`,
          ...choice(rng, 'La moyenne augmente beaucoup, la médiane un peu', [
            {
              label: 'La médiane augmente plus que la moyenne',
              why: `Moyenne : de ${fmt(moyA)} à ${fmt(moyB)}. Médiane : de ${fmt(medA)} à ${fmt(medB)}.`,
            },
            {
              label: 'Les deux augmentent exactement de la même quantité',
              why: `Moyenne : +${fmt(gainMoy)}. Médiane : +${fmt(gainMed)}.`,
            },
            {
              label: 'Aucun indicateur ne change',
              why: `La moyenne additionne la note ${ajout} : elle augmente forcément.`,
            },
          ]),
          hint: 'Calcule la moyenne et la médiane avant, puis après l’arrivée de la nouvelle note.',
          steps: [
            `Calcule avant (moyenne ${fmt(moyA)}, médiane ${fmt(medA)}), puis après (moyenne ${fmt(moyB)}, médiane ${fmt(medB)}).`,
            `Compare les augmentations : la moyenne gagne ${fmt(gainMoy)}, la médiane ${fmt(gainMed)}.`,
            'Choisis **la moyenne augmente beaucoup, la médiane un peu**.',
          ],
          targetSeconds: 50,
        };
      }
    }
    if (level === 3) {
      const avant = distinct(rng, 4, () => rng.int(3, 12)).sort((a, b) => a - b);
      const ajout = rng.int(60, 120);
      const moyA = r(
        avant.reduce((s, v) => s + v, 0),
        4,
      );
      const moyB = r(
        [...avant, ajout].reduce((s, v) => s + v, 0),
        avant.length + 1,
      );
      const gain = sub(moyB, moyA);
      return {
        prompt: `Série : ${avant.join(', ')}. On ajoute la valeur ${ajout}. De combien la moyenne augmente-t-elle ?`,
        answer: num(gain),
        traps: traps(gain, [
          [r(ajout, avant.length + 1), 'La valeur ajoutée est répartie sur toutes les valeurs : divise par 5.'],
          [ajout, 'La moyenne n’augmente pas de la valeur entière : elle est divisée par le nombre de valeurs.'],
        ]),
        hint: 'Calcule la moyenne avant, puis après, et fais la différence.',
        steps: [
          `Calcule la moyenne avant ((${avant.join(' + ')}) ÷ 4 = ${fmt(moyA)}), puis après (+${ajout}, ÷ 5 = ${fmt(moyB)}).`,
          `Soustrais : ${fmt(moyB)} − ${fmt(moyA)}.`,
          `Écris **${fmt(gain)}**.`,
        ],
        targetSeconds: 60,
      };
    }
    if (level === 4) {
      const avant = distinct(rng, 5, () => rng.int(3, 15)).sort((a, b) => a - b);
      const ajout = rng.int(40, 90);
      const apres = [...avant, ajout];
      const sorted = [...apres].sort((a, b) => a - b);
      const med = r((sorted[2] ?? 0) + (sorted[3] ?? 0), 2);
      const ancienne = r(avant[2] ?? 0);
      return {
        prompt: `Série : ${avant.join(', ')}. On ajoute la valeur extrême ${ajout}. Écris la nouvelle médiane.`,
        answer: num(med),
        traps: traps(med, [
          [ancienne, 'Avec 6 valeurs, la médiane est la moyenne des 3e et 4e valeurs rangées.'],
          [ajout, 'La valeur extrême ne devient pas la médiane.'],
        ]),
        hint: 'Range les 6 valeurs, puis prends la moyenne des deux du milieu.',
        steps: [
          `Range les 6 valeurs : ${sorted.join(' ; ')}.`,
          `Prends les deux valeurs du milieu : ${sorted[2]} et ${sorted[3]}.`,
          `Écris **${fmt(med)}**.`,
        ],
        targetSeconds: 60,
      };
    }
    const salaires = distinct(rng, 4, () => rng.int(15, 25) * 100).sort((a, b) => a - b);
    const patron = rng.int(16, 30) * 500;
    const moy = r(salaires.reduce((s, v) => s + v, 0) + patron, 5);
    return {
      prompt: `Salaires de 4 employés : ${salaires.join(' ; ')} €. Le patron ajoute son salaire de ${patron} €. Écris la nouvelle moyenne.`,
      answer: num(moy, '€'),
      traps: traps(moy, [
        [
          r(
            salaires.reduce((s, v) => s + v, 0),
            4,
          ),
          'C’est l’ancienne moyenne, sans le salaire du patron.',
        ],
        [
          r((salaires[1] ?? 0) + (salaires[2] ?? 0), 2),
          'C’est la médiane : la moyenne, elle, additionne le salaire du patron.',
        ],
      ]),
      hint: 'Additionne les 5 salaires, puis divise par 5.',
      steps: [
        `Calcule la somme : ${salaires.join(' + ')} + ${patron} = ${salaires.reduce((s, v) => s + v, 0) + patron}.`,
        'Divise par 5.',
        `Écris **${fmt(moy)} €**.`,
      ],
      targetSeconds: 70,
    };
  },
);

export const statistiques = C(
  'm4-statistiques',
  'donnees',
  'Statistiques',
  [moyennePonderee, mediane, etendue, valeurExtreme],
  bossOf(
    [
      S(
        'm4-boss-stats-note',
        'Problème : la note manquante',
        'Résoudre des problèmes faisant intervenir les différents indicateurs',
        ['Pour avoir 12 de moyenne sur 4 notes, il faut 4 × 12 = 48 points en tout.'],
        (rng) => {
          const target = rng.int(11, 14);
          let notes: number[] = [];
          let need = -1;
          while (need < 0 || need > 20) {
            notes = Array.from({ length: 3 }, () => rng.int(8, 17));
            need = target * 4 - notes.reduce((x, y) => x + y, 0);
          }
          return {
            prompt: `${rng.pick(NAMES)} a eu ${notes.join(', ')} aux trois premiers contrôles. Quelle note doit-il avoir au 4e pour avoir exactement ${target} de moyenne ?`,
            answer: num(need),
            traps: traps(r(need), [[target, 'Il faut compenser les autres notes : calcule le total nécessaire.']]),
            hint: `Pour ${target} de moyenne sur 4 notes, il faut ${target} × 4 points en tout.`,
            steps: [
              `Total nécessaire : ${target} × 4 = ${target * 4}. Déjà : ${notes.reduce((a, b) => a + b, 0)}.`,
              `Note manquante : ${target * 4} − ${notes.reduce((a, b) => a + b, 0)} = **${need}**.`,
            ],
            targetSeconds: 60,
          };
        },
      ),
      S(
        'm4-boss-stats-comparer',
        'Problème : deux équipes',
        'Résoudre des problèmes de comparaison de séries statistiques',
        ['Deux séries de même moyenne peuvent être très différentes : l’étendue dit laquelle est la plus régulière.'],
        (rng) => {
          const m = rng.int(10, 14);
          const a = [m - 1, m, m + 1];
          const d = rng.int(4, 6);
          const b = [m - d, m, m + d];
          return {
            prompt: `Équipe A : scores ${a.join(', ')}. Équipe B : ${b.join(', ')}. Même moyenne. Quelle équipe est la plus régulière ?`,
            ...choice(
              rng,
              'L’équipe A',
              [{ label: 'L’équipe B', why: `Étendue de B : ${2 * d}, bien plus grande que celle de A (2).` }],
              true,
            ),
            hint: 'Compare les étendues.',
            steps: [
              `Étendue A : ${a[2]} − ${a[0]} = 2. Étendue B : ${b[2]} − ${b[0]} = ${2 * d}.`,
              'La plus petite étendue est la plus régulière : **l’équipe A**.',
            ],
            targetSeconds: 40,
          };
        },
      ),
    ],
    [
      S(
        'm4-boss-stats-piege',
        'Piège : la médiane sans ranger',
        'Déterminer une médiane et l’interpréter dans le cas d’une série de petit effectif présentée sous forme de données brutes',
        ['La médiane n’est pas la valeur écrite au milieu de la liste : il faut d’abord ranger.'],
        (rng) => {
          const vals = distinct(rng, 5, () => rng.int(1, 20));
          const sorted = [...vals].sort((a, b) => a - b);
          const med = sorted[2] ?? 0;
          if (vals[2] === med) {
            const tmp = vals[0] ?? 0;
            vals[0] = med;
            vals[2] = tmp;
          }
          return {
            prompt: `Quelle est la médiane de : ${vals.join(' ; ')} ?`,
            answer: num(med),
            traps: traps(r(med), [[vals[2] ?? 0, 'Il faut d’abord ranger les valeurs dans l’ordre.']]),
            hint: 'Range d’abord les valeurs.',
            steps: [`Rangées : ${sorted.join(' ; ')}.`, `Au milieu : **${med}**.`],
            targetSeconds: 30,
          };
        },
      ),
    ],
  ),
);
