import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { choisir, classerSuite, ecrire, notionTerre, relier, retenir, type Cas, type Mot } from './terre-6e-kit.ts';
import { compter, document, qcm } from './vivant-kit.ts';

// ——— Argumenter sur le réchauffement climatique récent : données et gaz à effet de serre (6e) ———

const METEO_FAUX = [
  ['il fait très chaud cet après-midi', 'Un après-midi décrit le temps qu’il fait, pas le climat.'],
  ['il a plu toute la matinée', 'Une matinée de pluie décrit la météo.'],
] as const;

const indice = (q: string, bon: string): Cas => ({
  q,
  bon,
  faux: METEO_FAUX,
  indice: 'Cherche une observation suivie pendant de nombreuses années.',
  pourquoi: ['Regarde la durée de chaque observation.', 'Garde celle qui porte sur de nombreuses années.'],
});

const emission = (q: string, bon: string): Cas => ({
  q,
  bon,
  faux: [
    ['marcher jusqu’au collège', 'Marcher ne brûle ni pétrole ni gaz.'],
    ['mesurer la température de l’air', 'Une mesure ne rejette pas de gaz dans l’air.'],
  ],
  indice: 'Cherche une activité qui envoie un gaz dans l’air.',
  pourquoi: [
    'Cherche l’activité humaine qui rejette un gaz.',
    'Écarte les actions qui ne brûlent ou ne détruisent rien.',
  ],
});

const DECOUVRIR: readonly Cas[] = [
  indice(
    'Choisis un indice du réchauffement climatique lié à la température.',
    'la température moyenne mondiale a monté depuis plus d’un siècle',
  ),
  indice(
    'Choisis un indice du réchauffement climatique observé en montagne.',
    'des glaciers suivis perdent de la glace depuis des années',
  ),
  indice(
    'Choisis un indice du réchauffement climatique observé en mer.',
    'le niveau moyen de la mer monte sur le long terme',
  ),
  emission('Quelle activité des transports ajoute du dioxyde de carbone dans l’air ?', 'brûler du pétrole'),
  emission('Quelle activité de chauffage renforce l’effet de serre ?', 'brûler du gaz'),
  emission('Quelle activité, loin des usines, ajoute du dioxyde de carbone dans l’air ?', 'la déforestation'),
  {
    q: 'Comment s’appellent les gaz qui retiennent une partie de la chaleur près du sol ?',
    bon: 'les gaz à effet de serre',
    faux: [
      ['les gaz rares', 'Ce nom désigne d’autres gaz, sans lien avec cette question.'],
      ['les gaz liquides', 'Un gaz n’est pas un liquide.'],
    ],
    indice: 'Pense à un abri vitré qui garde la chaleur.',
    pourquoi: ['Pense au rôle de ces gaz : retenir de la chaleur.', 'Relie ce rôle à une serre de jardinier.'],
  },
];

const niveau1 = (rng: Rng): QuestionDraft => choisir(rng, rng.pick(DECOUVRIR));

const REPERES: readonly (readonly [string, string])[] = [
  ['la température mondiale en 2024', 'environ 1,55 °C de plus qu’à la période préindustrielle'],
  ['le dioxyde de carbone depuis 1850', 'de 280 à 420 ppm environ'],
  ['cinq glaciers suivis en France', 'forte perte de glace depuis 2001'],
  ['le niveau de la mer', 'montée liée au changement climatique'],
  ['l’effet de serre', 'des gaz retiennent une partie du rayonnement'],
  ['brûler du pétrole', 'rejet de dioxyde de carbone'],
];

type Moment = readonly [string, string];

const climat = (domaine: string, bon: string, moments: readonly Moment[]): Cas => ({
  q: `Quel constat sur ${domaine} renseigne sur le climat, et non sur un épisode ?`,
  bon,
  faux: moments,
  indice: 'Le climat se lit sur une longue durée.',
  pourquoi: ['Compare la durée couverte par chaque constat.', 'Garde celui qui couvre de nombreuses années.'],
});

const UN_JOUR = 'Un seul jour décrit la météo.';
const UNE_SAISON = 'Une seule saison illustre la variation à court terme.';

