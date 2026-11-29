import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { association, maj, ordre, saisie } from './outils.ts';

// ——— Les décomposeurs (6e) : la matière organique des êtres morts est décomposée, rôle des microorganismes ———

/** Êtres vivants qui décomposent (programme, TLFi « humus », Académie « moisissure », ministère « biodéchets »). */
const DECOMPOSEURS = ['des bactéries', 'des moisissures', 'des vers de terre'] as const;

const MORTS = [
  'une feuille tombée',
  'une brindille morte',
  'un fruit tombé de l’arbre',
  'un insecte mort',
  'une racine morte',
] as const;

const INERTES = ['un caillou', 'un morceau de verre', 'un grain de sable', 'une pièce en métal'] as const;

const VIVANTS_AUTRES = [
  { nom: 'un rosier qui fleurit', pourquoi: 'Le rosier fabrique sa matière : il ne décompose pas les restes ici.' },
  { nom: 'un oiseau qui chante', pourquoi: 'Chanter ne décompose rien.' },
  { nom: 'un lézard au soleil', pourquoi: 'Se chauffer ne décompose rien.' },
] as const;

const niveau1 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const m = rng.pick(MORTS);
    const [x, y] = rng.shuffle(INERTES) as unknown as [string, string];
    const { answer, traps: tr } = choice(rng, maj(m), [
      { label: maj(x), why: 'Cet objet n’est pas un reste d’être vivant.' },
      { label: maj(y), why: 'Cet objet n’est pas un reste d’être vivant.' },
    ]);
    return {
      prompt: 'Lequel est un reste d’être vivant, que des décomposeurs peuvent transformer ?',
      answer,
      traps: tr,
      hint: 'Cherche ce qui a été vivant.',
      steps: ['Cherche ce qui a été vivant.', 'Élimine les objets qui n’ont jamais vécu.', `Choisis **${m}**.`],
      targetSeconds: 25,
    };
  }
  const m = rng.pick(MORTS);
  const bon = 'Des êtres vivants décomposent ce reste';
  const { answer, traps: tr } = choice(rng, bon, [
    {
      label: 'Ce reste s’évapore comme de l’eau',
      why: 'Les restes ne s’évaporent pas : des êtres vivants les transforment.',
    },
    { label: 'Ce reste ne change plus jamais', why: 'Après la mort, la matière organique est décomposée.' },
  ]);
  return {
    prompt: `Sur le sol, ${m} disparaît peu à peu. Pourquoi ?`,
    answer,
    traps: tr,
    hint: 'Pense à ce qui vit dans le sol.',
    steps: [
      'Regarde ce qui disparaît : un reste d’être vivant.',
      'Rappelle-toi ce qui vit dans le sol.',
      `Choisis : **${bon}**.`,
    ],
    targetSeconds: 30,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const paires = [
      ['La litière', 'La couche de feuilles et de débris à la surface du sol'],
      ['L’humus', 'La terre brune venant de la décomposition, qui aide à la fertilité'],
      ['Un microorganisme', 'Un être vivant si petit qu’on le voit au microscope'],
      ['Le lombric', 'Un ver de terre dont les galeries aèrent le sol'],
    ] as const;
    const trois = rng.shuffle(paires).slice(0, 3);
    const brefs = {
      'La litière': 'débris',
      'L’humus': 'terre brune',
      'Un microorganisme': 'microscope',
      'Le lombric': 'ver',
    };
    return {
      prompt: `Associe chaque mot du sol à sa définition : ${trois.map((p) => p[0].toLowerCase()).join(' ; ')}.`,
      answer: association(rng, trois),
      hint: 'Commence par le mot que tu connais le mieux.',
      steps: [
        'Commence par le mot que tu connais.',
        'Lis chaque définition jusqu’au bout.',
        `Relie : ${trois.map((p) => `**${p[0].toLowerCase()} → ${brefs[p[0]]}**`).join(' ; ')}.`,
      ],
      targetSeconds: 55,
    };
  }
  const bon = rng.pick(DECOMPOSEURS);
  const { answer, traps: tr } = choice(
    rng,
    maj(bon),
    VIVANTS_AUTRES.map((v) => ({ label: maj(v.nom), why: v.pourquoi })),
  );
  return {
    prompt: `Qui participe à la décomposition d’${rng.pick(['une feuille morte', 'une brindille morte', 'un fruit tombé'])} ?`,
    answer,
    traps: tr,
    hint: 'Pense aux êtres vivants du sol, souvent très petits.',
    steps: [
      'Pense aux êtres vivants qui transforment les restes.',
      'Élimine ceux qui ne décomposent rien ici.',
      `Choisis **${bon}**.`,
    ],
    targetSeconds: 35,
  };
};

