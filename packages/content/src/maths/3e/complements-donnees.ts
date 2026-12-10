import { choice, distinct, num, traps } from '../../build.ts';
import { dec, fmt, r } from '../../rational.ts';
import { N, sens } from './complements-outils.ts';

/**
 * Notions ajoutées par l’audit de la 3e (ma-3e-audit), domaine « données et probabilités » :
 * objectifs du programme du cycle 4 en vigueur absents des chapitres existants, en 5 niveaux.
 */

/* ——— Statistiques avec un tableur ——— */

const tableurStats = N(
  'm3-tableur-stats',
  'Statistiques avec un tableur',
  'Utiliser le tableur pour calculer une moyenne, une médiane et l’étendue d’une série statistique',
  [
    'Le **tableur** calcule tout seul quand on lui donne la plage de cellules.',
    'Moyenne : =MOYENNE(plage) ; médiane : =MEDIANE(plage) ; étendue : =MAX(plage) − MIN(plage).',
  ],
  sens(
    'usage',
    'Tu fais calculer moyenne et médiane sur des centaines de notes en deux clics.',
    'Utiliser le tableur pour calculer une moyenne, une médiane et l’étendue d’une série statistique',
  ),
  (rng, level) => {
    if (level === 1) {
      return {
        prompt: `Dans un tableur, les notes sont dans les cellules A1 à A8. Quelle formule renvoie la moyenne ? Choisis.`,
        ...choice(rng, '=MOYENNE(A1:A8)', [
          { label: '=SOMME(A1:A8)', why: 'SOMME fait le total : la moyenne se calcule avec MOYENNE.' },
          { label: '=MAX(A1:A8)', why: 'MAX renvoie la plus grande note, pas la moyenne.' },
          { label: '=NB(A1:A8)', why: 'NB compte les cellules : ce n’est pas une moyenne.' },
        ]),
        hint: 'Cherche la fonction dont le nom ressemble à « moyenne ».',
        steps: [
          'Repère la plage de cellules A1:A8.',
          'Choisis la fonction MOYENNE avec cette plage.',
          'Conclus : la formule est **=MOYENNE(A1:A8)**.',
        ],
        targetSeconds: 30,
      };
    }
    if (level === 2) {
      return {
        prompt: `Quelle formule renvoie la médiane des cellules B2 à B9 ? Choisis.`,
        ...choice(rng, '=MEDIANE(B2:B9)', [
          { label: '=MOYENNE(B2:B9)', why: 'La moyenne et la médiane sont deux indicateurs différents.' },
          { label: '=MIN(B2:B9)', why: 'MIN renvoie la plus petite valeur.' },
          { label: '=ETENDUE(B2:B9)', why: 'Il n’existe pas de fonction ETENDUE : on fait MAX − MIN.' },
        ]),
        hint: 'La médiane est la valeur du milieu, pas la moyenne.',
        steps: [
          'Repère la plage B2:B9.',
          'Choisis la fonction MEDIANE avec cette plage.',
          'Conclus : la formule est **=MEDIANE(B2:B9)**.',
        ],
        targetSeconds: 35,
      };
    }
    if (level === 3) {
      const m = rng.int(10, 14);
      let notes: number[] = [];
      for (let guard = 0; guard < 200 && notes.length < 5; guard++) {
        const four = [rng.int(6, 20), rng.int(6, 20), rng.int(6, 20), rng.int(6, 20)];
        const last = 5 * m - four.reduce((s, v) => s + v, 0);
        if (last >= 6 && last <= 20) notes = [...four, last];
      }
      if (notes.length < 5) notes = [8, 12, 10, 14, 5 * m - 44];
      const sum = notes.reduce((s, v) => s + v, 0);
      return {
        prompt: `Voici cinq notes : ${notes.join(', ')}. Calcule la moyenne.`,
        figure: { kind: 'table', header: true, rows: [['note', ...notes.map(String)]] },
        answer: num(m),
        traps: traps(r(m), [
          [r(Math.max(...notes)), 'C’est la plus grande note, pas la moyenne.'],
          [r(Math.min(...notes)), 'C’est la plus petite note, pas la moyenne.'],
        ]),
        hint: 'Additionne les cinq notes, puis divise par 5.',
        steps: [
          `Additionne : ${notes.join(' + ')} = ${sum}.`,
          `Divise par 5 : ${sum} ÷ 5 = ${m}.`,
          `Conclus : la moyenne est **${m}**.`,
        ],
        targetSeconds: 45,
      };
    }
    if (level === 4) {
      const notes = distinct(rng, 5, () => rng.int(5, 20));
      const etendue = Math.max(...notes) - Math.min(...notes);
      const sum = notes.reduce((s, v) => s + v, 0);
      return {
        prompt: `Voici une série de notes : ${notes.join(', ')}. Calcule l’étendue.`,
        figure: { kind: 'table', header: true, rows: [['note', ...notes.map(String)]] },
        answer: num(etendue),
        traps: traps(r(etendue), [
          [r(Math.max(...notes)), 'L’étendue se calcule : c’est max − min, pas max.'],
          [r(Math.round(sum / 5)), 'C’est la moyenne (approchée), pas l’étendue.'],
        ]),
        hint: 'L’étendue, c’est l’écart entre la plus grande et la plus petite valeur.',
        steps: [
          `Repère la plus grande note : ${Math.max(...notes)}.`,
          `Repère la plus petite : ${Math.min(...notes)}.`,
          `Soustrais : ${Math.max(...notes)} − ${Math.min(...notes)}. Conclus : l’étendue est **${etendue}**.`,
        ],
        targetSeconds: 50,
      };
    }
    const notes = distinct(rng, 6, () => rng.int(5, 20)).sort((a, b) => a - b);
    const mid1 = notes[2] ?? 10;
    const mid2 = notes[3] ?? 11;
    const medR = dec(Math.round(((mid1 + mid2) / 2) * 10), 1);
    return {
      prompt: `Voici six notes : ${notes.join(', ')}. Calcule la médiane.`,
      figure: { kind: 'table', header: true, rows: [['note', ...notes.map(String)]] },
      answer: num(medR),
      traps: traps(medR, [
        [r(mid1), 'Avec 6 valeurs, la médiane est la moyenne des 3e et 4e valeurs.'],
        [r(mid2), 'Idem : on fait la moyenne des deux valeurs du milieu.'],
      ]),
      hint: 'Trie la série, puis prends les deux valeurs du milieu.',
      steps: [
        `Trie la série : ${notes.join(', ')}.`,
        `Prends les 3e et 4e valeurs : ${mid1} et ${mid2}.`,
        `Fais la moyenne : (${mid1} + ${mid2}) ÷ 2. Conclus : la médiane est **${fmt(medR)}**.`,
      ],
      targetSeconds: 60,
    };
  },
);

export const COMPLEMENTS_DONNEES = { statistiques: [tableurStats] };
