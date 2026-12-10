import { choice, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import type { Contexte } from './contexte.ts';
import { at, cinqNiveaux, fixe, parNiveau } from './niveaux.ts';

/**
 * « Le hasard et les chances » au CM1, 5 niveaux (lot ma-cm1-n06). Programme du cycle 3 (17 avril 2025) :
 * identifier les issues possibles d'une expérience aléatoire simple, employer « impossible », « possible »,
 * « certain », « probable », « peu probable », « une chance sur deux », comparer des évènements selon leur
 * probabilité et comprendre que deux issues n'ont pas forcément chacune une chance sur deux. Pas de « a chances
 * sur b » ni de fractions de probabilité avant le CM2 : on compare avec « plus de », « moins de » et « la moitié ».
 */

const MAJ = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const liste = (l: readonly string[]) =>
  l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ou ${at(l, l.length - 1)}`;

// ——— Les issues possibles ———

interface Experience {
  readonly texte: string;
  readonly issues: readonly string[];
  /** Un résultat qui ne peut pas arriver. */
  readonly impossible: string;
}
const EXPERIENCES: readonly Experience[] = [
  { texte: 'On lance une pièce de monnaie.', issues: ['pile', 'face'], impossible: 'les deux' },
  { texte: 'On lance un dé à 6 faces.', issues: ['1', '2', '3', '4', '5', '6'], impossible: '7' },
  {
    texte: 'On tire une carte parmi les quatre couleurs d’un jeu : cœur, carreau, trèfle, pique.',
    issues: ['cœur', 'carreau', 'trèfle', 'pique'],
    impossible: 'étoile',
  },
  {
    texte: 'On fait tourner une roue partagée en trois secteurs : rouge, bleu, vert.',
    issues: ['rouge', 'bleu', 'vert'],
    impossible: 'jaune',
  },
  { texte: 'On tire au hasard un jeton numéroté de 1 à 4.', issues: ['1', '2', '3', '4'], impossible: '5' },
  { texte: 'On lance un dé à 4 faces numérotées de 1 à 4.', issues: ['1', '2', '3', '4'], impossible: '0' },
];

export const issesN1 = (rng: Rng): QuestionDraft => {
  const e = rng.pick(EXPERIENCES);
  const complete = liste(e.issues);
  const manque = e.issues.length > 2 ? liste(e.issues.slice(0, -1)) : at(e.issues, 0);
  const en_trop = liste([...e.issues, e.impossible]);
  return {
    prompt: `${e.texte} Choisis la liste de toutes les issues possibles.`,
    ...choice(rng, complete, [
      { label: manque, why: 'Il manque au moins une issue : ce résultat peut aussi arriver.' },
      { label: en_trop, why: `« ${e.impossible} » ne peut jamais arriver : ce n’est pas une issue.` },
    ]),
    hint: 'Une issue est un résultat qui peut arriver.',
    steps: [
      'Imagine l’expérience, puis note chaque résultat possible.',
      'Vérifie que tu n’as oublié aucun résultat et que tous peuvent arriver.',
      `Choisis la liste complète : **${complete}**.`,
    ],
    targetSeconds: 25,
  };
};

const MOTS: readonly { texte: string; n: number }[] = [
  { texte: 'On lance un dé à 6 faces numérotées de 1 à 6.', n: 6 },
  { texte: 'On lance une pièce de monnaie.', n: 2 },
  { texte: 'On tire une carte parmi les quatre couleurs d’un jeu.', n: 4 },
  { texte: 'On fait tourner une roue de 8 secteurs numérotés de 1 à 8.', n: 8 },
  { texte: 'On tire une lettre au hasard dans le mot LIVRE.', n: 5 },
  { texte: 'On tire une lettre au hasard dans le mot PLUME.', n: 5 },
  { texte: 'On tire un jeton numéroté de 1 à 10.', n: 10 },
];

const issesN2 = (rng: Rng): QuestionDraft => {
  const m = rng.pick(MOTS);
  const faux: [number, string][] = [
    [m.n - 1, 'Tu as oublié une issue. Liste-les une par une pour ne pas en oublier.'],
    [m.n + 1, 'Tu as compté une issue de trop. Chaque issue ne compte qu’une fois.'],
    [1, 'Une seule issue est celle qu’on espère. Il y a plusieurs résultats possibles.'],
    [m.n * 2, 'Tu as compté deux fois chaque issue. Compte chaque résultat une seule fois.'],
  ];
  const vus = new Set<number>([m.n]);
  const utiles = faux.filter(([v]) => v > 0 && !vus.has(v) && vus.add(v)).slice(0, 3);
  return {
    prompt: `${m.texte} Choisis le nombre d’issues possibles.`,
    ...choice(
      rng,
      String(m.n),
      utiles.map(([v, why]) => ({ label: String(v), why })),
    ),
    hint: 'Liste les résultats un par un, puis compte-les.',
    steps: [
      'Imagine l’expérience, puis liste chaque résultat possible.',
      'Compte chaque résultat une seule fois.',
      `Choisis le nombre d’issues : **${m.n}**.`,
    ],
    targetSeconds: 25,
  };
};

const COULEURS = ['rouge', 'bleue', 'verte', 'jaune', 'noire', 'blanche', 'orange'];
const issesN3 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const n = rng.int(3, 7);
    const cs = rng.shuffle(COULEURS).slice(0, n);
    return {
      prompt: `Un sac contient ${n} boules de couleurs toutes différentes : ${cs.join(', ')}. On tire une boule. Écris le nombre d’issues.`,
      answer: { kind: 'number', value: r(n) },
      traps: traps(r(n), [
        [n - 1, 'Tu as oublié une couleur. Compte chaque couleur une fois.'],
        [n + 1, 'Tu as compté une couleur de trop. Compte seulement celles du sac.'],
        [1, 'On ne tire qu’une boule, mais plusieurs résultats sont possibles.'],
      ]),
      hint: 'Chaque couleur est une issue.',
      steps: [
        'Lis les couleurs du sac, une par une.',
        'Compte-les : chaque boule est d’une couleur différente.',
        `Écris le nombre d’issues : **${n}**.`,
      ],
      targetSeconds: 25,
    };
  }
  const n = rng.pick([6, 8, 10, 12, 20]);
  return {
    prompt: `On tire un jeton numéroté de 1 à ${n}. Écris le nombre d’issues possibles.`,
    answer: { kind: 'number', value: r(n) },
    traps: traps(r(n), [
      [n - 1, 'Tu as oublié une issue. Le numéro 1 compte aussi.'],
      [n + 1, `Il n’y a pas de jeton ${n + 1}. Ne compte pas ce numéro.`],
      [1, 'On ne tire qu’un jeton, mais plusieurs résultats sont possibles.'],
    ]),
    hint: 'Chaque numéro de jeton est une issue.',
    steps: [
      `Écris les numéros : de 1 à ${n}.`,
      'Compte chaque numéro une seule fois.',
      `Écris le nombre d’issues : **${n}**.`,
    ],
    targetSeconds: 25,
  };
};

const issesN4 = (rng: Rng): QuestionDraft => {
  const a = rng.int(2, 9);
  const b = a + rng.int(4, 12);
  const n = b - a + 1;
  return {
    prompt: `On tire un jeton numéroté de ${a} à ${b} (les jetons ${a} et ${b} sont dans le sac). Écris le nombre d’issues possibles.`,
    answer: { kind: 'number', value: r(n) },
    traps: traps(r(n), [
      [b - a, `Tu as soustrait ${a} à ${b} : le jeton ${a} compte aussi. Ajoute-le.`],
      [b, `Il n’y a pas de jeton de 1 à ${a - 1}. Ne les compte pas.`],
      [b - a + 2, 'Tu as compté une issue de trop. Compte chaque numéro une seule fois.'],
    ]),
    hint: `Le jeton ${a} compte aussi : il est dans la liste.`,
    steps: [
      `Calcule l’écart entre les deux numéros extrêmes : ${b} − ${a} = ${b - a}.`,
      `Ajoute le premier jeton, car le numéro ${a} compte aussi.`,
      `Écris le nombre d’issues : **${n}**.`,
    ],
    targetSeconds: 40,
  };
};

const issesN5 = (rng: Rng): QuestionDraft => {
  const k = rng.int(3, 4);
  const couleurs = rng.shuffle(['rouge', 'bleu', 'vert', 'jaune']).slice(0, k);
  const nb = couleurs.map(() => rng.int(1, 3));
  const total = nb.reduce((a, b) => a + b, 0);
  return {
    prompt: `Une roue de kermesse a ${total} secteurs égaux : ${couleurs.map((c, i) => `${nb[i]} ${c}${(nb[i] ?? 0) > 1 ? 's' : ''}`).join(', ')}. On note la couleur du secteur sur lequel la roue s’arrête. Écris le nombre d’issues possibles.`,
    answer: { kind: 'number', value: r(k) },
    traps: traps(r(k), [
      [
        total,
        'Tu as compté les secteurs. On note la couleur : deux secteurs de la même couleur donnent la même issue.',
      ],
      [k + 1, 'Tu as compté une couleur de trop. Compte seulement les couleurs de la roue.'],
      [k - 1, 'Tu as oublié une couleur. Compte chaque couleur une fois.'],
    ]),
    hint: 'On note la couleur : combien de couleurs différentes vois-tu ?',
    steps: [
      'Relis ce que l’on note : la couleur du secteur.',
      `Compte les couleurs différentes (${couleurs.join(', ')}), sans compter les ${total} secteurs.`,
      `Écris le nombre d’issues : **${k}**.`,
    ],
    targetSeconds: 45,
  };
};

// ——— Certain, possible, impossible ———

const OBJETS = [
  { un: 'une boule', sg: 'boule', pl: 'boules', f: true },
  { un: 'une bille', sg: 'bille', pl: 'billes', f: true },
  { un: 'un jeton', sg: 'jeton', pl: 'jetons', f: false },
  { un: 'un bonbon', sg: 'bonbon', pl: 'bonbons', f: false },
];
const COUL = ['rouge', 'bleu', 'vert', 'jaune'];

/** « 1 jeton vert », « 3 jetons verts » : nom et couleur accordés avec le nombre. */
const g = (n: number, o: (typeof OBJETS)[number], couleur: string) =>
  `${n} ${n > 1 ? o.pl : o.sg} ${couleur}${n > 1 ? 's' : ''}`;

/** Accord de la couleur avec l'objet (« une boule rouge », « un jeton rouge »). */
const accord = (couleur: string, f: boolean) => {
  if (!f) return couleur;
  return couleur === 'bleu' ? 'bleue' : couleur === 'vert' ? 'verte' : couleur === 'jaune' ? 'jaune' : couleur;
};

const chancesN1 = (rng: Rng): QuestionDraft => {
  const [c1, c2] = rng.shuffle(COUL);
  const o = rng.pick(OBJETS);
  const n = rng.int(4, 9);
  const type = rng.pick(['certain', 'impossible', 'possible'] as const);
  const sac =
    type === 'possible'
      ? `${g(n, o, accord(c1 ?? 'rouge', o.f))} et ${g(n, o, accord(c2 ?? 'bleu', o.f))}`
      : g(n, o, accord(c1 ?? 'rouge', o.f));
  const but = type === 'impossible' ? c2 : c1;
  const MOT = { certain: 'Certain', possible: 'Possible', impossible: 'Impossible' } as const;
  return {
    prompt: `Un sac contient ${sac}. On tire ${o.un} sans regarder. Complète : tirer ${o.un} ${accord(but ?? 'rouge', o.f)} est…`,
    ...fixe(['Certain', 'Possible', 'Impossible'], MOT[type], (opt) =>
      opt === 'Certain'
        ? 'Certain veut dire : ça arrive à coup sûr. Ici, ce n’est pas le cas.'
        : opt === 'Impossible'
          ? 'Impossible veut dire : ça n’arrive jamais. Ici, ça peut arriver.'
          : 'Possible veut dire : ça peut arriver, mais pas à coup sûr. Ici, ce n’est pas le cas.',
    ),
    hint: 'Regarde les couleurs qui sont dans le sac.',
    steps: [
      `Lis ce que contient le sac : ${sac}.`,
      `Demande-toi : tirer ${o.un} ${accord(but ?? 'rouge', o.f)}, ça arrive à coup sûr, parfois ou jamais ?`,
      `Choisis le mot : **${MOT[type].toLowerCase()}**.`,
    ],
    targetSeconds: 20,
  };
};

const chancesN2 = (rng: Rng): QuestionDraft => {
  const c1 = rng.pick(COUL);
  const c2 = rng.pick(COUL.filter((c) => c !== c1));
  const o = rng.pick(OBJETS);
  const total = rng.pick([8, 10, 12]);
  const type = rng.pick(['certain', 'impossible', 'probable', 'peu'] as const);
  const rouges =
    type === 'certain'
      ? total
      : type === 'impossible'
        ? 0
        : type === 'probable'
          ? total - rng.int(1, 2)
          : rng.int(1, 2);
  const autres = total - rouges;
  const parties = [
    ...(rouges > 0 ? [g(rouges, o, accord(c1, o.f))] : []),
    ...(autres > 0 ? [g(autres, o, accord(c2, o.f))] : []),
  ];
  const MOT = { certain: 'Certain', impossible: 'Impossible', probable: 'Probable', peu: 'Peu probable' } as const;
  return {
    prompt: `Un sac contient ${parties.join(' et ')}. On tire ${o.un} sans regarder. Complète : tirer ${o.un} ${accord(c1, o.f)} est…`,
    ...fixe(['Impossible', 'Peu probable', 'Probable', 'Certain'], MOT[type], (opt) =>
      opt === 'Certain'
        ? 'Certain : tous les objets du sac conviennent. Ici, il y en a qui ne conviennent pas.'
        : opt === 'Impossible'
          ? 'Impossible : aucun objet ne convient. Ici, au moins un convient.'
          : opt === 'Probable'
            ? 'Probable : plus de la moitié des objets conviennent. Ici, ce n’est pas le cas.'
            : 'Peu probable : moins de la moitié des objets conviennent. Ici, ce n’est pas le cas.',
    ),
    hint: 'Compare le nombre d’objets qui conviennent à la moitié du sac.',
    steps: [
      `Compte les objets qui conviennent : ${rouges} sur ${total}.`,
      `Compare avec la moitié du sac : ${total / 2} objets.`,
      `Choisis le mot : **${MOT[type].toLowerCase()}**.`,
    ],
    targetSeconds: 30,
  };
};

/** Mots justes : « possible » reste juste quand l'évènement est aussi probable ou peu probable (programme du CM1). */
const motsAcceptes = (type: 'certain' | 'impossible' | 'possible', n: number, m: number) => {
  const mots: string[] = [type];
  if (type === 'possible') mots.push(n > m ? 'probable' : 'peu probable');
  return mots.flatMap((x) => [x, MAJ(x), `c’est ${x}`, `c'est ${x}`]);
};