const ETAPES = [
  'Une feuille tombe sur le sol',
  'Des êtres vivants du sol la décomposent',
  'Il se forme de l’humus',
  'L’humus contribue à la fertilité du sol',
] as const;

const niveau3 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    return {
      prompt: 'Raconte la vie d’une feuille morte : remets les étapes dans l’ordre.',
      answer: ordre(rng, ETAPES),
      hint: 'Tout commence par la chute de la feuille.',
      steps: [
        'Place d’abord la chute de la feuille.',
        'Cherche ensuite qui agit sur elle.',
        `Range : **${ETAPES.join(' → ')}**.`,
      ],
      targetSeconds: 55,
    };
  }
  if (t === 1) {
    return {
      prompt: 'Complète la phrase avec les mots de la leçon.',
      answer: {
        kind: 'cloze',
        parts: ['Après la mort des êtres vivants, leur matière ', ' est ', ' par des êtres vivants.'],
        blanks: [
          { mode: 'list', options: ['minérale', 'organique', 'métallique'], correct: 1 },
          {
            mode: 'text',
            accepted: ['décomposée', 'decomposee', 'dégradée', 'degradee', 'transformée', 'transformee'],
          },
        ],
      },
      hint: 'Relis la première phrase du mémo.',
      steps: [
        'Choisis le nom de la matière des êtres vivants.',
        'Cherche ce que lui font les décomposeurs.',
        'Retiens : matière **organique**, puis **décomposée**.',
      ],
      targetSeconds: 45,
    };
  }
  const cible = rng.pick([
    {
      texte: 'La couche de débris de plantes encore peu transformés, à la surface du sol',
      mot: 'litière',
      accepte: ['litière', 'la litière', 'une litière', 'de la litière', 'litiere', 'la litiere', 'une litiere'],
    },
    {
      texte: 'La terre brune formée dans le sol par la décomposition, utile à sa fertilité',
      mot: 'humus',
      accepte: ['humus', 'l’humus', 'un humus', 'de l’humus'],
    },
  ]);
  const { answer, traps: tr } = saisie(cible.accepte, [
    [cible.mot === 'humus' ? 'litière' : 'humus', 'Ce mot désigne autre chose : relis la description.'],
    ['sable', 'Le sable est un matériau minéral, pas ce qui est décrit.'],
  ]);
  return {
    prompt: `${cible.texte} : comment l’appelle-t-on ? Écris le mot.`,
    answer,
    traps: tr,
    hint: 'Les deux mots du mémo : l’un est en surface, l’autre vient après la décomposition.',
    steps: ['Lis bien la description.', 'Choisis entre les deux mots du sol.', `Écris **${cible.mot}**.`],
    targetSeconds: 35,
  };
};

const niveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    const paires = [
      ['La litière', 'Des débris de plantes peu transformés, à la surface du sol'],
      ['L’humus', 'Une terre brune issue de la décomposition'],
      ['Une moisissure', 'Un champignon microscopique sur de la matière organique humide'],
      ['Les bactéries', 'Des microorganismes'],
      ['Le lombric', 'Un ver de terre qui aère le sol'],
    ] as const;
    const toutes = rng.shuffle(paires);
    return {
      prompt: `Associe chaque élément à sa description : ${toutes.map((p) => p[0].toLowerCase()).join(' ; ')}.`,
      answer: association(rng, toutes),
      hint: 'Repère d’abord les êtres vivants.',
      steps: [
        'Sépare les êtres vivants de la matière du sol.',
        'Relie : **litière → débris** ; **humus → terre brune**.',
        'Relie : **moisissure → champignon** ; **bactéries → microorganismes** ; **lombric → ver**.',
      ],
      targetSeconds: 80,
    };
  }
  if (t === 1) {
    const { answer, traps: tr } = saisie(
      [
        'microorganismes',
        'des microorganismes',
        'les microorganismes',
        'micro-organismes',
        'des micro-organismes',
        'les micro-organismes',
        'microorganisme',
        'micro-organisme',
        'un microorganisme',
        'un micro-organisme',
        'microbes',
        'des microbes',
        'les microbes',
        'microbe',
        'un microbe',
      ],
      [
        ['champignons', 'Certains champignons sont grands : le mot demandé désigne tout ce qui est microscopique.'],
        ['végétaux', 'Les végétaux ne sont pas des êtres microscopiques en général.'],
      ],
    );
    return {
      prompt: `Les bactéries sont des êtres vivants microscopiques. Quel mot désigne les êtres vivants aussi petits ? Écris-le.`,
      answer,
      traps: tr,
      hint: 'Leur nom dit qu’ils sont très petits.',
      steps: [
        'Repère le mot « microscopiques » dans la question.',
        'Cherche le nom formé avec « micro », qui veut dire très petit.',
        'Écris **microorganismes**.',
      ],
      targetSeconds: 45,
    };
  }
  const qui = rng.pick(['Une moisissure', 'Des taches duveteuses']);
  const { answer, traps: tr } = saisie(
    ['', 'un ', 'des ', 'les ', 'le ']
      .flatMap((d) => {
        const s = d === 'des ' || d === 'les ' ? 's' : '';
        return [`${d}champignon${s}`, `${d}champignon${s} microscopique${s}`];
      })
      .concat('champignons', 'champignons microscopiques'),
    [
      ['microorganisme', 'Elle est bien très petite. Cherche son groupe, pas un mot sur sa taille.'],
      ['bactérie', 'La moisissure n’est pas une bactérie : c’est un autre groupe.'],
      ['virus', 'La moisissure n’est pas un virus : elle forme des taches duveteuses visibles.'],
      ['décomposeur', 'Ce mot dit son rôle. Cherche le groupe de la moisissure.'],
      ['décomposeurs', 'Ce mot dit son rôle. Cherche le groupe de la moisissure.'],
    ],
  );
  return {
    prompt: `${qui === 'Une moisissure' ? 'Une moisissure se développe sur du pain humide.' : 'Des taches duveteuses de moisissure poussent sur un fruit oublié.'} Écris le groupe d’êtres vivants de la moisissure, sans parler de sa taille.`,
    answer,
    traps: tr,
    hint: 'Certains êtres de ce groupe poussent en forêt et ont un chapeau.',
    steps: [
      'Repère la moisissure : elle pousse sur un reste humide.',
      'Pense au groupe des êtres à chapeau de la forêt.',
      'Écris **champignon**.',
    ],
    targetSeconds: 45,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const depart = rng.pick([20, 24, 30]);
  const fin = depart - rng.pick([9, 12, 15]);
  const temoin = depart - rng.pick([0, 1]);
  const figure = {
    kind: 'document' as const,
    title: 'Expérience sur des feuilles mortes (exemple inventé)',
    lines: [
      `Chacune des deux boîtes contient ${depart} feuilles mortes humides.`,
      'Boîte A : on ajoute de la terre de jardin avec ses êtres vivants.',
      'Boîte B : on ajoute la même terre, chauffée très fort pour tuer ses êtres vivants.',
      `Après deux mois, il reste ${fin} feuilles entières en A et ${temoin} en B.`,
      'Les deux boîtes restent au même endroit.',
    ],
  };
  const sujet = `Lis l’expérience (départ par boîte : ${depart} ; fin : A ${fin}, B ${temoin}).`;
  const t = rng.int(0, 2);
  if (t === 0) {
    return {
      prompt: `${sujet} Combien de feuilles entières ont disparu dans la boîte A ?`,
      figure,
      answer: num(depart - fin),
      traps: traps(r(depart - fin), [
        [fin, 'C’est le nombre de feuilles qui restent. Soustrais-le au nombre de départ.'],
        [depart + fin, 'On cherche ce qui a disparu : il faut soustraire.'],
      ]),
      hint: 'Fais « départ moins ce qui reste » pour la boîte A.',
      steps: [
        `Repère les nombres de la boîte A : ${depart}, puis ${fin}.`,
        `Soustrais : ${depart} − ${fin}.`,
        `Écris **${depart - fin}** : les feuilles disparues.`,
      ],
      targetSeconds: 60,
    };
  }
  if (t === 1) {
    const bon = 'Les êtres vivants de la terre aident à décomposer les feuilles';
    const { answer, traps: tr } = choice(rng, bon, [
      {
        label: 'La terre chauffée décompose plus vite les feuilles',
        why: `C’est l’inverse : en B il reste ${temoin} feuilles entières, en A seulement ${fin}.`,
      },
      {
        label: 'Les feuilles disparaissent toutes seules, sans êtres vivants',
        why: 'En B, sans êtres vivants au départ, les feuilles restent presque toutes entières.',
      },
      {
        label: 'C’est le lieu qui explique la différence',
        why: 'Les deux boîtes sont au même endroit : le lieu ne change pas.',
      },
    ]);
    return {
      prompt: `${sujet} Que montre la comparaison ?`,
      figure,
      answer,
      traps: tr,
      hint: 'Cherche la seule différence entre les deux boîtes.',
      steps: [
        'Cherche la seule différence entre les boîtes.',
        `Compare les feuilles restantes : ${fin} en A, ${temoin} en B.`,
        `Choisis : **${bon}**.`,
      ],
      targetSeconds: 70,
    };
  }
  const bon = 'La boîte B';
  const { answer, traps: tr } = choice(rng, bon, [
    { label: 'La boîte A', why: 'La boîte A teste la présence des êtres vivants : elle les contient.' },
    {
      label: 'Aucune des deux',
      why: 'Il faut une boîte pour comparer : laquelle n’a plus d’êtres vivants au départ ?',
    },
  ]);
  return {
    prompt: `${sujet} Quelle boîte sert de comparaison, sans êtres vivants au départ ?`,
    figure,
    answer,
    traps: tr,
    hint: 'Relis la préparation de la terre.',
    steps: ['Relis la préparation des deux boîtes.', 'Cherche la terre chauffée très fort.', 'Choisis **la boîte B**.'],
    targetSeconds: 50,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const decomposeurs: Skill = {
  id: 'v6-decomposeurs',
  title: 'Les décomposeurs du sol',
  levels: 5,
  version: 2,
  sens: [
    {
      type: 'savais-tu',
      text: 'En creusant ses galeries, le lombric aère le sol et contribue à sa fertilité.',
      source: 'academie-lombric',
      citation: "Le lombric contribue à la fertilité du sol en l'aérant par les galeries qu'il y creuse.",
    },
  ],
  lesson: {
    memo: [
      'Après sa mort, la **matière organique** d’un être vivant est **décomposée**.',
      'Bactéries et moisissures sont des **microorganismes** : avec les vers de terre, ce sont des **décomposeurs**.',
      'La **litière** décomposée donne peu à peu de l’**humus**.',
    ],
    source: `${PROGRAMME} : « Mettre en évidence que la matière organique des êtres vivants est décomposée après leur mort (exemple du sol) » ; « Dégager le rôle clé des êtres vivants, en particulier des microorganismes, dans la décomposition de la matière organique » ; humus (TLFi), litière, moisissure, microorganisme, lombric (Académie française) ; lombricomposteur (ministère chargé de la transition écologique).`,
    sources: [
      PROGRAMME,
      'cnrtl-humus',
      'academie-litiere',
      'academie-moisissure',
      'academie-micro-organisme',
      'academie-lombric',
      'ecologie-biodechets',
    ],
  },
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
