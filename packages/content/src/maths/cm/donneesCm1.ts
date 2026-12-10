import { choice, distinct, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Figure, QuestionDraft, Skill } from '../../types.ts';
import type { Contexte } from './contexte.ts';
import { NAMES } from '../kit.ts';
import { at, cinqNiveaux, fixe, parNiveau } from './niveaux.ts';

/**
 * « Tableaux et diagrammes » au CM1, 5 niveaux (lot ma-cm1-n06). Programme du cycle 3 (17 avril 2025) : lire et
 * interpréter les données d'un tableau à simple ou double entrée, d'un diagramme en barres ou d'une courbe, et
 * résoudre des problèmes en une ou plusieurs étapes avec ces données. Pas de diagramme circulaire (CM2).
 */

// ——— Diagrammes en barres ———

interface Sondage {
  readonly titre: string;
  readonly cats: readonly string[];
  readonly unite: string;
  /** Question sur une barre, sur le total, sur la plus haute et sur la plus basse. */
  readonly valeur: (c: string) => string;
  readonly tout: string;
  readonly plus: string;
  readonly moins: string;
  /** « plus de N » : question de comptage avec seuil. */
  readonly seuil: (t: number) => string;
  /** Phrases d'affirmation (niveau 5) : nom d'une barre, sa mesure, ce qu'on compte. */
  readonly nom: (c: string) => string;
}

const SONDAGES: readonly Sondage[] = [
  {
    titre: 'Comment viens-tu à l’école ?',
    cats: ['Vélo', 'Bus', 'À pied', 'Voiture', 'Trottinette', 'Train'],
    unite: 'élèves',
    valeur: (c) => `Combien d’élèves ont répondu « ${c} » ?`,
    tout: 'Combien d’élèves ont répondu en tout ?',
    plus: 'Quelle réponse a été choisie par le plus d’élèves ?',
    moins: 'Quelle réponse a été choisie par le moins d’élèves ?',
    seuil: (t) => `Combien de réponses ont été choisies par plus de ${t} élèves ?`,
    nom: (c) => `« ${c} »`,
  },
  {
    titre: 'Quel sport pratiques-tu ?',
    cats: ['Foot', 'Danse', 'Judo', 'Tennis', 'Basket', 'Natation'],
    unite: 'élèves',
    valeur: (c) => `Combien d’élèves ont répondu « ${c} » ?`,
    tout: 'Combien d’élèves ont répondu en tout ?',
    plus: 'Quel sport a été choisi par le plus d’élèves ?',
    moins: 'Quel sport a été choisi par le moins d’élèves ?',
    seuil: (t) => `Combien de sports ont été choisis par plus de ${t} élèves ?`,
    nom: (c) => `« ${c} »`,
  },
  {
    titre: 'Quel est ton fruit préféré ?',
    cats: ['Pomme', 'Banane', 'Poire', 'Kiwi', 'Fraise', 'Orange'],
    unite: 'élèves',
    valeur: (c) => `Combien d’élèves ont répondu « ${c} » ?`,
    tout: 'Combien d’élèves ont répondu en tout ?',
    plus: 'Quel fruit a été choisi par le plus d’élèves ?',
    moins: 'Quel fruit a été choisi par le moins d’élèves ?',
    seuil: (t) => `Combien de fruits ont été choisis par plus de ${t} élèves ?`,
    nom: (c) => `« ${c} »`,
  },
  {
    titre: 'Livres empruntés à la bibliothèque',
    cats: ['Lundi', 'Mardi', 'Jeudi', 'Vendredi', 'Samedi'],
    unite: 'livres',
    valeur: (c) => `Combien de livres ont été empruntés le ${c.toLowerCase()} ?`,
    tout: 'Combien de livres ont été empruntés en tout ?',
    plus: 'Quel jour a-t-on emprunté le plus de livres ?',
    moins: 'Quel jour a-t-on emprunté le moins de livres ?',
    seuil: (t) => `Pendant combien de jours a-t-on emprunté plus de ${t} livres ?`,
    nom: (c) => `Le ${c.toLowerCase()}`,
  },
  {
    titre: 'Gâteaux vendus à la kermesse',
    cats: ['Crêpes', 'Gaufres', 'Cookies', 'Brownies', 'Muffins', 'Beignets'],
    unite: 'gâteaux',
    valeur: (c) => `Combien de gâteaux de type « ${c} » ont été vendus ?`,
    tout: 'Combien de gâteaux ont été vendus en tout ?',
    plus: 'Quel gâteau a été le plus vendu ?',
    moins: 'Quel gâteau a été le moins vendu ?',
    seuil: (t) => `Combien de types de gâteaux ont été vendus plus de ${t} fois ?`,
    nom: (c) => `« ${c} »`,
  },
];