const chancesN3 = (rng: Rng): QuestionDraft => {
  const type = rng.pick(['certain', 'impossible', 'possible'] as const);
  const o = rng.pick(OBJETS);
  const [c1, c2, c3] = rng.shuffle(COUL);
  const n = rng.int(2, 6);
  const m = rng.pick([2, 3, 4, 5, 6].filter((x) => x !== n));
  const sac =
    type === 'certain'
      ? g(n + m, o, accord(c1 ?? 'rouge', o.f))
      : `${g(n, o, accord(c1 ?? 'rouge', o.f))} et ${g(m, o, accord(c2 ?? 'bleu', o.f))}`;
  const but = type === 'impossible' ? c3 : c1;
  return {
    prompt: `Un sac contient ${sac}. On tire ${o.un} sans regarder. Écris le mot qui convient : tirer ${o.un} ${accord(but ?? 'rouge', o.f)} est…`,
    answer: { kind: 'text', accepted: motsAcceptes(type, n, m) },
    hint: 'Le mot dit si ça arrive à coup sûr, parfois ou jamais.',
    steps: [
      `Lis ce que contient le sac, couleur par couleur : ${sac}.`,
      `Demande-toi : la couleur ${accord(but ?? 'rouge', o.f)} est-elle toujours là, parfois là ou jamais là ?`,
      `Écris le mot : **${type}**.`,
    ],
    targetSeconds: 25,
  };
};

