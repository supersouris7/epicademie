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

const bete = (nom: string, ...autres: readonly string[]): Bete => {
  const nu = nom.replace(/^(le |la |les |l’)/, '');
  return { nom, accepte: [nu, nom, ...autres] };
};

const HERBE = bete('l’herbe', 'de l’herbe');
const SAUTERELLE = bete('la sauterelle', 'une sauterelle', 'sauterelles', 'les sauterelles');
const GRENOUILLE = bete('la grenouille', 'une grenouille', 'grenouilles', 'les grenouilles');
const HERON = bete('le héron', 'un héron', 'heron', 'le heron', 'un heron');
const SALADE = bete('la salade', 'une salade', 'de la salade');
const ESCARGOT = bete('l’escargot', 'un escargot', 'escargots', 'les escargots');
const HERISSON = bete('le hérisson', 'un hérisson', 'herisson', 'le herisson', 'un herisson');
const GLANDS = bete('les glands', 'gland', 'le gland', 'des glands');
const MULOT = bete('le mulot', 'un mulot', 'mulots', 'les mulots');
const CHOUETTE = bete('la chouette', 'une chouette');
const ROSIER = bete('le rosier', 'un rosier');
const PUCERON = bete('le puceron', 'un puceron', 'pucerons', 'les pucerons');
const COCCINELLE = bete('la coccinelle', 'une coccinelle', 'coccinelles', 'les coccinelles');
const MESANGE = bete('la mésange', 'une mésange', 'mesange', 'la mesange', 'une mesange');
const LAPIN = bete('le lapin', 'un lapin', 'lapins', 'les lapins');
const RENARD = bete('le renard', 'un renard');

/** Chaînes : le premier maillon est un végétal, chacun est mangé par le suivant. */
const CHAINES: readonly (readonly Bete[])[] = [
  [HERBE, SAUTERELLE, GRENOUILLE, HERON],
  [SALADE, ESCARGOT, HERISSON],
  [GLANDS, MULOT, CHOUETTE],
  [ROSIER, PUCERON, COCCINELLE, MESANGE],
  [HERBE, LAPIN, RENARD],
];

const maillon = (c: readonly Bete[], i: number): Bete => {
  const b = c[i];
  if (!b) throw new Error(`Maillon absent : ${i}`);
  return b;
};

/** Toutes les paires « mangé, mangeur » des chaînes. */
const PAIRES = CHAINES.flatMap((c) => c.slice(1).map((mangeur, i) => ({ mange: maillon(c, i), mangeur, chaine: c })));

const phrase = (mange: Bete, mangeur: Bete) => `${maj(mangeur.nom)} mange ${mange.nom}.`;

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
    prompt: `Voici ${bebe} qui grandit. Choisis ce qu’il lui faut pour fabriquer sa matière.`,
    answer,
    traps: tr,
    hint: 'Pense à ce que tu mets dans une gamelle.',
    steps: [
      'Observe : grandir, c’est fabriquer de la matière.',
      'Pense au repas de l’animal : d’où vient-il ?',
      `Choisis : **${bon}**.`,
    ],
    targetSeconds: 25,
  };
};

