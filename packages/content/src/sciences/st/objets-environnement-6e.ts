import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { notionObjets } from './objets-6e-kit.ts';
import { choisir, classerSuite, ecrire, relier, retenir, type Cas, type Mot } from './terre-6e-kit.ts';
import { compter, document, ecrit, type Faux } from './vivant-kit.ts';

// ——— Cycle de vie d’un objet technique et choix raisonnés pour l’environnement (6e) ———

export type Etape = 'l’extraction' | 'la fabrication' | 'l’utilisation' | 'la fin de vie';
export const ETAPES: readonly Etape[] = ['l’extraction', 'la fabrication', 'l’utilisation', 'la fin de vie'];

const SENS_ETAPE: Readonly<Record<Etape, string>> = {
  'l’extraction': 'L’extraction tire les matières premières de la nature.',
  'la fabrication': 'La fabrication transforme les matières et assemble l’objet.',
  'l’utilisation': 'L’utilisation, c’est quand l’objet rend service.',
  'la fin de vie': 'La fin de vie commence quand l’objet ne sert plus.',
};

export const MOMENTS: readonly { readonly objet: string; readonly textes: Readonly<Record<Etape, string>> }[] = [
  {
    objet: 'un vélo',
    textes: {
      'l’extraction': 'des ouvriers sortent le minerai de fer du sol',
      'la fabrication': 'une usine assemble le vélo',
      'l’utilisation': 'un élève roule au collège',
      'la fin de vie': 'le vélo cassé part en déchèterie',
    },
  },
  {
    objet: 'une bouteille en verre',
    textes: {
      'l’extraction': 'on prélève du sable',
      'la fabrication': 'la verrerie fond et moule le sable',
      'l’utilisation': 'une famille boit le jus',
      'la fin de vie': 'la bouteille vide est triée',
    },
  },
  {
    objet: 'une casserole en cuivre',
    textes: {
      'l’extraction': 'des ouvriers sortent le minerai de cuivre du sol',
      'la fabrication': 'un atelier façonne la casserole',
      'l’utilisation': 'on cuit une soupe dedans',
      'la fin de vie': 'la casserole percée part en déchèterie',
    },
  },
  {
    objet: 'un cadenas en fer',
    textes: {
      'l’extraction': 'des mineurs creusent pour obtenir du minerai de fer',
      'la fabrication': 'une usine façonne et monte le cadenas',
      'l’utilisation': 'un élève ferme son casier',
      'la fin de vie': 'le cadenas cassé part en déchèterie',
    },
  },
];

const moment = (rng: Rng) => {
  const m = rng.pick(MOMENTS);
  const etape = rng.pick(ETAPES);
  return { m, etape, texte: m.textes[etape] };
};

const niveau1 = (rng: Rng): QuestionDraft => {
  const { m, etape, texte } = moment(rng);
  return choisir(rng, {
    q: `Pour ${m.objet}, ${texte}. De quelle étape s’agit-il ?`,
    bon: etape,
    faux: rng
      .shuffle(ETAPES.filter((e) => e !== etape))
      .slice(0, 2)
      .map((e): Faux => [e, SENS_ETAPE[e]]),
    indice: 'Demande-toi si l’objet existe déjà et s’il sert encore.',
    pourquoi: ['Place ce moment dans la vie de l’objet.', `Retiens ce repère : ${SENS_ETAPE[etape]}`],
  });
};

