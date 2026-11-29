import { choice } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { association, ordre, saisie } from './outils.ts';

// ——— Formes d'énergie du CM : pesanteur, cinétique, électrique (programme du cycle 3) ———

type Forme = 'pesanteur' | 'cinetique' | 'electrique';

/** Toutes les écritures d'une forme : seule, avec « énergie » et un article, avec ou sans accents. */
export const ecrituresForme = (forme: 'pesanteur' | 'cinétique' | 'électrique'): readonly string[] => {
  const complement = forme === 'pesanteur' ? 'de pesanteur' : forme;
  const avecAccents = [
    forme,
    complement,
    ...['', 'l’', 'de l’', 'une ', 'd’'].map((article) => `${article}énergie ${complement}`),
  ];
  const sansAccents = avecAccents.map((t) => t.normalize('NFD').replace(/\p{M}/gu, ''));
  return [...new Set([...avecAccents, ...sansAccents])];
};

interface Def {
  readonly nom: string;
  readonly accepte: readonly string[];
  readonly regle: string;
  /** Définition courte, sans le nom de la forme. */
  readonly def: string;
  /** Scènes où cette forme est la seule évidente. */
  readonly scenes: readonly string[];
  /** Un mot par scène, dans le même ordre : il distingue les énoncés d’association. */
  readonly reperes: readonly string[];
}

const FORMES: Record<Forme, Def> = {
  pesanteur: {
    nom: 'l’énergie de pesanteur',
    accepte: ecrituresForme('pesanteur'),
    regle: 'elle dépend de l’altitude (plus c’est haut, plus il y en a)',
    def: 'L’énergie qui dépend de l’altitude',
    reperes: ['falaise', 'toboggan', 'barrage'],
    scenes: [
      'Une pierre est posée, immobile, tout en haut d’une falaise.',
      'Une bille est tenue, immobile, en haut d’un toboggan.',
      'L’eau d’un lac de montagne est retenue en haut d’un barrage.',
    ],
  },
  cinetique: {
    nom: 'l’énergie cinétique',
    accepte: ecrituresForme('cinétique'),
    regle: 'elle est liée au mouvement (un objet qui bouge en a)',
    def: 'L’énergie liée au mouvement',
    reperes: ['voiture', 'cycliste', 'voile'],
    scenes: [
      'Une voiture roule vite sur une route toute plate.',
      'Un cycliste file sur une piste toute plate.',
      'Le vent souffle fort et pousse une voile.',
    ],
  },
  electrique: {
    nom: 'l’énergie électrique',
    accepte: ecrituresForme('électrique'),
    regle: 'c’est celle du courant qui circule dans les fils',
    def: 'L’énergie du courant qui circule dans les fils',
    reperes: ['chargeur', 'câble', 'grille-pain'],
    scenes: [
      'Du courant circule dans le câble d’un chargeur de téléphone.',
      'Du courant circule dans un câble qui relie une éolienne au village.',
      'Le courant de la prise arrive dans le fil d’un grille-pain.',
    ],
  },
};
const CLES = Object.keys(FORMES) as Forme[];
const sans = (f: Forme) => CLES.filter((x) => x !== f);
const faux = (x: Forme) => ({
  label: FORMES[x].nom,
  why: `Pas encore : pour ${FORMES[x].nom}, ${FORMES[x].regle}.`,
});

/** Erreurs typiques en saisie : le nom d'une autre forme. */
const erreurs = (f: Forme) =>
  sans(f).flatMap((x) => [FORMES[x].accepte[0] ?? '', FORMES[x].nom].map((t) => [t, faux(x).why] as const));

const INDICE = 'Demande-toi : est-ce en hauteur, en mouvement, ou dans un fil ?';

