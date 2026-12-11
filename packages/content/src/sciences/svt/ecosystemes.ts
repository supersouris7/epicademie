import type { Skill } from '../../types.ts';
import { maj } from '../st/outils.ts';
import { PROGRAMME } from './donnees.ts';
import { generer, surDocument, type Modele } from './nutrition-kit.ts';
import { associer, choisir, completer, ecrire, ranger } from './nutrition5-kit.ts';

// ——— Écosystèmes : milieu et êtres vivants, relations alimentaires et autres interactions ———

const NIVEAU1: readonly Modele[] = [
  choisir(
    'Qu’est-ce qu’un écosystème ?',
    'Des êtres vivants et le milieu dans lequel ils vivent',
    [
      [
        'Un seul animal et sa nourriture préférée',
        'Un écosystème réunit une communauté d’êtres vivants et leur milieu.',
      ],
      ['Des roches sans aucun être vivant', 'Sans communauté d’êtres vivants, on ne parle pas d’écosystème.'],
    ],
    'Pense à une mare : qu’y trouve-t-on ?',
    ['Imagine une mare : repère l’eau et les êtres vivants.', 'Cherche la proposition qui réunit les deux.'],
  ),
  choisir(
    'Dans une chaîne alimentaire, qui se trouve au début ?',
    'Un végétal',
    [
      ['Un carnivore', 'Le carnivore mange d’autres animaux : il vient plus loin dans la chaîne.'],
      ['Un animal mangeur d’herbe', 'Il doit d’abord trouver de l’herbe : elle vient avant lui.'],
    ],
    'Cherche l’être vivant qui fabrique sa propre matière.',
    [
      'Cherche celui qui n’a pas besoin de manger d’autres êtres vivants.',
      'Rappelle-toi : il fabrique sa propre matière à la lumière.',
    ],
  ),
  choisir(
    'Comment appelle-t-on un animal qui capture d’autres animaux pour s’en nourrir ?',
    'Un prédateur',
    [
      ['Un parasite', 'Un parasite vit fixé sur un hôte, il ne le capture pas.'],
      ['Un décomposeur', 'Un décomposeur dégrade la matière morte, il ne capture pas de proies.'],
    ],
    'La fouine en est un exemple.',
    ['Repère les deux actions : capturer, puis manger.', 'Distingue-le du parasite, qui reste fixé sur son hôte.'],
  ),
  choisir(
    'Dans un écosystème, les êtres vivants et le milieu sont-ils reliés ?',
    'Oui, ils sont en interaction constante',
    [
      ['Non, chaque élément vit isolé', 'Les composants d’un écosystème agissent les uns sur les autres.'],
      ['Seulement un jour par an', 'Les interactions sont constantes.'],
    ],
    'Pense aux besoins d’un animal : nourriture, abri, eau.',
    [
      'Pense aux besoins d’un animal : nourriture, eau, abri.',
      'Remarque qu’il les trouve chez les autres et dans le milieu.',
    ],
  ),
];

