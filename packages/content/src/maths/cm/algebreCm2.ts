import { choice, num, traps } from '../../build.ts';
import { dec, fmt, r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { big, NAMES } from '../kit.ts';
import { carr, etapes, figureMotif, liste, tirer, toutesDifferentes } from './algebreCm1.ts';
import type { Contexte } from './contexte.ts';
import { at, cinqNiveaux, parNiveau } from './niveaux.ts';

/**
 * « Égalités, suites et programmes » au CM2, 5 niveaux (lot ma-cm2-n04). Programme du cycle 3 (17 avril 2025),
 * sous-partie « Algèbre » du CM2 : trouver le nombre manquant dans une égalité à trous (le signe = relie deux
 * expressions égales), exécuter ou produire un programme de calcul, identifier et formuler une règle pour
 * poursuivre une suite, trouver le nombre d'éléments pour une étape donnée dans une suite de motifs.
 */

/** Centièmes → écriture décimale. */
const c2 = (n: number) => fmt(dec(n, 2));

// ——— Égalités à trous ———

const egaliteNiveau1 = (rng: Rng): QuestionDraft =>
  tirer(() => {
    const a = rng.int(3, 9);
    const x = rng.int(4, 10);
    const n = a * x;
    if (!toutesDifferentes(x, n - a, n + a)) return null;
    const trou = rng.int(0, 1) === 0 ? `… × ${a}` : `${a} × …`;
    return {
      prompt: `Choisis le nombre qui complète : ${trou} = ${n}`,
      ...choice(rng, String(x), [
        {
          label: String(n - a),
          why: `Tu as soustrait. Dans une multiplication à trou, cherche avec la table de ${a}.`,
        },
        { label: String(n + a), why: `Tu as additionné. Cherche plutôt combien de fois ${a} donne ${n}.` },
      ]),
      hint: `Récite la table de ${a}.`,
      steps: [
        `Regarde le trou : un nombre multiplié par ${a} donne ${n}.`,
        `Cherche dans la table de ${a} le résultat ${n}.`,
        `Divise ${n} par ${a} : le nombre qui manque est **${x}**.`,
      ],
      targetSeconds: 20,
    };
  });

const egaliteNiveau2 = (rng: Rng): QuestionDraft =>
  tirer(() => {
    const b = rng.int(12, 60);
    const c = rng.int(12, 60);
    const somme = b + c;
    const a = rng.int(5, somme - 5);
    const x = somme - a;
    if (!toutesDifferentes(x, somme, somme + a, b, c, a)) return null;
    return {
      prompt: `Choisis le nombre qui complète : ${a} + … = ${b} + ${c}`,
      ...choice(rng, String(x), [
        { label: String(somme), why: `${somme} est la valeur du côté droit. Le côté gauche contient déjà ${a}.` },
        { label: String(somme + a), why: `Les deux côtés valent pareil : enlève ${a}, ne l’ajoute pas.` },
        { label: String(b), why: `Recopier ${b} ne suffit pas : ${a} + ${b} ne vaut pas ${somme}.` },
      ]),
      hint: 'Calcule d’abord le côté sans trou.',
      steps: [
        `Calcule le côté sans trou : ${b} + ${c} = ${somme}.`,
        `Cherche ce qu’il faut ajouter à ${a} pour avoir ${somme}.`,
        `Calcule ${somme} − ${a} : le nombre cherché est **${x}**.`,
      ],
      targetSeconds: 30,
    };
  });

const egaliteNiveau3 = (rng: Rng): QuestionDraft => {
  const a = rng.int(4, 9);
  const b = rng.int(4, 9);
  const ab = a * b;
  const x = tirer(() => {
    const v = rng.int(25, 180);
    return v === ab ? null : v;
  });
  const n = ab + x;
  return {
    prompt: rng.int(0, 1) === 0 ? `Complète : ${n} − … = ${a} × ${b}` : `Complète : ${a} × ${b} = ${n} − …`,
    answer: num(x),
    traps: traps(r(x), [
      [n + ab, `Il faut enlever un nombre à ${n} pour tomber sur ${ab}. Ne les additionne pas.`],
      [ab, `${ab} est la valeur du côté sans trou, pas le nombre cherché.`],
    ]),
    hint: `Calcule d’abord ${a} × ${b}.`,
    steps: [
      `Calcule le côté sans trou : ${a} × ${b} = ${ab}.`,
      `Cherche ce qu’on enlève à ${n} pour avoir ${ab}.`,
      `Calcule ${n} − ${ab} : la réponse est **${x}**.`,
    ],
    targetSeconds: 30,
  };
};

const egaliteNiveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    return tirer(() => {
      const a = rng.int(3, 9);
      const x = rng.int(4, 15);
      const produit = a * x;
      const b = rng.int(5, produit - 5);
      const c = produit - b;
      if (!toutesDifferentes(x, produit, produit - a)) return null;
      return {
        prompt: `Complète : ${a} × … = ${b} + ${c}`,
        answer: num(x),
        traps: traps(r(x), [
          [produit, `${produit} est la valeur du côté droit. Cherche ensuite le nombre à multiplier par ${a}.`],
          [produit - a, 'Dans une multiplication à trou, on divise : on ne soustrait pas.'],
        ]),
        hint: 'Calcule d’abord le côté sans trou.',
        steps: [
          `Calcule le côté sans trou : ${b} + ${c} = ${produit}.`,
          `Cherche par quoi multiplier ${a} pour avoir ${produit}.`,
          `Divise ${produit} par ${a} : la réponse est **${x}**.`,
        ],
        targetSeconds: 40,
      };
    });
  }
  const total = rng.int(6, 30) * 100;
  const a = tirer(() => {
    const v = rng.int(105, total - 105);
    return v % 10 === 0 ? null : v;
  });
  const x = total - a;
  return {
    prompt: `Complète : ${c2(a)} + … = ${c2(total)}`,
    answer: num(dec(x, 2)),
    traps: traps(dec(x, 2), [
      [dec(total + a, 2), `Le total est ${c2(total)} : ce qui manque est plus petit que lui.`],
      [dec(x + 100, 2), 'Tu as oublié une retenue : vérifie en additionnant ta réponse.'],
    ]),
    hint: `Cherche l’écart entre ${c2(a)} et ${c2(total)}.`,
    steps: [
      `Regarde le total : ${c2(total)}.`,
      `Écris les nombres avec deux chiffres après la virgule.`,
      `Calcule ${c2(total)} − ${c2(a)} : il manque **${c2(x)}**.`,
    ],
    targetSeconds: 50,
  };
};

