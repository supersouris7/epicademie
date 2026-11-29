import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { PROGRAMME_2026 } from './donnees.ts';
import { association, maj, ordre, saisie } from './outils.ts';

// ——— Les besoins des animaux : nourriture et matière, chaînes et réseaux alimentaires (programme du CM1, 2026) ———

interface Bete {
  readonly nom: string;
  /** Réponses écrites acceptées. */
  readonly accepte: readonly string[];
}

/** Accepte le nom nu, avec article, au singulier comme au pluriel. */
const bete = (nom: string, ...autres: readonly string[]): Bete => {
  const nu = nom.replace(/^(le |la |les |l’)/, '');
  const un = nom.startsWith('la ') ? 'une' : 'un';
  const pluriel = nu.endsWith('s') ? nu : `${nu}s`;
  const formes = [nu, nom, `${un} ${nu}`, pluriel, `les ${pluriel}`, `des ${pluriel}`, ...autres];
  return { nom, accepte: [...new Set(formes)] };
};

// Les animaux sont inventés : aucun « qui mange qui » n’est présenté comme un fait sur une espèce réelle.
const HERBE = bete('l’herbe', 'de l’herbe', 'une herbe');
const SALADE = bete('la salade', 'de la salade');
const GLANDS = bete('les glands', 'gland', 'le gland', 'un gland');
const ROSIER = bete('le rosier');
const BLE = bete('le blé', 'du blé', 'ble', 'le ble', 'du ble');
const CHENE = bete('le chêne', 'du chêne', 'chene', 'le chene');
const PLANTES = bete('les plantes de la mare');
const ZIP = bete('le zip');
const TIZOU = bete('la tizou');
const VORAK = bete('le vorak');
const BAVIK = bete('le bavik');
const PIQUON = bete('le piquon');
const GRIGNOL = bete('le grignol');
const NOKTA = bete('la nokta');
const SUKI = bete('le suki');
const DOTINE = bete('la dotine');
const ZINZO = bete('le zinzo');
const BONDIL = bete('le bondil');
const ROUKAN = bete('le roukan');
const INVENTES = 'Voici des animaux inventés.';

/** Chaînes : le premier maillon est un végétal, chacun est mangé par le suivant. */
const CHAINES: readonly (readonly Bete[])[] = [
  [HERBE, ZIP, TIZOU, VORAK],
  [SALADE, BAVIK, PIQUON],
  [GLANDS, GRIGNOL, NOKTA],
  [ROSIER, SUKI, DOTINE, ZINZO],
  [HERBE, BONDIL, ROUKAN],
];

const maillon = (c: readonly Bete[], i: number): Bete => {
  const b = c[i];
  if (!b) throw new Error(`Maillon absent : ${i}`);
  return b;
};

const phrase = (mange: Bete, mangeur: Bete) => `${maj(mangeur.nom)} mange ${mange.nom}.`;

/** Toutes les paires « mangé, mangeur » des chaînes. */
const PAIRES = CHAINES.flatMap((c) => c.slice(1).map((mangeur, i) => ({ mange: maillon(c, i), mangeur })));

const JEUNES = [
  'un chiot',
  'un poussin',
  'un jeune lapin',
  'un chaton',
  'un petit hérisson',
  'un jeune renard',
  'un jeune mulot',
];

const niveau1 = (rng: Rng): QuestionDraft => {
  const bebe = rng.pick(JEUNES);
  const bon = 'de nourriture venant d’autres êtres vivants';
  const { answer, traps: tr } = choice(rng, bon, [
    { label: 'de lumière seulement', why: 'Un animal ne grandit pas avec la lumière seule. Il doit manger.' },
    {
      label: 'de sels minéraux pris par des racines',
      why: 'Un animal n’a pas de racines : il mange d’autres êtres vivants.',
    },
  ]);
  return {
    prompt: `${maj(bebe)} grandit. Pour fabriquer sa matière, de quoi a-t-il besoin ?`,
    answer,
    traps: tr,
    hint: 'Pense à ce que tu mets dans une gamelle.',
    steps: [
      'Observe : grandir, c’est fabriquer de la matière.',
      'Pense au repas de l’animal : d’où vient-il ?',
      `Choisis : il a besoin **${bon}**.`,
    ],
    targetSeconds: 25,
  };
};