/** Diagramme à `n` barres : catégories et hauteurs toutes différentes. */
export function diagramme(rng: Rng, n: number, min: number, max: number) {
  const s = rng.pick(SONDAGES);
  const cats = rng.shuffle(s.cats).slice(0, n);
  const valeurs = distinct(rng, n, () => rng.int(min, max));
  const figure: Figure = {
    kind: 'bars',
    title: s.titre,
    bars: cats.map((label, i) => ({ label, value: at(valeurs, i) })),
    unit: s.unite,
  };
  return { s, cats, valeurs, figure };
}

export const lireN1 = (rng: Rng): QuestionDraft => {
  const { s, cats, valeurs, figure } = diagramme(rng, 3, 3, 15);
  const plus = rng.int(0, 1) === 0;
  const cible = plus ? Math.max(...valeurs) : Math.min(...valeurs);
  const bon = at(cats, valeurs.indexOf(cible));
  return {
    prompt: plus ? s.plus : s.moins,
    figure,
    ...choice(
      rng,
      bon,
      cats
        .filter((c) => c !== bon)
        .map((c) => ({
          label: c,
          why: plus
            ? `La barre « ${c} » est moins haute : elle ne montre pas le plus grand nombre.`
            : `La barre « ${c} » est plus haute : elle ne montre pas le plus petit nombre.`,
        })),
    ),
    hint: `Repère la barre la ${plus ? 'plus haute' : 'plus basse'}.`,
    steps: [
      'Regarde la hauteur de chaque barre.',
      `Repère la barre la ${plus ? 'plus haute' : 'plus basse'}.`,
      `Lis son nom sous la barre : **${bon}**.`,
    ],
    targetSeconds: 15,
  };
};

// ——— Tableaux à double entrée ———

interface SujetTableau {
  readonly coin: string;
  readonly lignes: readonly string[];
  readonly colonnes: readonly string[];
}
const TABLEAUX: readonly SujetTableau[] = [
  { coin: 'Élèves par sport', lignes: ['CM1 A', 'CM1 B', 'CM2 A'], colonnes: ['Foot', 'Danse', 'Judo'] },
  { coin: 'Ventes', lignes: ['Crêpes', 'Gâteaux', 'Boissons'], colonnes: ['Samedi', 'Dimanche', 'Lundi'] },
  { coin: 'Livres', lignes: ['Albums', 'BD', 'Romans'], colonnes: ['Mardi', 'Jeudi', 'Vendredi'] },
  { coin: 'Visiteurs', lignes: ['Zoo', 'Musée', 'Parc'], colonnes: ['Matin', 'Midi', 'Soir'] },
];

export function tableau(rng: Rng) {
  const t = rng.pick(TABLEAUX);
  const valeurs = distinct(rng, 9, () => rng.int(4, 40));
  const case_ = (l: number, c: number) => at(valeurs, l * 3 + c);
  const figure: Figure = {
    kind: 'table',
    header: true,
    rows: [
      [t.coin, ...t.colonnes],
      ...t.lignes.map((nom, l) => [nom, ...t.colonnes.map((_, c) => String(case_(l, c)))]),
    ],
  };
  return { t, case_, figure };
}

