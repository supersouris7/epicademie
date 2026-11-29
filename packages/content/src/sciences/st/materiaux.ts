import { choice } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { AnswerSpec, QuestionDraft, Skill, Trap } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { association, maj, saisie } from './outils.ts';

// ——— Propriétés des matériaux : origine et passage de la lumière (programme du cycle 3, cours moyen) ———

interface Materiau {
  readonly nom: string;
  readonly origine: string;
  readonly naturel: boolean;
}

/** Origines reprises des définitions citées dans `donnees.ts`. */
const MATERIAUX: readonly Materiau[] = [
  { nom: 'le bois d’un arbre', origine: 'c’est la matière du tronc et des branches d’un arbre', naturel: true },
  { nom: 'le sable de la plage', origine: 'ce sont de petits morceaux venus de roches', naturel: true },
  { nom: 'l’argile du sol', origine: 'c’est une terre, appelée aussi terre glaise', naturel: true },
  { nom: 'le coton sur la plante', origine: 'c’est un duvet autour des graines du cotonnier', naturel: true },
  { nom: 'la laine sur le mouton', origine: 'ce sont les poils doux de certains animaux', naturel: true },
  { nom: 'la pierre dans le sol', origine: 'c’est une matière solide qu’on trouve dans le sol', naturel: true },
  { nom: 'le verre d’une bouteille', origine: 'on fait fondre du sable avec un autre produit', naturel: false },
  { nom: 'la brique d’un mur', origine: 'c’est de l’argile moulée, séchée puis cuite au four', naturel: false },
  { nom: 'l’acier d’une clé', origine: 'on le fabrique avec du fer et du carbone', naturel: false },
  { nom: 'le papier d’un cahier', origine: 'on sèche une pâte faite de fibres', naturel: false },
  { nom: 'le nylon d’un fil', origine: 'c’est une matière synthétique, donc fabriquée', naturel: false },
];

const NATUREL = 'directement disponible dans la nature';
const TRANSFORME = 'fabriqué ou transformé par l’être humain';
const categorie = (m: Materiau) => (m.naturel ? NATUREL : TRANSFORME);
const pourquoiMateriau = (m: Materiau) => `${maj(m.nom)} : ${m.origine}. Ce matériau est ${categorie(m)}.`;

type Optique = 'transparent' | 'translucide' | 'opaque';
const OPTIQUES: readonly Optique[] = ['transparent', 'translucide', 'opaque'];

const OBSERVE: Record<Optique, string> = {
  transparent: 'La lumière passe et tu vois nettement à travers.',
  translucide: 'La lumière passe, mais tu vois flou à travers.',
  opaque: 'La lumière ne passe pas, tu ne vois rien à travers.',
};

const OBJETS: Record<Optique, readonly string[]> = {
  transparent: [
    'une vitre lisse et bien propre',
    'de l’eau claire dans un bocal',
    'une bouteille en verre lisse et vide',
  ],
  translucide: ['un carreau en verre dépoli', 'une feuille de papier huilé', 'une tasse en porcelaine très fine'],
  opaque: ['une planche de bois', 'un mur de briques', 'une plaque d’acier', 'un gros caillou'],
};

const ACCEPTE: Record<Optique, readonly string[]> = {
  transparent: ['transparent', 'transparente'],
  translucide: ['translucide'],
  opaque: ['opaque'],
};

const pourquoiOptique = (choisi: Optique, vrai: Optique) =>
  `« ${maj(choisi)} » veut dire : ${OBSERVE[choisi].toLowerCase()} Ici : ${OBSERVE[vrai].toLowerCase()}`;