const COMPARER: readonly Cas[] = [
  climat('la température', 'la température moyenne monte depuis des dizaines d’années', [
    ['il a fait très chaud hier', UN_JOUR],
    ['l’été dernier a été brûlant', UNE_SAISON],
    ['l’hiver dernier a été glacial', UNE_SAISON],
  ]),
  climat('les glaciers', 'des glaciers perdent de la glace depuis des dizaines d’années', [
    ['un glacier a reçu beaucoup de neige cet hiver', UNE_SAISON],
    ['un bloc de glace est tombé hier', UN_JOUR],
    ['un glacier a beaucoup fondu l’été dernier', UNE_SAISON],
  ]),
  climat('la mer', 'le niveau moyen de la mer monte depuis des dizaines d’années', [
    ['la mer est montée très haut pendant la tempête d’hier', UN_JOUR],
    ['la mer était agitée ce matin', UN_JOUR],
    ['l’eau était tiède cet été', UNE_SAISON],
  ]),
  climat('la pluie', 'les pluies moyennes sont comparées sur trente ans', [
    ['il a plu toute la journée d’hier', UN_JOUR],
    ['cet été a été très pluvieux', UNE_SAISON],
    ['un orage a éclaté ce soir', UN_JOUR],
  ]),
];

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0)
    return relier(
      rng,
      REPERES,
      3,
      'Associe chaque élément à son constat',
      'Commence par l’activité qui rejette un gaz.',
    );
  return choisir(rng, rng.pick(COMPARER));
};

const CHAINE = [
  'les humains brûlent du pétrole et du gaz',
  'le dioxyde de carbone s’accumule dans l’air',
  'l’effet de serre augmente',
  'la température moyenne monte',
  'les glaciers fondent davantage',
];

const MOTS: readonly Mot[] = [
  {
    q: 'Quel gaz s’accumule dans l’air quand on brûle du pétrole ou du gaz ? Écris son nom.',
    mots: ['dioxyde de carbone', 'CO2', 'CO₂', 'gaz carbonique'],
    articles: ['le', 'du'],
    faux: [
      ['dioxygène', 'Le dioxygène sert à la combustion : il n’est pas le gaz rejeté ici.'],
      ['diazote', 'Le diazote est le gaz principal de l’air, pas le gaz rejeté ici.'],
    ],
    indice: 'Les scientifiques suivent sa hausse dans l’air depuis le début des usines.',
    pourquoi: ['Pense au gaz rejeté par un moteur ou une chaudière.', 'Écris son nom ou sa formule.'],
  },
  {
    q: 'Complète : certains gaz retiennent la chaleur près du sol. C’est l’effet de … Écris le mot.',
    mots: ['serre'],
    articles: ['de'],
    faux: [
      ['chaleur', 'On attend le mot qui vient du jardinage.'],
      ['carbone', 'Le carbone n’est pas le nom de cet effet.'],
    ],
    indice: 'Pense à l’abri vitré d’un jardinier.',
    pourquoi: ['Pense à un abri vitré qui garde la chaleur.', 'Écris le nom de cet abri.'],
  },
  {
    q: 'Comment appelle-t-on les grandes masses de glace des montagnes qui perdent de la masse ? Écris le nom.',
    mots: ['glaciers', 'glacier'],
    articles: ['les', 'des', 'un', 'le'],
    faux: [
      ['icebergs', 'Un iceberg flotte sur la mer, pas en montagne.'],
      ['banquise', 'La banquise est de la glace de mer.'],
    ],
    indice: 'Son nom vient du mot qui désigne l’eau gelée.',
    pourquoi: ['Pense à la glace qui descend lentement d’une montagne.', 'Écris le nom de cette masse de glace.'],
  },
];

const niveau3 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0)
    return classerSuite(rng, CHAINE, 4, {
      consigne: 'Range ces étapes, de la cause à la conséquence',
      indice: 'Commence par l’action des humains, ou par la plus proche de celle-ci.',
      pourquoi: ['Cherche l’étape qui déclenche les autres.', 'Demande-toi ensuite ce que chacune provoque.'],
    });
  return ecrire(rng.pick(MOTS));
};