export const lireN2 = (rng: Rng): QuestionDraft => {
  const { t, case_, figure } = tableau(rng);
  const l = rng.int(0, 2);
  const c = (l + rng.int(1, 2)) % 3;
  const bon = case_(l, c);
  return {
    prompt: `Choisis le nombre de la case : ligne « ${at(t.lignes, l)} », colonne « ${at(t.colonnes, c)} ».`,
    figure,
    ...choice(rng, String(bon), [
      { label: String(case_(c, l)), why: 'Tu as lu la ligne et la colonne à l’envers. La ligne se lit en premier.' },
      { label: String(case_(l, l)), why: 'Bonne ligne, mais pas la bonne colonne. Cherche le nom de la colonne.' },
      { label: String(case_(c, c)), why: 'Bonne colonne, mais pas la bonne ligne. Cherche le nom de la ligne.' },
    ]),
    hint: 'Pose un doigt sur la ligne, un autre sur la colonne.',
    steps: [
      `Trouve la ligne « ${at(t.lignes, l)} » et pose un doigt dessus.`,
      `Trouve la colonne « ${at(t.colonnes, c)} » et pose un autre doigt dessus.`,
      `Lis le nombre de la case où les doigts se rejoignent : **${bon}**.`,
    ],
    targetSeconds: 20,
  };
};

// ——— Courbes ———

interface SujetCourbe {
  readonly xLabel: string;
  readonly yLabel: string;
  readonly xs: readonly number[];
  readonly unite: string;
  readonly min: number;
  readonly max: number;
  readonly phrase: (x: number) => string;
}
const COURBES: readonly SujetCourbe[] = [
  {
    xLabel: 'Heure',
    yLabel: 'Température (°C)',
    xs: [8, 10, 12, 14, 16, 18],
    unite: '°C',
    min: 6,
    max: 28,
    phrase: (x) => `Lis la courbe. Quelle est la température à ${x} h ?`,
  },
  {
    xLabel: 'Semaine',
    yLabel: 'Hauteur (cm)',
    xs: [1, 2, 3, 4, 5, 6],
    unite: 'cm',
    min: 3,
    max: 40,
    phrase: (x) => `Lis la courbe. Quelle est la hauteur de la plante à la semaine ${x} ?`,
  },
];

export function courbe(rng: Rng, croissante: boolean) {
  const c = rng.pick(COURBES);
  const ys = croissante
    ? [...distinct(rng, c.xs.length, () => rng.int(c.min, c.max))].sort((a, b) => a - b)
    : distinct(rng, c.xs.length, () => rng.int(c.min, c.max));
  const figure: Figure = {
    kind: 'chart',
    xLabel: c.xLabel,
    yLabel: c.yLabel,
    points: c.xs.map((x, i) => ({ x, y: at(ys, i) })),
    line: true,
  };
  return { c, ys, figure };
}

export const lireN3 = (rng: Rng): QuestionDraft => {
  const { c, ys, figure } = courbe(rng, rng.int(0, 1) === 0);
  const i = rng.int(1, c.xs.length - 2);
  const x = at(c.xs, i);
  const y = at(ys, i);
  return {
    prompt: c.phrase(x),
    figure,
    answer: { kind: 'number', value: r(y), unit: c.unite },
    traps: traps(r(y), [
      [at(ys, i - 1), 'Tu as lu le point d’avant. Cherche le point juste au-dessus de ' + String(x) + '.'],
      [at(ys, i + 1), 'Tu as lu le point d’après. Cherche le point juste au-dessus de ' + String(x) + '.'],
      [x, 'Tu as lu le nombre du bas. La réponse se lit sur le côté, à la hauteur du point.'],
    ]),
    hint: 'Monte depuis le bas jusqu’au point, puis lis sur le côté.',
    steps: [
      `Cherche ${x} sur la ligne du bas.`,
      'Monte jusqu’au point de la courbe.',
      `Lis sa hauteur sur le côté : **${y} ${c.unite}**.`,
    ],
    targetSeconds: 25,
  };
};

// ——— Niveau 4 : comptage avec un seuil ———

