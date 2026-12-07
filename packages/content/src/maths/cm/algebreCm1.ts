import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Figure, QuestionDraft, Skill } from '../../types.ts';
import { NAMES } from '../kit.ts';
import type { Contexte } from './contexte.ts';
import { cinqNiveaux, parNiveau } from './niveaux.ts';

/**
 * « Égalités, suites et programmes » au CM1, 5 niveaux (lot ma-cm1-n04). Programme du cycle 3 (17 avril 2025),
 * sous-partie « Algèbre » : trouver le nombre manquant dans une égalité à trous, exécuter un programme de calcul,
 * identifier et formuler une règle de calcul pour poursuivre une suite de nombres, identifier des régularités et
 * poursuivre une suite de motifs évolutive. (Produire un programme et trouver l'étape n d'un motif sont du CM2.)
 */

/** Tire jusqu'à obtenir une valeur (le tirage peut refuser des cas : doublons, bornes). */
export function tirer<T>(f: () => T | null): T {
  for (let i = 0; i < 1000; i++) {
    const v = f();
    if (v !== null) return v;
  }
  throw new Error('tirage impossible');
}
/** Vrai si toutes les valeurs sont différentes. */
export const toutesDifferentes = (...v: number[]) => new Set(v).size === v.length;

// ——— Égalités à trous ———

const egaliteNiveau1 = (rng: Rng): QuestionDraft => {
  const a = rng.int(11, 39);
  const x = rng.int(6, 29);
  const n = a + x;
  const trou = rng.int(0, 1) === 0 ? `… + ${a}` : `${a} + …`;
  return {
    prompt: `Choisis le nombre qui complète : ${trou} = ${n}`,
    ...choice(rng, String(x), [
      {
        label: String(n + a),
        why: `${n + a} est trop grand : tu as additionné ${n} et ${a}. On cherche ce qu’il faut ajouter à ${a}.`,
      },
      { label: String(n), why: `${n} est le total de l’égalité, pas le nombre qui manque.` },
    ]),
    hint: `Que faut-il ajouter à ${a} pour arriver à ${n} ?`,
    steps: [
      'Regarde l’égalité : les deux côtés doivent valoir pareil.',
      `Cherche ce qu’il faut ajouter à ${a} pour arriver à ${n}.`,
      `Calcule ${n} − ${a} : le nombre qui manque est **${x}**.`,
    ],
    targetSeconds: 15,
  };
};

const egaliteNiveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    return tirer(() => {
      const a = rng.int(5, 30);
      const b = rng.int(5, 40);
      const x = a + b;
      const diff = Math.abs(a - b);
      if (!toutesDifferentes(x, diff, a, b)) return null;
      return {
        prompt: `Choisis le nombre qui complète : … − ${a} = ${b}`,
        ...choice(rng, String(x), [
          { label: String(diff), why: `Ici, on enlève ${a} au nombre cherché : il est donc plus grand que ${b}.` },
          { label: String(b), why: `${b} est le résultat de la soustraction, pas le nombre de départ.` },
          { label: String(a), why: `${a} est le nombre qu’on enlève, pas celui qu’on cherche.` },
        ]),
        hint: `On enlève ${a} au nombre cherché et on obtient ${b}.`,
        steps: [
          `Regarde le trou : on enlève ${a} au nombre cherché.`,
          'Pense à l’inverse : pour retrouver le départ, il faut ajouter.',
          `Calcule ${b} + ${a} : le nombre cherché est **${x}**.`,
        ],
        targetSeconds: 20,
      };
    });
  }
  return tirer(() => {
    const a = rng.int(3, 9);
    const x = rng.int(3, 9);
    const n = a * x;
    if (a === x || !toutesDifferentes(x, n - a, n + a, a, n)) return null;
    return {
      prompt: `Choisis le nombre qui complète : ${a} × … = ${n}`,
      ...choice(rng, String(x), [
        {
          label: String(n - a),
          why: `Pour trouver le nombre qui manque dans une multiplication, on divise : on ne soustrait pas.`,
        },
        {
          label: String(n + a),
          why: `Pour trouver le nombre qui manque dans une multiplication, on divise : on n’additionne pas.`,
        },
        { label: String(a), why: `${a} est déjà écrit dans l’égalité : ce n’est pas le nombre qui manque.` },
      ]),
      hint: `Combien de fois ${a} entre-t-il dans ${n} ?`,
      steps: [
        `Regarde le trou : ${a} fois un nombre vaut ${n}.`,
        `Cherche combien de fois ${a} entre dans ${n}.`,
        `Divise ${n} par ${a} : le nombre cherché est **${x}**.`,
      ],
      targetSeconds: 20,
    };
  });
};