const niveau2 = (rng: Rng): QuestionDraft => {
  const { m, etape, texte } = moment(rng);
  if (rng.int(0, 2) === 0) {
    return relier(
      rng,
      ETAPES.map((e) => [e, m.textes[e]] as const),
      3,
      `Associe chaque étape à son moment, pour ${m.objet}`,
      'Commence par le moment le plus facile à situer.',
    );
  }
  return choisir(rng, {
    q: `Voici un moment de la vie d’un objet : ${texte}. Quelle étape reconnais-tu ?`,
    bon: etape,
    faux: ETAPES.filter((e) => e !== etape).map((e): Faux => [e, SENS_ETAPE[e]]),
    indice: 'Cherche ce qui arrive à la matière ou à l’objet.',
    pourquoi: ['Regarde ce que font les personnes.', `Retiens ce repère : ${SENS_ETAPE[etape]}`],
  });
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const m = rng.pick(MOMENTS);
  return classerSuite(
    rng,
    ETAPES.map((e) => m.textes[e]),
    rng.int(3, 4),
    {
      consigne: `Range ces moments de la vie d’${m.objet}, du premier au dernier`,
      indice: 'Pense à la matière avant que l’objet existe.',
      pourquoi: ['Cherche d’abord le moment qui fournit la matière.', 'Suis ensuite la vie de l’objet.'],
    },
  );
};

/** Le fait qui justifie chaque réponse écrite (deuxième bulle de la correction), classé par réponse montrée. */
const RAISON: Readonly<Record<string, string>> = {
  écoconception: 'L’écoconception pense à l’environnement dès le projet.',
  extraction: SENS_ETAPE['l’extraction'],
  'cycle de vie': 'Le cycle de vie réunit toutes les étapes d’un objet.',
  réparation: 'La réparation fait servir un objet plus longtemps.',
  'fin de vie': SENS_ETAPE['la fin de vie'],
};

const mot = (q: string, mots: readonly string[], faux: readonly Faux[], indice: string, piste: string): Mot => ({
  q,
  mots,
  articles: ['la', 'l’', 'une', 'un', 'le', 'les', 'des'],
  faux,
  indice,
  pourquoi: [piste, `Retiens ce repère : ${RAISON[mots[0] ?? ''] ?? ''}`],
});

export const MOTS: readonly Mot[] = [
  mot(
    'Penser à l’environnement dès le projet d’un produit : écris en un mot le nom de cette démarche.',
    ['écoconception', 'éco-conception', 'éco conception'],
    [
      ['recyclage', 'Le recyclage agit sur un déchet, après l’usage.'],
      ['réparation', 'La réparation agit sur un objet qui existe déjà.'],
    ],
    'Ce mot commence comme « écologie ».',
    'Cherche ce qui se passe avant la fabrication.',
  ),
  mot(
    'On tire du sol les matières premières d’un objet. Écris le nom de cette étape.',
    ['extraction'],
    [
      ['fabrication', 'La fabrication vient après : elle transforme la matière.'],
      ['utilisation', 'L’utilisation commence quand l’objet est prêt.'],
    ],
    'Pense au geste de sortir quelque chose du sol.',
    'Pense au tout début de la vie de l’objet.',
  ),
  mot(
    'L’ensemble des étapes d’un objet, depuis ses matières premières jusqu’à sa fin : écris ce nom en trois mots.',
    ['cycle de vie'],
    [['fin de vie', 'La fin de vie est seulement la dernière étape.']],
    'Pense à une expression qui évoque toute une existence.',
    'Pense à toute l’histoire de l’objet.',
  ),
  mot(
    'Un objet en panne est remis en état pour servir plus longtemps. Écris le nom de cette action.',
    ['réparation', 'dépannage'],
    [
      ['recyclage', 'Le recyclage retraite la matière : l’objet ne reste pas entier.'],
      ['extraction', 'L’extraction tire des matières de la nature.'],
    ],
    'Pense à ce que fait un atelier avec un vélo cassé.',
    'Observe : l’objet est gardé.',
  ),
  mot(
    'L’objet ne sert plus : il est collecté puis traité. Écris le nom de cette étape en trois mots.',
    ['fin de vie'],
    [['cycle de vie', 'Le cycle de vie réunit toutes les étapes.']],
    'Ces trois mots disent que l’histoire se termine.',
    'Repère que l’objet ne rend plus service.',
  ),
];

