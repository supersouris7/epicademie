import { num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { association, notion, ordre, qcm, saisie } from './outils.ts';

// ——— Internet : routeurs, tables de routage, circulation d’un paquet, débit ———

const niveau1 = (rng: Rng): QuestionDraft => {
  const sorte = rng.int(0, 3);
  if (sorte === 3) {
    const bonne = 'il fait passer les paquets d’un réseau à un autre';
    return {
      prompt: 'Que fait un routeur ?',
      ...qcm(rng, bonne, [
        {
          label: 'il stocke les pages des sites web',
          why: 'Les pages sont stockées par un serveur, pas par un routeur.',
        },
        { label: 'il affiche les pages sur un écran', why: 'L’affichage se fait sur un terminal, au bout du réseau.' },
      ]),
      hint: 'Son nom vient du mot « route » : il choisit le chemin des paquets.',
      steps: [
        'Lis la question : on cherche le rôle d’un routeur.',
        'Retiens ceci : il se place entre deux réseaux.',
        `Choisis **${bonne}**.`,
      ],
      targetSeconds: 25,
    };
  }
  if (sorte === 0) {
    return {
      prompt:
        'Le réseau d’un collège est relié à d’autres réseaux. Quel appareil fait passer les paquets d’un réseau à un autre ?',
      ...qcm(rng, 'un routeur', [
        {
          label: 'un commutateur',
          why: 'Un commutateur relie les appareils d’un même réseau local : il ne passe pas d’un réseau à un autre.',
        },
        {
          label: 'un terminal',
          why: 'Un terminal est un appareil d’usager, au bout du réseau : il ne dirige pas les paquets.',
        },
      ]),
      hint: 'Cet appareil se trouve entre deux réseaux : son nom vient du mot « route ».',
      steps: [
        'Lis la question : on cherche l’appareil qui relie deux réseaux différents.',
        'Retiens ceci : un commutateur reste dans un réseau, un routeur sert de passage entre deux réseaux.',
        'Choisis **un routeur**.',
      ],
      targetSeconds: 25,
    };
  }
  if (sorte === 1) {
    const bonne = 'un réseau mondial qui relie des réseaux entre eux';
    return {
      prompt: 'Qu’est-ce qu’Internet ?',
      ...qcm(rng, bonne, [
        {
          label: 'un seul très grand ordinateur',
          why: 'Internet n’est pas une machine : c’est un ensemble de réseaux reliés.',
        },
        {
          label: 'le réseau local d’une grande ville',
          why: 'Un réseau local est limité à un lieu ; Internet relie des réseaux du monde entier.',
        },
      ]),
      hint: 'Le préfixe « inter » veut dire « entre » : Internet est fait de réseaux reliés entre eux.',
      steps: [
        'Pense à ton réseau Wi-Fi : c’est un réseau local, il est petit.',
        'Imagine des milliers de réseaux de ce type, reliés par des routeurs.',
        `Choisis **${bonne}**.`,
      ],
      targetSeconds: 25,
    };
  }
  return {
    prompt:
      'Une page web est stockée sur une machine qui répond aux demandes des autres appareils. Comment l’appelle-t-on ?',
    ...qcm(rng, 'un serveur', [
      {
        label: 'un commutateur',
        why: 'Un commutateur dirige des trames dans un réseau local : il ne stocke pas la page.',
      },
      {
        label: 'une carte réseau',
        why: 'Une carte réseau relie un appareil au réseau : elle ne répond pas aux demandes.',
      },
    ]),
    hint: 'Cette machine « sert » les pages à ceux qui les demandent.',
    steps: [
      'Repère le rôle décrit : elle garde la page et répond quand on la demande.',
      'Retiens ceci : le matériel qui répond à la demande d’un autre appareil du réseau est un serveur.',
      'Choisis **un serveur**.',
    ],
    targetSeconds: 25,
  };
};

const ROLES: readonly { nom: string; role: string; situation: string }[] = [
  {
    nom: 'un commutateur',
    role: 'relie les appareils d’un même réseau local',
    situation: 'Relier entre eux les ordinateurs d’une salle du collège',
  },
  {
    nom: 'un routeur',
    role: 'fait passer les paquets d’un réseau à un autre',
    situation: 'Relier le réseau de la salle à Internet',
  },
  {
    nom: 'un serveur',
    role: 'répond aux demandes des autres appareils',
    situation: 'Garder les pages d’un site et les envoyer à ceux qui les demandent',
  },
  {
    nom: 'un terminal',
    role: 'sert d’appareil d’usager, au bout du réseau',
    situation: 'Afficher une page web devant un élève',
  },
];

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const trois = rng.shuffle(ROLES).slice(0, 3);
    return {
      prompt: `Associe chaque appareil du réseau à son rôle : ${trois.map((t) => t.nom).join(', ')}.`,
      answer: association(
        rng,
        trois.map((t) => [t.nom, t.role] as const),
      ),
      hint: 'Pour chaque rôle, demande-toi : est-ce qu’il reste dans un réseau, passe d’un réseau à l’autre, ou répond à une demande ?',
      steps: [
        'Lis les rôles : relier dans un réseau, passer d’un réseau à l’autre, répondre, ou être au bout du réseau.',
        'Commence par le rôle que tu reconnais le mieux, puis écarte-le.',
        `Associe : ${trois.map((t) => `**${t.nom}** ${t.role}`).join(' ; ')}.`,
      ],
      targetSeconds: 45,
    };
  }
  const cible = rng.pick(ROLES);
  return {
    prompt: `${cible.situation} : quel appareil du réseau faut-il utiliser ?`,
    ...qcm(
      rng,
      cible.nom,
      ROLES.filter((x) => x !== cible).map((x) => ({
        label: x.nom,
        why: `${x.nom[0]?.toUpperCase()}${x.nom.slice(1)} ${x.role} : ce n’est pas le rôle demandé ici.`,
      })),
    ),
    hint: 'Cherche le rôle qui correspond à la situation, puis l’appareil qui le remplit.',
    steps: [
      'Lis la situation : que doit-on faire exactement ?',
      'Compare avec le rôle de chaque appareil : relier dans un réseau, passer d’un réseau à l’autre, répondre, ou être au bout du réseau.',
      `Choisis **${cible.nom}**.`,
    ],
    targetSeconds: 40,
  };
};

