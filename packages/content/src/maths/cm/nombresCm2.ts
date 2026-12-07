import { choice, distinct, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { big, NAMES } from '../kit.ts';
import type { Contexte } from './contexte.ts';
import { aRanger, cinqNiveaux, parNiveau, signes } from './niveaux.ts';
import { inWords } from './outils.ts';

/**
 * « Les nombres entiers » au CM2, 5 niveaux (lot ma-cm2-n01). Programme du cycle 3 (17 avril 2025) :
 * nombres s'écrivant avec au plus neuf chiffres (millions, dizaines et centaines de millions) ; diviseurs d'un
 * nombre ≤ 100, tous les diviseurs d'un nombre ≤ 30, multiples communs à deux nombres < 15.
 */

/** Rangs d'un nombre, des unités aux centaines de millions. */
const RANGS = [
  'unités',
  'dizaines',
  'centaines',
  'unités de mille',
  'dizaines de mille',
  'centaines de mille',
  'millions',
  'dizaines de millions',
  'centaines de millions',
] as const;
const rang = (p: number) => RANGS[p] ?? RANGS[0];
/** « des centaines ». */
const des = (p: number) => `des ${rang(p)}`;
const MILLION = 1_000_000;

/** `count` chiffres de 1 à 9, tous différents. */
const chiffres = (rng: Rng, count: number) => rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, count);
const nombre = (digits: readonly number[]) => Number(digits.join(''));
/** Chiffre au rang `p` (0 = unités). */
const chiffreAu = (n: number, p: number) => Math.floor(n / 10 ** p) % 10;
/** Tranche écrite avec 3 chiffres (« 045 »). */
const tranche = (n: number) => String(n).padStart(3, '0');
const millions = (m: number) => `${m} million${m > 1 ? 's' : ''}`;

// ——— Lire et écrire les grands nombres ———

const lireNiveau1 = (rng: Rng): QuestionDraft => {
  const m = rng.int(1, 9);
  const k = nombre(chiffres(rng, 3));
  const n = m * MILLION + k * 1000;
  return {
    prompt: `Comment s’écrit ${big(n)} en lettres ?`,
    ...choice(rng, inWords(n), [
      { label: inWords(k * 1000), why: 'Ce nombre a 7 chiffres : il y a des millions avant les milliers.' },
      { label: inWords(m * 1000 + k), why: `Le ${m} compte des millions, pas des milliers.` },
    ]),
    hint: 'Lis d’abord les millions, puis les milliers.',
    steps: [
      `Coupe en tranches de 3 chiffres, depuis la droite : ${big(n)}.`,
      `Lis le chiffre seul à gauche : ${millions(m)}.`,
      `Lis la tranche suivante : ${k} mille.`,
      `Place les morceaux à la suite : **${inWords(n)}**.`,
    ],
    targetSeconds: 25,
  };
};

const lireNiveau2 = (rng: Rng): QuestionDraft => {
  const m = rng.int(1, 9);
  const k = nombre(chiffres(rng, 2));
  const u = nombre(chiffres(rng, 3));
  const n = m * MILLION + k * 1000 + u;
  return {
    prompt: `Quel nombre s’écrit « ${inWords(n)} » ?`,
    ...choice(rng, big(n), [
      {
        label: big(Number(`${m}${k}${u}`)),
        why: 'Après « million », il faut 3 chiffres pour les milliers : ajoute le 0 qui manque.',
      },
      { label: big(Number(`${m}${k}0${u}`)), why: 'Le 0 se place avant les chiffres des milliers, pas après.' },
      { label: big(m * MILLION + u * 1000 + k), why: 'Ce qui est avant « mille » s’écrit en premier.' },
    ]),
    hint: 'Écris les millions, puis exactement 3 chiffres pour les milliers.',
    steps: [
      `Écris les millions : ${m}.`,
      `Écris les milliers avec 3 chiffres : ${tranche(k)}.`,
      `Écris la fin avec 3 chiffres : ${tranche(u)}.`,
      `Place les trois morceaux côte à côte : **${big(n)}**.`,
    ],
    targetSeconds: 30,
  };
};

const lireNiveau3 = (rng: Rng): QuestionDraft => {
  const m = rng.int(10, 99);
  const k = nombre(chiffres(rng, 3));
  const u = nombre(chiffres(rng, 3));
  const n = m * MILLION + k * 1000 + u;
  return {
    prompt: `Écris en chiffres : « ${inWords(n)} ».`,
    answer: num(n),
    traps: traps(r(n), [
      [m * MILLION + u * 1000 + k, 'Tu as inversé deux tranches : ce qui est avant « mille » s’écrit en premier.'],
      [
        m * MILLION + Math.floor(k / 10) * 1000 + u,
        'Un chiffre a disparu : les milliers s’écrivent toujours avec 3 chiffres.',
      ],
    ]),
    hint: 'Repère les mots « million » et « mille » : ils coupent le nombre.',
    steps: [
      'Cherche les mots « million » et « mille » : ils coupent le nombre en tranches.',
      `Écris les millions : ${m}, puis les milliers : ${k}, puis la fin : ${u}.`,
      `Place les trois morceaux côte à côte : **${big(n)}**.`,
    ],
    targetSeconds: 40,
  };
};

