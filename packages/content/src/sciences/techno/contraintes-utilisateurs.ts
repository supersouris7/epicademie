import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { associationNumerotee, maj, notion, qcm, saisie } from './outils.ts';

// ——— Contraintes et attentes des utilisateurs : sécurité, ergonomie, fiabilité, environnement ———

type Domaine = 'sécurité' | 'ergonomie' | 'fiabilité' | 'environnement';
const DOMAINES: readonly Domaine[] = ['sécurité', 'ergonomie', 'fiabilité', 'environnement'];
const ARTICLE: Readonly<Record<Domaine, string>> = {
  sécurité: 'la sécurité',
  ergonomie: 'l’ergonomie',
  fiabilité: 'la fiabilité',
  environnement: 'l’environnement',
};
const IDEE: Readonly<Record<Domaine, string>> = {
  sécurité: 'éviter un danger pour les personnes',
  ergonomie: 'adapter l’objet à la personne qui s’en sert',
  fiabilité: 'fonctionner sans panne pendant une durée prévue',
  environnement: 'limiter les effets de l’objet sur la nature et les ressources',
};

const EXIGENCES: Readonly<Record<Domaine, readonly string[]>> = {
  sécurité: [
    'aucune pièce mobile ne doit pouvoir pincer les doigts',
    'aucun fil électrique nu ne doit pouvoir être touché',
    'aucune petite pièce ne doit pouvoir être avalée par un bébé',
    'la surface touchée par la main ne doit pas brûler',
    'les bords ne doivent pas pouvoir couper la peau',
  ],
  ergonomie: [
    'la poignée doit s’adapter à la forme de la main',
    'les boutons doivent tomber facilement sous les doigts',
    'les bretelles doivent rester confortables sur les épaules',
    'la hauteur du siège doit se régler selon la taille',
    'l’écran doit se lire sans avoir à se pencher',
  ],
  fiabilité: [
    'le portail doit s’ouvrir sans panne pendant cinq ans',
    'le réveil doit sonner sans défaillance pendant deux ans',
    'le moteur doit tourner 1 000 heures sans tomber en panne',
    'le capteur doit mesurer sans défaillance pendant tout l’hiver',
    'la sonnette doit fonctionner sans panne pendant 10 000 appuis',
  ],
  environnement: [
    'l’objet doit consommer le moins d’électricité possible',
    'le boîtier doit pouvoir être recyclé en fin de vie',
    'l’emballage doit utiliser le moins de matière possible',
    'la fabrication doit employer une matière déjà recyclée',
    'la lampe doit réduire sa dépense d’énergie dans une pièce vide',
  ],
};

const autreBut = (d: Domaine) => `${maj(ARTICLE[d])} a un autre but : ${IDEE[d]}.`;

const choisir = (rng: Rng, nombre: number): QuestionDraft => {
  const bon = rng.pick(DOMAINES);
  const texte = rng.pick(EXIGENCES[bon]);
  const faux = rng.shuffle(DOMAINES.filter((d) => d !== bon)).slice(0, nombre);
  return {
    prompt: `Exigence : « ${texte} ». Choisis le domaine qu’elle concerne avant tout.`,
    ...qcm(
      rng,
      ARTICLE[bon],
      faux.map((d) => ({
        label: ARTICLE[d],
        why: autreBut(d),
      })),
    ),
    hint: 'Demande-toi : un danger, le confort, une durée sans panne ou la planète ?',
    steps: [
      'Lis l’exigence et cherche son but.',
      `Retiens le but de cette exigence : ${IDEE[bon]}.`,
      `Choisis **${ARTICLE[bon]}**.`,
    ],
    targetSeconds: 25,
  };
};

const niveau1 = (rng: Rng) => choisir(rng, 2);

const niveau2 = (rng: Rng): QuestionDraft => {
  const bon = rng.pick(DOMAINES);
  const texte = rng.pick(EXIGENCES[bon]);
  const autres = DOMAINES.filter((d) => d !== bon).map((d) => ({ d, texte: rng.pick(EXIGENCES[d]) }));
  return {
    prompt: `Quelle exigence concerne avant tout ${ARTICLE[bon]} ?`,
    ...qcm(
      rng,
      texte,
      autres.map((a) => ({ label: a.texte, why: autreBut(a.d) })),
    ),
    hint: 'Trouve le but de chaque proposition, puis compare avec le domaine demandé.',
    steps: [
      `Rappelle-toi le but demandé : ${IDEE[bon]}.`,
      'Cherche la proposition qui poursuit exactement ce but.',
      `Choisis **${texte}**.`,
    ],
    targetSeconds: 40,
  };
};

