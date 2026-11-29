import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { choisir, ecrire, notionTerre, relier, retenir, type Cas, type Mot } from './terre-6e-kit.ts';
import { compter, document } from './vivant-kit.ts';

// ——— Conséquences du réchauffement sur le peuplement des milieux ; atténuation et adaptation (6e) ———

type Strategie = 'atténuation' | 'adaptation';

export const ACTIONS: readonly { readonly texte: string; readonly strategie: Strategie }[] = [
  { texte: 'remplacer un trajet en voiture à essence par un trajet à vélo', strategie: 'atténuation' },
  { texte: 'baisser un chauffage au gaz', strategie: 'atténuation' },
  { texte: 'empêcher la destruction d’une forêt', strategie: 'atténuation' },
  { texte: 'brûler moins de pétrole pour transporter des marchandises', strategie: 'atténuation' },
  { texte: 'partager une voiture à essence pour en faire rouler moins', strategie: 'atténuation' },
  { texte: 'surélever une maison située dans une zone inondable', strategie: 'adaptation' },
  { texte: 'interdire de bâtir là où la mer risque de monter', strategie: 'adaptation' },
  { texte: 'prévoir une salle fraîche pour les personnes âgées pendant la canicule', strategie: 'adaptation' },
  { texte: 'cultiver des plantes qui résistent mieux à la sécheresse', strategie: 'adaptation' },
  { texte: 'poser des volets pour garder une classe fraîche pendant la canicule', strategie: 'adaptation' },
];

const RAPPEL: Readonly<Record<Strategie, string>> = {
  atténuation: 'Rappelle-toi : l’atténuation agit sur la cause.',
  adaptation: 'Rappelle-toi : l’adaptation limite les conséquences.',
};
const POURQUOI: Readonly<Record<Strategie, string>> = {
  atténuation: 'L’atténuation maîtrise les rejets de gaz à effet de serre : elle agit sur la cause.',
  adaptation: 'L’adaptation limite les conséquences du changement climatique.',
};

const PEUPLEMENT: readonly (readonly [string, string])[] = [
  ['la chenille processionnaire du pin', 'progresse vers le nord et en altitude'],
  ['des oiseaux migrateurs', 'reviennent plus tôt au printemps'],
  ['les vignes de plusieurs régions', 'sont vendangées plus tôt'],
  ['l’atténuation', 'réduit les rejets de gaz à effet de serre'],
  ['l’adaptation', 'limite les conséquences du changement'],
];

/** Les deux faux portent sur le même être vivant que la question : seule la durée les distingue. */
const observation = (q: string, bon: string, instant: string, isole: string): Cas => ({
  q,
  bon,
  faux: [
    [instant, 'Un geste d’un instant ne dit rien sur la durée.'],
    [isole, 'Un événement isolé ne montre pas de changement durable.'],
  ],
  indice: 'Cherche un changement suivi sur plusieurs années.',
  pourquoi: ['Cherche un changement observé pendant des années.', 'Écarte les événements d’un seul instant.'],
});

const reduit = (q: string, bon: string, faux: readonly (readonly [string, string])[]): Cas => ({
  q,
  bon,
  faux,
  indice: 'Cherche l’action qui rejette moins de gaz.',
  pourquoi: ['Pense au gaz rejeté par chaque action.', 'Garde celle qui en rejette le moins.'],
});

