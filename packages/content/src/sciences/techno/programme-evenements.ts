import { num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { maj, notion, ordre, qcm, saisie } from './outils.ts';

// ——— Programme d'un objet communicant : un événement déclenche une séquence d'instructions ———

interface Scenario {
  readonly objet: string;
  readonly capteur: string;
  readonly evenement: string;
  readonly actions: readonly [string, string, string];
}

const SCENARIOS: readonly Scenario[] = [
  {
    objet: 'une porte automatique',
    capteur: 'le capteur de présence',
    evenement: 'une personne s’approche de la porte',
    actions: ['le moteur ouvre la porte', 'la porte reste ouverte 5 secondes', 'le moteur ferme la porte'],
  },
  {
    objet: 'un éclairage de couloir',
    capteur: 'le capteur de mouvement',
    evenement: 'un mouvement est détecté dans le couloir',
    actions: ['la lampe s’allume', 'la lampe reste allumée 30 secondes', 'la lampe s’éteint'],
  },
  {
    objet: 'une sonnette connectée',
    capteur: 'le bouton de la sonnette',
    evenement: 'un visiteur appuie sur le bouton',
    actions: ['la sonnerie retentit', 'un message part vers le téléphone', 'la sonnerie s’arrête'],
  },
  {
    objet: 'une serre connectée',
    capteur: 'la sonde de température',
    evenement: 'la température dépasse 30 °C',
    actions: ['le moteur ouvre la fenêtre', 'le ventilateur démarre', 'un message part vers l’application'],
  },
  {
    objet: 'un arrosage automatique',
    capteur: 'la sonde d’humidité',
    evenement: 'la terre devient trop sèche',
    actions: ['la pompe démarre', 'l’eau coule pendant 5 secondes', 'la pompe s’arrête'],
  },
  {
    objet: 'une alarme de porte',
    capteur: 'le contact de la porte',
    evenement: 'la porte s’ouvre',
    actions: ['la sirène sonne', 'la lampe clignote', 'un message part vers le téléphone'],
  },
];

const niveau1 = (rng: Rng): QuestionDraft => {
  const s = rng.pick(SCENARIOS);
  const [a1, a2] = rng.shuffle(s.actions) as [string, string, string];
  const trois = rng.shuffle([s.evenement, a1, a2]);
  return {
    prompt: `Dans ${s.objet}, trois choses se produisent : ${trois.join(' ; ')}. Choisis celle qui déclenche les deux autres.`,
    ...qcm(rng, maj(s.evenement), [
      { label: maj(a1), why: 'C’est une action du programme : elle est déclenchée, elle ne déclenche pas.' },
      { label: maj(a2), why: 'C’est une action du programme : elle est déclenchée, elle ne déclenche pas.' },
    ]),
    hint: 'Cherche ce qui arrive en premier, sans que le programme l’ait commandé.',
    steps: [
      'Repère ce qui arrive en premier, avant toute action de l’objet.',
      'Retiens ceci : un événement survient et lance la séquence ; les actions suivent.',
      `Choisis **${s.evenement}**.`,
    ],
    targetSeconds: 25,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  const s = rng.pick(SCENARIOS);
  const autre = rng.pick(SCENARIOS.filter((x) => x !== s));
  return {
    prompt: `${maj(s.objet)} lance cette séquence : ${s.actions[0]}, puis ${s.actions[1]}. Choisis l’événement qui la déclenche.`,
    ...qcm(rng, maj(s.evenement), [
      {
        label: maj(s.capteur),
        why: 'C’est le capteur : il fournit l’information, mais ce n’est pas ce qui se produit.',
      },
      { label: maj(autre.evenement), why: 'Cet événement appartient à un autre objet.' },
      { label: maj(s.actions[2]), why: 'C’est une action du programme : elle est déclenchée, elle ne déclenche pas.' },
    ]),
    hint: 'L’événement est un fait qui se produit ; le capteur est l’appareil qui le détecte.',
    steps: [
      'Lis la séquence, puis demande-toi ce qui a pu la lancer.',
      'Écarte le capteur : c’est un appareil, pas un fait qui se produit.',
      `Choisis **${s.evenement}**.`,
    ],
    targetSeconds: 35,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const s = rng.pick(SCENARIOS);
  const suite = [
    maj(s.evenement),
    'Le programme reçoit l’information',
    'Le programme lance la séquence d’instructions',
    maj(s.actions[0]),
    maj(s.actions[1]),
  ];
  return {
    prompt: `Dans ${s.objet}, un événement lance cette séquence : ${s.actions[0]}, puis ${s.actions[1]}. Range ces étapes dans l’ordre où elles se produisent.`,
    answer: ordre(rng, suite),
    hint: 'Le programme ne démarre sa séquence qu’après avoir reçu l’information de l’événement.',
    steps: [
      'Cherche ce qui se produit en premier : l’événement.',
      'Place ensuite le moment où le programme reçoit l’information, puis lance la séquence.',
      `Termine par les actions, dans l’ordre donné par l’énoncé : **${suite.slice(3).join(' → ')}**.`,
    ],
    targetSeconds: 55,
  };
};

const niveau4 = (rng: Rng): QuestionDraft => {
  const s = rng.pick(SCENARIOS);
  const autres = rng.shuffle(SCENARIOS.filter((x) => x !== s)).slice(0, 3);
  const k = rng.int(1, 3);
  const autresFaits = [...autres, ...autres].slice(0, 5 - k).map((x) => x.evenement);
  const lignes = rng.shuffle([...Array.from({ length: k }, () => s.evenement), ...autresFaits]);
  const total = lignes.length;
  return {
    prompt: `${maj(s.objet)} exécute sa séquence à chaque fois que ceci se produit : « ${s.evenement} ». Lis le journal, puis écris combien de fois la séquence se déclenche.`,
    figure: {
      kind: 'document',
      title: 'Journal de la journée',
      lines: lignes.map((l, i) => `Fait ${i + 1} : ${l}.`),
    },
    answer: num(k),
    traps: traps(r(k), [
      [
        total,
        'Tous les faits du journal ne comptent pas : seuls ceux qui sont l’événement du programme déclenchent la séquence.',
      ],
      [k * 3, 'Les actions ne se comptent pas ici : on cherche combien de fois la séquence démarre.'],
      [k + 1, 'Compte seulement les faits identiques à l’événement du programme.'],
    ]),
    hint: 'Souligne dans le journal les faits identiques à l’événement du programme, puis compte-les.',
    steps: [
      `Repère l’événement du programme : ${s.evenement}.`,
      'Lis chaque fait du journal et garde seulement ceux qui lui sont identiques.',
      `Compte-les : la séquence se déclenche **${k}** fois.`,
    ],
    targetSeconds: 50,
  };
};

interface Objet {
  readonly nom: string;
  readonly de: string;
  readonly depart: string;
  readonly etat1: readonly string[];
  readonly etat2: readonly string[];
  readonly ev1: string;
  readonly act1: string;
  readonly ev2: string;
  readonly act2: string;
  readonly bruits: readonly [string, string];
}

const OBJETS: readonly Objet[] = [
  {
    nom: 'la lampe',
    de: 'de la lampe',
    depart: 'éteinte',
    etat1: ['allumée', 'allumé', 'la lampe est allumée', 'elle est allumée'],
    etat2: ['éteinte', 'éteint', 'la lampe est éteinte', 'elle est éteinte'],
    ev1: 'on appuie sur le bouton',
    act1: 'allumer la lampe',
    ev2: 'la porte s’ouvre',
    act2: 'éteindre la lampe',
    bruits: ['un chat passe devant la fenêtre', 'la sonnerie du collège retentit'],
  },
  {
    nom: 'le ventilateur',
    de: 'du ventilateur',
    depart: 'arrêté',
    etat1: [
      'en marche',
      'marche',
      'allumé',
      'démarré',
      'en fonctionnement',
      'il est en marche',
      'le ventilateur est en marche',
    ],
    etat2: ['arrêté', 'éteint', 'à l’arrêt', 'il est arrêté', 'le ventilateur est arrêté'],
    ev1: 'la température dépasse 28 °C',
    act1: 'démarrer le ventilateur',
    ev2: 'la température passe sous 24 °C',
    act2: 'arrêter le ventilateur',
    bruits: ['une porte claque', 'la lumière s’allume'],
  },
  {
    nom: 'le portail',
    de: 'du portail',
    depart: 'fermé',
    etat1: ['ouvert', 'le portail est ouvert', 'il est ouvert'],
    etat2: ['fermé', 'le portail est fermé', 'il est fermé'],
    ev1: 'on appuie sur le bouton vert',
    act1: 'ouvrir le portail',
    ev2: 'on appuie sur le bouton rouge',
    act2: 'fermer le portail',
    bruits: ['un vélo passe dans la rue', 'on appuie sur le bouton bleu'],
  },
];

const niveau5 = (rng: Rng): QuestionDraft => {
  const o = rng.pick(OBJETS);
  // Au moins un événement programmé ; le dernier événement programmé fixe l'état final.
  const dernier = rng.int(1, 2);
  const avant = rng.int(0, 1) === 0 ? [] : [rng.int(1, 2) === 1 ? o.ev1 : o.ev2];
  const journal = [...avant, o.bruits[0], dernier === 1 ? o.ev1 : o.ev2, ...(rng.int(0, 1) === 0 ? [o.bruits[1]] : [])];
  const final = dernier === 1 ? o.etat1 : o.etat2;
  const autre = dernier === 1 ? o.etat2 : o.etat1;
  return {
    prompt: `Au début, ${o.nom} est ${o.depart}. Lis les règles du programme et le journal, puis écris l’état ${o.de} à la fin.`,
    figure: {
      kind: 'document',
      title: 'Programme et journal',
      lines: [
        `Quand ${o.ev1} : ${o.act1}.`,
        `Quand ${o.ev2} : ${o.act2}.`,
        ...journal.map((j, i) => `Fait ${i + 1} : ${j}.`),
      ],
    },
    ...saisie(
      final,
      autre.map(
        (e) => [e, 'Ce n’est pas l’état final : relis le dernier fait qui déclenche une règle du programme.'] as const,
      ),
    ),
    hint: 'Les faits qui ne figurent dans aucune règle ne changent rien : suis seulement les autres, dans l’ordre.',
    steps: [
      'Écarte dans le journal les faits qui ne figurent dans aucune règle.',
      'Applique les règles qui restent, dans l’ordre du journal.',
      `Écris l’état obtenu en dernier : **${final[0]}**.`,
    ],
    targetSeconds: 70,
  };
};

export const programmeEvenements = notion(
  {
    id: 't4-programme-evenements',
    title: 'Programme et événements',
    memo: [
      'Un **événement** est un fait qui se produit : un appui sur un bouton, une mesure qui dépasse un seuil.',
      'Il déclenche une **séquence** d’instructions ; le **capteur** fournit l’information, l’**actionneur** exécute l’action.',
      'Un fait qui ne figure dans aucune règle du programme ne déclenche rien.',
    ],
    classe: '4e',
    attendu: 'déclenchement d’une séquence d’instructions par un événement',
    sources: ['academie-evenement'],
    sens: [
      {
        type: 'usage',
        text: 'Un appui sur un bouton ou une mesure peut lancer les instructions d’un objet connecté.',
        source: PROGRAMME,
        citation: 'déclenchement d’une séquence d’instructions par un événement',
      },
    ],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);