const fleche = (a: Bete, b: Bete) => `${a.nom} → ${b.nom}`;
/** « de » + nom avec article : « le zip » devient « du zip ». */
const repasDe = (b: Bete) =>
  b.nom
    .replace(/^le /, 'du ')
    .replace(/^les /, 'des ')
    .replace(/^(la |l’)/, 'de $1');

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const longues = CHAINES.filter((c) => c.length >= 4);
    const c = rng.pick(longues);
    const trois = [0, 1, 2].map((i) => [maj(maillon(c, i + 1).nom), maillon(c, i).nom] as const);
    return {
      prompt: `${INVENTES} ${[0, 1, 2].map((i) => phrase(maillon(c, i), maillon(c, i + 1))).join(' ')} Associe chaque mangeur à son repas.`,
      answer: association(rng, trois),
      hint: 'Relis chaque phrase : qui mange quoi ?',
      steps: [
        'Prends un mangeur à la fois.',
        'Cherche sa phrase et lis ce qu’il mange.',
        `Relie : ${trois.map(([m, repas]) => `**${m}** → ${repas}`).join(' ; ')}.`,
      ],
      targetSeconds: 45,
    };
  }
  // Trois êtres vivants liés par deux repas : chaque flèche proposée parle d’êtres présents dans l’énoncé.
  const c = rng.pick(CHAINES);
  const debut = rng.int(0, c.length - 3);
  const [x, y, z] = [maillon(c, debut), maillon(c, debut + 1), maillon(c, debut + 2)];
  const premier = rng.int(0, 1) === 0;
  const [mange, mangeur] = premier ? [x, y] : [y, z];
  const [autreMange, autreMangeur] = premier ? [y, z] : [x, y];
  const bon = fleche(mange, mangeur);
  const { answer, traps: tr } = choice(rng, bon, [
    { label: fleche(mangeur, mange), why: 'La flèche est à l’envers : elle part de celui qui est mangé.' },
    { label: fleche(x, z), why: `Aucune phrase ne dit que ${z.nom} mange ${x.nom}.` },
    {
      label: fleche(autreMangeur, autreMange),
      why: 'Cette flèche est à l’envers, et elle raconte l’autre repas.',
    },
  ]);
  return {
    prompt: `${INVENTES} ${phrase(x, y)} ${phrase(y, z)} La flèche veut dire « est mangé par ». Choisis la flèche du repas ${repasDe(mangeur)}.`,
    answer,
    traps: tr,
    hint: 'La flèche part de celui qui est mangé.',
    steps: [`Trouve ce que mange ${mangeur.nom}.`, 'Pars du mangé et va vers le mangeur.', `Choisis : **${bon}**.`],
    targetSeconds: 35,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const c = rng.pick(CHAINES);
    const noms = c.map((x) => x.nom);
    const phrases = rng.shuffle(c.slice(1).map((m, i) => phrase(maillon(c, i), m)));
    return {
      prompt: `${INVENTES} ${phrases.join(' ')} Range la chaîne : d’abord le végétal, puis chaque mangeur.`,
      answer: ordre(rng, noms),
      hint: 'Au début de la chaîne, place le végétal.',
      steps: [
        'Cherche le végétal et place-le en premier.',
        'Ajoute celui qui mange le maillon d’avant.',
        `Vérifie : **${noms.join(' → ')}**.`,
      ],
      targetSeconds: 50,
    };
  }
  const p = rng.pick(PAIRES);
  return {
    prompt: `${INVENTES} ${phrase(p.mange, p.mangeur)} Complète la flèche, du mangé vers le mangeur.`,
    answer: {
      kind: 'cloze',
      parts: ['', ' → ', ''],
      blanks: [
        { mode: 'text', accepted: p.mange.accepte },
        { mode: 'text', accepted: p.mangeur.accepte },
      ],
    },
    hint: 'Commence par celui qui est mangé.',
    steps: [
      'Trouve qui est mangé dans la phrase.',
      'Écris-le avant la flèche, puis écris le mangeur.',
      `Vérifie : **${fleche(p.mange, p.mangeur)}**.`,
    ],
    targetSeconds: 40,
  };
};