const lireNiveau4 = (rng: Rng): QuestionDraft => {
  const m = rng.int(1, 99);
  const k = rng.pick([0, rng.int(1, 99)]);
  const u = rng.int(1, 99);
  const n = m * MILLION + k * 1000 + u;
  return {
    prompt: `Attention aux zéros ! Écris en chiffres : « ${inWords(n)} ».`,
    answer: num(n),
    traps: traps(r(n), [
      [Number(`${m}${k || ''}${u}`), 'Il manque des zéros : après les millions, chaque tranche compte 3 chiffres.'],
      [m * MILLION + k * 1000 + u * 10, 'Les zéros se placent avant ces chiffres, pas après.'],
    ]),
    hint: 'Chaque tranche a 3 chiffres. Une tranche absente vaut 000.',
    steps: [
      `Écris les millions : ${m}.`,
      `Écris les milliers avec 3 chiffres : ${tranche(k)}.`,
      `Écris la fin avec 3 chiffres : ${tranche(u)}.`,
      `Place les trois morceaux côte à côte : **${big(n)}**.`,
    ],
    targetSeconds: 40,
  };
};

const lireNiveau5 = (rng: Rng): QuestionDraft => {
  const who = rng.pick(NAMES);
  if (rng.int(0, 1) === 0) {
    const m = rng.int(2, 9);
    const k = nombre(chiffres(rng, 3));
    const n = m * MILLION + k * 1000;
    return {
      prompt: `Un jeu a été téléchargé ${inWords(n)} fois. Ce week-end, un million de téléchargements s’ajoutent. Écris en chiffres le nouveau total.`,
      answer: num(n + MILLION),
      traps: traps(r(n + MILLION), [
        [n + 1000, 'Un million, ce n’est pas mille : 1 000 000 a six zéros.'],
        [n + 10 * MILLION, 'Un million s’ajoute au rang des millions, pas à celui des dizaines de millions.'],
      ]),
      hint: 'Écris d’abord le nombre de départ, puis ajoute 1 au rang des millions.',
      steps: [
        `Écris le nombre de départ en chiffres : ${big(n)}.`,
        `Repère le chiffre des millions : ${m}.`,
        `Ajoute 1 à ce chiffre : ${m} + 1 = ${m + 1}. Garde le reste.`,
        `Écris le nouveau total : **${big(n + MILLION)}**.`,
      ],
      targetSeconds: 60,
    };
  }
  const m = rng.int(1, 98);
  const n = m * MILLION + 999_999;
  return {
    prompt: `${who} est le visiteur numéro ${inWords(n)} d’une exposition en ligne. Écris en chiffres le numéro du visiteur suivant.`,
    answer: num(n + 1),
    traps: traps(r(n + 1), [
      [n, 'C’est le numéro annoncé : le suivant compte 1 de plus.'],
      [(m + 1) * 1000, 'Après les millions, il faut encore 6 chiffres : tous des zéros ici.'],
    ]),
    hint: 'Écris le nombre annoncé, puis ajoute 1 : regarde ce que deviennent les 9.',
    steps: [
      `Écris le numéro annoncé en chiffres : ${big(n)}.`,
      'Ajoute 1 : chaque 9 devient 0 et la retenue monte d’un rang.',
      `Ajoute 1 au chiffre des millions : ${m} devient ${m + 1}.`,
      `Écris le numéro suivant : **${big(n + 1)}**.`,
    ],
    targetSeconds: 60,
  };
};

// ——— Valeur d’un chiffre ———

const valeurNiveau1 = (rng: Rng): QuestionDraft => {
  const n = nombre(chiffres(rng, 7));
  const p = rng.int(0, 6);
  const good = chiffreAu(n, p);
  const others = rng.shuffle([0, 1, 2, 3, 4, 5, 6].filter((q) => q !== p)).slice(0, 2);
  return {
    prompt: `Dans ${big(n)}, quel est le chiffre ${des(p)} ?`,
    ...choice(
      rng,
      String(good),
      others.map((q) => ({ label: String(chiffreAu(n, q)), why: `Ça, c’est le chiffre ${des(q)}.` })),
    ),
    hint: 'Pars de la droite : unités, dizaines, centaines, unités de mille…',
    steps: [
      'Pars de la droite : unités, dizaines, centaines, unités de mille.',
      'Continue : dizaines de mille, centaines de mille, puis millions.',
      `Compte les rangs jusqu’à celui ${des(p)}.`,
      `Lis le chiffre à cette place : **${good}**.`,
    ],
    targetSeconds: 20,
  };
};

