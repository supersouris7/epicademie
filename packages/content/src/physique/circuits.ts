import { choice, num, traps } from '../build.ts';
import { r } from '../rational.ts';
import type { Rng } from '../rng.ts';
import { association, saisie } from '../sciences/st/outils.ts';
import type { QuestionDraft, Skill } from '../types.ts';
import { referencesEnergie } from './donnees-energie.ts';
import { PROGRAMME } from './donnees-matiere.ts';

// ——— Circuits en série et en dérivation (5e) ———

const L = ['A', 'B', 'C'] as const;

const enPaires = (paires: readonly (readonly [string, string])[]) =>
  paires.map((p) => `${p[0]} → ${p[1].toLowerCase()}`).join(' ; ');

const niveau1 = (rng: Rng): QuestionDraft => {
  const serie = { bon: 'En série', pourquoi: 'Les éléments sont à la suite, sur la même boucle.' };
  const derivation = { bon: 'En dérivation', pourquoi: 'Chaque élément a sa branche entre deux mêmes points.' };
  const ouvert = { bon: 'En circuit ouvert', pourquoi: 'Une coupure empêche le courant de passer.' };
  const cas = rng.pick([
    { ...serie, texte: 'Deux lampes sont l’une à la suite de l’autre, sur une seule boucle avec la pile' },
    { ...serie, texte: 'Une pile, un moteur et une lampe se suivent sur une seule boucle' },
    { ...derivation, texte: 'Deux lampes ont chacune leur branche, entre les deux mêmes points du circuit' },
    { ...derivation, texte: 'Un moteur et une lampe sont sur deux branches séparées, entre les mêmes points' },
    { ...ouvert, texte: 'Un fil est débranché près de la pile : plus aucun courant ne passe' },
    { ...ouvert, texte: 'L’interrupteur à côté de la pile est ouvert : plus aucun courant ne passe' },
  ]);
  const { answer, traps: t } = choice(
    rng,
    cas.bon,
    ['En série', 'En dérivation', 'En circuit ouvert']
      .filter((x) => x !== cas.bon)
      .map((label) => ({
        label,
        why:
          label === 'En série'
            ? 'En série, les éléments sont à la suite les uns des autres sur une même boucle.'
            : label === 'En dérivation'
              ? 'En dérivation, il y a plusieurs branches entre les mêmes points.'
              : 'Un circuit ouvert est interrompu : ici, regarde si le courant peut passer.',
      })),
  );
  return {
    prompt: `${cas.texte}. Comment décrire ce montage ?`,
    answer,
    traps: t,
    hint: 'Compte les chemins possibles pour le courant : un seul, plusieurs, ou aucun.',
    steps: [
      'Compte les chemins possibles pour le courant.',
      `Observe le montage. ${cas.pourquoi}`,
      `Choisis : **${cas.bon.toLowerCase()}**.`,
    ],
    targetSeconds: 30,
  };
};

