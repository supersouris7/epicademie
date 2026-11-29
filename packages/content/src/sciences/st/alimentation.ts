import { choice } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { association, saisie } from './outils.ts';

// ——— Alimentation équilibrée et habitudes favorables à la santé (programme ; repères de Santé publique France) ———
// Ton sobre : aucun aliment « interdit », aucun jugement sur le corps. Les repères alimentaires chiffrés sont ceux
// publiés pour les adultes ; ils sont toujours annoncés comme tels. Les repères d’activité visent les 6 à 17 ans.

const ADULTES = 'D’après les repères de Santé publique France pour les adultes,';

const SUCREES = ['un soda', 'un sirop dans l’eau', 'un jus de fruits', 'une eau aromatisée', 'une boisson énergisante'];
const FRUITS_LEGUMES = ['une pomme', 'des carottes', 'une banane', 'des haricots verts', 'une poire', 'une tomate'];
const SALES = ['de la charcuterie', 'des biscuits apéritifs'];
const LEGUMES_SECS = ['des lentilles', 'des pois chiches', 'des haricots secs'];

const niveau1 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    const { answer, traps } = choice(
      rng,
      'de l’eau',
      rng
        .shuffle(SUCREES)
        .slice(0, 2)
        .map((label) => ({ label, why: 'C’est une boisson sucrée : on la limite. L’eau est la boisson recommandée.' })),
    );
    return {
      prompt: 'Tu as soif. Quelle est la boisson recommandée ?',
      answer,
      traps,
      hint: 'Elle n’a ni sucre ni goût ajouté.',
      steps: [
        'Pense à ce que tu bois quand tu as soif.',
        'Écarte les boissons au goût sucré, comme le soda.',
        'Choisis **de l’eau**.',
      ],
      targetSeconds: 15,
    };
  }
  if (t === 1) {
    const bon = rng.pick(FRUITS_LEGUMES);
    const { answer, traps } = choice(rng, bon, [
      { label: rng.pick(SALES), why: 'Ce produit est à limiter : ce n’est ni un fruit ni un légume.' },
      { label: 'un bonbon', why: 'Un bonbon est un produit sucré, pas un fruit ni un légume.' },
    ]);
    return {
      prompt: 'Lequel est un fruit ou un légume ?',
      answer,
      traps,
      hint: 'Cherche ce qui pousse sur une plante.',
      steps: [
        'Pense au jardin et aux arbres fruitiers.',
        'Écarte les bonbons, les biscuits salés et la charcuterie.',
        `Choisis **${bon}**.`,
      ],
      targetSeconds: 15,
    };
  }
  const bon = 'se brosser les dents';
  const { answer, traps } = choice(rng, bon, [
    {
      label: 'se coucher sans se brosser les dents',
      why: 'Le brossage des dents est une règle d’hygiène. On ne le saute pas le soir.',
    },
    { label: 'boire un soda juste avant de dormir', why: 'Le soda est une boisson sucrée : on la limite.' },
  ]);
  return {
    prompt: 'Quel geste d’hygiène est bon pour ta santé ?',
    answer,
    traps,
    hint: 'Pense à ce que tu fais devant le lavabo.',
    steps: [
      'Pense aux gestes qui gardent ton corps propre.',
      'Cherche celui qui s’occupe de tes dents, devant le lavabo.',
      `Choisis **${bon}**.`,
    ],
    targetSeconds: 15,
  };
};

const GROUPES = [
  {
    nom: 'boisson sucrée',
    exemples: SUCREES,
    court: 'Le soda et le sirop dans l’eau sont des boissons sucrées.',
    why: 'Cette boisson a un goût sucré : on la limite.',
  },
  {
    nom: 'légume sec',
    exemples: LEGUMES_SECS,
    court: 'Les lentilles sont des graines : des légumes secs.',
    why: 'Les légumes secs sont des graines comme les lentilles. Les repères les comptent à part des fruits et légumes.',
  },
  {
    nom: 'produit salé',
    exemples: SALES,
    court: 'La charcuterie et les biscuits apéritifs sont salés.',
    why: 'C’est un produit à limiter, comme les autres produits salés.',
  },
  {
    nom: 'fruit ou légume',
    exemples: FRUITS_LEGUMES,
    court: 'La pomme et la carotte sont des fruits ou légumes.',
    why: 'C’est un fruit ou un légume, comme la pomme ou la carotte.',
  },
] as const;