const valeurNiveau2 = (rng: Rng): QuestionDraft => {
  const n = nombre(chiffres(rng, 7));
  const p = rng.int(3, 6);
  const d = chiffreAu(n, p);
  const v = d * 10 ** p;
  return {
    prompt: `Dans ${big(n)}, quelle est la valeur du chiffre ${d} ?`,
    ...choice(rng, big(v), [
      { label: String(d), why: `${d} est le chiffre : ici, il vaut plus, car il est au rang ${des(p)}.` },
      { label: big(v * 10), why: `Un zéro de trop : le ${d} est au rang ${des(p)}.` },
      { label: big(v / 10), why: `Il manque un zéro : le ${d} est au rang ${des(p)}.` },
    ]),
    hint: `Cherche le rang du ${d}, en partant de la droite.`,
    steps: [
      `Cherche le ${d} : il est au rang ${des(p)}.`,
      `Rappelle-toi : à ce rang, un 1 vaut ${big(10 ** p)}.`,
      `Calcule : ${d} × ${big(10 ** p)} = **${big(v)}**.`,
    ],
    targetSeconds: 25,
  };
};

const valeurNiveau3 = (rng: Rng): QuestionDraft => {
  const len = rng.int(8, 9);
  const n = nombre(chiffres(rng, len));
  const p = rng.int(3, len - 1);
  const d = chiffreAu(n, p);
  const v = d * 10 ** p;
  return {
    prompt: `Combien vaut le chiffre ${d} dans le nombre ${big(n)} ? Écris sa valeur.`,
    answer: num(v),
    traps: traps(r(v), [
      [d, `${d} est le chiffre seul : sa valeur dépend de sa place.`],
      [v * 10, 'Un zéro de trop : compte les chiffres placés à droite.'],
      [v / 10, 'Il manque un zéro : compte les chiffres placés à droite.'],
    ]),
    hint: `Compte les chiffres à droite du ${d} : c’est le nombre de zéros.`,
    steps: [
      `Cherche le ${d} : il est au rang ${des(p)}.`,
      `Rappelle-toi : à ce rang, un 1 vaut ${big(10 ** p)}.`,
      `Calcule : ${d} × ${big(10 ** p)} = **${big(v)}**.`,
    ],
    targetSeconds: 30,
  };
};

const valeurNiveau4 = (rng: Rng): QuestionDraft => {
  const digits = chiffres(rng, 8);
  digits[rng.int(1, 7)] = 0;
  const n = nombre(digits);
  const p = rng.int(1, 6);
  const old = chiffreAu(n, p);
  const next = rng.pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== old));
  const res = n + (next - old) * 10 ** p;
  const wrongRank = n + (next - chiffreAu(n, p - 1)) * 10 ** (p - 1);
  return {
    prompt: `Dans ${big(n)}, remplace le chiffre ${des(p)} par ${next}. Quel nombre obtiens-tu ?`,
    answer: num(res),
    traps: traps(r(res), [
      [wrongRank, `Tu as changé le chiffre ${des(p - 1)}, pas celui ${des(p)}.`],
      [n + next * 10 ** p, 'Remplacer, ce n’est pas ajouter : l’ancien chiffre disparaît.'],
    ]),
    hint: `Repère le rang ${des(p)} en partant de la droite. Garde les autres chiffres.`,
    steps: [
      `Repère le rang ${des(p)} : tu y lis ${old}.`,
      `Remplace ${old} par ${next}. Garde les autres chiffres.`,
      `Écris le nouveau nombre : **${big(res)}**.`,
    ],
    targetSeconds: 40,
  };
};