const ACCEPTES: Readonly<Record<Domaine, readonly string[]>> = {
  sécurité: ['sécurité', 'securite', 'la sécurité', 'la securite'],
  ergonomie: ['ergonomie', 'l’ergonomie', 'une ergonomie'],
  fiabilité: ['fiabilité', 'fiabilite', 'la fiabilité', 'la fiabilite'],
  environnement: [
    'environnement',
    'l’environnement',
    'incidences environnementales',
    'les incidences environnementales',
    'développement durable',
    'le développement durable',
    'écologie',
    'l’écologie',
  ],
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const bon = rng.pick(DOMAINES);
  const texte = rng.pick(EXIGENCES[bon]);
  const { answer, traps } = saisie(
    ACCEPTES[bon],
    DOMAINES.filter((d) => d !== bon).map((d) => [d, autreBut(d)] as const),
  );
  return {
    prompt: `Exigence : « ${texte} ». Écris son domaine : sécurité, ergonomie, fiabilité ou environnement.`,
    answer,
    traps,
    hint: 'Demande-toi quel problème on veut éviter ou quel avantage on veut obtenir.',
    steps: [
      'Lis l’exigence et cherche son but.',
      `Retiens le but de cette exigence : ${IDEE[bon]}.`,
      `Écris **${bon}**.`,
    ],
    targetSeconds: 35,
  };
};

/** Une attente d'utilisateur, la caractéristique qui y répond : chacune ne répond qu'à une attente de la liste. */
const ATTENTES: readonly (readonly [string, string])[] = [
  ['Je ne veux pas me pincer les doigts', 'un capot recouvre les engrenages'],
  ['Je veux m’en servir d’une seule main', 'un large bouton placé sous le pouce'],
  ['Je veux qu’il marche des années sans panne', 'un moteur testé longtemps sans défaillance'],
  ['Je veux jeter le moins de déchets possible', 'un emballage réduit et recyclable'],
  ['Je veux être vu la nuit', 'des bandes qui renvoient la lumière'],
  ['Je veux le porter sans fatigue', 'une masse limitée à 1 kg'],
  ['Je veux payer moins d’électricité', 'une consommation limitée à 5 W'],
  ['Je veux l’utiliser sous la pluie', 'un boîtier qui ne laisse pas entrer l’eau'],
  ['Je veux lire l’écran de loin', 'de grands chiffres bien contrastés'],
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const paires = rng.shuffle(ATTENTES).slice(0, 5);
  return {
    prompt: 'Lis les cinq attentes d’utilisateurs. Associe chacune à ce que l’objet doit avoir.',
    ...associationNumerotee(rng, 'Attente', paires),
    hint: 'Pour chaque attente, imagine ce qui prouverait que l’objet la satisfait.',
    steps: [
      'Lis une attente et imagine ce que l’objet devrait avoir.',
      'Cherche dans la liste ce qui répond à ce besoin.',
      'Vérifie que **chaque réponse sert à une seule attente**.',
    ],
    targetSeconds: 75,
  };
};

interface Exigence {
  readonly domaine: Domaine;
  readonly texte: string;
  readonly respecte: string;
  readonly manque: string;
}
const ex = (domaine: Domaine, texte: string, respecte: string, manque: string): Exigence => ({
  domaine,
  texte,
  respecte,
  manque,
});