const PIEGES: readonly Cas[] = [
  {
    q: 'Un sac en plastique est abandonné dans la nature. Que peut-il devenir ?',
    bon: 'rester des centaines d’années et se fragmenter en tout petits morceaux',
    faux: [
      ['disparaître totalement en quelques jours', 'Les plastiques persistent très longtemps.'],
      ['redevenir aussitôt du sable', 'Le plastique ne redevient pas du sable.'],
      ['rester intact seulement quelques semaines', 'La durée se compte en centaines d’années.'],
    ],
    indice: 'Pense à une durée bien plus longue qu’une vie humaine.',
    pourquoi: ['Rappelle-toi que les plastiques persistent longtemps.', 'Pense aux petits morceaux qui se détachent.'],
  },
  {
    q: 'Un emballage porte la mention « plastique biodégradable ». Quelle conclusion est juste ?',
    bon: 'il se dégrade seulement dans certaines conditions',
    faux: [
      ['on peut le jeter dans la nature sans risque', 'Cette idée pousse à abandonner des déchets.'],
      ['il disparaît partout en une journée', 'La dégradation dépend des conditions.'],
      ['il n’est pas un déchet après usage', 'Après usage, il faut encore le traiter.'],
    ],
    indice: 'Méfie-toi des réponses qui promettent « partout » ou « sans risque ».',
    pourquoi: ['Lis chaque conclusion avec prudence.', 'Garde celle qui précise des conditions.'],
  },
  {
    q: 'Que fait une équipe qui pratique l’écoconception d’une chaise ?',
    bon: 'elle réfléchit aux effets sur l’environnement de toutes les étapes, dès le projet',
    faux: [
      ['elle attend la fin de vie pour y réfléchir', 'La réflexion commence dès la conception.'],
      ['elle regarde seulement l’étape de vente', 'Toutes les étapes comptent.'],
      ['elle ne s’occupe que de la couleur', 'La couleur ne résume pas les effets sur l’environnement.'],
    ],
    indice: 'Pense au moment où l’on dessine le projet.',
    pourquoi: ['Cherche quand la réflexion commence.', 'Vérifie quelles étapes sont concernées.'],
  },
  {
    q: 'Quel choix allonge la durée d’usage d’un téléphone qui fonctionne mais dont l’écran est fendu ?',
    bon: 'faire remplacer l’écran',
    faux: [
      ['le ranger au fond d’un tiroir et en acheter un neuf', 'Le téléphone rangé ne sert plus.'],
      ['le jeter à la poubelle ordinaire', 'L’objet cesse de servir et n’est pas trié.'],
      ['acheter le même modèle neuf', 'Un objet neuf demande de nouvelles matières.'],
    ],
    indice: 'Cherche le geste qui garde l’objet en service.',
    pourquoi: ['Repère ce qui est abîmé.', 'Choisis le geste qui fait durer l’appareil.'],
  },
];

const niveau4 = (rng: Rng): QuestionDraft =>
  rng.int(0, 1) === 0 ? ecrire(rng.pick(MOTS)) : choisir(rng, rng.pick(PIEGES));

const PRODUITS = ['brosses à vaisselle', 'lampes de poche', 'boîtes à goûter', 'gourdes'] as const;
const PERIODE = 12;

