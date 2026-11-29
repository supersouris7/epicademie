import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { choisir, classerSuite, ecrire, notionTerre, relier, retenir, type Cas, type Mot } from './terre-6e-kit.ts';
import { compter, document, ecrit, type Faux } from './vivant-kit.ts';

// ——— Justifier une exploitation raisonnée des ressources, pour un développement durable (6e) ———

const geste = (q: string, bon: string, jeter: string, neuf: string): Cas => ({
  q,
  bon,
  faux: [
    [jeter, 'Jeter ce qui peut encore servir gaspille des ressources.'],
    [neuf, 'Fabriquer un objet neuf demande de nouvelles ressources.'],
  ],
  indice: 'Cherche le geste qui fait durer l’objet.',
  pourquoi: ['Regarde si l’objet peut encore servir.', 'Garde le geste qui évite de fabriquer un nouvel objet.'],
});

const DECOUVRIR: readonly Cas[] = [
  geste(
    'Un jouet a une roue cassée. Quel geste économise des ressources ?',
    'réparer la roue',
    'jeter le jouet',
    'acheter le même jouet neuf',
  ),
  geste(
    'Un vélo devenu trop petit roule encore. Quel geste économise des ressources ?',
    'le donner à un enfant plus petit',
    'le jeter à la décharge',
    'acheter un vélo neuf à cet enfant',
  ),
  geste(
    'Un vêtement ne te va plus. Quel geste économise des ressources ?',
    'le donner',
    'le jeter',
    'en acheter un neuf pour le remplacer',
  ),
  geste(
    'Ta lampe ne marche plus à cause d’un fil. Quel geste économise des ressources ?',
    'la faire réparer',
    'la jeter aussitôt',
    'en acheter aussitôt une neuve',
  ),
  geste(
    'Tu veux lire un roman. Quel choix économise des ressources ?',
    'l’acheter d’occasion',
    'l’acheter neuf et le jeter après lecture',
    'en acheter deux exemplaires neufs',
  ),
  geste(
    'Une chaise a un pied qui bouge. Quel geste économise des ressources ?',
    'la réparer',
    'la mettre à la poubelle',
    'en acheter une neuve',
  ),
  geste(
    'Un cartable est un peu abîmé mais solide. Quel geste économise des ressources ?',
    'continuer à l’utiliser',
    'le jeter',
    'en acheter un nouveau chaque mois',
  ),
];

const niveau1 = (rng: Rng): QuestionDraft => choisir(rng, rng.pick(DECOUVRIR));

export type Etape = 'éviter le déchet' | 'préparer la réutilisation' | 'recycler' | 'éliminer';
export const ETAPES: readonly Etape[] = ['éviter le déchet', 'préparer la réutilisation', 'recycler', 'éliminer'];

export const GESTES: readonly { readonly texte: string; readonly etape: Etape }[] = [
  { texte: 'prendre une gourde et ne pas acheter de bouteilles jetables', etape: 'éviter le déchet' },
  { texte: 'refuser un sac jetable parce qu’on a déjà un sac', etape: 'éviter le déchet' },
  { texte: 'réparer un aspirateur jeté pour qu’il serve de nouveau', etape: 'préparer la réutilisation' },
  { texte: 'nettoyer et contrôler un meuble jeté pour le remettre en service', etape: 'préparer la réutilisation' },
  { texte: 'faire fondre du verre usagé pour fabriquer de nouveaux bocaux', etape: 'recycler' },
  { texte: 'traiter du vieux papier pour fabriquer du papier neuf', etape: 'recycler' },
  { texte: 'enfouir un déchet dans une décharge', etape: 'éliminer' },
  { texte: 'brûler des déchets sans récupérer d’énergie', etape: 'éliminer' },
];

const SENS_ETAPE: Readonly<Record<Etape, string>> = {
  'éviter le déchet': 'Éviter le déchet, c’est ne pas le produire.',
  'préparer la réutilisation': 'Préparer la réutilisation remet l’objet en état de servir.',
  recycler: 'Recycler retraite les déchets pour en refaire de la matière ou des objets.',
  éliminer: 'Éliminer, c’est enfouir ou brûler un déchet sans rien en tirer d’utile.',
};

const PAIRES: readonly (readonly [string, string])[] = [
  ['éviter le déchet', 'refuser un objet jetable inutile'],
  ['préparer la réutilisation', 'remettre en état un objet jeté'],
  ['recycler', 'retraiter la matière d’un déchet'],
  ['éliminer', 'enfouir un déchet en décharge'],
  ['économie linéaire', 'extraire, fabriquer, consommer, jeter'],
];

const classer = (rng: Rng): QuestionDraft => {
  const g = rng.pick(GESTES);
  return choisir(rng, {
    q: `Quelle façon de gérer les déchets correspond à ce geste : « ${g.texte} » ?`,
    bon: g.etape,
    faux: ETAPES.filter((e) => e !== g.etape).map((e): Faux => [e, SENS_ETAPE[e]]),
    indice: 'Demande-toi si le déchet existe déjà, et ce qu’on en fait.',
    pourquoi: ['Demande-toi si un déchet est produit.', 'Regarde ensuite ce qu’on fait de lui.'],
  });
};

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0)
    return relier(rng, PAIRES, 3, 'Associe chaque expression à son exemple', 'Commence par la ligne dont tu es sûr.');
  return classer(rng);
};

