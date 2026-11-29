import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { association, maj, saisie } from './outils.ts';

// ——— Les actions humaines sur l'environnement proche : répercussions positives et négatives ———
// Chaque effet vient d'une page du ministère chargé de la transition écologique (voir données citées).

interface Action {
  readonly acte: string;
  readonly effet: string;
  /** L’action et son effet en deux ou trois mots, pour la dernière bulle d’une association. */
  readonly bref: string;
}

const POSITIVES: readonly Action[] = [
  { acte: 'planter une haie', effet: 'aide des espèces à circuler entre les milieux', bref: 'haie → circuler' },
  { acte: 'entretenir une mare', effet: 'garde un milieu humide pour des êtres vivants', bref: 'mare → milieu humide' },
  {
    acte: 'installer une passe à poissons sur un barrage',
    effet: 'permet aux poissons de franchir un obstacle',
    bref: 'passe → franchir',
  },
  {
    acte: 'faucher l’herbe plus tard',
    effet: 'favorise la diversité des êtres vivants en ville',
    bref: 'fauche tardive → diversité',
  },
  { acte: 'composter les épluchures', effet: 'fait retourner de la matière au sol', bref: 'compost → sol' },
];

const NEGATIVES: readonly Action[] = [
  {
    acte: 'construire une route à travers une forêt',
    effet: 'coupe le milieu et gêne les déplacements',
    bref: 'route → milieu coupé',
  },
  { acte: 'goudronner un sol nu', effet: 'empêche le sol d’absorber l’eau de pluie', bref: 'goudron → eau bloquée' },
  {
    acte: 'laisser des lampes allumées toute la nuit dehors',
    effet: 'perturbe les animaux la nuit',
    bref: 'lampes → animaux gênés',
  },
  { acte: 'jeter des produits sales dans la rivière', effet: 'pollue l’eau', bref: 'produits sales → eau polluée' },
  {
    acte: 'pêcher trop de poissons',
    effet: 'prélève trop d’individus d’une espèce sauvage',
    bref: 'trop pêcher → trop prélever',
  },
];

const TOUTES = [...POSITIVES, ...NEGATIVES];
const estPositive = (a: Action) => POSITIVES.includes(a);
/** Bulles d’une association : le résultat en gras, trois paires au plus par bulle. */
const relie = (actions: readonly Action[]) => {
  const paires = (liste: readonly Action[]) => `Relie : ${liste.map((a) => `**${a.bref}**`).join(' ; ')}.`;
  return [
    'Lis une action à la fois.',
    'Cherche ce qu’elle change pour la nature.',
    ...(actions.length > 3 ? [paires(actions.slice(0, 3)), paires(actions.slice(3))] : [paires(actions)]),
  ];
};