const egaliteNiveau5 = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(NAMES);
  const objet = rng.pick([
    { lots: 'cahiers identiques', un: 'un cahier', seul: 'un stylo' },
    { lots: 'places de cinéma identiques', un: 'une place', seul: 'une boisson' },
    { lots: 'pots de peinture identiques', un: 'un pot', seul: 'un pinceau' },
    { lots: 'livres au même prix', un: 'un livre', seul: 'un marque-page' },
  ]);
  const n = rng.int(3, 6);
  const x = rng.int(4, 12);
  const p = tirer(() => {
    const v = rng.int(2, 9);
    return v === x || v === n ? null : v;
  });
  const total = n * x + p;
  return {
    prompt: `${nom} paie ${total} € pour ${n} ${objet.lots} et ${objet.seul} à ${p} €. Complète le prix d’${objet.un} : ${n} × … + ${p} = ${total}`,
    answer: num(x, '€'),
    traps: traps(r(x), [
      [total - p, `${total - p} € est le prix des ${n} ensemble. Partage-le en ${n}.`],
      [total - p - n, `Il y a ${n} fois le même prix : divise par ${n}, ne soustrais pas ${n}.`],
    ]),
    hint: 'Enlève d’abord ce que tu connais déjà.',
    steps: [
      `Enlève le prix connu : ${total} − ${p} = ${total - p}.`,
      `Regarde : il y a ${n} fois le même prix inconnu.`,
      `Divise ${total - p} par ${n} : le prix cherché est **${x} €**.`,
    ],
    targetSeconds: 60,
  };
};

// ——— Programme de calcul : exécuter ou produire ———

