import { num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { association, notion, qcm } from './outils.ts';

// ——— Données et stockage : bit, octet, multiples, lecture d’un nombre en binaire ———

const niveau1 = (rng: Rng): QuestionDraft => {
  const sorte = rng.int(0, 3);
  if (sorte === 0) {
    return {
      prompt: 'Dans un ordinateur, quel est l’élément minimum d’information, qui ne peut valoir que 0 ou 1 ?',
      ...qcm(rng, 'un bit', [
        { label: 'un octet', why: 'Un octet regroupe 8 bits : il n’est pas le plus petit élément.' },
        { label: 'un kilo-octet', why: 'Un kilo-octet vaut 1 000 octets : c’est un multiple, bien plus grand.' },
      ]),
      hint: 'C’est le plus petit morceau d’information : un seul symbole, 0 ou 1.',
      steps: [
        'Lis la question : on cherche le plus petit élément, avec seulement deux valeurs possibles.',
        'Retiens ceci : 0 et 1 sont les deux symboles d’un seul élément d’information.',
        'Choisis **un bit**.',
      ],
      targetSeconds: 25,
    };
  }
  if (sorte === 1) {
    return {
      prompt: 'Un octet est composé de combien de bits ?',
      ...qcm(rng, '8 bits', [
        { label: '4 bits', why: 'Un octet contient le double : 8 bits.' },
        { label: '10 bits', why: 'Ne confonds pas avec le système décimal : un octet contient 8 bits.' },
      ]),
      hint: 'Un octet est un petit paquet de bits rangés ensemble : rappelle-toi sa définition.',
      steps: [
        'Cherche le nombre de bits dans un paquet appelé octet.',
        'Retiens ceci : un octet regroupe huit bits.',
        'Choisis **8 bits**.',
      ],
      targetSeconds: 25,
    };
  }
  if (sorte === 2) {
    return {
      prompt: 'Un fichier pèse 1 ko. Combien d’octets contient-il ?',
      ...qcm(rng, '1 000 octets', [
        { label: '8 octets', why: 'Le nombre 8 relie l’octet au bit : un octet contient 8 bits.' },
        { label: '100 octets', why: 'Le préfixe « kilo » multiplie par mille, pas par cent.' },
      ]),
      hint: 'Le préfixe « kilo » multiplie l’unité par un nombre qui s’écrit avec trois zéros.',
      steps: [
        'Repère le préfixe : « kilo » dans « ko ».',
        'Retiens ceci : « kilo » multiplie l’unité par mille.',
        'Choisis **1 000 octets**.',
      ],
      targetSeconds: 25,
    };
  }
  return {
    prompt: 'Quelle unité vaut mille octets ?',
    ...qcm(rng, 'le kilo-octet (ko)', [
      { label: 'le mégaoctet (Mo)', why: 'Un mégaoctet vaut mille kilo-octets, donc un million d’octets.' },
      { label: 'le bit', why: 'Un bit est le plus petit élément d’information, bien plus petit qu’un octet.' },
    ]),
    hint: 'Cherche le préfixe qui multiplie par mille.',
    steps: [
      'Lis la question : on cherche une unité qui vaut mille octets.',
      'Retiens ceci : le préfixe « kilo » multiplie par mille.',
      'Choisis **le kilo-octet (ko)**.',
    ],
    targetSeconds: 25,
  };
};

interface Taille {
  readonly texte: string;
  /** Taille en octets. */
  readonly octets: number;
}

const TAILLES: readonly Taille[] = [
  { texte: '1 200 octets', octets: 1200 },
  { texte: '40 ko', octets: 40_000 },
  { texte: '850 ko', octets: 850_000 },
  { texte: '2 Mo', octets: 2_000_000 },
  { texte: '12 Mo', octets: 12_000_000 },
  { texte: '700 Mo', octets: 700_000_000 },
  { texte: '0,5 Go', octets: 500_000_000 },
  { texte: '1,5 Go', octets: 1_500_000_000 },
  { texte: '3 Go', octets: 3_000_000_000 },
  { texte: '2 000 ko', octets: 2_000_000 },
];

const EQUIVALENCES: readonly (readonly [string, string])[] = [
  ['1 octet', '8 bits'],
  ['1 ko', '1 000 octets'],
  ['1 Mo', '1 000 ko'],
  ['1 Go', '1 000 Mo'],
];

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const choix = rng.shuffle(TAILLES).slice(0, 4);
    const plusGrande = choix.reduce((a, b) => (b.octets > a.octets ? b : a));
    if (choix.filter((t) => t.octets === plusGrande.octets).length > 1) return niveau2(rng);
    return {
      prompt: 'Quatre fichiers ont des tailles écrites avec des unités différentes. Choisis le fichier le plus gros.',
      ...qcm(
        rng,
        plusGrande.texte,
        choix
          .filter((t) => t !== plusGrande)
          .map((t) => ({
            label: t.texte,
            why: `« ${t.texte} » est plus petit que « ${plusGrande.texte} » : compare après avoir tout converti dans la même unité.`,
          })),
      ),
      hint: 'Un nombre plus grand ne suffit pas : regarde d’abord l’unité (octet, ko, Mo, Go).',
      steps: [
        'Repère les unités : un Go est mille fois plus grand qu’un Mo, un Mo mille fois plus grand qu’un ko.',
        'Convertis chaque taille dans la même unité, par exemple en ko.',
        `Compare, puis choisis **${plusGrande.texte}**.`,
      ],
      targetSeconds: 40,
    };
  }
  const trois = rng.shuffle(EQUIVALENCES).slice(0, 3);
  return {
    prompt: `Associe chaque unité à sa valeur (préfixes du Système international) : ${trois.map(([a]) => a).join(', ')}.`,
    answer: association(rng, trois),
    hint: 'Chaque multiple vaut mille fois l’unité du dessous ; seul l’octet est un paquet de bits.',
    steps: [
      'Commence par l’octet : un octet regroupe 8 bits.',
      'Pour les autres : le préfixe « kilo », « méga » ou « giga » multiplie par mille l’unité du dessous.',
      `Associe chaque unité : ${trois.map(([a, b]) => `**${a} = ${b}**`).join(' ; ')}.`,
    ],
    targetSeconds: 45,
  };
};

