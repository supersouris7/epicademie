import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { relie } from './numerique-kit.ts';
import { association, formes, maj, notion, ordre, qcm, saisie } from './outils.ts';

// ——— Le réseau local : composants, liaisons, topologie, identification des terminaux ———

const TERMINAUX = [
  'un ordinateur portable',
  'une tablette',
  'une imprimante réseau',
  'un téléphone connecté au réseau',
  'un ordinateur fixe',
] as const;

const NON_TERMINAUX: readonly { nom: string; pourquoi: string }[] = [
  {
    nom: 'un commutateur',
    pourquoi: 'Un commutateur relie les appareils et dirige les trames : ce n’est pas un terminal.',
  },
  {
    nom: 'un routeur',
    pourquoi: 'Un routeur fait passer les paquets d’un réseau à un autre : ce n’est pas un terminal.',
  },
  { nom: 'un câble réseau', pourquoi: 'Un câble est une liaison filaire : il transporte les données.' },
  { nom: 'un point d’accès Wi-Fi', pourquoi: 'Un point d’accès donne une liaison sans fil aux appareils.' },
];

const LIAISONS: readonly { texte: string; filaire: boolean }[] = [
  { texte: 'Un ordinateur est branché au commutateur avec un câble.', filaire: true },
  { texte: 'Une tablette rejoint le réseau grâce au Wi-Fi.', filaire: false },
  { texte: 'Un téléphone se connecte au point d’accès sans aucun câble.', filaire: false },
  { texte: 'Une imprimante est reliée au commutateur par un câble.', filaire: true },
];

const niveau1 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const bon = rng.pick(TERMINAUX);
    return {
      prompt:
        'Dans un réseau local, lequel de ces éléments est un terminal, c’est-à-dire un appareil dont on se sert au bout d’une liaison ?',
      ...qcm(
        rng,
        bon,
        rng
          .shuffle(NON_TERMINAUX)
          .slice(0, 2)
          .map((n) => ({ label: n.nom, why: n.pourquoi })),
      ),
      hint: 'Cherche l’appareil qu’une personne utilise pour envoyer ou recevoir des données.',
      steps: [
        'Cherche l’appareil qu’une personne utilise pour envoyer ou recevoir des données.',
        'Écarte les éléments qui servent seulement à relier les appareils.',
        `Garde le terminal : **${bon}**.`,
      ],
      targetSeconds: 25,
    };
  }
  const l = rng.pick(LIAISONS);
  const bonne = l.filaire ? 'une liaison filaire' : 'une liaison sans fil';
  return {
    prompt: `${l.texte} De quel type de liaison s’agit-il ?`,
    ...qcm(rng, bonne, [
      {
        label: l.filaire ? 'une liaison sans fil' : 'une liaison filaire',
        why: l.filaire
          ? 'Un câble transporte ici les données : la liaison n’est pas sans fil.'
          : 'Aucun câble n’est utilisé ici : la liaison n’est pas filaire.',
      },
      {
        label: 'un transport par clé USB',
        why: 'Porter une clé USB d’un appareil à l’autre n’est pas une liaison du réseau.',
      },
    ]),
    hint: 'Y a-t-il un câble entre les deux appareils ?',
    steps: [
      'Regarde ce qui relie les deux appareils.',
      'Cherche un câble : avec lui, la liaison est filaire. Avec le Wi-Fi, elle est sans fil.',
      `Retiens la réponse : **${bonne}**.`,
    ],
    targetSeconds: 25,
  };
};

type Composant = 'commutateur' | 'routeur' | 'serveur' | 'point d’accès Wi-Fi';
const COMPOSANTS: readonly Composant[] = ['commutateur', 'routeur', 'serveur', 'point d’accès Wi-Fi'];