const niveau2 = (rng: Rng): QuestionDraft => {
  const trois = rng.shuffle(GROUPES).slice(0, 3);
  if (rng.int(0, 1) === 0) {
    const paires = trois.map((g) => [rng.pick(g.exemples), g.nom] as const);
    return {
      prompt: `Associe chaque exemple à sa famille : ${paires
        .map((p) => p[0])
        .sort()
        .join(', ')}.`,
      answer: association(rng, paires),
      hint: 'Pose-toi la question : est-ce que ça se boit ? Est-ce salé ? Est-ce une graine ?',
      steps: [
        'Regarde chaque exemple, un par un.',
        'Demande-toi : est-ce que ça se boit, est-ce salé, est-ce une graine ?',
        'Commence par l’exemple le plus facile à classer.',
        `Associe : **${paires.map((p) => `${p[0]} → ${p[1]}`).join(' ; ')}**.`,
      ],
      targetSeconds: 50,
    };
  }
  const g = rng.pick(GROUPES);
  const bon = rng.pick(g.exemples);
  // Un jus de fruits n’est jamais proposé contre « fruit ou légume » : le piège serait discutable à cet âge.
  const faux = GROUPES.filter((x) => x.nom !== g.nom).map((x) => ({
    label: rng.pick(x.exemples.filter((e) => g.nom !== 'fruit ou légume' || e !== 'un jus de fruits')),
    why: x.why,
  }));
  const { answer, traps } = choice(rng, bon, faux);
  return {
    prompt: `Lequel de ces exemples appartient à la famille « ${g.nom} » ?`,
    answer,
    traps,
    hint: 'Élimine d’abord ce que tu reconnais dans une autre famille.',
    steps: [`Pense à la famille « ${g.nom} ».`, `Retiens ceci. ${g.court}`, `Choisis **${bon}**.`],
    targetSeconds: 30,
  };
};

const REPERES = [
  {
    q: `${ADULTES} combien de fruits et légumes faut-il manger au moins par jour ? Écris le nombre.`,
    bon: ['5', 'cinq'],
    mot: '5',
    bulle: 'Compte fruits et légumes ensemble, sur toute une journée.',
    pieges: [
      ['1', 'Un seul ne suffit pas : le repère est d’au moins 5 par jour.'],
      ['2', 'Deux fruits ne suffisent pas : on compte aussi les légumes, au moins 5 en tout.'],
    ],
  },
  {
    q: 'De 6 à 17 ans, combien d’heures d’activité physique faut-il faire au moins par jour ? Écris le nombre.',
    bon: ['1', 'une', 'un', '1 heure', 'une heure', '1h', '1 h'],
    mot: '1',
    bulle: 'Cherche le temps pour bouger chaque jour, en heures.',
    pieges: [
      ['0', 'Il faut bouger chaque jour.'],
      ['30', 'Attention à l’unité : on demande des heures, pas des minutes.'],
      ['60', 'Tu as compté en minutes. La question demande un nombre d’heures.'],
    ],
  },
  {
    q: 'De 6 à 17 ans, le temps d’écran pour les loisirs se limite à combien d’heures par jour ? Écris le nombre.',
    bon: ['2', 'deux', '2 heures', 'deux heures', '2h', '2 h'],
    mot: '2',
    bulle: 'Cherche la limite d’écran pour les loisirs, en heures.',
    pieges: [
      ['5', 'C’est trop. La limite de loisir est de 2 heures par jour.'],
      ['10', 'C’est beaucoup trop. La limite de loisir est de 2 heures par jour.'],
    ],
  },
  {
    q: `${ADULTES} combien de fois par semaine, au moins, faut-il manger des légumes secs ? Écris le nombre.`,
    bon: ['2', 'deux', '2 fois', 'deux fois'],
    mot: '2',
    bulle: 'Pense aux lentilles : compte les fois par semaine.',
    pieges: [
      ['0', 'Les légumes secs sont à mettre au menu chaque semaine.'],
      ['5', 'Le repère de 5 concerne les fruits et légumes, chaque jour.'],
    ],
  },
] as const;

