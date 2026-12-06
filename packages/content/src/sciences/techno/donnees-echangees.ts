import { num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { maj, notion, qcm, saisie } from './outils.ts';

// ——— Données échangées par un objet connecté : envoyée ou reçue, type, bit, message ———

const niveau1 = (rng: Rng): QuestionDraft => {
  const cas: readonly { texte: string; bon: string; why: string }[] = [
    {
      texte: 'Une station météo mesure la température et la transmet à une application.',
      bon: 'elle envoie une donnée',
      why: 'La station mesure puis transmet : elle envoie la mesure.',
    },
    {
      texte: 'Un bracelet compte les pas de la journée et les transmet à un téléphone.',
      bon: 'il envoie une donnée',
      why: 'Le bracelet transmet le nombre de pas : il envoie une donnée.',
    },
    {
      texte: 'Un détecteur de porte indique à une application que la porte est ouverte.',
      bon: 'il envoie une donnée',
      why: 'Le détecteur transmet l’état de la porte : il envoie une donnée.',
    },
    {
      texte: 'Un volet roulant connecté reçoit l’ordre « monter » depuis une application.',
      bon: 'il reçoit une donnée',
      why: 'L’ordre arrive jusqu’au volet : il reçoit une donnée.',
    },
    {
      texte: 'Un afficheur connecté reçoit le message « Bonjour » à montrer sur son écran.',
      bon: 'il reçoit une donnée',
      why: 'Le message arrive jusqu’à l’afficheur : il reçoit une donnée.',
    },
    {
      texte: 'Une pompe d’arrosage reçoit l’ordre de démarrer depuis un téléphone.',
      bon: 'elle reçoit une donnée',
      why: 'L’ordre arrive jusqu’à la pompe : elle reçoit une donnée.',
    },
  ];
  const c = rng.pick(cas);
  const envoie = c.bon.endsWith('envoie une donnée');
  const sujet = c.bon.startsWith('elle') ? 'elle' : 'il';
  const contraire = `${sujet} ${envoie ? 'reçoit' : 'envoie'} une donnée`;
  return {
    prompt: `${c.texte} Choisis ce que fait l’objet connecté.`,
    ...qcm(rng, c.bon, [
      {
        label: contraire,
        why: `${envoie ? 'La donnée part de l’objet vers le réseau' : 'La donnée vient du réseau vers l’objet'} : relis qui envoie et qui reçoit.`,
      },
      {
        label: `${sujet} n’échange aucune donnée`,
        why: 'Un objet connecté échange des données avec le réseau : ici, il en envoie ou il en reçoit.',
      },
    ]),
    hint: 'Cherche d’où part la donnée et où elle arrive.',
    steps: [
      'Repère l’objet connecté dans la phrase.',
      'Regarde si la donnée part de lui ou si elle arrive jusqu’à lui.',
      `Choisis **${c.bon}**.`,
    ],
    targetSeconds: 25,
  };
};

type Type = 'nombre' | 'mot' | 'booléen' | 'liste';
const TYPES: readonly Type[] = ['nombre', 'mot', 'booléen', 'liste'];

const DONNEES: Readonly<Record<Type, readonly string[]>> = {
  nombre: [
    'la température mesurée par une station météo',
    'le niveau de la batterie d’un robot, de 0 à 100',
    'la distance mesurée par un capteur de recul',
    'le nombre de pas comptés par un bracelet',
  ],
  mot: [
    'le nom de la pièce où se trouve une sonde',
    'le message affiché par un afficheur connecté',
    'le prénom écrit dans une application pour saluer l’utilisateur',
  ],
  booléen: [
    'la réponse vrai ou faux à « la porte est-elle ouverte ? »',
    'la réponse vrai ou faux à « le bouton est-il appuyé ? »',
    'la réponse vrai ou faux à « la lampe est-elle allumée ? »',
  ],
  liste: [
    'les sept températures relevées pendant une semaine',
    'les trois dernières distances mesurées par un robot',
    'les noms de toutes les pièces d’une maison connectée',
  ],
};

const EXPLICATION: Readonly<Record<Type, string>> = {
  nombre: 'Un nombre sert à compter ou à mesurer.',
  mot: 'Un mot est un texte, comme un nom ou un message.',
  booléen: 'Un booléen ne prend que deux valeurs : vrai ou faux.',
  liste: 'Une liste range plusieurs valeurs les unes après les autres.',
};

const niveau2 = (rng: Rng): QuestionDraft => {
  const bon = rng.pick(TYPES);
  const d = rng.pick(DONNEES[bon]);
  const nom = (t: Type) =>
    t === 'booléen' ? 'un booléen' : t === 'nombre' ? 'un nombre' : t === 'mot' ? 'un mot' : 'une liste';
  return {
    prompt: `Un objet connecté envoie ${d}. Choisis le type de cette donnée.`,
    ...qcm(
      rng,
      nom(bon),
      TYPES.filter((t) => t !== bon).map((t) => ({ label: nom(t), why: `${EXPLICATION[t]} Ce n’est pas le cas ici.` })),
    ),
    hint: 'Demande-toi : un seul nombre, un texte, vrai ou faux, ou plusieurs valeurs ?',
    steps: [
      'Lis la donnée et demande-toi quelle forme elle prend.',
      `Retiens ceci : ${EXPLICATION[bon].charAt(0).toLowerCase()}${EXPLICATION[bon].slice(1)}`,
      `Choisis **${nom(bon)}**.`,
    ],
    targetSeconds: 30,
  };
};

const ACCEPTES: Readonly<Record<Type, readonly string[]>> = {
  nombre: ['nombre', 'un nombre', 'nombre entier', 'un nombre entier', 'entier'],
  mot: ['mot', 'un mot', 'chaîne de caractères', 'une chaîne de caractères', 'chaîne', 'texte', 'un texte'],
  booléen: ['booléen', 'un booléen', 'booleen', 'un booleen'],
  liste: ['liste', 'une liste', 'collection', 'une collection'],
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const bon = rng.pick(TYPES);
  const d = rng.pick(DONNEES[bon]);
  return {
    prompt: `Un objet connecté envoie ${d}. Écris le type de cette donnée : nombre, mot, booléen ou liste.`,
    ...saisie(
      ACCEPTES[bon],
      TYPES.filter((t) => t !== bon).map((t) => [t, `${EXPLICATION[t]} Ce n’est pas le cas ici.`] as const),
    ),
    hint: 'Pense à ce que la donnée contient : un nombre, un texte, vrai ou faux, ou plusieurs valeurs.',
    steps: [
      'Lis la donnée et demande-toi quelle forme elle prend.',
      `Retiens ceci : ${EXPLICATION[bon].charAt(0).toLowerCase()}${EXPLICATION[bon].slice(1)}`,
      `Écris **${bon}**.`,
    ],
    targetSeconds: 35,
  };
};

const BITS: readonly { sujet: string; il: string; etat: string; autre: string }[] = [
  { sujet: 'la porte', il: 'elle', etat: 'ouverte', autre: 'fermée' },
  { sujet: 'la lampe', il: 'elle', etat: 'allumée', autre: 'éteinte' },
  { sujet: 'le bouton', il: 'il', etat: 'appuyé', autre: 'relâché' },
  { sujet: 'la fenêtre', il: 'elle', etat: 'ouverte', autre: 'fermée' },
];

const suiteBits = (rng: Rng, longueur: number, uns: number): number[] =>
  rng.shuffle([...Array.from({ length: uns }, () => 1), ...Array.from({ length: longueur - uns }, () => 0)]);

const niveau4 = (rng: Rng): QuestionDraft => {
  const b = rng.pick(BITS);
  const uns = rng.int(2, 5);
  const suite = suiteBits(rng, 8, uns);
  const zeros = 8 - uns;
  return {
    prompt: `Un capteur envoie un bit par seconde : 1 si ${b.sujet} est ${b.etat}, 0 ${b.il === 'il' ? 's’il' : 'si elle'} est ${b.autre}. Il envoie : ${suite.join(' ')}. Écris pendant combien de secondes ${b.sujet} est ${b.etat}.`,
    answer: num(uns),
    traps: traps(r(uns), [
      [zeros, `Les bits à 0 indiquent que ${b.sujet} est ${b.autre} : ne les compte pas.`],
      [8, 'Il y a huit bits en tout : certains valent 0.'],
    ]),
    hint: 'Un bit vaut 1 ou 0 : compte seulement les bits qui ont la valeur donnée pour « oui ».',
    steps: [
      `Retiens le sens des bits : 1 veut dire « ${b.etat} ».`,
      'Écarte les bits égaux à 0, puis compte les bits égaux à 1.',
      `Écris **${uns}**.`,
    ],
    targetSeconds: 45,
  };
};

interface Ensemble {
  readonly sujet: string;
  readonly capteurNombre: [string, string];
  readonly capteurBooleen: [string, string];
  readonly actionneurBooleen: [string, string];
  readonly actionneurMot: [string, string];
}

const ENSEMBLES: readonly Ensemble[] = [
  {
    sujet: 'Une serre connectée',
    capteurNombre: ['la sonde de température', '24'],
    capteurBooleen: ['le contact de la fenêtre', 'vrai'],
    actionneurBooleen: ['le moteur de la fenêtre', 'faux'],
    actionneurMot: ['l’afficheur', '« Serre fermée »'],
  },
  {
    sujet: 'Une maison connectée',
    capteurNombre: ['le capteur de luminosité', '310'],
    capteurBooleen: ['le bouton de la sonnette', 'faux'],
    actionneurBooleen: ['la lampe du couloir', 'vrai'],
    actionneurMot: ['l’écran de l’entrée', '« Bienvenue »'],
  },
  {
    sujet: 'Un jardin connecté',
    capteurNombre: ['la sonde d’humidité', '42'],
    capteurBooleen: ['le détecteur de pluie', 'vrai'],
    actionneurBooleen: ['la pompe', 'faux'],
    actionneurMot: ['l’écran du jardin', '« Arrosage terminé »'],
  },
];

const niveau5 = (rng: Rng): QuestionDraft => {
  const e = rng.pick(ENSEMBLES);
  const messages = rng.shuffle([
    {
      texte: `${maj(e.capteurNombre[0])} envoie ${e.capteurNombre[1]} à l’application.`,
      desc: 'une mesure de type nombre',
    },
    {
      texte: `${maj(e.capteurBooleen[0])} envoie ${e.capteurBooleen[1]} à l’application.`,
      desc: 'une mesure de type booléen',
    },
    {
      texte: `L’application envoie ${e.actionneurBooleen[1]} à ${e.actionneurBooleen[0]}.`,
      desc: 'un ordre de type booléen',
    },
    { texte: `L’application envoie ${e.actionneurMot[1]} à ${e.actionneurMot[0]}.`, desc: 'un ordre de type mot' },
  ]);
  const [q1, q2] = rng.shuffle(messages).slice(0, 2) as [(typeof messages)[number], (typeof messages)[number]];
  const options = messages.map((_, i) => `Message ${i + 1}`);
  return {
    prompt: `${e.sujet} échange quatre messages. Une mesure vient d’un capteur ; un ordre va vers un actionneur. Choisis le message qui contient ${q1.desc}, puis celui qui contient ${q2.desc}.`,
    figure: {
      kind: 'document',
      title: 'Messages échangés',
      lines: messages.map((m, i) => `Message ${i + 1} : ${m.texte}`),
    },
    answer: {
      kind: 'cloze',
      parts: ['Premier message : ', '. Second message : ', '.'],
      blanks: [q1, q2].map((q) => ({ mode: 'list' as const, options, correct: messages.indexOf(q) })),
    },
    hint: 'Pour chaque message, cherche qui envoie, puis lis la valeur.',
    steps: [
      'Repère qui envoie chaque message. Un capteur envoie une mesure, l’application envoie un ordre.',
      'Lis ensuite la valeur : un nombre, un mot entre guillemets, ou vrai/faux.',
      `Choisis **Message ${messages.indexOf(q1) + 1}**, puis **Message ${messages.indexOf(q2) + 1}**.`,
    ],
    targetSeconds: 80,
  };
};

export const donneesEchangees = notion(
  {
    id: 't4-donnees-echangees',
    title: 'Données échangées',
    memo: [
      'Un objet connecté envoie des **données** (la mesure d’un capteur) ou en reçoit (l’ordre d’un actionneur).',
      'Un **type de donnée** dit sa forme : nombre, mot, **booléen** (vrai ou faux) ou **collection** (une liste) de valeurs.',
      'Un **bit** vaut 0 ou 1 : il peut représenter un booléen, par exemple 1 pour « ouverte ».',
    ],
    classe: '4e',
    attendu: 'Interfacer un objet technique avec un réseau',
    sources: ['academie-donnee'],
    sens: [
      {
        type: 'usage',
        text: 'Les données d’un capteur, comme une mesure, servent d’entrée au programme d’un objet.',
        source: PROGRAMME,
        citation:
          'entrées ou sorties d’un programme (données issues par exemple de capteurs IHM et sorties pouvant être en lien avec un actionneur, fichiers)',
      },
    ],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);
