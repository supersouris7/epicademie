import { choice, distinct, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Figure, QuestionDraft, Skill } from '../../types.ts';
import type { Contexte } from './contexte.ts';
import { courbe, diagramme, lireN1, lireN2, lireN3, probleme1, tableau } from './donneesCm1.ts';
import { at, cinqNiveaux, parNiveau } from './niveaux.ts';

/**
 * « Tableaux et diagrammes » au CM2, 5 niveaux (lot ma-cm2-n06). Programme du cycle 3 (17 avril 2025) : lire et
 * interpréter les données d'un tableau, d'un diagramme en barres, d'un diagramme circulaire ou d'une courbe ;
 * résoudre des problèmes en une ou deux étapes. Le moteur ne dessine pas de disque partagé : le diagramme
 * circulaire est décrit part par part.
 */

// ——— Diagramme circulaire décrit ———

const SUJETS = [
  { titre: 'Comment viens-tu à l’école ?', cats: ['Vélo', 'Bus', 'À pied', 'Voiture'] },
  { titre: 'Quel sport préfères-tu ?', cats: ['Foot', 'Danse', 'Judo', 'Natation'] },
  { titre: 'Quel fruit préfères-tu ?', cats: ['Pomme', 'Banane', 'Poire', 'Fraise'] },
  { titre: 'Quel animal préfères-tu ?', cats: ['Chat', 'Chien', 'Lapin', 'Poisson'] },
] as const;
const PARTS = { 2: 'la moitié du disque', 4: 'un quart du disque', 8: 'un huitième du disque' } as const;
type Part = keyof typeof PARTS;

/** Disque partagé en parts (moitié, quarts, huitièmes) qui font exactement le disque entier. */
function disque(rng: Rng, decoupes: readonly (readonly Part[])[]) {
  const s = rng.pick(SUJETS);
  const parts = rng.shuffle(at(decoupes, rng.int(0, decoupes.length - 1)));
  const cats = rng.shuffle(s.cats).slice(0, parts.length);
  const total = 8 * rng.int(2, 12);
  const figure: Figure = {
    kind: 'document',
    title: `Diagramme circulaire : ${s.titre}`,
    lines: [`${total} élèves ont répondu.`, ...cats.map((c, i) => `« ${c} » : ${PARTS[at(parts, i)]}.`)],
  };
  return { cats, parts, total, figure };
}

const lireN4 = (rng: Rng): QuestionDraft => {
  const { cats, parts, total, figure } = disque(rng, [
    [2, 4, 4],
    [4, 4, 4, 4],
    [2, 4, 8, 8],
  ]);
  const i = rng.int(0, cats.length - 1);
  const part = at(parts, i);
  const bon = total / part;
  const autre = parts.find((p) => p !== part);
  return {
    prompt: `Lis le diagramme circulaire. Combien d’élèves ont répondu « ${at(cats, i)} » ?`,
    figure,
    answer: { kind: 'number', value: r(bon) },
    traps: traps(r(bon), [
      [total, 'C’est le nombre de tous les élèves. Prends seulement la part demandée.'],
      ...(autre ? [[total / autre, 'Tu as pris une autre part. Relis la ligne de la réponse demandée.'] as const] : []),
      [part, 'Ce nombre sert à partager. Partage le total des élèves.'],
    ]),
    hint: 'Une part du disque est la même part des élèves.',
    steps: [
      `Lis la part de « ${at(cats, i)} » : ${PARTS[part]}.`,
      `Partage les élèves : ${total} ÷ ${part}.`,
      `Écris le résultat : **${bon}**.`,
    ],
    targetSeconds: 40,
  };
};

// ——— Niveau 5 : interpréter une courbe ———

