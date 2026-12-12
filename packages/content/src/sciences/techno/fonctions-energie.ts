import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { association, maj, notion, ordre, qcm, saisie } from './outils.ts';
import {
  FONCTIONS_ENERGIE as F,
  ROLE_ENERGIE,
  de,
  reponsePaires,
  SYSTEMES_ENERGIE,
  type FonctionEnergie,
  type SystemeEnergie,
} from './systemes.ts';

// ——— Fonctions de la chaîne d'énergie : alimenter, distribuer, convertir, transmettre ———

const POURQUOI: Readonly<Record<FonctionEnergie, string>> = {
  alimenter: 'Alimenter, c’est fournir l’énergie au système, au début de la chaîne.',
  distribuer: 'Distribuer, c’est laisser passer ou non l’énergie : un choix « passe ou ne passe pas ».',
  convertir: 'Convertir, c’est changer la forme de l’énergie, par exemple électrique en mouvement.',
  transmettre: 'Transmettre, c’est faire circuler l’énergie d’un constituant à un autre, jusqu’à l’action.',
};

/** Trois bulles : lire ce qu'on cherche, se rappeler la fonction, conclure. */
const etapes = (f: FonctionEnergie, depart: string, geste: 'Choisis' | 'Écris' = 'Écris') => [
  depart,
  `Rappelle-toi la règle. ${POURQUOI[f]}`,
  `${geste} le verbe qui convient : **${f}**.`,
];

/** Réponse écrite : le verbe de la fonction ; les autres fonctions sont des erreurs expliquées. */
const verbe = (bonne: FonctionEnergie) =>
  saisie(
    [bonne, `${bonne} l’énergie`, ...(bonne === 'alimenter' ? ['alimenter en énergie'] : [])],
    [
      ...F.filter((f) => f !== bonne).map((f) => [f, POURQUOI[f]] as const),
      ['acquérir', 'Acquérir est une fonction de la chaîne d’information : prélever des informations.'],
      ['fournir', 'Fournir décrit un rôle : le nom de la fonction qui fournit l’énergie est « alimenter ».'],
      ['transformer', 'Transformer l’énergie, c’est la fonction qui porte le nom « convertir ».'],
      ['stocker', 'Stocker, c’est garder en réserve : ce n’est pas l’un des quatre verbes à retenir ici.'],
    ],
  );

const fiche = (s: SystemeEnergie, lignes: readonly string[]) => ({
  kind: 'document' as const,
  title: `Fiche : ${s.nom}`,
  lines: [...lignes.map(maj), `Action attendue : ${s.action}.`],
});