const NIVEAU2: readonly Modele[] = [
  choisir(
    'Que désigne le mot « biotope » ?',
    'Le milieu, avec ses conditions physiques et chimiques',
    [
      ['L’ensemble des êtres vivants liés entre eux', 'Cela correspond à la biocénose.'],
      ['Une seule espèce animale', 'Le biotope est un lieu, pas une espèce.'],
      ['La suite des repas des êtres vivants', 'Cela correspond à une chaîne alimentaire.'],
    ],
    'Ce mot parle-t-il d’un lieu ou des êtres vivants ?',
    ['Sépare le lieu de vie et les êtres vivants.', 'Cherche la proposition qui décrit le lieu et ses conditions.'],
  ),
  choisir(
    'Que désigne le mot « biocénose » ?',
    'Les êtres vivants d’un même milieu, liés les uns aux autres',
    [
      ['Le sol et l’eau d’un milieu', 'Ce sont des éléments du biotope.'],
      ['Le climat d’une région', 'Le climat fait partie des conditions du milieu.'],
      ['Un seul animal dans un terrier', 'La biocénose est un ensemble d’êtres vivants.'],
    ],
    'Il s’agit des vivants, pas du milieu.',
    ['Sépare le lieu de vie et les êtres vivants.', 'Cherche la proposition qui parle des vivants et de leurs liens.'],
  ),
  choisir(
    'Une tique se fixe sur un chien et vit à ses dépens. Comment appelle-t-on cette tique ?',
    'Un parasite',
    [
      ['Un prédateur', 'Un prédateur capture sa proie pour la manger, il ne vit pas fixé sur elle.'],
      ['Un végétal chlorophyllien', 'La tique est un animal.'],
      ['Un décomposeur', 'Un décomposeur vit de matières mortes, pas d’un hôte vivant.'],
    ],
    'Elle vit au détriment de son hôte.',
    ['Observe la tique : elle reste fixée sur le chien.', 'Remarque qu’elle vit à ses dépens, sans le chasser.'],
  ),
  choisir(
    'Qu’est-ce qu’une symbiose ?',
    'Une association durable profitable à chacun des partenaires',
    [
      ['Une association qui nuit à l’un des deux', 'C’est le cas du parasitisme.'],
      ['Un animal qui en capture un autre', 'C’est de la prédation.'],
      ['Deux espèces qui vivent sans aucun contact', 'La symbiose est une association entre êtres vivants.'],
    ],
    'Chacun y gagne quelque chose.',
    ['Cherche une association entre êtres vivants qui dure.', 'Vérifie que chaque partenaire y gagne.'],
  ),
  associer(
    'Associe chaque mot à sa définition',
    [
      ['Le biotope', 'le milieu et ses conditions'],
      ['La biocénose', 'les êtres vivants liés entre eux'],
      ['La chaîne alimentaire', 'une suite d’êtres vivants où chacun se nourrit du précédent'],
    ],
    'Sépare le milieu, les vivants et les repas.',
    ['Sépare d’abord le milieu et les êtres vivants.', 'Puis cherche le mot qui parle de nourriture.'],
  ),
];

const NIVEAU3: readonly Modele[] = [
  ranger(
    'Dans cette prairie imaginée, le criquet mange de l’herbe, la grenouille mange le criquet et la couleuvre mange la grenouille. Range la chaîne alimentaire.',
    ['L’herbe', 'Le criquet', 'La grenouille', 'La couleuvre'],
    'Commence par le végétal.',
    ['Commence par le végétal, au début de la chaîne.', 'Cherche ensuite qui le mange, et continue ainsi.'],
  ),
  ranger(
    'Dans cette mare imaginée, une larve mange une algue, un petit poisson mange la larve et un héron mange le poisson. Range la chaîne alimentaire.',
    ['L’algue', 'La larve', 'Le petit poisson', 'Le héron'],
    'Commence par celui qui ne mange personne ici.',
    ['Commence par le végétal, au début de la chaîne.', 'Cherche ensuite qui le mange, et continue ainsi.'],
  ),
  completer(
    'Complète avec les mots du chapitre.',
    ['Un écosystème réunit le milieu, appelé ', ', et les êtres vivants, qui forment la ', '.'],
    [['biotope'], ['biocénose', 'biocenose']],
    'Les deux mots commencent par « bio ».',
    ['Repère le premier trou : il désigne le milieu.', 'Repère le second : il désigne les êtres vivants.'],
  ),
  ecrire(
    'Écris l’adjectif savant qui qualifie un animal, comme le criquet, qui mange des végétaux.',
    ['phytophage', 'un phytophage', 'herbivore', 'un herbivore'],
    [
      ['prédateur', 'Un prédateur se nourrit d’animaux qu’il capture.'],
      ['parasite', 'Un parasite vit fixé sur un hôte à son détriment.'],
    ],
    'Pense aux mots savants qui disent ce qu’un animal mange.',
    ['Repère ce que mange le criquet : des végétaux.', 'Cherche l’adjectif savant qui dit « mangeur de plantes ».'],
  ),
];