interface Reseau {
  readonly texte: string;
  readonly base: Bete;
  /** Une flèche par repas du texte : [mangé, mangeur]. */
  readonly fleches: readonly (readonly [Bete, Bete])[];
  /** Une chaîne du réseau, du végétal au dernier mangeur ; « par » la distingue des autres. */
  readonly chaine: { readonly par: Bete; readonly maillons: readonly Bete[] };
  /** Retrait d’une espèce : le seul animal qui n’a alors plus de nourriture dans ce réseau. */
  readonly retrait: { readonly espece: string; readonly prive: Bete };
}

const RESEAUX: readonly Reseau[] = [
  {
    texte:
      'Le vorak mange le grignol et la tizou. Le grignol mange des graines de blé. La tizou mange des zips. Le zip mange des feuilles de blé. Le roukan mange des zips.',
    base: BLE,
    fleches: [
      [GRIGNOL, VORAK],
      [TIZOU, VORAK],
      [BLE, GRIGNOL],
      [ZIP, TIZOU],
      [BLE, ZIP],
      [ZIP, ROUKAN],
    ],
    chaine: { par: TIZOU, maillons: [BLE, ZIP, TIZOU, VORAK] },
    retrait: { espece: 'les zips', prive: TIZOU },
  },
  {
    texte:
      'La nokta mange des sukis. Le suki mange les feuilles du chêne. Le zinzo mange la nokta. Le grignol mange les glands du chêne. La tizou mange des sukis.',
    base: CHENE,
    fleches: [
      [SUKI, NOKTA],
      [CHENE, SUKI],
      [NOKTA, ZINZO],
      [CHENE, GRIGNOL],
      [SUKI, TIZOU],
    ],
    chaine: { par: SUKI, maillons: [CHENE, SUKI, NOKTA, ZINZO] },
    retrait: { espece: 'les noktas', prive: ZINZO },
  },
  {
    texte:
      'Le vorak mange le piquon. Le piquon mange le bavik et le suki. Le bavik et le suki mangent des plantes de la mare.',
    base: PLANTES,
    fleches: [
      [PIQUON, VORAK],
      [BAVIK, PIQUON],
      [SUKI, PIQUON],
      [PLANTES, BAVIK],
      [PLANTES, SUKI],
    ],
    chaine: { par: BAVIK, maillons: [PLANTES, BAVIK, PIQUON, VORAK] },
    retrait: { espece: 'les piquons', prive: VORAK },
  },
  {
    texte:
      'Le roukan mange le bondil et le grignol. La nokta mange le grignol. Le bondil et le grignol mangent de l’herbe.',
    base: HERBE,
    fleches: [
      [BONDIL, ROUKAN],
      [GRIGNOL, ROUKAN],
      [GRIGNOL, NOKTA],
      [HERBE, BONDIL],
      [HERBE, GRIGNOL],
    ],
    chaine: { par: BONDIL, maillons: [HERBE, BONDIL, ROUKAN] },
    retrait: { espece: 'les grignols', prive: NOKTA },
  },
  {
    texte:
      'Le zinzo mange la dotine et le bondil. La dotine mange le suki. Le suki mange le rosier. Le bondil mange aussi le rosier.',
    base: ROSIER,
    fleches: [
      [DOTINE, ZINZO],
      [BONDIL, ZINZO],
      [SUKI, DOTINE],
      [ROSIER, SUKI],
      [ROSIER, BONDIL],
    ],
    chaine: { par: SUKI, maillons: [ROSIER, SUKI, DOTINE, ZINZO] },
    retrait: { espece: 'les sukis', prive: DOTINE },
  },
];