const niveau1 = (rng: Rng): QuestionDraft => {
  const f = rng.pick(CLES);
  const { answer, traps } = choice(rng, FORMES[f].nom, sans(f).map(faux));
  return {
    prompt: `${rng.pick(FORMES[f].scenes)} Choisis la forme d’énergie qu’on remarque surtout.`,
    answer,
    traps,
    hint: INDICE,
    steps: [
      'Cherche un indice : la hauteur, le mouvement ou le courant.',
      `Compare avec la règle : ${FORMES[f].regle}.`,
      `Choisis la forme : **${FORMES[f].nom}**.`,
    ],
    targetSeconds: 20,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const situations = CLES.map((f) => ({ f, k: rng.int(0, FORMES[f].scenes.length - 1) }));
    return {
      prompt: `Associe chaque situation à sa forme d’énergie : ${situations.map(({ f, k }) => FORMES[f].reperes[k]).join(', ')}.`,
      answer: association(
        rng,
        situations.map(({ f, k }) => [FORMES[f].scenes[k] ?? '', FORMES[f].nom.replace('l’', '')] as const),
      ),
      hint: 'Trois indices : haut et immobile, qui bouge, courant dans un fil.',
      steps: [
        'Lis chaque situation et cherche son indice.',
        'Relie la hauteur à la pesanteur, le mouvement à la forme cinétique.',
        'Termine avec le courant : chaque situation a **sa** forme.',
      ],
      targetSeconds: 45,
    };
  }
  const f = rng.pick(CLES);
  const bonne = rng.pick(FORMES[f].scenes);
  const autres = sans(f).flatMap((x) => FORMES[x].scenes.map((s) => ({ x, s })));
  const mauvaises = rng.shuffle(autres).slice(0, 3);
  const { answer, traps } = choice(
    rng,
    bonne,
    mauvaises.map(({ x, s }) => ({ label: s, why: `Ici, on remarque surtout ${FORMES[x].nom} : ${FORMES[x].regle}.` })),
  );
  return {
    prompt: `Choisis la situation qui montre surtout ${FORMES[f].nom}.`,
    answer,
    traps,
    hint: FORMES[f].regle.replace(/^./, (m) => m.toUpperCase()) + '.',
    steps: [
      `Retiens la règle de ${FORMES[f].nom} : ${FORMES[f].regle}.`,
      'Cherche cet indice dans chaque situation.',
      `Choisis cette situation : **${bonne}**`,
    ],
    targetSeconds: 30,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const f = rng.pick(CLES);
  const { answer, traps } = saisie(FORMES[f].accepte, erreurs(f));
  const definition = rng.int(0, 2) === 0;
  return {
    prompt: definition
      ? `Écris le nom de cette forme : ${FORMES[f].def.replace(/^./, (m) => m.toLowerCase())}.`
      : `${rng.pick(FORMES[f].scenes)} Écris le nom de la forme d’énergie qu’on remarque surtout.`,
    answer,
    traps,
    hint: INDICE,
    steps: [
      'Cherche l’indice : la hauteur, le mouvement ou le courant.',
      `Compare avec la règle : ${FORMES[f].regle}.`,
      `Écris la forme : **${FORMES[f].nom}**.`,
    ],
    targetSeconds: 30,
  };
};

/** Objet immobile en hauteur : il a une forme d'énergie, mais pas celle du mouvement. */
const IMMOBILES = [
  'Une pierre ne bouge pas, tout en haut d’un mur.',
  'Une voiture est garée en haut d’une côte.',
  'Un pot de fleurs est posé sur un balcon.',
  'Une boîte est rangée tout en haut d’une armoire.',
] as const;

const OBJETS: readonly { monte: string; descend: string }[] = [
  {
    monte: 'Une pierre est portée de plus en plus haut, jusqu’au sommet d’un mur.',
    descend: 'Une pierre glisse du haut d’une pente jusqu’en bas.',
  },
  {
    monte: 'Un seau est tiré vers le haut dans un puits.',
    descend: 'Un seau descend de plus en plus bas dans un puits.',
  },
  {
    monte: 'Une caisse est montée à l’étage par un ascenseur.',
    descend: 'Une caisse est descendue à la cave par un ascenseur.',
  },
];

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const scene = rng.pick(IMMOBILES);
    return {
      prompt: `${scene} Complète les deux phrases.`,
      answer: {
        kind: 'cloze',
        parts: ['Grâce à sa hauteur, cet objet a de l’énergie de ', '. Sans mouvement, il n’a pas d’énergie ', '.'],
        blanks: [
          { mode: 'text', accepted: ['pesanteur'] },
          { mode: 'text', accepted: ['cinétique', 'cinetique'] },
        ],
      },
      hint: 'Une forme dépend de la hauteur. Une autre est liée au mouvement.',
      steps: [
        'Regarde la hauteur : elle donne la première forme.',
        'Observe ensuite que l’objet ne bouge pas.',
        'Écris les deux mots : **pesanteur**, puis **cinétique**.',
      ],
      targetSeconds: 35,
    };
  }
  const monte = rng.int(0, 1) === 0;
  const o = rng.pick(OBJETS);
  const bonne = monte ? 'augmente' : 'diminue';
  const autre = monte ? 'diminue' : 'augmente';
  const { answer, traps } = saisie(
    [bonne, `elle ${bonne}`],
    [autre, `elle ${autre}`].map(
      (t) => [t, 'Pas encore : regarde l’altitude. Plus l’objet est haut, plus il a d’énergie de pesanteur.'] as const,
    ),
  );
  return {
    prompt: `${monte ? o.monte : o.descend} Son énergie de pesanteur augmente ou diminue ? Écris ta réponse.`,
    answer,
    traps,
    hint: 'Regarde si l’objet va vers le haut ou vers le bas.',
    steps: [
      'Observe l’altitude de l’objet : monte-t-il ou descend-il ?',
      monte ? 'Remarque qu’il monte : son altitude augmente.' : 'Remarque qu’il descend : son altitude diminue.',
      `Écris que son énergie de pesanteur **${bonne}**.`,
    ],
    targetSeconds: 30,
  };
};