const LINEAIRE = ['extraire', 'fabriquer', 'consommer', 'jeter'];

const niveau3 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0)
    return classerSuite(rng, LINEAIRE, rng.int(3, 4), {
      consigne: 'Range les étapes d’une économie linéaire, de la première à la dernière',
      indice: 'Pense au début de la vie d’un objet : la matière.',
      pourquoi: ['Cherche l’étape qui fournit la matière.', 'Suis ensuite la vie de l’objet.'],
    });
  return classerSuite(rng, ETAPES, rng.int(3, 4), {
    consigne: 'Range ces choix, de la première priorité au choix à éviter le plus',
    indice: 'Le mieux est que le déchet n’existe pas.',
    pourquoi: ['Cherche d’abord ce qui évite le déchet.', 'Place en dernier ce qui ne récupère rien.'],
  });
};

const MOTS: readonly Mot[] = [
  {
    q: 'Écris le nom de la démarche qui évite la production d’un déchet : c’est la première priorité.',
    mots: ['prévention', 'prévention des déchets'],
    articles: ['la'],
    faux: [
      ['recyclage', 'Le recyclage agit sur un déchet qui existe déjà.'],
      ['élimination', 'L’élimination est la solution à éviter.'],
    ],
    indice: 'Ce mot veut dire agir avant que le problème arrive.',
    pourquoi: ['Pense à l’action menée avant que le déchet existe.', 'Écris le nom de cette démarche.'],
  },
  {
    q: 'Un déchet est retraité pour redevenir une matière utile. Écris le nom de cette opération.',
    mots: ['recyclage'],
    articles: ['le', 'un'],
    faux: [
      ['élimination', 'L’élimination ne refait rien d’utile.'],
      ['réutilisation', 'La réutilisation garde l’objet : ici, la matière est retraitée.'],
    ],
    indice: 'On y envoie le verre et le papier triés.',
    pourquoi: ['Pense au sort du verre trié.', 'Écris le nom de l’opération.'],
  },
  {
    q: 'Répondre aux besoins du présent sans priver les générations futures : écris le nom de cette démarche.',
    mots: ['développement durable', 'développement soutenable'],
    articles: ['le', 'un'],
    faux: [
      ['économie linéaire', 'L’économie linéaire extrait, fabrique, consomme et jette.'],
      ['prévention', 'La prévention évite des déchets : on demande une idée plus large.'],
    ],
    indice: 'Le nom a deux mots ; le second parle de ce qui dure.',
    pourquoi: ['Pense aux besoins d’aujourd’hui et à ceux de demain.', 'Écris l’expression en deux mots.'],
  },
  {
    q: 'L’économie « linéaire » suit une ligne. Celle qui forme une boucle est l’économie « … ». Écris l’adjectif.',
    mots: ['circulaire'],
    articles: ['économie'],
    faux: [
      ['linéaire', 'L’économie linéaire va d’extraire à jeter.'],
      ['jetable', 'La société du tout jetable est ce qu’on veut quitter.'],
    ],
    indice: 'Pense à la figure ronde tracée au compas : l’adjectif vient de son nom.',
    pourquoi: ['Pense à des matières qui reviennent dans la boucle.', 'Écris l’adjectif qui désigne cette forme.'],
  },
];

const PIEGES: readonly Cas[] = [
  {
    q: 'Pourquoi éviter un déchet est-il prioritaire sur le recycler ?',
    bon: 'le déchet n’est pas produit : il n’y a rien à traiter ensuite',
    faux: [
      ['le recyclage ne sert à rien', 'Le recyclage reste utile quand le déchet existe.'],
      ['le recyclage est une façon d’éliminer', 'Éliminer et recycler sont deux choix différents.'],
      ['un déchet évité est forcément réparé', 'Éviter un déchet, c’est ne pas le produire.'],
    ],
    indice: 'Compare le moment où chaque action intervient.',
    pourquoi: ['Regarde si le déchet existe dans chaque cas.', 'Compare ce qu’il faut faire ensuite.'],
  },
  {
    q: 'Que veut dire exploiter les poissons d’une façon raisonnée, qui peut durer ?',
    bon: 'prélever sans empêcher le stock de se reproduire',
    faux: [
      ['prélever tous les poissons disponibles', 'Sans reproducteurs, le stock ne se renouvelle plus.'],
      ['arrêter toute pêche pour toujours', 'La règle fixe une quantité à ne pas dépasser, pas l’arrêt total.'],
      ['pêcher le plus vite possible', 'La vitesse de pêche ne protège pas la reproduction.'],
    ],
    indice: 'Pense à ce qui permet au stock de durer.',
    pourquoi: ['Pense aux poissons qui doivent encore se reproduire.', 'Cherche la quantité qui les préserve.'],
  },
  {
    q: 'Pourquoi réutiliser et recycler diminue-t-il le besoin de matières premières nouvelles ?',
    bon: 'des objets ou des matières déjà là servent une nouvelle fois',
    faux: [
      ['les déchets disparaissent sans traitement', 'Un traitement ou une remise en état reste nécessaire.'],
      ['la Terre fabrique aussitôt les matières utilisées', 'Beaucoup de matières ne se renouvellent pas vite.'],
      ['on jette davantage d’objets', 'Jeter davantage demande plus de matières.'],
    ],
    indice: 'Pense à ce qui remplace la matière neuve.',
    pourquoi: ['Cherche d’où vient la matière réemployée.', 'Compare avec une matière tout juste extraite.'],
  },
];