const BITS3 = [
  [1, 0, 1],
  [0, 1, 1],
  [1, 1, 0],
  [1, 0, 0],
  [0, 1, 0],
  [1, 1, 1],
  [0, 0, 1],
] as const;

const espaces = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

const valeur = (bits: readonly number[], poids: readonly number[]) =>
  bits.reduce((s, b, i) => s + b * (poids[i] ?? 0), 0);

const niveau3 = (rng: Rng): QuestionDraft => {
  const sorte = rng.int(0, 2);
  if (sorte === 0) {
    const n = rng.pick([3, 5, 12, 20, 64, 125]);
    return {
      prompt: `Un message texte occupe ${n} octets en mémoire. Écris sa taille en bits.`,
      answer: num(8 * n),
      traps: traps(r(8 * n), [
        [n, 'C’est la taille en octets : il faut la multiplier par 8 pour avoir des bits.'],
        [10 * n, 'Un octet contient 8 bits, pas 10.'],
        [Math.round(n / 8), 'Tu as divisé par 8 : or un bit est plus petit qu’un octet, il y en a donc plus.'],
      ]),
      hint: 'Chaque octet contient le même nombre de bits : multiplie.',
      steps: [
        'Remarque que l’on passe d’une grande unité (octet) à une petite (bit) : le nombre grandit.',
        'Retiens ceci : 1 octet = 8 bits.',
        `Calcule ${n} × 8 : **${8 * n}** bits.`,
      ],
      targetSeconds: 35,
    };
  }
  if (sorte === 1) {
    const mo = rng.pick([2, 3, 5, 12, 25, 40]);
    const go = rng.int(0, 1) === 0;
    const [depart, cible] = go ? ['Go', 'Mo'] : ['Mo', 'ko'];
    const n = go ? rng.pick([2, 4, 8, 16]) : mo;
    return {
      prompt: `Un fichier pèse ${n} ${depart}. Écris sa taille en ${cible}.`,
      answer: num(1000 * n),
      traps: traps(r(1000 * n), [
        [
          1024 * n,
          'Avec les préfixes du Système international, chaque unité vaut 1 000 fois la précédente, pas 1 024.',
        ],
        [n * 100, 'Un multiple vaut mille fois l’unité du dessous : ajoute trois zéros.'],
        [n, 'Tu n’as pas converti : la taille écrite en nombre change avec l’unité.'],
      ]),
      hint: `Une unité ${depart} contient plusieurs unités ${cible} : multiplie.`,
      steps: [
        `Remarque que l’on passe de l’unité ${depart} à l’unité ${cible}, plus petite : le nombre grandit.`,
        `Retiens ceci : 1 ${depart} = 1 000 ${cible}.`,
        `Calcule ${n} × 1 000 : **${1000 * n}** ${cible}.`,
      ],
      targetSeconds: 35,
    };
  }
  const bits = rng.pick(BITS3);
  const poids = [4, 2, 1];
  const v = valeur(bits, poids);
  return {
    prompt:
      'Un nombre entier est codé avec trois bits. Lis le tableau, puis écris le nombre codé en écriture décimale.',
    figure: {
      kind: 'document',
      title: 'Nombre en binaire',
      lines: ['Poids de chaque bit : 4 2 1', `Bits : ${bits.join(' ')}`],
    },
    answer: num(v),
    traps: traps(r(v), [
      [
        Number(bits.join('')),
        'Tu as lu les bits comme un nombre décimal : il faut additionner les poids des bits à 1.',
      ],
      [bits.filter((b) => b === 1).length, 'Tu as compté les bits à 1 : il faut additionner leurs poids.'],
      [7 - v, 'Tu as additionné les poids des bits à 0 : ce sont ceux à 1 qui comptent.'],
    ]),
    hint: 'Un bit à 0 ne compte pas ; un bit à 1 compte pour le poids écrit au-dessus de lui.',
    steps: [
      'Place chaque bit sous son poids : 4, 2, puis 1.',
      'Garde seulement les poids dont le bit vaut 1.',
      `Additionne-les : **${v}**.`,
    ],
    targetSeconds: 50,
  };
};

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const go = rng.pick([2, 4, 8, 16]);
    const taille = rng.pick([2, 4, 5, 8]);
    const objet = rng.pick(['photos', 'morceaux de musique', 'vidéos courtes']);
    const total = (go * 1000) / taille;
    return {
      prompt: `Une clé USB a ${go} Go de mémoire libre. Chaque fichier (${objet}) pèse ${taille} Mo. Écris le nombre de fichiers que la clé peut contenir.`,
      answer: num(total),
      traps: traps(r(total), [
        [r(go, taille), 'Tu as divisé des Go par des Mo : convertis d’abord la clé en Mo (1 Go = 1 000 Mo).'],
        [
          go * 1000 * taille,
          'Tu as multiplié : pour compter des fichiers qui tiennent, il faut diviser la mémoire par la taille d’un fichier.',
        ],
        [r(go * 1000, taille * 8), 'Ne divise pas par 8 : les deux tailles sont déjà en octets (Go et Mo).'],
      ]),
      hint: 'Mets la mémoire et la taille d’un fichier dans la même unité. Cherche ensuite combien de fois l’un entre dans l’autre.',
      steps: [
        `Convertis la clé en Mo : ${go} Go = ${go * 1000} Mo.`,
        'Cherche combien de fois la taille d’un fichier entre dans la mémoire : c’est une division.',
        `Calcule ${go * 1000} ÷ ${taille} : **${total}** fichiers.`,
      ],
      targetSeconds: 60,
    };
  }
  const montant = rng.int(0, 1) === 0;
  const poids = montant ? [1, 2, 4, 8] : [16, 8, 4, 2, 1];
  const bits = Array.from({ length: poids.length }, () => rng.int(0, 1));
  if (!bits.includes(1) || bits.every((b) => b === 1)) return niveau4(rng);
  const v = valeur(bits, poids);
  const sens = montant ? poids.slice().reverse() : poids;
  return {
    prompt: `Un nombre entier est codé en binaire sur ${poids.length} bits. Lis le tableau, puis écris le nombre codé en écriture décimale.`,
    figure: {
      kind: 'document',
      title: 'Nombre en binaire',
      lines: [`Poids de chaque bit (de gauche à droite) : ${poids.join(' ')}`, `Bits : ${bits.join(' ')}`],
    },
    answer: num(v),
    traps: traps(r(v), [
      [
        valeur(bits, sens),
        'Tu as lu les poids dans l’autre sens : le poids écrit sous chaque bit est celui de sa colonne.',
      ],
      [bits.filter((b) => b === 1).length, 'Tu as compté les bits à 1 : il faut additionner leurs poids.'],
      [
        valeur(
          bits.map((b) => 1 - b),
          poids,
        ),
        'Tu as additionné les poids des bits à 0 : ce sont ceux à 1 qui comptent.',
      ],
    ]),
    hint: 'Associe chaque bit au poids de la même colonne, dans l’ordre du tableau.',
    steps: [
      'Place chaque bit sous le poids de sa colonne, en lisant de gauche à droite.',
      'Garde seulement les poids dont le bit vaut 1.',
      `Additionne-les : **${v}**.`,
    ],
    targetSeconds: 65,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const go = rng.pick([2, 4, 8]);
    const photos = rng.pick([120, 250, 480]);
    const musique = rng.pick([30_000, 45_000, 60_000]);
    const film = rng.pick([1, 2]);
    const utilise = photos + musique / 1000 + film * 1000;
    const libre = go * 1000 - utilise;
    if (libre < 100) return niveau5(rng);
    return {
      prompt: `Une tablette a ${go} Go de mémoire au total. Lis les fichiers qu’elle contient, puis écris la mémoire libre en Mo.`,
      figure: {
        kind: 'document',
        title: 'Fichiers de la tablette',
        lines: [`Photos : ${photos} Mo`, `Musique : ${espaces(musique)} ko`, `Film : ${film} Go`],
      },
      answer: num(libre),
      traps: traps(r(libre), [
        [
          go * 1000 - (photos + musique + film),
          'Tu as additionné des nombres d’unités différentes : convertis tout en Mo avant d’additionner.',
        ],
        [utilise, 'C’est la mémoire utilisée : il faut la retrancher à la mémoire totale.'],
        [go * 1000 - photos - musique / 1000, 'Tu as oublié le film : il compte aussi, converti en Mo.'],
      ]),
      hint: 'Convertis chaque fichier en Mo, additionne, puis retranche à la mémoire totale (aussi en Mo).',
      steps: [
        `Convertis tout en Mo : ${espaces(musique)} ko = ${musique / 1000} Mo ; ${film} Go = ${film * 1000} Mo.`,
        `Additionne les fichiers : ${photos} + ${musique / 1000} + ${film * 1000} = ${utilise} Mo.`,
        `Calcule la mémoire libre : ${go * 1000} − ${utilise} = **${libre}** Mo.`,
      ],
      targetSeconds: 85,
    };
  }
  const bits = Array.from({ length: 8 }, () => rng.int(0, 1));
  if (!bits.includes(1) || bits.every((b) => b === 1)) return niveau5(rng);
  const poids = [128, 64, 32, 16, 8, 4, 2, 1];
  const v = valeur(bits, poids);
  const capteur = rng.pick([
    'la luminosité mesurée par un capteur',
    'le volume réglé sur un lecteur',
    'la vitesse d’un ventilateur',
  ]);
  return {
    prompt: `Un octet représente ${capteur}, comme un nombre entier. Lis le tableau, puis écris la valeur envoyée en écriture décimale.`,
    figure: {
      kind: 'document',
      title: 'Octet reçu',
      lines: [`Poids de chaque bit : ${poids.join(' ')}`, `Bits : ${bits.join(' ')}`],
    },
    answer: num(v),
    traps: traps(r(v), [
      [bits.filter((b) => b === 1).length, 'Tu as compté les bits à 1 : il faut additionner leurs poids.'],
      [255 - v, 'Tu as additionné les poids des bits à 0 : ce sont ceux à 1 qui comptent.'],
      [valeur(bits, poids.slice().reverse()), 'Tu as lu les poids à l’envers : le plus grand poids est à gauche.'],
    ]),
    hint: 'Barre les bits à 0, puis additionne les poids des bits à 1.',
    steps: [
      'Un octet a huit bits : place chacun sous son poids.',
      'Garde seulement les poids dont le bit vaut 1.',
      `Additionne-les : **${v}**.`,
    ],
    targetSeconds: 85,
  };
};

export const stockage3e = notion(
  {
    id: 't3-donnees-stockage',
    title: 'Données et stockage',
    memo: [
      'Un **bit** vaut 0 ou 1 ; un **octet** regroupe 8 bits. Les multiples (ko, Mo, Go) valent chacun 1 000 fois l’unité du dessous.',
      'Pour lire un nombre binaire, additionne les poids des bits à 1 : avec les poids 4 2 1, les bits 1 0 1 donnent 4 + 1 = 5.',
    ],
    classe: '3e',
    attendu: 'unité de quantité d’information : bit, octet et leurs multiples',
    sources: ['academie-bit', 'academie-octet', 'academie-kilo', 'academie-giga', 'bipm-prefixes-si'],
    sens: [
      {
        type: 'usage',
        text: 'Les octets et leurs multiples (ko, Mo, Go) mesurent la quantité d’information d’un fichier.',
        source: PROGRAMME,
        citation: 'unité de quantité d’information : bit, octet et leurs multiples',
      },
    ],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);
