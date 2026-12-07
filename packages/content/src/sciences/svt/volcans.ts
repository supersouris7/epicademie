import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { association, ordre, saisie } from '../st/outils.ts';
import { ECO_MAJEURS, ECO_NATURELS, GEO_VOLCAN, PROGRAMME, TLF_LAVE, TLF_VOLCAN } from './donnees.ts';
import type { Qcm } from './kit.ts';
import { qcmGuide } from './terre5-kit.ts';

// ——— Volcans : magma, lave, cratère, éruptions effusives et explosives ———

const DEFS = {
  magma: 'la matière en fusion produite en profondeur',
  lave: 'la matière en fusion qui s’écoule du volcan pendant une éruption',
  cratère: 'l’ouverture du volcan où débouche la cheminée',
  cheminée: 'le conduit par lequel les produits montent vers le cratère',
  cendres: 'les fragments les plus fins projetés lors d’une éruption (moins de 2 mm)',
  'éruption effusive': 'une éruption où une lave fluide s’épanche en coulées',
  'éruption explosive': 'une éruption où un magma riche en gaz est projeté en fragments',
} as const;
type Terme = keyof typeof DEFS;

/** Le détail qui permet de reconnaître chaque mot. */
const REPERES: Record<Terme, string> = {
  magma: 'Le magma est encore en profondeur, avant la sortie.',
  lave: 'La lave est la matière qui s’écoule dehors.',
  cratère: 'Le cratère est l’ouverture, au bout de la cheminée.',
  cheminée: 'La cheminée est le conduit qui monte.',
  cendres: 'Les cendres sont de tout petits fragments projetés.',
  'éruption effusive': 'Dans une éruption effusive, la lave coule.',
  'éruption explosive': 'Dans une éruption explosive, la matière est projetée.',
};
const TERMES = Object.keys(DEFS) as Terme[];

const mot = (t: Terme, autres: readonly Terme[]): Qcm => ({
  prompt: `Quel terme désigne ${DEFS[t]} ?`,
  bonne: t,
  fausses: autres.map((a) => [a, `« ${a} » désigne ${DEFS[a]}.`]),
  indice: 'Repère si on parle d’une matière, d’une partie du volcan ou d’un type d’éruption.',
  explication: [
    'Demande-toi : une matière, une partie du volcan ou une éruption ?',
    `Retiens ce repère. ${REPERES[t]}`,
  ],
});

const CONFUSIONS: Record<'magma' | 'lave' | 'cratère' | 'cendres', readonly [Terme, Terme]> = {
  magma: ['lave', 'cendres'],
  lave: ['magma', 'cratère'],
  cratère: ['cheminée', 'cendres'],
  cendres: ['lave', 'cratère'],
};

type Type = 'effusive' | 'explosive';

/** Observations inventées d'éruptions : les indices (fluidité, gaz, projections) viennent des faits cités. */
const OBSERVATIONS: readonly (readonly [string, Type])[] = [
  ['Une lave très fluide s’écoule en longues coulées sur la pente', 'effusive'],
  ['La lave s’épanche calmement hors du cratère en rivière brûlante', 'effusive'],
  ['Un magma riche en gaz est projeté en fragments au-dessus du volcan', 'explosive'],
  ['Une explosion projette des cendres et des blocs très loin du cratère', 'explosive'],
];

const typeQcm = ([texte, type]: readonly [string, Type]): Qcm => {
  const effusive = type === 'effusive';
  return {
    prompt: `« ${texte}. » De quel phénomène s’agit-il ?`,
    bonne: `une éruption ${type}`,
    fausses: [
      [
        `une éruption ${effusive ? 'explosive' : 'effusive'}`,
        effusive
          ? 'Une éruption explosive projette des fragments d’un magma riche en gaz ; ici la lave coule.'
          : 'Une éruption effusive donne des coulées de lave fluide ; ici il y a des projections.',
      ],
      ['un séisme', 'Un séisme est une rupture le long d’une faille : il ne produit pas de lave.'],
      ['une montée de magma sans éruption', 'Ici, de la matière sort du volcan : c’est bien une éruption.'],
    ],
    indice: 'La matière coule-t-elle ou est-elle projetée ?',
    explication: [
      'Regarde comment la matière sort : coule-t-elle ou est-elle projetée ?',
      effusive
        ? 'Repère la lave qui coule : c’est le signe d’une éruption effusive.'
        : 'Repère les projections : c’est le signe d’une éruption explosive.',
    ],
  };
};

const TRAJET = [
  'Du magma se forme en profondeur',
  'Le magma remonte vers la surface',
  'Il emprunte la cheminée du volcan',
  'Il sort par le cratère pendant l’éruption',
  'La matière sortie se dépose et forme peu à peu un relief',
];