const lireN4 = (rng: Rng): QuestionDraft => {
  const s = rng.pick(SONDAGES);
  const n = rng.int(4, 5);
  const cats = rng.shuffle(s.cats).slice(0, n);
  const seuil = rng.int(5, 12);
  // Une barre tombe pile sur le seuil : « plus de 8 » ne la compte pas.
  const pile = rng.int(0, n - 1);
  const valeurs = distinct(rng, n, () => rng.int(2, 18));
  for (let i = 0; i < n; i++) if (i === pile) valeurs[i] = seuil;
  const sans = valeurs.filter((v, i) => i !== pile && v === seuil);
  if (sans.length > 0) return lireN4(rng);
  const plus = valeurs.filter((v) => v > seuil).length;
  const moins = valeurs.filter((v) => v < seuil).length;
  const figure: Figure = {
    kind: 'bars',
    title: s.titre,
    bars: cats.map((label, i) => ({ label, value: at(valeurs, i) })),
    unit: s.unite,
  };
  return {
    prompt: s.seuil(seuil),
    figure,
    answer: { kind: 'number', value: r(plus) },
    traps: traps(r(plus), [
      [plus + 1, `Une barre est à ${seuil} : ce n’est pas plus que ${seuil}. Ne la compte pas.`],
      [moins, `Tu as compté les barres sous ${seuil}. On cherche celles qui dépassent ${seuil}.`],
      [n, 'Tu as compté toutes les barres. Garde seulement celles qui dépassent le seuil.'],
    ]),
    hint: `Pour chaque barre, demande-toi : est-elle plus haute que ${seuil} ?`,
    steps: [
      `Lis la hauteur de chaque barre : ${valeurs.join(', ')}.`,
      `Barre après barre, garde celles qui dépassent ${seuil}.`,
      `Compte-les : **${plus}**.`,
    ],
    targetSeconds: 40,
  };
};

// ——— Niveau 5 : interpréter un diagramme ———

const lireN5 = (rng: Rng): QuestionDraft => {
  const { s, cats, valeurs, figure } = diagramme(rng, 4, 3, 18);
  const v = (c: string) => at(valeurs, cats.indexOf(c));
  const max = Math.max(...valeurs);
  const min = Math.min(...valeurs);
  const phrases: { texte: string; vrai: boolean; pourquoi: string }[] = [];
  const nom = (c: string) => s.nom(c);
  const bas = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
  const unites = (n: number) => (n > 1 ? s.unite : s.unite.slice(0, -1));
  for (const a of cats) {
    phrases.push({
      texte: `${nom(a)} a la plus grande barre.`,
      vrai: v(a) === max,
      pourquoi: `La barre « ${a} » monte à ${v(a)}, la plus haute monte à ${max}.`,
    });
    phrases.push({
      texte: `${nom(a)} a la plus petite barre.`,
      vrai: v(a) === min,
      pourquoi: `La barre « ${a} » monte à ${v(a)}, la plus basse monte à ${min}.`,
    });
    for (const b of cats) {
      if (a === b) continue;
      phrases.push({
        texte: `${nom(a)} dépasse ${bas(nom(b))} de ${Math.abs(v(a) - v(b))} ${unites(Math.abs(v(a) - v(b)))}.`,
        vrai: v(a) > v(b),
        pourquoi: `« ${a} » : ${v(a)} ; « ${b} » : ${v(b)}. Compare les deux hauteurs.`,
      });
      const d = rng.int(1, 3);
      phrases.push({
        texte: `${nom(a)} a ${d} ${unites(d)} de plus que ${bas(nom(b))}.`,
        vrai: v(a) - v(b) === d,
        pourquoi: `« ${a} » : ${v(a)} ; « ${b} » : ${v(b)}. L’écart est ${Math.abs(v(a) - v(b))}.`,
      });
    }
  }
  const textes = new Set<string>();
  const uniques = phrases.filter((p) => !textes.has(p.texte) && textes.add(p.texte));
  const vraies = rng.shuffle(uniques.filter((p) => p.vrai));
  const fausses = rng.shuffle(uniques.filter((p) => !p.vrai));
  const bon = at(vraies, 0);
  const mauvaises = fausses.slice(0, 3);
  return {
    prompt: 'Choisis la phrase vraie d’après le diagramme.',
    figure,
    ...choice(
      rng,
      bon.texte,
      mauvaises.map((p) => ({ label: p.texte, why: p.pourquoi })),
    ),
    hint: 'Vérifie chaque phrase avec la hauteur des barres.',
    steps: [
      `Lis la hauteur de chaque barre : ${cats.map((c) => `${c} ${v(c)}`).join(', ')}.`,
      'Vérifie les phrases, l’une après l’autre.',
      `Choisis la phrase vraie : **${bon.texte}**`,
    ],
    targetSeconds: 50,
  };
};

