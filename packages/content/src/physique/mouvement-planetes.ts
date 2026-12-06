import { num, traps } from '../build.ts';
import { div, fmt, mul, r } from '../rational.ts';
import type { Rng } from '../rng.ts';
import { association, saisie } from '../sciences/st/outils.ts';
import type { QuestionDraft, Skill } from '../types.ts';
import { citationGravitation, referencesGravitation } from './donnees-gravitation.ts';
import { ecritures, qcm, type Qcm } from './outils-gravitation.ts';

// ——— Le mouvement des planètes : orbite, modèle circulaire uniforme, gravitation (3e) ———

const DECOUVRIR: readonly Qcm[] = [
  {
    question: 'Choisis l’astre autour duquel tournent les planètes du système solaire.',
    bon: 'le Soleil',
    faux: [
      ['la Lune', 'La Lune tourne autour de la Terre. Les planètes tournent autour du Soleil.'],
      ['la Terre', 'La Terre est elle-même une planète : elle tourne autour du Soleil.'],
    ],
    repere: 'une planète se meut autour du Soleil en traçant une orbite.',
    demarche: 'Pense à l’astre qui éclaire les planètes.',
    hint: 'Une planète reçoit sa lumière de cet astre.',
  },
  {
    question: 'Choisis le nom de la trajectoire d’une planète autour du Soleil.',
    bon: 'une orbite',
    faux: [
      ['une vitesse', 'La vitesse indique à quel rythme la planète avance : ce n’est pas sa trajectoire.'],
      ['une masse', 'La masse est la quantité de matière de la planète, pas sa trajectoire.'],
    ],
    repere: 'une orbite est la trajectoire décrite par un corps céleste qui gravite autour d’une étoile.',
    demarche: 'Cherche le mot qui désigne le chemin suivi par la planète.',
    hint: 'Ce mot désigne un chemin, pas une grandeur.',
  },
  {
    question: 'Dans le modèle simplifié du programme, choisis la forme de la trajectoire d’une planète.',
    bon: 'un cercle',
    faux: [
      ['une ligne droite', 'Une planète tourne autour du Soleil : sa trajectoire se referme, elle n’est pas droite.'],
      ['un va-et-vient en ligne droite', 'Une planète ne fait pas de va-et-vient : elle tourne autour du Soleil.'],
    ],
    repere: 'dans un premier modèle simplifié, les trajectoires des planètes sont circulaires.',
    demarche: 'Imagine la planète qui tourne autour du Soleil, vue de dessus.',
    hint: 'Dans le modèle, la planète reste toujours à la même distance du Soleil.',
  },
  {
    question: 'Choisis la force qui maintient une planète sur son orbite autour du Soleil.',
    bon: 'la gravitation exercée par le Soleil',
    faux: [
      ['le frottement de l’air', 'Le frottement est une force de contact : ici, l’action s’exerce à distance.'],
      [
        'l’attraction d’un aimant',
        'Un aimant n’attire que certains matériaux : la gravitation concerne tous les corps qui ont une masse.',
      ],
    ],
    repere: 'une orbite est décrite sous l’action d’un champ de forces : la gravitation du Soleil.',
    demarche: 'Cherche une action à distance, qui attire la planète vers le Soleil.',
    hint: 'Pense à l’attraction entre deux corps qui ont une masse.',
  },
  {
    question: 'Choisis la phrase qui décrit une planète.',
    bon: 'un astre qui tourne autour du Soleil sur une orbite',
    faux: [
      [
        'un astre qui reste immobile au centre du système solaire',
        'Au centre, il y a le Soleil : les planètes se déplacent autour de lui.',
      ],
      ['un astre qui produit sa propre lumière', 'Une planète reçoit sa lumière du Soleil, elle n’en produit pas.'],
    ],
    repere: 'une planète est un astre qui se meut autour du Soleil en traçant une orbite.',
    demarche: 'Repère le verbe qui dit ce que fait une planète autour du Soleil.',
    hint: 'Une planète reçoit sa lumière du Soleil.',
  },
];

const niveau1 = (rng: Rng): QuestionDraft => qcm(rng, rng.pick(DECOUVRIR));

