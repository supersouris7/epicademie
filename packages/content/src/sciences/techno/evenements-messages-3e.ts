import { num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { maj, notion, ordre, qcm } from './outils.ts';

// ——— Événements et messages : types d'événements, chaîne message → séquence, cascades, variables modifiées ———

const MESSAGES = ['départ', 'stop', 'fini', 'ouvrir', 'alerte'];

const niveau1 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const evenement = rng.pick([
      'l’appui sur le bouton « marche »',
      'le passage d’une personne devant le capteur',
      'la réception d’un message radio',
      'la fin d’un minuteur',
    ]);
    const instruction = rng.pick(['l’instruction « avancer de 10 pas »', 'l’instruction « allumer la DEL »']);
    const variable = rng.pick(['la variable « score »', 'la variable « température »']);
    return {
      prompt:
        'Un programme réagit à ce qui se passe autour de lui. Choisis l’événement qui peut déclencher une séquence d’instructions.',
      ...qcm(rng, maj(evenement), [
        { label: maj(instruction), why: 'C’est une instruction : le programme l’exécute, elle ne le déclenche pas.' },
        { label: maj(variable), why: 'Une variable garde une valeur : ce n’est pas un fait qui se produit.' },
      ]),
      hint: 'Cherche ce qui arrive à un moment précis, sans que le programme l’ait commandé.',
      steps: [
        'Lis les trois propositions une par une.',
        'Écarte ce qui est une instruction ou une valeur gardée en mémoire.',
        `Choisis **${maj(evenement)}**.`,
      ],
      targetSeconds: 30,
    };
  }
  const m = rng.pick(MESSAGES);
  return {
    prompt: `Le programme du robot A envoie le message « ${m} » au robot B. Pour le programme du robot B, que représente la réception de ce message ?`,
    ...qcm(rng, 'Un événement qui peut déclencher une séquence', [
      {
        label: 'Une variable',
        why: 'Une variable garde une valeur ; la réception d’un message se produit à un moment précis.',
      },
      { label: 'Une boucle', why: 'Une boucle répète des instructions ; recevoir un message n’en répète aucune.' },
    ]),
    hint: 'Pense à ce qui se passe chez le robot B au moment où le message arrive.',
    steps: [
      'Repère qui envoie le message et qui le reçoit.',
      'Retiens ceci : un fait qui se produit et peut lancer des instructions est un événement.',
      'Choisis **un événement qui peut déclencher une séquence**.',
    ],
    targetSeconds: 30,
  };
};

type Genre = 'un appui sur un bouton' | 'une mesure d’un capteur' | 'un message reçu' | 'une durée écoulée';
const GENRES: readonly Genre[] = [
  'un appui sur un bouton',
  'une mesure d’un capteur',
  'un message reçu',
  'une durée écoulée',
];
const POURQUOI: Record<Genre, string> = {
  'un appui sur un bouton': 'Un appui sur un bouton vient de la personne qui l’utilise : ici, personne n’appuie.',
  'une mesure d’un capteur':
    'Un capteur mesure une grandeur (température, lumière, distance…) : ici, rien n’est mesuré.',
  'un message reçu': 'Un message est envoyé par un autre programme ou un autre objet : ici, rien n’est envoyé.',
  'une durée écoulée': 'Une durée écoulée se compte avec une horloge : ici, on n’attend aucun délai.',
};
const SITUATIONS: readonly { texte: string; genre: Genre }[] = [
  {
    texte: 'Dans une sonnette connectée, la musique démarre quand un visiteur appuie sur la sonnette.',
    genre: 'un appui sur un bouton',
  },
  {
    texte: 'Sur une console, la partie démarre quand le joueur presse la touche « Start ».',
    genre: 'un appui sur un bouton',
  },
  {
    texte: 'Dans une serre, le toit s’ouvre dès que la sonde indique plus de 30 °C.',
    genre: 'une mesure d’un capteur',
  },
  {
    texte: 'Un lampadaire s’allume dès que la cellule de luminosité détecte la nuit.',
    genre: 'une mesure d’un capteur',
  },
  {
    texte: 'Dans une maison connectée, le volet descend dès que l’application envoie l’ordre « nuit ».',
    genre: 'un message reçu',
  },
  { texte: 'Le robot B démarre dès que le robot A lui envoie « go ».', genre: 'un message reçu' },
  { texte: 'Un four connecté s’éteint quand la durée de cuisson programmée est terminée.', genre: 'une durée écoulée' },
  { texte: 'Un feu piéton passe au vert quand 20 secondes d’attente sont passées.', genre: 'une durée écoulée' },
];