const progNiveau1 = (rng: Rng): QuestionDraft =>
  tirer(() => {
    const x = rng.int(11, 25);
    const a = rng.int(3, 9);
    const b = rng.int(3, 9);
    const res = x * b + a;
    if (!toutesDifferentes(res, (x + a) * b, x * b)) return null;
    return {
      prompt: `Applique ce programme : choisis ${x}, multiplie par ${b}, ajoute ${a}. Quel est le résultat ?`,
      ...choice(rng, String(res), [
        { label: String((x + a) * b), why: 'Tu as changé l’ordre : multiplie d’abord, puis ajoute.' },
        { label: String(x * b), why: `Tu as oublié l’étape « ajoute ${a} ».` },
      ]),
      hint: 'Fais les étapes une par une, dans l’ordre.',
      steps: [
        `Pars du nombre choisi : ${x}.`,
        `Multiplie par ${b} : ${x} × ${b} = ${x * b}.`,
        `Ajoute ${a} : ${x * b} + ${a} = **${res}**.`,
      ],
      targetSeconds: 25,
    };
  });

const progNiveau2 = (rng: Rng): QuestionDraft =>
  tirer(() => {
    const x = rng.int(8, 30);
    const a = rng.int(3, 12);
    const b = rng.int(3, 8);
    const c = rng.int(2, 15);
    const res = (x + a) * b - c;
    const faux = [x + a * b - c, (x + a) * b, (x - c + a) * b] as const;
    if (!toutesDifferentes(res, ...faux) || faux[0] <= 0 || faux[2] <= 0) return null;
    return {
      prompt: `Applique ce programme : choisis ${x}, ajoute ${a}, multiplie le résultat par ${b}, enlève ${c}. Quel est le résultat ?`,
      ...choice(rng, String(res), [
        { label: String(faux[0]), why: `Multiplie tout le résultat ${x + a} par ${b}, pas seulement ${a}.` },
        { label: String(faux[1]), why: `Tu as oublié la dernière étape : enlève ${c}.` },
        { label: String(faux[2]), why: `Tu as enlevé ${c} trop tôt : c’est la dernière étape.` },
      ]),
      hint: 'Chaque étape part du résultat précédent.',
      steps: [
        `Ajoute ${a} : ${x} + ${a} = ${x + a}.`,
        `Multiplie ce résultat par ${b} : ${x + a} × ${b} = ${(x + a) * b}.`,
        `Enlève ${c} : ${(x + a) * b} − ${c} = **${res}**.`,
      ],
      targetSeconds: 35,
    };
  });

const progNiveau3 = (rng: Rng): QuestionDraft => {
  const x = rng.int(1, 19) * 10 + 5;
  const b = rng.pick([2, 4, 6, 8]);
  const a = rng.int(11, 49);
  const m = (x * b) / 10;
  const res = m * 10 + a;
  return {
    prompt: `Applique ce programme : choisis ${fmt(dec(x, 1))}, multiplie par ${b}, ajoute ${c2(a * 10)}. Quel est le résultat ?`,
    answer: num(dec(res, 1)),
    traps: traps(dec(res, 1), [
      [dec(m, 0), `Tu as oublié la dernière étape : ajoute ${c2(a * 10)}.`],
      [dec((x + a) * b, 1), 'Fais les étapes dans l’ordre : multiplie avant d’ajouter.'],
    ]),
    hint: 'Calcule la multiplication d’abord.',
    steps: [
      `Multiplie : ${fmt(dec(x, 1))} × ${b} = ${m}.`,
      `Regarde ce qu’il faut ajouter : ${c2(a * 10)}.`,
      `Additionne : ${m} + ${c2(a * 10)} = **${fmt(dec(res, 1))}**.`,
    ],
    targetSeconds: 45,
  };
};

const progNiveau4 = (rng: Rng): QuestionDraft => {
  const x = rng.int(4, 25);
  const b = rng.int(3, 9);
  const a = rng.int(3, 30);
  const res = x * b + a;
  return {
    prompt: `Programme : choisir un nombre, le multiplier par ${b}, ajouter ${a}. On obtient ${res}. Quel nombre a-t-on choisi ?`,
    answer: num(x),
    traps: traps(r(x), [
      [res * b + a, 'Tu as refait le programme sur le résultat. Il faut remonter vers le début.'],
      [res - a, `Il reste une étape à défaire : divise par ${b}.`],
    ]),
    hint: 'Pars de la fin et défais chaque étape.',
    steps: [
      `Pars du résultat et enlève ${a} : ${res} − ${a} = ${res - a}.`,
      `Défais la multiplication : divise ${res - a} par ${b}.`,
      `Vérifie : ${x} × ${b} + ${a} = ${res}. Tu avais choisi **${x}**.`,
    ],
    targetSeconds: 55,
  };
};