/** Toutes les chaînes d’un réseau qui partent de ce maillon et vont jusqu’à un animal que personne ne mange. */
const chemins = (n: Reseau, depart: Bete): readonly (readonly Bete[])[] => {
  const mangeurs = n.fleches.filter(([mange]) => mange === depart).map(([, mangeur]) => mangeur);
  if (mangeurs.length === 0) return [[depart]];
  return mangeurs.flatMap((m) => chemins(n, m).map((suite) => [depart, ...suite]));
};

const document = (n: Reseau) => ({
  kind: 'document' as const,
  title: 'Un réseau (animaux inventés)',
  lines: [n.texte],
});

const niveau4 = (rng: Rng): QuestionDraft => {
  const n = rng.pick(RESEAUX);
  if (rng.int(0, 1) === 0) {
    const noms = n.chaine.maillons.map((x) => x.nom);
    const dernier = noms.at(-1) ?? '';
    return {
      prompt: `Lis le réseau. Range la chaîne qui passe par ${n.chaine.par.nom} et finit par ${dernier}.`,
      figure: document(n),
      answer: ordre(rng, noms),
      hint: 'Pars du dernier mangeur et remonte jusqu’au végétal.',
      steps: [
        `Cherche d’abord ce que mange ${dernier}.`,
        'Continue ainsi, repas après repas, jusqu’au végétal.',
        `Vérifie : **${noms.join(' → ')}**.`,
      ],
      targetSeconds: 60,
    };
  }
  const routes = chemins(n, n.base);
  const total = routes.length;
  return {
    prompt: `Lis le réseau. Combien de chaînes vont ${repasDe(n.base)} jusqu’à un animal que personne ne mange ?`,
    figure: document(n),
    answer: num(total),
    traps: traps(r(total), [
      [n.fleches.length, 'Tu as compté les flèches. Une chaîne suit plusieurs flèches à la file.'],
      [total - 1, 'Il manque un chemin : à chaque embranchement, suis toutes les routes.'],
      [1, 'Un réseau réunit plusieurs chaînes : cherche les embranchements.'],
    ]),
    hint: 'Pars du végétal et suis chaque route jusqu’au bout.',
    steps: [
      'Pars du végétal et suis un repas après l’autre.',
      `Note chaque chemin : ${routes.map((c) => c.map((x) => x.nom).join(' → ')).join(' ; ')}.`,
      `Compte les chaînes : **${total}**.`,
    ],
    targetSeconds: 80,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    const [bien, peu] = rng.shuffle(['Pixel', 'Nougat', 'Réglisse', 'Biscotte']) as [string, string];
    const a = rng.pick([2, 3, 4]);
    const b = rng.pick([2, 3, 4]);
    const gainBien = rng.pick([7, 8, 9]);
    const gainPeu = rng.pick([2, 3, 4]);
    const ecart = gainBien - gainPeu;
    return {
      prompt: `Lis le carnet. Combien de kilogrammes ${bien} a-t-il pris de plus que ${peu} ?`,
      figure: {
        kind: 'document',
        title: 'Deux jeunes animaux inventés, du mois 2 au mois 6',
        lines: [
          `${bien} mange à sa faim. Mois 2 : ${a} kg. Mois 6 : ${a + gainBien} kg.`,
          `${peu} reçoit trop peu de nourriture. Mois 2 : ${b} kg. Mois 6 : ${b + gainPeu} kg.`,
        ],
      },
      answer: num(ecart, 'kg'),
      traps: traps(r(ecart), [
        [gainBien, `C’est la masse prise par ${bien}. Compare avec celle de ${peu}.`],
        [a + gainBien - (b + gainPeu), 'Tu compares les masses au mois 6. Calcule d’abord ce que chacun a pris.'],
        [gainBien + gainPeu, 'On compare deux gains : il faut soustraire à la fin.'],
      ]),
      hint: 'Calcule ce que chacun a pris, puis compare.',
      steps: [
        `Calcule pour ${bien} : ${a + gainBien} − ${a} = ${gainBien} kg.`,
        `Calcule pour ${peu} : ${b + gainPeu} − ${b} = ${gainPeu} kg.`,
        `Compare : ${gainBien} − ${gainPeu} = **${ecart} kg**.`,
      ],
      targetSeconds: 80,
    };
  }
  const n = rng.pick(RESEAUX);
  const figure = document(n);
  const sujet = `Lis le réseau avec ${n.base.nom}. Des humains retirent ${n.retrait.espece}.`;
  if (t === 1) {
    const { answer, traps: tr } = saisie(n.retrait.prive.accepte, [
      [n.base.accepte[0] ?? '', 'Le végétal ne se nourrit pas d’un autre être vivant.'],
    ]);
    return {
      prompt: `${sujet} Écris quel animal n’a plus rien à manger ici.`,
      figure,
      answer,
      traps: tr,
      hint: 'Cherche l’animal qui mangeait seulement cette espèce.',
      steps: [
        `Repère qui mange ${n.retrait.espece}.`,
        'Vérifie s’il mange autre chose dans le document.',
        `Écris : **${n.retrait.prive.nom}**.`,
      ],
      targetSeconds: 70,
    };
  }
  const bon = `${maj(n.retrait.prive.nom)} perd sa nourriture`;
  const { answer, traps: tr } = choice(rng, bon, [
    { label: 'Rien ne change dans le réseau', why: 'Les êtres vivants sont liés : retirer un maillon a un effet.' },
    { label: `${maj(n.base.nom)} se met à manger des animaux`, why: 'Un végétal ne se met pas à manger des animaux.' },
    {
      label: `${maj(n.retrait.prive.nom)} a plus de nourriture`,
      why: 'On a enlevé ce qu’il mangeait : il a moins de nourriture.',
    },
  ]);
  return {
    prompt: `${sujet} Choisis la conséquence la plus juste.`,
    figure,
    answer,
    traps: tr,
    hint: 'Cherche qui mangeait l’espèce retirée.',
    steps: [`Repère qui mange ${n.retrait.espece}.`, 'Imagine son repas disparu.', `Choisis : **${bon}**.`],
    targetSeconds: 60,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const besoinsAnimaux: Skill = {
  id: 'vcm1-besoins-animaux',
  title: 'Les besoins des animaux',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Un animal fabrique sa matière avec sa nourriture, d’autres êtres vivants : le chaton grandit en mangeant.',
      'Dans une **chaîne alimentaire**, la flèche va du mangé vers le mangeur.',
      'Plusieurs chaînes reliées forment un **réseau alimentaire**, avec des végétaux à la base.',
    ],
    source: `${PROGRAMME_2026} : « Relier la production de matière par les animaux à leur consommation de nourriture provenant d’autres êtres vivants » ; « Représenter par un réseau les liens alimentaires entre les êtres vivants » ; « Envisager les conséquences d’une action humaine sur un réseau alimentaire ».`,
    sources: [PROGRAMME_2026],
  },
  sens: [
    {
      type: 'usage',
      text: 'Après une surpêche (trop de pêche), on étudie ce qui change dans le réseau alimentaire.',
      source: PROGRAMME_2026,
      citation:
        'L’élève analyse l’effet d’une forte variation du nombre d’individus d’une espèce (surpêche, introduction d’espèces invasives) sur le réseau alimentaire.',
    },
  ],
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