const NIVEAU4: readonly Modele[] = [
  ecrire(
    'Écris le mot qui désigne un être vivant incapable de fabriquer sa matière à partir de matières minérales et qui utilise la matière d’autres êtres vivants.',
    ['hétérotrophe', 'heterotrophe', 'un hétérotrophe', 'un heterotrophe'],
    [
      ['autotrophe', 'Un autotrophe fabrique sa matière à partir de matières minérales.'],
      ['phytophage', 'Phytophage précise seulement un régime à base de végétaux.'],
    ],
    'C’est le contraire d’« autotrophe ».',
    ['Cherche le contraire d’un être autotrophe.', 'Pense à un animal : il utilise la matière d’autres êtres vivants.'],
  ),
  choisir(
    'Prairie imaginée : les campagnols mangent l’herbe et sont la seule nourriture des renards. Des personnes détruisent presque toute l’herbe. Rien d’autre ne change. Quel risque y a-t-il pour les renards ?',
    'Ils risquent d’être moins nombreux, car leurs proies manqueront de nourriture',
    [
      [
        'Ils vont être plus nombreux, car l’herbe ne les gênera plus',
        'Les campagnols ont moins à manger : les renards risquent donc d’avoir moins de proies.',
      ],
      [
        'Aucun risque, car les renards ne mangent pas d’herbe',
        'L’effet est indirect : sans herbe, les campagnols dont les renards se nourrissent sont menacés.',
      ],
      [
        'Aucun risque, car chaque être vivant est indépendant des autres',
        'Dans une chaîne alimentaire, chacun dépend de celui qu’il mange.',
      ],
    ],
    'Suis la chaîne : de quoi se nourrissent les proies des renards ?',
    [
      'Suis la chaîne : herbe, campagnols, puis renards.',
      'Demande-toi ce que mangent les campagnols sans herbe, puis les renards.',
    ],
  ),
  associer(
    'Associe chaque relation à sa description',
    [
      ['Prédation', 'un animal en capture un autre et le mange'],
      ['Parasitisme', 'un organisme vit au détriment de son hôte'],
      ['Symbiose', 'une association durable profite à chacun'],
      ['Décomposition', 'des matières mortes sont dégradées par des organismes'],
      ['Consommation de végétaux', 'un phytophage mange des plantes'],
    ],
    'Repère qui profite et qui est lésé.',
    ['Repère pour chaque relation qui profite et qui subit.', 'Distingue la matière morte des êtres vivants.'],
  ),
  ecrire(
    'Dans le sol, certains êtres vivants dégradent la matière morte et rejettent du dioxyde de carbone. Écris leur nom général.',
    [
      'décomposeurs',
      'les décomposeurs',
      'des décomposeurs',
      'décomposeur',
      'un décomposeur',
      'decomposeurs',
      'les decomposeurs',
      'des decomposeurs',
    ],
    [
      ['prédateurs', 'Un prédateur capture des animaux vivants.'],
      ['parasites', 'Un parasite vit au détriment d’un hôte vivant.'],
    ],
    'Leur nom décrit leur action sur la matière morte.',
    ['Repère l’action décrite : dégrader la matière morte.', 'Cherche un nom formé sur cette action.'],
  ),
];

const prairie = (rng: Parameters<Modele>[0]) => {
  const rongeur = rng.pick(['les campagnols', 'les lapins']);
  const chasseur = rng.pick(['les renards', 'les fouines']);
  return {
    rongeur,
    chasseur,
    lines: [
      'Prairie imaginée.',
      `${maj(rongeur)} mangent de l’herbe ; ${chasseur} mangent ${rongeur}.`,
      'Cette année, un piégeage retire presque tous ces prédateurs. Rien d’autre ne change.',
    ],
    recit: `Prairie : ${rongeur} mangent l’herbe, ${chasseur} les mangent, puis presque ${chasseur === 'les fouines' ? 'toutes' : 'tous'} ${chasseur} sont ${chasseur === 'les fouines' ? 'retirées' : 'retirés'}.`,
  };
};