type Etape = readonly [string, (v: number) => number];
const ORDRES = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
] as const;

/** Produire un programme : ranger trois instructions ; un seul rangement donne le résultat voulu. */
const progNiveau5 = (rng: Rng): QuestionDraft =>
  tirer(() => {
    const x = rng.int(4, 15);
    const a = rng.int(3, 12);
    const b = rng.int(2, 6);
    const c = rng.int(2, 9);
    const ops: readonly Etape[] = [
      [`ajouter ${a}`, (v) => v + a],
      [`multiplier par ${b}`, (v) => v * b],
      [`enlever ${c}`, (v) => v - c],
    ];
    const applique = (o: readonly number[]) => o.reduce((v, i) => at(ops, i)[1](v), x);
    const bon = rng.pick(ORDRES);
    const cible = applique(bon);
    // Départ plus grand que le nombre enlevé : aucun ordre ne passe sous zéro (hors programme).
    if (x <= c || ORDRES.filter((o) => applique(o) === cible).length !== 1) return null;
    const montre = rng.shuffle([0, 1, 2]);
    const correct = bon.map((i) => montre.indexOf(i));
    if (correct.every((v, i) => v === i)) return null;
    const noms = bon.map((i) => at(ops, i)[0]);
    const nom = rng.pick(NAMES);
    return {
      prompt: `${nom} crée un jeu : en partant de ${x}, on doit obtenir ${cible}. Range les instructions : ${montre.map((i) => at(ops, i)[0]).join(' ; ')}.`,
      answer: { kind: 'order', items: montre.map((i) => at(ops, i)[0]), correct },
      hint: 'Essaie un ordre, calcule, puis compare avec le but.',
      steps: [
        `Pars de ${x} et essaie un ordre.`,
        `Calcule étape par étape, puis compare avec ${cible}.`,
        `Garde l’ordre qui marche : **${noms.join(', puis ')}**.`,
      ],
      targetSeconds: 70,
    };
  });

// ——— Suites de nombres ———

const suiteNiveau1 = (rng: Rng): QuestionDraft =>
  tirer(() => {
    const t = rng.pick([15, 25, 50, 75, 150, 200, 250]);
    const s = rng.int(1, 40) * 10;
    if (s === t) return null;
    const termes = [0, 1, 2, 3].map((i) => big(s + t * i));
    const bon = `On ajoute ${t}`;
    return {
      prompt: `Observe : ${termes.join(' ; ')} ; … Choisis la règle qui passe d’un nombre au suivant.`,
      ...choice(rng, bon, [
        { label: `On ajoute ${s}`, why: `${s} est le premier nombre, pas l’écart entre deux nombres.` },
        { label: 'On multiplie par 2', why: `${s} × 2 = ${2 * s}, mais le deuxième nombre est ${s + t}.` },
      ]),
      hint: 'Calcule l’écart entre les deux premiers nombres.',
      steps: [
        `Regarde les deux premiers nombres : ${s} puis ${s + t}.`,
        `Calcule l’écart : ${s + t} − ${s} = ${t}.`,
        `Vérifie sur les nombres suivants. Réponds : **${bon}**.`,
      ],
      targetSeconds: 20,
    };
  });

const suiteNiveau2 = (rng: Rng): QuestionDraft => {
  const s = rng.int(2, 12);
  const k = rng.pick([2, 3]);
  const termes = [0, 1, 2, 3].map((i) => s * k ** i);
  const dernier = s * k ** 3;
  const suivant = dernier * k;
  return {
    prompt: `Choisis le nombre qui suit : ${liste(termes)} ; …`,
    ...choice(rng, String(suivant), [
      { label: String(dernier + (dernier - at(termes, 2))), why: 'L’écart ne reste pas le même ici.' },
      { label: String(dernier * (k + 1)), why: `On multiplie toujours par ${k}, pas par ${k + 1}.` },
      { label: String(dernier + k), why: `Il ne faut pas ajouter ${k} : on multiplie par ${k}.` },
    ]),
    hint: 'Les écarts grandissent vite : pense à une multiplication.',
    steps: [
      `Compare ${s} et ${s * k} : on a multiplié par ${k}.`,
      `Vérifie avec ${s * k} et ${s * k * k} : même règle.`,
      `Multiplie ${dernier} par ${k} : le suivant est **${suivant}**.`,
    ],
    targetSeconds: 30,
  };
};

