import { choice, fraction, num, traps } from '../../build.ts';
import { dec, fmt, frac, mul, r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Chapter, Figure, QuestionDraft } from '../../types.ts';
import { sens } from './audit.ts';
import { notion, numberChoice, split } from './n07Outils.ts';

/* ───────────────────────── Statistiques ───────────────────────── */

const at = <T>(list: readonly T[], i: number): T => {
  const item = list[i];
  if (item === undefined) throw new RangeError(`Élément ${i} absent`);
  return item;
};

/* ——— Effectifs et fréquences ——— */

const POLLS = [
  {
    ask: 'On interroge les élèves d’une classe sur leur sport préféré.',
    head: 'Sport',
    cats: ['Foot', 'Basket', 'Danse', 'Natation', 'Judo', 'Tennis'],
  },
  {
    ask: 'On interroge les élèves d’un collège sur leur moyen de transport.',
    head: 'Transport',
    cats: ['Bus', 'Vélo', 'Marche', 'Voiture', 'Trottinette', 'Train'],
  },
  {
    ask: 'On interroge les élèves d’une classe sur leur fruit préféré.',
    head: 'Fruit',
    cats: ['Pomme', 'Banane', 'Orange', 'Poire', 'Kiwi', 'Fraise'],
  },
  {
    ask: 'On interroge les élèves d’une classe sur leur animal préféré.',
    head: 'Animal',
    cats: ['Chat', 'Chien', 'Lapin', 'Cheval', 'Hamster', 'Oiseau'],
  },
  {
    ask: 'On interroge les lecteurs du CDI sur leur genre préféré.',
    head: 'Genre',
    cats: ['BD', 'Roman', 'Conte', 'Poésie', 'Policier', 'Documentaire'],
  },
] as const;

/** Une enquête : quatre catégories, un effectif total qui donne des pourcentages exacts. */
function poll(rng: Rng) {
  const p = rng.pick(POLLS);
  const cats = rng.shuffle(p.cats).slice(0, 4);
  const total = rng.pick([20, 25, 50]);
  const counts = split(rng, total, 4);
  const k = rng.int(0, 3);
  return { ...p, cats, total, counts, k, cat: at(cats, k), c: at(counts, k) };
}
type Poll = ReturnType<typeof poll>;

const pollTable = (p: Poll, withTotal: boolean, hide = -1): Figure => ({
  kind: 'table',
  header: true,
  rows: [
    [p.head, ...p.cats, ...(withTotal ? ['Total'] : [])],
    ['Effectif', ...p.counts.map((n, i) => (i === hide ? '?' : String(n))), ...(withTotal ? [String(p.total)] : [])],
  ],
});

/** Valeurs voisines, distinctes de la bonne réponse, pour les propositions d'un QCM. */
const near = (right: number, list: readonly number[]) => [...new Set(list)].filter((n) => n !== right && n > 0);