const chancesN4 = (rng: Rng): QuestionDraft => {
  const o = rng.pick(OBJETS);
  const [c1, c2] = rng.shuffle(COUL);
  const a = rng.int(3, 8);
  const b = rng.int(2, 6);
  return {
    prompt: `Un sac contient ${g(a, o, accord(c1 ?? 'rouge', o.f))} et ${g(b, o, accord(c2 ?? 'bleu', o.f))}. Combien de ${o.pl} ${accord(c2 ?? 'bleu', o.f)}s faut-il retirer pour qu’il soit certain de tirer ${o.un} ${accord(c1 ?? 'rouge', o.f)} ?`,
    answer: { kind: 'number', value: r(b) },
    traps: traps(r(b), [
      [1, 'Il reste encore des ' + o.pl + ' d’une autre couleur : tirer la bonne couleur n’est pas encore certain.'],
      [a + b, 'Si tu retires tout, il n’y a plus rien à tirer. Garde les bonnes couleurs.'],
      [a, `Ce sont les ${o.pl} ${accord(c1 ?? 'rouge', o.f)}s qu’on veut garder. Retire les autres.`],
    ]),
    hint: 'Pour que ce soit certain, il ne doit rester que la bonne couleur.',
    steps: [
      'Repère ce qu’il faut garder : seulement la bonne couleur.',
      'Repère ce qu’il faut retirer : toutes les autres couleurs.',
      `Compte les ${o.pl} à retirer : **${b}**.`,
    ],
    targetSeconds: 40,
  };
};