const egaliteNiveau3 = (rng: Rng): QuestionDraft => {
  const a = rng.int(2, 9);
  const b = rng.int(2, 9);
  const ab = a * b;
  const x = tirer(() => {
    const v = rng.int(10, 90);
    return v === ab ? null : v;
  });
  const n = ab + x;
  const enleve = rng.int(0, 1) === 0;
  return {
    prompt: enleve ? `Complète : ${n} − … = ${a} × ${b}` : `Complète : ${a} × ${b} + … = ${n}`,
    answer: num(x),
    traps: traps(r(x), [
      [
        n + ab,
        enleve
          ? `Il faut enlever ${ab} à ${n}, pas l’ajouter.`
          : `${n + ab} est trop grand : ${ab} + ${n + ab} dépasse ${n}.`,
      ],
      [ab, `${ab} est la valeur du côté sans trou, pas le nombre cherché.`],
    ]),
    hint: `Calcule d’abord ${a} × ${b}.`,
    steps: [
      `Calcule d’abord le côté sans trou : ${a} × ${b} = ${ab}.`,
      enleve ? `Cherche ce qu’on enlève à ${n} pour avoir ${ab}.` : `Cherche ce qu’on ajoute à ${ab} pour avoir ${n}.`,
      `Calcule ${n} − ${ab} : la réponse est **${x}**.`,
    ],
    targetSeconds: 30,
  };
};

const egaliteNiveau4 = (rng: Rng): QuestionDraft => {
  const forme = rng.int(0, 2);
  if (forme === 0) {
    const a = rng.int(5, 30);
    const b = rng.int(5, 30);
    const c = tirer(() => {
      const v = rng.int(2, a + b - 2);
      return v === a || v === b ? null : v;
    });
    const s = a + b;
    return {
      prompt: `Complète : ${a} + ${b} = … + ${c}`,
      answer: num(s - c),
      traps: traps(r(s - c), [
        [s, `Le côté gauche vaut ${s}. Il faut encore enlever ${c}.`],
        [s + c, `Les deux côtés doivent valoir pareil : on enlève ${c}, on ne l’ajoute pas.`],
      ]),
      hint: 'Calcule d’abord le côté sans trou.',
      steps: [
        `Calcule le côté sans trou : ${a} + ${b} = ${s}.`,
        `Cherche ce qu’on ajoute à ${c} pour avoir ${s}.`,
        `Calcule ${s} − ${c} : la réponse est **${s - c}**.`,
      ],
      targetSeconds: 35,
    };
  }
  if (forme === 1) {
    return tirer(() => {
      const x = rng.int(2, 12);
      const c = rng.int(3, 12);
      const produit = x * c;
      const a = rng.int(2, 12);
      const b = produit / a;
      if (x === c || !Number.isInteger(b) || b < 2 || b > 12) return null;
      if ((a === x && b === c) || (a === c && b === x)) return null;
      return {
        prompt: `Complète : ${a} × ${b} = … × ${c}`,
        answer: num(x),
        traps: traps(r(x), [
          [produit, `${produit} est la valeur du côté gauche. Il faut ensuite chercher ce qu’on multiplie par ${c}.`],
          [produit - c, 'Pour trouver le nombre qui manque dans une multiplication, on divise : on ne soustrait pas.'],
        ]),
        hint: 'Calcule d’abord le côté sans trou.',
        steps: [
          `Calcule le côté sans trou : ${a} × ${b} = ${produit}.`,
          `Cherche par quoi multiplier ${c} pour avoir ${produit}.`,
          `Divise ${produit} par ${c} : la réponse est **${x}**.`,
        ],
        targetSeconds: 40,
      };
    });
  }
  const c = rng.int(10, 40);
  const b = rng.int(c + 10, 99);
  const droite = b - c;
  const x = rng.int(5, 40);
  const a = droite + x;
  return {
    prompt: `Complète : ${a} − … = ${b} − ${c}`,
    answer: num(x),
    traps: traps(r(x), [
      [a - b, `Il faut aussi tenir compte de ${c}, qui est enlevé à ${b}.`],
      [a - c, `Calcule d’abord ${b} − ${c} : c’est la valeur du côté droit.`],
    ]),
    hint: 'Calcule d’abord le côté sans trou.',
    steps: [
      `Calcule le côté sans trou : ${b} − ${c} = ${droite}.`,
      `Cherche ce qu’on enlève à ${a} pour avoir ${droite}.`,
      `Calcule ${a} − ${droite} : la réponse est **${x}**.`,
    ],
    targetSeconds: 40,
  };
};