const DECOUVRIR: readonly Cas[] = [
  observation(
    'Quel changement chez un insecte est lié au réchauffement ?',
    'une chenille du pin progresse vers le nord depuis des années',
    'une chenille du pin mange une aiguille ce matin',
    'une chenille tombe d’un pin un jour de vent',
  ),
  observation(
    'Quel changement en montagne chez un insecte est lié au réchauffement ?',
    'une chenille du pin s’installe plus haut qu’avant',
    'un promeneur voit une chenille sur un sentier aujourd’hui',
    'une chenille tombe d’un rocher un jour de vent',
  ),
  observation(
    'Quel changement chez des oiseaux est lié au réchauffement ?',
    'des oiseaux migrateurs reviennent plus tôt au printemps',
    'un oiseau se pose sur une branche',
    'un oiseau s’envole quand un chien aboie',
  ),
  observation(
    'Quel changement chez une plante cultivée est lié au réchauffement ?',
    'des vignes sont vendangées plus tôt qu’avant',
    'une personne cueille une grappe de raisin ce matin',
    'une grappe de raisin tombe un jour de vent',
  ),
  reduit(
    'Quelle action de transport réduit les rejets de gaz à effet de serre ?',
    'aller à vélo au lieu de prendre une voiture à essence',
    [
      ['prendre la voiture à essence pour un trajet très court', 'La voiture à essence brûle du carburant.'],
      ['faire tourner le moteur d’une voiture à l’arrêt', 'Un moteur qui tourne rejette du gaz pour rien.'],
    ],
  ),
  reduit('Quelle action dans une maison réduit les rejets de gaz à effet de serre ?', 'baisser un chauffage au gaz', [
    ['monter un chauffage au gaz fenêtres ouvertes', 'On brûle alors plus de gaz.'],
    ['chauffer au gaz une pièce vide toute la journée', 'On brûle du gaz sans besoin.'],
  ]),
  reduit(
    'Quelle action pour les forêts réduit les rejets de gaz à effet de serre ?',
    'empêcher la destruction d’une forêt',
    [
      ['couper une forêt pour installer un parking', 'La déforestation ajoute du dioxyde de carbone.'],
      ['brûler une forêt pour dégager un terrain', 'Brûler une forêt rejette du dioxyde de carbone.'],
    ],
  ),
];

const niveau1 = (rng: Rng): QuestionDraft => choisir(rng, rng.pick(DECOUVRIR));

const strategie = (rng: Rng, s: Strategie): Cas => {
  const bon = rng.pick(ACTIONS.filter((a) => a.strategie === s));
  const faux = rng.shuffle(ACTIONS.filter((a) => a.strategie !== s)).slice(0, 3);
  return {
    q: `Choisis la mesure ${s === 'atténuation' ? 'd’atténuation' : 'd’adaptation'} parmi ces propositions.`,
    bon: bon.texte,
    faux: faux.map((a) => [a.texte, POURQUOI[a.strategie]]),
    indice: 'Demande-toi : l’action vise-t-elle la cause ou les effets ?',
    pourquoi: ['Cherche si chaque action vise la cause ou les effets.', RAPPEL[s]],
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 2) === 0)
    return relier(rng, PEUPLEMENT, 3, 'Associe chaque élément à sa description', 'Commence par les êtres vivants.');
  return choisir(rng, strategie(rng, rng.pick(['atténuation', 'adaptation'] as const)));
};