const ROLE: Record<Composant, string> = {
  commutateur: 'distribuer les trames selon l’adresse de destination',
  routeur: 'transmettre des paquets d’un réseau à un autre',
  serveur: 'répondre aux demandes d’autres appareils ou d’utilisateurs connectés',
  'point d’accès Wi-Fi': 'offrir une connexion sans fil à plusieurs appareils',
};

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const trois = rng.shuffle(COMPOSANTS).slice(0, 3);
    const paires = trois.map((c) => [c, ROLE[c]] as const);
    return {
      prompt: `Associe chaque composant à son rôle : ${paires.map((p) => p[0]).join(', ')}.`,
      answer: association(rng, paires),
      hint: 'Repère les mots « trames », « d’un réseau à un autre », « demandes » ou « sans fil ».',
      steps: [
        'Lis chaque rôle et repère son mot important.',
        'Cherche les trames, les deux réseaux, les demandes ou le sans fil.',
        ...relie(paires),
      ],
      targetSeconds: 50,
    };
  }
  const c = rng.pick(COMPOSANTS);
  return {
    prompt: `Quel composant sert à ${ROLE[c]} ?`,
    ...qcm(
      rng,
      c,
      COMPOSANTS.filter((x) => x !== c).map((x) => ({ label: x, why: `Le ${x} sert à ${ROLE[x]}.` })),
    ),
    hint: 'Pense aux mots clés : trames, plusieurs réseaux, demandes, sans fil.',
    steps: [
      'Repère le verbe et les mots importants du rôle.',
      `Souviens-toi : le ${c} sert à ${ROLE[c]}.`,
      `Choisis donc **le ${c}**.`,
    ],
    targetSeconds: 35,
  };
};

/** Trajet d'un message entre deux terminaux reliés au même commutateur. */
const TRAJETS: readonly (readonly [string, string])[] = [
  ['l’ordinateur du bureau', 'l’imprimante'],
  ['le poste de l’atelier', 'le serveur de fichiers'],
  ['le poste de la salle informatique', 'le poste du professeur'],
  ['l’ordinateur d’accueil', 'le poste de la bibliothèque'],
];

const niveau3 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const [depart, arrivee] = rng.pick(TRAJETS);
    const suite = [
      `${maj(depart)} émet les données`,
      'les données suivent la première liaison',
      'le commutateur lit l’adresse de destination',
      'les données suivent la liaison choisie',
      `${maj(arrivee)} reçoit les données`,
    ];
    return {
      prompt: `Un réseau local relie ${depart} et ${arrivee} à un même commutateur. Range les étapes du trajet des données dans l’ordre.`,
      answer: ordre(rng, suite),
      hint: 'Les données partent d’un terminal, passent par le commutateur, puis arrivent à destination.',
      steps: [
        'Pars de l’appareil qui envoie les données.',
        `Suis la première liaison jusqu’au commutateur : **${suite.slice(0, 3).join(' → ')}**.`,
        `Termine jusqu’à l’arrivée : **${suite.slice(3).join(' → ')}**.`,
      ],
      targetSeconds: 55,
    };
  }
  const c = rng.pick(COMPOSANTS.filter((x) => x !== 'point d’accès Wi-Fi'));
  return {
    prompt: `Écris le nom du composant qui sert à ${ROLE[c]}.`,
    ...saisie(
      [...formes(c, 'le'), `un ${c}`, ...(c === 'commutateur' ? [...formes('switch', 'le'), 'un switch'] : [])],
      COMPOSANTS.filter((x) => x !== c).map((x) => [x, `Le ${x} sert à ${ROLE[x]}.`] as const),
    ),
    hint: 'Ce composant fait partie de ceux d’un réseau : relis les verbes du rôle demandé.',
    steps: [
      'Repère les mots importants du rôle demandé.',
      `Souviens-toi : le ${c} sert à ${ROLE[c]}.`,
      `Écris la réponse : **${c}**.`,
    ],
    targetSeconds: 40,
  };
};

interface Poste {
  readonly nom: string;
  readonly id: string;
}

const NOMS_POSTES = ['Poste A', 'Poste B', 'Poste C', 'Imprimante', 'Serveur de fichiers'] as const;

const postes = (rng: Rng, n: number): Poste[] => {
  const numeros = rng.shuffle([11, 12, 13, 14, 15, 16, 17, 18, 19]);
  return rng
    .shuffle(NOMS_POSTES)
    .slice(0, n)
    .map((nom, i) => ({ nom, id: `T-${numeros[i]}` }));
};