const niveau2Modele = (rng: Rng): QuestionDraft =>
  qcm(
    rng,
    {
      question: 'Dans le modèle simplifié, choisis la phrase juste sur le mouvement d’une planète.',
      bon: 'Sa trajectoire est circulaire et la valeur de sa vitesse est constante',
      faux: [
        [
          'Sa trajectoire est rectiligne et la valeur de sa vitesse est constante',
          'Dans le modèle, la trajectoire est un cercle, pas une droite.',
        ],
        [
          'Sa trajectoire est circulaire et la valeur de sa vitesse augmente sans cesse',
          'Dans le modèle, la planète est parcourue à vitesse constante.',
        ],
        [
          'Sa trajectoire est rectiligne et la valeur de sa vitesse augmente sans cesse',
          'Dans le modèle, la trajectoire est circulaire et la valeur de la vitesse est constante.',
        ],
      ],
      repere: 'on peut considérer les trajectoires des planètes comme circulaires et parcourues à vitesse constante.',
      demarche: 'Vérifie séparément la forme de la trajectoire, puis la valeur de la vitesse.',
      hint: 'Deux mots à vérifier : la forme de la trajectoire et la valeur de la vitesse.',
    },
    45,
  );

const niveau2Distance = (rng: Rng): QuestionDraft => {
  const [pres, loin] = rng.pick([
    ['A', 'B'],
    ['B', 'A'],
  ] as const);
  return qcm(
    rng,
    {
      question: `Deux planètes A et B ont la même masse. La planète ${pres} est plus proche du Soleil que la planète ${loin}. Choisis la phrase juste sur la force de gravitation exercée par le Soleil.`,
      bon: `Elle est plus grande sur la planète ${pres}`,
      faux: [
        [
          `Elle est plus grande sur la planète ${loin}`,
          'Plus la distance est grande, plus la force de gravitation est petite.',
        ],
        [
          'Elle a la même valeur sur les deux planètes',
          'La force dépend de la distance : elle n’est pas la même pour deux distances différentes.',
        ],
        [
          `Elle est nulle sur la planète ${loin}`,
          'La force devient plus petite quand la distance augmente, mais elle n’est pas nulle.',
        ],
      ],
      repere: 'la force de gravitation est inversement proportionnelle au carré de la distance.',
      demarche: 'Compare les distances au Soleil, puis rappelle-toi comment la force varie avec la distance.',
      hint: 'Dans la loi de gravitation, la distance est au dénominateur.',
    },
    50,
  );
};

const niveau2Association = (rng: Rng): QuestionDraft => ({
  prompt: 'Associe chaque terme à sa définition.',
  answer: association(rng, [
    ['une planète', 'un astre qui se meut autour du Soleil'],
    ['une orbite', 'la trajectoire d’un astre autour d’un autre'],
    ['la gravitation', 'l’attraction à distance entre deux corps qui ont une masse'],
  ]),
  hint: 'Cherche d’abord le terme qui désigne un astre, puis celui qui désigne un chemin.',
  steps: [
    'Lis les trois définitions une par une.',
    'Retiens : une planète est un astre, une orbite est un chemin, la gravitation est une attraction.',
    'Conclus : **planète : astre qui se meut autour du Soleil ; orbite : trajectoire ; gravitation : attraction à distance**.',
  ],
  targetSeconds: 50,
});

const niveau2 = (rng: Rng): QuestionDraft =>
  [niveau2Modele, niveau2Distance, niveau2Association][rng.int(0, 2)]?.(rng) ?? niveau2Modele(rng);

const PLANETES = ['Zorg', 'Kelto', 'Vexa', 'Almora'] as const;

const niveau3Distance = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(PLANETES);
  const v = rng.int(1, 8) * 5;
  const t = rng.int(2, 15);
  const d = v * t;
  return {
    prompt: `Dans le modèle simplifié, la planète imaginaire ${nom} avance à vitesse constante : ${v} km/s. Calcule la distance qu’elle parcourt en ${t} s, en km.`,
    answer: num(d, 'km'),
    traps: traps(r(d), [
      [v + t, 'On ne les additionne pas : d = v × t, c’est un produit.'],
      [div(r(v), r(t)), 'On ne divise pas : pour une distance, on multiplie la vitesse par la durée.'],
    ]),
    hint: 'La vitesse est constante : écris d = v × t, puis remplace.',
    steps: [
      'Repère la vitesse v et la durée t dans l’énoncé.',
      'Écris la relation d’un mouvement uniforme : d = v × t.',
      `Remplace : d = ${v} × ${t} = **${d} km**.`,
    ],
    targetSeconds: 45,
  };
};

