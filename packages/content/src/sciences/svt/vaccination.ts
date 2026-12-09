import type { Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { HYGIENE, VACCIN, VACCINS } from './donnees-immunite.ts';
import { generer, lierG, mot, ordreG, qcmDoc, qcmG, saisieG, trousG, type Modele } from './genetique-kit.ts';

// ——— La vaccination (3e) ———

const NIVEAU1: readonly Modele[] = [
  qcmG(
    'Choisis ce que fait un vaccin.',
    'Il prépare le système immunitaire contre une maladie',
    [
      ['Il tue les bactéries déjà présentes dans le corps', 'Ce rôle est celui d’un antibiotique, pas d’un vaccin.'],
      ['Il remplace les défenses du corps', 'Un vaccin n’est pas un remplaçant : il stimule les défenses du corps.'],
    ],
    'Pense à ce que fait un vaccin avant la maladie.',
    'Retiens que la vaccination protège en stimulant le système immunitaire.',
    'Pense à la préparation des défenses.',
  ),
  qcmG(
    'Choisis ce que contient un vaccin préventif.',
    'Un agent infectieux atténué ou inactivé, ou certains de ses morceaux',
    [
      ['Un médicament qui détruit tous les virus', 'Un vaccin ne contient pas de médicament qui détruit les virus.'],
      [
        'Du sang d’une personne guérie',
        'Un vaccin préventif contient des morceaux ou des formes affaiblies d’un agent infectieux.',
      ],
    ],
    'Pense à une forme affaiblie de l’agent infectieux.',
    'Retiens qu’un vaccin contient une forme atténuée ou inactivée d’un agent, ou certains de ses composants.',
    'Pense à ce qui apprend au corps à reconnaître l’agent.',
  ),
  qcmG(
    'Choisis une maladie dont l’éradication a été obtenue grâce à la vaccination.',
    'La variole',
    [
      ['La grippe', 'La grippe est encore présente : son vaccin est refait chaque année.'],
      ['La rougeole', 'La rougeole circule encore : la vaccination en a seulement fait baisser le nombre de cas.'],
    ],
    'Pense à une maladie dont on ne parle plus.',
    'Retiens que la variole a été éradiquée par la vaccination.',
    'Pense à la maladie disparue du monde.',
  ),
  qcmG(
    'Choisis pourquoi on se vaccine avant d’être malade.',
    'Pour que le corps sache déjà se défendre',
    [
      ['Pour être malade plus longtemps', 'La vaccination vise à limiter la maladie, pas à la prolonger.'],
      ['Pour tuer les bactéries de l’intestin', 'Un vaccin ne détruit pas les bactéries de l’intestin.'],
    ],
    'Pense à la préparation des défenses.',
    'Retiens que le vaccin permet au corps de se défendre plus vite.',
    'Pense à ce que fait le vaccin avant l’infection.',
  ),
  qcmG(
    'Choisis ce qu’est un rappel de vaccin.',
    'Une injection supplémentaire qui stimule à nouveau la réponse immunitaire',
    [
      ['Un vaccin contre une autre maladie', 'Un rappel concerne le même vaccin, pas une autre maladie.'],
      ['Un médicament qui annule le vaccin', 'Un rappel renforce la protection, il ne l’annule pas.'],
    ],
    'Le mot « rappel » vient de « rappeler ».',
    'Retiens qu’un rappel stimule à nouveau la réponse immunitaire.',
    'Pense au mot « rappeler ».',
  ),
  qcmG(
    'Choisis qui la vaccination protège.',
    'La personne vaccinée et, en limitant la propagation, les autres',
    [
      ['Seulement les animaux', 'La vaccination protège les personnes vaccinées et limite la propagation aux autres.'],
      ['Personne : elle ne protège pas', 'La vaccination protège chaque personne vaccinée.'],
    ],
    'Pense aux deux bénéfices : individuel et collectif.',
    'Retiens que la vaccination est bénéfique à la personne vaccinée et aux autres.',
    'Pense à la personne vaccinée et à son entourage.',
  ),
];

const NIVEAU2: readonly Modele[] = [
  qcmG(
    'Choisis la différence entre un vaccin vivant atténué et un vaccin inactivé.',
    'Le premier contient des agents vivants affaiblis, le second des microbes tués',
    [
      [
        'Le premier contient des microbes tués, le second des agents vivants',
        'C’est l’inverse : le vaccin vivant atténué contient des agents vivants.',
      ],
      [
        'Le premier contient des anticorps, le second des antibiotiques',
        'Aucun de ces deux vaccins ne contient d’antibiotique.',
      ],
      [
        'Il n’y a aucune différence',
        'Le vaccin inactivé contient des microbes tués, le vivant atténué des agents vivants affaiblis.',
      ],
    ],
    'Regarde les mots « vivant » et « inactivé ».',
    'Retiens : atténué veut dire vivant et affaibli, inactivé veut dire tué.',
    'Pense au mot « inactivé ».',
  ),
  lierG(
    'Associe chaque mot à sa description',
    [
      ['Vaccin préventif', 'prépare le système immunitaire avant la maladie'],
      ['Rappel', 'injection supplémentaire de vaccin'],
      ['Calendrier vaccinal', 'liste des vaccinations à faire selon l’âge'],
    ],
    'Commence par le mot dont tu es le plus sûr.',
    'Souviens-toi : avant, supplémentaire, selon l’âge.',
    'Commence par le mot que tu connais le mieux.',
  ),
  qcmG(
    'Choisis pourquoi le vaccin contre la grippe est refait chaque année.',
    'Les souches du virus varient d’une année sur l’autre',
    [
      ['La grippe est une maladie bactérienne', 'La grippe est due à un virus, pas à une bactérie.'],
      ['Le vaccin s’évapore en quelques mois', 'La raison est que le virus change, pas que le vaccin disparaît.'],
      ['Les antibiotiques détruisent le vaccin', 'Les antibiotiques n’ont aucun rôle dans cette question.'],
    ],
    'Pense à ce qui change d’une année à l’autre.',
    'Retiens que les souches du virus de la grippe varient, donc le vaccin change.',
    'Pense au virus de la grippe.',
  ),
  qcmG(
    'Choisis l’idée de protection de groupe.',
    'Plus il y a de personnes vaccinées, moins le germe circule',
    [
      [
        'Le vaccin passe d’une personne à l’autre par contact',
        'Chaque personne reçoit son propre vaccin : il ne passe pas d’une personne à l’autre.',
      ],
      ['Les personnes non vaccinées fabriquent les anticorps des autres', 'Chacun fabrique ses propres anticorps.'],
      [
        'Les personnes vaccinées prennent des antibiotiques pour les autres',
        'Les antibiotiques n’ont aucun rôle dans la protection de groupe.',
      ],
    ],
    'Pense au risque de transmission.',
    'Retiens que plus de personnes vaccinées font baisser le risque de transmission.',
    'Pense au nombre de personnes vaccinées.',
  ),
  qcmG(
    'Choisis ce que déclenche le vaccin chez la personne vaccinée.',
    'Une réaction immunitaire et des cellules mémoire',
    [
      ['Une maladie grave à chaque fois', 'Un vaccin vise à protéger, pas à rendre gravement malade.'],
      [
        'Une résistance aux antibiotiques',
        'La résistance aux antibiotiques concerne les bactéries, pas la vaccination.',
      ],
      ['La destruction de ses anticorps', 'Au contraire, un vaccin stimule la production d’anticorps.'],
    ],
    'Pense à ce que le vaccin stimule.',
    'Retiens que le vaccin déclenche une réaction immunitaire et des cellules mémoire.',
    'Pense au système immunitaire.',
  ),
  qcmG(
    'Choisis la mesure d’hygiène publique.',
    'La vaccination',
    [
      [
        'Prendre un antibiotique pour la grippe',
        'Un antibiotique n’agit pas sur les virus et n’est pas une mesure d’hygiène publique.',
      ],
      ['Garder un pansement sale', 'Garder un pansement sale favorise les germes.'],
      ['Partager une brosse à dents', 'Partager une brosse à dents fait passer les germes.'],
    ],
    'Pense à une mesure de prévention collective.',
    'Retiens que la vaccination est une mesure d’hygiène publique.',
    'Pense à la prévention des maladies infectieuses.',
  ),
];

const CELLULES_MEMOIRE = [
  'cellules mémoire',
  'cellules mémoires',
  'cellules de mémoire',
  'cellules immunitaires mémoire',
  'cellules immunitaires mémoires',
  'cellules immunitaires à mémoire',
  'les cellules mémoire',
  'mémoire immunitaire',
  'la mémoire immunitaire',
  'cellules memoire',
  'cellules immunitaires memoire',
  'lymphocytes mémoire',
  'lymphocytes memoire',
  'lymphocytes mémoires',
  'les lymphocytes mémoire',
  'lymphocytes B mémoire',
  'lymphocytes B mémoires',
  'cellules à mémoire',
  'les cellules immunitaires mémoire',
];

const NIVEAU3: readonly Modele[] = [
  saisieG(
    'Écris le nom de l’injection supplémentaire qui stimule à nouveau la réponse immunitaire.',
    [
      ...mot('rappel', 'rappels'),
      'rappel vaccinal',
      'un rappel vaccinal',
      'le rappel vaccinal',
      'dose de rappel',
      'une dose de rappel',
      'injection de rappel',
      'une injection de rappel',
    ],
    [
      ['antibiotique', 'Un antibiotique est un médicament contre les bactéries, pas une injection de vaccin.'],
      ['antiseptique', 'Un antiseptique se met sur une plaie, il ne s’injecte pas pour stimuler les défenses.'],
    ],
    'Son nom commence par « rap ».',
    'Retiens que l’injection supplémentaire d’un vaccin s’appelle un rappel.',
    'Pense au mot « rappeler ».',
  ),
  saisieG(
    'Écris le mot : protection d’une personne contre une maladie grâce à un vaccin.',
    [...mot('vaccination'), 'immunisation', 'l’immunisation', 'vaccinations'],
    [
      ['antibiotique', 'Un antibiotique soigne une infection bactérienne, il ne protège pas à l’avance.'],
      ['hygiène', 'L’hygiène limite le passage des germes, mais ce n’est pas une injection.'],
    ],
    'Le mot commence par « vacc ».',
    'Retiens que la protection grâce à un vaccin s’appelle la vaccination.',
    'Pense au mot qui contient « vaccin ».',
  ),
  trousG(
    'Complète la phrase sur l’histoire des vaccins.',
    ['La vaccination a permis l’éradication de la ', '.'],
    [['variole', 'la variole']],
    'Pense à une maladie disparue du monde.',
    'Retiens que la vaccination a permis l’éradication de la variole.',
    'Lis la phrase en entier avant de répondre.',
  ),
  trousG(
    'Complète la phrase sur les types de vaccin.',
    ['Un vaccin ', ' contient des microbes entiers tués par la chaleur ou par un produit chimique.'],
    [['inactivé', 'inactive', 'inactivés', 'inactivée']],
    'Ce mot dit que le microbe n’est plus actif.',
    'Retiens qu’un vaccin inactivé contient des microbes tués.',
    'Lis la phrase en entier avant de répondre.',
  ),
  saisieG(
    'Écris le nom du document qui fixe les vaccinations à faire selon l’âge.',
    [
      'calendrier vaccinal',
      'le calendrier vaccinal',
      'un calendrier vaccinal',
      'calendrier',
      'le calendrier',
      'calendrier des vaccinations',
      'le calendrier des vaccinations',
    ],
    [
      ['carnet de santé', 'Le carnet de santé note les vaccins faits ; le calendrier fixe ceux à faire.'],
      ['ordonnance', 'Une ordonnance prescrit un médicament, elle ne fixe pas les vaccinations selon l’âge.'],
    ],
    'Pense à un document organisé dans le temps.',
    'Retiens que le calendrier vaccinal fixe les vaccinations et les rappels selon l’âge.',
    'Pense au mot « calendrier ».',
  ),
  ordreG(
    'Range les étapes qui suivent une vaccination.',
    [
      'Le vaccin est injecté',
      'Les cellules immunitaires repèrent l’antigène',
      'Des lymphocytes B produisent des anticorps',
      'Des cellules mémoire gardent l’agent en mémoire',
    ],
    'Commence par l’injection.',
    'Suis l’ordre : injection, repérage, anticorps, mémoire.',
    'Suis le trajet de la défense pas à pas.',
  ),
];

const NIVEAU4: readonly Modele[] = [
  lierG(
    'Associe chaque mot à sa description',
    [
      ['Vaccin vivant atténué', 'contient des agents vivants à virulence réduite'],
      ['Vaccin inactivé', 'contient des microbes tués'],
      ['Rappel', 'injection qui stimule à nouveau la réponse'],
      ['Protection de groupe', 'le germe circule moins quand beaucoup sont vaccinés'],
      ['Calendrier vaccinal', 'vaccinations à faire selon l’âge'],
    ],
    'Commence par les mots dont tu es sûr.',
    'Souviens-toi du sens de chaque mot.',
    'Commence par le mot que tu connais le mieux.',
  ),
  trousG(
    'Complète la phrase sur un type de vaccin.',
    ['Un vaccin vivant ', ' contient des agents pathogènes vivants, mais dont la virulence est réduite.'],
    [['atténué', 'attenue', 'atténués', 'atténuée', 'affaibli', 'affaiblis', 'affaiblie']],
    'Pense au mot qui veut dire « affaibli ».',
    'Retiens qu’un vaccin vivant atténué contient des agents vivants affaiblis.',
    'Lis la phrase en entier avant de répondre.',
  ),
  trousG(
    'Complète la phrase sur la protection de groupe.',
    ['Quand beaucoup de personnes sont vaccinées, le risque de ', ' d’une maladie diminue.'],
    [['transmission', 'propagation', 'contamination', 'diffusion']],
    'Pense à ce que fait un germe pour passer d’une personne à l’autre.',
    'Retiens que plus de vaccinés font baisser le risque de transmission.',
    'Lis la phrase en entier avant de répondre.',
  ),
  saisieG(
    'Écris le nom des cellules qui gardent un agent infectieux en mémoire grâce à la vaccination.',
    CELLULES_MEMOIRE,
    [
      ['anticorps', 'Les anticorps sont des substances, pas des cellules.'],
      ['lymphocytes B', 'Les lymphocytes B produisent les anticorps ; les cellules mémoire gardent le souvenir.'],
    ],
    'Le nom de ces cellules contient le mot « mémoire ».',
    'Retiens que la vaccination permet de développer des cellules mémoire.',
    'Cherche les cellules dont le nom parle de souvenir.',
  ),
  ordreG(
    'Range ces étapes, de l’injection au rappel.',
    [
      'Le vaccin est injecté',
      'Les cellules immunitaires repèrent l’antigène',
      'Des anticorps sont produits',
      'Des cellules mémoire se forment',
      'Un rappel stimule à nouveau la réponse',
    ],
    'Commence par l’injection.',
    'Suis l’ordre : injection, repérage, anticorps, mémoire, rappel.',
    'Suis le trajet de la défense pas à pas.',
  ),
];

const couverture: Modele = (rng) => {
  const [p1, p2] = rng.pick([
    [60, 90],
    [50, 85],
    [70, 95],
  ] as const);
  const [c1, c2] = rng.pick([
    [120, 20],
    [200, 30],
    [90, 10],
  ] as const);
  const ville = rng.pick(['Aval', 'Rivière', 'Monteil']);
  return qcmDoc(
    rng,
    'Relevé d’une commune (texte écrit pour l’exercice)',
    [
      `Commune de ${ville}, année 1 : ${p1} % d’habitants vaccinés contre une maladie, ${c1} cas.`,
      `Année 2 : ${p2} % d’habitants vaccinés, ${c2} cas.`,
    ],
    {
      prompt: 'Choisis la conclusion qui s’appuie sur ce relevé.',
      bonne: 'Quand plus de personnes sont vaccinées, le nombre de cas diminue',
      fausses: [
        ['Le vaccin provoque la maladie', `Le nombre de cas passe de ${c1} à ${c2} : il diminue.`],
        ['La vaccination n’a aucun effet', 'Le relevé montre une baisse des cas quand la couverture vaccinale monte.'],
        ['Le nombre de cas augmente avec la vaccination', `Il baisse de ${c1} à ${c2}.`],
      ],
      indice: 'Compare les deux années.',
      pourquoi: `Remarque que les vaccinés passent de ${p1} % à ${p2} % et que les cas passent de ${c1} à ${c2}.`,
      regarde: 'Compare le pourcentage de vaccinés et le nombre de cas.',
    },
  );
};

const rappel: Modele = (rng) => {
  const annees = rng.pick([6, 10, 12]);
  return qcmDoc(
    rng,
    'Message d’un médecin (texte écrit pour l’exercice)',
    [`Ton dernier vaccin remonte à ${annees} ans.`, 'Un rappel est prévu pour la semaine prochaine.'],
    {
      prompt: 'Choisis pourquoi le médecin propose un rappel.',
      bonne: 'Pour stimuler à nouveau la réponse immunitaire qui peut avoir diminué',
      fausses: [
        ['Pour remplacer tous les anticorps par des antibiotiques', 'Un rappel ne contient pas d’antibiotique.'],
        [
          'Parce que le vaccin précédent a provoqué la maladie',
          'Le document ne dit rien de tel : un rappel renforce la protection.',
        ],
        ['Pour détruire les bactéries de l’intestin', 'Un vaccin ne détruit pas les bactéries de l’intestin.'],
      ],
      indice: 'Pense au rôle d’un rappel.',
      pourquoi: 'Retiens qu’un rappel stimule à nouveau la réponse qui diminue avec le temps.',
      regarde: 'Lis le délai depuis le dernier vaccin.',
    },
  );
};

const grippe: Modele = (rng) => {
  const mois = rng.pick(['octobre', 'novembre']);
  return qcmDoc(
    rng,
    'Annonce de campagne (texte écrit pour l’exercice)',
    [
      `En ${mois}, la campagne contre la grippe commence.`,
      'Cette année, la souche du virus a changé par rapport à l’année précédente.',
    ],
    {
      prompt: 'Choisis ce que cela implique pour le vaccin.',
      bonne: 'Le vaccin de cette année est adapté et diffère de celui de l’an passé',
      fausses: [
        [
          'Le même vaccin que l’an passé est utilisé sans changement',
          'Les souches varient : le vaccin est différent d’une année sur l’autre.',
        ],
        [
          'Il faut prendre un antibiotique à la place',
          'La grippe est due à un virus : un antibiotique n’agit pas dessus.',
        ],
        ['La vaccination devient inutile', 'Au contraire, on adapte le vaccin aux souches de l’année.'],
      ],
      indice: 'Relis la deuxième ligne.',
      pourquoi: 'Remarque que la souche change : le vaccin change aussi chaque année.',
      regarde: 'Lis ce qui change d’une année à l’autre.',
    },
  );
};

const typeVaccin: Modele = (rng) => {
  const cas = rng.pick([
    {
      ligne: 'Ce vaccin contient des microbes entiers tués par la chaleur.',
      bonne: 'Un vaccin inactivé',
      mauvaise: 'Un vaccin vivant atténué',
      why: 'Les microbes sont tués, ils ne sont donc pas vivants.',
    },
    {
      ligne: 'Ce vaccin contient des agents vivants dont la virulence a été réduite.',
      bonne: 'Un vaccin vivant atténué',
      mauvaise: 'Un vaccin inactivé',
      why: 'Les agents sont vivants, ils ne sont donc pas tués.',
    },
  ]);
  return qcmDoc(rng, 'Notice d’un vaccin (texte écrit pour l’exercice)', [cas.ligne], {
    prompt: 'Choisis le type de vaccin décrit par cette notice.',
    bonne: cas.bonne,
    fausses: [
      [cas.mauvaise, cas.why],
      ['Un antibiotique', 'Un antibiotique est un médicament contre les bactéries, pas un vaccin.'],
      ['Un antiseptique', 'Un antiseptique se met sur une plaie, il ne se prend pas en vaccin.'],
    ],
    indice: 'Cherche si les agents sont vivants ou tués.',
    pourquoi: 'Remarque que la notice dit si les agents sont tués ou vivants et affaiblis.',
    regarde: 'Lis la notice et cherche si les agents sont vivants ou tués.',
  });
};

const classe: Modele = (rng) => {
  const n = rng.pick([27, 28, 29]);
  return qcmDoc(
    rng,
    'Une classe de 30 élèves (texte écrit pour l’exercice)',
    [
      `Dans la classe, ${n} élèves sont vaccinés contre une maladie contagieuse.`,
      'Un élève de la classe ne peut pas se faire vacciner pour des raisons de santé.',
    ],
    {
      prompt: 'Choisis pourquoi cet élève est moins exposé.',
      bonne: 'Les élèves vaccinés font barrière : le germe circule moins',
      fausses: [
        ['Il a reçu les anticorps des autres élèves', 'Chacun fabrique ses propres anticorps.'],
        [
          'Il est protégé par le vaccin des autres comme s’il était vacciné',
          'Il est seulement moins exposé : il n’a pas fabriqué lui-même d’anticorps.',
        ],
        ['Il n’est exposé à aucun risque', 'Le risque diminue, mais il n’est pas nul.'],
      ],
      indice: 'Pense au risque de transmission.',
      pourquoi: 'Remarque que plus il y a de vaccinés, moins le germe circule.',
      regarde: 'Compare le nombre d’élèves vaccinés et le nombre total.',
    },
  );
};

const NIVEAU5: readonly Modele[] = [couverture, rappel, grippe, typeVaccin, classe];

export const vaccination: Skill = {
  id: 'v3-vaccination',
  title: 'La vaccination',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'savais-tu',
      text: 'Grâce à des campagnes de vaccination, la variole a disparu du monde.',
      source: VACCINS,
      citation: 'Des campagnes internationales ont permis l’éradication de la variole',
    },
    {
      type: 'usage',
      text: 'Quand beaucoup de personnes sont vaccinées, le risque de transmission d’une maladie diminue.',
      source: VACCINS,
      citation: 'plus le nombre de personnes vaccinées augmente, plus le risque de transmission diminue',
    },
  ],
  lesson: {
    memo: [
      'La **vaccination** protège en stimulant le système immunitaire : un **vaccin** contient un agent **atténué** ou **inactivé**, ou des morceaux de cet agent.',
      'Il déclenche des anticorps et des cellules **mémoire** ; un **rappel** stimule à nouveau la réponse.',
      'Plus il y a de vaccinés, moins le germe circule.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « Mesures d’hygiène, vaccination, action des antiseptiques et des antibiotiques » ; Inserm ; Académie française.`,
    sources: [PROGRAMME, VACCINS, VACCIN, HYGIENE],
  },
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