const suiteNiveau3 = (rng: Rng): QuestionDraft => {
  const monte = rng.int(0, 1) === 0;
  const t = rng.pick([5, 15, 25, 50, 75, 125]);
  const s = monte ? rng.int(2, 90) * 10 + 5 : t * 6 + rng.int(2, 90) * 10 + 5;
  const signe = monte ? 1 : -1;
  const termes = [0, 1, 2, 3, 4].map((i) => s + signe * t * i);
  const dernier = at(termes, 4);
  const suivant = dernier + signe * t;
  return {
    prompt: `Écris le nombre suivant : ${termes.map(c2).join(' ; ')} ; …`,
    answer: num(dec(suivant, 2)),
    traps: traps(dec(suivant, 2), [
      [dec(dernier - signe * t, 2), monte ? 'Les nombres augmentent : ajoute.' : 'Les nombres diminuent : enlève.'],
      [dec(suivant + signe * t, 2), 'Tu as sauté un nombre : applique la règle une seule fois.'],
    ]),
    hint: 'Écris les nombres avec deux chiffres après la virgule.',
    steps: [
      `Regarde les nombres : ils ${monte ? 'augmentent' : 'diminuent'}.`,
      `Calcule l’écart entre les deux premiers : ${c2(t)}.`,
      `${monte ? 'Ajoute' : 'Enlève'} ${c2(t)} à ${c2(dernier)} : on trouve **${c2(suivant)}**.`,
    ],
    targetSeconds: 40,
  };
};

const suiteNiveau4 = (rng: Rng): QuestionDraft => {
  const k = rng.pick([2, 3]);
  const c = rng.int(1, 5);
  const plus = rng.int(0, 1) === 0;
  const suit = (v: number) => v * k + (plus ? c : -c);
  const s = rng.int(plus ? 1 : 6, 12);
  const termes = [s];
  for (let i = 0; i < 3; i++) termes.push(suit(at(termes, i)));
  const dernier = at(termes, 3);
  const suivant = suit(dernier);
  const signe = plus ? '+' : '−';
  return {
    prompt: `Écris le nombre suivant. La règle a deux opérations : ${liste(termes)} ; …`,
    answer: num(suivant),
    traps: traps(r(suivant), [
      [dernier * k, `Tu as oublié la deuxième opération : ${signe} ${c}.`],
      [dernier * 2 - at(termes, 2), 'L’écart change à chaque fois : ne le recopie pas.'],
    ]),
    hint: 'Essaie de multiplier, puis d’ajouter ou d’enlever un petit nombre.',
    steps: [
      `Calcule ${s} × ${k} = ${s * k}, puis ${signe} ${c} : tu trouves ${termes[1]}.`,
      `Vérifie avec ${termes[1]} et ${termes[2]} : la règle marche.`,
      `Calcule ${dernier} × ${k} ${signe} ${c} : le suivant est **${suivant}**.`,
    ],
    targetSeconds: 60,
  };
};

const suiteNiveau5 = (rng: Rng): QuestionDraft => {
  const t = rng.int(4, 15);
  const s = tirer(() => {
    const v = rng.int(3, 30);
    return v === t ? null : v;
  });
  const n = rng.int(15, 40);
  const termes = liste([0, 1, 2, 3].map((i) => s + t * i));
  const res = s + (n - 1) * t;
  const [texte, unite] = rng.pick([
    [
      `Les poteaux d’une clôture sont à ${termes} ; … mètres du portail. À combien de mètres est le ${n}e poteau ?`,
      'm',
    ],
    [
      `${rng.pick(NAMES)} note son total d’épargne chaque semaine : ${termes} ; … euros. Quel sera ce total la ${n}e semaine ?`,
      '€',
    ],
    [`Les balises d’un jeu de piste portent les numéros ${termes} ; … Quel est le numéro de la ${n}e balise ?`, ''],
  ] as const);
  return {
    prompt: texte,
    answer: num(res, unite || undefined),
    traps: traps(r(res), [
      [s + n * t, `Du 1er au ${n}e, il y a ${n - 1} écarts, pas ${n}.`],
      [n * t, `Pars du premier nombre, ${s}, puis ajoute les écarts.`],
    ]),
    hint: 'Relie le rang et le nombre : combien d’écarts depuis le premier ?',
    steps: [
      `Cherche la règle : on ajoute ${t} à chaque fois.`,
      `Compte les écarts du 1er au ${n}e : il y en a ${n - 1}.`,
      `Multiplie : ${n - 1} × ${t} = ${(n - 1) * t}.`,
      `Ajoute au premier : ${s} + ${(n - 1) * t} = **${res}**.`,
    ],
    targetSeconds: 70,
  };
};

