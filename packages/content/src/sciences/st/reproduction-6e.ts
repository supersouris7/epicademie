import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { maj } from './outils.ts';
import { compter, completer, document, ecrit, formes, notion, paires, qcm, ranger, type Faux } from './vivant-kit.ts';

// ——— Reproduction : pollinisation, pollinisateurs, appareil reproducteur humain, fécondation (6e) ———

const ROLE = 'Repère le rôle décrit dans la question.';

/** Piste concrète pour retrouver un organe à partir de son rôle. */
const PISTE: Record<string, string> = {
  'les testicules': 'Pense au corps de l’homme et à ses cellules reproductrices.',
  'les ovaires': 'Pense au corps de la femme : où naissent les ovules ?',
  'les trompes': 'Pense au passage que suit l’ovule jusqu’à l’utérus.',
  'l’utérus': 'Pense à l’endroit où le bébé grandit avant de naître.',
};
const piste = (nom: string) => PISTE[nom] ?? ROLE;

const FLEUR: readonly (readonly [string, string])[] = [
  ['l’étamine', 'organe mâle'],
  ['le pistil', 'organe femelle'],
  ['le pollen', 'poussière très fine'],
  ['l’ovule de la fleur', 'future graine'],
  ['le fruit', 'contient les graines'],
  ['la pollinisation', 'transport du pollen'],
];

const HUMAIN: readonly (readonly [string, string])[] = [
  ['les testicules', 'produisent les spermatozoïdes'],
  ['les ovaires', 'produisent les ovules'],
  ['les trompes', 'conduisent l’ovule'],
  ['l’utérus', 'abrite la grossesse'],
  ['le vagin', 'canal vers la vulve'],
  ['le pénis', 'organe copulateur'],
];

/** Descriptions complètes (questions à une réponse) ; les courtes servent aux associations. */
const DETAIL: Record<string, string> = {
  'l’étamine': 'l’organe mâle de la fleur, qui produit le pollen',
  'le pistil': 'l’organe femelle, au centre de la fleur',
  'le pollen': 'la poussière très fine, souvent jaune, produite par les étamines',
  'les testicules': 'produisent les spermatozoïdes',
  'les ovaires': 'produisent les ovules et des hormones sexuelles',
  'les trompes': 'relient les ovaires à l’utérus et laissent passer l’ovule',
  'l’utérus': 'organe musculeux où se déroule la grossesse',
  'le vagin': 'canal qui va de l’utérus à la vulve',
  'le pénis': 'organe copulateur de l’homme',
};
const detail = (nom: string) => DETAIL[nom] ?? '';

const autresOrganes = (nom: string): Faux[] =>
  HUMAIN.filter((o) => o[0] !== nom).map(([n]) => [n, `${maj(n)} : ${detail(n)}.`]);

const niveau1 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const [nom] = rng.pick(HUMAIN.slice(0, 4));
    return qcm(rng, {
      prompt: `Appareil reproducteur humain : quel élément correspond à cette description : « ${detail(nom)} » ?`,
      bon: nom,
      faux: rng.shuffle(autresOrganes(nom)).slice(0, 2),
      hint: 'Appuie-toi sur la fonction décrite.',
      pas: [ROLE, piste(nom)],
    });
  }
  const [nom] = rng.pick(FLEUR.slice(0, 3));
  return qcm(rng, {
    prompt: `Reproduction d’une plante à fleurs : quel mot correspond à « ${detail(nom)} » ?`,
    bon: nom,
    faux: FLEUR.slice(0, 3)
      .filter((f) => f[0] !== nom)
      .map(([n]): Faux => [n, `${maj(n)} : ${detail(n)}.`]),
    hint: 'Distingue les deux organes de la fleur et la poussière qui voyage.',
    pas: ['Imagine une fleur : des étamines autour, un pistil au centre.', ROLE],
  });
};