const niveau3Nom = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const { answer, traps: t } = saisie(
      ['orbite', 'une orbite', 'l’orbite', "l'orbite", 'son orbite'],
      [
        ['cercle', 'Le cercle est la forme de la trajectoire dans le modèle ; son nom est « orbite ».'],
        ['vitesse', 'La vitesse indique à quel rythme la planète avance, pas son chemin.'],
      ],
    );
    return {
      prompt: 'Écris le mot qui désigne la trajectoire d’une planète autour du Soleil (il commence par « o »).',
      answer,
      traps: t,
      hint: 'Un satellite artificiel qui tourne autour de la Terre suit aussi cette trajectoire.',
      steps: [
        'Pense au chemin suivi par la planète autour du Soleil.',
        'Retiens : ce chemin est décrit sous l’action d’une force.',
        'Écris : **l’orbite**.',
      ],
      targetSeconds: 30,
    };
  }
  const { answer, traps: t } = saisie(
    [
      'gravitation',
      'la gravitation',
      'force de gravitation',
      'la force de gravitation',
      'attraction gravitationnelle',
      'l’attraction gravitationnelle',
      "l'attraction gravitationnelle",
      'attraction universelle',
      'gravitation universelle',
      'la gravitation universelle',
      'interaction gravitationnelle',
      'l’interaction gravitationnelle',
      "l'interaction gravitationnelle",
      'force gravitationnelle',
      'la force gravitationnelle',
      'gravité',
      'la gravité',
      'l’attraction universelle',
      "l'attraction universelle",
    ],
    [
      ['poids', 'Le poids est la force exercée par la Terre sur un corps, pas la force du Soleil sur une planète.'],
      ['frottement', 'Le frottement est une force de contact.'],
    ],
  );
  return {
    prompt: 'Écris le nom de l’attraction que le Soleil exerce à distance sur chaque planète.',
    answer,
    traps: t,
    hint: 'C’est l’attraction entre deux corps qui ont une masse.',
    steps: [
      'Retiens : le Soleil et la planète ne se touchent pas, l’action s’exerce à distance.',
      'Rappelle-toi : c’est l’attraction entre deux corps qui ont une masse.',
      'Écris : **la gravitation**.',
    ],
    targetSeconds: 35,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => (rng.int(0, 1) === 0 ? niveau3Distance(rng) : niveau3Nom(rng));

/** Durée en minutes : il faut convertir en secondes avant de multiplier. */
const niveau4Conversion = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(PLANETES);
  const v = rng.int(1, 6) * 5;
  const min = rng.int(2, 6);
  const d = v * min * 60;
  return {
    prompt: `Dans le modèle simplifié, la planète imaginaire ${nom} avance à vitesse constante : ${v} km/s. Calcule la distance qu’elle parcourt en ${min} min, en km.`,
    answer: num(d, 'km'),
    traps: traps(r(d), [
      [
        v * min,
        'Tu as multiplié par des minutes alors que la vitesse est en km par seconde : convertis la durée en secondes.',
      ],
      [v * min * 100, 'Une minute vaut 60 secondes, pas 100.'],
    ]),
    hint: 'La vitesse est en km par seconde : exprime d’abord la durée en secondes.',
    steps: [
      `Convertis la durée en secondes : ${min} min = ${min} × 60 = ${min * 60} s.`,
      'Écris la relation d’un mouvement uniforme : d = v × t.',
      `Remplace : d = ${v} × ${min * 60} = **${d} km**.`,
    ],
    targetSeconds: 70,
  };
};

/** Retrouver la vitesse ou la durée à partir de la distance. */
const niveau4Inverse = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(PLANETES);
  const v = rng.int(2, 9) * 5;
  const t = rng.int(3, 12);
  const d = v * t;
  if (rng.int(0, 1) === 0) {
    return {
      prompt: `Dans le modèle simplifié, la planète imaginaire ${nom} avance à vitesse constante. Elle parcourt ${d} km en ${t} s. Calcule la valeur de sa vitesse, en km/s.`,
      answer: num(v, 'km/s'),
      traps: traps(r(v), [
        [d * t, 'On ne multiplie pas : v = d ÷ t.'],
        [d, 'Ce nombre est la distance en km. Pour la vitesse, divise par la durée.'],
      ]),
      hint: 'Dans d = v × t, la vitesse est le nombre qui, multiplié par t, donne d.',
      steps: [
        'Repère la distance d et la durée t dans l’énoncé.',
        'Déduis la vitesse : v = d ÷ t.',
        `Remplace : v = ${d} ÷ ${t} = **${v} km/s**.`,
      ],
      targetSeconds: 60,
    };
  }
  return {
    prompt: `Dans le modèle simplifié, la planète imaginaire ${nom} avance à vitesse constante : ${v} km/s. Calcule la durée qu’elle met pour parcourir ${d} km, en s.`,
    answer: num(t, 's'),
    traps: traps(r(t), [
      [mul(r(d), r(v)), 'On ne multiplie pas : t = d ÷ v.'],
      [d, 'Ce nombre est la distance en km. Pour la durée, divise par la vitesse.'],
    ]),
    hint: 'Dans d = v × t, la durée est le nombre qui, multiplié par v, donne d.',
    steps: [
      'Repère la distance d et la vitesse v dans l’énoncé.',
      'Déduis la durée : t = d ÷ v.',
      `Remplace : t = ${d} ÷ ${v} = **${t} s**.`,
    ],
    targetSeconds: 60,
  };
};