const niveau2 = (rng: Rng): QuestionDraft => {
  const s = rng.pick(SITUATIONS);
  return {
    prompt: `${s.texte} Choisis le type d’événement qui déclenche la séquence.`,
    ...qcm(
      rng,
      s.genre,
      GENRES.filter((g) => g !== s.genre).map((g) => ({ label: g, why: POURQUOI[g] })),
    ),
    hint: 'Cherche ce qui lance la séquence : une personne, une mesure, un envoi ou un délai.',
    steps: [
      'Lis la situation et repère ce qui lance la séquence.',
      'Demande-toi : est-ce une personne, une mesure, un message ou un délai ?',
      `Choisis **${s.genre}**.`,
    ],
    targetSeconds: 40,
  };
};

const CHAINES: readonly { objet: string; etapes: readonly [string, string, string, string, string] }[] = [
  {
    objet: 'un portail automatique',
    etapes: [
      'On appuie sur le bouton de la télécommande',
      'La télécommande envoie le message « ouvrir »',
      'Le portail reçoit le message',
      'Le portail lance sa séquence d’ouverture',
      'Le moteur ouvre le portail',
    ],
  },
  {
    objet: 'une maison connectée',
    etapes: [
      'Le détecteur de fumée détecte de la fumée',
      'Il envoie le message « alerte » à la centrale',
      'La centrale reçoit le message',
      'La centrale lance sa séquence d’alarme',
      'La sirène retentit',
    ],
  },
  {
    objet: 'une course de deux robots',
    etapes: [
      'Le robot A franchit la ligne d’arrivée',
      'Le robot A envoie le message « fini » au robot B',
      'Le robot B reçoit le message',
      'Le robot B lance sa séquence d’arrêt',
      'Le robot B s’immobilise',
    ],
  },
  {
    objet: 'un arrosage connecté',
    etapes: [
      'La sonde mesure une terre trop sèche',
      'La sonde envoie le message « sec » au boîtier',
      'Le boîtier reçoit le message',
      'Le boîtier lance sa séquence d’arrosage',
      'La pompe démarre',
    ],
  },
];

const niveau3 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CHAINES);
  return {
    prompt: `Dans ${c.objet}, un événement finit par déclencher une action grâce à un message. Range ces cinq étapes dans l’ordre où elles se produisent.`,
    answer: ordre(rng, c.etapes),
    hint: 'Une séquence ne démarre qu’après la réception du message, et le message part après l’événement.',
    steps: [
      'Cherche d’abord ce qui se produit sans message : c’est l’événement de départ.',
      'Place ensuite l’envoi du message, puis sa réception.',
      `Termine par la séquence lancée et l’action : **${c.etapes[3]}**, puis **${c.etapes[4]}**.`,
    ],
    targetSeconds: 60,
  };
};

interface Cascade {
  readonly a: string;
  readonly b: string;
  readonly message: string;
  readonly effet: string;
  readonly bruits: readonly string[];
}