const CAHIERS: readonly { objet: string; exigences: readonly Exigence[] }[] = [
  {
    objet: 'une lampe de vélo',
    exigences: [
      ex('sécurité', 'aucun bord coupant', 'bords arrondis', 'un bord coupant'),
      ex(
        'ergonomie',
        'bouton utilisable avec des gants',
        'bouton large',
        'bouton minuscule, impossible avec des gants',
      ),
      ex('fiabilité', 'aucune panne pendant 200 heures d’essai', '250 heures sans panne', 'panne à 90 heures'),
      ex('environnement', 'consommer 2 W au plus', 'consomme 1 W', 'consomme 4 W'),
    ],
  },
  {
    objet: 'un ouvre-portail',
    exigences: [
      ex('sécurité', 'arrêt immédiat devant un obstacle', 's’arrête devant l’obstacle', 'pousse l’obstacle'),
      ex('ergonomie', 'télécommande à un seul bouton', 'un seul bouton', 'six touches à combiner'),
      ex('fiabilité', 'au moins 5 000 ouvertures sans panne', '6 000 ouvertures réussies', 'panne à 1 200 ouvertures'),
      ex('environnement', 'au plus 1 W en veille', '0,5 W en veille', '3 W en veille'),
    ],
  },
  {
    objet: 'une bouilloire',
    exigences: [
      ex('sécurité', 'surface extérieure à 45 °C au plus', 'surface à 40 °C', 'surface à 70 °C'),
      ex('ergonomie', 'couvercle ouvrable d’une main', 'ouverture d’une main', 'ouverture à deux mains'),
      ex('fiabilité', 'aucune panne pendant 3 000 chauffes', '3 500 chauffes réussies', 'panne à 800 chauffes'),
      ex('environnement', 'pièces séparables pour le recyclage', 'pièces séparables', 'pièces collées inséparables'),
    ],
  },
];

const niveau5 = (rng: Rng): QuestionDraft => {
  const cahier = rng.pick(CAHIERS);
  const exigences = rng.shuffle(cahier.exigences);
  const fausse = rng.pick(exigences);
  const rate = exigences.indexOf(fausse);
  const codes = exigences.map((_, i) => `E${i + 1}`);
  const domaines = DOMAINES.map((d) => ARTICLE[d]);
  return {
    prompt: `Compare le prototype au cahier des charges d’${cahier.objet}. Choisis l’exigence non respectée et son domaine.`,
    figure: {
      kind: 'document',
      title: `Cahier des charges et essais : ${cahier.objet}`,
      lines: [
        ...exigences.map((e, i) => `${codes[i]} : ${e.texte}.`),
        `Prototype : ${rng
          .shuffle(exigences)
          .map((e) => (e === fausse ? e.manque : e.respecte))
          .join(' ; ')}.`,
      ],
    },
    answer: {
      kind: 'cloze',
      parts: ['Exigence non respectée : ', '. Elle concerne ', '.'],
      blanks: [
        { mode: 'list', options: codes, correct: rate },
        { mode: 'list', options: domaines, correct: DOMAINES.indexOf(fausse.domaine) },
      ],
    },
    hint: 'Vérifie les exigences une à une, puis demande-toi quel but la ligne fautive poursuit.',
    steps: [
      'Compare chaque exigence avec la mesure du prototype.',
      `Repère l’écart : ${fausse.manque}, alors qu’on demande « ${fausse.texte} ».`,
      `Choisis **${codes[rate]}**, puis **${ARTICLE[fausse.domaine]}**.`,
    ],
    targetSeconds: 90,
  };
};

export const contraintesUtilisateurs = notion(
  {
    id: 't4-contraintes',
    title: 'Contraintes et attentes des utilisateurs',
    memo: [
      'Une **contrainte** est une exigence à respecter pour répondre aux attentes de ceux qui utilisent l’objet.',
      'La **sécurité** évite un danger ; l’**ergonomie** adapte l’objet à la personne qui s’en sert.',
      'La **fiabilité** demande un fonctionnement sans panne pendant une durée ; l’environnement doit aussi être ménagé.',
    ],
    classe: '4e',
    attendu:
      'Repérer et expliquer les contraintes, exigences prises en compte (sécurité, incidences environnementales, formes et fonctions, ergonomie, qualité, fiabilité) pour répondre aux attentes des utilisateurs',
    sources: ['cnrtl-securite', 'academie-ergonomie', 'academie-fiabilite'],
    sens: [
      {
        type: 'usage',
        text: 'Repérer les contraintes t’aide à voir comment un objet répond aux attentes de ses utilisateurs.',
        source: PROGRAMME,
        citation:
          'Repérer et expliquer les contraintes, exigences prises en compte (sécurité, incidences environnementales, formes et fonctions, ergonomie, qualité, fiabilité) pour répondre aux attentes des utilisateurs',
      },
    ],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);