const DEFINITIONS: readonly { mot: string; def: string }[] = [
  { mot: 'Circuit fermé', def: 'Le courant peut circuler' },
  { mot: 'Circuit ouvert', def: 'Une interruption empêche le courant de passer' },
  { mot: 'Montage en série', def: 'Éléments à la suite, parcourus par le même courant' },
  { mot: 'Montage en dérivation', def: 'Branches annexes entre deux points du circuit' },
  { mot: 'Interrupteur', def: 'Sert à couper ou rétablir le courant' },
];

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const trois = rng.shuffle(DEFINITIONS).slice(0, 3);
    return {
      prompt: `Associe chaque mot à sa description : ${trois
        .map((d) => d.mot)
        .sort()
        .join(', ')}.`,
      answer: association(
        rng,
        trois.map((d) => [d.mot, d.def] as const),
      ),
      hint: 'Repère les mots-clés : même courant, branches, interruption, couper.',
      steps: [
        'Cherche les mots clés : courant, boucle, branches, couper.',
        'Relie chaque mot au mot clé qui lui va.',
        `Associe : **${trois.map((d) => `${d.mot.toLowerCase()} → ${d.def.toLowerCase()}`).join(' ; ')}**.`,
      ],
      targetSeconds: 50,
    };
  }
  const d = rng.pick(DEFINITIONS);
  const { answer, traps: t } = choice(
    rng,
    d.mot,
    rng
      .shuffle(DEFINITIONS.filter((x) => x.mot !== d.mot))
      .slice(0, 3)
      .map((x) => ({ label: x.mot, why: `« ${x.mot} » veut dire : ${x.def.toLowerCase()}.` })),
  );
  return {
    prompt: `Quel mot correspond à cette description : « ${d.def} » ?`,
    answer,
    traps: t,
    hint: 'Pense à ce qui change entre les quatre mots : le courant, la disposition ou la commande.',
    steps: [
      `Relis la description : « ${d.def} ».`,
      'Demande-toi si elle parle du courant, de la place des éléments ou d’une commande.',
      `Choisis : **${d.mot.toLowerCase()}**.`,
    ],
    targetSeconds: 35,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const serie = rng.int(0, 1) === 0;
  const [x, y] = rng.shuffle(L).slice(0, 2) as [string, string];
  const montage = serie
    ? `Les lampes ${x} et ${y} sont montées en série avec une pile`
    : `Les lampes ${x} et ${y} sont montées en dérivation, chacune sur sa branche, avec une pile`;
  if (rng.int(0, 1) === 0) {
    const mot = serie ? 'éteinte' : 'allumée';
    const accords = serie ? ['éteinte', 'eteinte', 'éteint', 'eteint'] : ['allumée', 'allumee', 'allumé', 'allume'];
    const { answer, traps: t } = saisie(
      [...accords, ...accords.map((a) => `elle est ${a}`)],
      [
        [
          serie ? 'allumée' : 'éteinte',
          serie
            ? 'En série, une seule boucle : retirer une lampe l’ouvre, plus rien ne passe.'
            : 'L’autre branche reste fermée : le courant continue d’y passer.',
        ],
      ],
    );
    return {
      prompt: `${montage}. On dévisse la lampe ${x}. La lampe ${y} est-elle allumée ou éteinte ? Écris le mot.`,
      answer,
      traps: t,
      hint: 'Cherche s’il reste un chemin fermé qui passe par la lampe restante.',
      steps: [
        `Suis le courant après avoir retiré la lampe ${x}.`,
        serie ? 'Vois que la seule boucle est coupée.' : `Vois que la branche de la lampe ${y} reste fermée.`,
        `Écris : **${mot}**.`,
      ],
      targetSeconds: 40,
    };
  }
  const bon = serie ? 'série' : 'dérivation';
  const { answer, traps: t } = saisie(
    serie
      ? ['série', 'en série', 'serie', 'en serie', 'montage en série', 'montage en serie']
      : [
          'dérivation',
          'en dérivation',
          'derivation',
          'en derivation',
          'parallèle',
          'en parallèle',
          'parallele',
          'en parallele',
          'montage en dérivation',
          'montage en derivation',
          'montage en parallèle',
          'montage en parallele',
        ],
    [
      [
        serie ? 'dérivation' : 'série',
        serie ? 'En dérivation, la lampe restante resterait allumée.' : 'En série, la lampe restante s’éteindrait.',
      ],
    ],
  );
  return {
    prompt: `Deux lampes ${x} et ${y} brillent avec une pile. On dévisse ${x} : ${y} ${serie ? 's’éteint' : 'reste allumée'}. Les lampes sont montées en série ou en dérivation ? Écris le mot.`,
    answer,
    traps: t,
    hint: 'Combien de chemins reste-t-il au courant pour la lampe restante ?',
    steps: [
      `Observe la lampe ${y} quand on dévisse ${x}.`,
      serie
        ? 'Retiens : si elle s’éteint, il n’y avait qu’une seule boucle.'
        : 'Retiens : si elle reste allumée, elle a sa propre branche.',
      `Écris : **${bon}**.`,
    ],
    targetSeconds: 45,
  };
};

/** Circuit : interrupteur principal K0 dans la boucle de la pile, puis deux branches en dérivation. */
export interface Reseau {
  /** Lampes de la branche 1 (en série avec K1) et de la branche 2 (en série avec K2). */
  readonly branches: readonly [readonly string[], readonly string[]];
}
/** Interrupteur (« K0 », « K1 », « K2 ») ou lettre d’une lampe retirée. */
export type Coupure = string;