const nommer = (texte: string, s: Strategie): Mot => {
  const autre: Strategie = s === 'atténuation' ? 'adaptation' : 'atténuation';
  return {
    q: `Écris le nom de la stratégie : « ${texte} ».`,
    mots: [s],
    articles: ['l’', 'une'],
    faux: [
      [autre, POURQUOI[autre]],
      ['prévision', 'Prévoir, c’est annoncer : ici, on agit.'],
    ],
    indice: 'Demande-toi : agit-on sur la cause ou sur les effets ?',
    pourquoi: [
      'Cherche si l’action vise la cause ou les effets.',
      `Retrouve le nom de la stratégie qui ${s === 'atténuation' ? 'agit sur la cause' : 'limite les effets'}.`,
    ],
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const a = rng.pick(ACTIONS);
  return ecrire(nommer(a.texte, a.strategie));
};

export const CALCULS = [
  {
    q: 'À Saint-Émilion, les vendanges passent en moyenne du 26 au 15 septembre. Calcule l’avance, en jours.',
    v: 26 - 15,
    faux: [
      [41, 'Pour une avance, on soustrait les deux dates.'],
      [15, 'C’est la nouvelle date, pas l’avance.'],
    ],
    calcul: '26 − 15 = 11.',
  },
  {
    q: 'En Champagne, l’écart entre floraison et vendanges passe de 95 à 86 jours. Calcule la diminution, en jours.',
    v: 95 - 86,
    faux: [
      [181, 'Pour une diminution, on soustrait.'],
      [86, 'C’est le nouvel écart, pas la diminution.'],
    ],
    calcul: '95 − 86 = 9.',
  },
] as const;

const SANS_AIDE: readonly Mot[] = [
  {
    q: 'La chenille processionnaire du pin progresse en France à cause du réchauffement. Écris le point cardinal vers lequel elle avance.',
    mots: ['nord'],
    articles: ['le', 'vers le', 'au'],
    faux: [
      ['sud', 'En France, son expansion se fait vers des régions auparavant plus froides.'],
      ['est', 'Ce n’est pas la direction décrite pour son expansion.'],
    ],
    indice: 'Pense aux régions de France les plus fraîches.',
    pourquoi: ['Pense aux régions devenues assez douces pour elle.', 'Écris la direction de ces régions.'],
  },
  {
    q: 'La chenille processionnaire du pin progresse aussi en montagne. Écris le nom qui désigne la hauteur au-dessus de la mer.',
    mots: ['altitude'],
    articles: ['l’', 'en'],
    faux: [
      ['latitude', 'La latitude situe un lieu entre l’équateur et un pôle.'],
      ['profondeur', 'La profondeur mesure vers le bas.'],
    ],
    indice: 'Cette hauteur se compte en mètres, par exemple au sommet d’un col.',
    pourquoi: ['Pense à la hauteur d’un col sur une carte.', 'Écris le nom de cette hauteur.'],
  },
];

const DOUBLE: readonly Cas[] = [
  {
    q: 'Pourquoi faut-il à la fois atténuer et s’adapter ?',
    bon: 'des hausses de température sont inévitables, et il faut aussi limiter la cause',
    faux: [
      ['les deux mots désignent la même action', 'L’une vise la cause, l’autre les conséquences.'],
      ['s’adapter suffit : la cause ne compte pas', 'Il reste utile de limiter les rejets de gaz.'],
      ['atténuer suffit : rien ne changera avant longtemps', 'Des changements sont déjà engagés.'],
    ],
    indice: 'Certaines conséquences sont déjà engagées.',
    pourquoi: ['Pense aux changements qui ont déjà commencé.', 'Pense aussi à ce qui cause la hausse.'],
  },
  {
    q: 'Une commune limite les nouvelles maisons près d’un rivage menacé. Quel est le but de cette mesure ?',
    bon: 'limiter les dégâts en évitant d’exposer plus de monde',
    faux: [
      ['rejeter moins de dioxyde de carbone', 'Cette mesure ne vise pas les rejets de gaz.'],
      ['arrêter la montée de la mer', 'La commune ne change pas le niveau de la mer.'],
      ['rendre le climat plus froid', 'Une règle de construction ne refroidit pas le climat.'],
    ],
    indice: 'Demande-toi ce que la mesure change pour les habitants.',
    pourquoi: ['Cherche ce qui est protégé par la mesure.', 'Distingue les effets et la cause.'],
  },
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) return ecrire(rng.pick(SANS_AIDE));
  if (t === 1) {
    const c = rng.pick(CALCULS);
    return retenir(
      compter({
        prompt: c.q,
        valeur: c.v,
        faux: c.faux,
        hint: 'Soustrais le plus petit nombre du plus grand.',
        pourquoi: ['Repère les deux nombres.', `Soustrais : ${c.calcul}`],
      }),
    );
  }
  return choisir(rng, rng.pick(DOUBLE));
};

const ESPECES = ['un papillon', 'un lézard', 'une libellule', 'une sauterelle'];