const lireN5 = (rng: Rng): QuestionDraft => {
  const { c, ys, figure } = courbe(rng, false);
  const nom = (x: number) => (c.unite === '°C' ? `à ${x} h` : `à la semaine ${x}`);
  const n = c.xs.length;
  const max = Math.max(...ys);
  const min = Math.min(...ys);
  const ici = (x: number) => nom(x).replace(/^à/, 'À');
  const phrases: { texte: string; vrai: boolean; pourquoi: string }[] = [];
  for (let i = 0; i < n; i++) {
    const x = at(c.xs, i);
    const y = at(ys, i);
    phrases.push({
      texte: `La valeur la plus haute est ${nom(x)}.`,
      vrai: y === max,
      pourquoi: `${ici(x)}, on lit ${y} ${c.unite}. Le plus haut point est à ${max} ${c.unite}.`,
    });
    phrases.push({
      texte: `La valeur la plus basse est ${nom(x)}.`,
      vrai: y === min,
      pourquoi: `${ici(x)}, on lit ${y} ${c.unite}. Le plus bas point est à ${min} ${c.unite}.`,
    });
    if (i + 1 < n) {
      const z = at(ys, i + 1);
      const entre = c.unite === '°C' ? `de ${x} h à ${at(c.xs, i + 1)} h` : `de la semaine ${x} à la suivante`;
      for (const [verbe, vrai] of [
        ['monte', z > y],
        ['descend', z < y],
      ] as const) {
        phrases.push({
          texte: `La courbe ${verbe} ${entre}.`,
          vrai,
          pourquoi: `Les valeurs passent de ${y} à ${z} ${c.unite}.`,
        });
      }
    }
  }
  const bon = rng.pick(phrases.filter((p) => p.vrai));
  const fausses = rng.shuffle(phrases.filter((p) => !p.vrai)).slice(0, 3);
  return {
    prompt: 'Choisis la phrase vraie d’après la courbe.',
    figure,
    ...choice(
      rng,
      bon.texte,
      fausses.map((p) => ({ label: p.texte, why: p.pourquoi })),
    ),
    hint: 'Vérifie chaque phrase en suivant la courbe de gauche à droite.',
    steps: [
      'Suis la courbe de gauche à droite.',
      'Vérifie les phrases, l’une après l’autre.',
      `Choisis la phrase vraie : **${bon.texte}**`,
    ],
    targetSeconds: 60,
  };
};

// ——— Résoudre un problème ———

const probleme2 = (rng: Rng): QuestionDraft => {
  const { cats, valeurs, figure } = diagramme(rng, 4, 8, 40);
  const [i = 0, j = 1] = rng.shuffle([0, 1, 2, 3]);
  const [haut, bas] = at(valeurs, i) > at(valeurs, j) ? [i, j] : [j, i];
  const a = at(valeurs, haut);
  const b = at(valeurs, bas);
  const bon = a - b;
  const faux = [
    [a + b, 'Tu as additionné. Pour un écart, soustrais.'],
    [a, 'C’est une seule barre. Compare les deux barres.'],
    [bon + 10, 'Tu as compté une dizaine de trop dans la soustraction.'],
    [bon + 1, 'Vérifie la soustraction : tu as une unité de trop.'],
  ] as const;
  const vus = new Set<number>([bon]);
  return {
    prompt: `Choisis l’écart entre « ${at(cats, haut)} » et « ${at(cats, bas)} ».`,
    figure,
    ...choice(
      rng,
      String(bon),
      faux
        .filter(([v]) => !vus.has(v) && vus.add(v))
        .slice(0, 3)
        .map(([v, why]) => ({ label: String(v), why })),
    ),
    hint: 'Lis les deux barres, puis cherche la différence.',
    steps: [`Lis les deux barres : ${a} et ${b}.`, `Soustrais : ${a} − ${b}.`, `Choisis le résultat : **${bon}**.`],
    targetSeconds: 35,
  };
};

const probleme3 = (rng: Rng): QuestionDraft => {
  const { t, case_, figure } = tableau(rng);
  const l = rng.int(0, 2);
  const v = [0, 1, 2].map((c) => case_(l, c));
  const bon = v.reduce((a, b) => a + b, 0);
  const colonne = [0, 1, 2].reduce((a, i) => a + case_(i, l), 0);
  return {
    prompt: `Calcule le total de la ligne « ${at(t.lignes, l)} » du tableau.`,
    figure,
    answer: { kind: 'number', value: r(bon) },
    traps: traps(r(bon), [
      [colonne, 'Tu as additionné une colonne. La ligne se lit de gauche à droite.'],
      [at(v, 0) + at(v, 1), 'Tu as oublié la dernière case de la ligne.'],
      [at(v, 1) + at(v, 2), 'Tu as oublié la première case de la ligne.'],
    ]),
    hint: 'Additionne toutes les cases de la ligne.',
    steps: [
      `Trouve la ligne « ${at(t.lignes, l)} ».`,
      `Additionne ses trois cases : ${v.join(' + ')}.`,
      `Écris le total : **${bon}**.`,
    ],
    targetSeconds: 45,
  };
};