/** Lampes allumées quand les interrupteurs ou lampes de `coupures` sont ouverts ou retirés (tous les autres fermés). */
export function allumees(reseau: Reseau, coupures: readonly Coupure[]): string[] {
  if (coupures.includes('K0')) return [];
  return reseau.branches.flatMap((lampes, i) =>
    coupures.includes(`K${i + 1}`) || lampes.some((l) => coupures.includes(l)) ? [] : [...lampes],
  );
}

const lignesReseau = (rs: Reseau) => [
  'La pile est reliée à l’interrupteur K0, sur la boucle principale.',
  'Après K0, le circuit se sépare en deux branches en dérivation, qui reviennent ensemble à la pile.',
  `Branche 1 : l’interrupteur K1 puis ${rs.branches[0].map((l) => `la lampe ${l}`).join(' et ')}, en série.`,
  `Branche 2 : l’interrupteur K2 puis ${rs.branches[1].map((l) => `la lampe ${l}`).join(' et ')}, en série.`,
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const cas = rng.int(0, 1);
  if (cas === 0) {
    const k = rng.pick(['K0', 'K1', 'K2'] as const);
    const eteintes = k === 'K0' ? 'Les deux lampes' : k === 'K1' ? 'La lampe A seule' : 'La lampe B seule';
    const { answer, traps: t } = choice(
      rng,
      eteintes,
      ['Les deux lampes', 'La lampe A seule', 'La lampe B seule', 'Aucune lampe']
        .filter((x) => x !== eteintes)
        .map((label) => ({
          label,
          why:
            k === 'K0'
              ? 'K0 est sur la boucle principale : il commande toutes les branches.'
              : `${k} est sur une seule branche : il ne commande que la lampe de cette branche.`,
        })),
    );
    return {
      prompt: `Tous les interrupteurs sont fermés, puis on ouvre ${k}. Quelles lampes s’éteignent ?`,
      figure: {
        kind: 'document',
        title: 'Montage (situation inventée)',
        lines: lignesReseau({ branches: [['A'], ['B']] }),
      },
      answer,
      traps: t,
      hint: 'Regarde si l’interrupteur est avant la séparation ou dans une seule branche.',
      steps: [
        `Cherche où se trouve ${k} sur le montage.`,
        k === 'K0'
          ? 'Vois que K0 coupe la boucle principale, donc les deux branches.'
          : `Vois que ${k} coupe seulement sa branche.`,
        `Choisis : **${eteintes.toLowerCase()}**.`,
      ],
      targetSeconds: 60,
    };
  }
  const cinq = [
    ['On dévisse une lampe, l’autre s’éteint', 'Lampes en série'],
    ['On dévisse une lampe, l’autre reste allumée', 'Lampes en dérivation'],
    ['On ouvre l’interrupteur avant les branches', 'Toutes les lampes s’éteignent'],
    ['On ouvre l’interrupteur d’une branche', 'Seule cette branche s’éteint'],
    ['Un fil seul relie les bornes de la pile', 'Court-circuit dangereux'],
  ] as const;
  return {
    prompt: 'Associe chacune des cinq observations à ce qu’il faut en conclure.',
    answer: association(rng, cinq),
    hint: 'Commence par la situation dangereuse, puis cherche s’il reste un chemin fermé.',
    steps: [
      'Cherche pour chaque observation le chemin qui reste au courant.',
      `Associe d’abord : **${enPaires(cinq.slice(0, 2))}**.`,
      `Termine avec : **${enPaires(cinq.slice(2))}**.`,
    ],
    targetSeconds: 80,
  };
};

const RESEAUX: readonly Reseau[] = [
  { branches: [['A'], ['B', 'C']] },
  { branches: [['A', 'B'], ['C']] },
  { branches: [['B'], ['A', 'C']] },
];