const effectifs = notion(
  'm5-effectifs-frequences',
  'Effectifs et fréquences',
  'Calculer des effectifs et des fréquences (exprimées sous forme décimale, fractionnaire ou de pourcentage)',
  [
    'L’**effectif** est le nombre de fois où une réponse apparaît ; l’**effectif total** est la somme des effectifs.',
    'La **fréquence** se calcule ainsi : effectif ÷ effectif total.',
    'Exemple : 6 judokas sur 24 élèves donnent {6/24} = 0,25 = 25 %.',
  ],
  sens(
    'usage',
    'Les statistiques t’aident à décider et à repérer les présentations trompeuses.',
    'de les éclairer pour prendre des décisions et de les mettre en garde sur des manipulations par des présentations trompeuses',
  ),
  (rng, level) => {
    const p = poll(rng);
    const { cat, c, total, counts } = p;
    const f = r(c, total);
    if (level === 1) {
      const wrong = near(c, [total, ...counts, c + 2]);
      return {
        prompt: `${p.ask} Lis le tableau : choisis l’effectif de « ${cat} ».`,
        figure: pollTable(p, false),
        ...numberChoice(
          rng,
          c,
          wrong.map((n) => [
            n,
            n === total ? 'C’est l’effectif total, pas celui de cette réponse.' : 'Regarde la bonne colonne.',
          ]),
          3,
        ),
        hint: `Cherche la colonne « ${cat} », puis lis le nombre en dessous.`,
        steps: [
          `Repère la colonne « ${cat} » dans la première ligne.`,
          'Descends dans la ligne « Effectif ».',
          `Lis le nombre : **${c}**.`,
        ],
        targetSeconds: 15,
      };
    }
    if (level === 2) {
      const lost = (i: number) => total - at(counts, i);
      return {
        prompt: `${p.ask} Lis le tableau : choisis l’effectif total.`,
        figure: pollTable(p, false),
        ...numberChoice(
          rng,
          total,
          [
            [Math.max(...counts), 'C’est le plus grand effectif ; il faut les additionner tous.'],
            [lost(rng.int(0, 3)), 'Il manque un effectif dans ton addition.'],
            [total + 10, 'Vérifie ton addition : le total est plus petit.'],
            [total - 1, 'Vérifie ton addition, il y a une unité de moins.'],
          ],
          4,
        ),
        hint: 'L’effectif total compte tout le monde : additionne toutes les cases.',
        steps: [
          'Repère la ligne « Effectif » du tableau.',
          `Additionne tous les nombres : ${counts.join(' + ')}.`,
          `Conclus : l’effectif total est **${total}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      return {
        prompt: `${p.ask} Calcule la fréquence de « ${cat} » (écris une fraction).`,
        figure: pollTable(p, true),
        answer: fraction(f),
        traps: traps(f, [
          [r(total, c), 'Tu as inversé : c’est effectif ÷ effectif total, pas l’inverse.'],
          [r(c, total - c), 'Le dénominateur est l’effectif total, pas celui des autres réponses.'],
        ]),
        hint: 'La fréquence compare l’effectif de la réponse à l’effectif total.',
        steps: [
          `Lis l’effectif de « ${cat} » : ${c}.`,
          `Lis l’effectif total : ${total}.`,
          `Écris effectif sur total : **{${c}/${total}}**${f.d !== total ? ` (ou **${frac(f)}** simplifiée)` : ''}.`,
        ],
        targetSeconds: 30,
      };
    }
    const pct = mul(f, r(100));
    if (level === 4) {
      const asPercent = rng.pick([true, true, false]);
      return {
        prompt: `${p.ask} Calcule la fréquence de « ${cat} », ${asPercent ? 'en pourcentage' : 'sous forme décimale'}.`,
        figure: pollTable(p, false),
        answer: asPercent ? num(pct, '%') : num(f),
        traps: traps(asPercent ? pct : f, [
          asPercent
            ? [f, 'C’est la fréquence en décimal : en pourcentage, multiplie par 100.']
            : [pct, 'C’est le pourcentage ; on demande la forme décimale.'],
          [c, 'C’est l’effectif ; la fréquence se rapporte à l’effectif total.'],
          [r(c, total - c), 'Divise par l’effectif total, pas par la somme des autres réponses.'],
        ]),
        hint: 'Commence par trouver l’effectif total, puis divise.',
        steps: [
          `Additionne les effectifs pour trouver le total : ${counts.join(' + ')} = ${total}.`,
          `Divise l’effectif de « ${cat} » par le total : ${c} ÷ ${total} = ${fmt(f)}.`,
          asPercent ? `Multiplie par 100 : **${fmt(pct)} %**.` : `Écris le résultat : **${fmt(f)}**.`,
        ],
        targetSeconds: 40,
      };
    }
    const hidden = p.k;
    const known = total - c;
    return {
      prompt: `${p.ask} ${total} élèves ont répondu. Calcule la fréquence de « ${cat} », en pourcentage.`,
      figure: pollTable(p, false, hidden),
      answer: num(pct, '%'),
      traps: traps(pct, [
        [c, 'C’est l’effectif manquant ; il reste à calculer sa fréquence.'],
        [f, 'C’est la fréquence en décimal : en pourcentage, multiplie par 100.'],
        [mul(r(known, total), r(100)), 'Ce sont les autres réponses ; on cherche « ' + cat + ' ».'],
      ]),
      hint: 'Les effectifs ont pour somme le total : retrouve d’abord le nombre caché.',
      steps: [
        `Additionne les effectifs connus : ${counts.filter((_, i) => i !== hidden).join(' + ')} = ${known}.`,
        `Soustrais du total : ${total} − ${known} = ${c}, l’effectif caché.`,
        `Divise par ${total}, puis multiplie par 100 : ${c} ÷ ${total} × 100 = **${fmt(pct)} %**.`,
      ],
      targetSeconds: 60,
    };
  },
  'calculatrice',
);

/* ——— Moyenne ——— */

const SERIES = [
  { what: 'les notes de contrôle de Jade', lo: 6, hi: 19, decimals: true },
  { what: 'les points marqués par Sacha à chaque match', lo: 4, hi: 30, decimals: false },
  { what: 'les températures de midi (en °C)', lo: 8, hi: 24, decimals: true },
  { what: 'les temps de Léo au 100 m (en secondes)', lo: 14, hi: 20, decimals: true },
  { what: 'les prix de livres (en €)', lo: 5, hi: 15, decimals: true },
  { what: 'les pages lues chaque jour par Zoé', lo: 10, hi: 40, decimals: false },
] as const;

/** Valeurs entières de somme connue : écarts à la moyenne `m` qui s'annulent. */
function around(rng: Rng, m: number, n: number, spread: number): number[] {
  const gaps = Array.from({ length: n - 1 }, () => rng.int(-spread, spread));
  const values = [...gaps.map((g) => m + g), m - gaps.reduce((s, g) => s + g, 0)];
  return values;
}

const moyenne = notion(
  'm5-moyenne',
  'Moyenne',
  'Calculer et interpréter la moyenne simple d’une série de données',
  [
    'La **moyenne** est la valeur que chacun aurait si on partageait tout équitablement.',
    'On additionne toutes les valeurs, puis on divise par leur nombre.',
    'Exemple : 12, 15, 9 et 14 donnent 50 ÷ 4 = 12,5.',
  ],
  sens(
    'usage',
    'Les statistiques se travaillent très bien avec un tableur.',
    'Cette partie du programme est propice à l’utilisation du tableur.',
  ),
  (rng, level) => {
    const s = rng.pick(level === 4 ? SERIES.filter((x) => x.decimals) : SERIES);
    if (level <= 2) {
      const n = level === 1 ? 3 : 4;
      let values: number[] = [];
      let m = 0;
      for (let guard = 0; guard < 50; guard++) {
        m = rng.int(s.lo + 3, s.hi - 3);
        values = around(rng, m, n, 3);
        if (new Set(values).size === n && values.every((v) => v >= s.lo && v <= s.hi)) break;
      }
      const sum = values.reduce((a, b) => a + b, 0);
      const list = rng.shuffle(values);
      return {
        prompt: `Voici ${s.what} : ${list.join(' ; ')}. Choisis la moyenne.`,
        ...numberChoice(
          rng,
          m,
          [
            [sum, `${sum} est la somme ; il faut ensuite la diviser par ${n}.`],
            [
              r(Math.min(...values) + Math.max(...values), 2),
              'Tu as utilisé seulement la plus petite et la plus grande valeur.',
            ],
            [Math.max(...values), 'La moyenne n’est pas la plus grande valeur.'],
            [m + 2, 'Refais l’addition puis la division.'],
            [m - 1, 'Refais l’addition puis la division.'],
            [m + 1, 'Refais l’addition puis la division.'],
          ],
          level === 1 ? 3 : 4,
        ),
        hint: `Additionne toutes les valeurs, puis partage entre les ${n} valeurs.`,
        steps: [
          `Additionne toutes les valeurs : ${list.join(' + ')} = ${sum}.`,
          `Partage équitablement entre ${n} valeurs : ${sum} ÷ ${n} = ${m}.`,
          `Vérifie : ${m} est entre ${Math.min(...values)} et ${Math.max(...values)}. La moyenne est **${m}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3 || level === 4) {
      const n = level === 3 ? rng.pick([4, 5]) : rng.pick([2, 5]);
      const values =
        level === 3
          ? Array.from({ length: n }, () => rng.int(s.lo, s.hi))
          : Array.from({ length: n }, () => dec(rng.int(s.lo * 10 + 1, s.hi * 10 - 1), 1));
      const rs = values.map((v) => (typeof v === 'number' ? r(v) : v));
      const sum = rs.reduce((a, b) => r(a.n * b.d + b.n * a.d, a.d * b.d), r(0));
      const mean = r(sum.n, sum.d * n);
      const shown = rs.map((v) => fmt(v));
      return {
        prompt: `Voici ${s.what} : ${shown.join(' ; ')}. Calcule la moyenne.`,
        answer: num(mean),
        traps: traps(mean, [
          [sum, `${fmt(sum)} est la somme ; il faut la diviser par le nombre de valeurs (${n}).`],
          [r(sum.n, sum.d * (n + 1)), `Il y a ${n} valeurs, pas ${n + 1}.`],
          [r(sum.n, sum.d * (n - 1)), `Il y a ${n} valeurs, pas ${n - 1}.`],
        ]),
        hint: `Additionne toutes les valeurs, puis divise par ${n}.`,
        steps: [
          `Additionne toutes les valeurs : ${shown.join(' + ')} = ${fmt(sum)}.`,
          `Divise la somme par le nombre de valeurs : ${fmt(sum)} ÷ ${n} = ${fmt(mean)}.`,
          `Vérifie : ${fmt(mean)} est entre la plus petite et la plus grande valeur. La moyenne est **${fmt(mean)}**.`,
        ],
        targetSeconds: 45,
      };
    }
    // Niveau 5 : la valeur qui manque pour atteindre une moyenne donnée.
    const n = rng.pick([3, 4]);
    const target = rng.int(10, 14);
    const need = rng.int(7, 18);
    let known: number[] = [];
    for (let guard = 0; guard < 200; guard++) {
      known = split(rng, target * (n + 1) - need, n);
      if (known.every((v) => v >= 4 && v <= 20)) break;
    }
    const knownSum = known.reduce((a, b) => a + b, 0);
    const name = rng.pick(['Jade', 'Sacha', 'Léo', 'Zoé', 'Noah']);
    return {
      prompt: `${name} a eu ${known.join(', ')} à ses ${n} premiers contrôles. Quelle note doit-${name === 'Jade' || name === 'Zoé' ? 'elle' : 'il'} obtenir au contrôle suivant pour que la moyenne des ${n + 1} soit ${target} ?`,
      answer: num(need),
      traps: traps(r(need), [
        [target, `${target} est la moyenne visée, pas la note à obtenir.`],
        [target * (n + 1), `${target * (n + 1)} est le total à atteindre, avant de retirer les notes déjà obtenues.`],
        [r(knownSum, n), 'C’est la moyenne actuelle : cherche la note qui fait monter la moyenne à la valeur visée.'],
      ]),
      hint: `Cherche d’abord le total des ${n + 1} notes qui donne la moyenne ${target}.`,
      steps: [
        `Calcule le total à atteindre : ${target} × ${n + 1} = ${target * (n + 1)}.`,
        `Additionne les notes déjà obtenues : ${known.join(' + ')} = ${knownSum}.`,
        `Soustrais : ${target * (n + 1)} − ${knownSum} = **${need}**.`,
      ],
      targetSeconds: 70,
    };
  },
  'calculatrice',
);

/* ——— Lire un diagramme ——— */

const DIAGRAMS = [
  {
    title: 'Livres empruntés au CDI',
    labels: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'],
    noun: 'livres empruntés',
    read: (l: string) => `Combien de livres ont été empruntés le ${l.toLowerCase()} ?`,
    most: 'Quel jour a-t-on emprunté le plus de livres ?',
    least: 'Quel jour a-t-on emprunté le moins de livres ?',
    total: 'Combien de livres ont été empruntés en tout ?',
  },
  {
    title: 'Élèves par moyen de transport',
    labels: ['Bus', 'Vélo', 'Marche', 'Voiture', 'Trottinette'],
    noun: 'élèves',
    read: (l: string) => `Combien d’élèves ont choisi « ${l} » ?`,
    most: 'Quel moyen de transport est le plus utilisé ?',
    least: 'Quel moyen de transport est le moins utilisé ?',
    total: 'Combien d’élèves ont répondu en tout ?',
  },
  {
    title: 'Visiteurs du musée',
    labels: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai'],
    noun: 'visiteurs',
    read: (l: string) => `Combien de visiteurs sont venus en ${l.toLowerCase()} ?`,
    most: 'Quel mois y a-t-il eu le plus de visiteurs ?',
    least: 'Quel mois y a-t-il eu le moins de visiteurs ?',
    total: 'Combien de visiteurs sont venus en tout ?',
  },
] as const;

function barsOf(d: (typeof DIAGRAMS)[number], values: readonly number[]): Figure {
  return { kind: 'bars', title: d.title, bars: d.labels.map((label, i) => ({ label, value: at(values, i) })) };
}

function diagrammesDraft(rng: Rng, level: 1 | 2 | 3 | 4 | 5): QuestionDraft {
  const d = rng.pick(DIAGRAMS);
  const spread = (): number[] => {
    const out: number[] = [];
    while (out.length < 5) {
      const v = rng.int(1, 12) * 2;
      if (!out.includes(v)) out.push(v);
    }
    return out;
  };
  if (level === 1) {
    const values = spread();
    const i = rng.int(0, 4);
    const v = at(values, i);
    const label = at(d.labels, i);
    return {
      prompt: d.read(label),
      figure: barsOf(d, values),
      ...numberChoice(
        rng,
        v,
        values.map((x) => [x, `Cette valeur est celle d’une autre barre que « ${label} ».`] as const),
        3,
      ),
      hint: `Pose ton doigt en haut de la barre « ${label} », puis glisse à l’horizontale vers l’axe.`,
      steps: [
        `Repère la barre « ${label} ».`,
        'Suis le haut de la barre à l’horizontale jusqu’à l’axe vertical.',
        `Lis la graduation : **${v}**.`,
      ],
      targetSeconds: 15,
    };
  }
  if (level === 2) {
    const values = spread();
    const most = rng.pick([true, false]);
    const target = most ? Math.max(...values) : Math.min(...values);
    const i = values.indexOf(target);
    const right = at(d.labels, i);
    return {
      prompt: most ? d.most : d.least,
      figure: barsOf(d, values),
      ...choice(
        rng,
        right,
        rng
          .shuffle(d.labels.filter((l) => l !== right))
          .slice(0, 3)
          .map((l) => ({
            label: l,
            why: `La barre ${most ? 'la plus haute' : 'la plus basse'} est celle de « ${right} » (${target}).`,
          })),
        false,
      ),
      hint: most ? 'Cherche la barre la plus haute.' : 'Cherche la barre la plus basse.',
      steps: [
        'Compare la hauteur de toutes les barres.',
        `Repère la barre ${most ? 'la plus haute' : 'la plus basse'} : ${target}.`,
        `Lis son étiquette : **${right}**.`,
      ],
      targetSeconds: 20,
    };
  }
  if (level === 3) {
    const values = spread();
    const total = values.reduce((a, b) => a + b, 0);
    return {
      prompt: d.total,
      figure: barsOf(d, values),
      answer: num(total),
      traps: traps(r(total), [
        [Math.max(...values), 'C’est seulement la plus grande barre ; il faut les additionner toutes.'],
      ]),
      hint: 'Lis chaque barre, puis additionne.',
      steps: [
        `Lis chaque barre : ${values.join(', ')}.`,
        `Additionne : ${values.join(' + ')}.`,
        `Conclus : le total est **${total}**.`,
      ],
      targetSeconds: 40,
    };
  }
  if (level === 4) {
    const k = rng.pick([2, 3, 4]);
    const base = rng.int(2, k === 4 ? 6 : 8);
    const values: number[] = [];
    const [ia, ib] = rng.shuffle([0, 1, 2, 3, 4]).slice(0, 2) as [number, number];
    while (values.length < 5) {
      const idx = values.length;
      values.push(idx === ia ? base * k : idx === ib ? base : rng.int(1, 24));
    }
    const a = at(d.labels, ia);
    const b = at(d.labels, ib);
    return {
      prompt: `Combien de fois la barre « ${a} » est-elle plus haute que la barre « ${b} » ?`,
      figure: barsOf(d, values),
      answer: num(k),
      traps: traps(r(k), [
        [base * k - base, 'C’est l’écart entre les deux barres ; on demande combien de fois plus haute.'],
        [base * k, `C’est la valeur de la barre « ${a} », pas le rapport entre les barres.`],
      ]),
      hint: `Lis les deux valeurs, puis cherche par combien multiplier ${base}.`,
      steps: [
        `Lis la barre « ${a} » : ${base * k}.`,
        `Lis la barre « ${b} » : ${base}.`,
        `Cherche par quel nombre multiplier ${base} pour trouver ${base * k} : ${base * k} ÷ ${base} = **${k}**.`,
      ],
      targetSeconds: 45,
    };
  }
  const total = rng.pick([20, 25, 50]);
  const values = split(rng, total, 5);
  const i = rng.int(0, 4);
  const v = at(values, i);
  const label = at(d.labels, i);
  const pct = mul(r(v, total), r(100));
  return {
    prompt: `Le diagramme montre les ${d.noun}. Quel pourcentage du total représente la barre « ${label} » ?`,
    figure: barsOf(d, values),
    answer: num(pct, '%'),
    traps: traps(pct, [
      [v, `${v} est la valeur de la barre ; un pourcentage se rapporte au total.`],
      [r(v, total), 'C’est la fréquence en décimal : en pourcentage, multiplie par 100.'],
    ]),
    hint: 'Additionne toutes les barres pour trouver le total, puis calcule la fréquence.',
    steps: [
      `Lis chaque barre et additionne : ${values.join(' + ')} = ${total}.`,
      `Lis la barre « ${label} » : ${v}. Divise : ${v} ÷ ${total} = ${fmt(r(v, total))}.`,
      `Multiplie par 100 : **${fmt(pct)} %**.`,
    ],
    targetSeconds: 60,
  };
}

const diagrammes = notion(
  'm5-diagrammes',
  'Lire un diagramme',
  'Lire et interpréter des informations présentées sous forme de tableaux, de diagrammes et de graphiques',
  [
    'Lis d’abord le titre, puis regarde l’axe vertical : de combien en combien avance-t-il ?',
    'Dans un **diagramme en barres**, plus la barre est haute, plus la valeur est grande.',
    'Pour lire une barre, suis son sommet vers l’axe avec ta règle.',
  ],
  sens(
    'histoire',
    'Les diagrammes de Florence Nightingale se travaillent en cours de maths.',
    'Étude des diagrammes de Florence Nightingale',
  ),
  diagrammesDraft,
);

export const statistiques: Chapter = {
  id: 'm5-statistiques',
  subject: 'maths',
  grade: '5e',
  domain: 'donnees',
  title: 'Statistiques',
  skills: [effectifs, moyenne, diagrammes],
};