const CASCADES: readonly Cascade[] = [
  {
    a: 'la porte s’ouvre',
    b: 'on appuie sur le bouton panique',
    message: 'alerte',
    effet: 'la sirène sonne',
    bruits: ['la lumière s’allume', 'un chat passe devant la caméra'],
  },
  {
    a: 'un badge est lu',
    b: 'le capteur détecte une voiture',
    message: 'entrée',
    effet: 'la barrière s’ouvre',
    bruits: ['la pluie commence', 'le lampadaire s’allume'],
  },
  {
    a: 'on appuie sur l’interrupteur du salon',
    b: 'le détecteur voit un mouvement',
    message: 'lumière',
    effet: 'la lampe s’allume',
    bruits: ['le chauffage démarre', 'une porte claque'],
  },
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CASCADES);
  const nA = rng.int(1, 3);
  const nB = rng.int(1, 3);
  const nBruit = rng.int(1, 3);
  const faits = rng.shuffle([
    ...Array.from({ length: nA }, () => c.a),
    ...Array.from({ length: nB }, () => c.b),
    ...Array.from({ length: nBruit }, () => rng.pick(c.bruits)),
  ]);
  const k = nA + nB;
  return {
    prompt: `Lis les règles du programme et le journal, puis écris combien de fois ${c.effet}.`,
    figure: {
      kind: 'document',
      title: 'Règles et journal',
      lines: [
        `Quand ${c.a} : envoyer le message « ${c.message} ».`,
        `Quand ${c.b} : envoyer le message « ${c.message} ».`,
        `Quand le message « ${c.message} » est reçu : ${c.effet}.`,
        ...faits.map((f, i) => `Fait ${i + 1} : ${f}.`),
      ],
    },
    answer: num(k),
    traps: traps(r(k), [
      [faits.length, 'Les faits sans règle ne déclenchent rien : ne compte pas tout le journal.'],
      [nA, `Tu n’as compté que « ${c.a} » : « ${c.b} » envoie aussi le message.`],
      [nB, `Tu n’as compté que « ${c.b} » : « ${c.a} » envoie aussi le message.`],
      [k * 2, 'Chaque message reçu lance la séquence une seule fois, pas deux.'],
    ]),
    hint: 'Chaque fait qui envoie le message provoque une réception, donc une exécution de la séquence.',
    steps: [
      'Repère les faits du journal qui figurent dans une règle et envoient le message.',
      'Compte-les : chaque envoi provoque une réception et lance la séquence une fois.',
      `Écris le total : **${k}**.`,
    ],
    targetSeconds: 70,
  };
};

interface Boutons {
  readonly v: string;
  readonly depart: number;
  readonly x: string;
  readonly y: string;
  readonly z: string;
  readonly regleX: (p: number) => string;
  readonly msgY: string;
  readonly msgZ: string;
  readonly effetY: (p: number) => string;
  readonly effetZ: string;
  readonly pas: readonly number[];
  readonly delta: (p: number) => number;
  readonly bruits: readonly string[];
}

const SKINS: readonly Boutons[] = [
  {
    v: 'points',
    depart: 0,
    x: 'le bouton A',
    y: 'le bouton B',
    z: 'le bouton C',
    regleX: (p) => `points ← points + ${p}`,
    msgY: 'bonus',
    msgZ: 'zéro',
    effetY: (p) => `points ← points + ${p}`,
    effetZ: 'points ← 0',
    pas: [2, 3, 5],
    delta: (p) => p,
    bruits: ['on appuie sur le bouton D', 'le jeu affiche une pause'],
  },
  {
    v: 'stock',
    depart: 8,
    x: 'le bouton Vente',
    y: 'le bouton Livraison',
    z: 'le bouton Panne',
    regleX: () => 'stock ← stock − 1',
    msgY: 'réassort',
    msgZ: 'vide',
    effetY: (p) => `stock ← stock + ${p}`,
    effetZ: 'stock ← 0',
    pas: [6, 8, 10],
    delta: () => -1,
    bruits: ['l’écran se met en veille', 'la porte du distributeur s’ouvre'],
  },
];

interface Variante {
  readonly messages: boolean;
  readonly raz: boolean;
}