const niveau1 = (rng: Rng): QuestionDraft => {
  const f = rng.pick(F);
  return {
    prompt: `Dans la chaîne d’énergie, quelle fonction consiste à ${ROLE_ENERGIE[f]} ?`,
    ...qcm(rng, f, [
      { label: 'acquérir', why: 'Acquérir appartient à la chaîne d’information : prélever des informations.' },
      { label: 'traiter', why: 'Traiter appartient à la chaîne d’information : exécuter le programme.' },
    ]),
    hint: 'Relis le rôle demandé, puis essaie chaque verbe proposé dans une phrase : « il sert à… l’énergie ».',
    steps: etapes(f, `Lis le rôle demandé : « ${ROLE_ENERGIE[f]} ».`, 'Choisis'),
    targetSeconds: 25,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const paires = rng
      .shuffle(F)
      .slice(0, 3)
      .map((f) => [f, ROLE_ENERGIE[f]] as const);
    return {
      prompt: `Associe chaque fonction de la chaîne d’énergie à son rôle : ${paires.map((p) => p[0]).join(', ')}.`,
      answer: association(rng, paires),
      hint: 'Commence par le verbe que tu connais le mieux, puis avance un par un.',
      steps: [
        'Lis chaque verbe : il désigne un rôle précis.',
        'Imagine le trajet de l’énergie, du début jusqu’à l’action.',
        ...reponsePaires(paires),
      ],
      targetSeconds: 45,
    };
  }
  const s = rng.pick(SYSTEMES_ENERGIE);
  const f = rng.pick(F);
  return {
    prompt: `Dans ${s.nom}, quelle fonction assure ce constituant : ${s.constituants[f]} ?`,
    ...qcm(
      rng,
      f,
      F.filter((x) => x !== f).map((x) => ({ label: x, why: POURQUOI[x] })),
    ),
    hint: 'Ce constituant fournit-il l’énergie, la laisse-t-il passer, la change-t-il ou la fait-il avancer ?',
    steps: etapes(f, `Observe ${s.constituants[f]} : il sert à ${ROLE_ENERGIE[f]}.`, 'Choisis'),
    targetSeconds: 35,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 2) === 0) {
    const s = rng.pick(SYSTEMES_ENERGIE);
    return {
      prompt: `Dans ${s.nom}, range les quatre fonctions de la chaîne d’énergie, de la source d’énergie à l’action (${s.action}).`,
      answer: ordre(rng, F),
      hint: 'On part de la réserve ou de l’arrivée d’énergie et on avance jusqu’au mouvement.',
      steps: [
        'Pars de la source : l’énergie doit d’abord être fournie.',
        'Suis l’énergie : elle passe ou non, puis elle change de forme.',
        `Termine par l’action et range ainsi : **${F.join(' → ')}**.`,
      ],
      targetSeconds: 50,
    };
  }
  const f = rng.pick(F);
  return {
    prompt: `Écris le verbe qui nomme cette fonction de la chaîne d’énergie : ${ROLE_ENERGIE[f]}.`,
    ...verbe(f),
    hint: 'Il y a quatre verbes : pense au trajet de l’énergie, du début jusqu’à l’action.',
    steps: etapes(f, `Lis le rôle demandé : « ${ROLE_ENERGIE[f]} ».`),
    targetSeconds: 35,
  };
};

interface Cas {
  readonly texte: string;
  readonly fonction: FonctionEnergie;
}

const CAS: readonly Cas[] = [
  { texte: 'Les piles d’une lampe torche fournissent l’énergie à la lampe.', fonction: 'alimenter' },
  { texte: 'La prise de courant apporte l’énergie à un grille-pain.', fonction: 'alimenter' },
  {
    texte: 'Sur ordre du programme, un relais laisse passer ou coupe le courant vers un moteur.',
    fonction: 'distribuer',
  },
  { texte: 'L’usager appuie sur un interrupteur pour ouvrir ou fermer le circuit.', fonction: 'distribuer' },
  { texte: 'Une lampe reçoit de l’énergie électrique et émet de la lumière.', fonction: 'convertir' },
  { texte: 'Un radiateur électrique produit de la chaleur à partir du courant.', fonction: 'convertir' },
  { texte: 'Un vérin électrique produit un mouvement en ligne droite à partir du courant.', fonction: 'convertir' },
  { texte: 'Une chaîne de vélo amène le mouvement du pédalier jusqu’à la roue arrière.', fonction: 'transmettre' },
  { texte: 'Des engrenages font passer la rotation du moteur aux fouets d’un batteur.', fonction: 'transmettre' },
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CAS);
  return {
    prompt: `${c.texte} Quelle fonction de la chaîne d’énergie est décrite ? Écris le verbe.`,
    ...verbe(c.fonction),
    hint: 'Regarde ce qui arrive à l’énergie. Est-elle fournie, bloquée ou non, changée, déplacée ?',
    steps: etapes(c.fonction, 'Repère dans la phrase ce qui arrive à l’énergie.'),
    targetSeconds: 40,
  };
};