const valeurNiveau5 = (rng: Rng): QuestionDraft => {
  const n = rng.int(1_000_000, 8_999_999);
  const k = rng.int(2, 8);
  const j = rng.int(2, 9);
  const res = n + k * MILLION + j * 10_000;
  const who = rng.pick(NAMES);
  return {
    prompt: `${who} a ${big(n)} points dans un jeu. Bonus : ${k} jetons de 1 000 000 points et ${j} jetons de 10 000 points. Quel est son nouveau score ?`,
    answer: num(res),
    traps: traps(r(res), [
      [
        n + k * 100_000 + j * 10_000,
        'Un jeton de 1 000 000 change le rang des millions, pas celui des centaines de mille.',
      ],
      [n + k * MILLION, `Tu as oublié les ${j} jetons de 10 000.`],
      [n + k + j, 'Chaque jeton vaut beaucoup plus qu’un point.'],
    ]),
    hint: 'Calcule la valeur de chaque sorte de jetons, puis ajoute rang par rang.',
    steps: [
      `Calcule les gros jetons : ${k} × ${big(MILLION)} = ${big(k * MILLION)}.`,
      `Calcule les petits jetons : ${j} × ${big(10_000)} = ${big(j * 10_000)}.`,
      `Ajoute au score : ${big(n)} + ${big(k * MILLION)} + ${big(j * 10_000)} = **${big(res)}**.`,
    ],
    targetSeconds: 60,
  };
};

// ——— Comparer et ranger ———

const comparerNiveau1 = (rng: Rng): QuestionDraft => {
  const small = rng.int(100_000, 999_999);
  const large = rng.int(MILLION, 9_999_999);
  const [a, b] = rng.int(0, 1) === 1 ? [large, small] : [small, large];
  const sign = a < b ? '<' : '>';
  return {
    prompt: `Quel signe faut-il ? ${big(a)} … ${big(b)}`,
    ...signes(
      sign,
      'Compte les chiffres : le nombre qui en a le plus est le plus grand.',
      'Ces deux nombres ne sont pas égaux : ils n’ont pas autant de chiffres.',
    ),
    hint: 'Compte les chiffres de chaque nombre.',
    steps: [
      `Compte les chiffres de ${big(a)} : il y en a ${String(a).length}.`,
      `Compte les chiffres de ${big(b)} : il y en a ${String(b).length}.`,
      `Conclus : ${big(a)} **${sign}** ${big(b)}.`,
    ],
    targetSeconds: 15,
  };
};

const comparerNiveau2 = (rng: Rng): QuestionDraft => {
  const head = rng.int(1000, 9999);
  const tails = distinct(rng, 4, () => nombre(chiffres(rng, 3)));
  const values = tails.map((t) => head * 1000 + t);
  const max = Math.max(...values);
  return {
    prompt: `Quel est le plus grand nombre : ${values.map(big).join(' ; ')} ?`,
    ...choice(
      rng,
      big(max),
      values
        .filter((v) => v !== max)
        .map((v) => {
          // Premier rang, depuis la gauche, où les deux nombres diffèrent.
          const p = [2, 1, 0].find((q) => chiffreAu(v, q) !== chiffreAu(max, q)) ?? 0;
          return {
            label: big(v),
            why: `Au rang ${des(p)}, ${chiffreAu(max, p)} est plus grand que ${chiffreAu(v, p)} : ${big(max)} dépasse ${big(v)}.`,
          };
        }),
    ),
    hint: 'Le début est le même : regarde les centaines, puis les dizaines si besoin.',
    steps: [
      'Compte les chiffres : les quatre nombres en ont 7 chacun.',
      `Regarde le début : ${big(head * 1000)} est le même partout.`,
      'Compare ensuite les centaines, puis les dizaines et les unités.',
      `Choisis le plus grand : **${big(max)}**.`,
    ],
    targetSeconds: 30,
  };
};

const comparerNiveau3 = (rng: Rng): QuestionDraft => {
  const [x = 1, y = 2, z = 3] = chiffres(rng, 3);
  const head = rng.int(10_000, 99_999) * 1000;
  const values = [
    head + x * 100 + y * 10 + z,
    head + y * 100 + x * 10 + z,
    head + x * 100 + z * 10 + y,
    head + z * 100 + y * 10 + x,
  ];
  const { items, correct } = aRanger(rng, values, (v) => v);
  return {
    prompt: `Range dans l’ordre croissant (du plus petit au plus grand) : ${items.map(big).join(' ; ')}.`,
    answer: { kind: 'order', items: items.map(big), correct },
    hint: 'Le début est le même : compare d’abord les centaines.',
    steps: [
      'Compte les chiffres : les nombres en ont tous autant.',
      'Compare d’abord les centaines, puis les dizaines.',
      `Range-les : **${[...values]
        .sort((a, b) => a - b)
        .map(big)
        .join(' < ')}**.`,
    ],
    targetSeconds: 50,
  };
};