const egaliteNiveau5 = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(NAMES);
  const forme = rng.int(0, 2);
  if (forme === 0) {
    const n = rng.int(2, 5);
    const p = rng.int(1, 4);
    const x = rng.int(2, 9);
    const reste = rng.int(2, 15);
    const total = n * p + x + reste;
    return {
      prompt: `${nom} a ${total} € et achète ${n} stylos à ${p} € l’un, plus un cahier. Il lui reste ${reste} €. Complète pour trouver le prix du cahier : ${total} − ${n} × ${p} − … = ${reste}`,
      answer: num(x, '€'),
      traps: traps(r(x), [
        [total - reste, `${total - reste} € paie les stylos et le cahier. Il faut enlever les stylos.`],
        [total - n - reste, `Il y a ${n} stylos à ${p} € : ils coûtent ${n} × ${p} €, pas ${n} €.`],
      ]),
      hint: 'Calcule d’abord le prix des stylos.',
      steps: [
        `Calcule le prix des stylos : ${n} × ${p} = ${n * p} €.`,
        `Enlève-le de ${total} € : il reste ${total - n * p} € avant le cahier.`,
        `Calcule ${total - n * p} − ${reste} : le cahier coûte **${x} €**.`,
      ],
      targetSeconds: 50,
    };
  }
  if (forme === 1) {
    const n = rng.int(3, 7);
    const p = rng.int(4, 12);
    const x = rng.int(5, 40);
    const total = n * p + x;
    return {
      prompt: `Un album a ${total} autocollants en tout. ${n} pages en portent ${p} chacune. Complète pour trouver le nombre d’autocollants des autres pages : ${n} × ${p} + … = ${total}`,
      answer: num(x),
      traps: traps(r(x), [
        [total - p, `Il y a ${n} pages de ${p} autocollants : enlève ${n * p}.`],
        [total, `${total} est le nombre d’autocollants de tout l’album.`],
      ]),
      hint: `Calcule d’abord le nombre d’autocollants des ${n} pages.`,
      steps: [
        `Calcule les autocollants des ${n} pages : ${n} × ${p} = ${n * p}.`,
        `Cherche ce qu’on ajoute à ${n * p} pour avoir ${total}.`,
        `Calcule ${total} − ${n * p} : les autres pages en portent **${x}**.`,
      ],
      targetSeconds: 50,
    };
  }
  const n = rng.int(2, 4);
  const p = rng.int(20, 40);
  const x = rng.int(3, 9);
  const total = n * p + x;
  return {
    prompt: `${total} élèves partent en sortie. ${n} bus de ${p} places sont pleins ; les autres élèves vont en minibus. Complète pour trouver le nombre d’élèves du minibus : ${total} = ${n} × ${p} + …`,
    answer: num(x),
    traps: traps(r(x), [
      [total - n, `Chaque bus transporte ${p} élèves, pas 1 : enlève ${n * p}.`],
      [total - p, `Il y a ${n} bus pleins : enlève ${n} fois ${p}.`],
    ]),
    hint: `Calcule d’abord le nombre d’élèves dans les ${n} bus.`,
    steps: [
      `Calcule les élèves des bus : ${n} × ${p} = ${n * p}.`,
      `Cherche ce qu’on ajoute à ${n * p} pour avoir ${total}.`,
      `Calcule ${total} − ${n * p} : le minibus transporte **${x}** élèves.`,
    ],
    targetSeconds: 55,
  };
};

// ——— Programme de calcul ———

const progNiveau1 = (rng: Rng): QuestionDraft => {
  return tirer(() => {
    const x = rng.int(2, 9);
    const a = rng.int(2, 9);
    const b = rng.int(2, 5);
    const res = x * b + a;
    if (!toutesDifferentes(res, x + a, x * b)) return null;
    return {
      prompt: `Applique ce programme : choisis ${x}, multiplie par ${b}, ajoute ${a}. Quel est le résultat ?`,
      ...choice(rng, String(res), [
        { label: String(x + a), why: `Tu as oublié l’étape « multiplie par ${b} ». Fais toutes les étapes.` },
        { label: String(x * b), why: `Tu as oublié l’étape « ajoute ${a} ». Fais toutes les étapes.` },
      ]),
      hint: 'Fais les étapes une par une, dans l’ordre.',
      steps: [
        `Pars du nombre choisi : ${x}.`,
        `Multiplie par ${b} : ${x} × ${b} = ${x * b}.`,
        `Ajoute ${a} : ${x * b} + ${a} = **${res}**.`,
      ],
      targetSeconds: 20,
    };
  });
};

const progNiveau2 = (rng: Rng): QuestionDraft => {
  return tirer(() => {
    const x = rng.int(2, 12);
    const a = rng.int(2, 9);
    const b = rng.int(2, 6);
    const res = (x + a) * b;
    const faux1 = x + a * b;
    const faux2 = x + a + b;
    const faux3 = x * b;
    if (!toutesDifferentes(res, faux1, faux2, faux3)) return null;
    return {
      prompt: `Applique ce programme : choisis ${x}, ajoute ${a}, multiplie le résultat par ${b}. Quel est le résultat ?`,
      ...choice(rng, String(res), [
        { label: String(faux1), why: `On multiplie le résultat de l’étape d’avant, c’est-à-dire ${x + a}, par ${b}.` },
        { label: String(faux2), why: `Il faut multiplier par ${b}, pas ajouter ${b}.` },
        { label: String(faux3), why: `Tu as oublié l’étape « ajoute ${a} ».` },
      ]),
      hint: 'Le résultat de la première étape sert à la deuxième.',
      steps: [
        `Pars du nombre choisi : ${x}.`,
        `Ajoute ${a} : ${x} + ${a} = ${x + a}.`,
        `Multiplie ce résultat par ${b} : ${x + a} × ${b} = **${res}**.`,
      ],
      targetSeconds: 25,
    };
  });
};

