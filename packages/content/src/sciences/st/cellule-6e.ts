import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { maj } from './outils.ts';
import { compter, completer, document, ecrit, formes, notion, paires, qcm, ranger, type Faux } from './vivant-kit.ts';

// ——— La cellule : unité des êtres vivants, observation au microscope, unicellulaires et pluricellulaires (6e) ———

const UNITE = 'La cellule est l’unité de structure commune à tous les êtres vivants.';
const UNI = 'Unicellulaire : une seule cellule. Pluricellulaire : plusieurs cellules.';

const PARTIES = [
  { nom: 'membrane', art: 'la membrane', role: 'la limite extérieure', place: 'Cherche tout au bord de la cellule.' },
  { nom: 'noyau', art: 'le noyau', role: 'le corps arrondi', place: 'Cherche une boule, à l’intérieur de la cellule.' },
  {
    nom: 'cytoplasme',
    art: 'le cytoplasme',
    role: 'entre noyau et membrane',
    place: 'Cherche l’espace entre le bord et le noyau.',
  },
] as const;

/** Rôle complet d’une partie, pour une phrase. */
const DESCRIPTION: Record<string, string> = {
  membrane: 'la limite extérieure de la cellule',
  noyau: 'le corps arrondi observé dans presque toutes les cellules',
  cytoplasme: 'la partie comprise entre le noyau et la membrane',
};
const decrit = (nom: string) => DESCRIPTION[nom] ?? '';

const COMPTE = 'Compte les cellules : une seule, ou plusieurs ?';
const VOIR = 'Repère la règle : tous les êtres vivants sont faits de cellules.';

const UNICELLULAIRES = ['la paramécie', 'une levure', 'une bactérie'] as const;
const MULTI = ['un être humain', 'un chien', 'un chêne'] as const;

const niveau1 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const p = rng.pick(PARTIES);
    return qcm(rng, {
      prompt: `Dans une cellule, comment appelle-t-on ${decrit(p.nom)} ?`,
      bon: p.art,
      faux: PARTIES.filter((x) => x !== p).map((x): Faux => [x.art, `${maj(x.art)}, c’est ${decrit(x.nom)}.`]),
      hint: 'Imagine le schéma d’une cellule, du bord vers le centre.',
      pas: ['Imagine une cellule dessinée, du bord vers le centre.', p.place],
    });
  }
  const vivant = rng.pick(['un chat', 'un rosier', 'une paramécie', 'une levure', 'un être humain']);
  return qcm(rng, {
    prompt: `On étudie ${vivant}. De quelle unité de base cet être vivant est-il formé ?`,
    bon: 'la cellule',
    faux: [
      ['l’organe', 'Un organe est déjà un ensemble organisé : il n’est pas présent chez tous les êtres vivants.'],
      ['l’appareil digestif', 'Un appareil réunit plusieurs organes : ce n’est pas l’unité de base.'],
    ],
    hint: 'Pense à ce que l’on observe au microscope chez tous les êtres vivants.',
    pas: ['Pense à un exemple : un chat et un rosier.', VOIR],
  });
};

const OBSERVATIONS = [
  { q: 'Quel instrument à très fort grossissement permet d’observer des cellules ?', bon: 'le microscope' },
  {
    q: 'Des cellules sont invisibles à l’œil nu. Avec quel instrument les observe-t-on en classe ?',
    bon: 'le microscope',
  },
] as const;