const SITUATIONS: readonly {
  q: string;
  bon: string;
  faux: readonly Faux[];
  hint: string;
  pas: readonly [string, string];
}[] = [
  {
    q: 'Lors de la pollinisation, d’où le pollen part-il et où arrive-t-il ?',
    bon: 'de l’étamine au stigmate du pistil',
    faux: [
      ['du stigmate du pistil à l’étamine', 'C’est le trajet inversé : le pollen est produit par l’étamine.'],
      ['de la racine à la fleur', 'La racine ne produit pas de pollen.'],
      ['du fruit à la graine', 'Le fruit et les graines se forment après la pollinisation.'],
    ],
    hint: 'Quel organe de la fleur produit le pollen ?',
    pas: ['Cherche qui fabrique le pollen : l’étamine.', 'Suis le grain jusqu’au stigmate, en haut du pistil.'],
  },
  {
    q: 'Chez l’être humain, quel type de fécondation a lieu ?',
    bon: 'une fécondation interne, dans le corps de la femme',
    faux: [
      [
        'une fécondation externe, dans l’eau',
        '« Externe » veut dire hors du corps : ce n’est pas le cas chez l’humain.',
      ],
      ['une fécondation par transport du pollen', 'Le pollen concerne les plantes à fleurs.'],
      ['aucune fécondation', 'La reproduction humaine passe par la rencontre de deux gamètes.'],
    ],
    hint: 'La rencontre des gamètes a-t-elle lieu dans le corps ou en dehors ?',
    pas: ['Pense au lieu où les deux gamètes se rencontrent.', 'Retiens : chez l’être humain, c’est dans le corps.'],
  },
  {
    q: 'Que fait un insecte pollinisateur pour la plante ?',
    bon: 'il aide au transport du pollen',
    faux: [
      ['il fabrique les graines à la place de la plante', 'Les graines viennent des ovules de la fleur.'],
      ['il remplace les ovules', 'Les ovules appartiennent à la fleur : rien ne les remplace.'],
      ['il transforme les racines en fruits', 'C’est la fleur qui se transforme en fruit.'],
    ],
    hint: 'Pense au nom : pollinisateur.',
    pas: [
      'Lis le mot « pollinisateur » : il contient « pollen ».',
      'Imagine l’insecte qui passe d’une fleur à l’autre.',
    ],
  },
];

const niveau2 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) return paires(rng, FLEUR, 3, 'Fleur : associe chaque mot à sa description', true);
  if (t === 1)
    return paires(rng, HUMAIN, 3, 'Appareil reproducteur humain : associe chaque élément à sa fonction', true);
  const cas = rng.pick(SITUATIONS);
  return qcm(rng, {
    prompt: cas.q,
    bon: cas.bon,
    faux: cas.faux,
    hint: cas.hint,
    pas: cas.pas,
  });
};

