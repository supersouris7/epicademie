import { choice } from '../../build.ts';
import type { Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { saisie } from './outils.ts';

// ——— États solide, liquide, gazeux (programme du cycle 3, « Propriétés de la matière ») ———

type Etat = 'solide' | 'liquide' | 'gazeux';
const ETATS: readonly Etat[] = ['solide', 'liquide', 'gazeux'];

/** Exemples du quotidien (illustrations, pas des faits du programme). */
const EXEMPLES: Record<Etat, readonly string[]> = {
  solide: ['un caillou', 'une pièce de monnaie', 'une règle en bois', 'un livre', 'un crayon'],
  liquide: ['l’eau du robinet', 'le lait', 'l’huile de cuisine', 'le jus d’orange', 'le sirop'],
  gazeux: ['l’air d’un pneu', 'l’air d’un ballon gonflé', 'l’hélium d’un ballon de fête', 'le gaz d’une gazinière'],
};

/** Cas qui trompent : le sable coule, mais chaque grain est un solide… */
const PIEGES: readonly { item: string; etat: Etat; why: string }[] = [
  { item: 'le sable', etat: 'solide', why: 'Regarde un seul grain de sable : il garde sa forme.' },
  { item: 'la farine', etat: 'solide', why: 'Observe un grain de farine, très petit : il garde sa forme.' },
  { item: 'le sel fin', etat: 'solide', why: 'Regarde un petit grain de sel : il garde sa forme.' },
  { item: 'le sucre en poudre', etat: 'solide', why: 'Observe un grain de sucre : il garde sa forme.' },
  {
    item: 'le miel qui coule d’une cuillère',
    etat: 'liquide',
    why: 'Regarde le miel dans son pot : il en prend la forme, lentement.',
  },
  { item: 'l’air autour de toi', etat: 'gazeux', why: 'Pense à l’air, invisible : il remplit toute la pièce.' },
  {
    item: 'ce qu’il y a dans les bulles d’une boisson pétillante',
    etat: 'gazeux',
    why: 'Observe les bulles qui montent : elles sont pleines de gaz.',
  },
];

/** Ce qu'on observe quand on change la matière de récipient. */
const PROP: Record<Etat, string> = {
  solide: 'la forme et le volume restent les mêmes',
  liquide: 'la forme suit le récipient, mais le volume reste le même',
  gazeux: 'la matière s’étale et remplit tout le récipient',
};

/** Pourquoi la proposition `choisi` ne convient pas quand l'état exact est `vrai`. */
const POURQUOI: Record<Etat, Record<Etat, string>> = {
  solide: {
    solide: '',
    liquide: 'Un liquide coule et prend la forme de son récipient. Un solide, lui, garde sa forme.',
    gazeux: 'Un gaz remplit tout le récipient. Un solide garde sa forme et son volume.',
  },
  liquide: {
    solide: 'Un solide garde sa forme. Un liquide coule et prend la forme de son récipient.',
    liquide: '',
    gazeux: 'Un gaz remplit tout le récipient. Un liquide garde son volume : 1 L d’eau reste 1 L.',
  },
  gazeux: {
    solide: 'Un solide garde sa forme. Un gaz s’étale partout.',
    liquide: 'Un liquide garde son volume. Un gaz remplit tout l’espace qu’on lui laisse.',
    gazeux: '',
  },
};

const PHRASE: Record<Etat | 'faux', string> = {
  solide: 'Forme propre et volume propre',
  liquide: 'Volume propre, mais pas de forme propre',
  gazeux: 'Ni forme propre ni volume propre',
  faux: 'Forme propre, mais pas de volume propre',
};

/** Écritures acceptées pour chaque état. */
const ECRITURES: Record<Etat, readonly string[]> = {
  solide: ['solide', 'solides', 'un solide', 'état solide', 'l’état solide'],
  liquide: ['liquide', 'liquides', 'un liquide', 'état liquide', 'l’état liquide'],
  gazeux: ['gazeux', 'gaz', 'gazeuse', 'un gaz', 'état gazeux', 'l’état gazeux'],
};

/** Récipients fermés du niveau 5 : le petit, puis le grand. */
const RECIPIENTS = [
  ['une petite boîte fermée', 'une grande boîte fermée'],
  ['un petit bocal fermé', 'un grand bocal fermé'],
  ['un petit flacon fermé', 'un grand flacon fermé'],
] as const;

const OBSERVATIONS: Record<Etat, (nom: string) => string> = {
  solide: (nom) => `Le corps ${nom} garde la même forme et le même volume.`,
  liquide: (nom) => `Le corps ${nom} change de forme, mais garde le même volume.`,
  gazeux: (nom) => `Le corps ${nom} remplit chaque fois tout le récipient.`,
};

const INDICE_OBS: Record<Etat, string> = {
  solide: 'forme et volume fixes',
  liquide: 'forme qui change, volume fixe',
  gazeux: 'toute la place est remplie',
};

export const etats: Skill = {
  id: 'pcm1-etats',
  title: 'Solide, liquide ou gaz ?',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Un **solide** garde sa forme et son volume, comme un caillou.',
      'Un **liquide** prend la forme de son récipient, mais garde son volume.',
      'Un **gaz** remplit tout le récipient : il n’a ni forme ni volume propres.',
    ],
    source: `${PROGRAMME} : « Différencier les états physiques solide (forme et volume propres), liquide (volume propre et absence de forme propre) et gazeux (ni forme propre ni volume propre). »`,
    sources: [PROGRAMME],
  },
  sens: [
    {
      type: 'savais-tu',
      text: 'Un gaz a tendance à occuper le plus grand volume possible !',
      source: 'academie-gaz',
      citation: 'Fluide qui tend à occuper le plus grand volume possible',
    },
  ],
  generate: (rng, level) => {
    const vrai = rng.pick(ETATS);
    const item = rng.pick(EXEMPLES[vrai]);
    if (level === 1) {
      const { answer, traps } = choice(
        rng,
        vrai,
        ETATS.filter((e) => e !== vrai).map((e) => ({ label: e, why: POURQUOI[vrai][e] })),
      );
      return {
        prompt: `Choisis l’état de la matière : ${item}.`,
        answer,
        traps,
        hint: 'Change de récipient dans ta tête. La forme change-t-elle ?',
        steps: [
          `Imagine que tu changes de récipient : ${item}.`,
          `Observe : ${PROP[vrai]}.`,
          `Choisis l’état : **${vrai}**.`,
        ],
        targetSeconds: 15,
      };
    }
    if (level === 2) {
      const bonne = PHRASE[vrai];
      const { answer, traps } = choice(rng, bonne, [
        ...ETATS.filter((e) => e !== vrai).map((e) => ({
          label: PHRASE[e],
          why: `Cette phrase décrit un autre état : ${e}. Regarde encore : ${item}.`,
        })),
        {
          label: PHRASE.faux,
          why: 'Un corps qui garde sa forme garde aussi son volume. Cette phrase ne décrit aucun état.',
        },
      ]);
      return {
        prompt: `Choisis la phrase qui décrit : ${item}.`,
        answer,
        traps,
        hint: '« Propre » veut dire : qui ne change pas avec le récipient.',
        steps: [
          `Imagine que tu changes de récipient : ${item}.`,
          `Observe : ${PROP[vrai]}.`,
          `Choisis la phrase : **${bonne}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 3) {
      const { answer, traps } = saisie(
        ECRITURES[vrai],
        ETATS.filter((e) => e !== vrai).map((e) => [e, POURQUOI[vrai][e]] as const),
      );
      return {
        prompt: `Écris l’état de la matière : ${item}. Solide, liquide ou gazeux ?`,
        answer,
        traps,
        hint: 'La forme change-t-elle quand on change de récipient ?',
        steps: [
          `Imagine que tu changes de récipient : ${item}.`,
          `Observe : ${PROP[vrai]}.`,
          `Écris l’état : **${vrai}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 4) {
      const p = rng.pick(PIEGES);
      const { answer, traps } = saisie(
        ECRITURES[p.etat],
        ETATS.filter((e) => e !== p.etat).map((e) => [e, p.why] as const),
      );
      return {
        prompt: `Attention, piège ! Écris l’état de la matière : ${p.item}.`,
        answer,
        traps,
        hint: 'Observe de très près : un grain, une goutte ou un gaz ?',
        steps: ['Regarde de près cette matière avant de répondre.', p.why, `Écris l’état : **${p.etat}**.`],
        targetSeconds: 30,
      };
    }
    // Niveau 5 : lire des observations sur deux corps et conclure pour les deux.
    const b = rng.pick(ETATS.filter((e) => e !== vrai));
    const autre = ETATS.find((e) => e !== vrai && e !== b) ?? vrai;
    const [petit, grand] = rng.pick(RECIPIENTS);
    const couple = (x: Etat, y: Etat) => `A : ${x} ; B : ${y}`;
    const bonne = couple(vrai, b);
    const { answer, traps } = choice(rng, bonne, [
      { label: couple(b, vrai), why: 'Tu as échangé les deux corps. Relis la ligne de chaque corps.' },
      { label: couple(autre, b), why: `Le corps B est juste, mais pas le A. ${POURQUOI[vrai][autre]}` },
      { label: couple(vrai, autre), why: `Le corps A est juste, mais pas le B. ${POURQUOI[b][autre]}` },
    ]);
    return {
      prompt: 'Lis les observations. Choisis l’état des deux corps mystères.',
      figure: {
        kind: 'document',
        title: 'Les corps mystères',
        lines: [
          `On place chaque corps dans ${petit}, puis dans ${grand}.`,
          OBSERVATIONS[vrai]('A'),
          OBSERVATIONS[b]('B'),
        ],
      },
      answer,
      traps,
      hint: 'Compare pour chaque corps : la forme, puis le volume.',
      steps: [
        'Lis une ligne à la fois : d’abord le corps A, puis le B.',
        `Regarde A : ${INDICE_OBS[vrai]}, donc ${vrai}.`,
        `Regarde B : ${INDICE_OBS[b]}, donc ${b}.`,
        `Choisis : **${bonne}**.`,
      ],
      targetSeconds: 45,
    };
  },
};