const niveau2 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0)
    return paires(
      rng,
      [...PARTIES.map((p) => [p.art, p.role] as const), ['le microscope', 'l’instrument très grossissant']],
      3,
      'Associe chaque mot à sa description',
      true,
    );
  if (t === 1) {
    const o = rng.pick(OBSERVATIONS);
    return qcm(rng, {
      prompt: o.q,
      bon: o.bon,
      faux: [
        ['la loupe', 'Une loupe grossit peu : elle ne suffit pas pour observer des cellules.'],
        ['les jumelles', 'Les jumelles servent à voir ce qui est loin.'],
        ['la lunette astronomique', 'Elle sert à observer les astres, très éloignés.'],
      ],
      hint: 'L’instrument grossit énormément un objet tout proche.',
      pas: [
        'Pense à la taille d’une cellule : l’œil nu ne suffit pas.',
        'Cherche l’instrument au très fort grossissement.',
      ],
    });
  }
  const u = rng.pick(UNICELLULAIRES);
  return qcm(rng, {
    prompt: `Un élève étudie ${u}. Quelle description convient ?`,
    bon: 'un être vivant formé d’une seule cellule',
    faux: [
      ['un être vivant formé de plusieurs organes', 'Un organisme d’une seule cellule n’a pas d’organes.'],
      ['un objet non vivant, car il n’a qu’une cellule', 'Une seule cellule suffit pour former un être vivant.'],
      ['un être vivant qui ne contient aucune cellule', UNITE],
    ],
    hint: 'Souviens-toi : le préfixe « uni » veut dire « un ».',
    pas: [`Souviens-toi : ${u} est unicellulaire.`, 'Décompose le mot : « uni » veut dire une seule cellule.'],
  });
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 3);
  if (t === 0) {
    const p = rng.pick(PARTIES);
    return ecrit({
      prompt: `Écris le nom de cette partie de la cellule : ${decrit(p.nom)}.`,
      accepte: formes(p.nom, p.art.split(' ')[0] ?? 'le', p.nom === 'membrane' ? 'une' : 'un').concat(
        p.nom === 'membrane' ? ['plasmique', 'cellulaire'].flatMap((a) => formes(`membrane ${a}`, 'la', 'une')) : [],
      ),
      faux: PARTIES.filter((x) => x !== p).map((x): Faux => [x.nom, `${maj(x.art)}, c’est ${decrit(x.nom)}.`]),
      hint: 'Revois les trois parties : le bord, la boule, l’espace entre les deux.',
      pas: ['Imagine une cellule dessinée, du bord vers le centre.', p.place],
    });
  }
  if (t === 1)
    return ranger(rng, {
      prompt:
        'Dans une cellule à noyau, range ces trois parties de l’extérieur vers le centre : cytoplasme, membrane, noyau.',
      enOrdre: ['membrane', 'cytoplasme', 'noyau'],
      hint: 'Commence par la limite de la cellule.',
      pas: ['Commence par le bord : la membrane limite la cellule.', 'Place ensuite le cytoplasme, autour du noyau.'],
    });
  if (t === 2) {
    const u = rng.pick(UNICELLULAIRES);
    return ecrit({
      prompt: `${maj(u)} est un être vivant formé d’une seule cellule. Quel adjectif le qualifie ?`,
      accepte: ['unicellulaire', 'uni-cellulaire', 'monocellulaire'],
      faux: [
        ['pluricellulaire', 'Pluricellulaire désigne un être formé de plusieurs cellules.'],
        ['microscope', 'Le microscope est l’instrument, pas un adjectif.'],
      ],
      hint: 'L’adjectif commence par le préfixe qui veut dire « un ».',
      pas: ['Repère les mots « une seule cellule ».', 'Cherche l’adjectif qui commence par « uni », comme « unique ».'],
    });
  }
  const m = rng.pick(MULTI);
  const u = rng.pick(UNICELLULAIRES);
  return completer(rng, {
    prompt: `Complète au sujet de ces deux êtres vivants : ${u} et ${m}.`,
    parts: [`${maj(u)} est `, `, tandis que ${m} est `, '.'],
    trous: [
      ['unicellulaire', 'pluricellulaire'],
      ['pluricellulaire', 'unicellulaire'],
    ],
    hint: 'Compte les cellules : une seule, ou un très grand nombre ?',
    pas: [COMPTE, `Compare : ${u} en a une, ${m} en a beaucoup.`],
  });
};