const PANNES: readonly { fonction: FonctionEnergie; constat: (s: SystemeEnergie) => string }[] = [
  {
    fonction: 'alimenter',
    constat: (s) => `Aucune énergie ne sort de ${s.constituants.alimenter}, alors que le reste est en bon état.`,
  },
  {
    fonction: 'distribuer',
    constat: (s) =>
      `L’énergie arrive jusqu’à ${s.constituants.distribuer}, qui reçoit bien la commande de marche, mais ne laisse jamais passer le courant.`,
  },
  {
    fonction: 'convertir',
    constat: (s) => `Le courant arrive bien à ${s.constituants.convertir}, mais aucun mouvement n’est produit.`,
  },
  {
    fonction: 'transmettre',
    constat: (s) =>
      `Pendant l’essai, ${s.constituants.convertir} tourne, mais le mouvement n’arrive pas jusqu’au bout : le système ne parvient pas à ${s.action}.`,
  },
];

/** « à le moteur » → « au moteur » (couvre aussi « jusqu’à le relais »). */
const contracte = (t: string) => t.replaceAll('à le ', 'au ').replaceAll('de le ', 'du ');

const niveau5 = (rng: Rng): QuestionDraft => {
  const s = rng.pick(SYSTEMES_ENERGIE);
  const suite = F.map((f) => maj(s.constituants[f]));
  if (rng.int(0, 2) === 0) {
    return {
      prompt: `Lis la fiche ${de(s.nom)}. Range ses constituants dans l’ordre de la chaîne d’énergie, de la source jusqu’à l’action.`,
      figure: fiche(
        s,
        rng.shuffle(suite).map((c) => `Constituant : ${c.toLowerCase()}.`),
      ),
      answer: ordre(rng, suite),
      hint: 'Attribue d’abord une fonction à chaque constituant.',
      steps: [
        'Cherche d’abord le constituant qui fournit l’énergie.',
        'Suis l’énergie : trouve qui la laisse passer, puis qui la change de forme.',
        `Termine par le mécanisme et range ainsi : **${suite.join(' → ')}**.`,
      ],
      targetSeconds: 60,
    };
  }
  const p = rng.pick(PANNES);
  return {
    prompt: `${contracte(p.constat(s))} Quelle fonction de la chaîne d’énergie n’est plus assurée ? Écris le verbe.`,
    figure: fiche(
      s,
      rng.shuffle(suite).map((c) => `Constituant : ${c.toLowerCase()}.`),
    ),
    ...verbe(p.fonction),
    hint: 'Suis l’énergie constituant par constituant : à quel endroit le trajet s’arrête-t-il ?',
    steps: [
      'Suis l’énergie sur la fiche, constituant par constituant.',
      `Repère où le trajet s’arrête : ici, avec ${s.constituants[p.fonction]}.`,
      `Écris la fonction qui n’est plus assurée : **${p.fonction}**.`,
    ],
    targetSeconds: 60,
  };
};

export const fonctionsEnergie = notion(
  {
    id: 't4-fonctions-energie',
    title: 'Les fonctions de la chaîne d’énergie',
    memo: [
      'La **chaîne d’énergie** permet à un système d’agir avec l’énergie qu’il reçoit.',
      'Retiens quatre verbes : alimenter, distribuer, convertir, transmettre.',
      'Exemple d’une perceuse à colonne : la prise alimente, l’interrupteur distribue, le moteur convertit, la courroie transmet.',
    ],
    classe: '4e',
    sens: [
      {
        type: 'usage',
        text: 'Sur une trottinette électrique, le moteur transforme l’énergie électrique en mouvement.',
        source: 'eduscol-sti-trottinette',
        citation: "C'est le moteur qui transforme l'énergie électrique en énergie cinétique (mouvement).",
      },
    ],
    attendu: 'Identifier les constituants d’une chaîne d’énergie et les associer à leurs fonctions',
    sources: ['eduscol-sti-chaine-energie', 'eduscol-sti-alimenter-distribuer', 'eduscol-sti-trottinette'],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);