// ——— Résoudre un problème avec un tableau de prix ———

interface Magasin {
  readonly titre: string;
  readonly articles: readonly (readonly [string, string])[];
}
const MAGASINS: readonly Magasin[] = [
  {
    titre: 'À la papeterie',
    articles: [
      ['un cahier', 'cahiers'],
      ['un stylo', 'stylos'],
      ['une règle', 'règles'],
      ['une gomme', 'gommes'],
      ['un classeur', 'classeurs'],
    ],
  },
  {
    titre: 'À la boulangerie',
    articles: [
      ['un croissant', 'croissants'],
      ['une brioche', 'brioches'],
      ['un flan', 'flans'],
      ['un pain au chocolat', 'pains au chocolat'],
      ['un éclair', 'éclairs'],
    ],
  },
  {
    titre: 'À la cantine',
    articles: [
      ['une pomme', 'pommes'],
      ['un yaourt', 'yaourts'],
      ['une compote', 'compotes'],
      ['une banane', 'bananes'],
      ['une poire', 'poires'],
    ],
  },
  {
    titre: 'À la kermesse',
    articles: [
      ['une crêpe', 'crêpes'],
      ['une glace', 'glaces'],
      ['un ticket', 'tickets'],
      ['une barbe à papa', 'barbes à papa'],
      ['un jus', 'jus'],
    ],
  },
];

function prix(rng: Rng, nb: number) {
  const m = rng.pick(MAGASINS);
  const choisis = rng.shuffle(m.articles).slice(0, nb);
  const p = distinct(rng, nb, () => rng.int(1, 9));
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const figure: Figure = {
    kind: 'table',
    header: true,
    rows: [
      [m.titre, ...choisis.map(([s]) => cap(s.replace(/^une? /, '')))],
      ['Prix d’un article (€)', ...p.map(String)],
    ],
  };
  return { choisis, p, figure };
}

export const probleme1 = (rng: Rng): QuestionDraft => {
  const { choisis, p, figure } = prix(rng, 4);
  const genre = rng.pick(['fois', 'ensemble', 'ecart'] as const);
  const n = rng.int(3, 8);
  const [i, j] = rng.shuffle([0, 1, 2, 3]);
  const A = at(choisis, i ?? 0);
  const B = at(choisis, j ?? 1);
  const pa = at(p, i ?? 0);
  const pb = at(p, j ?? 1);
  const haut = pa > pb ? A : B;
  const bas = pa > pb ? B : A;
  const cas = {
    fois: {
      prompt: `Choisis l’opération pour trouver le prix de ${n} ${A[1]}.`,
      bon: 'Une multiplication',
      etape: `Imagine ${n} articles au même prix. Multiplie ce prix par ${n}.`,
    },
    ensemble: {
      prompt: `Choisis l’opération pour trouver le prix d’${A[0]} et d’${B[0]} ensemble.`,
      bon: 'Une addition',
      etape: 'Regroupe les deux prix : on les additionne.',
    },
    ecart: {
      prompt: `Choisis l’opération pour savoir combien ${haut[0]} coûte de plus qu’${bas[0]}.`,
      bon: 'Une soustraction',
      etape: 'Compare les deux prix : on cherche l’écart, donc on soustrait.',
    },
  }[genre];
  const raison: Record<string, string> = {
    'Une addition': 'Additionner réunit des prix différents. Ici, ce n’est pas la question posée.',
    'Une soustraction': 'Soustraire cherche un écart ou un reste. Ici, ce n’est pas la question posée.',
    'Une multiplication': 'Multiplier répète le même prix plusieurs fois. Ici, ce n’est pas la question posée.',
  };
  return {
    prompt: cas.prompt,
    figure,
    ...fixe(['Une addition', 'Une soustraction', 'Une multiplication'], cas.bon, (o) => raison[o] ?? ''),
    hint: 'Demande-toi : je répète, je réunis ou je compare ?',
    steps: [
      'Repère les prix utiles dans le tableau.',
      cas.etape,
      `Choisis l’opération : **${cas.bon.toLowerCase()}**.`,
    ],
    targetSeconds: 25,
  };
};