const comparerNiveau4 = (rng: Rng): QuestionDraft => {
  const step = rng.pick([100_000, MILLION]);
  let n = rng.int(1_000_001, 899_999_999);
  while (n % step === 0) n++;
  const low = Math.floor(n / step) * step;
  const high = low + step;
  const accepted = (v: number) => ({ mode: 'text' as const, accepted: [String(v), big(v)] });
  return {
    prompt: `Encadre ${big(n)} entre les deux multiples de ${big(step)} les plus proches.`,
    answer: { kind: 'cloze', parts: ['', ` < ${big(n)} < `, ''], blanks: [accepted(low), accepted(high)] },
    hint: `Garde les chiffres de gauche, puis mets des zéros après. Ajoute enfin ${big(step)}.`,
    steps: [
      `Cherche le multiple de ${big(step)} juste en dessous : ${big(low)}.`,
      `Ajoute ${big(step)} pour trouver celui du dessus : ${big(high)}.`,
      `Écris la réponse : **${big(low)} < ${big(n)} < ${big(high)}**.`,
    ],
    targetSeconds: 55,
  };
};

const CHAINES = ['Lune', 'Soleil', 'Étoile', 'Comète'];

const comparerNiveau5 = (rng: Rng): QuestionDraft => {
  const head = rng.int(11, 98);
  const [x = 1, y = 2, z = 3] = chiffres(rng, 3);
  const values = rng.shuffle([
    head * MILLION + x * 100_000 + y * 10_000 + z * 1000,
    head * MILLION + y * 100_000 + x * 10_000 + z * 1000,
    head * MILLION + x * 100_000 + z * 10_000 + y * 1000,
    (head + 1) * MILLION + rng.int(0, 99) * 1000,
  ]);
  const videos = CHAINES.map((name, i) => ({ name: `Vidéo ${name}`, v: values[i] ?? 0 }));
  const { items, correct } = aRanger(rng, videos, (s) => -s.v);
  return {
    prompt: 'Voici le nombre de vues de quatre vidéos. Range-les, de la plus vue à la moins vue.',
    figure: { kind: 'table', header: true, rows: videos.map((s) => [s.name, `${big(s.v)} vues`]) },
    answer: { kind: 'order', items: items.map((s) => s.name), correct },
    hint: 'Cherche d’abord le plus grand nombre, en comparant de gauche à droite.',
    steps: [
      'Compare d’abord les millions des quatre nombres.',
      'Regarde ensuite les centaines de mille, puis les dizaines de mille.',
      `Range de la plus vue à la moins vue : **${correct.map((i) => items[i]?.name).join(' ; ')}**.`,
    ],
    targetSeconds: 75,
  };
};

// ——— Demi-droite graduée ———

/** Droite de 10 intervalles égaux, de `start` à `start + 10 × step`. */
const droite = (start: number, step: number, labels: readonly number[], points: { name: string; at: number }[]) => ({
  kind: 'numberLine' as const,
  min: start,
  max: start + 10 * step,
  subdivisions: 1 / step,
  labels: labels.map((i) => start + i * step),
  points,
});

const droiteQcm = (rng: Rng, level: 1 | 2): QuestionDraft => {
  const step = level === 1 ? 10_000 : 100_000;
  const start = rng.int(1, 9) * step * 10;
  const k = rng.int(2, 9);
  const at = start + k * step;
  const wrong = [
    { label: big(start + k), why: `Chaque petit trait vaut ${big(step)}, pas 1.` },
    { label: big(at + step), why: 'Tu as compté un trait de trop : compte les intervalles, pas le trait de départ.' },
    { label: big(at - step), why: 'Il manque un trait : compte les intervalles jusqu’à A.' },
  ];
  return {
    prompt: `Chaque petit trait avance de ${big(step)}. Quel nombre est au point A ?`,
    figure: droite(start, step, [0, 10], [{ name: 'A', at }]),
    ...choice(rng, big(at), level === 1 ? wrong.slice(0, 2) : wrong),
    hint: `Pars de ${big(start)} et avance de ${big(step)} à chaque trait.`,
    steps: [
      'Regarde les deux nombres écrits sous la droite.',
      `Pars de ${big(start)} : compte ${k} traits jusqu’à A.`,
      `Calcule : ${big(start)} + ${k} × ${big(step)} = **${big(at)}**.`,
    ],
    targetSeconds: 25,
  };
};

const droiteNiveau3 = (rng: Rng): QuestionDraft => {
  const step = rng.pick([100_000, MILLION, 10 * MILLION]);
  const start = rng.int(1, 8) * step * 10;
  const k = rng.int(2, 9);
  const at = start + k * step;
  return {
    prompt: 'Les 10 intervalles de cette demi-droite sont égaux. Quel nombre repère le point A ?',
    figure: droite(start, step, [0, 10], [{ name: 'A', at }]),
    answer: num(at),
    traps: traps(r(at), [
      [start + k, 'Un intervalle vaut plus que 1 : partage l’écart entre les deux nombres écrits en 10.'],
      [k * step, `La droite ne commence pas à 0 : ajoute ${big(start)}.`],
    ]),
    hint: 'Calcule l’écart entre les deux nombres écrits, puis partage-le en 10.',
    steps: [
      `Calcule l’écart entre les deux nombres écrits : ${big(10 * step)}.`,
      `Partage cet écart en 10 : un intervalle vaut ${big(step)}.`,
      `Compte les intervalles de ${big(start)} jusqu’à A : ${k}.`,
      `Calcule : ${big(start)} + ${k} × ${big(step)} = **${big(at)}**.`,
    ],
    targetSeconds: 40,
  };
};