const chancesN5 = (rng: Rng): QuestionDraft => {
  const o = rng.pick(OBJETS);
  const [c1, c2, c3] = rng.shuffle(COUL);
  const a = rng.int(2, 6);
  const b = rng.int(2, 5);
  const c = rng.int(2, 5);
  const n1 = accord(c1 ?? 'rouge', o.f);
  const n2 = accord(c2 ?? 'bleu', o.f);
  const n3 = accord(c3 ?? 'vert', o.f);
  return {
    prompt: `Au jeu de la kermesse, un sac contient ${g(a, o, n1)}, ${g(b, o, n2)} et ${g(c, o, n3)}. Combien de ${o.pl} faut-il retirer pour qu’il soit certain de tirer ${o.un} ${n1} ?`,
    answer: { kind: 'number', value: r(b + c) },
    traps: traps(r(b + c), [
      [b, `Il reste des ${o.pl} ${n3}s : ce n’est pas encore certain.`],
      [c, `Il reste des ${o.pl} ${n2}s : ce n’est pas encore certain.`],
      [a + b + c, 'Si tu retires tout, il n’y a plus rien à tirer. Garde les bonnes couleurs.'],
      [a, `Ce sont les ${o.pl} ${n1}s qu’on veut garder. Retire les autres.`],
    ]),
    hint: 'Pour que ce soit certain, il ne doit rester que la bonne couleur.',
    steps: [
      `Garde les ${o.pl} ${n1}s, puis repère les deux autres couleurs : ${n2} (${b}) et ${n3} (${c}).`,
      `Additionne les ${o.pl} à retirer : ${b} + ${c}.`,
      `Écris le nombre à retirer : **${b + c}**.`,
    ],
    targetSeconds: 50,
  };
};

