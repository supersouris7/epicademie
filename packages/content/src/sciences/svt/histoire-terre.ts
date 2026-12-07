import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { ordre } from '../st/outils.ts';
import { PROGRAMME } from './donnees-terre.ts';
import { associerGuide, document, ecrireGuide, qcmGuide, variantes } from './terre-kit.ts';

// ——— Histoire de la Terre : échelle des temps, ères géologiques, fossiles, crises ———

type Ere = 'Précambrien' | 'Paléozoïque' | 'Mésozoïque' | 'Cénozoïque';
const ERES: readonly Ere[] = ['Précambrien', 'Paléozoïque', 'Mésozoïque', 'Cénozoïque'];

const BORNES: Readonly<Record<Ere, string>> = {
  Précambrien: 'des origines de la Terre à environ 540 millions d’années',
  Paléozoïque: 'd’environ 540 à 252 millions d’années (ère primaire)',
  Mésozoïque: 'de 252 à environ 66 millions d’années (ère secondaire)',
  Cénozoïque: 'depuis environ 66 millions d’années (ères tertiaire et quaternaire)',
};

const REPERES: readonly { readonly texte: string; readonly ere: Ere }[] = [
  {
    texte: 'cette division se termine par la plus grande extinction connue, il y a 252 millions d’années',
    ere: 'Paléozoïque',
  },
  {
    texte: 'cette division s’achève il y a environ 66 millions d’années, quand les dinosaures disparaissent',
    ere: 'Mésozoïque',
  },
  { texte: 'cette division contient le Quaternaire, la période la plus récente', ere: 'Cénozoïque' },
  { texte: 'cette division précède l’ère primaire : elle a plus de 540 millions d’années', ere: 'Précambrien' },
  { texte: 'le Trias, entre 252 et 201 millions d’années, appartient à cette division', ere: 'Mésozoïque' },
];

const ereQcm = (rng: Rng, texte: string, ere: Ere, seconds: number) =>
  qcmGuide(
    rng,
    {
      prompt: `Quelle grande division des temps géologiques est décrite : ${texte} ?`,
      bonne: ere,
      fausses: ERES.filter((e) => e !== ere).map((e) => [e, `${e} : ${BORNES[e]}.`]),
      indice: 'Compare avec la frise : avant 540, de 540 à 252, de 252 à 66, ou après.',
      explication: [
        'Repère la date ou le mot clé dans la description.',
        `Place-le sur la frise. ${ere} : ${BORNES[ere]}.`,
      ],
    },
    seconds,
  );

const CHRONOLOGIE = [
  'Formation de la Terre, il y a environ 4,5 milliards d’années',
  'Début de l’ère primaire, il y a environ 540 millions d’années',
  'Plus grande extinction connue, il y a 252 millions d’années',
  'Disparition des dinosaures, il y a environ 66 millions d’années',
  'Quaternaire : le genre Homo se répand en Eurasie',
];

/** Noms courts des événements de CHRONOLOGIE, dans le même ordre (réponse lisible). */
const REPERES_COURTS = [
  'la formation de la Terre',
  'l’ère primaire',
  'la grande extinction',
  'la fin des dinosaures',
  'le Quaternaire',
];

const DEFS = {
  fossile: 'un vestige, une empreinte ou une trace d’un être vivant conservé dans les couches sédimentaires',
  ère: 'une grande division de l’histoire de la Terre',
  paléontologie: 'la science qui étudie les êtres vivants des temps géologiques disparus, connus par leurs fossiles',
} as const;
type Terme = keyof typeof DEFS;

/** Pourquoi : trace, durée ou science. */
const POURQUOI: Readonly<Record<Terme, string>> = {
  fossile: 'Cherche une trace laissée dans la roche, pas une durée.',
  ère: 'Cherche une durée : une grande tranche de l’histoire de la Terre.',
  paléontologie: 'Cherche le nom d’une science ; « paléo » veut dire « ancien ».',
};