const niveau3 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 1);
  if (t === 0) {
    const r = rng.pick(REPERES);
    const { answer, traps } = saisie(r.bon, r.pieges);
    return {
      prompt: r.q,
      answer,
      traps,
      hint: 'Rappelle-toi les nombres du mémo. Vérifie l’unité demandée.',
      steps: ['Repère le sujet de la question.', `Rappelle-toi le mémo. ${r.bulle}`, `Écris **${r.mot}**.`],
      targetSeconds: 35,
    };
  }
  const gouter = rng.pick(['une pomme', 'une banane', 'une poire', 'des carottes']);
  return {
    prompt: `Léna prépare son goûter avec ${gouter}. Complète ses bons réflexes.`,
    answer: {
      kind: 'cloze',
      parts: ['Pour boire, elle choisit surtout : ', '. Pour ses repas, elle pense à la ', ' des aliments.'],
      blanks: [
        {
          mode: 'text',
          accepted: ['eau', 'l’eau', 'de l’eau', 'eau du robinet', 'l’eau du robinet', 'de l’eau du robinet'],
        },
        { mode: 'list', options: ['couleur de l’emballage', 'variété', 'publicité'], correct: 1 },
      ],
    },
    hint: 'Le premier mot est la boisson recommandée. Ensuite : changer souvent d’aliments.',
    steps: [
      'Pense à la boisson recommandée : l’eau.',
      'Retiens que changer souvent d’aliments, c’est la variété.',
      'Complète avec **eau** et **variété**.',
    ],
    targetSeconds: 40,
  };
};

const niveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    return {
      prompt:
        'Repères de Santé publique France (repas : adultes ; mouvement : 6 à 17 ans). Relie chaque sujet à son conseil.',
      answer: association(rng, [
        ['les fruits et légumes', 'au moins 5 par jour'],
        ['les légumes secs', 'au moins 2 fois par semaine'],
        ['les boissons sucrées', 'à limiter le plus possible'],
        ['l’eau', 'la seule boisson recommandée'],
        ['bouger, de 6 à 17 ans', 'au moins 1 heure par jour'],
      ]),
      hint: 'Commence par la boisson, puis repère les mots « jour » et « semaine ».',
      steps: [
        'Commence par les boissons : l’eau et les boissons sucrées.',
        'Compare ensuite les mots « jour » et « semaine ».',
        'Associe : **fruits et légumes → au moins 5 par jour ; légumes secs → au moins 2 fois par semaine ; bouger → au moins 1 heure par jour**.',
        'Termine : **l’eau → seule recommandée ; boissons sucrées → à limiter**.',
      ],
      targetSeconds: 60,
    };
  }
  if (t === 1) {
    const jus = rng.pick(SUCREES.filter((x) => x !== 'un soda'));
    const { answer, traps } = saisie(
      [
        'boisson sucrée',
        'boissons sucrées',
        'une boisson sucrée',
        'des boissons sucrées',
        'les boissons sucrées',
        'la boisson sucrée',
        'boisson sucree',
        'boissons sucrees',
        'sucrée',
        'sucrées',
        'sucree',
      ],
      [
        ['eau', 'Pour Santé publique France, ce n’est pas de l’eau : cette boisson a un goût sucré.'],
        ['fruit', 'Boire n’est pas croquer un fruit entier. Pense au goût de ce que tu bois.'],
        ['boisson', 'Précise la famille : quel goût a cette boisson ?'],
        ['produit sucré', 'Précise : cela se boit. Quel nom donner à ce que tu bois ?'],
      ],
    );
    return {
      prompt: `Piège possible ! Pour Santé publique France, dans quelle famille ranger ${jus} ? Écris deux mots.`,
      answer,
      traps,
      hint: 'Quel goût a ce que tu bois ? Dis la famille en deux mots.',
      steps: [
        'Pense au goût de cette boisson, pas à son nom.',
        'Compare avec le soda : jus et sirops sont rangés avec lui.',
        'Écris **boisson sucrée**.',
      ],
      targetSeconds: 35,
    };
  }
  const fruits = rng.int(1, 3);
  const velo = rng.pick([15, 20, 25]);
  const jeu = rng.pick([10, 15, 20]);
  const r = rng.pick([
    {
      q: `${ADULTES} il faut au moins 5 fruits et légumes par jour. Un adulte en a déjà mangé ${fruits}. Combien lui en manque-t-il au minimum ? Écris le nombre.`,
      accepte: [String(5 - fruits)],
      mot: String(5 - fruits),
      indice: 'Rappelle-toi le repère du mémo. Retire ce qui est déjà mangé.',
      bulle: `Calcule 5 − ${fruits} avec le repère de 5.`,
      pieges: [
        ['5', 'C’est le repère entier. Retire ce qui est déjà mangé.'],
        [String(fruits), 'C’est ce qui est déjà mangé. On cherche ce qui manque.'],
      ],
    },
    {
      q: `Zoé a 10 ans. Aujourd’hui, elle a fait ${velo} minutes de vélo et ${jeu} minutes de jeu de ballon. Combien de minutes lui manque-t-il pour atteindre le repère d’activité physique ? Écris le nombre.`,
      accepte: [String(60 - velo - jeu), `${60 - velo - jeu} minutes`, `${60 - velo - jeu} min`],
      mot: `${60 - velo - jeu} minutes`,
      indice: 'Rappelle-toi le repère du mémo, en minutes. Compare avec ce qui est fait.',
      bulle: `Calcule 60 − ${velo} − ${jeu}, car 1 heure fait 60 minutes.`,
      pieges: [
        [String(velo + jeu), 'C’est ce qu’elle a déjà fait. On cherche ce qui manque pour 60 minutes.'],
        [String(60 - velo), 'Tu as oublié le jeu de ballon : il compte aussi.'],
        ['1', 'Le repère est d’une heure, mais on demande les minutes qui manquent.'],
      ],
    },
    {
      q: 'Quel nom en deux mots réunit les lentilles et les pois chiches ? Écris-le.',
      accepte: [
        'légumes secs',
        'les légumes secs',
        'des légumes secs',
        'légume sec',
        'legumes secs',
        'légumineuses',
        'les légumineuses',
        'des légumineuses',
        'legumineuses',
      ],
      mot: 'les légumes secs',
      indice: 'Ce sont des graines. Cherche leur nom dans le mémo.',
      bulle: 'Pense aux graines que les repères comptent à part.',
      pieges: [
        ['fruits', 'Ce sont des graines sèches, pas des fruits du verger.'],
        ['légumes verts', 'Les lentilles sont des graines sèches : on les range à part.'],
        ['graines sèches', 'Ce sont bien des graines. Cherche le nom écrit dans les repères du mémo.'],
        ['féculents', 'Cherche le nom en deux mots écrit dans les repères du mémo.'],
      ],
    },
  ]);
  const { answer, traps } = saisie(
    r.accepte,
    r.pieges.map((p) => [p[0] ?? '', p[1] ?? ''] as const),
  );
  return {
    prompt: r.q,
    answer,
    traps,
    hint: r.indice,
    steps: ['Repère ce que l’on te demande.', `Utilise le repère du mémo. ${r.bulle}`, `Écris **${r.mot}**.`],
    targetSeconds: 45,
  };
};

/** Journées inventées d’enfants (repères de mouvement et d’écran, de 6 à 17 ans). */
const JOURNEES = [
  { enfant: 'Noa', matin: 'pain, une pomme et de l’eau', gouter: 'un soda', activite: 15, ecran: 3 },
  { enfant: 'Tao', matin: 'des céréales et un sirop dans l’eau', gouter: 'une poire', activite: 20, ecran: 4 },
  { enfant: 'Maya', matin: 'du pain et un jus de fruits', gouter: 'une banane', activite: 35, ecran: 5 },
] as const;