const droiteNiveau4 = (rng: Rng): QuestionDraft => {
  const step = rng.pick([20_000, 50_000, 200_000, 500_000, 2 * MILLION, 5 * MILLION]);
  const start = rng.int(1, 9) * step * 10;
  const k = rng.pick([0, 1, 3, 4, 5, 6, 8, 9, 10]);
  const at = start + k * step;
  const [first, second] = [start + 2 * step, start + 7 * step];
  return {
    prompt: 'Les traits sont réguliers. Trouve combien vaut un intervalle, puis le nombre au point A.',
    figure: droite(start, step, [2, 7], [{ name: 'A', at }]),
    answer: num(at),
    traps: traps(r(at), [
      [first + k * step, `Compte les intervalles à partir du trait de ${big(first)}, pas du début de la droite.`],
      [first + (k - 2), `Un intervalle ne vaut pas 1 : il y en a 5 entre ${big(first)} et ${big(second)}.`],
    ]),
    hint: `Compte les intervalles entre ${big(first)} et ${big(second)}.`,
    steps: [
      `Compte les intervalles de ${big(first)} à ${big(second)} : il y en a 5.`,
      `Calcule un intervalle : ${big(5 * step)} ÷ 5 = ${big(step)}.`,
      `Pars de ${big(first)}. ${k < 2 ? 'Recule' : 'Avance'} jusqu’à A : ${Math.abs(k - 2)} intervalle${Math.abs(k - 2) > 1 ? 's' : ''}.`,
      `Calcule : ${big(first)} ${k < 2 ? '−' : '+'} ${Math.abs(k - 2)} × ${big(step)} = **${big(at)}**.`,
    ],
    targetSeconds: 55,
  };
};

const droiteNiveau5 = (rng: Rng): QuestionDraft => {
  const step = rng.pick([100_000, 200_000, 500_000]);
  const a = rng.int(1, 4);
  const b = rng.int(a + 3, 9);
  const res = (b - a) * step;
  return {
    prompt:
      'La demi-droite montre le nombre total de visiteurs d’un parc. A est atteint après le premier week-end, B après le dernier. Combien de visiteurs sont venus entre A et B ?',
    figure: droite(
      0,
      step,
      [0, 5],
      [
        { name: 'A', at: a * step },
        { name: 'B', at: b * step },
      ],
    ),
    answer: num(res),
    traps: traps(r(res), [
      [b - a, 'Tu as compté les intervalles : chacun vaut beaucoup plus que 1 visiteur.'],
      [b * step, 'C’est le nombre de visiteurs de l’ouverture jusqu’à B. Retire la partie avant A.'],
    ]),
    hint: 'Trouve d’abord la valeur d’un intervalle grâce aux deux nombres écrits.',
    steps: [
      `Calcule un intervalle : ${big(5 * step)} ÷ 5 = ${big(step)}.`,
      `Multiplie : A, ${a} × ${big(step)} = ${big(a * step)} ; B, ${b} × ${big(step)} = ${big(b * step)}.`,
      `Soustrais : ${big(b * step)} − ${big(a * step)} = **${big(res)}**.`,
    ],
    targetSeconds: 75,
  };
};

// ——— Multiples et diviseurs ———

const diviseursDe = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
const NOMBRES_100 = [36, 42, 45, 48, 54, 56, 60, 63, 64, 72, 75, 80, 81, 84, 90, 96, 100];
const NOMBRES_30 = [6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24, 25, 27, 28, 30];
/** Deux nombres < 15, aucun multiple de l'autre : leur plus petit multiple commun est inférieur à leur produit. */
const COUPLES: readonly (readonly [number, number])[] = [
  [4, 6],
  [6, 8],
  [6, 9],
  [4, 10],
  [6, 10],
  [8, 10],
  [8, 12],
  [9, 12],
  [10, 12],
  [4, 14],
  [6, 14],
  [10, 14],
  [12, 14],
];
const pgcd = (a: number, b: number): number => (b === 0 ? a : pgcd(b, a % b));
const ppcm = (a: number, b: number) => (a * b) / pgcd(a, b);