const niveau4 = (rng: Rng): QuestionDraft =>
  rng.int(0, 1) === 0 ? ecrire(rng.pick(MOTS)) : choisir(rng, rng.pick(PIEGES));

const RESERVES = [
  { nom: 'les poissons d’un lac', unite: 'poissons', action: 'pêcher' },
  { nom: 'les arbres d’une forêt', unite: 'arbres', action: 'couper' },
] as const;

/** Modèle simplifié inventé : chaque année, la réserve gagne `gain` puis perd le prélèvement. */
const niveau5 = (rng: Rng): QuestionDraft => {
  const r = rng.pick(RESERVES);
  const stock = rng.int(8, 20) * 100;
  const gain = rng.int(10, 30) * 10;
  const lettres = rng.shuffle(['A', 'B', 'C']);
  const raisonnable = gain - rng.int(1, 4) * 10;
  const prelevements = [raisonnable, gain + rng.int(2, 5) * 10, gain + rng.int(6, 12) * 10];
  const plans = lettres.map((l, i) => ({ l, n: prelevements[i] ?? 0 })).sort((a, b) => a.l.localeCompare(b.l));
  const figure = document(`Modèle simplifié (données inventées) : ${r.nom}`, [
    `Réserve de départ : ${stock} ${r.unite}.`,
    `Chaque année, la nature ajoute ${gain} ${r.unite}.`,
    ...plans.map((p) => `Plan ${p.l} : ${r.action} ${p.n} ${r.unite} par an.`),
  ]);
  if (rng.int(0, 1) === 0) {
    const bon = plans.find((p) => p.n === raisonnable)?.l ?? '';
    return retenir(
      ecrit({
        prompt: `Lis le modèle sur ${r.nom}. Écris la lettre du seul plan qui ne fait pas diminuer la réserve.`,
        figure,
        accepte: [bon, `plan ${bon}`, `le plan ${bon}`],
        faux: plans
          .filter((p) => p.l !== bon)
          .map((p): Faux => [p.l, 'Ce plan retire plus que ce que la réserve gagne chaque année.']),
        hint: 'Compare chaque prélèvement au gain annuel.',
        pourquoi: [`Repère le gain annuel : ${gain} ${r.unite}.`, 'Cherche le plan qui ne retire pas davantage.'],
      }),
    );
  }
  const p = rng.pick(plans.filter((x) => x.n !== raisonnable));
  const reste = stock + gain - p.n;
  return retenir(
    compter({
      prompt: `Lis le modèle sur ${r.nom}. Calcule la réserve après un an avec le plan ${p.l}.`,
      figure,
      valeur: reste,
      faux: [
        [stock - p.n, 'Ajoute aussi le gain de l’année.'],
        [stock + gain, 'Retire aussi le prélèvement du plan.'],
      ],
      hint: 'Ajoute le gain, puis retire le prélèvement.',
      pourquoi: [`Ajoute le gain : ${stock} + ${gain}.`, `Enlève ensuite le prélèvement : ${p.n}.`],
    }),
  );
};

export const exploitationRessources = notionTerre({
  id: 'v6-exploitation-ressources',
  title: 'Exploiter les ressources de façon raisonnée',
  memo: [
    'Le **développement durable** répond à nos besoins sans priver les générations futures.',
    'Économie circulaire : la prévention (éviter les déchets), réutiliser, **recycler**, éliminer en dernier.',
    'Pêcher de façon raisonnée, c’est préserver la reproduction des poissons.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'Réparer un objet ou l’acheter d’occasion allonge sa durée d’usage.',
      source: 'ecologie-economie-circulaire',
      citation:
        'L’allongement de la durée d’usage des produits par le recours à la réparation, à la vente ou à l’achat d’occasion',
    },
    {
      type: 'histoire',
      text: 'En 1992, le Sommet de la Terre à Rio officialise la notion de développement durable.',
      source: 'insee-developpement-durable',
      citation:
        "En 1992, le Sommet de la Terre à Rio, tenu sous l'égide des Nations unies, officialise la notion de développement durable",
    },
  ],
  faits: [
    'raisonnee-programme',
    'developpement-durable',
    'rio',
    'circulaire',
    'lineaire',
    'duree-usage',
    'priorite',
    'reutilisation',
    'recyclage',
    'elimination',
    'matieres-vierges',
    'rendement',
  ],
  niveaux: [niveau1, niveau2, niveau3, niveau4, niveau5],
});