const DEFINITIONS: Record<string, string> = {
  pollinisation: 'La pollinisation est un transport : celui du pollen jusqu’au stigmate.',
  fécondation: 'La fécondation est une fusion : celle de deux gamètes, après le transport du pollen.',
  germination: 'La germination est le moment où la graine commence à donner une nouvelle plante.',
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 3);
  if (t === 0) {
    const mots = rng.pick([
      {
        q: 'transport du pollen de l’étamine au stigmate',
        m: 'pollinisation',
        art: ['la', 'une'],
        faux: ['fécondation', 'germination'],
      },
      {
        q: 'fusion d’un gamète mâle et d’un gamète femelle en une seule cellule',
        m: 'fécondation',
        art: ['la', 'une'],
        faux: ['pollinisation', 'germination'],
      },
    ]);
    return ecrit({
      prompt: `Écris le nom de ce phénomène : ${mots.q}.`,
      accepte: formes(mots.m, ...mots.art),
      faux: mots.faux.map((f): Faux => [f, DEFINITIONS[f] ?? '']),
      hint: 'Transporter n’est pas la même chose que fusionner.',
      pas:
        mots.m === 'pollinisation'
          ? ['Repère le verbe clé : transporter le pollen.', 'Cherche le mot de la même famille que « pollen ».']
          : ['Repère le mot clé : fusion de deux gamètes.', 'Distingue ce moment du simple transport du pollen.'],
    });
  }
  if (t === 1)
    return ranger(rng, {
      prompt:
        'Remets dans l’ordre : le fruit contient des graines ; le pollen arrive sur le stigmate ; la fécondation a lieu ; la fleur porte du pollen sur ses étamines.',
      enOrdre: [
        'la fleur porte du pollen sur ses étamines',
        'le pollen arrive sur le stigmate',
        'la fécondation a lieu',
        'le fruit contient des graines',
      ],
      hint: 'Le pollen doit d’abord voyager.',
      pas: [
        'Commence par le pollen encore sur les étamines.',
        'Place la fécondation après son arrivée sur le stigmate.',
      ],
    });
  if (t === 2)
    return completer(rng, {
      prompt: 'Complète : que deviennent les parties de la fleur après la pollinisation et la fécondation ?',
      parts: ['La fleur se transforme en ', ' et les ovules deviennent des ', '.'],
      trous: [
        ['fruit', 'racine', 'étamine'],
        ['graines', 'pollens', 'stigmates'],
      ],
      hint: 'Pense à ce que l’on trouve dans une pomme.',
      pas: [
        'Pense à une fleur de pommier qui donne une pomme.',
        'Regarde dans la pomme : les pépins sont les graines.',
      ],
    });
  const gamete = rng.pick([
    { q: 'la cellule reproductrice mâle, chez l’être humain', m: 'spermatozoïde', art: ['le', 'un'], faux: 'ovule' },
    { q: 'la cellule reproductrice produite par l’ovaire', m: 'ovule', art: ['l’', 'un'], faux: 'spermatozoïde' },
  ]);
  return ecrit({
    prompt: `Écris le nom précis de ${gamete.q}.`,
    accepte: [
      ...formes(gamete.m, ...gamete.art),
      ...(gamete.m === 'ovule' ? formes('ovocyte', 'l’', 'un') : formes('spermatozoïdes', 'les', 'des')),
    ],
    faux: [
      [gamete.faux, 'C’est l’autre gamète.'],
      ['pollen', 'Le pollen concerne les plantes à fleurs.'],
    ],
    hint: 'Il y a deux gamètes : un mâle et un femelle.',
    pas: ['Repère qui produit cette cellule : mâle ou femelle.', 'Retiens les deux gamètes : un pour chaque sexe.'],
  });
};