const multiplesNiveau1 = (rng: Rng): QuestionDraft => {
  const k = rng.int(3, 9);
  const q = rng.int(3, 12);
  const good = k * q;
  const bad = distinct(rng, 2, () => k * rng.int(3, 12) + rng.pick([1, k - 1]))
    .filter((v) => v !== good)
    .slice(0, 2);
  while (bad.length < 2) bad.push(k * (q + bad.length + 1) + 1);
  return {
    prompt: `Quel nombre est un multiple de ${k} ?`,
    ...choice(
      rng,
      String(good),
      bad.map((v) => ({
        label: String(v),
        why: `${v} n’est pas dans la table de ${k} : ${v} = ${k} × ${Math.floor(v / k)} + ${v % k}.`,
      })),
    ),
    hint: `Cherche dans la table de multiplication de ${k}.`,
    steps: [
      `Récite la table de ${k} : ${k}, ${2 * k}, ${3 * k}, ${4 * k}…`,
      'Cherche parmi les propositions le nombre qui est dans cette table.',
      `Vérifie : ${k} × ${q} = ${good}. Choisis **${good}**.`,
    ],
    targetSeconds: 20,
  };
};

const multiplesNiveau2 = (rng: Rng): QuestionDraft => {
  const n = rng.pick(NOMBRES_100);
  const good = rng.pick(diviseursDe(n).filter((d) => d >= 3 && d <= n / 2));
  const bad = rng.shuffle(Array.from({ length: 22 }, (_, i) => i + 3).filter((d) => n % d !== 0)).slice(0, 3);
  return {
    prompt: `Quel nombre est un diviseur de ${n} ?`,
    ...choice(
      rng,
      String(good),
      bad.map((d) => ({
        label: String(d),
        why: `${n} ÷ ${d} ne tombe pas juste : ${n} = ${d} × ${Math.floor(n / d)} + ${n % d}.`,
      })),
    ),
    hint: 'Un diviseur de ce nombre le divise sans laisser de reste.',
    steps: [
      `Essaie de diviser ${n} par chaque proposition.`,
      'Cherche la division qui tombe juste, sans reste.',
      `Vérifie : ${n} = ${good} × ${n / good}. Choisis **${good}**.`,
    ],
    targetSeconds: 30,
  };
};

const multiplesNiveau3 = (rng: Rng): QuestionDraft => {
  const n = rng.pick(NOMBRES_30);
  const list = diviseursDe(n);
  const couples = list.filter((d) => d * d <= n).map((d) => `${d} × ${n / d}`);
  return {
    prompt: `Écris combien de diviseurs a le nombre ${n}, en comptant 1 et ${n}.`,
    answer: num(list.length),
    traps: traps(r(list.length), [
      [list.length - 2, `1 et ${n} divisent ${n} : compte-les aussi.`],
      [list.length + 1, 'Un nombre de trop : chaque division doit tomber juste.'],
    ]),
    hint: `Cherche tous les produits de deux nombres qui donnent ${n}.`,
    steps: [
      `Cherche tous les produits de deux nombres qui donnent ${n}.`,
      `Note ce que tu trouves : ${couples.join(' ; ')}.`,
      `Relève chaque nombre de ces produits : ${list.join(', ')}.`,
      `Compte-les : il y en a **${list.length}**.`,
    ],
    targetSeconds: 60,
  };
};

const multiplesNiveau4 = (rng: Rng): QuestionDraft => {
  const [a, b] = rng.pick(COUPLES);
  const res = ppcm(a, b);
  const liste = (x: number) => Array.from({ length: res / x }, (_, i) => x * (i + 1)).join(', ');
  return {
    prompt: `Écris le plus petit multiple commun à ${a} et à ${b}, différent de 0.`,
    answer: num(res),
    traps: traps(r(res), [
      [a * b, `${a * b} est bien un multiple des deux, mais il y en a un plus petit.`],
      [a + b, `${a + b} n’est pas dans la table de ${a} et dans celle de ${b}.`],
    ]),
    hint: `Écris les premiers multiples de ${a}, puis ceux de ${b}.`,
    steps: [
      `Écris les multiples de ${a} : ${liste(a)}.`,
      `Écris les multiples de ${b} : ${liste(b)}.`,
      `Cherche le premier nombre écrit dans les deux listes : **${res}**.`,
    ],
    targetSeconds: 60,
  };
};

const SITUATIONS = [
  { quoi: 'Deux bus partent ensemble de la gare. Le premier repasse', puis: 'le second', unit: 'min', mot: 'minutes' },
  { quoi: 'Deux phares s’allument ensemble. Le premier clignote', puis: 'le second', unit: 's', mot: 'secondes' },
] as const;