// ——— Comparer des chances ———

export const comparerN1 = (rng: Rng): QuestionDraft => {
  const o = rng.pick(OBJETS);
  const [c1, c2] = rng.shuffle(COUL);
  const a = rng.int(6, 10);
  const b = rng.int(1, 3);
  const rougeGagne = rng.int(0, 1) === 0;
  const n1 = rougeGagne ? a : b;
  const n2 = rougeGagne ? b : a;
  const bon = MAJ((rougeGagne ? c1 : c2) ?? 'rouge');
  const autre = MAJ((rougeGagne ? c2 : c1) ?? 'bleu');
  return {
    prompt: `Un sac contient ${g(n1, o, accord(c1 ?? 'rouge', o.f))} et ${g(n2, o, accord(c2 ?? 'bleu', o.f))}. Choisis la couleur qui a le plus de chances d’être tirée.`,
    ...choice(rng, bon, [
      { label: autre, why: 'La couleur qui a le plus d’objets dans le sac a le plus de chances.' },
      { label: 'Autant de chances', why: 'Il n’y a pas le même nombre d’objets de chaque couleur.' },
    ]),
    hint: 'Quelle couleur a le plus d’objets dans le sac ?',
    steps: [
      `Lis le nombre d’objets de chaque couleur : ${n1} ${c1 ?? 'rouge'} et ${n2} ${c2 ?? 'bleu'}.`,
      `Compare ${n1} et ${n2} : le plus grand nombre donne le plus de chances.`,
      `Choisis la couleur : **${bon}**.`,
    ],
    targetSeconds: 20,
  };
};