const EXACTES: readonly string[] = [
  'Les végétaux aussi sont formés de cellules.',
  'Un être vivant peut être formé d’une seule cellule.',
  'Une bactérie est un micro-organisme formé d’une seule cellule.',
  'Une levure est un champignon formé d’une seule cellule.',
];

const INEXACTES: readonly Faux[] = [
  ['Seuls les animaux sont formés de cellules.', UNITE],
  ['Tout être vivant possède forcément des milliers de cellules.', UNI],
  ['Le cytoplasme entoure la membrane, à l’extérieur de la cellule.', 'La membrane est la limite extérieure.'],
  ['Le noyau est la limite extérieure de la cellule.', 'La limite extérieure est la membrane.'],
  ['Une bactérie est formée de plusieurs organes.', 'Une bactérie est formée d’une seule cellule.'],
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 3);
  if (t === 0)
    return paires(
      rng,
      [
        ...PARTIES.map((p) => [p.art, p.role] as const),
        ['le microscope', 'l’instrument très grossissant'],
        ['un tissu végétal', 'des cellules semblables'],
        ['la paramécie', 'une seule cellule'],
      ],
      5,
      'Sans aide, associe les cinq éléments à leur description',
      true,
    );
  if (t === 1) {
    const bon = rng.pick(EXACTES);
    return qcm(rng, {
      prompt: 'Choisis la seule affirmation exacte sur les cellules.',
      bon,
      faux: rng.shuffle(INEXACTES).slice(0, 3),
      hint: 'Méfie-toi des mots « seuls » et « forcément », et vérifie chaque place.',
      pas: [
        'Rappelle-toi : une seule cellule suffit pour former un être vivant.',
        'Vérifie la place des parties : la membrane est au bord.',
      ],
    });
  }
  if (t === 2)
    return ecrit({
      prompt: 'Chez un végétal, comment nomme-t-on un ensemble de cellules semblables qui ont la même fonction ?',
      accepte: [...formes('tissu', 'un', 'le'), 'tissu végétal', 'un tissu végétal', 'tissus', 'des tissus'],
      faux: [
        ['organe', 'Un organe réunit plusieurs tissus.'],
        ['cellule', 'La cellule est l’unité : on cherche le nom de l’ensemble.'],
        ['noyau', 'Le noyau est une partie d’une cellule.'],
      ],
      hint: 'C’est le niveau d’organisation entre la cellule et l’organe.',
      pas: [
        'Pense à plusieurs cellules pareilles, réunies, avec le même rôle.',
        'Distingue cet ensemble d’un organe, qui est plus grand.',
      ],
    });
  return ecrit({
    prompt: 'Au microscope, tu vas de la membrane jusqu’au noyau. Quelle partie de la cellule traverses-tu ?',
    accepte: formes('cytoplasme', 'le', 'un'),
    faux: [
      ['membrane', 'La membrane est le point de départ : la limite extérieure.'],
      ['noyau', 'Le noyau est le point d’arrivée.'],
      ['tissu', 'Un tissu réunit plusieurs cellules : ce n’est pas une partie d’une cellule.'],
    ],
    hint: 'Imagine le trajet du bord jusqu’à la boule centrale.',
    pas: ['Pars du bord de la cellule : la membrane.', 'Avance vers le noyau et nomme l’espace traversé.'],
  });
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const lettres = rng.shuffle(['A', 'B', 'C', 'D', 'E', 'F']);
  const uni = rng.int(2, 4);
  const fiches = lettres.slice(0, 6).map((l, i) => ({
    l,
    nb: i < uni ? 1 : rng.pick([200, 450, 800, 1200]),
  }));
  const rangees = [...fiches].sort((a, b) => a.l.localeCompare(b.l));
  const figure = document(
    'Relevés au microscope (données de l’exercice)',
    rangees.map((f) =>
      f.nb === 1
        ? `Organisme ${f.l} : 1 cellule observée, qui constitue tout l’organisme.`
        : `Organisme ${f.l} : ${f.nb} cellules comptées dans un petit fragment de l’organisme.`,
    ),
  );
  const code = rangees.map((f) => `${f.l} ${f.nb}`).join(', ');
  const t = rng.int(0, 2);
  if (t === 0)
    return compter({
      prompt: `Lis les relevés (${code}). Combien d’organismes sont unicellulaires ?`,
      figure,
      valeur: uni,
      faux: [
        [6, 'Tous sont faits de cellules, mais tous ne sont pas faits d’une seule.'],
        [
          6 - uni === uni ? uni + 1 : 6 - uni,
          'Vérifie chaque ligne : seules celles qui indiquent « 1 cellule » comptent.',
        ],
      ],
      hint: 'Cherche les organismes constitués d’une seule cellule.',
      pas: ['Lis les six lignes une par une.', `Compte les lignes « 1 cellule » : il y en a ${uni}.`],
    });
  if (t === 1) {
    const bon = 'Les six organismes sont formés de cellules';
    return qcm(rng, {
      prompt: `Lis les relevés (${code}). Quelle conclusion les six observations permettent-elles ?`,
      figure,
      bon,
      faux: [
        ['Tous les organismes observés ont le même nombre de cellules', 'Les nombres relevés sont différents.'],
        [
          'Les organismes à une seule cellule ne sont pas vivants',
          'Une seule cellule suffit pour former un être vivant.',
        ],
        [
          'Seuls les plus grands relevés concernent des cellules',
          'Un relevé d’une cellule concerne aussi une cellule.',
        ],
      ],
      hint: 'Qu’observe-t-on sur toutes les lignes sans exception ?',
      pas: [
        'Lis chaque ligne : repère le mot « cellule ».',
        'Cherche ce qui est vrai pour les six organismes à la fois.',
      ],
    });
  }
  const cible = rng.pick(fiches);
  return ecrit({
    prompt: `Lis les relevés (${code}). Quel adjectif qualifie l’organisme ${cible.l} ?`,
    figure,
    accepte:
      cible.nb === 1
        ? ['unicellulaire', 'uni-cellulaire', 'monocellulaire']
        : ['pluricellulaire', 'multicellulaire', 'pluri-cellulaire'],
    faux: [[cible.nb === 1 ? 'pluricellulaire' : 'unicellulaire', UNI]],
    hint: 'Relis la ligne de cet organisme : une seule cellule, ou plusieurs ?',
    pas: [
      `Lis la ligne de l’organisme ${cible.l}.`,
      `Compte ses cellules : ${cible.nb === 1 ? 'une seule' : 'plusieurs'}.`,
    ],
  });
};

export const cellule = notion({
  id: 'v6-cellule',
  title: 'La cellule',
  version: 2,
  sens: [
    {
      type: 'savais-tu',
      text: 'Tous les êtres vivants ont une même unité de structure : la cellule.',
      source: PROGRAMME,
      citation: 'Identifier la cellule comme l’unité structurale commune à tous les êtres vivants.',
    },
  ],
  memo: [
    'Tout être vivant est fait de **cellules**, observées au **microscope**.',
    'Repère la **membrane** (le bord), le **cytoplasme** et, presque toujours, le **noyau**.',
    '**Unicellulaire** : une seule cellule ; **pluricellulaire** : plusieurs, parfois réunies en **tissu**.',
  ],
  faits: [
    'observations',
    'unite',
    'cellule',
    'microscope',
    'membrane',
    'cytoplasme',
    'noyau',
    'unicellulaire',
    'paramecie',
    'pluricellulaire',
    'levure',
    'bacterie',
    'tissu',
  ],
  niveaux: [niveau1, niveau2, niveau3, niveau4, niveau5],
});