const fleche = (a: Bete, b: Bete) => `${a.nom} → ${b.nom}`;

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const longues = CHAINES.filter((c) => c.length >= 4);
    const c = rng.pick(longues);
    const trois = [0, 1, 2].map((i) => [maj(maillon(c, i + 1).nom), maillon(c, i).nom] as const);
    return {
      prompt: `${[0, 1, 2].map((i) => phrase(maillon(c, i), maillon(c, i + 1))).join(' ')} Associe chaque mangeur à son repas.`,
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
  const p = rng.pick(PAIRES);
  // Être vivant d’une autre chaîne : aucune flèche proposée avec lui ne raconte la phrase.
  const autre = rng.pick(CHAINES.flat().filter((x) => !p.chaine.includes(x)));
  const bon = fleche(p.mange, p.mangeur);
  const { answer, traps: tr } = choice(rng, bon, [
    { label: fleche(p.mangeur, p.mange), why: 'La flèche est à l’envers : elle part de celui qui est mangé.' },
    { label: fleche(autre, p.mangeur), why: 'Relis la phrase : ce n’est pas ce repas.' },
    { label: fleche(p.mange, autre), why: 'Relis la phrase : elle ne parle pas de cet être vivant.' },
  ]);
  return {
    prompt: `${phrase(p.mange, p.mangeur)} La flèche veut dire « est mangé par ». Choisis la bonne flèche.`,
    answer,
    traps: tr,
    hint: 'La flèche part de celui qui est mangé.',
    steps: ['Trouve qui est mangé dans la phrase.', 'Trouve ensuite qui mange.', `Choisis : **${bon}**.`],
    targetSeconds: 35,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const c = rng.pick(CHAINES);
    const noms = c.map((x) => x.nom);
    const phrases = rng.shuffle(c.slice(1).map((m, i) => phrase(maillon(c, i), m)));
    return {
      prompt: `${phrases.join(' ')} Range la chaîne : d’abord le végétal, puis chaque mangeur.`,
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
    prompt: `${phrase(p.mange, p.mangeur)} Complète la flèche, du mangé vers le mangeur.`,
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
  readonly pieges: readonly Bete[];
  /** Animal qui mange les deux êtres vivants cités. */
  readonly deux?: { readonly a: string; readonly b: string; readonly mangeur: Bete };
  /** Retrait d’une espèce : le seul animal qui n’a alors plus de nourriture dans ce réseau. */
  readonly retrait: { readonly espece: string; readonly prive: Bete };
}

const BUSE = bete('la buse', 'une buse');
const LEZARD = bete('le lézard', 'un lézard', 'lezard', 'le lezard', 'un lezard');
const BLE = bete('le blé', 'du blé', 'ble', 'le ble', 'du ble', 'les feuilles de blé', 'le blé en graines');
const CHENE = bete('le chêne', 'un chêne', 'du chêne', 'chene', 'le chene');
const CHENILLE = bete('la chenille', 'une chenille', 'chenilles', 'les chenilles');
const EPERVIER = bete('l’épervier', 'un épervier', 'epervier', 'l’epervier');
const ALGUES = bete('les algues', 'des algues', 'algue', 'une algue', 'l’algue');
const BROCHET = bete('le brochet', 'un brochet');
const GARDON = bete('le gardon', 'un gardon', 'gardons', 'les gardons');
const PETITS = bete('les petits animaux de la mare', 'petits animaux');

const RESEAUX: readonly Reseau[] = [
  {
    texte:
      'La buse mange le mulot et le lézard. Le mulot mange des graines de blé. Le lézard mange des sauterelles. La sauterelle mange des feuilles de blé.',
    base: BLE,
    pieges: [BUSE, MULOT, SAUTERELLE],
    deux: { a: 'le mulot', b: 'le lézard', mangeur: BUSE },
    retrait: { espece: 'les sauterelles', prive: LEZARD },
  },
  {
    texte:
      'La mésange mange des chenilles. La chenille mange les feuilles du chêne. L’épervier mange la mésange. L’écureuil mange les glands du chêne.',
    base: CHENE,
    pieges: [EPERVIER, CHENILLE, MESANGE],
    retrait: { espece: 'les mésanges', prive: EPERVIER },
  },
  {
    texte:
      'Le brochet mange le gardon. Le gardon mange de petits animaux de la mare. Ces petits animaux mangent des algues.',
    base: ALGUES,
    pieges: [BROCHET, GARDON, PETITS],
    retrait: { espece: 'les gardons', prive: BROCHET },
  },
  {
    texte: 'Le renard mange le lapin et le mulot. La chouette mange le mulot. Le lapin et le mulot mangent de l’herbe.',
    base: HERBE,
    pieges: [RENARD, LAPIN, MULOT],
    deux: { a: 'le lapin', b: 'le mulot', mangeur: RENARD },
    retrait: { espece: 'les mulots', prive: CHOUETTE },
  },
  {
    texte: 'La mésange mange la coccinelle. La coccinelle mange le puceron. Le puceron se nourrit du rosier.',
    base: ROSIER,
    pieges: [MESANGE, COCCINELLE, PUCERON],
    retrait: { espece: 'les pucerons', prive: COCCINELLE },
  },
];

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 2) > 0) {
    const n = rng.pick(RESEAUX);
    const { answer, traps: tr } = saisie(
      n.base.accepte,
      n.pieges.map(
        (p) => [p.accepte[0] ?? '', `${maj(p.nom)} mange un autre être vivant : cherche le végétal.`] as const,
      ),
    );
    return {
      prompt: `${n.texte} Écris le végétal à la base de ce réseau.`,
      answer,
      traps: tr,
      hint: 'Remonte les chaînes : qui ne mange aucun autre être vivant ?',
      steps: [
        'Pars d’un mangeur et cherche ce qu’il mange.',
        'Continue ainsi : trouve le végétal.',
        `Écris : **${n.base.nom}**.`,
      ],
      targetSeconds: 60,
    };
  }
  const { n, deux } = rng.pick(RESEAUX.flatMap((x) => (x.deux ? [{ n: x, deux: x.deux }] : [])));
  const { answer, traps: tr } = saisie(deux.mangeur.accepte, [
    [n.base.accepte[0] ?? '', 'Le végétal ne mange pas d’autre être vivant.'],
  ]);
  return {
    prompt: `${n.texte} Écris le nom de l’animal qui mange ${deux.a} et ${deux.b}.`,
    answer,
    traps: tr,
    hint: 'Relis les phrases : qui apparaît avant « mange » pour les deux ?',
    steps: [`Cherche qui mange ${deux.a}.`, `Vérifie qu’il mange aussi ${deux.b}.`, `Écris : **${deux.mangeur.nom}**.`],
    targetSeconds: 50,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    const nom = rng.pick(['Pixel', 'Nougat', 'Réglisse', 'Biscotte']);
    const debut = rng.pick([2, 3, 4]);
    const milieu = debut + rng.pick([3, 4]);
    const fin = milieu + rng.pick([5, 6, 7]);
    return {
      prompt: `Lis le carnet de ${nom} (${debut} kg, ${milieu} kg, ${fin} kg). Calcule la masse gagnée entre le mois 4 et le mois 6.`,
      figure: {
        kind: 'document',
        title: `Le carnet de ${nom}, jeune chien (exemple inventé)`,
        lines: [
          `Mois 2 : ${nom} mange chaque jour et pèse ${debut} kg.`,
          `Mois 4 : ${nom} mange chaque jour et pèse ${milieu} kg.`,
          `Mois 6 : ${nom} mange chaque jour et pèse ${fin} kg.`,
        ],
      },
      answer: num(fin - milieu, 'kg'),
      traps: traps(r(fin - milieu), [
        [fin, 'C’est la masse au mois 6. On cherche ce qui a été gagné.'],
        [fin - debut, 'Tu es parti du mois 2. La question commence au mois 4.'],
        [fin + milieu, 'On cherche un écart : il faut soustraire.'],
      ]),
      hint: 'Repère les deux masses demandées, puis soustrais.',
      steps: [
        'Repère la masse au mois 4 et au mois 6.',
        `Calcule ${fin} − ${milieu}.`,
        `Écris la masse gagnée : **${fin - milieu} kg**.`,
      ],
      targetSeconds: 60,
    };
  }
  const n = rng.pick(RESEAUX);
  const figure = { kind: 'document' as const, title: 'Un réseau (exemple inventé)', lines: [n.texte] };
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
      'Un animal fabrique sa matière avec sa nourriture : d’autres êtres vivants.',
      'Dans une **chaîne alimentaire**, la flèche va du mangé vers le mangeur.',
      'Plusieurs chaînes reliées forment un **réseau alimentaire**, avec des végétaux à la base.',
    ],
    source: `${PROGRAMME_2026} : « Relier la production de matière par les animaux à leur consommation de nourriture provenant d’autres êtres vivants » ; « Représenter par un réseau les liens alimentaires entre les êtres vivants » ; « Envisager les conséquences d’une action humaine sur un réseau alimentaire ».`,
    sources: [PROGRAMME_2026],
  },
  sens: [
    {
      type: 'usage',
      text: 'Des actions humaines peuvent abîmer la nature, d’autres aident à protéger les milieux.',
      source: PROGRAMME_2026,
      citation:
        'Si certaines actions humaines peuvent dégrader la biodiversité, d’autres sont conduites afin de préserver et de restaurer les milieux.',
    },
  ],
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