const IDEES: readonly { q: string; bon: string; faux: readonly Faux[]; pas: readonly [string, string] }[] = [
  {
    q: 'Pourquoi parle-t-on d’une coopération entre une plante à fleurs et l’insecte qui la pollinise ?',
    bon: 'chacun tire profit de la relation : l’insecte se nourrit, la plante se reproduit',
    faux: [
      ['seul l’insecte en profite et la plante est détruite', 'La plante en profite : son pollen est transporté.'],
      ['aucun des deux n’en tire profit', 'La pollinisation est un exemple d’interaction mutualiste.'],
      ['la plante chasse l’insecte pour le manger', 'Ce serait une prédation, pas une coopération.'],
    ],
    pas: ['Cherche ce que gagne l’insecte : de la nourriture.', 'Cherche ce que gagne la plante : son pollen voyage.'],
  },
  {
    q: 'Quelle situation relève de la reproduction, au sens biologique, plutôt que des autres dimensions de la sexualité ?',
    bon: 'la fécondation d’un ovule par un spermatozoïde',
    faux: [
      ['les droits et les interdits fixés par la loi', 'C’est la dimension juridique de la sexualité.'],
      ['les sentiments que l’on éprouve pour une personne', 'C’est la dimension psycho-émotionnelle.'],
      ['les habitudes et les traditions d’une société', 'C’est la dimension sociale.'],
    ],
    pas: ['Cherche ce qui concerne le corps et ses cellules.', 'Écarte la loi, les sentiments et les habitudes.'],
  },
  {
    q: 'Les pollinisateurs se raréfient près d’un verger de pommiers. Quelle conséquence faut-il craindre ?',
    bon: 'moins de fleurs pollinisées, donc moins de fruits',
    faux: [
      ['davantage de fruits, car les fleurs sont tranquilles', 'La pomme dépend de la pollinisation par les insectes.'],
      ['aucune, car les pommiers n’ont pas de fleurs', 'Les pommiers fleurissent, puis donnent des fruits.'],
      ['des pommes qui apparaissent sans aucune fleur', 'Le fruit vient de la transformation de la fleur.'],
    ],
    pas: [
      'Pense au rôle des insectes : ils transportent le pollen.',
      'Suis la chaîne : moins de pollinisation, moins de fruits.',
    ],
  },
  {
    q: 'Quel facteur lié aux pratiques agricoles contribue au déclin des pollinisateurs ?',
    bon: 'l’utilisation de produits contre les parasites des cultures (pesticides)',
    faux: [
      ['l’abondance de fleurs variées', 'Des fleurs variées nourrissent les pollinisateurs.'],
      ['la présence d’habitats préservés', 'Des habitats préservés leur sont favorables.'],
      ['le transport du pollen par ces insectes', 'C’est leur activité utile, pas une cause de déclin.'],
    ],
    pas: ['Cherche ce qui peut nuire aux insectes.', 'Écarte ce qui les nourrit ou les abrite.'],
  },
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 3);
  if (t === 0)
    return paires(rng, HUMAIN, 5, 'Sans aide, associe cinq éléments de l’appareil reproducteur à leur fonction', true);
  if (t === 1) {
    const idee = rng.pick(IDEES);
    return qcm(rng, {
      prompt: idee.q,
      bon: idee.bon,
      faux: idee.faux,
      hint: 'Raisonne sur qui profite de quoi, et sur ce qui est biologique.',
      pas: idee.pas,
    });
  }
  if (t === 2) {
    const o = rng.pick([
      { i: 0, accepte: formes('testicules', 'les').concat(formes('testicule', 'le', 'un')) },
      { i: 1, accepte: formes('ovaires', 'les').concat(formes('ovaire', 'l’', 'un')) },
      { i: 3, accepte: formes('utérus', 'l’', 'un') },
    ]);
    const nom = HUMAIN[o.i]?.[0] ?? '';
    return ecrit({
      prompt: `Écris le nom scientifique de cet élément de l’appareil reproducteur : « ${detail(nom)} ».`,
      accepte: o.accepte,
      faux: autresOrganes(nom).map(([n, why]): Faux => [n.replace(/^(les |le |l’)/, ''), why]),
      hint: 'Que fait cet élément : produire des cellules reproductrices, ou abriter la grossesse ?',
      pas: [ROLE, piste(nom)],
    });
  }
  return ecrit({
    prompt: 'Une abeille dépose du pollen sur un pistil. Écris le nom de la partie du pistil qui le reçoit.',
    accepte: formes('stigmate', 'le', 'un'),
    faux: [
      ['étamine', 'L’étamine produit le pollen : elle ne fait pas partie du pistil.'],
      ['ovaire', 'L’ovaire fait partie du pistil, mais le pollen se dépose ailleurs.'],
      ['pistil', 'Le pistil est l’organe entier : on demande la partie qui reçoit le pollen.'],
    ],
    hint: 'Le pistil comprend l’ovaire, le style et une troisième partie.',
    pas: ['Décompose le pistil : ovaire, style et une troisième partie.', 'Cherche la partie où arrive le pollen.'],
  });
};

const CULTURES = ['pommiers', 'poiriers', 'fraisiers', 'courgettes', 'melons', 'colza'] as const;