const progNiveau3 = (rng: Rng): QuestionDraft => {
  const x = rng.int(2, 15);
  const a = rng.int(2, 9);
  const b = rng.int(2, 6);
  const m = (x + a) * b;
  const c = rng.int(1, Math.min(9, m - 1));
  const res = m - c;
  return {
    prompt: `Applique ce programme : choisis ${x}, ajoute ${a}, multiplie le résultat par ${b}, enlève ${c}. Quel est le résultat ?`,
    answer: num(res),
    traps: traps(r(res), [
      [x + a * b - c, `On multiplie le résultat de l’étape d’avant, c’est-à-dire ${x + a}, par ${b}.`],
      [m, `Tu as oublié la dernière étape : enlève ${c}.`],
    ]),
    hint: 'Fais les étapes une par une, dans l’ordre.',
    steps: [
      `Ajoute ${a} au nombre choisi : ${x} + ${a} = ${x + a}.`,
      `Multiplie par ${b} : ${x + a} × ${b} = ${m}.`,
      `Enlève ${c} : ${m} − ${c} = **${res}**.`,
    ],
    targetSeconds: 35,
  };
};

const progNiveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const x = rng.int(3, 12);
    const b = rng.int(3, 9);
    const res = x * (b - 1);
    return {
      prompt: `Applique ce programme : choisis ${x}, multiplie par ${b}, puis enlève le nombre choisi au départ. Quel est le résultat ?`,
      answer: num(res),
      traps: traps(r(res), [
        [x * b, 'Tu as oublié la dernière étape : enlève le nombre choisi au départ.'],
        [x * b - b, `Le nombre choisi au départ, c’est ${x}, pas ${b}.`],
      ]),
      hint: 'Quel était le nombre choisi au départ ?',
      steps: [
        `Multiplie ${x} par ${b} : ${x} × ${b} = ${x * b}.`,
        `Cherche le nombre choisi au départ : c’est ${x}, pas ${b}.`,
        `Enlève ${x} : ${x * b} − ${x} = **${res}**.`,
      ],
      targetSeconds: 40,
    };
  }
  const d = rng.int(2, 6);
  const k = rng.int(2, 12);
  const a = rng.int(3, 20);
  const e = rng.int(2, 9);
  const x = a + d * k;
  const res = k + e;
  return {
    prompt: `Applique ce programme : choisis ${x}, enlève ${a}, divise le résultat par ${d}, ajoute ${e}. Quel est le résultat ?`,
    answer: num(res),
    traps: traps(r(res), [
      [k, `Tu as oublié la dernière étape : ajoute ${e}.`],
      [x - a - d + e, `Il faut diviser par ${d}, pas enlever ${d}.`],
    ]),
    hint: 'Fais les étapes une par une, dans l’ordre.',
    steps: [
      `Enlève ${a} au nombre choisi : ${x} − ${a} = ${x - a}.`,
      `Divise ce résultat par ${d} : ${x - a} ÷ ${d} = ${k}.`,
      `Ajoute ${e} : ${k} + ${e} = **${res}**.`,
    ],
    targetSeconds: 45,
  };
};

const JEUX = [
  { objet: 'jetons', groupe: 'équipes', un: 'équipe', egal: 'égales' },
  { objet: 'cartes', groupe: 'paquets', un: 'paquet', egal: 'égaux' },
  { objet: 'billes', groupe: 'sacs', un: 'sac', egal: 'égaux' },
] as const;

const progNiveau5 = (rng: Rng): QuestionDraft => {
  return tirer(() => {
    const jeu = rng.pick(JEUX);
    const nom = rng.pick(NAMES);
    const x = rng.int(2, 12);
    const a = rng.int(2, 9);
    const b = rng.int(2, 5);
    const d = rng.int(2, 5);
    const m = (x + a) * b;
    const c = (m % d) + d * rng.int(0, 3);
    if (c < 1 || m - c < d) return null;
    const res = (m - c) / d;
    return {
      prompt: `Dans un jeu, ${nom} a ${x} ${jeu.objet}. Le jeu applique ce programme : ajouter ${a}, multiplier par ${b}, enlever ${c}, puis partager en ${d} ${jeu.groupe} ${jeu.egal}. Combien de ${jeu.objet} dans chaque ${jeu.un} ?`,
      answer: num(res),
      traps: traps(r(res), [
        [m - c, `Tu as oublié la dernière étape : partage en ${d} ${jeu.groupe}.`],
        [m - c - d, `Partager en ${d}, c’est diviser par ${d}, pas enlever ${d}.`],
      ]),
      hint: 'Fais les étapes une par une, dans l’ordre.',
      steps: [
        `Ajoute ${a} : ${x} + ${a} = ${x + a}. Multiplie par ${b} : ${m}.`,
        `Enlève ${c} : ${m} − ${c} = ${m - c}.`,
        `Divise ${m - c} par ${d} : chaque ${jeu.un} reçoit **${res} ${jeu.objet}**.`,
      ],
      targetSeconds: 60,
    };
  });
};