const PIEGES: readonly Cas[] = [
  {
    q: 'Un hiver a été très froid dans une région. Que peut-on en conclure sur le réchauffement climatique ?',
    bon: 'rien à lui seul : un seul hiver ne change pas la tendance sur le long terme',
    faux: [
      ['il prouve que le réchauffement a cessé', 'Un épisode isolé montre la variation à court terme.'],
      ['il prouve que le climat se refroidit', 'Il faut observer de nombreuses années.'],
      ['il prouve que l’effet de serre a disparu', 'L’effet de serre ne disparaît pas avec un hiver froid.'],
    ],
    indice: 'Distingue la météo d’un moment et la tendance longue.',
    pourquoi: [
      'Demande-toi sur combien de temps porte ce constat.',
      'Compare avec la durée d’une tendance climatique.',
    ],
  },
  {
    q: 'L’effet de serre existe-t-il sans les activités humaines ?',
    bon: 'oui, mais les activités humaines le renforcent',
    faux: [
      ['non, les humains l’ont inventé', 'Des gaz à effet de serre sont naturellement présents dans l’air.'],
      ['oui, et les humains n’y changent rien', 'Les activités humaines ajoutent des gaz à effet de serre.'],
      ['non, il vient seulement des volcans', 'L’effet de serre est un phénomène naturel de l’atmosphère.'],
    ],
    indice: 'Distingue le phénomène naturel et son renforcement.',
    pourquoi: ['Pense aux gaz déjà présents dans l’air.', 'Ajoute le rôle des activités humaines.'],
  },
  {
    q: 'Quel argument relie le mieux le réchauffement récent aux activités humaines ?',
    bon: 'elles ajoutent des gaz à effet de serre, qui retiennent plus de chaleur',
    faux: [
      ['il y a plus d’habitants, donc le sol est plus chaud', 'Il faut parler des gaz à effet de serre.'],
      [
        'les glaciers fondent : ce constat suffit à désigner la cause',
        'La fonte montre le réchauffement, pas à elle seule sa cause.',
      ],
      ['il a fait chaud hier près d’une ville', 'Une journée isolée ne prouve rien sur le climat.'],
    ],
    indice: 'Cherche le lien : gaz, puis chaleur.',
    pourquoi: ['Cherche ce que les humains ajoutent dans l’air.', 'Relie cet ajout à la chaleur retenue.'],
  },
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 3);
  if (t === 0)
    return relier(rng, REPERES, 5, 'Sans aide, associe chaque élément à son constat', 'Procède par élimination.');
  if (t === 1) {
    const a = rng.pick([
      {
        q: 'La concentration de dioxyde de carbone est passée de 280 à 420 ppm. Calcule la hausse, en ppm.',
        v: 140,
        faux: [
          [700, 'Pour une hausse, on soustrait.'],
          [420, 'C’est la valeur d’arrivée, pas la hausse.'],
        ],
        calcul: '420 − 280 = 140.',
      },
      {
        q: 'La concentration de dioxyde de carbone a augmenté de 50 % à partir de 280 ppm. Calcule la hausse, en ppm.',
        v: 140,
        faux: [
          [420, 'C’est la valeur d’arrivée, pas la hausse.'],
          [50, '50 est un pourcentage, pas une hausse en ppm.'],
        ],
        calcul: 'La moitié de 280 vaut 140.',
      },
    ] as const);
    return retenir(
      compter({
        prompt: a.q,
        valeur: a.v,
        unite: 'ppm',
        faux: a.faux,
        hint: 'Compare la valeur de départ et la valeur d’arrivée.',
        pourquoi: ['Repère la valeur de départ.', `Calcule la hausse : ${a.calcul}`],
      }),
    );
  }
  return choisir(rng, rng.pick(PIEGES));
};