// ——— Tables de routage ———

const RESEAUX = ['A', 'B', 'C', 'D'] as const;

interface Table {
  readonly routeur: string;
  /** Destination → routeur suivant ou « directe ». */
  readonly lignes: ReadonlyMap<string, string>;
}

const ligneTable = (t: Table) =>
  `Table de ${t.routeur} : ${[...t.lignes]
    .map(([dest, suite]) => `réseau ${dest} → ${suite === 'directe' ? 'livraison directe' : suite}`)
    .join(' ; ')}`;

/** Chaîne de `n` routeurs vers le réseau `dest` : chaque table pointe vers le suivant, la dernière livre. */
const chaine = (rng: Rng, n: number) => {
  const pool = ['R1', 'R2', 'R3', 'R4', 'R5'];
  const noms = rng.shuffle(pool).slice(0, n);
  const dest = rng.pick(RESEAUX);
  const autre = rng.pick(RESEAUX.filter((x) => x !== dest));
  const tables: Table[] = noms.map((routeur, i) => {
    const suivant = noms[i + 1] ?? 'directe';
    const leurre = rng.pick(pool.filter((x) => x !== routeur && x !== suivant).concat(['directe']));
    const lignes = new Map<string, string>(
      rng.int(0, 1) === 0
        ? [
            [dest, suivant],
            [autre, leurre],
          ]
        : [
            [autre, leurre],
            [dest, suivant],
          ],
    );
    return { routeur, lignes };
  });
  return { noms, dest, tables };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const { noms, dest, tables } = chaine(rng, 2);
    const [depart = '', suivant = ''] = noms;
    const table = tables[0];
    const leurre = [...(table?.lignes ?? [])].find(([k]) => k !== dest)?.[1] ?? 'directe';
    return {
      prompt: `Un paquet arrive au routeur ${depart} avec pour destination le réseau ${dest}. Lis la table de routage, puis écris le nom du routeur suivant (R1, R2…).`,
      figure: { kind: 'document', title: 'Table de routage', lines: table ? [ligneTable(table)] : [] },
      ...saisie(
        [suivant, `routeur ${suivant}`, `le routeur ${suivant}`],
        leurre === 'directe'
          ? []
          : [[leurre, 'C’est le routeur de l’autre réseau : lis la ligne qui porte la bonne destination.']],
      ),
      hint: 'Dans la table, cherche la ligne dont le réseau est celui de la destination.',
      steps: [
        `Repère la destination du paquet : le réseau ${dest}.`,
        'Dans la table, trouve la ligne qui commence par ce réseau.',
        `Lis ce qui est écrit après la flèche : **${suivant}**.`,
      ],
      targetSeconds: 45,
    };
  }
  const taille = rng.pick([60, 120, 240, 300, 450]);
  const debit = rng.pick([5, 10, 20, 30]);
  const duree = taille / debit;
  if (!Number.isInteger(duree)) return niveau3(rng);
  return {
    prompt: `Un fichier de ${taille} Mo est téléchargé avec un débit constant de ${debit} Mo par seconde. Écris la durée du téléchargement, en secondes.`,
    answer: num(duree),
    traps: traps(r(duree), [
      [taille * debit, 'Tu as multiplié : une durée s’obtient en divisant la taille par le débit.'],
      [taille - debit, 'Tu as soustrait : le débit est une quantité par seconde, il faut diviser.'],
    ]),
    hint: 'Le débit dit combien de mégaoctets passent en une seconde : cherche combien de secondes il faut pour tout faire passer.',
    steps: [
      `Repère la taille (${taille} Mo) et le débit (${debit} Mo par seconde).`,
      'Cherche combien de fois le débit entre dans la taille : c’est une division.',
      `Calcule ${taille} ÷ ${debit} : **${duree}** secondes.`,
    ],
    targetSeconds: 45,
  };
};

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const { noms, dest, tables } = chaine(rng, 3);
    return {
      prompt: `Un paquet part du routeur ${noms[0]} vers le réseau ${dest}. Range les routeurs dans l’ordre où le paquet les traverse.`,
      figure: {
        kind: 'document',
        title: 'Tables de routage',
        lines: rng.shuffle(tables).map(ligneTable),
      },
      answer: ordre(rng, noms),
      hint: 'À chaque routeur, lis la ligne du bon réseau : elle te donne le routeur suivant.',
      steps: [
        `Commence au routeur ${noms[0]} et lis sa ligne du réseau ${dest}.`,
        'Passe à la table du routeur indiqué, puis recommence jusqu’à une livraison directe.',
        `Écris le trajet : **${noms.join(' → ')}**.`,
      ],
      targetSeconds: 70,
    };
  }
  const go = rng.pick([2, 3, 4, 5]);
  const debit = rng.pick([10, 20, 25, 40]);
  const duree = (go * 1000) / debit;
  return {
    prompt: `Une vidéo de ${go} Go est envoyée avec un débit de ${debit} Mo par seconde. Écris la durée de l’envoi, en secondes.`,
    answer: num(duree),
    traps: traps(r(duree), [
      [r(go, debit), 'Il faut convertir : la vidéo est en Go, le débit en Mo (1 Go = 1 000 Mo).'],
      [go * 1000 * debit, 'Tu as multiplié : une durée s’obtient en divisant la taille par le débit.'],
      [r(go * 100, debit), 'Un gigaoctet vaut 1 000 mégaoctets : convertis avec le bon facteur.'],
    ]),
    hint: 'Mets la taille et le débit dans la même unité avant de diviser.',
    steps: [
      `Convertis la vidéo en Mo : ${go} Go = ${go * 1000} Mo.`,
      'Cherche combien de fois le débit entre dans la taille : c’est une division.',
      `Calcule ${go * 1000} ÷ ${debit} : **${duree}** secondes.`,
    ],
    targetSeconds: 65,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const { noms, dest, tables } = chaine(rng, 4);
    return {
      prompt: `Un élève envoie un message depuis le réseau du collège. Il part du routeur ${noms[0]} vers le réseau ${dest}. Écris le nombre de routeurs que le paquet traverse, ${noms[0]} compris.`,
      figure: { kind: 'document', title: 'Tables de routage', lines: rng.shuffle(tables).map(ligneTable) },
      answer: num(noms.length),
      traps: traps(r(noms.length), [
        [noms.length - 1, 'Le routeur de départ compte aussi : le paquet le traverse.'],
        [
          noms.length + 1,
          'Tu as compté la livraison directe comme un routeur de plus : elle ne traverse aucun routeur.',
        ],
        [noms.length - 2, 'Suis le chemin jusqu’à la livraison directe : il traverse plus de routeurs.'],
      ]),
      hint: 'Suis le chemin routeur après routeur, sans regarder les lignes des autres réseaux.',
      steps: [
        `Commence à ${noms[0]} et lis sa ligne du réseau ${dest}.`,
        'Passe à chaque routeur indiqué, jusqu’à la livraison directe, en notant les noms.',
        `Compte les routeurs notés : **${noms.length}**.`,
      ],
      targetSeconds: 90,
    };
  }
  const mo = rng.pick([30, 60, 90, 150]);
  const debit = rng.pick([20, 30, 40, 50]);
  const duree = (mo * 8) / debit;
  if (!Number.isInteger(duree)) return niveau5(rng);
  return {
    prompt: `Un élève envoie un fichier de ${mo} Mo vers le serveur du collège. La liaison a un débit de ${debit} mégabits par seconde (Mbit/s). Écris la durée de l’envoi, en secondes.`,
    answer: num(duree),
    traps: traps(r(duree), [
      [r(mo, debit), 'Tu as oublié de convertir les octets en bits : 1 octet = 8 bits.'],
      [r(mo, debit * 8), 'Tu as divisé le débit par 8 : il faut multiplier la taille par 8 pour la mettre en bits.'],
      [mo * debit, 'Tu as multiplié : une durée s’obtient en divisant la taille par le débit.'],
    ]),
    hint: 'Le débit est en bits par seconde, la taille en octets : mets les deux en bits.',
    steps: [
      `Convertis la taille en mégabits : ${mo} Mo × 8 = ${mo * 8} Mbit.`,
      'Cherche combien de fois le débit entre dans la taille : c’est une division.',
      `Calcule ${mo * 8} ÷ ${debit} : **${duree}** secondes.`,
    ],
    targetSeconds: 80,
  };
};

export const internet3e = notion(
  {
    id: 't3-internet',
    title: 'Internet et circulation des données',
    memo: [
      '**Internet** relie des réseaux locaux : un **routeur** fait passer les paquets de l’un à l’autre en lisant sa **table de routage**.',
      'Le **débit** est la quantité de données transmise par seconde : durée = taille ÷ débit, dans la même unité (1 octet = 8 bits).',
    ],
    classe: '3e',
    attendu: 'Identifier et représenter la circulation d’une information dans le réseau Internet',
    sources: ['academie-serveur', 'ue-reglement-801-2013'],
    sens: [
      {
        type: 'savais-tu',
        text: 'Quand tu envoies un message, il passe de routeur en routeur, d’un réseau à l’autre.',
        source: 'ue-reglement-801-2013',
        citation: 'Les routeurs transmettent des paquets d’un réseau à l’autre',
      },
    ],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);