const simule = (s: Boutons, journal: readonly string[], p: number, q: number, v: Variante): number => {
  let val = s.depart;
  for (const f of journal) {
    if (f === 'x') val += s.delta(p);
    else if (f === 'y' && v.messages) val += q;
    else if (f === 'z' && v.messages && v.raz) val = 0;
  }
  return val;
};

const niveau5 = (rng: Rng): QuestionDraft => {
  for (;;) {
    const s = rng.pick(SKINS);
    const p = rng.pick(s.pas);
    const q = rng.pick(s.pas);
    const bruit = rng.pick(s.bruits);
    const journal = rng.shuffle(['x', 'x', 'x', 'y', 'z', 'b', rng.pick(['x', 'y', 'b'])]);
    const final = simule(s, journal, p, q, { messages: true, raz: true });
    const sansRaz = simule(s, journal, p, q, { messages: true, raz: false });
    const sansMessages = simule(s, journal, p, q, { messages: false, raz: false });
    const positif = journal.every(
      (_, i) => simule(s, journal.slice(0, i + 1), p, q, { messages: true, raz: true }) >= 0,
    );
    if (!positif || final === sansRaz || final === sansMessages || journal.at(-1) === 'z') continue;
    const texte = (f: string) => (f === 'x' ? s.x : f === 'y' ? s.y : f === 'z' ? s.z : bruit);
    return {
      prompt: `Au départ, ${s.v} ← ${s.depart}. Lis les règles et le journal, puis écris la valeur de « ${s.v} » à la fin.`,
      figure: {
        kind: 'document',
        title: 'Règles et journal',
        lines: [
          `Quand on appuie sur ${s.x} : ${s.regleX(p)}.`,
          `Quand on appuie sur ${s.y} : envoyer le message « ${s.msgY} ».`,
          `Quand le message « ${s.msgY} » est reçu : ${s.effetY(q)}.`,
          `Quand on appuie sur ${s.z} : envoyer le message « ${s.msgZ} ».`,
          `Quand le message « ${s.msgZ} » est reçu : ${s.effetZ}.`,
          ...journal.map((f, i) => `Fait ${i + 1} : ${f === 'b' ? bruit : `on appuie sur ${texte(f)}`}.`),
        ],
      },
      answer: num(final),
      traps: traps(r(final), [
        [
          sansRaz,
          `Le message « ${s.msgZ} » est reçu : sa règle remet la variable à zéro, puis les faits suivants s’y ajoutent.`,
        ],
        [
          sansMessages,
          'Un bouton qui envoie un message déclenche aussi la règle du message : suis les messages jusqu’au bout.',
        ],
      ]),
      hint: 'Suis le journal fait par fait, dans l’ordre : un message envoyé lance tout de suite la règle de sa réception.',
      steps: [
        'Écarte les faits qui ne figurent dans aucune règle.',
        'Applique chaque fait dans l’ordre : un bouton qui envoie un message lance aussi la règle de ce message.',
        `Écris la valeur obtenue après le dernier fait : **${final}**.`,
      ],
      targetSeconds: 90,
    };
  }
};

export const evenementsMessages3e = notion(
  {
    id: 't3-evenements-messages',
    title: 'Événements et messages',
    memo: [
      'Un **événement** est un fait qui se produit (appui sur un bouton, mesure d’un capteur, durée écoulée) ; il déclenche une **séquence** d’instructions.',
      'Un **message** est une donnée envoyée par un programme ou un objet à un autre ; sa réception est un événement pour le destinataire.',
      'Une séquence déclenchée peut modifier des variables ou envoyer d’autres messages.',
    ],
    classe: '3e',
    attendu: 'déclenchement d’une séquence d’instructions par un événement',
    sources: ['academie-evenement'],
    sens: [
      {
        type: 'usage',
        text: 'Un objet connecté lance ses instructions quand un événement se produit, comme un appui sur un bouton.',
        source: PROGRAMME,
        citation: 'déclenchement d’une séquence d’instructions par un événement',
      },
    ],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);