// ——— Suites de nombres ———

export const liste = (t: readonly number[]) => t.join(' ; ');

const suiteNiveau1 = (rng: Rng): QuestionDraft => {
  const t = rng.int(2, 9);
  const s = tirer(() => {
    const v = rng.int(2, 20);
    return v === t ? null : v;
  });
  const termes = [0, 1, 2, 3].map((i) => s + t * i);
  const bon = `On ajoute ${t}`;
  return {
    prompt: `Observe cette suite : ${liste(termes)} ; … Choisis la règle qui passe d’un nombre au suivant.`,
    ...choice(rng, bon, [
      { label: `On ajoute ${s}`, why: `${s} est le premier nombre de la suite, pas l’écart entre deux nombres.` },
      { label: 'On multiplie par 2', why: `${s} × 2 = ${2 * s}, mais le deuxième nombre est ${s + t}.` },
    ]),
    hint: 'Calcule l’écart entre les deux premiers nombres.',
    steps: [
      `Regarde les deux premiers nombres : ${s} puis ${s + t}.`,
      `Calcule l’écart : ${s + t} − ${s} = ${t}.`,
      `Vérifie avec ${s + t} et ${s + 2 * t} : l’écart est encore ${t}. Réponds : **${bon}**.`,
    ],
    targetSeconds: 20,
  };
};

const suiteNiveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const t = rng.int(2, 9);
    const s = t * 7 + rng.int(1, 9);
    const termes = [0, 1, 2, 3, 4].map((i) => s - t * i);
    const dernier = s - 4 * t;
    const suivant = dernier - t;
    return {
      prompt: `Choisis le nombre qui suit : ${liste(termes)} ; …`,
      ...choice(rng, String(suivant), [
        { label: String(dernier + t), why: `Les nombres diminuent : on enlève ${t}, on n’ajoute pas.` },
        { label: String(dernier - 2 * t), why: `On enlève ${t} une seule fois pour passer au nombre suivant.` },
        { label: String(t), why: `${t} est l’écart entre deux nombres, pas le nombre suivant.` },
      ]),
      hint: 'Les nombres diminuent : de combien à chaque fois ?',
      steps: [
        'Regarde les nombres : ils diminuent.',
        `Calcule l’écart : ${s} − ${s - t} = ${t}.`,
        `Enlève ${t} au dernier nombre : ${dernier} − ${t} = **${suivant}**.`,
      ],
      targetSeconds: 25,
    };
  }
  const s = rng.int(1, 9);
  const termes = [0, 1, 2, 3, 4].map((i) => s * 2 ** i);
  const dernier = 16 * s;
  return {
    prompt: `Choisis le nombre qui suit : ${liste(termes)} ; …`,
    ...choice(rng, String(32 * s), [
      { label: String(24 * s), why: `Chaque nombre est le double du précédent : on ne rajoute pas ${8 * s}.` },
      { label: String(48 * s), why: 'Doubler, c’est multiplier par 2, pas par 3.' },
      { label: String(dernier * 4), why: 'Tu as doublé deux fois : le suivant est le double du dernier nombre.' },
    ]),
    hint: 'Compare deux nombres qui se suivent : que fait-on pour passer de l’un à l’autre ?',
    steps: [
      `Compare ${s} et ${2 * s} : le second est le double du premier.`,
      `Vérifie avec ${2 * s} et ${4 * s} : c’est la même règle.`,
      `Multiplie ${dernier} par 2 : le suivant est **${32 * s}**.`,
    ],
    targetSeconds: 25,
  };
};