/** Journées inventées d’adultes (repères alimentaires pour les adultes). `fruits` : fruits et légumes écrits. */
const ADULTES_JOURNEES = [
  {
    nom: 'M. Diallo',
    lignes: [
      'Matin : une pomme et du café.',
      'Midi : des carottes, du riz et des lentilles.',
      'Goûter : un soda « light ».',
      'Soir : une tomate et de l’eau.',
    ],
    fruits: 3,
    boissons: {
      bon: 'Remplacer le soda « light » par de l’eau',
      faux: [
        {
          label: 'Remplacer le café par de l’eau et garder le soda « light »',
          why: 'Le soda « light » reste : Santé publique France le compte parmi les boissons sucrées.',
        },
        { label: 'Remplacer le soda « light » par un sirop dans l’eau', why: 'Le sirop est aussi une boisson sucrée.' },
        {
          label: 'Remplacer l’eau du soir par un autre soda « light »',
          why: 'Cela ajoute une boisson sucrée et retire de l’eau.',
        },
      ],
    },
  },
  {
    nom: 'Mme Garcia',
    lignes: [
      'Matin : du pain et un jus de fruits.',
      'Midi : des haricots verts et des pâtes.',
      'Goûter : une eau aromatisée sucrée.',
      'Soir : une poire et de l’eau.',
    ],
    fruits: 2,
    boissons: {
      bon: 'Remplacer le jus de fruits et l’eau aromatisée sucrée par de l’eau',
      faux: [
        {
          label: 'Remplacer seulement le jus de fruits par de l’eau',
          why: 'Au goûter, il reste une eau aromatisée sucrée.',
        },
        {
          label: 'Remplacer seulement l’eau aromatisée sucrée par de l’eau',
          why: 'Le matin, il reste un jus de fruits, compté parmi les boissons sucrées.',
        },
        {
          label: 'Remplacer le jus de fruits et l’eau aromatisée sucrée par des sirops',
          why: 'Le sirop est aussi une boisson sucrée.',
        },
      ],
    },
  },
] as const;