/** Ce qui change dans un mouvement circulaire uniforme : la direction, pas la valeur de la vitesse. */
const niveau4Direction = (rng: Rng): QuestionDraft => {
  const { answer, traps: t } = saisie(
    ['direction', 'la direction', 'sa direction', 'direction et sens', 'la direction et le sens'],
    [
      ['valeur', 'Dans le modèle, la valeur de la vitesse reste constante.'],
      ['la valeur', 'Dans le modèle, la valeur de la vitesse reste constante.'],
      ['sens', 'Le sens de rotation autour du Soleil ne change pas : c’est la direction de la vitesse qui change.'],
    ],
  );
  const sujet = rng.pick(['une planète', 'la Terre', 'une planète imaginaire']);
  return {
    prompt: `Dans le modèle simplifié, ${sujet} tourne autour du Soleil sur un cercle, à vitesse de valeur constante. Écris le mot qui manque : sa vitesse change pourtant de … à chaque instant.`,
    answer,
    traps: t,
    hint: 'Sur un cercle, la planète tourne : la droite sur laquelle elle avance change à chaque instant.',
    steps: [
      'Retiens : dans le modèle, la valeur de la vitesse ne change pas.',
      'Observe : sur un cercle, la planète change sans cesse la direction vers laquelle elle avance.',
      'Conclus : la vitesse varie en **direction**.',
    ],
    targetSeconds: 50,
  };
};

const niveau4 = (rng: Rng): QuestionDraft =>
  [niveau4Conversion, niveau4Inverse, niveau4Direction][rng.int(0, 2)]?.(rng) ?? niveau4Conversion(rng);

/** Format brevet : modèle, force, durée en minutes. */
const niveau5 = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(PLANETES);
  const v = rng.int(2, 6) * 5;
  const min = rng.int(2, 5);
  const d = v * min * 60;
  return {
    prompt: 'Lis le document. Complète les phrases.',
    figure: {
      kind: 'document',
      title: `La planète imaginaire ${nom}`,
      lines: [
        `${nom} tourne autour du Soleil. On la décrit avec le modèle simplifié du programme.`,
        `La valeur de sa vitesse est constante : ${v} km/s.`,
        `On observe ${nom} pendant ${min} min.`,
      ],
    },
    answer: {
      kind: 'cloze',
      parts: [
        `La trajectoire de ${nom} est un `,
        '. La force qui la maintient sur son orbite est ',
        `. En ${min} min, elle parcourt `,
        ' km.',
      ],
      blanks: [
        { mode: 'list', options: ['cercle', 'segment de droite'], correct: 0 },
        {
          mode: 'list',
          options: ['la gravitation du Soleil', 'le frottement de l’air', 'le poids exercé par la Terre'],
          correct: 0,
        },
        { mode: 'text', accepted: ecritures(d, 'km') },
      ],
    },
    hint: 'Pense au modèle pour la forme, à l’attraction à distance pour la force, puis convertis les minutes.',
    steps: [
      'Retiens : dans le modèle simplifié, la trajectoire est circulaire et le Soleil attire la planète à distance.',
      `Convertis la durée : ${min} min = ${min * 60} s.`,
      `Calcule : d = ${v} × ${min * 60} = **${fmt(r(d))} km**.`,
    ],
    targetSeconds: 120,
  };
};

export const mouvementPlanetes: Skill = {
  id: 'p3-mouvement-planetes',
  title: 'Le mouvement des planètes',
  levels: 5,
  version: 1,
  advice: 'calculatrice',
  sens: [
    {
      type: 'savais-tu',
      text: 'Le mot « planète » vient d’un mot grec qui signifie « astres vagabonds ».',
      ...citationGravitation('planete-etymologie'),
    },
    {
      type: 'usage',
      text: 'Un satellite artificiel gravite autour d’une planète sur une orbite.',
      ...citationGravitation('orbite'),
    },
  ],
  lesson: {
    memo: [
      'Une **planète** tourne autour du Soleil sur une **orbite**, sa trajectoire.',
      'Dans le modèle simplifié, l’orbite est un cercle parcouru à vitesse de valeur constante, sous la **gravitation** du Soleil.',
      'Avec d = v × t, à 20 km/s, une planète parcourt 100 km en 5 s.',
    ],
    ...referencesGravitation(
      'planetes-modele',
      'mouvements-circulaires',
      'planete',
      'orbite',
      'attraction-mutuelle',
      'relation',
      'variation',
    ),
  },
  generate: (rng, level) => ([niveau1, niveau2, niveau3, niveau4, niveau5][level - 1] ?? niveau1)(rng),
};