const suiteNiveau3 = (rng: Rng): QuestionDraft => {
  const forme = rng.int(0, 2);
  if (forme === 2) {
    const s = rng.int(3, 12);
    const termes = [0, 1, 2, 3, 4].map((i) => s * 2 ** i);
    const dernier = 16 * s;
    return {
      prompt: `Écris le nombre suivant : ${liste(termes)} ; …`,
      answer: num(32 * s),
      traps: traps(r(32 * s), [
        [dernier + 8 * s, `Chaque nombre est le double du précédent : on ne rajoute pas ${8 * s}.`],
        [dernier * 3, 'Doubler, c’est multiplier par 2, pas par 3.'],
      ]),
      hint: 'Compare deux nombres qui se suivent.',
      steps: [
        `Compare ${s} et ${2 * s} : le second est le double du premier.`,
        `Vérifie avec ${2 * s} et ${4 * s} : c’est la même règle.`,
        `Multiplie ${dernier} par 2 : le suivant est **${32 * s}**.`,
      ],
      targetSeconds: 30,
    };
  }
  const monte = forme === 0;
  const t = rng.int(3, 19);
  const s = monte ? rng.int(10, 150) : t * 7 + rng.int(5, 60);
  const signe = monte ? 1 : -1;
  const termes = [0, 1, 2, 3, 4].map((i) => s + signe * t * i);
  const dernier = s + signe * 4 * t;
  const suivant = dernier + signe * t;
  return {
    prompt: `Écris le nombre suivant : ${liste(termes)} ; …`,
    answer: num(suivant),
    traps: traps(r(suivant), [
      [dernier + signe * 2 * t, `Tu as sauté un nombre : le suivant est juste après ${dernier}.`],
      [dernier - signe * t, monte ? 'Les nombres augmentent : on ajoute.' : 'Les nombres diminuent : on enlève.'],
    ]),
    hint: 'Calcule l’écart entre deux nombres qui se suivent.',
    steps: [
      `Regarde les nombres : ils ${monte ? 'augmentent' : 'diminuent'}.`,
      `Calcule l’écart : ${monte ? `${s + t} − ${s}` : `${s} − ${s - t}`} = ${t}.`,
      `${monte ? 'Ajoute' : 'Enlève'} ${t} au dernier nombre : ${dernier} ${monte ? '+' : '−'} ${t} = **${suivant}**.`,
    ],
    targetSeconds: 30,
  };
};

const suiteNiveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const haut = rng.int(3, 9);
    const bas = rng.int(1, haut - 1);
    const s = rng.int(10, 80);
    const longueur = rng.int(5, 7);
    const termes = [s];
    for (let i = 1; i < longueur; i++) termes.push((termes[i - 1] ?? 0) + (i % 2 ? haut : -bas));
    const dernier = termes[longueur - 1] ?? 0;
    const prochain = longueur % 2 ? haut : -bas;
    const precedent = (longueur - 1) % 2 ? haut : -bas;
    const signe = (v: number) => `${v > 0 ? '+' : '−'} ${Math.abs(v)}`;
    return {
      prompt: `Écris le nombre suivant : ${liste(termes)} ; …`,
      answer: num(dernier + prochain),
      traps: traps(r(dernier + prochain), [
        [dernier + precedent, `La règle alterne : la dernière fois, c’était ${signe(precedent)}. Fais l’autre.`],
        [dernier + haut - bas, 'On fait une seule opération pour passer au nombre suivant, pas les deux.'],
      ]),
      hint: 'Calcule les écarts : ils ne sont pas tous pareils.',
      steps: [
        `Regarde les écarts : + ${haut}, puis − ${bas}.`,
        'Remarque : la règle alterne, comme un aller-retour.',
        `Cherche la dernière étape : c’était ${signe(precedent)}. Fais l’autre.`,
        `Calcule ${dernier} ${signe(prochain)} : le suivant est **${dernier + prochain}**.`,
      ],
      targetSeconds: 40,
    };
  }
  const g = rng.int(1, 4);
  const s = rng.int(5, 40);
  const termes = [s];
  for (let i = 0; i < 4; i++) termes.push((termes[i] ?? 0) + g + i);
  const dernier = termes[4] ?? 0;
  const suivant = dernier + g + 4;
  return {
    prompt: `Écris le nombre suivant : ${liste(termes)} ; …`,
    answer: num(suivant),
    traps: traps(r(suivant), [
      [dernier + g + 3, 'L’écart grandit de 1 à chaque fois : il faut un écart de plus.'],
      [dernier + g + 5, 'L’écart grandit de 1, pas de 2.'],
    ]),
    hint: 'Calcule les écarts : ils ne sont pas tous pareils.',
    steps: [
      `Regarde les écarts : ${[0, 1, 2, 3].map((i) => `+ ${g + i}`).join(', ')}.`,
      'Remarque : l’écart grandit de 1 à chaque fois.',
      `Cherche le prochain écart : ${g + 3} + 1 = ${g + 4}.`,
      `Calcule ${dernier} + ${g + 4} : le suivant est **${suivant}**.`,
    ],
    targetSeconds: 40,
  };
};

const suiteNiveau5 = (rng: Rng): QuestionDraft => {
  const t = rng.int(3, 12);
  const s = rng.int(2, 20);
  const n = rng.int(7, 9);
  const termes = [0, 1, 2, 3].map((i) => s + t * i);
  const res = s + (n - 1) * t;
  const forme = rng.int(0, 2);
  const nom = rng.pick(NAMES);
  const texte =
    forme === 0
      ? `Les fauteuils d’une rangée portent les numéros ${liste(termes)} ; … Quel est le numéro du ${n}e fauteuil ?`
      : forme === 1
        ? `Sur une piste, des plots sont placés à ${liste(termes)} ; … mètres du départ. À quelle distance du départ est le ${n}e plot ?`
        : `${nom} compte ses cartes à la fin de chaque mois : ${liste(termes)} ; … Combien y en aura-t-il à la fin du ${n}e mois ?`;
  return {
    prompt: texte,
    answer: num(res, forme === 1 ? 'm' : undefined),
    traps: traps(r(res), [
      [s + n * t, `Entre le 1er et le ${n}e, il y a ${n - 1} écarts, pas ${n}.`],
      [n * t, `Il faut partir du premier nombre, ${s}, puis ajouter les écarts.`],
      [s + 4 * t, 'Ce serait le 5e nombre seulement : continue la suite.'],
    ]),
    hint: 'Trouve la règle, puis compte combien de fois il faut l’appliquer.',
    steps: [
      `Cherche la règle : on ajoute ${t} à chaque fois.`,
      `Compte les écarts : du 1er au ${n}e, il y en a ${n - 1}.`,
      `Multiplie : ${n - 1} × ${t} = ${(n - 1) * t}.`,
      `Ajoute au premier nombre : ${s} + ${(n - 1) * t} = **${res}**.`,
    ],
    targetSeconds: 60,
  };
};