// ——— Suites de motifs ———

const motif = (rng: Rng, pasMax = 5) => {
  const pas = rng.int(2, pasMax);
  const debut = rng.int(1, 6);
  return { pas, debut, compte: (k: number) => debut + pas * (k - 1) };
};

const motifNiveau1 = (rng: Rng): QuestionDraft =>
  tirer(() => {
    const { pas, debut, compte } = motif(rng);
    if (!toutesDifferentes(pas, debut, compte(2))) return null;
    return {
      prompt: `${etapes(compte)} Choisis combien de carreaux s’ajoutent à chaque étape.`,
      figure: figureMotif(compte),
      ...choice(rng, String(pas), [
        { label: String(debut), why: `${debut} est le nombre de carreaux de l’étape 1, pas l’ajout.` },
        { label: String(compte(2)), why: `${compte(2)} est tout le motif 2. Cherche seulement ce qui s’ajoute.` },
      ]),
      hint: 'Compare deux étapes qui se suivent.',
      steps: [
        `Regarde l’étape 1 : ${carr(debut)}.`,
        `Regarde l’étape 2 : ${compte(2)} carreaux.`,
        `Calcule l’écart : ${compte(2)} − ${debut} = **${pas}**.`,
      ],
      targetSeconds: 20,
    };
  });

const motifNiveau2 = (rng: Rng): QuestionDraft =>
  tirer(() => {
    const { pas, debut, compte } = motif(rng);
    const n = rng.int(5, 6);
    if (!toutesDifferentes(compte(n), pas * n, compte(n - 1), compte(n + 1))) return null;
    return {
      prompt: `${etapes(compte)} Choisis le nombre de carreaux de l’étape ${n}.`,
      figure: figureMotif(compte),
      ...choice(rng, String(compte(n)), [
        { label: String(pas * n), why: `Ne fais pas seulement ${n} × ${pas}. L’étape 1 a ${carr(debut)}.` },
        { label: String(compte(n - 1)), why: `C’est l’étape ${n - 1} : continue encore.` },
        { label: String(compte(n + 1)), why: `C’est l’étape ${n + 1} : tu es allé trop loin.` },
      ]),
      hint: 'Trouve ce qui s’ajoute, puis continue la suite.',
      steps: [
        `Calcule l’ajout : ${compte(2)} − ${debut} = ${pas}.`,
        `Écris la suite : ${compte(3)} ; ${compte(4)}…`,
        `Continue jusqu’à l’étape ${n} : **${compte(n)}** carreaux.`,
      ],
      targetSeconds: 30,
    };
  });

/** Nombre de carreaux d'une étape lointaine : « premier motif + (rang − 1) ajouts ». */
const motifEtape = (rng: Rng, min: number, max: number, secondes: number): QuestionDraft => {
  const { pas, debut, compte } = motif(rng, 9);
  const n = rng.int(min, max);
  return {
    prompt: `${etapes(compte)} Combien de carreaux à l’étape ${n} ?`,
    figure: figureMotif(compte),
    answer: num(compte(n)),
    traps: traps(r(compte(n)), [
      [pas * n, `Ne fais pas seulement ${n} × ${pas}. L’étape 1 a ${carr(debut)}.`],
      [debut + pas * n, `De l’étape 1 à l’étape ${n}, il y a ${n - 1} ajouts, pas ${n}.`],
    ]),
    hint: 'Compte le nombre d’ajouts depuis l’étape 1.',
    steps: [
      `Calcule l’ajout : ${compte(2)} − ${debut} = ${pas}.`,
      `Compte les ajouts jusqu’à l’étape ${n} : il y en a ${n - 1}.`,
      `Multiplie : ${n - 1} × ${pas} = ${(n - 1) * pas}.`,
      `Ajoute le premier motif : ${debut} + ${(n - 1) * pas} = **${compte(n)}**.`,
    ],
    targetSeconds: secondes,
  };
};