const multiplesNiveau5 = (rng: Rng): QuestionDraft => {
  const [a, b] = rng.pick(COUPLES);
  const res = ppcm(a, b);
  const sit = rng.pick(SITUATIONS);
  return {
    prompt: `${sit.quoi} toutes les ${a} ${sit.mot}, ${sit.puis} toutes les ${b} ${sit.mot}. Dans combien de ${sit.mot} se retrouvent-ils ensemble pour la première fois ?`,
    answer: num(res, sit.unit),
    traps: traps(r(res), [
      [a * b, 'Ils se retrouvent plus tôt : cherche le plus petit multiple commun.'],
      [a + b, `Ils ne se retrouvent pas après ${a + b} ${sit.mot} : ce nombre n’est pas dans les deux tables.`],
    ]),
    hint: `Écris les multiples de ${a}, puis ceux de ${b}.`,
    steps: [
      `Cherche un nombre dans la table de ${a} et dans celle de ${b}.`,
      `Écris les multiples de ${a} : ${Array.from({ length: res / a }, (_, i) => a * (i + 1)).join(', ')}.`,
      `Repère le premier qui est aussi un multiple de ${b} : **${res} ${sit.mot}**.`,
    ],
    targetSeconds: 70,
  };
};

/** Les cinq notions du chapitre, avec les identifiants d'origine. */
export function nombresCm2({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  return [
    N(
      id('lire-nombres'),
      'Lire et écrire les grands nombres',
      'Connaître la suite écrite et la suite orale des nombres jusqu’à 999 999 999',
      [
        'Coupe le nombre en tranches de 3 **chiffres**, depuis la droite : millions, milliers, puis le reste.',
        'Par exemple, « trois millions quarante-cinq » s’écrit 3 000 045.',
        'Mets un 0 à chaque **rang** vide.',
      ],
      parNiveau([lireNiveau1, lireNiveau2, lireNiveau3, lireNiveau4, lireNiveau5]),
    ),
    N(
      id('valeur-chiffre'),
      'Valeur d’un chiffre',
      'Connaître la valeur des chiffres en fonction de leur position dans un nombre',
      [
        'La place d’un **chiffre** change sa valeur : dans 2 540 708, le 5 vaut 500 000.',
        'Compte chaque **rang** depuis la droite : unités, dizaines, centaines, unités de mille…',
        'Après les centaines de mille viennent les millions.',
      ],
      parNiveau([valeurNiveau1, valeurNiveau2, valeurNiveau3, valeurNiveau4, valeurNiveau5]),
      { mental: true },
    ),
    N(
      id('comparer-entiers'),
      'Comparer et ranger des nombres',
      'Comparer, encadrer, intercaler des nombres entiers en utilisant les symboles =, < et > » ; « Ordonner des nombres dans l’ordre croissant ou décroissant',
      [
        'Compte les **chiffres** : le nombre qui en a le plus gagne.',
        'À égalité, compare les chiffres un par un, depuis la gauche.',
        'Écris 980 < 1 020 : le signe < veut dire « plus petit que ».',
      ],
      parNiveau([comparerNiveau1, comparerNiveau2, comparerNiveau3, comparerNiveau4, comparerNiveau5]),
      { mental: true },
    ),
    N(
      id('demi-droite'),
      'Repérer un nombre sur une demi-droite graduée',
      'Placer des nombres et repérer des points sur une demi-droite graduée',
      [
        'Sur une **demi-droite graduée**, chaque **intervalle** a la même taille.',
        'Cherche d’abord combien vaut un intervalle.',
        'De 2 000 000 à 3 000 000 avec 10 intervalles, chacun vaut 100 000.',
      ],
      parNiveau([(rng) => droiteQcm(rng, 1), (rng) => droiteQcm(rng, 2), droiteNiveau3, droiteNiveau4, droiteNiveau5]),
    ),
    N(
      id('multiples'),
      'Multiples et diviseurs',
      'Déterminer si un nombre entier inférieur ou égal à 10 est un diviseur d’un nombre entier donné ou si un nombre entier donné est un multiple d’un nombre entier inférieur ou égal à 10 » ; « Déterminer des diviseurs d’un nombre entier inférieur ou égal à 100 » ; « Déterminer tous les diviseurs d’un nombre entier inférieur ou égal à 30 » ; « Déterminer des multiples communs à deux nombres entiers inférieurs à 15',
      [
        '63 = 7 × 9 : 63 est un **multiple** de 7, et 7 un **diviseur** de 63.',
        'Pour les repérer, appuie-toi sur les tables de multiplication.',
        'Un multiple commun est dans les deux tables.',
      ],
      parNiveau([multiplesNiveau1, multiplesNiveau2, multiplesNiveau3, multiplesNiveau4, multiplesNiveau5]),
      { mental: true },
    ),
  ];
}