// ——— Suites de motifs ———

/** Motif de carreaux : `n` carreaux rangés par lignes de 6. */
const carreaux = (n: number): [number, number][] =>
  Array.from({ length: n }, (_, i) => [i % 6, Math.floor(i / 6)] as [number, number]);
export const figureMotif = (compte: (k: number) => number): Figure => ({
  kind: 'pattern',
  steps: [1, 2, 3].map((k) => carreaux(compte(k))),
});
export const carr = (n: number) => `${n} carreau${n > 1 ? 'x' : ''}`;
export const etapes = (compte: (k: number) => number) =>
  `Étape 1 : ${carr(compte(1))} ; étape 2 : ${compte(2)} ; étape 3 : ${compte(3)}.`;

const motifNiveau1 = (rng: Rng): QuestionDraft => {
  return tirer(() => {
    const pas = rng.int(2, 4);
    const debut = rng.int(1, 3);
    const compte = (k: number) => debut + pas * (k - 1);
    if (!toutesDifferentes(pas, debut, pas + 1)) return null;
    return {
      prompt: `${etapes(compte)} Choisis combien de carreaux s’ajoutent à chaque étape.`,
      figure: figureMotif(compte),
      ...choice(rng, String(pas), [
        { label: String(debut), why: `${debut} est le nombre de carreaux de l’étape 1, pas ce qui s’ajoute.` },
        {
          label: String(pas + 1),
          why: `Compte encore : de l’étape 1 à l’étape 2, on passe de ${compte(1)} à ${compte(2)}.`,
        },
      ]),
      hint: 'Compare le nombre de carreaux de deux étapes qui se suivent.',
      steps: [
        `Regarde l’étape 1 : ${carr(compte(1))}.`,
        `Regarde l’étape 2 : ${compte(2)} carreaux.`,
        `Calcule l’écart : ${compte(2)} − ${compte(1)} = **${pas}**.`,
      ],
      targetSeconds: 20,
    };
  });
};

const motifNiveau2 = (rng: Rng): QuestionDraft => {
  return tirer(() => {
    const pas = rng.int(2, 4);
    const debut = rng.int(1, 3);
    const compte = (k: number) => debut + pas * (k - 1);
    if (!toutesDifferentes(compte(4), pas * 4, compte(3), compte(5))) return null;
    return {
      prompt: `${etapes(compte)} Choisis le nombre de carreaux de l’étape 4.`,
      figure: figureMotif(compte),
      ...choice(rng, String(compte(4)), [
        { label: String(pas * 4), why: `Il faut partir de ${debut} carreau${debut > 1 ? 'x' : ''}, pas de 0.` },
        { label: String(compte(3)), why: 'C’est le nombre de carreaux de l’étape 3 : continue la suite.' },
        { label: String(compte(5)), why: 'C’est un de trop : c’est l’étape 5, pas la 4.' },
      ]),
      hint: 'Regarde combien de carreaux s’ajoutent à chaque étape.',
      steps: [
        `Calcule ce qui s’ajoute : ${compte(2)} − ${compte(1)} = ${pas}.`,
        `Regarde l’étape 3 : ${compte(3)} carreaux.`,
        `Ajoute ${pas} : ${compte(3)} + ${pas} = **${compte(4)}**.`,
      ],
      targetSeconds: 25,
    };
  });
};

const motifNiveau3 = (rng: Rng): QuestionDraft => {
  const pas = rng.int(2, 4);
  const debut = rng.int(1, 4);
  const compte = (k: number) => debut + pas * (k - 1);
  return {
    prompt: `${etapes(compte)} Combien de carreaux à l’étape 6 ?`,
    figure: figureMotif(compte),
    answer: num(compte(6)),
    traps: traps(r(compte(6)), [
      [pas * 6, `Il faut partir de ${debut} carreau${debut > 1 ? 'x' : ''}, pas de 0.`],
      [compte(7), 'C’est un de trop : c’est l’étape 7, pas la 6.'],
    ]),
    hint: 'Regarde combien de carreaux s’ajoutent à chaque étape.',
    steps: [
      `Calcule ce qui s’ajoute : ${compte(2)} − ${compte(1)} = ${pas}.`,
      `Écris la suite : ${compte(3)} ; ${compte(4)} ; ${compte(5)}…`,
      `Ajoute ${pas} jusqu’à l’étape 6 : le motif a **${compte(6)}** carreaux.`,
    ],
    targetSeconds: 35,
  };
};