const SAISIES: readonly { readonly t: Terme; readonly accepted: readonly string[]; readonly autre: Terme }[] = [
  { t: 'magma', accepted: ['magma', 'le magma', 'un magma'], autre: 'lave' },
  { t: 'lave', accepted: ['lave', 'la lave', 'de la lave'], autre: 'magma' },
  { t: 'cratère', accepted: ['cratère', 'cratere', 'le cratère', 'un cratère'], autre: 'cheminée' },
  { t: 'cheminée', accepted: ['cheminée', 'cheminee', 'la cheminée', 'une cheminée'], autre: 'cratère' },
  { t: 'cendres', accepted: ['cendres', 'les cendres', 'des cendres', 'cendre'], autre: 'lave' },
];

const EFFUSIVE = 'Effusive, car la lave fluide s’écoule en coulée';
const EXPLOSIVE = 'Explosive, car le magma riche en gaz projette des fragments';

/** Niveau 5 : carnet d’observation inventé. */
function carnet(rng: Rng): QuestionDraft {
  const explosive = rng.int(0, 1) === 0;
  const nom = rng.pick(['Mont Sarel', 'Pic Orvan', 'Cône de Veyrac']);
  const lines = explosive
    ? [
        `Observation au ${nom} (volcan inventé).`,
        'Le magma qui monte contient beaucoup de gaz.',
        'Une explosion projette des fragments ; une pluie de cendres tombe sur le village voisin.',
      ]
    : [
        `Observation au ${nom} (volcan inventé).`,
        'La lave est très fluide.',
        'Une coulée descend lentement la pente vers une route.',
      ];
  const figure = {
    kind: 'document' as const,
    title: `Carnet : ${nom}`,
    lines,
    credit: 'Document écrit pour l’exercice',
  };
  if (rng.int(0, 1) === 0) {
    const q = qcmGuide(
      rng,
      {
        prompt: `D’après le carnet du ${nom}, quel est le type de cette éruption, et pourquoi ?`,
        bonne: explosive ? EXPLOSIVE : EFFUSIVE,
        fausses: [
          [
            explosive ? EFFUSIVE : EXPLOSIVE,
            explosive
              ? 'Le carnet ne décrit pas de coulée : il parle de gaz et de projections.'
              : 'Le carnet ne décrit pas de projections : il parle d’une coulée.',
          ],
          [
            'Explosive, car la lave fluide s’écoule en coulée',
            'Une lave fluide qui coule caractérise une éruption effusive, pas explosive.',
          ],
          [
            'Effusive, car le magma riche en gaz projette des fragments',
            'Un magma riche en gaz projeté en fragments caractérise une éruption explosive.',
          ],
        ],
        indice: 'Relis ce qui sort du volcan : une coulée ou des projections ?',
        explication: [
          'Relis le carnet : note ce qui sort du volcan et comment.',
          explosive
            ? 'Relie le gaz et les fragments projetés au bon type d’éruption.'
            : 'Relie la lave fluide qui coule au bon type d’éruption.',
        ],
      },
      45,
    );
    return { ...q, figure };
  }
  const q = qcmGuide(
    rng,
    {
      prompt: `Au ${nom}, ${explosive ? 'des cendres tombent sur le village' : 'une coulée avance vers la route'}. Quelle action protège le mieux les habitants ?`,
      bonne: explosive
        ? 'S’informer auprès des autorités et suivre leurs consignes, y compris pour évacuer'
        : 'Surveiller le volcan, fermer la route menacée et suivre les consignes des autorités',
      fausses: [
        [
          'Monter au bord du cratère pour mieux observer l’éruption',
          'S’approcher du danger augmente l’exposition des personnes.',
        ],
        [
          'Attendre que l’éruption soit finie pour s’informer',
          'La surveillance permet d’alerter avant et pendant le danger.',
        ],
        [
          'Construire de nouvelles maisons sur le trajet probable des produits du volcan',
          'On augmenterait les enjeux exposés au lieu de les réduire.',
        ],
      ],
      indice: 'Pense à la surveillance, à l’alerte et à la distance avec le danger.',
      explication: [
        'Repère le danger décrit dans le carnet.',
        'Pense à la surveillance : écoute les autorités et éloigne-toi du danger.',
      ],
    },
    45,
  );
  return { ...q, figure };
}