const OBJECTIFS = [
  { quoi: 'livres lus', but: 'La classe veut lire', jours: ['Lundi', 'Mardi', 'Jeudi'] },
  { quoi: 'tickets vendus', but: 'L’école veut vendre', jours: ['Lundi', 'Mardi', 'Jeudi'] },
  { quoi: 'kilos de papier triés', but: 'Les élèves veulent trier', jours: ['Mars', 'Avril', 'Mai'] },
  { quoi: 'tours de piste courus', but: 'L’équipe veut courir', jours: ['Mardi', 'Jeudi', 'Vendredi'] },
] as const;

const probleme4 = (rng: Rng): QuestionDraft => {
  const o = rng.pick(OBJECTIFS);
  const v = distinct(rng, 3, () => rng.int(11, 45));
  const somme = v.reduce((a, b) => a + b, 0);
  const manque = rng.int(7, 30);
  const but = somme + manque;
  const nom = o.quoi.split(' ')[0] ?? '';
  return {
    prompt: `${o.but} ${but} ${nom === 'kilos' ? 'kilos de papier' : nom === 'tours' ? 'tours de piste' : nom} en tout. Lis le diagramme. Combien en manque-t-il ?`,
    figure: {
      kind: 'bars',
      title: o.quoi.charAt(0).toUpperCase() + o.quoi.slice(1),
      bars: o.jours.map((label, i) => ({ label, value: at(v, i) })),
      unit: nom,
    },
    answer: { kind: 'number', value: r(manque) },
    traps: traps(r(manque), [
      [somme, 'C’est ce qui est déjà fait. On cherche ce qui manque.'],
      [but - at(v, 0), 'Tu as retiré une seule barre. Retire les trois.'],
      [but + somme, 'Retire ce qui est déjà fait : soustrais.'],
    ]),
    hint: 'Cherche d’abord ce qui est déjà fait.',
    steps: [
      `Additionne les barres : ${v.join(' + ')} = ${somme}.`,
      `Soustrais à l’objectif : ${but} − ${somme}.`,
      `Écris ce qui manque : **${manque}**.`,
    ],
    targetSeconds: 70,
  };
};

const probleme5 = (rng: Rng): QuestionDraft => {
  const { cats, parts, total, figure } = disque(rng, [
    [2, 4, 4],
    [4, 4, 4, 4],
    [2, 4, 8, 8],
  ]);
  const i = rng.int(0, cats.length - 1);
  const part = at(parts, i);
  const n = total / part;
  const bon = total - n;
  return {
    prompt: `Lis le diagramme circulaire. Combien d’élèves n’ont pas répondu « ${at(cats, i)} » ?`,
    figure,
    answer: { kind: 'number', value: r(bon) },
    traps: traps(r(bon), [
      [n, `C’est le nombre d’élèves qui ont répondu « ${at(cats, i)} ». On cherche les autres.`],
      [total, 'C’est tous les élèves. Retire ceux de la part nommée.'],
      [total - part, 'Tu as retiré le nombre de parts. Calcule d’abord les élèves de cette part.'],
    ]),
    hint: 'Calcule d’abord les élèves de la part nommée.',
    steps: [
      `Calcule la part de « ${at(cats, i)} » : ${total} ÷ ${part} = ${n}.`,
      `Enlève-la de tous les élèves : ${total} − ${n}.`,
      `Écris le résultat : **${bon}**.`,
    ],
    targetSeconds: 70,
  };
};

/** Les deux notions du chapitre « Tableaux et diagrammes » du CM2, avec les identifiants d'origine. */
export function donneesCm2({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  return [
    N(
      id('lire-donnees'),
      'Lire un tableau, un diagramme',
      'Lire et interpréter les données d’un tableau, d’un diagramme en barres, d’un diagramme circulaire ou d’une courbe',
      [
        'Dans un tableau, croise la ligne et la colonne.',
        'Sur un **diagramme en barres** ou une **courbe**, lis la hauteur.',
        'Dans un **diagramme circulaire**, la moitié du disque représente la moitié des réponses.',
      ],
      parNiveau([lireN1, lireN2, lireN3, lireN4, lireN5]),
    ),
    N(
      id('probleme-donnees'),
      'Résoudre un problème avec un tableau',
      'Résoudre des problèmes en une ou deux étapes en utilisant les données d’un tableau, d’un diagramme en barres, d’un diagramme circulaire ou d’une courbe',
      [
        'Repère d’abord les données utiles.',
        'Choisis ensuite : réunir, comparer ou répéter.',
        'Exemple : 20 livres voulus et 12 lus, il en manque 8.',
      ],
      parNiveau([probleme1, probleme2, probleme3, probleme4, probleme5]),
    ),
  ];
}