const motifNiveau4 = (rng: Rng): QuestionDraft => {
  const pas = rng.int(2, 4);
  const fin = rng.int(5, 9);
  const debut = fin + 4 * pas;
  const compte = (k: number) => debut - pas * (k - 1);
  return {
    prompt: `${etapes(compte)} Combien de carreaux à l’étape 5 ?`,
    figure: figureMotif(compte),
    answer: num(compte(5)),
    traps: traps(r(compte(5)), [
      [compte(4), 'C’est le motif de l’étape 4 : continue la suite.'],
      [debut + 4 * pas, 'Le nombre de carreaux diminue : on enlève, on n’ajoute pas.'],
      [compte(6), 'C’est un de trop : c’est l’étape 6, pas la 5.'],
    ]),
    hint: 'Le motif perd des carreaux à chaque étape : combien ?',
    steps: [
      `Calcule ce qui se perd : ${compte(1)} − ${compte(2)} = ${pas}.`,
      `Écris la suite : ${compte(3)} ; ${compte(4)}…`,
      `Enlève ${pas} pour l’étape 5 : le motif a **${compte(5)}** carreaux.`,
    ],
    targetSeconds: 40,
  };
};

const motifNiveau5 = (rng: Rng): QuestionDraft => {
  const pas = rng.int(2, 4);
  const debut = rng.int(1, 4);
  const compte = (k: number) => debut + pas * (k - 1);
  const nom = rng.pick(NAMES);
  const total = [1, 2, 3, 4, 5].reduce((s, k) => s + compte(k), 0);
  return {
    prompt: `${nom} décore un mur avec des motifs de carreaux. ${etapes(compte)} Combien de carreaux faut-il pour poser les 5 premiers motifs ?`,
    figure: figureMotif(compte),
    answer: num(total),
    traps: traps(r(total), [
      [compte(5), `${compte(5)} carreaux, c’est seulement le 5e motif : il faut les 5 motifs.`],
      [total - compte(5), 'Il manque un motif : il faut poser les 5 premiers.'],
    ]),
    hint: 'Cherche d’abord combien de carreaux a chaque motif.',
    steps: [
      `Calcule ce qui s’ajoute : ${compte(2)} − ${compte(1)} = ${pas}.`,
      `Écris les 5 motifs : ${[1, 2, 3, 4, 5].map(compte).join(' ; ')}.`,
      `Additionne les 5 nombres : il faut **${total}** carreaux.`,
    ],
    targetSeconds: 70,
  };
};

/** Les quatre notions du chapitre « Égalités, suites et programmes », avec les identifiants d'origine. */
export function algebreCm1({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  return [
    N(
      id('egalite-trous'),
      'Égalités à trous',
      'Trouver le nombre manquant dans une égalité à trous',
      [
        'Le signe = veut dire « vaut la même chose » : les deux côtés sont égaux.',
        'Exemple : 178 − … = 6 × 8. Calcule 6 × 8 = 48, puis 178 − 48 = 130.',
      ],
      parNiveau([egaliteNiveau1, egaliteNiveau2, egaliteNiveau3, egaliteNiveau4, egaliteNiveau5]),
      { mental: true },
    ),
    N(
      id('programme-calcul'),
      'Programme de calcul',
      'Exécuter un programme de calcul',
      [
        'On fait les étapes dans l’ordre, une par une, sans en sauter.',
        'Exemple : choisis 5, ajoute 2, multiplie par 4. On obtient 5, puis 7, puis 28.',
      ],
      parNiveau([progNiveau1, progNiveau2, progNiveau3, progNiveau4, progNiveau5]),
      { mental: true },
    ),
    N(
      id('suites'),
      'Suites de nombres',
      'Identifier et formuler une règle de calcul pour poursuivre une suite de nombres',
      [
        'Cherche ce qui se passe d’un nombre au suivant : + 5, − 2, × 2 ?',
        'Parfois la règle alterne, ou l’écart grandit : + 1, puis + 2, puis + 3.',
      ],
      parNiveau([suiteNiveau1, suiteNiveau2, suiteNiveau3, suiteNiveau4, suiteNiveau5]),
      { mental: true },
    ),
    N(
      id('motifs'),
      'Suites de motifs',
      'Identifier des régularités et poursuivre une suite de motifs évolutive',
      [
        'Regarde combien de carreaux s’ajoutent à chaque étape.',
        'Ce nombre reste le même : il te permet de continuer.',
      ],
      parNiveau([motifNiveau1, motifNiveau2, motifNiveau3, motifNiveau4, motifNiveau5]),
    ),
  ];
}