const NIVEAU5: readonly Modele[] = [
  (rng) => {
    const p = prairie(rng);
    return surDocument(
      'Étude d’une prairie',
      p.lines,
      choisir(
        `${p.recit} Quelle conséquence attendre d’abord ?`,
        `Les populations de ${p.rongeur.replace('les ', '')} risquent d’augmenter`,
        [
          [
            `Les populations de ${p.rongeur.replace('les ', '')} vont forcément disparaître`,
            'On retire leurs prédateurs : rien n’indique qu’ils disparaissent.',
          ],
          ['L’herbe va forcément pousser davantage', 'Avec plus de mangeurs d’herbe, on attend plutôt l’inverse.'],
          [
            'Rien ne peut changer, car les êtres vivants sont indépendants',
            'Les composants d’un écosystème sont en interaction.',
          ],
        ],
        'Qui n’est plus mangé ?',
        ['Repère qui est retiré : les prédateurs.', 'Demande-toi qui n’est plus mangé.'],
      )(rng),
    );
  },
  (rng) => {
    const p = prairie(rng);
    return surDocument(
      'Étude d’une prairie',
      p.lines,
      choisir(
        `${p.recit} Quelle activité humaine modifie ici l’écosystème ?`,
        'Le piégeage des prédateurs',
        [
          ['La pousse de l’herbe', 'La pousse de l’herbe n’est pas une activité humaine.'],
          [`Le repas des ${p.chasseur.replace('les ', '')}`, 'C’est une relation naturelle entre êtres vivants.'],
          ['Aucune', 'Le document décrit bien une intervention humaine.'],
        ],
        'Repère ce qui est fait par des personnes.',
        [
          'Lis le document et cherche ce que font des personnes.',
          'Écarte ce qui arrive naturellement entre êtres vivants.',
        ],
      )(rng),
    );
  },
  (rng) => {
    const p = prairie(rng);
    return surDocument(
      'Étude d’une prairie',
      p.lines,
      ranger(
        `${p.recit} Avant le piégeage, range la chaîne alimentaire.`,
        ['L’herbe', maj(p.rongeur), maj(p.chasseur)],
        'Pars du végétal.',
        ['Pars du végétal : l’herbe.', 'Cherche qui mange l’herbe, puis qui mange cet animal.'],
      )(rng),
    );
  },
];

export const ecosystemes: Skill = {
  id: 'v5-ecosystemes',
  title: 'Les écosystèmes',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Un **écosystème** réunit un milieu, le **biotope**, et des êtres vivants liés entre eux, la **biocénose**.',
      'Dans une **chaîne alimentaire**, chacun mange le précédent, à partir d’un végétal ; les animaux sont **hétérotrophes** : ils utilisent la matière d’autres êtres vivants ; les **décomposeurs** dégradent la matière morte.',
      'Un **prédateur** chasse, un **parasite** nuit à son hôte, une **symbiose** profite à chacun ; une activité humaine peut modifier l’ensemble.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « Expliquer comment une activité humaine peut modifier l’organisation et le fonctionnement des écosystèmes ».`,
    sources: [
      PROGRAMME,
      'academie-ecosysteme',
      'academie-biocenose',
      'academie-biotope',
      'academie-chaine',
      'cnrtl-chaine-alimentaire',
      'academie-predateur',
      'academie-parasite',
      'academie-phytophage',
      'cnrtl-herbivore',
      'cnrtl-phyto',
      'academie-heterotrophe',
      'cnrtl-symbiose',
    ],
  },
  sens: [
    {
      type: 'savais-tu',
      text: 'Dans un écosystème, les êtres vivants et leur milieu agissent sans cesse les uns sur les autres.',
      source: 'academie-ecosysteme',
      citation: "Les composants d'un écosystème sont en interaction constante.",
    },
  ],
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