const SAISIES: readonly {
  readonly prompt: string;
  readonly accepted: readonly string[];
  readonly erreurs: readonly (readonly [string, string])[];
  readonly guide: readonly [string, string];
}[] = [
  {
    prompt: `Écris le terme qui désigne ${DEFS.fossile}.`,
    accepted: variantes('fossile', 'un', 'le'),
    erreurs: [['sédiment', 'Le sédiment est le dépôt qui peut renfermer des restes, pas la trace elle-même.']],
    guide: [`Lis la définition : ${DEFS.fossile}.`, 'Cherche le nom de la trace, pas celui de la roche.'],
  },
  {
    prompt: `Écris le terme qui désigne ${DEFS.paléontologie}.`,
    accepted: variantes('paléontologie', 'la'),
    erreurs: [['archéologie', 'L’archéologie étudie les traces laissées par les sociétés humaines.']],
    guide: [`Lis la définition : ${DEFS.paléontologie}.`, 'Cherche le nom de la science, pas celui de la trace.'],
  },
  {
    prompt: 'Écris le nom de l’ère aussi appelée « ère primaire ».',
    accepted: [...variantes('Paléozoïque', 'le', 'l’ère', 'ère'), 'paléozoique'],
    erreurs: [
      ['Mésozoïque', 'Le Mésozoïque est l’ère secondaire.'],
      ['Précambrien', 'Le Précambrien précède l’ère primaire.'],
    ],
    guide: ['Pense à la première ère après le Précambrien.', 'Cherche son autre nom, qui finit par « zoïque ».'],
  },
  {
    prompt: 'Écris le nom de l’ère aussi appelée « ère secondaire ».',
    accepted: [...variantes('Mésozoïque', 'le', 'l’ère', 'ère'), 'mésozoique'],
    erreurs: [
      ['Paléozoïque', 'Le Paléozoïque est l’ère primaire.'],
      ['Cénozoïque', 'Le Cénozoïque regroupe le tertiaire et le quaternaire.'],
    ],
    guide: ['Place-la entre l’ère primaire et le Cénozoïque.', 'Retiens que c’est l’ère des ammonites.'],
  },
  {
    prompt: 'Écris le nom de l’ère qui commence il y a environ 66 millions d’années et dure encore.',
    accepted: [...variantes('Cénozoïque', 'le', 'l’ère', 'ère'), 'cénozoique'],
    erreurs: [
      ['Mésozoïque', 'Le Mésozoïque s’est achevé il y a environ 66 millions d’années.'],
      ['tertiaire', 'Le tertiaire n’est qu’une partie de cette ère : il manque le quaternaire.'],
    ],
    guide: [
      'Regarde la date : environ 66 millions d’années.',
      'Choisis l’ère la plus récente, qui continue aujourd’hui.',
    ],
  },
];

/** Niveau 5 : coupe géologique inventée (couches non retournées). */
function coupe(rng: Rng): QuestionDraft {
  const lieu = rng.pick(['Montsel', 'Brécourt', 'Combelle']);
  const lines = [
    `Coupe de ${lieu} (lieu inventé). Les couches n’ont pas été retournées.`,
    'Couche 1 (en bas) : calcaire avec des coquilles d’ammonites.',
    'Couche 2 (au milieu) : argile.',
    'Couche 3 (en haut) : sable avec des restes d’un mammifère.',
  ];
  const figure = document(`Coupe : ${lieu}`, lines);
  const forme = rng.int(0, 2);
  if (forme === 0) {
    const plusAncienne = rng.int(0, 1) === 0;
    const q = qcmGuide(
      rng,
      {
        prompt: `Sur la coupe de ${lieu}, quelle couche s’est déposée ${plusAncienne ? 'en premier' : 'en dernier'} ?`,
        bonne: plusAncienne ? 'la couche 1' : 'la couche 3',
        fausses: [
          [
            plusAncienne ? 'la couche 3' : 'la couche 1',
            'Dans un empilement non retourné, le bas s’est déposé avant le haut.',
          ],
          ['la couche 2', 'La couche du milieu s’est déposée entre les deux autres.'],
          ['les trois en même temps', 'Les sédiments s’accumulent les uns au-dessus des autres, couche après couche.'],
        ],
        indice: 'Les sédiments s’empilent : le premier dépôt est dessous.',
        explication: [
          'Regarde le document : les couches n’ont pas été retournées.',
          'Retiens que la couche du bas s’est déposée en premier.',
        ],
      },
      45,
    );
    return { ...q, figure };
  }
  if (forme === 1) {
    const q = qcmGuide(
      rng,
      {
        prompt: `Sur la coupe de ${lieu}, les ammonites de la couche 1 indiquent des terrains de quelle ère ?`,
        bonne: 'l’ère secondaire (Mésozoïque)',
        fausses: [
          [
            'l’ère primaire (Paléozoïque)',
            'Les ammonites sont des fossiles caractéristiques des terrains secondaires.',
          ],
          ['le Précambrien', 'Les ammonites sont caractéristiques de l’ère secondaire, bien plus récente.'],
          ['le Quaternaire', 'Le Quaternaire est la période la plus récente ; les ammonites sont bien plus anciennes.'],
        ],
        indice: 'Un fossile caractéristique permet de dater les terrains qui le contiennent.',
        explication: [
          'Repère le fossile de la couche 1 : des ammonites.',
          'Retiens que les ammonites caractérisent les terrains secondaires.',
        ],
      },
      45,
    );
    return { ...q, figure };
  }
  const q = qcmGuide(
    rng,
    {
      prompt: `Sur la coupe de ${lieu}, comment les géologues peuvent-ils comparer ces couches à des couches d’une autre région ?`,
      bonne: 'En comparant les fossiles qu’elles contiennent',
      fausses: [
        [
          'En comparant seulement leur épaisseur',
          'L’épaisseur dépend de la quantité de dépôts : elle ne date pas la couche.',
        ],
        ['En comparant seulement leur couleur', 'Des couches d’âges différents peuvent avoir la même couleur.'],
        [
          'En comparant seulement leur altitude actuelle',
          'La hauteur d’aujourd’hui ne dit pas quand la couche s’est déposée.',
        ],
      ],
      indice: 'Pense à ce qui permet de reconnaître une même époque dans deux roches.',
      explication: [
        'Cherche ce qui garde la trace d’une époque.',
        'Retiens que les divisions du temps reposent sur les fossiles.',
      ],
    },
    45,
  );
  return { ...q, figure };
}