const niveau4 = (rng: Rng): QuestionDraft => {
  const sorte = rng.int(0, 2);
  if (sorte === 0) {
    const liste = postes(rng, 4);
    const cible = rng.pick(liste);
    return {
      prompt: `Dans ce réseau local, quel identifiant faut-il indiquer pour envoyer des données à : ${cible.nom} ?`,
      figure: {
        kind: 'document',
        title: 'Terminaux du réseau local',
        lines: liste.map((p) => `${p.nom} : identifiant ${p.id}`),
      },
      ...saisie(
        [cible.id, cible.id.replace('-', ''), cible.id.replace('-', ' ')],
        liste.filter((p) => p !== cible).map((p) => [p.id, `${p.id} est l’identifiant de : ${p.nom}.`] as const),
      ),
      hint: 'Chaque terminal a son propre identifiant : cherche la bonne ligne.',
      steps: [
        `Cherche dans la liste la ligne de : ${cible.nom}.`,
        'Lis l’identifiant écrit sur cette ligne : il désigne le destinataire des données.',
        `Écris-le : **${cible.id}**.`,
      ],
      targetSeconds: 35,
    };
  }
  if (sorte === 1) {
    const paires: readonly (readonly [string, string])[] = [
      ...COMPOSANTS.map((c) => [c, ROLE[c]] as const),
      ['liaison filaire', 'relier deux appareils par un câble'],
    ];
    const choisies = rng.shuffle(paires);
    return {
      prompt: `Associe chaque élément du réseau à son rôle : ${choisies.map((p) => p[0]).join(', ')}.`,
      answer: association(rng, choisies),
      hint: 'Commence par la liaison, puis distingue ce qui dirige, ce qui relie des réseaux et ce qui répond.',
      steps: [
        'Repère d’abord la liaison filaire : elle utilise un câble.',
        'Distingue ensuite ce qui distribue, relie des réseaux ou répond.',
        ...relie(choisies),
      ],
      targetSeconds: 80,
    };
  }
  const c = rng.pick([
    {
      prompt: 'Pourquoi faut-il identifier chaque terminal d’un réseau local ?',
      bonne: 'pour que les données arrivent au bon terminal',
      pieges: [
        {
          label: 'pour que les câbles soient plus courts',
          why: 'L’identifiant ne change rien à la longueur des liaisons.',
        },
        {
          label: 'pour que les fichiers occupent moins d’octets',
          why: 'La taille d’un fichier ne dépend pas de l’identifiant du terminal.',
        },
        {
          label: 'pour que le Wi-Fi remplace le commutateur',
          why: 'Identifier un terminal ne change pas la liaison utilisée.',
        },
      ],
    },
    {
      prompt: 'Sur un réseau local, deux terminaux ont le même identifiant. Quel est le problème ?',
      bonne: 'on ne peut pas savoir à quel terminal les données sont destinées',
      pieges: [
        {
          label: 'les deux terminaux deviennent des commutateurs',
          why: 'Un identifiant ne change pas le rôle d’un appareil.',
        },
        { label: 'les données vont deux fois plus vite', why: 'Un doublon n’accélère rien : il crée une confusion.' },
        {
          label: 'tous les fichiers du réseau passent en lecture seule',
          why: 'Les droits sur les fichiers n’ont aucun lien avec ce doublon.',
        },
      ],
    },
  ]);
  return {
    prompt: c.prompt,
    ...qcm(rng, c.bonne, c.pieges),
    hint: 'Imagine deux maisons avec la même adresse : que se passe-t-il pour le courrier ?',
    steps: [
      'Pense à des données qui doivent arriver chez un seul destinataire.',
      'Souviens-toi : un identifiant désigne un terminal précis.',
      `Choisis donc : **${c.bonne}**.`,
    ],
    targetSeconds: 45,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const liste = rng.shuffle(NOMS_POSTES).slice(0, 4);
  const sansFil = rng.int(0, 3);
  const lines = [
    'Un commutateur est au centre du réseau local.',
    ...liste.map((nom, i) =>
      i === sansFil
        ? `${nom} : liaison Wi-Fi avec un point d’accès, lui-même relié au commutateur.`
        : `${nom} : liaison par câble avec le commutateur.`,
    ),
  ];
  const figure = { kind: 'document' as const, title: 'Description d’un réseau local', lines };
  const sorte = rng.int(0, 2);
  if (sorte === 0) {
    const cable = rng.pick(liste.filter((_, i) => i !== sansFil));
    const bonne = `${cable} seulement`;
    return {
      prompt: `Le câble de l’élément « ${cable} » est débranché. Quel élément ne peut plus communiquer sur le réseau ?`,
      figure,
      ...qcm(rng, bonne, [
        ...liste
          .filter((n) => n !== cable)
          .slice(0, 2)
          .map((n) => ({ label: `${n} seulement`, why: `La liaison de « ${n} » n’est pas touchée par ce câble.` })),
        { label: 'tous les éléments du réseau', why: 'Les autres ont leur propre liaison vers le commutateur.' },
      ]),
      hint: 'Chaque élément a sa propre liaison : laquelle est coupée ?',
      steps: [
        'Lis la liaison de chaque élément vers le commutateur.',
        `Repère la seule liaison coupée : celle de « ${cable} ».`,
        `Garde la réponse : **${bonne}**.`,
      ],
      targetSeconds: 55,
    };
  }
  if (sorte === 1) {
    const bonne = 'aucun élément ne peut plus communiquer avec les autres';
    return {
      prompt: 'Le commutateur tombe en panne. D’après la description, quelle conséquence est la bonne ?',
      figure,
      ...qcm(rng, bonne, [
        {
          label: 'seul l’élément en Wi-Fi ne peut plus communiquer avec les autres',
          why: 'Les éléments câblés passent aussi par le commutateur : ils sont touchés.',
        },
        {
          label: 'seuls les éléments câblés ne peuvent plus communiquer avec les autres',
          why: 'Le point d’accès Wi-Fi est lui aussi branché au commutateur.',
        },
        {
          label: 'rien ne change, les câbles suffisent',
          why: 'Sans commutateur, les trames ne sont plus transférées entre les liaisons.',
        },
      ]),
      hint: 'Regarde par quel appareil passent toutes les liaisons.',
      steps: [
        'Suis les liaisons : elles arrivent toutes au commutateur, même par le point d’accès.',
        'Imagine le commutateur en panne : plus rien ne passe d’une liaison à l’autre.',
        `Retiens : **${bonne}**.`,
      ],
      targetSeconds: 60,
    };
  }
  const bonne = 'en étoile';
  return {
    prompt: 'D’après la description, quelle est la topologie, c’est-à-dire la forme, de ce réseau ?',
    figure,
    ...qcm(rng, bonne, [
      { label: 'en anneau', why: 'Un anneau formerait une boucle : ici, les liaisons partent d’un centre.' },
      { label: 'en bus', why: 'Les appareils ne sont pas tous branchés le long d’une même ligne.' },
    ]),
    hint: 'Imagine le dessin : d’où partent les liaisons ?',
    steps: [
      'Dessine le réseau : place le commutateur, puis chaque liaison.',
      'Observe la forme : les liaisons partent d’un centre, comme les branches d’une étoile.',
      `Retiens la réponse : **${bonne}**.`,
    ],
    targetSeconds: 50,
  };
};

const base = notion(
  {
    id: 't5-reseaux',
    title: 'Le réseau local',
    memo: [
      'Un **réseau local** relie des **terminaux** par des **liaisons** filaires (câble) ou sans fil (Wi-Fi).',
      'Le **commutateur** distribue les données, le **routeur** relie des réseaux, le **serveur** répond aux demandes.',
      'La **topologie** est la forme du réseau (en étoile : tout part d’un centre) ; chaque terminal est identifié.',
    ],
    sens: [
      {
        type: 'usage',
        text: 'Grâce à un point d’accès Wi-Fi, plusieurs appareils se connectent sans câble.',
        source: 'ue-reglement-801-2013',
        citation:
          'un dispositif dont la fonction première est d’assurer une connectivité IEEE 802.11 (Wi-Fi) à des clients multiples',
      },
    ],
    attendu:
      'Identifier les composants qui constituent un réseau local (terminaux, commutateurs, liaisons filaires et sans fil (WiFi)) et sa topologie',
    sources: ['ue-reglement-801-2013', 'academie-serveur', 'cnrtl-etoile'],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);

/** Version 2 : explications, énoncés et réponses repris. */
export const reseaux = { ...base, version: 2 };