const niveau5 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 3);
  if (t < 2) {
    const j = rng.pick(JOURNEES);
    const manque = 60 - j.activite;
    const figure = {
      kind: 'document' as const,
      title: `La journée de ${j.enfant} (exemple inventé)`,
      lines: [
        `${j.enfant} a 10 ans.`,
        `Matin : ${j.matin}.`,
        'Midi : des carottes, du riz et de l’eau.',
        `Goûter : ${j.gouter}.`,
        `Après l’école : ${j.activite} minutes à vélo, puis ${j.ecran} heures d’écran de loisir (jeux vidéo).`,
      ],
    };
    if (t === 0) {
      const { answer, traps } = saisie(
        [String(manque), `${manque} minutes`, `${manque} min`],
        [
          [String(j.activite), 'C’est le temps déjà fait. On cherche ce qui manque pour 1 heure.'],
          ['60', 'C’est le repère entier (1 heure). Retire le temps déjà fait.'],
          [String(j.ecran), 'Les heures d’écran ne comptent pas comme de l’activité physique.'],
        ],
      );
      return {
        prompt: `Lis la journée de ${j.enfant}. Combien de minutes d’activité physique manque-t-il pour atteindre le repère ? Écris le nombre.`,
        figure,
        answer,
        traps,
        hint: 'Convertis d’abord le repère en minutes, puis compare avec la journée.',
        steps: [
          'Retiens le repère : au moins 1 heure par jour, soit 60 minutes.',
          `Calcule 60 − ${j.activite} avec le temps à vélo.`,
          `Écris **${manque}** : ce sont les minutes qui manquent.`,
        ],
        targetSeconds: 70,
      };
    }
    const bon = `Faire ${manque} minutes d’activité en plus et descendre à 2 heures d’écran`;
    const { answer, traps } = choice(rng, bon, [
      {
        label: `Faire ${manque} minutes d’activité en plus et garder ${j.ecran} heures d’écran`,
        why: 'Le mouvement est réglé, mais l’écran de loisir dépasse encore 2 heures.',
      },
      {
        label: 'Descendre à 2 heures d’écran sans bouger davantage',
        why: `Les écrans sont réglés, mais ${j.activite} minutes d’activité, c’est moins d’1 heure.`,
      },
      {
        label: `Faire ${manque - 10} minutes d’activité en plus et descendre à 2 heures d’écran`,
        why: `Calcule : ${j.activite} + ${manque - 10} n’atteint pas 60 minutes.`,
      },
    ]);
    return {
      prompt: `Lis la journée de ${j.enfant}. Quel changement permet de respecter les deux repères : mouvement et écrans ?`,
      figure,
      answer,
      traps,
      hint: 'Vérifie les deux repères, un par un, pour chaque proposition.',
      steps: [
        'Retiens : au moins 1 heure d’activité, au plus 2 heures d’écran.',
        `Compare : il manque ${manque} minutes, et ${j.ecran} heures dépassent 2.`,
        `Choisis : **${bon}**.`,
      ],
      targetSeconds: 75,
    };
  }
  const a = rng.pick(ADULTES_JOURNEES);
  const figure = {
    kind: 'document' as const,
    title: `La journée de ${a.nom} (adulte, exemple inventé)`,
    lines: a.lignes,
  };
  if (t === 2) {
    const manque = 5 - a.fruits;
    const bon = `Ajouter ${manque} fruits ou légumes`;
    const { answer, traps } = choice(rng, bon, [
      {
        label: manque === 2 ? 'Ajouter 1 fruit ou légume' : `Ajouter ${manque - 1} fruits ou légumes`,
        why: 'Compte : on arrive à 4 seulement. Le repère est d’au moins 5.',
      },
      {
        label: `Ajouter ${manque} portions de lentilles`,
        why: 'Les légumes secs sont comptés à part des fruits et légumes.',
      },
      {
        label: `Ajouter ${manque} verres de jus de fruits`,
        why: 'Santé publique France compte le jus de fruits parmi les boissons sucrées.',
      },
    ]);
    return {
      prompt: `Lis la journée de ${a.nom}. D’après les repères pour les adultes, quel changement permet d’atteindre le repère des fruits et légumes ?`,
      figure,
      answer,
      traps,
      hint: 'Compte les fruits et légumes écrits, sans les légumes secs ni les boissons.',
      steps: [
        `Compte les fruits et légumes écrits : tu en trouves ${a.fruits}.`,
        `Calcule : il en faut au moins 5, il en manque ${manque}.`,
        `Choisis : **${bon}**.`,
      ],
      targetSeconds: 80,
    };
  }
  const { bon } = a.boissons;
  const { answer, traps } = choice(rng, bon, a.boissons.faux);
  return {
    prompt: `Lis la journée de ${a.nom}. D’après les repères pour les adultes, quel changement répond au repère sur les boissons ?`,
    figure,
    answer,
    traps,
    hint: 'Repère chaque boisson sucrée de la journée, du matin au soir.',
    steps: [
      'Repère chaque boisson de la journée, puis celles qui sont sucrées.',
      'Remplace toutes les boissons sucrées par de l’eau.',
      `Choisis : **${bon}**.`,
    ],
    targetSeconds: 70,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const alimentation: Skill = {
  id: 'vcm2-alimentation',
  title: 'Bien manger et bouger',
  levels: 5,
  version: 2,
  sens: [
    {
      type: 'usage',
      text: 'L’équilibre alimentaire et le brossage des dents sont de bons réflexes pour ta santé.',
      source: PROGRAMME,
      citation:
        'comportements alimentaires et règles d’hygiène favorables à la santé (équilibre alimentaire, qualité sanitaire des aliments, brossage des dents, etc.)',
    },
  ],
  lesson: {
    memo: [
      'Pour les adultes : au moins 5 fruits et légumes par jour ; des **légumes secs** au moins 2 fois par semaine.',
      'Vise une **alimentation variée**, bois de l’eau et limite chaque **boisson sucrée**.',
      'De 6 à 17 ans, chaque jour : au moins 1 heure d’**activité physique**, au plus 2 heures d’écran de loisir ; brosse-toi les dents.',
    ],
    source: `${PROGRAMME} : « Citer quelques comportements alimentaires et règles d’hygiène favorables à la santé (équilibre alimentaire, qualité sanitaire des aliments, brossage des dents, etc.) ». Santé publique France (repères pour les adultes) : « L’eau est la seule boisson recommandée » ; (6 à 17 ans) : « pratiquer au moins une heure par jour d’activité physique ».`,
    sources: [PROGRAMME, 'spf-alimentation-2019', 'spf-activite-physique-2017'],
  },
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
