import type { Skill } from '../../types.ts';
import { association, ordre, saisie } from '../st/outils.ts';
import { BRGM_SEISME, ECO_SEISMES, PROGRAMME, TLF_SISMOGRAPHE } from './donnees.ts';
import type { Qcm } from './kit.ts';
import { qcmGuide } from './terre5-kit.ts';

// ——— Séismes : rupture le long d'une faille, foyer, épicentre, magnitude, intensité, ondes ———

const DEFS = {
  séisme: 'une rupture le long d’une faille en profondeur, qui émet des ondes',
  faille: 'une cassure des roches le long de laquelle la rupture se produit',
  foyer: 'l’endroit en profondeur où la rupture commence',
  épicentre: 'le point de la surface situé au-dessus du foyer',
  magnitude: 'la mesure de la puissance libérée au moment du séisme',
  intensité: 'la sévérité de la secousse en un endroit donné',
  sismomètre: 'l’appareil qui enregistre les vibrations du sol',
} as const;
type Terme = keyof typeof DEFS;

/** Le détail qui permet de reconnaître chaque mot. */
const REPERES: Record<Terme, string> = {
  séisme: 'Le séisme est la rupture elle-même, pas un lieu.',
  faille: 'La faille est la cassure que suit la rupture.',
  foyer: 'Le foyer est sous nos pieds, là où tout commence.',
  épicentre: '« Épi » veut dire au-dessus : ce point est en surface.',
  magnitude: 'La magnitude dit la puissance libérée par le séisme.',
  intensité: 'L’intensité change d’un endroit à l’autre.',
  sismomètre: 'La fin « mètre » rappelle la mesure : c’est un appareil.',
};

const CONFUSIONS: Record<Terme, readonly [Terme, Terme]> = {
  séisme: ['faille', 'épicentre'],
  faille: ['foyer', 'séisme'],
  foyer: ['épicentre', 'faille'],
  épicentre: ['foyer', 'magnitude'],
  magnitude: ['intensité', 'sismomètre'],
  intensité: ['magnitude', 'épicentre'],
  sismomètre: ['magnitude', 'faille'],
};

const mot = (t: Terme, autres: readonly Terme[]): Qcm => ({
  prompt: `Quel mot désigne ${DEFS[t]} ?`,
  bonne: t,
  fausses: autres.map((a) => [a, `« ${a} » désigne ${DEFS[a]}.`]),
  indice: 'Demande-toi si on parle d’une cassure, d’un lieu, d’une mesure ou d’un appareil.',
  explication: ['Demande-toi : un lieu, une cassure, une mesure ou un appareil ?', `Retiens ce repère. ${REPERES[t]}`],
});