const comparerN2 = (rng: Rng): QuestionDraft => {
  const o = rng.pick(OBJETS);
  const [c1, c2] = rng.shuffle(COUL);
  const gagnant = rng.int(2, 4);
  const autresA = rng.int(1, 3);
  const autresB = autresA + rng.int(3, 6);
  const aMieux = rng.int(0, 1) === 0;
  const n1 = accord(c1 ?? 'rouge', o.f);
  const n2 = accord(c2 ?? 'bleu', o.f);
  const sacA = aMieux ? autresA : autresB;
  const sacB = aMieux ? autresB : autresA;
  const bon = aMieux ? 'Le sac A' : 'Le sac B';
  return {
    prompt: `Pour gagner, il faut tirer ${o.un} ${n1}. Le sac A contient ${g(gagnant, o, n1)} et ${g(sacA, o, n2)}. Le sac B contient ${g(gagnant, o, n1)} et ${g(sacB, o, n2)}. Choisis le sac où gagner est le plus probable.`,
    ...choice(rng, bon, [
      {
        label: aMieux ? 'Le sac B' : 'Le sac A',
        why: `Ce sac a plus de ${o.pl} ${n2}s : les ${n1}s sont plus « noyés » et ont moins de chances.`,
      },
      {
        label: 'C’est pareil',
        why: `Même nombre de ${n1}s, mais pas le même nombre de ${n2}s : les chances changent.`,
      },
      { label: 'On ne peut pas savoir', why: 'On connaît le contenu des sacs : on peut comparer les chances.' },
    ]),
    hint: 'Compare le nombre total d’objets de chaque sac.',
    steps: [
      `Repère les ${n1}s de chaque sac : il y en a autant.`,
      `Compare les ${n2}s : le sac avec le moins de ${n2}s est le meilleur.`,
      `Choisis le sac : **${bon}**.`,
    ],
    targetSeconds: 35,
  };
};

const comparerN3 = (rng: Rng): QuestionDraft => {
  const o = rng.pick(OBJETS);
  const [c1, c2] = rng.shuffle(COUL);
  const b = rng.int(2, 5);
  const a = b + rng.int(2, 6);
  const n1 = accord(c1 ?? 'rouge', o.f);
  const n2 = accord(c2 ?? 'bleu', o.f);
  return {
    prompt: `Un sac contient ${g(a, o, n1)} et ${g(b, o, n2)}. Combien de ${o.pl} ${n2}s faut-il ajouter pour avoir autant de chances de tirer chaque couleur ?`,
    answer: { kind: 'number', value: r(a - b) },
    traps: traps(r(a - b), [
      [a, `Il y a déjà ${g(b, o, n2)} : n’ajoute pas tout le nombre de ${n1}s.`],
      [a + b, 'Tu as additionné les deux nombres. Cherche ce qui manque pour égaliser.'],
      [b, `Il y a déjà ${g(b, o, n2)}. Cherche ce qui manque pour arriver à ${a}.`],
    ]),
    hint: 'Pour avoir autant de chances, il faut autant d’objets de chaque couleur.',
    steps: [
      `Repère les deux nombres : ${a} et ${b}.`,
      'Cherche l’écart : combien manque-t-il pour avoir autant de chaque couleur ?',
      `Calcule l’écart : ${a} − ${b} = **${a - b}**.`,
    ],
    targetSeconds: 35,
  };
};

const comparerN4 = (rng: Rng): QuestionDraft => {
  const n = rng.pick([6, 8, 10, 12, 14, 20]);
  return {
    prompt: `Une roue a ${n} secteurs égaux. Combien de secteurs faut-il colorier en rouge pour avoir exactement une chance sur deux de tomber sur le rouge ?`,
    answer: { kind: 'number', value: r(n / 2) },
    traps: traps(r(n / 2), [
      [1, 'Il y a deux issues possibles, mais pas forcément une chance sur deux : compte les secteurs.'],
      [n, 'Si tout est rouge, on tombe sur le rouge à coup sûr : c’est certain, pas une chance sur deux.'],
      [n / 2 + 1, 'Avec un secteur rouge de plus, on a plus de chances de gagner que de perdre.'],
      [n / 2 - 1, 'Avec un secteur rouge de moins, on a moins de chances de gagner que de perdre.'],
    ]),
    hint: 'Une chance sur deux : autant de chances de gagner que de perdre.',
    steps: [
      'Relis ce que veut dire « une chance sur deux » : autant de gagnants que de perdants.',
      `Partage les ${n} secteurs en deux groupes égaux.`,
      `Calcule la moitié : ${n} ÷ 2 = **${n / 2}**.`,
    ],
    targetSeconds: 35,
  };
};