/** Données inventées : deux modèles de masses et de durées différentes, sur douze ans. */
const niveau5 = (rng: Rng): QuestionDraft => {
  const produit = rng.pick(PRODUITS);
  const [court, long] = rng.pick([
    [1, 4],
    [1, 6],
    [2, 6],
    [2, 4],
    [3, 6],
  ] as const);
  // Le modèle qui dure le plus n'est pas toujours celui qui demande le moins de matière.
  const longGagne = rng.int(0, 1) === 0;
  const masseCourt = rng.int(5, 10) * 10;
  const totalCourt = (PERIODE / court) * masseCourt;
  const uniteLong = PERIODE / long;
  const masseLong = longGagne
    ? Math.floor(totalCourt / uniteLong / 10) * 10 - rng.int(1, 2) * 10
    : Math.ceil(totalCourt / uniteLong / 10) * 10 + rng.int(1, 3) * 10;
  const totalLong = uniteLong * masseLong;
  const modeles = rng.shuffle([
    { duree: court, masse: masseCourt, total: totalCourt },
    { duree: long, masse: masseLong, total: totalLong },
  ]);
  const lettres = ['A', 'B'];
  const figure = document(`Deux modèles de ${produit} (données inventées)`, [
    ...modeles.map(
      (m, i) =>
        `Modèle ${lettres[i]} : un exemplaire contient ${m.masse} g de matière et dure ${m.duree} an${m.duree > 1 ? 's' : ''}.`,
    ),
    'On remplace chaque exemplaire quand sa durée est écoulée.',
  ]);
  if (rng.int(0, 1) === 0) {
    const gagnant = modeles.findIndex((m) => m.total === Math.min(totalCourt, totalLong));
    const bon = lettres[gagnant] ?? 'A';
    return retenir(
      ecrit({
        prompt: `Lis le document. Sur ${PERIODE} ans, écris la lettre du modèle qui demande le moins de matière.`,
        figure,
        accepte: [bon, `modèle ${bon}`, `le modèle ${bon}`],
        faux: [[lettres[1 - gagnant] ?? 'B', 'Compte tous les exemplaires utilisés, pas un seul.']],
        hint: 'Compte les exemplaires nécessaires avant de comparer.',
        pourquoi: [
          `Divise ${PERIODE} ans par la durée de chaque modèle.`,
          `Multiplie par la masse : ${modeles.map((m, i) => `${lettres[i]} demande ${m.total} g`).join(', ')}.`,
        ],
      }),
    );
  }
  const m = rng.pick(modeles);
  const i = modeles.indexOf(m);
  return retenir(
    compter({
      prompt: `Lis le document. Calcule la masse de matière nécessaire pour utiliser le modèle ${lettres[i]} pendant ${PERIODE} ans.`,
      figure,
      valeur: m.total,
      unite: 'g',
      faux: [
        [m.masse, 'Il faut plusieurs exemplaires sur la période.'],
        m.duree > 1
          ? [m.masse * PERIODE, 'Un exemplaire dure plus d’un an : compte les exemplaires.']
          : [m.masse + PERIODE, 'N’additionne pas : multiplie le nombre d’exemplaires par la masse.'],
      ],
      hint: 'Cherche d’abord combien d’exemplaires il faut.',
      pourquoi: [`Compte les exemplaires : ${PERIODE} divisé par ${m.duree}.`, `Multiplie ce nombre par ${m.masse} g.`],
    }),
  );
};

export const objetsEnvironnement = notionObjets({
  id: 't6-objets-environnement',
  title: 'Les objets et l’environnement',
  memo: [
    'Le **cycle de vie d’un objet** va de l’extraction des matières à sa fin de vie.',
    'L’**écoconception** tient compte de l’environnement dès le projet, pour toutes les étapes.',
    'Réparer ou donner fait durer un objet ; un plastique abandonné peut rester des siècles.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'Réparer, donner ou acheter d’occasion fait servir un objet plus longtemps.',
      source: 'ecologie-economie-circulaire',
      citation:
        'L’allongement de la durée d’usage des produits par le recours à la réparation, à la vente ou à l’achat d’occasion, par le don',
    },
    {
      type: 'savais-tu',
      text: 'Un plastique peut rester dans l’environnement pendant des centaines d’années.',
      source: 'ue-plastiques-usage-unique',
      citation: 'plastics persist in the environment for hundreds of years',
    },
  ],
  faits: [
    'materiaux-usuels',
    'cycle-programme',
    'choix',
    'etapes',
    'ecoconception',
    'duree-usage',
    'plastique-persiste',
    'biodegradable',
  ],
  niveaux: [niveau1, niveau2, niveau3, niveau4, niveau5],
});