const motifNiveau3 = (rng: Rng) => motifEtape(rng, 10, 20, 45);
const motifNiveau4 = (rng: Rng) => motifEtape(rng, 40, 100, 60);

const motifNiveau5 = (rng: Rng): QuestionDraft => {
  const { pas, debut, compte } = motif(rng, 9);
  const n = rng.int(12, 40);
  const total = compte(n);
  const nom = rng.pick(NAMES);
  return {
    prompt: `${nom} construit des motifs. ${etapes(compte)} À quelle étape le motif aura-t-il ${total} carreaux ?`,
    figure: figureMotif(compte),
    answer: num(n),
    traps: traps(r(n), [
      [n - 1, `${n - 1} est le nombre d’ajouts. Compte aussi l’étape 1.`],
      [total - debut, `${total - debut} compte les carreaux ajoutés, pas les étapes.`],
    ]),
    hint: 'Enlève le premier motif, puis cherche le nombre d’ajouts.',
    steps: [
      `Calcule l’ajout : ${compte(2)} − ${debut} = ${pas}.`,
      `Enlève le premier motif : ${total} − ${debut} = ${total - debut}.`,
      `Cherche le nombre d’ajouts : ${total - debut} ÷ ${pas} = ${n - 1}.`,
      `Ajoute l’étape 1 : c’est l’étape **${n}**.`,
    ],
    targetSeconds: 75,
  };
};

/** Les quatre notions du chapitre « Égalités, suites et programmes », avec les identifiants d'origine. */
export function algebreCm2({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  return [
    N(
      id('egalite-trous'),
      'Égalités à trous',
      'Trouver le nombre manquant dans une égalité à trous',
      [
        'Le signe = veut dire « vaut la même chose » des deux côtés.',
        'Calcule d’abord le côté sans trou, puis cherche le nombre.',
        'Exemple : 5 + 4 = 7 + 2, car chaque côté vaut 9.',
      ],
      parNiveau([egaliteNiveau1, egaliteNiveau2, egaliteNiveau3, egaliteNiveau4, egaliteNiveau5]),
      { mental: true },
    ),
    N(
      id('programme-calcul'),
      'Programme de calcul',
      'Exécuter ou produire un programme de calcul',
      [
        'Fais les instructions dans l’ordre, une par une.',
        'Exemple : choisis 5, ajoute 2, multiplie par 4 : tu obtiens 28.',
        'Pour retrouver le départ, défais les instructions en partant de la fin.',
      ],
      parNiveau([progNiveau1, progNiveau2, progNiveau3, progNiveau4, progNiveau5]),
      { mental: true },
    ),
    N(
      id('suites'),
      'Suites de nombres',
      'Identifier et formuler une règle de calcul pour poursuivre une suite de nombres',
      [
        'Cherche la règle qui mène d’un nombre au suivant.',
        'Teste-la sur tous les nombres, pas seulement sur les deux premiers.',
        'Elle peut avoir deux opérations, comme « fois 2, puis plus 1 ».',
      ],
      parNiveau([suiteNiveau1, suiteNiveau2, suiteNiveau3, suiteNiveau4, suiteNiveau5]),
      { mental: true },
    ),
    N(
      id('motifs'),
      'Suites de motifs',
      'Trouver le nombre d’éléments pour une étape donnée dans une suite de motifs évolutive',
      [
        'Regarde combien de carreaux s’ajoutent à chaque étape.',
        'De l’étape 1 à l’étape 10, il y a 9 ajouts.',
        'Exemple : on part de 3 et on ajoute 2 : étape 10, 3 + 9 × 2 = 21.',
      ],
      parNiveau([motifNiveau1, motifNiveau2, motifNiveau3, motifNiveau4, motifNiveau5]),
    ),
  ];
}