/** Propositions de nombres, toutes différentes de la bonne réponse et entre elles, strictement positives. */
const erreurs = (bonne: number, list: readonly (readonly [number, string])[], n: number) => {
  const vus = new Set<number>([bonne]);
  return list.filter(([v]) => v > 0 && !vus.has(v) && vus.add(v)).slice(0, n);
};

const probleme2 = (rng: Rng): QuestionDraft => {
  const { choisis, p, figure } = prix(rng, 4);
  const i = rng.int(0, 3);
  const n = rng.int(3, 8);
  const nom = at(choisis, i);
  const pi = at(p, i);
  const total = n * pi;
  const voisin = at(p, (i + 1) % 4);
  const faux = erreurs(
    total,
    [
      [n + pi, 'Tu as additionné. Le prix se répète pour chaque article : multiplie.'],
      [n * voisin, 'Tu as pris le prix d’un autre article. Relis le nom au-dessus du prix.'],
      [(n - 1) * pi, `Tu as oublié un article : il y en a ${n}.`],
      [(n + 1) * pi, `Tu as compté un article de trop : il y en a ${n}.`],
    ],
    3,
  );
  return {
    prompt: `Choisis le prix de ${n} ${nom[1]}.`,
    figure,
    ...choice(
      rng,
      `${total} €`,
      faux.map(([v, why]) => ({ label: `${v} €`, why })),
    ),
    hint: 'Lis le prix d’un article, puis répète-le.',
    steps: [
      `Lis le prix d’${nom[0]} dans le tableau : ${pi} €.`,
      `Multiplie ce prix par ${n} : ${n} × ${pi}.`,
      `Calcule : **${total} €**.`,
    ],
    targetSeconds: 30,
  };
};

const probleme3 = (rng: Rng): QuestionDraft => {
  const { choisis, p, figure } = prix(rng, 5);
  const i = rng.int(0, 4);
  const n = rng.int(4, 9);
  const nom = at(choisis, i);
  const pi = at(p, i);
  const total = n * pi;
  const voisin = at(p, (i + 1) % 5);
  return {
    prompt: `Écris le prix de ${n} ${nom[1]}, en euros.`,
    figure,
    answer: { kind: 'number', value: r(total), unit: '€' },
    traps: traps(r(total), [
      [n + pi, 'Tu as additionné. Le prix se répète pour chaque article : multiplie.'],
      [n * voisin, 'Tu as pris le prix d’un autre article. Relis le nom au-dessus du prix.'],
      [pi, 'C’est le prix d’un seul article. Il faut en acheter plusieurs.'],
    ]),
    hint: 'Lis le prix d’un article, puis répète-le.',
    steps: [
      `Lis le prix d’${nom[0]} dans le tableau : ${pi} €.`,
      `Multiplie ce prix par ${n} : ${n} × ${pi}.`,
      `Calcule : **${total} €**.`,
    ],
    targetSeconds: 30,
  };
};