const niveau5 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const espece = rng.pick(ESPECES);
    const depart = rng.int(2, 9) * 10;
    const saut1 = rng.int(2, 6) * 10;
    const saut2 = rng.int(3, 9) * 10;
    const fin = depart + saut1 + saut2;
    return retenir(
      compter({
        prompt: `Lis le relevé sur ${espece}. Calcule de combien de km sa limite nord a avancé entre le premier et le dernier relevé.`,
        figure: document('Suivi d’une limite nord (données inventées pour l’exercice)', [
          `Relevé de 1990 : limite nord à ${depart} km au nord du point de repère.`,
          `Relevé de 2005 : limite nord à ${depart + saut1} km au nord du point de repère.`,
          `Relevé de 2020 : limite nord à ${fin} km au nord du point de repère.`,
        ]),
        valeur: saut1 + saut2,
        unite: 'km',
        faux: [
          [fin, 'C’est la distance du dernier relevé, pas l’avancée.'],
          [saut2, 'C’est l’avancée de la seconde période seulement.'],
        ],
        hint: 'Compare le premier et le dernier relevé.',
        pourquoi: ['Repère les relevés de 1990 et de 2020.', `Soustrais : ${fin} − ${depart}.`],
      }),
    );
  }
  const vers: Strategie = rng.pick(['atténuation', 'adaptation'] as const);
  const n = rng.int(1, 3);
  const choisies = rng.shuffle([
    ...rng.shuffle(ACTIONS.filter((a) => a.strategie === vers)).slice(0, n),
    ...rng.shuffle(ACTIONS.filter((a) => a.strategie !== vers)).slice(0, 4 - n),
  ]);
  return retenir(
    compter({
      prompt: `Lis le plan de la commune. Combien de mesures relèvent de l’${vers} ?`,
      figure: document(
        'Plan climat d’une commune (inventé pour l’exercice)',
        choisies.map((a, i) => `Mesure ${i + 1} : ${a.texte}.`),
      ),
      valeur: n,
      faux: [
        [4 - n, 'Tu as compté les mesures de l’autre stratégie.'],
        [4, 'Toutes les mesures ne relèvent pas de la même stratégie.'],
      ],
      hint: 'Classe chaque mesure : agit-elle sur la cause ou sur les effets ?',
      pourquoi: ['Lis les mesures une à une.', RAPPEL[vers]],
    }),
  );
};

export const reponsesClimat = notionTerre({
  id: 'v6-reponses-climat',
  title: 'Conséquences du réchauffement et réponses',
  memo: [
    'Le réchauffement change le **peuplement** : des espèces avancent vers le nord ou reviennent plus tôt.',
    'L’**atténuation** agit sur la cause : moins rejeter de gaz à effet de serre.',
    'L’**adaptation** limite les conséquences, comme protéger des maisons menacées.',
  ],
  sens: [
    {
      type: 'savais-tu',
      text: 'À la Pointe de Grave, des oiseaux migrateurs reviennent 4,8 jours plus tôt que dans les années 1980-1990.',
      source: 'ecologie-impacts-eau-biodiversite',
      citation:
        'les oiseaux migrateurs transsahariens observés à la Pointe de Grave pour leur migration prénuptiale reviennent 4,8 jours plus tôt que lors des premières observations dans les années 1980-1990',
    },
    {
      type: 'usage',
      text: 'S’adapter sert à anticiper et limiter les dégâts du changement climatique, comme dans les zones à risques.',
      source: 'ecologie-changement-climatique',
      citation:
        'L’adaptation a pour objectifs d’anticiper les impacts du changement climatique, de limiter leurs dégâts éventuels en intervenant sur les facteurs qui contrôlent leur ampleur (par exemple, l’urbanisation des zones à risques)',
    },
  ],
  faits: [
    'consequences-programme',
    'strategies-programme',
    'chenille-nord',
    'chenille-altitude',
    'oiseaux',
    'vendanges',
    'saint-emilion',
    'champagne',
    'attenuation',
    'adaptation',
    'adaptation-exemple',
    'inevitable',
  ],
  niveaux: [niveau1, niveau2, niveau3, niveau4, niveau5],
});