/** Relevé inventé : quatre périodes, températures et teneurs en dioxyde de carbone en hausse sur la durée. */
const niveau5 = (rng: Rng): QuestionDraft => {
  const base = rng.int(280, 295);
  const sauts = [rng.int(10, 20), rng.int(15, 30), rng.int(30, 55)];
  const co2 = sauts.reduce<number[]>((acc, s) => [...acc, (acc.at(-1) ?? base) + s], [base]);
  const e2 = rng.int(2, 4);
  const e3 = e2 - 1;
  const e4 = e2 + rng.int(5, 8);
  const ecarts = [0, e2, e3, e4].map((d) => (d / 10).toFixed(1).replace('.', ','));
  const periodes = ['1', '2', '3', '4'];
  const figure = document(
    'Relevé mondial (données inventées pour l’exercice)',
    periodes.map((p, i) => `Période ${p} : écart de température +${ecarts[i]} °C ; dioxyde de carbone ${co2[i]} ppm.`),
  );
  const t = rng.int(0, 2);
  if (t === 0) {
    const [a = 0, , , d = 0] = co2;
    return retenir(
      compter({
        prompt: 'Lis le relevé. Calcule la hausse de dioxyde de carbone entre la période 1 et la période 4, en ppm.',
        figure,
        valeur: d - a,
        unite: 'ppm',
        faux: [
          [d + a, 'Pour une hausse, on soustrait.'],
          [d, 'C’est la valeur de la période 4, pas la hausse.'],
        ],
        hint: 'Soustrais la valeur de départ de la valeur d’arrivée.',
        pourquoi: ['Relève les teneurs des périodes 1 et 4.', `Soustrais : ${d} − ${a}.`],
      }),
    );
  }
  if (t === 1) {
    return retenir(
      qcm(rng, {
        prompt: 'Lis le relevé. Quel argument est solide pour parler de réchauffement et de sa cause ?',
        figure,
        bon: 'sur la durée, température et dioxyde de carbone montent, et ce gaz renforce l’effet de serre',
        faux: [
          [
            'la période 3 est plus fraîche que la 2, donc il n’y a aucun réchauffement',
            'Un recul passager n’annule pas la tendance longue.',
          ],
          [
            'la dernière période est la plus chaude : cela suffit à trouver la cause',
            'Une hausse montre un changement ; la cause demande une explication.',
          ],
          ['le dioxyde de carbone monte, donc la température baisse', 'Le relevé montre le contraire sur la durée.'],
        ],
        hint: 'Compare la première et la dernière période, puis pense au rôle du gaz.',
        pourquoi: ['Compare les périodes 1 et 4.', 'Relie la hausse au rôle du dioxyde de carbone.'],
      }),
    );
  }
  return retenir(
    qcm(rng, {
      prompt: 'Lis le relevé. Entre les périodes 2 et 3, l’écart de température baisse. Comment le juger ?',
      figure,
      bon: 'c’est une variation passagère : la tendance des quatre périodes reste à la hausse',
      faux: [
        ['le réchauffement est définitivement arrêté', 'La période 4 est la plus chaude du relevé.'],
        ['le relevé ne montre aucune tendance', 'La période 4 dépasse largement la période 1.'],
        ['le dioxyde de carbone a donc baissé', 'Relis la colonne du gaz : il a augmenté.'],
      ],
      hint: 'Regarde aussi la dernière période.',
      pourquoi: ['Regarde les quatre périodes, pas seulement deux.', 'Compare la dernière période avec la première.'],
    }),
  );
};

export const rechauffement = notionTerre({
  id: 'v6-rechauffement',
  title: 'Le réchauffement climatique récent',
  memo: [
    'Le **réchauffement climatique** se lit dans des données longues : température, **glaciers**, niveau de la mer.',
    'Les humains ajoutent des gaz, comme le **dioxyde de carbone**, qui renforcent l’**effet de serre**.',
    'La **météo** d’un jour ne suffit pas à juger le **climat**.',
  ],
  sens: [
    {
      type: 'savais-tu',
      text: 'En moyenne, cinq glaciers suivis en France ont perdu l’équivalent de 39 mètres d’eau depuis 2001.',
      source: 'ecologie-impacts-glaciers',
      citation: 'En moyenne, les 5 glaciers observés ont perdu 39 mètres équivalent eau depuis 2001.',
    },
    {
      type: 'metier',
      text: 'Les climatologues comparent le climat sur des périodes de référence de 30 ans.',
      source: 'meteofrance-meteo-climat',
      citation: 'Par convention, les climatologues utilisent des périodes dites de référence de 30 ans.',
    },
  ],
  faits: [
    'argumentation',
    'record-2024',
    'evolution-temperature',
    'glaciers',
    'glaciers-sensibles',
    'co2-teneur',
    'co2-2024',
    'serre-activites',
    'co2-activites',
    'meteo-tendance',
    'tendance-longue',
    'niveau-mer',
    'serre-naturel-meteo',
  ],
  niveaux: [niveau1, niveau2, niveau3, niveau4, niveau5],
});