const niveau5 = (rng: Rng): QuestionDraft => {
  const rs = rng.pick(RESEAUX);
  const lampes = rs.branches.flat();
  const coupure: Coupure = rng.pick(['K0', 'K1', 'K2', ...lampes]);
  const restent = allumees(rs, [coupure]);
  const action = coupure.startsWith('K') ? `on ouvre l’interrupteur ${coupure}` : `on dévisse la lampe ${coupure}`;
  const figure = { kind: 'document' as const, title: 'Montage (situation inventée)', lines: lignesReseau(rs) };
  const explication = `Retiens les lampes encore sur un chemin fermé : ${restent.length ? [...restent].sort().join(', ') : 'aucune'}.`;
  if (rng.int(0, 1) === 0) {
    const nombre = restent.length;
    return {
      prompt: `Tout est fermé et vissé, puis ${action}. Combien de lampes restent allumées ?`,
      figure,
      answer: num(nombre),
      traps: traps(r(nombre), [
        [3, 'Au moins une branche est coupée : toutes les lampes ne restent pas allumées.'],
        [2, 'Suis chaque branche : une lampe en série avec la coupure s’éteint.'],
        [1, 'Suis chaque branche lampe par lampe : compte toutes celles qui restent sur un chemin fermé.'],
        [0, 'Au moins une branche reste fermée.'],
      ]),
      hint: 'Pour chaque lampe, cherche un chemin fermé depuis la pile jusqu’à elle.',
      steps: [
        `Repère la coupure : ${coupure}.`,
        'Suis chaque branche depuis la pile jusqu’à son retour.',
        explication,
        `Écris : **${nombre}**.`,
      ],
      targetSeconds: 100,
    };
  }
  const libelle = (ls: readonly string[]) =>
    ls.length ? `${ls.length === 1 ? 'Lampe' : 'Lampes'} ${[...ls].sort().join(', ')}` : 'Aucune lampe';
  const autres = [[], ['A'], ['B'], ['C'], ['A', 'B'], ['A', 'C'], ['B', 'C'], ['A', 'B', 'C']]
    .map(libelle)
    .filter((x) => x !== libelle(restent));
  const { answer, traps: t } = choice(
    rng,
    libelle(restent),
    rng
      .shuffle(autres)
      .slice(0, 3)
      .map((label) => ({
        label,
        why: 'Suis chaque branche : une coupure éteint toutes les lampes en série avec elle.',
      })),
  );
  return {
    prompt: `Tout est fermé et vissé, puis ${action}. Quelles lampes restent allumées ?`,
    figure,
    answer,
    traps: t,
    hint: 'Pour chaque lampe, cherche un chemin fermé depuis la pile jusqu’à elle.',
    steps: [
      `Repère la coupure : ${coupure}.`,
      'Suis chaque branche depuis la pile jusqu’à son retour.',
      explication,
      `Choisis : **${libelle(restent)}**.`,
    ],
    targetSeconds: 100,
  };
};

export const circuitsSerieDerivation: Skill = {
  id: 'p5-circuits-serie-derivation',
  title: 'Circuits en série et en dérivation',
  levels: 5,
  version: 2,
  advice: 'brouillon',
  lesson: {
    memo: [
      'Le courant circule dans un **circuit fermé**, pas dans un **circuit ouvert**, par exemple avec un fil débranché.',
      '**En série**, tout est sur une seule boucle ; **en dérivation**, chaque lampe a sa branche.',
      'Ne relie jamais les bornes d’une pile par un fil seul : ce **court-circuit** chauffe dangereusement.',
    ],
    ...referencesEnergie(
      'dipoles',
      'circuits-5e',
      'securite',
      'circuit',
      'circuit-ouvert',
      'circuit-ferme',
      'interrupteur',
      'serie',
      'parallele',
      'derivation',
      'court-circuit',
      'generateur',
    ),
  },
  sens: [
    {
      type: 'usage',
      text: 'Les lois de l’électricité expliquent des règles de sécurité à respecter.',
      source: PROGRAMME,
      citation: 'Mettre en relation les lois de l’électricité et les règles de sécurité dans ce domaine.',
    },
  ],
  generate: (rng, level) => ([niveau1, niveau2, niveau3, niveau4, niveau5][level - 1] ?? niveau1)(rng),
};
