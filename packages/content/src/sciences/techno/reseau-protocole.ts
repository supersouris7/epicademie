import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { maj, notion, qcm, saisie } from './outils.ts';

// ——— Réseau local, Internet, protocole de communication, routeur : reconnaître et dépanner ———

type Terme = 'réseau local' | 'Internet' | 'protocole' | 'routeur';
const TERMES: readonly Terme[] = ['réseau local', 'Internet', 'protocole', 'routeur'];

const NOM: Readonly<Record<Terme, string>> = {
  'réseau local': 'un réseau local',
  Internet: 'Internet',
  protocole: 'un protocole de communication',
  routeur: 'un routeur',
};

const DEFINITIONS: Readonly<Record<Terme, readonly string[]>> = {
  'réseau local': [
    'des appareils reliés entre eux dans un lieu limité, comme une salle',
    'un ensemble de postes reliés entre eux dans un même bâtiment',
    'les appareils d’un même atelier, reliés entre eux pour échanger des données',
  ],
  Internet: [
    'le réseau mondial qui relie de très nombreux réseaux',
    'le réseau qui relie des réseaux du monde entier',
    'le réseau mondial auquel se relient les réseaux des collèges, des musées et des entreprises',
  ],
  protocole: [
    'l’ensemble des règles communes que deux appareils suivent pour s’échanger des données',
    'des règles communes qui permettent à deux appareils de se comprendre',
    'le format et les règles d’échange que deux appareils respectent tous les deux',
  ],
  routeur: [
    'un appareil qui fait passer les données d’un réseau à un autre',
    'un appareil qui transmet des paquets d’un réseau vers un autre',
    'l’appareil placé entre deux réseaux pour faire passer les données de l’un à l’autre',
  ],
};
const DEFINITION = (t: Terme) => DEFINITIONS[t][0] ?? '';

const SITUATIONS: Readonly<Record<Terme, readonly string[]>> = {
  'réseau local': [
    'Trois ordinateurs de la salle de technologie partagent une imprimante, sans sortir de la pièce.',
    'Les postes du CDI sont branchés au même commutateur et partagent les mêmes dossiers.',
    'Deux ordinateurs d’un atelier sont reliés par un câble à un commutateur et s’échangent des fichiers.',
  ],
  Internet: [
    'Un élève ouvre, depuis le collège, le site d’un musée situé dans un autre pays.',
    'Une application envoie une photo vers un serveur situé à l’autre bout de la planète.',
    'Des millions de réseaux de pays différents sont reliés entre eux.',
  ],
  protocole: [
    'Deux appareils sont bien reliés, mais l’un écrit ses messages dans un format que l’autre ne sait pas lire.',
    'Un objet connecté et une tablette ne suivent pas les mêmes règles pour s’envoyer des messages.',
    'Un ordinateur et une imprimante sont branchés, mais l’imprimante ne reconnaît pas la façon dont l’ordinateur écrit ses messages.',
  ],
  routeur: [
    'Le réseau d’une salle doit échanger des données avec le réseau de la salle voisine.',
    'Un appareil fait passer les paquets du réseau du collège vers un autre réseau.',
    'Entre deux réseaux, un appareil transmet les paquets de l’un vers l’autre.',
  ],
};

const POURQUOI = (t: Terme) => `${maj(NOM[t])} désigne ${DEFINITION(t)}.`;
const autres = (t: Terme) => TERMES.filter((x) => x !== t);