export const volcans: Skill = {
  id: 'v5-volcans',
  title: 'Les volcans',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Le **magma** monte des profondeurs par la **cheminée** jusqu’au **cratère** ; quand il s’écoule dehors, on l’appelle **lave**.',
      'Éruption **effusive** : la lave fluide coule, comme une rivière brûlante.',
      'Éruption **explosive** : le magma riche en gaz est projeté en fragments, dont les **cendres**.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « dynamique interne et tectonique des plaques lithosphériques ; séismes, éruptions volcaniques ».`,
    sources: [PROGRAMME, TLF_VOLCAN, TLF_LAVE, GEO_VOLCAN, ECO_NATURELS, ECO_MAJEURS],
  },
  sens: [
    {
      type: 'savais-tu',
      text: 'Les cendres sont les fragments les plus fins d’une éruption : moins de 2 mm !',
      source: GEO_VOLCAN,
      citation: 'Les cendres constituent les pyroclastes les plus fins (< 2 mm)',
    },
  ],
  generate: (rng, level) => {
    if (level === 1) {
      const t = rng.pick(['magma', 'lave', 'cratère', 'cendres'] as const);
      return qcmGuide(rng, mot(t, CONFUSIONS[t]), 25);
    }
    if (level === 2) {
      if (rng.int(0, 1) === 0) return qcmGuide(rng, typeQcm(rng.pick(OBSERVATIONS)), 30);
      const t = rng.pick(TERMES);
      const autres = rng.shuffle(TERMES.filter((x) => x !== t)).slice(0, 3);
      return qcmGuide(rng, mot(t, autres), 35);
    }
    if (level === 3) {
      const forme = rng.int(0, 2);
      if (forme === 0) {
        return {
          prompt: 'Remets dans l’ordre le trajet du magma lors d’une éruption.',
          answer: ordre(rng, TRAJET),
          hint: 'Pars des profondeurs et remonte jusqu’à ce qui se dépose à la surface.',
          steps: [
            `Commence en profondeur : **${TRAJET[0]}**.`,
            'Fais monter le magma : la cheminée d’abord, puis le cratère.',
            `Termine par : **${TRAJET[TRAJET.length - 1]}**.`,
          ],
          targetSeconds: 50,
        };
      }
      if (forme === 1) {
        const explosive = rng.int(0, 1) === 0;
        return {
          prompt: `Complète la description d’une éruption ${explosive ? 'explosive' : 'effusive'}.`,
          answer: {
            kind: 'cloze',
            parts: ['Le magma ', ' ; il sort sous forme de ', '.'],
            blanks: [
              { mode: 'list', options: ['est fluide', 'est riche en gaz'], correct: explosive ? 1 : 0 },
              { mode: 'list', options: ['coulées de lave', 'fragments projetés'], correct: explosive ? 1 : 0 },
            ],
          },
          hint: 'Les gaz favorisent les projections, la fluidité favorise l’écoulement.',
          steps: [
            `Lis le type demandé : une éruption **${explosive ? 'explosive' : 'effusive'}**.`,
            explosive
              ? 'Pense à une bouteille de soda secouée : le gaz projette tout.'
              : 'Pense à du sirop qui déborde : il coule sans exploser.',
            explosive
              ? 'Complète : le magma **est riche en gaz** et sort en **fragments projetés**.'
              : 'Complète : le magma **est fluide** et sort en **coulées de lave**.',
          ],
          targetSeconds: 30,
        };
      }
      const autour = rng.int(0, 1) === 0;
      return {
        prompt: autour
          ? 'Complète : de la matière profonde à la matière sortie.'
          : 'Complète : le nom de la matière avant et après sa sortie.',
        answer: {
          kind: 'cloze',
          parts: ['En profondeur, on parle de ', ' ; quand la matière s’écoule du volcan, on parle de ', '.'],
          blanks: [
            { mode: 'list', options: ['magma', 'lave', 'cendres'], correct: 0 },
            { mode: 'list', options: ['magma', 'lave', 'cendres'], correct: 1 },
          ],
        },
        hint: 'Un mot désigne la matière avant sa sortie, l’autre après.',
        steps: [
          'Repère les deux moments : avant la sortie, puis après.',
          'Nomme la matière encore en profondeur : le **magma**.',
          'Nomme la matière qui s’écoule dehors : la **lave**.',
        ],
        targetSeconds: 30,
      };
    }
    if (level === 4) {
      if (rng.int(0, 2) === 0) {
        const serie = rng.int(0, 1);
        const termes: readonly Terme[] =
          serie === 0
            ? ['magma', 'lave', 'cratère', 'cheminée', 'cendres']
            : ['cratère', 'cendres', 'lave', 'éruption effusive', 'éruption explosive'];
        return {
          prompt: `Associe chaque terme à sa définition : ${termes.join(', ')}.`,
          answer: association(
            rng,
            termes.map((t) => [t, DEFS[t]] as const),
          ),
          hint: 'Classe : la matière, les parties du volcan, les types d’éruption.',
          steps: [
            'Place d’abord les termes que tu connais déjà.',
            'Sépare les matières, les parties du volcan et les types d’éruption.',
            `Vérifie la lave : c’est **${DEFS.lave}**.`,
          ],
          targetSeconds: 60,
        };
      }
      const s = rng.pick(SAISIES);
      const { answer, traps } = saisie(s.accepted, [[s.autre, `« ${s.autre} » désigne ${DEFS[s.autre]}.`]]);
      return {
        prompt: `Écris le terme qui désigne ${DEFS[s.t]}.`,
        answer,
        traps,
        hint: `Il commence par la lettre « ${s.t.charAt(0)} ».`,
        steps: [
          'Demande-toi : est-ce une matière ou une partie du volcan ?',
          `Retiens ce repère. ${REPERES[s.t]}`,
          `Écris le terme : **${s.t}**.`,
        ],
        targetSeconds: 30,
      };
    }
    return carnet(rng);
  },
};