const SITUATIONS: readonly Qcm[] = [
  {
    prompt: 'Où les séismes sont-ils d’abord concentrés à l’échelle du globe ?',
    bonne: 'Aux frontières entre les grandes plaques tectoniques',
    fausses: [
      ['Répartis exactement au hasard sur la planète', 'Les séismes ne se produisent pas n’importe où.'],
      ['Seulement au milieu des plaques', 'Les frontières des plaques sont les zones les plus concernées.'],
      ['Seulement dans les régions froides', 'La température de l’air n’explique pas les ruptures en profondeur.'],
    ],
    indice: 'Pense aux grandes plaques qui bougent les unes par rapport aux autres.',
    explication: [
      'Pense aux grandes plaques tectoniques : elles bougent lentement.',
      'Regarde leurs bords : c’est là que les contraintes s’accumulent le plus.',
    ],
  },
  {
    prompt: 'Pourquoi des roches finissent-elles par rompre lors d’un séisme ?',
    bonne: 'Des contraintes accumulées le long d’une faille se relâchent quand la rupture est atteinte',
    fausses: [
      [
        'Parce qu’il pleut beaucoup à la surface',
        'La pluie à la surface n’explique pas la mise sous tension des roches en profondeur.',
      ],
      [
        'Parce que le vent pousse les montagnes',
        'Le vent est un mouvement de l’air : il ne met pas les roches profondes sous tension.',
      ],
      [
        'Parce que la température de l’air change',
        'Les tensions viennent surtout des mouvements des plaques, pas de l’air.',
      ],
    ],
    indice: 'Les plaques bougent et les roches sont mises sous tension.',
    explication: [
      'Pars du mouvement des plaques : il met les roches sous tension.',
      'Imagine une règle qu’on plie trop : elle finit par casser d’un coup.',
    ],
  },
  {
    prompt: 'Peut-on dire à l’avance le jour et le lieu exacts du prochain séisme ?',
    bonne: 'Non : on peut seulement estimer des probabilités sur de longues périodes',
    fausses: [
      ['Oui, quelques jours avant, grâce à la météo', 'La météo ne permet pas de prévoir les ruptures en profondeur.'],
      ['Oui, une heure avant, dans tous les cas', 'Aucune méthode ne donne l’heure d’un séisme à venir.'],
      [
        'Non, et on ne sait rien des zones où il peut se produire',
        'On sait dresser des cartes de probabilité à partir des séismes passés.',
      ],
    ],
    indice: 'Distingue « prévoir la date » et « connaître les zones exposées ».',
    explication: [
      'Sépare deux questions : « quand ? » et « quelles zones sont exposées ? ».',
      'Retiens qu’on ne sait pas donner la date, mais qu’on cartographie les zones exposées.',
    ],
  },
  {
    prompt: 'En France, dans quel territoire le risque sismique est-il le plus fort ?',
    bonne: 'Les Antilles',
    fausses: [
      ['Le Bassin parisien', 'Le risque sismique y est moins fort qu’aux Antilles.'],
      ['La côte de la Manche', 'Le risque sismique y est moins fort qu’aux Antilles.'],
      ['L’ensemble du territoire est exposé à égalité', 'Le zonage distingue des niveaux de sismicité différents.'],
    ],
    indice: 'Cherche un territoire français situé là où deux plaques tectoniques se rencontrent.',
    explication: [
      'Cherche un territoire situé au contact de deux plaques tectoniques.',
      'Pense à la Guadeloupe et à la Martinique : les contraintes s’y accumulent.',
    ],
  },
];

const ONDES = ['les ondes P', 'les ondes S', 'les ondes de surface'];
const MECANISME = [
  'Les plaques tectoniques bougent',
  'Des contraintes s’accumulent le long d’une faille',
  'Les roches rompent au foyer',
  'Des ondes sismiques se propagent',
  'La secousse est ressentie à la surface',
];

const SAISIES: readonly { readonly t: Terme; readonly accepted: readonly string[]; readonly autre: Terme }[] = [
  { t: 'faille', accepted: ['faille', 'une faille', 'la faille'], autre: 'foyer' },
  { t: 'foyer', accepted: ['foyer', 'le foyer', 'un foyer', 'hypocentre', 'l’hypocentre'], autre: 'épicentre' },
  { t: 'épicentre', accepted: ['épicentre', 'epicentre', 'l’épicentre', 'un épicentre'], autre: 'foyer' },
  { t: 'magnitude', accepted: ['magnitude', 'la magnitude', 'une magnitude'], autre: 'intensité' },
  { t: 'intensité', accepted: ['intensité', 'intensite', 'l’intensité', 'une intensité'], autre: 'magnitude' },
  {
    t: 'sismomètre',
    accepted: [
      'sismomètre',
      'sismometre',
      'un sismomètre',
      'le sismomètre',
      'sismographe',
      'un sismographe',
      'le sismographe',
    ],
    autre: 'magnitude',
  },
];