const niveau1 = (rng: Rng): QuestionDraft => {
  const bon = rng.pick(TERMES);
  return {
    prompt: `Choisis le terme qui correspond à cette description : ${rng.pick(DEFINITIONS[bon])}.`,
    ...qcm(
      rng,
      NOM[bon],
      rng
        .shuffle(autres(bon))
        .slice(0, 2)
        .map((t) => ({ label: NOM[t], why: POURQUOI(t) })),
    ),
    hint: 'Cherche les mots clés : lieu limité, mondial, règles communes ou passage entre réseaux.',
    steps: [
      'Lis la description, puis repère ses mots clés.',
      `Retiens ceci : ${NOM[bon]} désigne ${DEFINITION(bon)}.`,
      `Choisis **${NOM[bon]}**.`,
    ],
    targetSeconds: 25,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  const bon = rng.pick(TERMES);
  return {
    prompt: `${rng.pick(SITUATIONS[bon])} Choisis le terme qui convient.`,
    ...qcm(
      rng,
      NOM[bon],
      autres(bon).map((t) => ({ label: NOM[t], why: `${POURQUOI(t)} Ce n’est pas le cas ici.` })),
    ),
    hint: 'Demande-toi : est-ce un lieu limité, le monde entier, des règles ou un passage entre deux réseaux ?',
    steps: [
      'Lis la situation et repère ce qui est décrit.',
      `Compare avec chaque terme : ${NOM[bon]} désigne ${DEFINITION(bon)}.`,
      `Choisis **${NOM[bon]}**.`,
    ],
    targetSeconds: 35,
  };
};

const ACCEPTES: Readonly<Record<Terme, readonly string[]>> = {
  'réseau local': ['réseau local', 'le réseau local', 'un réseau local', 'reseau local'],
  Internet: ['internet', 'l’internet', "l'internet", 'le réseau mondial', 'réseau mondial'],
  protocole: [
    'protocole',
    'un protocole',
    'le protocole',
    'protocole de communication',
    'un protocole de communication',
    'le protocole de communication',
  ],
  routeur: ['routeur', 'un routeur', 'le routeur'],
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const bon = rng.pick(TERMES);
  return {
    prompt: `${rng.pick(SITUATIONS[bon])} Écris le terme qui convient : réseau local, Internet, protocole ou routeur.`,
    ...saisie(
      ACCEPTES[bon],
      autres(bon).map((t) => [t, `${POURQUOI(t)} Ce n’est pas le cas ici.`] as const),
    ),
    hint: 'Relis la situation : cherche ce qui est limité, mondial, commun aux deux appareils ou entre deux réseaux.',
    steps: [
      'Lis la situation et repère ce qui est décrit.',
      `Retiens ceci : ${NOM[bon]} désigne ${DEFINITION(bon)}.`,
      `Écris **${bon}**.`,
    ],
    targetSeconds: 40,
  };
};

type Cause = 'liaison' | 'commutateur' | 'routeur' | 'protocole';
const CAUSES: readonly Cause[] = ['liaison', 'commutateur', 'routeur', 'protocole'];

interface Cas {
  readonly defaut: string;
  readonly ok: string;
  readonly panne: readonly string[];
  readonly why: string;
  readonly accepte: readonly string[];
}

const CAS: Readonly<Record<Cause, Cas>> = {
  liaison: {
    defaut: 'Le câble du poste B2 est débranché.',
    ok: 'Tous les câbles des postes sont bien branchés.',
    panne: [
      'Un seul poste de la salle B ne reçoit plus rien, alors que les autres fonctionnent.',
      'Seule l’imprimante de la salle B reste hors réseau, les postes voisins fonctionnent.',
      'Un poste de la salle B affiche « pas de connexion », mais ses voisins naviguent normalement.',
    ],
    why: 'Un seul poste est coupé : son câble, donc sa liaison, est en cause.',
    accepte: ['liaison', 'la liaison', 'une liaison', 'câble', 'le câble', 'un câble'],
  },
  commutateur: {
    defaut: 'Le commutateur de la salle B est éteint.',
    ok: 'Le commutateur de la salle B est allumé, ses voyants clignotent.',
    panne: [
      'Aucun poste de la salle B ne communique, même avec ses voisins.',
      'Tous les postes de la salle B ont perdu leur accès au réseau en même temps.',
      'Dans la salle B, plus aucun poste n’échange de fichiers avec un autre.',
    ],
    why: 'Tous les postes de la salle sont branchés au commutateur : s’il s’arrête, plus rien ne passe.',
    accepte: ['commutateur', 'le commutateur', 'un commutateur', 'switch', 'le switch'],
  },
  routeur: {
    defaut: 'Le routeur entre les deux salles est éteint.',
    ok: 'Le routeur entre les deux salles est allumé.',
    panne: [
      'Les postes de chaque salle se voient entre eux, mais aucun ne joint l’autre salle.',
      'Chaque salle fonctionne seule : aucun échange n’est possible entre les deux réseaux.',
      'Un poste de la salle A joint ses voisins, mais pas le serveur de la salle B.',
    ],
    why: 'Seul le routeur fait passer les données d’un réseau à l’autre.',
    accepte: ['routeur', 'le routeur', 'un routeur'],
  },
  protocole: {
    defaut: 'Le poste B1 et l’imprimante n’utilisent pas les mêmes règles de communication.',
    ok: 'Tous les appareils utilisent les mêmes règles de communication.',
    panne: [
      'Le poste B1 envoie un document à l’imprimante, qui ne sort que des signes illisibles.',
      'Le poste B1 et l’imprimante sont reliés, mais l’imprimante ne comprend pas ses messages.',
      'Un message arrive bien à l’afficheur, mais il montre des signes sans aucun sens.',
    ],
    why: 'Les appareils communiquent, mais sans règles communes, ils ne se comprennent pas : le protocole est en cause.',
    accepte: [
      'protocole',
      'le protocole',
      'un protocole',
      'protocole de communication',
      'le protocole de communication',
    ],
  },
};

const NOM_CAUSE: Readonly<Record<Cause, string>> = {
  liaison: 'la liaison',
  commutateur: 'le commutateur',
  routeur: 'le routeur',
  protocole: 'le protocole',
};

const niveau4 = (rng: Rng): QuestionDraft => {
  const bon = rng.pick(CAUSES);
  const cas = CAS[bon];
  const panne = rng.pick(cas.panne);
  return {
    prompt: `Dans un réseau local, on constate une panne : ${panne.charAt(0).toLowerCase()}${panne.slice(1)} Écris l’élément en cause : liaison, commutateur, routeur ou protocole.`,
    ...saisie(
      cas.accepte,
      CAUSES.filter((c) => c !== bon).map(
        (c) => [c, `${maj(NOM_CAUSE[c])} n’explique pas cette panne. ${cas.why}`] as const,
      ),
    ),
    hint: 'Compte les appareils touchés : un seul, toute la salle, les deux salles, ou des messages illisibles.',
    steps: [
      'Repère combien d’appareils sont touchés par la panne.',
      `Retiens la raison : ${cas.why.charAt(0).toLowerCase()}${cas.why.slice(1)}`,
      `Écris **${bon}**.`,
    ],
    targetSeconds: 45,
  };
};

const LISTE = CAUSES.map((c) => NOM_CAUSE[c]);

const niveau5 = (rng: Rng): QuestionDraft => {
  const [c1, c2] = rng.shuffle(CAUSES) as [Cause, Cause];
  const [p1, p2] = [rng.pick(CAS[c1].panne), rng.pick(CAS[c2].panne)];
  const constats = rng
    .shuffle(CAUSES)
    .map((c, i) => `Constat ${i + 1} : ${c === c1 || c === c2 ? CAS[c].defaut : CAS[c].ok}`);
  return {
    prompt:
      'Deux salles ont chacune leur réseau local. Lis les constats et les deux pannes, puis choisis l’élément en cause pour chaque panne.',
    figure: {
      kind: 'document',
      title: 'Dossier de dépannage',
      lines: [...constats, `Panne 1 : ${p1}`, `Panne 2 : ${p2}`],
    },
    answer: {
      kind: 'cloze',
      parts: ['Panne 1 : ', '. Panne 2 : ', '.'],
      blanks: [c1, c2].map((c) => ({ mode: 'list' as const, options: LISTE, correct: CAUSES.indexOf(c) })),
    },
    hint: 'Pour chaque panne, cherche le constat qui signale un défaut : les autres éléments fonctionnent.',
    steps: [
      'Lis la panne 1, puis cherche le constat qui montre un défaut.',
      'Fais de même pour la panne 2.',
      `Choisis **${NOM_CAUSE[c1]}**, puis **${NOM_CAUSE[c2]}**.`,
    ],
    targetSeconds: 80,
  };
};

export const reseauProtocole = notion(
  {
    id: 't4-reseau-protocole',
    title: 'Réseau et protocole',
    memo: [
      'Un **réseau local** relie des appareils dans un lieu limité ; **Internet** relie des réseaux du monde entier.',
      'Un **routeur** fait passer les données d’un réseau à un autre.',
      'Un **protocole de communication** est l’ensemble des règles communes qui permettent aux appareils de se comprendre.',
    ],
    classe: '4e',
    attendu:
      'Résoudre des problèmes pour assurer la communication entre les différents terminaux dans un réseau informatique',
    sources: ['ue-reglement-801-2013', 'academie-protocole'],
    sens: [
      {
        type: 'usage',
        text: 'Des règles communes, les protocoles, permettent à des appareils de se connecter entre eux.',
        source: 'academie-protocole',
        citation:
          'Ensemble des règles qui permettent à un utilisateur de se connecter à un réseau, ou à diverses parties de ce réseau de se connecter entre elles.',
      },
    ],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);