const comparerN5 = (rng: Rng): QuestionDraft => {
  const nBon = rng.pick([6, 8, 10]);
  const wBon = nBon / 2 + rng.int(1, 2);
  const nPiege = 20;
  const wPiege = rng.int(Math.min(wBon + 1, 9), 9);
  const nPile = rng.pick([8, 10, 12]);
  const wPile = nPile / 2;
  const roues = rng.shuffle([
    { w: wBon, n: nBon, bon: true },
    { w: wPiege, n: nPiege, bon: false },
    { w: wPile, n: nPile, bon: false },
  ]);
  const nom = (i: number) => `La roue ${['A', 'B', 'C'][i] ?? ''}`;
  const texte = (x: { w: number; n: number }, i: number) => `${nom(i)} : ${x.w} gagnants sur ${x.n}`;
  const iBon = roues.findIndex((x) => x.bon);
  const bonne = at(roues, iBon);
  return {
    prompt:
      'À la kermesse, trois roues ont des secteurs égaux. Choisis la roue où gagner est probable : plus d’une chance sur deux.',
    ...choice(
      rng,
      texte(bonne, iBon),
      roues.flatMap((x, i) =>
        x.bon
          ? []
          : [
              {
                label: texte(x, i),
                why:
                  x.n === 20
                    ? `${x.w} gagnants sur ${x.n}, c’est moins de la moitié (la moitié, c’est ${x.n / 2}) : même s’il y a beaucoup de gagnants.`
                    : `${x.w} gagnants sur ${x.n}, c’est exactement la moitié : une chance sur deux, pas plus.`,
              },
            ],
      ),
    ),
    hint: 'Compare les gagnants à la moitié des secteurs de chaque roue.',
    steps: [
      'Calcule la moitié des secteurs de chaque roue.',
      'Compare les gagnants à cette moitié, roue après roue.',
      `Choisis la roue avec plus de gagnants que la moitié : **${texte(bonne, iBon)}**.`,
    ],
    targetSeconds: 50,
  };
};

/** Les trois notions du chapitre « Le hasard et les chances », avec les identifiants d'origine. */
export function probabilitesCm1({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  return [
    N(
      id('issues'),
      'Les issues possibles',
      'Identifier toutes les issues possibles lors d’une expérience aléatoire simple',
      [
        'Une **issue** est un résultat possible : celui que l’on note à la fin.',
        'Pour les trouver, liste tout ce qui peut arriver.',
        'Exemple : avec une pièce, il y a deux issues, pile et face.',
      ],
      parNiveau([issesN1, issesN2, issesN3, issesN4, issesN5]),
    ),
    N(
      id('chances'),
      'Certain, possible, impossible',
      'Comprendre et utiliser le vocabulaire approprié : « impossible », « possible », « certain », « probable », « peu probable », « une chance sur deux »',
      [
        'Un évènement certain arrive à coup sûr ; un évènement impossible n’arrive jamais.',
        'S’il peut arriver, mais pas à coup sûr, il est possible.',
        'Probable : plus d’une chance sur deux ; peu probable : moins d’une.',
      ],
      parNiveau([chancesN1, chancesN2, chancesN3, chancesN4, chancesN5]),
    ),
    N(
      id('comparer-chances'),
      'Comparer des chances',
      'Comprendre que ce n’est pas parce qu’il y a deux issues possibles que chacune a une chance sur deux de se réaliser',
      [
        'Plus il y a d’objets d’une couleur, plus elle a de chances.',
        'Une chance sur deux : autant de chances de gagner que de perdre.',
        'Attention : deux issues ne donnent pas toujours une chance sur deux.',
      ],
      parNiveau([comparerN1, comparerN2, comparerN3, comparerN4, comparerN5]),
    ),
  ];
}