export const seismes: Skill = {
  id: 'v5-seismes',
  title: 'Les séismes',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Un **séisme** est une rupture le long d’une **faille** : elle commence au **foyer**, sous l’**épicentre**, et envoie des ondes.',
      'La **magnitude** mesure la puissance libérée ; l’**intensité** décrit la secousse en un lieu et diminue avec la distance.',
      'Les **ondes P** arrivent avant les **ondes S** ; on ne sait pas dire quand viendra un séisme, alors on construit **parasismique**.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « le globe terrestre (forme, rotation, dynamique interne et tectonique des plaques lithosphériques ; séismes, éruptions volcaniques ».`,
    sources: [PROGRAMME, BRGM_SEISME, ECO_SEISMES, TLF_SISMOGRAPHE],
  },
  sens: [
    {
      type: 'usage',
      text: 'À se protéger : contre le risque sismique, le plus efficace est de construire parasismique.',
      source: ECO_SEISMES,
      citation:
        'Le moyen de prévention le plus efficace contre le risque sismique est donc la construction parasismique.',
    },
  ],
  generate: (rng, level) => {
    if (level === 1) {
      const t = rng.pick<Terme>(['séisme', 'foyer', 'épicentre', 'magnitude', 'sismomètre']);
      return qcmGuide(rng, mot(t, CONFUSIONS[t]), 25);
    }
    if (level === 2) {
      if (rng.int(0, 1) === 0) return qcmGuide(rng, rng.pick(SITUATIONS), 35);
      const t = rng.pick(Object.keys(DEFS) as Terme[]);
      const autres = rng.shuffle((Object.keys(DEFS) as Terme[]).filter((x) => x !== t)).slice(0, 3);
      return qcmGuide(rng, mot(t, autres), 35);
    }
    if (level === 3) {
      const forme = rng.int(0, 2);
      if (forme === 0) {
        return {
          prompt: 'Remets dans l’ordre les étapes d’un séisme.',
          answer: ordre(rng, MECANISME),
          hint: 'Commence par le mouvement des plaques et termine par ce que ressentent les habitants.',
          steps: [
            `Commence par la cause : **${MECANISME[0]}**.`,
            'Suis la suite : les contraintes s’accumulent, les roches rompent, les ondes partent.',
            `Termine par : **${MECANISME[MECANISME.length - 1]}**.`,
          ],
          targetSeconds: 50,
        };
      }
      if (forme === 1) {
        return {
          prompt: 'Dans quel ordre les ondes sismiques arrivent-elles à une station ?',
          answer: ordre(rng, ONDES),
          hint: 'Pense au sens des lettres P et S, puis à l’endroit où voyagent les dernières ondes.',
          steps: [
            `Place en premier les plus rapides : **${ONDES[0]}**, les « premières ».`,
            `Mets ensuite **${ONDES[1]}**, les « secondes », plus lentes.`,
            `Termine par **${ONDES[2]}**, qui arrivent plus tard.`,
          ],
          targetSeconds: 35,
        };
      }
      const options = ['foyer', 'épicentre', 'faille'];
      const surfaceDabord = rng.int(0, 1) === 0;
      return {
        prompt: surfaceDabord
          ? 'Complète en distinguant le point de la surface du lieu profond.'
          : 'Complète en distinguant le lieu de la rupture et sa projection en surface.',
        answer: {
          kind: 'cloze',
          parts: surfaceDabord
            ? [
                'Point de la surface situé juste au-dessus de la rupture : ',
                ' ; endroit profond où la rupture commence : ',
                '.',
              ]
            : ['Endroit profond où la rupture commence : ', ' ; point de la surface situé juste au-dessus : ', '.'],
          blanks: (surfaceDabord ? [1, 0] : [0, 1]).map((correct) => ({
            mode: 'list' as const,
            options,
            correct,
          })),
        },
        hint: 'Le début de mot « épi » veut dire « au-dessus ».',
        steps: [
          'Repère les deux lieux : un en profondeur, un à la surface.',
          'Place le début de la rupture, sous nos pieds : c’est le **foyer**.',
          'Monte tout droit jusqu’à la surface : tu trouves l’**épicentre**.',
        ],
        targetSeconds: 30,
      };
    }
    if (level === 4) {
      if (rng.int(0, 2) === 0) {
        const serie = rng.int(0, 1);
        const termes: readonly Terme[] =
          serie === 0
            ? ['faille', 'foyer', 'épicentre', 'magnitude', 'intensité']
            : ['séisme', 'foyer', 'magnitude', 'intensité', 'sismomètre'];
        return {
          prompt: `Associe chaque mot à sa définition : ${termes.join(', ')}.`,
          answer: association(
            rng,
            termes.map((t) => [t, DEFS[t]] as const),
          ),
          hint: 'Distingue les lieux, les mesures et les objets.',
          steps: [
            'Trie d’abord les mots : les lieux, les mesures, puis le reste.',
            `Associe la magnitude à **${DEFS.magnitude}**.`,
            `Distingue-la bien de l’intensité : **${DEFS.intensité}**.`,
          ],
          targetSeconds: 60,
        };
      }
      const s = rng.pick(SAISIES);
      const { answer, traps } = saisie(s.accepted, [[s.autre, `« ${s.autre} » désigne ${DEFS[s.autre]}.`]]);
      return {
        prompt: `Écris le mot du vocabulaire sismique qui désigne ${DEFS[s.t]}.`,
        answer,
        traps,
        hint: `Il commence par la lettre « ${s.t.charAt(0)} ».`,
        steps: [
          'Demande-toi : un lieu, une cassure, une mesure ou un appareil ?',
          `Retiens ce repère. ${REPERES[s.t]}`,
          `Écris le mot : **${s.t}**.`,
        ],
        targetSeconds: 30,
      };
    }
    // Niveau 5 : bulletin inventé, à analyser.
    const villes = rng.shuffle(['Aubel', 'Brévac', 'Cormel', 'Dorville']).slice(0, 3);
    const [pres, milieu, loin] = villes as [string, string, string];
    const intensites = rng.pick([
      [7, 5, 3],
      [6, 4, 3],
      [8, 6, 4],
    ] as const);
    const magnitude = rng.pick(['5,1', '5,4', '4,8']);
    const releves = rng.shuffle([
      [pres, intensites[0]],
      [milieu, intensites[1]],
      [loin, intensites[2]],
    ] as const);
    const lines = [
      `Séisme fictif, magnitude ${magnitude}. Le sol est de même nature dans toute la région.`,
      ...releves.map(([ville, i]) => `À ${ville}, l’intensité ressentie est de ${i}.`),
    ];
    const figure = {
      kind: 'document' as const,
      title: 'Bulletin sismique',
      lines,
      credit: 'Document écrit pour l’exercice',
    };
    const recit = releves.map(([v, i]) => `${v} : ${i}`).join(' ; ');
    if (rng.int(0, 1) === 0) {
      const q = qcmGuide(
        rng,
        {
          prompt: `Intensités relevées (${recit}). Quelle ville est probablement la plus proche de l’épicentre ?`,
          bonne: pres,
          fausses: [
            [milieu, 'Une autre ville a une intensité plus forte : cherche la secousse la plus forte.'],
            [loin, 'C’est la secousse la plus faible : la ville est probablement la plus éloignée.'],
            [
              'Impossible à dire, car la magnitude est la même',
              'La magnitude est unique, mais l’intensité varie selon le lieu et indique la proximité.',
            ],
          ],
          indice: 'L’intensité s’atténue avec la distance.',
          explication: [
            'Compare les intensités : le sol est le même partout.',
            'Cherche la secousse la plus forte : elle s’atténue quand on s’éloigne.',
          ],
        },
        50,
      );
      return { ...q, figure };
    }
    const q = qcmGuide(
      rng,
      {
        prompt: `Intensités relevées (${recit}), magnitude ${magnitude}. Quelle phrase est exacte ?`,
        bonne: 'La magnitude décrit la puissance libérée, et l’intensité change d’une ville à l’autre',
        fausses: [
          [
            'Chaque ville a sa propre magnitude, et la même intensité',
            'C’est l’inverse : la magnitude caractérise le séisme, l’intensité dépend du lieu.',
          ],
          [
            'La magnitude et l’intensité sont deux noms de la même mesure',
            'La magnitude mesure la puissance libérée, l’intensité la sévérité de la secousse en un lieu.',
          ],
          [
            `L’intensité à ${loin} augmente parce que la ville est éloignée`,
            'Au contraire, l’intensité s’atténue quand on s’éloigne.',
          ],
        ],
        indice: 'Une mesure décrit le séisme, l’autre ce qu’on ressent à un endroit.',
        explication: [
          'Compte les magnitudes du document : une seule, pour tout le séisme.',
          'Compare les intensités : elles changent d’une ville à l’autre.',
        ],
      },
      50,
    );
    return { ...q, figure };
  },
};