const probleme4 = (rng: Rng): QuestionDraft => {
  const { choisis, p, figure } = prix(rng, 5);
  const [i, j] = rng.shuffle([0, 1, 2, 3, 4]);
  const A = at(choisis, i ?? 0);
  const B = at(choisis, j ?? 1);
  const pa = at(p, i ?? 0);
  const pb = at(p, j ?? 1);
  const a = rng.int(2, 6);
  const b = rng.int(2, 6);
  const total = a * pa + b * pb;
  const prenom = rng.pick(NAMES);
  return {
    prompt: `${prenom} achète ${a} ${A[1]} et ${b} ${B[1]}. Calcule le prix de tous ses achats.`,
    figure,
    answer: { kind: 'number', value: r(total), unit: '€' },
    traps: traps(r(total), [
      [a * pa, `Tu as oublié les ${B[1]}. Calcule aussi leur prix.`],
      [b * pb, `Tu as oublié les ${A[1]}. Calcule aussi leur prix.`],
      [(a + b) * pa, `Les ${B[1]} n’ont pas le même prix que les ${A[1]}. Calcule chaque prix séparément.`],
      [pa + pb, 'Tu as compté un seul article de chaque. Multiplie par le nombre acheté.'],
    ]),
    hint: 'Calcule le prix de chaque sorte d’article, puis réunis-les.',
    steps: [
      `Calcule le prix des ${A[1]} : ${a} × ${pa} = ${a * pa} €.`,
      `Calcule le prix des ${B[1]} : ${b} × ${pb} = ${b * pb} €.`,
      `Additionne les deux prix : **${total} €**.`,
    ],
    targetSeconds: 50,
  };
};

const probleme5 = (rng: Rng): QuestionDraft => {
  const { choisis, p, figure } = prix(rng, 5);
  const [i, j] = rng.shuffle([0, 1, 2, 3, 4]);
  const A = at(choisis, i ?? 0);
  const B = at(choisis, j ?? 1);
  const pa = at(p, i ?? 0);
  const pb = at(p, j ?? 1);
  const a = rng.int(2, 5);
  const b = rng.int(2, 5);
  const total = a * pa + b * pb;
  const billet = Math.ceil((total + 1) / 10) * 10;
  const reste = billet - total;
  const prenom = rng.pick(NAMES);
  return {
    prompt: `${prenom} a ${billet} € et achète ${a} ${A[1]} et ${b} ${B[1]}. Combien d’euros lui reste-t-il ?`,
    figure,
    answer: { kind: 'number', value: r(reste), unit: '€' },
    traps: traps(r(reste), [
      [total, 'C’est le prix des achats. On cherche ce qui reste après avoir payé.'],
      [billet - a * pa, `Tu as oublié de payer les ${B[1]}.`],
      [billet - b * pb, `Tu as oublié de payer les ${A[1]}.`],
      [billet + total, 'Payer fait baisser la somme : soustrais le prix des achats.'],
    ]),
    hint: 'Calcule d’abord le prix des achats, puis ce qui reste.',
    steps: [
      `Calcule le prix des achats : ${a} × ${pa} + ${b} × ${pb} = ${total} €.`,
      `Soustrais cette somme à ce que ${prenom} a : ${billet} − ${total}.`,
      `Écris ce qui reste : **${reste} €**.`,
    ],
    targetSeconds: 70,
  };
};

/** Les deux notions du chapitre « Tableaux et diagrammes », avec les identifiants d'origine. */
export function donneesCm1({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  return [
    N(
      id('lire-donnees'),
      'Lire un tableau, un diagramme',
      'Lire et interpréter les données d’un tableau à simple ou double entrée, d’un diagramme en barres ou d’une courbe',
      [
        'Dans un **diagramme en barres**, la hauteur de chaque barre donne un nombre.',
        'Dans un tableau, lis la ligne, puis la colonne : le nombre est dans la case.',
        'Sur une **courbe**, lis la valeur à la hauteur du point.',
      ],
      parNiveau([lireN1, lireN2, lireN3, lireN4, lireN5]),
    ),
    N(
      id('probleme-donnees'),
      'Résoudre un problème avec un tableau',
      'Résoudre des problèmes en une ou plusieurs étapes en utilisant les données d’un tableau à simple ou double entrée, d’un diagramme en barres ou d’une courbe',
      [
        'Repère d’abord les cases utiles du tableau.',
        'Écris ensuite le calcul : multiplier répète un prix, additionner réunit des prix.',
        'Exemple : 3 cahiers à 2 € coûtent 3 × 2 = 6 €.',
      ],
      parNiveau([probleme1, probleme2, probleme3, probleme4, probleme5]),
    ),
  ];
}