const BARRAGE = {
  titre: 'Au barrage',
  lignes: [
    'L’eau d’un lac est retenue, immobile, en haut d’un barrage.',
    'Puis elle dévale un grand tuyau et fait tourner une turbine.',
    'La turbine permet de produire un courant qui part dans les fils.',
  ],
};
const COLLINE = {
  titre: 'Sur la colline',
  lignes: ['Le vent fait tourner les pales d’une éolienne.', 'Un câble envoie ensuite le courant vers un village.'],
};

const CAS_DOCUMENT: readonly { doc: typeof BARRAGE; q: string; f: Forme; indice: string }[] = [
  {
    doc: BARRAGE,
    q: 'Quelle forme d’énergie a surtout l’eau immobile en haut ?',
    f: 'pesanteur',
    indice: 'Relis la première ligne : l’eau est en haut.',
  },
  {
    doc: BARRAGE,
    q: 'Quelle forme d’énergie l’eau gagne-t-elle en dévalant le tuyau ?',
    f: 'cinetique',
    indice: 'Relis la deuxième ligne : l’eau bouge vite.',
  },
  {
    doc: BARRAGE,
    q: 'Quelle forme d’énergie part dans les fils ?',
    f: 'electrique',
    indice: 'Relis la dernière ligne : un courant circule.',
  },
  {
    doc: COLLINE,
    q: 'Quelle forme d’énergie ont les pales qui tournent ?',
    f: 'cinetique',
    indice: 'Relis la première ligne : les pales bougent.',
  },
  {
    doc: COLLINE,
    q: 'Quelle forme d’énergie circule dans le câble ?',
    f: 'electrique',
    indice: 'Relis la deuxième ligne : un courant circule.',
  },
];

const niveau5 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 2) === 0) {
    const juste = ['énergie de pesanteur', 'énergie cinétique', 'énergie électrique'];
    return {
      prompt: 'Lis le texte. Range les formes d’énergie, du départ à l’arrivée.',
      figure: { kind: 'document', title: BARRAGE.titre, lines: BARRAGE.lignes },
      answer: ordre(rng, juste),
      hint: 'Suis l’eau ligne par ligne, puis le courant.',
      steps: [
        'Commence par l’eau en haut : elle a de l’énergie de pesanteur.',
        'Suis l’eau qui bouge : elle a de l’énergie cinétique.',
        'Termine par le courant : il porte l’énergie **électrique**.',
      ],
      targetSeconds: 50,
    };
  }
  const cas = rng.pick(CAS_DOCUMENT);
  const { answer, traps } = saisie(FORMES[cas.f].accepte, erreurs(cas.f));
  return {
    prompt: `Lis le texte. ${cas.q} Écris son nom.`,
    figure: { kind: 'document', title: cas.doc.titre, lines: cas.doc.lignes },
    answer,
    traps,
    hint: 'Trouve la bonne ligne, puis cherche hauteur, mouvement ou courant.',
    steps: [
      cas.indice,
      `Compare avec la règle : ${FORMES[cas.f].regle}.`,
      `Écris la forme : **${FORMES[cas.f].nom}**.`,
    ],
    targetSeconds: 45,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const formesEnergie: Skill = {
  id: 'pcm1-formes-energie',
  title: 'Les formes d’énergie',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'L’**énergie de pesanteur** dépend de l’**altitude** : plus c’est haut, plus il y en a.',
      'L’**énergie cinétique** est liée au mouvement, comme pour une bille qui roule.',
      'L’**énergie électrique** est celle du courant dans les fils.',
    ],
    source: `${PROGRAMME} : « énergie de pesanteur (dépendant de l’altitude sur Terre), énergie cinétique (liée au mouvement) et énergie électrique, par exemple dans le contexte de la production d’électricité par une centrale hydro-électrique ou une éolienne ».`,
    sources: [PROGRAMME],
  },
  sens: [
    {
      type: 'histoire',
      text: 'Le mot « cinétique » vient d’un mot grec qui veut dire « qui met en mouvement, mobile ».',
      source: 'academie-cinetique',
      citation: 'Emprunté du grec kinêtikos, « qui met en mouvement, mobile »',
    },
  ],
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