const niveau5 = (rng: Rng): QuestionDraft => {
  const culture = rng.pick(CULTURES);
  const libres = rng.pick([62, 68, 74, 80]);
  const ensachees = rng.pick([6, 9, 12, 15]);
  const traitees = rng.pick([28, 31, 35, 38]);
  const visites = rng.pick([40, 48, 52]);
  const peu = rng.pick([11, 14, 17]);
  const figure = document(`Essai (culture : ${culture}), mesures inventées pour l’exercice, 100 fleurs par lot`, [
    `Lot 1, fleurs accessibles aux insectes, sans pesticide : ${visites} visites en une heure, ${libres} fruits.`,
    `Lot 2, fleurs enfermées dans un filet fin avant leur ouverture : 0 visite, ${ensachees} fruits.`,
    `Lot 3, fleurs accessibles dans une parcelle traitée avec un insecticide : ${peu} visites, ${traitees} fruits.`,
  ]);
  const code = `essai (culture : ${culture} ; lots 1, 2, 3 : ${libres}, ${ensachees}, ${traitees} fruits)`;
  const t = rng.int(0, 2);
  if (t === 0)
    return compter({
      prompt: `Lis l’${code}. Combien de fruits de plus le lot 1 donne-t-il par rapport au lot 2 ?`,
      figure,
      valeur: libres - ensachees,
      faux: [
        [libres, 'C’est le nombre de fruits du lot 1 : on demande l’écart.'],
        [libres + ensachees, 'Pour comparer, on soustrait.'],
        [libres - traitees, 'Tu as comparé avec le lot 3, pas avec le lot 2.'],
      ],
      hint: 'Repère les lots 1 et 2, puis calcule la différence.',
      pas: [
        `Relève les fruits : lot 1, ${libres} ; lot 2, ${ensachees}.`,
        `Calcule l’écart : ${libres} − ${ensachees} = ${libres - ensachees}.`,
      ],
    });
  if (t === 1) {
    const bon = 'les visites d’insectes favorisent la formation des fruits';
    return qcm(rng, {
      prompt: `Lis l’${code}. Que montre la comparaison des lots 1 et 2 ?`,
      figure,
      bon,
      faux: [
        ['le filet fait produire davantage de fruits', 'Le lot enfermé donne moins de fruits.'],
        ['les insectes mangent presque tous les fruits', 'Le lot visité donne le plus de fruits.'],
        ['les visites d’insectes ne changent rien', 'L’écart entre les deux lots est grand.'],
      ],
      hint: 'Qu’est-ce qui change entre les deux lots, et quel résultat change ?',
      pas: [
        'Repère ce qui change : les insectes accèdent ou non aux fleurs.',
        'Compare ensuite le nombre de fruits des deux lots.',
      ],
    });
  }
  const bon = 'dans ces mesures, la parcelle traitée reçoit moins de visites et donne moins de fruits';
  return qcm(rng, {
    prompt: `Lis l’${code}. Quelle conclusion prudente tirer de la comparaison des lots 1 et 3 ?`,
    figure,
    bon,
    faux: [
      ['l’insecticide augmente le nombre de visites', 'Les visites sont moins nombreuses dans le lot 3.'],
      ['les fruits se forment mieux quand les visites diminuent', 'Les fruits diminuent avec les visites.'],
      [
        'cet essai prouve que tout pesticide détruit tous les insectes',
        'Un seul essai ne permet pas une telle généralisation : des visites ont encore lieu.',
      ],
    ],
    hint: 'Compare visites et fruits, sans aller au-delà des mesures.',
    pas: [
      `Compare les visites : ${visites} pour le lot 1, ${peu} pour le lot 3.`,
      `Compare les fruits : ${libres} pour le lot 1, ${traitees} pour le lot 3.`,
    ],
  });
};

export const reproduction = notion({
  id: 'v6-reproduction',
  title: 'La reproduction',
  version: 2,
  sens: [
    {
      type: 'savais-tu',
      text: '35 % de ce que nous mangeons dépend de la pollinisation par les insectes.',
      source: 'ecologie-pollinisateurs',
      citation: '35 % de ce que nous mangeons dépend ainsi de la pollinisation par les insectes.',
    },
  ],
  memo: [
    'La **pollinisation** porte le **pollen** de l’**étamine** au **pistil** ; après la **fécondation**, la fleur devient fruit.',
    'Les insectes **pollinisateurs** aident la plante ; les **pesticides** contribuent à leur déclin.',
    'Humain : **spermatozoïdes**, **ovules**, grossesse dans l’**utérus** ; la sexualité a aussi des dimensions psycho-émotionnelle, juridique et sociale.',
  ],
  faits: [
    'fruit-graines',
    'cooperation',
    'abondance',
    'nourriture-pollinisation',
    'impact-pesticides',
    'organes',
    'interne-vivipare',
    'sexualite',
    'pollinisation',
    'pollen',
    'etamine',
    'pistil',
    'graine',
    'fecondation',
    'pesticide',
    'role-pollinisateurs',
    'part',
    'cultures',
    'declin',
    'facteurs',
    'testicule',
    'spermatozoide',
    'ovaire',
    'trompe',
    'uterus',
    'vagin',
    'penis',
  ],
  niveaux: [niveau1, niveau2, niveau3, niveau4, niveau5],
});