export const histoireTerre: Skill = {
  id: 'v4-histoire-terre',
  title: 'L’histoire de la Terre',
  levels: 5,
  version: 2,
  sens: [
    {
      type: 'metier',
      text: 'La paléontologie est la science qui étudie les êtres vivants des temps géologiques.',
      source: 'academie-paleontologie',
      citation: 'Science ayant pour objet l’étude des êtres vivants des temps géologiques',
    },
  ],
  lesson: {
    memo: [
      'La Terre a environ 4,5 milliards d’années ; **un fossile** aide à découper son histoire.',
      'Après le **Précambrien**, les **ères géologiques** : Paléozoïque (primaire), Mésozoïque (secondaire), puis Cénozoïque.',
      'Des **crises biologiques**, il y a 252 et 66 millions d’années, marquent deux limites.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « Ères géologiques. »`,
    sources: [
      PROGRAMME,
      'brgm-voyage-temps-geologiques',
      'brgm-temps-geologiques',
      'brgm-roches-alpes',
      'brgm-cycle-roches',
      'insu-extinction-primaire',
      'insu-dinosaures',
      'academie-fossile',
      'academie-ere',
      'academie-paleontologie',
      'academie-paleozoique',
      'cnrtl-mesozoique',
      'cnrtl-cenozoique',
      'academie-ammonite',
    ],
  },
  generate: (rng, level) => {
    if (level === 1) {
      const forme = rng.int(0, 2);
      if (forme === 0)
        return qcmGuide(
          rng,
          {
            prompt: 'Quel est l’âge approximatif de la Terre ?',
            bonne: 'environ 4,5 milliards d’années',
            fausses: [
              [
                'environ 4 500 ans',
                'C’est la durée de quelques millénaires d’histoire humaine, pas celle de la Terre.',
              ],
              ['environ 66 millions d’années', 'C’est la date de la disparition des dinosaures.'],
            ],
            indice: 'Il faut compter en milliards.',
            explication: [
              'Compare les propositions : des milliers, des millions ou des milliards ?',
              'Retiens que la Terre est née il y a des milliards d’années.',
            ],
          },
          25,
        );
      const t: Terme = forme === 1 ? 'fossile' : 'ère';
      const autres: readonly Terme[] = (['fossile', 'ère', 'paléontologie'] as const).filter((x) => x !== t);
      return qcmGuide(
        rng,
        {
          prompt: `Quel terme désigne ${DEFS[t]} ?`,
          bonne: t,
          fausses: autres.map((a) => [a, `Le terme « ${a} » désigne ${DEFS[a]}.`]),
          indice: 'S’agit-il d’une trace, d’une durée ou d’une science ?',
          explication: [`Lis la définition : ${DEFS[t]}.`, POURQUOI[t]],
        },
        25,
      );
    }
    if (level === 2) {
      if (rng.int(0, 1) === 0) {
        const r = rng.pick(REPERES);
        return ereQcm(rng, r.texte, r.ere, 40);
      }
      const trois = rng.shuffle(ERES).slice(0, 3);
      return associerGuide(
        rng,
        trois.map((e) => [e, BORNES[e]] as const),
        {
          prompt: `Associe chaque division des temps à ses dates : ${trois.join(', ')}.`,
          indice: 'Range les dates de la plus ancienne à la plus récente.',
          guide: [
            'Commence par la division la plus ancienne.',
            'Compare les dates : plus le nombre est grand, plus c’est ancien.',
          ],
        },
        45,
      );
    }
    if (level === 3) {
      const forme = rng.int(0, 2);
      if (forme === 0) {
        const [titre, suite] = rng.pick([
          ['de la formation de la Terre au Quaternaire', CHRONOLOGIE],
          ['depuis le début de l’ère primaire', CHRONOLOGIE.slice(1)],
          ['jusqu’à la disparition des dinosaures', CHRONOLOGIE.slice(0, 4)],
        ] as const);
        return {
          prompt: `Classe ces événements, ${titre}, du plus ancien au plus récent.`,
          answer: ordre(rng, suite),
          hint: 'Plus le nombre d’années avant aujourd’hui est grand, plus l’événement est ancien.',
          steps: [
            'Regarde la date de chaque événement.',
            'Place les milliards d’années avant les millions d’années.',
            `Range ainsi : **${suite.map((e) => REPERES_COURTS[CHRONOLOGIE.indexOf(e)]).join(' → ')}**.`,
          ],
          targetSeconds: 60,
        };
      }
      if (forme === 1)
        return {
          prompt:
            'Remets les grandes divisions des temps géologiques dans l’ordre, de la plus ancienne à la plus récente.',
          answer: ordre(rng, ERES),
          hint: 'Le Précambrien vient avant toutes les ères.',
          steps: [
            'Commence par le Précambrien, le plus ancien.',
            'Place ensuite l’ère primaire, puis l’ère secondaire.',
            `Range ainsi : **${ERES.join(' → ')}**.`,
          ],
          targetSeconds: 40,
        };
      const mez = rng.int(0, 1) === 0;
      return {
        prompt: `Complète la limite ${mez ? 'primaire-secondaire' : 'secondaire-Cénozoïque'}.`,
        answer: {
          kind: 'cloze',
          parts: ['Elle date d’environ ', ' millions d’années et correspond à une ', '.'],
          blanks: [
            { mode: 'list', options: ['540', '252', '66'], correct: mez ? 1 : 2 },
            {
              mode: 'list',
              options: ['crise biologique', 'période sans changement', 'naissance de la Terre'],
              correct: 0,
            },
          ],
        },
        hint: 'Pense aux grandes extinctions.',
        steps: [
          'Pense aux grandes disparitions d’êtres vivants.',
          mez
            ? 'Retiens que la plus grande extinction connue termine l’ère primaire.'
            : 'Retiens que les dinosaures disparaissent à la fin de l’ère secondaire.',
          `Complète ainsi : **${mez ? '252' : '66'}** millions d’années, une **crise biologique**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      if (rng.int(0, 2) === 0) {
        const serie = rng.int(0, 1);
        const paires: readonly (readonly [string, string])[] =
          serie === 0
            ? [
                ['4,5 milliards d’années', 'formation de la Terre'],
                ['540 millions d’années', 'début de l’ère primaire'],
                ['252 millions d’années', 'plus grande extinction connue'],
                ['201 millions d’années', 'fin du Trias'],
                ['66 millions d’années', 'disparition des dinosaures'],
              ]
            : [
                ['Précambrien', 'avant l’ère primaire'],
                ['Paléozoïque', 'ère primaire'],
                ['Mésozoïque', 'ère secondaire, celle des ammonites'],
                ['Quaternaire', 'période la plus récente, avec des cycles glaciaires'],
                ['fossile', 'trace d’un être vivant dans une couche sédimentaire'],
              ];
        return associerGuide(
          rng,
          paires,
          {
            prompt:
              serie === 0 ? 'Associe chaque date à son événement.' : 'Associe chaque mot à ce qui le caractérise.',
            indice: 'Commence par les repères les plus connus.',
            guide: [
              'Commence par les repères que tu connais.',
              'Place chacun sur la frise, du plus ancien au plus récent.',
            ],
          },
          75,
        );
      }
      const s = rng.pick(SAISIES);
      return ecrireGuide({ ...s, indice: 'Pense à l’échelle des temps géologiques et aux fossiles.' }, 40);
    }
    return coupe(rng);
  },
};
