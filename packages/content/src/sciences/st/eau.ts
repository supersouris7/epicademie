import { choice } from '../../build.ts';
import type { Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { association, ordre } from './outils.ts';

// ——— L'eau et ses changements d'état (programme du cycle 3 : « en particulier ceux de l'eau ») ———

type Etat = 'solide' | 'liquide' | 'gazeux';
const ETATS: readonly Etat[] = ['solide', 'liquide', 'gazeux'];

/** L'eau sous ses trois états (exemples du quotidien). */
const EAU: Record<Etat, readonly string[]> = {
  solide: ['la glace d’un glaçon', 'la neige', 'la glace d’une patinoire'],
  liquide: ['l’eau d’un lac', 'l’eau du robinet', 'la pluie'],
  gazeux: [
    'la vapeur d’eau invisible dans l’air',
    'la vapeur d’eau invisible juste au-dessus d’une casserole qui bout',
  ],
};

interface Changement {
  readonly de: Etat;
  readonly vers: Etat;
  readonly situations: readonly string[];
}

const FONTE: Changement = {
  de: 'solide',
  vers: 'liquide',
  situations: ['Un glaçon posé sur la table fond', 'La neige fond au soleil'],
};
const GEL: Changement = {
  de: 'liquide',
  vers: 'solide',
  situations: ['De l’eau mise au congélateur devient de la glace', 'Une flaque gèle pendant une nuit très froide'],
};
const EBULLITION: Changement = {
  de: 'liquide',
  vers: 'gazeux',
  situations: [
    'L’eau d’une casserole qui bout se transforme en vapeur',
    'Le linge mouillé sèche au soleil : son eau s’évapore',
  ],
};
const CONDENSATION: Changement = {
  de: 'gazeux',
  vers: 'liquide',
  situations: [
    'De la vapeur d’eau touche un couvercle froid et devient des gouttes',
    'De la buée se forme sur un miroir froid : la vapeur d’eau devient des gouttelettes',
  ],
};
const CHANGEMENTS: readonly Changement[] = [FONTE, GEL, EBULLITION, CONDENSATION];

const sens = (c: Pick<Changement, 'de' | 'vers'>) => `${c.de} → ${c.vers}`;
const SANS_CHANGEMENT = 'Pas de changement d’état : l’eau reste liquide';

/** Ce qui permet de reconnaître chaque état de l'eau. */
const REPERE: Record<Etat, string> = {
  solide: 'c’est de l’eau gelée, qui garde sa forme',
  liquide: 'cette eau coule et prend la forme de son récipient',
  gazeux: 'cette eau est invisible et se répand dans l’air',
};

/** Histoires du niveau 5 : deux changements d'état qui se suivent. */
const HISTOIRES: readonly { a: Changement; b: Changement; lignes: readonly string[] }[] = [
  {
    a: FONTE,
    b: EBULLITION,
    lignes: [
      'On pose un glaçon dans une casserole.',
      'On chauffe : le glaçon devient de l’eau.',
      'On chauffe encore : l’eau bout et part dans l’air sous forme de vapeur.',
    ],
  },
  {
    a: FONTE,
    b: EBULLITION,
    lignes: [
      'De la neige tombe sur le trottoir.',
      'Le soleil la fait fondre : une flaque apparaît.',
      'Le soleil continue de chauffer : la flaque sèche, son eau part dans l’air.',
    ],
  },
  {
    a: CONDENSATION,
    b: GEL,
    lignes: [
      'De la vapeur d’eau touche un couvercle froid.',
      'Elle se transforme en gouttes d’eau.',
      'On verse ces gouttes dans un bac, puis au congélateur : elles deviennent de la glace.',
    ],
  },
  {
    a: CONDENSATION,
    b: GEL,
    lignes: [
      'Le soir, de la vapeur d’eau de l’air se dépose en gouttes sur une voiture.',
      'La nuit devient très froide.',
      'Au matin, les gouttes sont devenues de la glace.',
    ],
  },
  {
    a: GEL,
    b: FONTE,
    lignes: [
      'Une flaque d’eau gèle pendant une nuit très froide.',
      'Au matin, le soleil se lève.',
      'La glace de la flaque fond : la flaque est de nouveau liquide.',
    ],
  },
  {
    a: GEL,
    b: FONTE,
    lignes: [
      'On met un bac d’eau au congélateur : l’eau devient de la glace.',
      'On sort un glaçon et on le pose dans un verre.',
      'Plus tard, le verre contient seulement de l’eau.',
    ],
  },
  {
    a: EBULLITION,
    b: CONDENSATION,
    lignes: [
      'L’eau d’une casserole bout.',
      'Elle part sous forme de vapeur.',
      'La vapeur touche le couvercle froid : des gouttes d’eau apparaissent.',
    ],
  },
];

/** Explication d'une mauvaise direction `choisi` quand la bonne est `vrai`. */
function pourquoi(vrai: Changement, choisi: Pick<Changement, 'de' | 'vers'>): string {
  if (choisi.de === vrai.vers && choisi.vers === vrai.de)
    return `C’est le contraire ! Ici, l’eau part de l’état ${vrai.de} pour aller vers l’état ${vrai.vers}.`;
  if (choisi.de !== vrai.de) return `Ici, l’eau part de l’état ${vrai.de}, pas de l’état ${choisi.de}.`;
  return `Ici, l’eau arrive à l’état ${vrai.vers}, pas à l’état ${choisi.vers}.`;
}

const memeChangement = (a: Pick<Changement, 'de' | 'vers'>, b: Pick<Changement, 'de' | 'vers'>) =>
  a.de === b.de && a.vers === b.vers;

export const eau: Skill = {
  id: 'pcm1-eau',
  title: 'L’eau et ses changements d’état',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'L’eau a trois **états physiques** : la glace, l’eau liquide et la vapeur.',
      'Un **changement d’état** fait passer l’eau d’un état à un autre.',
      'Il est **réversible** : la glace fond, puis l’eau peut geler de nouveau.',
    ],
    source: `${PROGRAMME} : « Identifier les différents états physiques de la matière dans la nature, en particulier ceux de l’eau » ; « Observer des changements d’état physique et leur réversibilité ».`,
    sources: [PROGRAMME],
  },
  sens: [
    {
      type: 'usage',
      text: 'Faire des expériences avec l’eau aide à penser à préserver cette ressource essentielle.',
      source: PROGRAMME,
      citation:
        'en particulier l’eau, ce qui permet de les sensibiliser à la préservation de cette ressource essentielle',
    },
  ],
  generate: (rng, level) => {
    if (level === 1) {
      const vrai = rng.pick(ETATS);
      const exemple = rng.pick(EAU[vrai]);
      const { answer, traps } = choice(
        rng,
        vrai,
        ETATS.filter((e) => e !== vrai).map((e) => ({
          label: e,
          why: `${e === 'gazeux' ? 'L’eau à l’état gazeux, c’est la vapeur d’eau' : e === 'solide' ? 'L’eau à l’état solide, c’est la glace' : 'L’eau à l’état liquide, c’est l’eau qui coule'} : ce n’est pas le cas ici.`,
        })),
      );
      return {
        prompt: `Choisis l’état de l’eau ici : ${exemple}.`,
        answer,
        traps,
        hint: 'L’eau a trois visages : la glace, l’eau qui coule, la vapeur.',
        steps: [`Regarde bien l’exemple : ${exemple}.`, `Observe : ${REPERE[vrai]}.`, `Choisis l’état : **${vrai}**.`],
        targetSeconds: 15,
      };
    }
    const vrai = rng.pick(CHANGEMENTS);
    const situation = rng.pick(vrai.situations);
    if (level === 2) {
      const bonne = sens(vrai);
      const { answer, traps } = choice(
        rng,
        bonne,
        CHANGEMENTS.filter((c) => !memeChangement(c, vrai)).map((c) => ({ label: sens(c), why: pourquoi(vrai, c) })),
      );
      return {
        prompt: `${situation}. Choisis le changement d’état de l’eau.`,
        answer,
        traps,
        hint: 'Cherche l’état de l’eau au début, puis à la fin.',
        steps: [
          `Cherche l’état de l’eau au début : ${vrai.de}.`,
          `Cherche ensuite son état à la fin : ${vrai.vers}.`,
          `Choisis : **${bonne}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      if (rng.int(0, 1) === 0) {
        const options = [...ETATS];
        const d = options.indexOf(vrai.de);
        const v = options.indexOf(vrai.vers);
        return {
          prompt: `${situation}. Complète la phrase.`,
          answer: {
            kind: 'cloze',
            parts: ['L’eau passe de l’état ', ' à l’état ', '.'],
            blanks: [
              { mode: 'list', options, correct: d },
              { mode: 'list', options, correct: v },
            ],
          },
          hint: 'Quel est l’état de l’eau avant ? Et après ?',
          steps: [
            `Cherche l’état de l’eau avant : ${vrai.de}.`,
            `Cherche l’état de l’eau après : ${vrai.vers}.`,
            `Complète : de l’état **${vrai.de}** à l’état **${vrai.vers}**.`,
          ],
          targetSeconds: 25,
        };
      }
      const chauffe = rng.int(0, 1) === 0;
      const ligne = ['la glace (solide)', 'l’eau (liquide)', 'la vapeur d’eau (gaz)'];
      const juste = chauffe ? ligne : [...ligne].reverse();
      return {
        prompt: chauffe
          ? 'On chauffe longtemps un glaçon. Range les formes de l’eau dans l’ordre où on les voit.'
          : 'On refroidit longtemps de la vapeur d’eau. Range les formes de l’eau dans leur ordre d’arrivée.',
        answer: ordre(rng, juste),
        hint: chauffe
          ? 'Chauffer, c’est donner de la chaleur. Que devient la glace ?'
          : 'Refroidir, c’est le contraire de chauffer. Que devient la vapeur ?',
        steps: [
          chauffe ? 'Pense : chauffer, c’est donner de la chaleur.' : 'Pense : refroidir, c’est enlever de la chaleur.',
          chauffe ? 'Place d’abord la glace, puis l’eau liquide.' : 'Place d’abord la vapeur, puis l’eau liquide.',
          `Range ainsi : **${juste.join(' → ')}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 4) {
      // Une série de situations par énoncé : un même énoncé attend toujours les mêmes paires.
      const serie = rng.int(0, 1);
      const paires = [
        ...CHANGEMENTS.map((c) => [c.situations[serie] ?? '', sens(c)] as const),
        ['L’eau chaude d’un bain refroidit sans geler', SANS_CHANGEMENT] as const,
      ];
      return {
        prompt: `Associe chaque situation au changement d’état de l’eau (série ${serie + 1}).`,
        answer: association(rng, paires),
        hint: 'Note l’état au début et à la fin. Un cas ne change pas.',
        steps: [
          'Lis chaque situation. Cherche l’état de l’eau au début et à la fin.',
          'Observe le bain : l’eau reste liquide du début à la fin.',
          'Relie le bain à **« pas de changement d’état »**, puis chaque autre à son changement.',
        ],
        targetSeconds: 60,
      };
    }
    // Niveau 5 : histoire en deux étapes, à analyser.
    const { a, b, lignes } = rng.pick(HISTOIRES);
    const texte = (x: Changement, y: Changement) => `${sens(x)}, puis ${sens(y)}`;
    const contraire = (c: Changement) => CHANGEMENTS.find((k) => k.de === c.vers && k.vers === c.de) ?? c;
    const bonne = texte(a, b);
    const { answer, traps } = choice(rng, bonne, [
      { label: texte(b, a), why: 'Les deux changements sont dans le désordre : relis l’histoire dans l’ordre.' },
      {
        label: texte(a, contraire(b)),
        why: `Le premier changement est juste, mais le deuxième est à l’envers : l’eau passe de ${b.de} à ${b.vers}.`,
      },
      {
        label: texte(contraire(a), b),
        why: `Le premier changement est à l’envers : l’eau passe de ${a.de} à ${a.vers}.`,
      },
    ]);
    return {
      prompt: 'Lis l’histoire. Choisis les deux changements d’état de l’eau, dans l’ordre.',
      figure: { kind: 'document', title: 'Une histoire d’eau', lines: lignes },
      answer,
      traps,
      hint: 'Suis l’eau pas à pas. Note son état à chaque phrase.',
      steps: [
        `Repère le premier changement : de ${a.de} à ${a.vers}.`,
        `Repère le deuxième changement : de ${b.de} à ${b.vers}.`,
        `Range-les dans l’ordre : **${bonne}**.`,
      ],
      targetSeconds: 50,
    };
  },
};