const niveau1 = (rng: Rng): QuestionDraft => {
  const bonne = rng.pick(POSITIVES);
  const [x, y] = rng.shuffle(NEGATIVES) as [Action, Action];
  const { answer, traps: tr } = choice(rng, maj(bonne.acte), [
    { label: maj(x.acte), why: `Cette action ${x.effet} : elle abîme la nature.` },
    { label: maj(y.acte), why: `Cette action ${y.effet} : elle abîme la nature.` },
  ]);
  return {
    prompt: 'Quelle action aide la nature près de chez toi ?',
    answer,
    traps: tr,
    hint: 'Cherche l’action qui protège un lieu de vie.',
    steps: ['Lis les trois actions.', `Cherche l’action qui ${bonne.effet}.`, `Choisis **${bonne.acte}**.`],
    targetSeconds: 30,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const trois = rng.shuffle(TOUTES).slice(0, 3);
    return {
      prompt: `Associe chaque action à son effet : ${trois.map((a) => a.acte).join(' ; ')}.`,
      answer: association(
        rng,
        trois.map((a) => [maj(a.acte), maj(a.effet)] as const),
      ),
      hint: 'Commence par l’action la plus facile à relier à son effet.',
      steps: relie(trois),
      targetSeconds: 50,
    };
  }
  const bonne = rng.pick(NEGATIVES);
  const autres = rng.shuffle(POSITIVES).slice(0, 3);
  const { answer, traps: tr } = choice(
    rng,
    maj(bonne.acte),
    autres.map((a) => ({ label: maj(a.acte), why: `Cette action ${a.effet} : son effet est positif.` })),
  );
  return {
    prompt: 'Parmi ces actions, laquelle a un effet négatif sur la nature ?',
    answer,
    traps: tr,
    hint: 'Une seule action abîme un milieu.',
    steps: ['Lis les quatre actions.', `Cherche l’action qui ${bonne.effet}.`, `Choisis **${bonne.acte}**.`],
    targetSeconds: 40,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  const a = rng.pick(TOUTES);
  const signe = estPositive(a) ? 'positif' : 'négatif';
  const contraire = estPositive(a) ? 'négatif' : 'positif';
  if (t === 0) {
    const { answer, traps: tr } = saisie(
      [...new Set([signe, `effet ${signe}`, `un effet ${signe}`].flatMap((x) => [x, x.replace('é', 'e')]))],
      [
        [contraire, `Relis ce que fait l’action : ${a.effet}.`],
        ['neutre', 'Cette action change bien quelque chose pour la nature.'],
      ],
    );
    return {
      prompt: `Action : ${a.acte}. Son effet sur la nature est-il positif ou négatif ? Écris le mot.`,
      answer,
      traps: tr,
      hint: 'Demande-toi si les êtres vivants y gagnent ou y perdent.',
      steps: [`Lis l’action : ${a.acte}.`, `Cherche ce qu’elle change : elle ${a.effet}.`, `Écris **${signe}**.`],
      targetSeconds: 35,
    };
  }
  if (t === 1) {
    return {
      prompt: `${maj(a.acte)}. Complète.`,
      answer: {
        kind: 'cloze',
        parts: ['Cette action a un effet ', ' sur la nature. C’est une action ', '.'],
        blanks: [
          { mode: 'list', options: ['positif', 'négatif'], correct: estPositive(a) ? 0 : 1 },
          { mode: 'list', options: ['qui protège', 'qui abîme'], correct: estPositive(a) ? 0 : 1 },
        ],
      },
      hint: 'Les deux réponses vont dans le même sens.',
      steps: [
        `Lis l’action : ${a.acte}.`,
        `Cherche ce qu’elle change : elle ${a.effet}.`,
        `Choisis **${signe}**, puis **${estPositive(a) ? 'qui protège' : 'qui abîme'}**.`,
      ],
      targetSeconds: 35,
    };
  }
  const { answer, traps: tr } = saisie(
    ['pollution', 'la pollution', 'une pollution'],
    [
      ['haie', 'Une haie aide les êtres vivants : ce n’est pas ce qui salit.'],
      ['prédation', 'La prédation est une relation entre animaux.'],
    ],
  );
  const salete = rng.pick([
    'Des produits sales coulent dans la rivière.',
    'De la fumée et des déchets salissent le sol et l’eau.',
    'Des déchets sont abandonnés au bord de la mare.',
  ]);
  return {
    prompt: `${salete} Comment s’appelle le fait de salir et d’abîmer ainsi un milieu ? Écris un mot.`,
    answer,
    traps: tr,
    hint: 'C’est un mot de cette leçon qui parle de saleté.',
    steps: ['Regarde ce qui salit le milieu.', 'Cherche le mot de la leçon pour ce problème.', 'Écris **pollution**.'],
    targetSeconds: 35,
  };
};

const MOTS = [
  {
    texte: 'Une rangée d’arbustes qui borde un champ',
    mot: 'haie',
    accepte: ['haie', 'une haie', 'la haie'],
  },
  {
    texte: 'Un passage construit pour que les poissons franchissent un barrage',
    mot: 'passe à poissons',
    accepte: ['à', 'a'].flatMap((a) =>
      ['passe', 'échelle', 'echelle'].flatMap((nom) =>
        (nom === 'passe' ? ['', 'une ', 'la '] : ['', 'une ', 'l’']).flatMap((d) => [
          `${d}${nom} ${a} poissons`,
          `${d}${nom} ${a} poisson`,
        ]),
      ),
    ),
  },
  {
    texte: 'La saleté ou les produits qui abîment l’eau, le sol ou l’air',
    mot: 'pollution',
    accepte: ['pollution', 'la pollution', 'une pollution'],
  },
] as const;

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const m = rng.pick(MOTS);
    const { answer, traps: tr } = saisie(
      m.accepte,
      MOTS.filter((x) => x !== m).map(
        (x) => [x.mot, `Ce mot désigne autre chose : ${x.texte.toLowerCase()}.`] as const,
      ),
    );
    return {
      prompt: `${m.texte}. Quel est ce mot ?`,
      answer,
      traps: tr,
      hint: 'Il fait partie des mots de cette leçon.',
      steps: ['Lis bien la description.', 'Cherche le mot de la leçon qui correspond.', `Écris **${m.mot}**.`],
      targetSeconds: 45,
    };
  }
  const cinq = rng.shuffle([...rng.shuffle(POSITIVES).slice(0, 3), ...rng.shuffle(NEGATIVES).slice(0, 2)]);
  return {
    prompt: `Associe les cinq actions à leur effet : ${cinq.map((a) => a.acte).join(' ; ')}.`,
    answer: association(
      rng,
      cinq.map((a) => [maj(a.acte), maj(a.effet)] as const),
    ),
    hint: 'Sépare les actions qui aident et celles qui abîment.',
    steps: relie(cinq),
    targetSeconds: 80,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const bonnes = rng.shuffle(POSITIVES).slice(0, rng.int(1, 3));
  const mauvaises = rng.shuffle(NEGATIVES).slice(0, 4 - bonnes.length);
  const projet = rng.shuffle([...bonnes, ...mauvaises]);
  const figure = {
    kind: 'document' as const,
    title: 'Actions notées près d’un village (exemple inventé)',
    lines: projet.map((a) => `${maj(a.acte)}.`),
  };
  const sujet = `Lis les actions notées (${projet.map((a) => a.acte).join(' ; ')}).`;
  const t = rng.int(0, 2);
  if (t === 0) {
    return {
      prompt: `${sujet} Combien d’actions ont un effet positif sur la nature ?`,
      figure,
      answer: num(bonnes.length),
      traps: traps(r(bonnes.length), [
        [mauvaises.length, 'Tu as compté les actions qui abîment la nature.'],
        [projet.length, 'Toutes les actions ne sont pas bonnes pour la nature.'],
      ]),
      hint: 'Juge les lignes une par une.',
      steps: [
        'Regarde chaque action : aide-t-elle la nature ?',
        `Garde seulement : ${bonnes.map((a) => a.acte).join(' ; ')}.`,
        `Compte-les et écris **${bonnes.length}**.`,
      ],
      targetSeconds: 70,
    };
  }
  if (t === 1) {
    const cible = rng.pick(mauvaises);
    const { answer, traps: tr } = choice(rng, maj(cible.acte), [
      ...bonnes.map((a) => ({ label: maj(a.acte), why: `Cette action ${a.effet}.` })),
      ...mauvaises
        // Une route goudronnée empêche aussi le sol d'absorber l'eau : jamais proposée face à « goudronner ».
        .filter(
          (a) => a !== cible && !(cible.acte === 'goudronner un sol nu' && a.acte.startsWith('construire une route')),
        )
        .map((a) => ({ label: maj(a.acte), why: `Cette action ${a.effet} : ce n’est pas l’effet demandé.` })),
    ]);
    return {
      prompt: `${sujet} Quelle action notée ${cible.effet} ?`,
      figure,
      answer,
      traps: tr,
      hint: 'Cherche l’action liée à ce problème.',
      steps: ['Lis les actions notées.', `Cherche celle qui ${cible.effet}.`, `Choisis **${cible.acte}**.`],
      targetSeconds: 60,
    };
  }
  const bon = 'Certaines actions aident la nature, d’autres l’abîment : on les juge une par une';
  const { answer, traps: tr } = choice(rng, bon, [
    {
      label: 'Toute action humaine abîme forcément la nature',
      why: `Faux : par exemple, ${bonnes[0]?.acte} a un effet positif.`,
    },
    {
      label: 'Aucune action humaine ne change quoi que ce soit',
      why: `Faux : ${mauvaises[0]?.acte} ${mauvaises[0]?.effet}.`,
    },
    {
      label: 'Une seule action positive annule toutes les autres',
      why: 'Chaque effet compte : on les regarde un par un.',
    },
  ]);
  return {
    prompt: `${sujet} Quelle conclusion est la plus juste ?`,
    figure,
    answer,
    traps: tr,
    hint: 'Il y a des effets des deux côtés.',
    steps: [
      'Regarde chaque action de la liste.',
      'Remarque des effets positifs et des effets négatifs.',
      `Choisis : **${bon}**.`,
    ],
    targetSeconds: 70,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const actionsHumaines: Skill = {
  id: 'vcm2-actions-humaines',
  title: 'Les activités humaines et l’environnement',
  levels: 5,
  version: 2,
  sens: [
    {
      type: 'savais-tu',
      text: 'En installant une passe à poissons, on aide des espèces à franchir un obstacle.',
      source: 'ecologie-trame-verte',
      citation:
        'L’effacement des ouvrages ou leur aménagement, en installant notamment des passes à poissons, permet aux espèces de franchir ces obstacles et d’assurer leur cycle de vie.',
    },
  ],
  lesson: {
    memo: [
      'Nos actions changent l’**environnement** proche.',
      'Elles peuvent l’abîmer, comme avec la **pollution** de l’eau.',
      'Elles peuvent aussi l’aider : planter une **haie** ou garder une mare !',
    ],
    source: `${PROGRAMME} : « Mettre en évidence quelques répercussions positives et négatives des actions humaines sur l’environnement proche » ; ministère chargé de la transition écologique (trame verte et bleue, biodiversité, pollution lumineuse, artificialisation des sols, biodéchets).`,
    sources: [
      PROGRAMME,
      'ecologie-trame-verte',
      'ecologie-biodiversite',
      'ecologie-pollution-lumineuse',
      'ecologie-artificialisation',
      'ecologie-biodechets',
    ],
  },
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