const niveau1 = (rng: Rng): QuestionDraft => {
  const naturel = rng.int(0, 1) === 0;
  const bon = rng.pick(MATERIAUX.filter((m) => m.naturel === naturel));
  const autres = rng.shuffle(MATERIAUX.filter((m) => m.naturel !== naturel)).slice(0, 2);
  const { answer, traps } = choice(
    rng,
    bon.nom,
    autres.map((m) => ({ label: m.nom, why: pourquoiMateriau(m) })),
  );
  return {
    prompt: `Choisis le matériau ${naturel ? NATUREL : TRANSFORME}.`,
    answer,
    traps,
    hint: 'Demande-toi : peut-on le trouver tel quel dans la nature, ou faut-il le fabriquer ?',
    steps: [
      'Demande-toi d’où vient chaque matériau.',
      `Observe ${bon.nom} : ${bon.origine}.`,
      bon.naturel ? 'Retiens : personne n’a dû le fabriquer.' : 'Retiens : des personnes ont dû le fabriquer.',
      `Choisis **${bon.nom}**.`,
    ],
    targetSeconds: 20,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  const objets = OPTIQUES.map((o) => ({ o, nom: rng.pick(OBJETS[o]) }));
  if (rng.int(0, 1) === 0) {
    return {
      prompt: `Associe chaque objet au bon mot : ${objets.map((x) => x.nom).join(' ; ')}.`,
      answer: association(
        rng,
        objets.map((x) => [x.nom, x.o] as const),
      ),
      hint: 'Pour chaque objet : la lumière passe-t-elle ? Voit-on nettement à travers ?',
      steps: [
        'Regarde chaque objet : la lumière passe-t-elle ?',
        'Puis demande-toi : voit-on nettement à travers ?',
        'Rappelle-toi : transparent, on voit net ; translucide, c’est flou ; opaque, rien ne passe.',
        `Associe : **${objets.map((x) => `${x.nom} → ${x.o}`).join(' ; ')}**.`,
      ],
      targetSeconds: 40,
    };
  }
  const cible = rng.pick(OPTIQUES);
  const bon = rng.pick(OBJETS[cible]);
  const autres = rng.shuffle(OPTIQUES.filter((o) => o !== cible).flatMap((o) => OBJETS[o].map((nom) => ({ o, nom }))));
  // Une proposition par catégorie fausse, puis une troisième au hasard.
  const un = OPTIQUES.filter((o) => o !== cible).flatMap((o) => autres.filter((x) => x.o === o).slice(0, 1));
  const trois = [...un, ...autres.filter((x) => !un.includes(x)).slice(0, 1)];
  const { answer, traps } = choice(
    rng,
    bon,
    trois.map((x) => ({ label: x.nom, why: `${maj(x.nom)} : objet ${x.o}. ${OBSERVE[x.o]}` })),
  );
  return {
    prompt: `Choisis l’objet ${cible}.`,
    answer,
    traps,
    hint: 'Imagine une lampe derrière chaque objet. Que vois-tu devant ?',
    steps: [
      'Imagine une lampe derrière chaque objet.',
      `Rappelle-toi ce que fait un objet ${cible}. ${OBSERVE[cible]}`,
      `Choisis **${bon}**.`,
    ],
    targetSeconds: 30,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const vrai = rng.pick(OPTIQUES);
    const objet = rng.pick(OBJETS[vrai]);
    const { answer, traps } = saisie(
      ACCEPTE[vrai],
      OPTIQUES.filter((o) => o !== vrai).map((o) => [o, pourquoiOptique(o, vrai)] as const),
    );
    return {
      prompt: `Tu observes ${objet}. ${OBSERVE[vrai]} Écris le mot : transparent, translucide ou opaque.`,
      answer,
      traps,
      hint: 'Pense à la lumière. Puis demande-toi si l’image est nette.',
      steps: [
        'Regarde si la lumière passe, puis si l’image est nette.',
        `Observe bien. ${OBSERVE[vrai]}`,
        `Écris **${vrai}**.`,
      ],
      targetSeconds: 30,
    };
  }
  const a = rng.pick(MATERIAUX.filter((m) => m.naturel));
  const b = rng.pick(MATERIAUX.filter((m) => !m.naturel));
  const [x, y] = rng.int(0, 1) === 0 ? [a, b] : [b, a];
  const options = [NATUREL, TRANSFORME];
  return {
    prompt: `Choisis la bonne fin pour ${x.nom}, puis pour ${y.nom}.`,
    answer: {
      kind: 'cloze',
      parts: [`${maj(x.nom)} : ce matériau est `, `. ${maj(y.nom)} : ce matériau est `, '.'],
      blanks: [x, y].map((m) => ({ mode: 'list' as const, options, correct: m.naturel ? 0 : 1 })),
    },
    hint: 'Pour chacun, demande-toi si quelqu’un a dû le fabriquer.',
    steps: [
      'Demande-toi, pour chacun : faut-il le fabriquer ?',
      `Regarde le premier : ${x.origine}.`,
      `Regarde le second : ${y.origine}.`,
      `Choisis : **${categorie(x)}**, puis **${categorie(y)}**.`,
    ],
    targetSeconds: 40,
  };
};

/** Paires d'une association, avec le résumé court donné à la fin de l'explication. */
const FABRICATIONS: readonly (readonly [string, string, string])[] = [
  ['le verre', 'du sable fondu avec un autre produit', 'sable fondu'],
  ['la brique', 'de l’argile moulée, séchée puis cuite au four', 'argile cuite'],
  ['l’acier', 'un alliage de fer et de carbone', 'fer et carbone'],
  ['le papier', 'une pâte de fibres, étalée puis séchée', 'pâte séchée'],
  ['le nylon', 'une matière synthétique', 'synthétique'],
];

const NATURES: readonly (readonly [string, string, string])[] = [
  ['le bois', 'la matière du tronc et des branches d’un arbre', 'tronc'],
  ['le sable', 'de petits morceaux venus de roches', 'roches'],
  ['le coton', 'un duvet autour des graines d’une plante', 'graines'],
  ['la laine', 'les poils doux de certains animaux', 'poils'],
  ['l’argile', 'une terre appelée aussi terre glaise', 'glaise'],
];

/** Pièges d'origine : une matière naturelle peut devenir un matériau transformé. */
const ORIGINES: readonly { scene: string; naturel: boolean; indice: string; why: string }[] = [
  {
    scene: 'La brique vient de l’argile du sol, qu’on a moulée puis cuite au four.',
    naturel: false,
    indice: 'Repère les gestes : on a moulé, puis cuit l’argile.',
    why: 'L’argile est naturelle, mais la brique a été moulée et cuite : elle est transformée.',
  },
  {
    scene: 'Le verre est obtenu en faisant fondre du sable avec un autre produit.',
    naturel: false,
    indice: 'Repère le geste : on a fait fondre le sable.',
    why: 'Le sable est naturel, mais le verre a été fabriqué en le faisant fondre.',
  },
  {
    scene: 'Le papier est fait avec des fibres réduites en pâte, étalée puis séchée.',
    naturel: false,
    indice: 'Repère les gestes : on a fait une pâte, puis on l’a séchée.',
    why: 'Les fibres peuvent venir de plantes, mais le papier a été fabriqué.',
  },
  {
    scene: 'On ramasse un galet au bord de la rivière et on ne le change pas.',
    naturel: true,
    indice: 'Observe : le galet est ramassé, puis il reste comme avant.',
    why: 'Le galet est pris tel quel dans la nature : personne ne l’a transformé.',
  },
  {
    scene: 'On prend une poignée de sable sur la plage, sans rien lui faire.',
    naturel: true,
    indice: 'Observe : personne ne change ce sable.',
    why: 'Le sable est pris tel quel dans la nature : il n’est pas transformé.',
  },
];

const MOT_NATUREL = ['naturel', 'naturelle', 'un matériau naturel', 'matériau naturel'];
const MOT_TRANSFORME = [
  'transformé',
  'transformée',
  'transforme',
  'transformee',
  'un matériau transformé',
  'matériau transformé',
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const choix = rng.int(0, 2);
  if (choix < 2) {
    const naturel = choix === 0;
    const paires = naturel ? NATURES : FABRICATIONS;
    return {
      prompt: naturel
        ? 'Associe chaque matière naturelle à ce qu’elle est.'
        : 'Associe chaque matériau fabriqué à ce qui le compose ou à la façon de l’obtenir.',
      answer: association(
        rng,
        paires.map(([a, b]) => [a, b] as const),
      ),
      hint: 'Commence par ceux dont tu es sûr. Puis termine avec les autres.',
      steps: [
        'Commence par les matières que tu connais bien.',
        naturel
          ? 'Pense à la nature : d’où vient chaque matière ?'
          : 'Pense à la fabrication : que fait-on pour chaque matériau ?',
        `Associe : **${paires.map(([a, , court]) => `${a} → ${court}`).join(' ; ')}**.`,
      ],
      targetSeconds: 70,
    };
  }
  const cas = rng.pick(ORIGINES);
  const { answer, traps } = saisie(cas.naturel ? MOT_NATUREL : MOT_TRANSFORME, [
    [cas.naturel ? 'transformé' : 'naturel', cas.why],
    [cas.naturel ? 'fabriqué' : 'brut', cas.why],
  ]);
  return {
    prompt: `${cas.scene} Ce matériau est-il naturel ou transformé ? Écris un seul de ces deux mots.`,
    answer,
    traps,
    hint: 'Regarde ce que l’être humain a fait à la matière.',
    steps: [
      'Demande-toi : quelqu’un a-t-il changé la matière ?',
      cas.indice,
      `Écris **${cas.naturel ? 'naturel' : 'transformé'}**.`,
    ],
    targetSeconds: 40,
  };
};

interface Echantillon {
  readonly nom: string;
  readonly origine: 'naturel' | 'transformé';
  readonly optique: Optique;
}

/** Un échantillon par case de tri : chaque case n'en reçoit qu'un. */
const CASES: readonly (readonly Echantillon[])[] = [
  [
    { nom: 'un galet de rivière', origine: 'naturel', optique: 'opaque' },
    { nom: 'un morceau de tronc d’arbre', origine: 'naturel', optique: 'opaque' },
  ],
  [
    { nom: 'une brique', origine: 'transformé', optique: 'opaque' },
    { nom: 'une plaque d’acier', origine: 'transformé', optique: 'opaque' },
  ],
  [{ nom: 'une vitre en verre lisse', origine: 'transformé', optique: 'transparent' }],
  [{ nom: 'un carreau en verre dépoli', origine: 'transformé', optique: 'translucide' }],
];

const niveau5 = (rng: Rng): QuestionDraft => {
  const lot = rng.shuffle(CASES.map((c) => rng.pick(c)));
  const cible = rng.pick(lot);
  const lettres = ['A', 'B', 'C', 'D'];
  const label = (i: number) => `Échantillon ${lettres[i]}`;
  const rang = lot.indexOf(cible);
  const bon = label(rang);
  // Propositions rangées A, B, C, D : la position de la bonne réponse suit le tirage des échantillons.
  const answer: AnswerSpec = { kind: 'choice', options: lot.map((_, i) => label(i)), correct: rang };
  const traps: Trap[] = lot.flatMap((e, i) =>
    i === rang
      ? []
      : [
          {
            option: i,
            why: `L’échantillon ${lettres[i]} est ${e.nom} : matériau ${e.origine} et ${e.optique}. Il ne va pas dans ce bac.`,
          },
        ],
  );
  return {
    prompt: `Mission tri ! Quel échantillon va dans le bac « matériau ${cible.origine} et ${cible.optique} » ?`,
    figure: {
      kind: 'document',
      title: 'Les quatre échantillons',
      lines: lot.map((e, i) => `${label(i)} : ${e.nom}.`),
    },
    answer,
    traps,
    hint: 'Vérifie les deux propriétés. Élimine avec la première, puis avec la seconde.',
    steps: [
      `Élimine d’abord les matériaux qui ne sont pas ${cible.origine}s.`,
      `Puis garde celui qui est ${cible.optique}. ${OBSERVE[cible.optique]}`,
      `Vérifie : ${cible.nom} a les deux propriétés.`,
      `Choisis **${bon}**.`,
    ],
    targetSeconds: 60,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

const SOURCES = [
  PROGRAMME,
  'cnrtl-bois',
  'cnrtl-sable',
  'cnrtl-argile',
  'cnrtl-coton',
  'cnrtl-laine',
  'cnrtl-pierre',
  'cnrtl-verre',
  'cnrtl-brique',
  'cnrtl-acier',
  'cnrtl-papier',
  'cnrtl-nylon',
  'cnrtl-transparent',
  'cnrtl-opaque',
  'cnrtl-translucide',
];

export const materiaux: Skill = {
  id: 'pcm2-materiaux',
  title: 'Les propriétés des matériaux',
  levels: 5,
  version: 2,
  sens: [
    {
      type: 'usage',
      text: 'Connaître les propriétés des matériaux aide à les classer, par exemple pour les trier.',
      source: PROGRAMME,
      citation: 'Utiliser les propriétés physiques des matériaux pour les classer, notamment à des fins de tri',
    },
  ],
  lesson: {
    memo: [
      'Un **matériau** est pris dans la nature, ou **transformé** par l’être humain.',
      'Face à la lumière, il est **transparent**, **translucide** ou **opaque**.',
      'Transparent : on voit net ; translucide : c’est flou ; opaque : rien ne passe.',
    ],
    source: `${PROGRAMME} : « Distinguer les matériaux fabriqués ou transformés par l’être humain des matériaux directement disponibles dans la nature » ; « Observer et classer des objets selon qu’ils sont transparents, opaques à la lumière ou translucides » ; « Utiliser les propriétés physiques des matériaux pour les classer, notamment à des fins de tri ».`,
    sources: SOURCES,
  },
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
