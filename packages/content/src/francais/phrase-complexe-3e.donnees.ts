/**
 * Données du chapitre « La phrase complexe » (3e) : phrases écrites pour l'exercice. Les faits cités (programme de 3e,
 * Éduscol, Académie) sont dans `grammaire-3e-outils.ts`. Aucun prénom.
 */
import { sens3e } from './grammaire-3e-outils.ts';

export const SENS_PHRASE_COMPLEXE_3E = {
  ponctuation: [
    sens3e('usage', 'Le point-virgule sépare des propositions unies par une idée logique.', 'point-virgule'),
  ],
  emphatique: [
    sens3e(
      'usage',
      'Le programme de 3e te demande de repérer la phrase emphatique et ses constructions.',
      'emphatique-programme',
    ),
  ],
  circonstancielles: [
    sens3e(
      'savais-tu',
      'Une subordonnée circonstancielle a toujours la fonction de complément circonstanciel.',
      'circ-fonction',
    ),
  ],
  pronomRelatif: [
    sens3e(
      'histoire',
      '« Lequel » et « laquelle » n’existaient pas en latin : le français les a créés.',
      'lequel-histoire',
    ),
  ],
  connecteurs: [
    sens3e('usage', 'Les connecteurs logiques assurent la progression logique d’un texte.', 'connecteurs-programme'),
  ],
} as const;

// ───────────────────────── 1. Virgule et point-virgule ─────────────────────────

export const ROLES_VIRGULE = {
  encadre: 'encadrer une précision ajoutée au nom',
  tete: 'séparer la subordonnée placée avant la principale',
  liste: 'séparer les éléments d’une énumération',
  juxta: 'séparer deux propositions juxtaposées',
} as const;
export type RoleVirgule = keyof typeof ROLES_VIRGULE;

export const POURQUOI_ROLE: Readonly<Record<string, string>> = {
  [ROLES_VIRGULE.encadre]: 'Ici, rien n’est ajouté au nom entre deux virgules.',
  [ROLES_VIRGULE.tete]: 'Ici, aucune subordonnée ne précède la principale.',
  [ROLES_VIRGULE.liste]: 'Ici, la ponctuation ne sépare pas des éléments de même rôle.',
  [ROLES_VIRGULE.juxta]: 'Ici, la ponctuation ne sépare pas deux propositions complètes.',
};

/** Ce qu'on observe pour reconnaître chaque rôle. */
export const OBSERVER_ROLE: Readonly<Record<RoleVirgule, string>> = {
  encadre: 'Enlève ce qui est entre les virgules : la phrase reste complète.',
  tete: 'Repère le mot subordonnant qui ouvre la phrase : la virgule ferme sa subordonnée.',
  liste: 'Repère des groupes de même nature, séparés par des virgules.',
  juxta: 'Repère un verbe conjugué de chaque côté de la virgule.',
};

/** Phrases ayant un seul type de virgule. */
export const VIRGULES: readonly { phrase: string; role: RoleVirgule }[] = [
  { phrase: 'Mon oncle, qui habite à Lyon, joue du violon.', role: 'encadre' },
  { phrase: 'La Loire, le plus long fleuve de France, se jette dans l’Atlantique.', role: 'encadre' },
  { phrase: 'Notre professeur, qui adore la poésie, nous lit un texte.', role: 'encadre' },
  { phrase: 'Quand le car arrive, les élèves montent.', role: 'tete' },
  { phrase: 'Si tu veux, nous irons au parc.', role: 'tete' },
  { phrase: 'Parce qu’il pleuvait, le match a été annulé.', role: 'tete' },
  { phrase: 'Léa range ses crayons, ses gommes, ses règles et ses ciseaux.', role: 'liste' },
  { phrase: 'Il y avait des pommes, des poires, des prunes et des cerises.', role: 'liste' },
  { phrase: 'Mon sac contient un cahier, une trousse, une gourde et un livre.', role: 'liste' },
  { phrase: 'Le vent se lève, il va pleuvoir.', role: 'juxta' },
  { phrase: 'Les enfants rient, les parents chantent.', role: 'juxta' },
  { phrase: 'La nuit tombe, les lampadaires s’allument.', role: 'juxta' },
];

/** Une phrase bien ponctuée et deux phrases où une virgule est mal placée ou manque. */
export const PONCTUEES: readonly { bonne: string; fausses: readonly (readonly [string, string])[] }[] = [
  {
    bonne: 'Quand la cloche sonne, les élèves rangent leurs affaires.',
    fausses: [
      [
        'Quand la cloche sonne, les élèves, rangent leurs affaires.',
        'Une virgule ne sépare pas le sujet de son verbe.',
      ],
      [
        'Quand la cloche sonne, les élèves rangent, leurs affaires.',
        'Une virgule ne sépare pas le verbe de son complément.',
      ],
    ],
  },
  {
    bonne: 'Mon voisin, qui est pompier, a sauvé un chat.',
    fausses: [
      [
        'Mon voisin, qui est pompier a sauvé un chat.',
        'Il manque la virgule qui ferme la relative, après « pompier ».',
      ],
      ['Mon voisin qui est pompier, a sauvé un chat.', 'Il manque la virgule qui ouvre la relative, avant « qui ».'],
    ],
  },
  {
    bonne: 'Si tu veux, nous irons au cinéma.',
    fausses: [
      ['Si tu veux, nous irons, au cinéma.', 'Une virgule ne sépare pas le verbe de son complément.'],
      ['Si tu veux, nous, irons au cinéma.', 'Une virgule ne sépare pas le sujet de son verbe.'],
    ],
  },
  {
    bonne: 'Ma sœur achète des fruits, du pain et du lait.',
    fausses: [
      ['Ma sœur achète, des fruits, du pain et du lait.', 'Une virgule ne sépare pas le verbe de ses compléments.'],
      ['Ma sœur achète des fruits du pain, et du lait.', 'Il manque une virgule entre « fruits » et « du pain ».'],
    ],
  },
  {
    bonne: 'La Seine, qui traverse Paris, passe près du Louvre.',
    fausses: [
      [
        'La Seine, qui traverse Paris passe près du Louvre.',
        'Il manque la virgule qui ferme la relative, après « Paris ».',
      ],
      [
        'La Seine qui traverse Paris, passe près du Louvre.',
        'Il manque la virgule qui ouvre la relative, avant « qui ».',
      ],
    ],
  },
  {
    bonne: 'Parce qu’il pleuvait, nous sommes restés à la maison.',
    fausses: [
      [
        'Parce qu’il pleuvait, nous sommes, restés à la maison.',
        'Une virgule ne sépare pas l’auxiliaire du participe.',
      ],
      [
        'Parce qu’il pleuvait, nous sommes restés, à la maison.',
        'Une virgule ne sépare pas le verbe de son complément.',
      ],
    ],
  },
  {
    bonne: 'Le vent se lève, il va pleuvoir.',
    fausses: [
      ['Le vent se lève il va pleuvoir.', 'Deux propositions juxtaposées sont séparées par un signe de ponctuation.'],
      ['Le vent, se lève, il va pleuvoir.', 'Une virgule ne sépare pas le sujet de son verbe.'],
    ],
  },
  {
    bonne: 'Mon frère, qui adore le football, collectionne les maillots.',
    fausses: [
      [
        'Mon frère, qui adore le football collectionne les maillots.',
        'Il manque la virgule qui ferme la relative, après « football ».',
      ],
      [
        'Mon frère qui adore le football, collectionne les maillots.',
        'Il manque la virgule qui ouvre la relative, avant « qui ».',
      ],
    ],
  },
];

/** Subordonnée placée avant la principale, sans sa virgule : `mot` est le dernier mot de la subordonnée. */
export interface Place {
  readonly phrase: string;
  readonly mot: string;
  readonly suivant: string;
}
export const PLACES: readonly Place[] = [
  { phrase: 'Quand le car arrive les élèves montent.', mot: 'arrive', suivant: 'les' },
  { phrase: 'Si tu veux nous irons au parc.', mot: 'veux', suivant: 'nous' },
  { phrase: 'Parce qu’il pleuvait le match a été annulé.', mot: 'pleuvait', suivant: 'le' },
  { phrase: 'Lorsque la nuit tombe les chats sortent.', mot: 'tombe', suivant: 'les' },
  { phrase: 'Puisque tu as faim tu peux goûter.', mot: 'faim', suivant: 'tu' },
  { phrase: 'Dès que la cloche sonne les élèves se précipitent.', mot: 'sonne', suivant: 'les' },
  { phrase: 'Pendant que je cuisine mon frère met la table.', mot: 'cuisine', suivant: 'mon' },
];

/** Deux propositions qui contiennent déjà des virgules : le point-virgule les sépare après `mot`. */
export interface Liste {
  readonly avant: string;
  readonly mot: string;
  readonly apres: string;
  /** Le dernier mot du premier groupe, avant la virgule déjà présente (un piège). */
  readonly virgule: string;
}
export const LISTES: readonly Liste[] = [
  {
    avant: 'Au zoo, nous avons vu des félins, des singes',
    mot: 'singes',
    apres: 'ma sœur, elle, a préféré les oiseaux, les reptiles.',
    virgule: 'félins',
  },
  {
    avant: 'En été, mon père cultive des tomates, des courgettes',
    mot: 'courgettes',
    apres: 'ma mère, quant à elle, soigne les roses, les lilas.',
    virgule: 'tomates',
  },
  {
    avant: 'Le matin, la boulangerie vend du pain, des croissants',
    mot: 'croissants',
    apres: 'l’après-midi, elle propose des tartes, des gâteaux.',
    virgule: 'pain',
  },
  {
    avant: 'Au collège, les sixièmes ont cours de dessin, de musique',
    mot: 'musique',
    apres: 'les troisièmes, eux, préparent le brevet, les oraux.',
    virgule: 'dessin',
  },
  {
    avant: 'À la plage, les enfants construisent des châteaux, des tunnels',
    mot: 'tunnels',
    apres: 'les parents, eux, lisent, dorment.',
    virgule: 'châteaux',
  },
  {
    avant: 'Dans la cuisine, on trouve des assiettes, des verres',
    mot: 'verres',
    apres: 'dans le garage, on range des outils, des vélos.',
    virgule: 'assiettes',
  },
  {
    avant: 'Sur le port, les pêcheurs trient les sardines, les soles',
    mot: 'soles',
    apres: 'les marchands, de leur côté, installent leurs caisses, leurs balances.',
    virgule: 'sardines',
  },
];

/** Phrases où aucun signe ne se place à l'endroit marqué. */
export const SANS_SIGNE: readonly string[] = [
  'Les enfants [ ] jouent dans la cour.',
  'Mon cousin pense [ ] que le train partira à l’heure.',
  'Ma tante prépare [ ] un gâteau pour la fête.',
  'Le chat de la voisine [ ] dort sur le canapé.',
  'Nous espérons [ ] que le soleil reviendra bientôt.',
  'Le facteur apporte [ ] le courrier chaque matin.',
];

// ───────────────────────── 2. Phrase emphatique ─────────────────────────

export const CONSTRUCTIONS = {
  encadrement: 'encadrement avec « c’est » et « qui » ou « que »',
  reprise: 'groupe détaché et repris par un pronom',
  cequi: 'structure « ce qui » ou « ce que » avec « c’est »',
  aucune: 'aucune : ordre habituel',
} as const;
export type Construction = keyof typeof CONSTRUCTIONS;

export interface Emphase {
  readonly neutre: string;
  readonly emphatique: string;
  readonly construction: Exclude<Construction, 'aucune'>;
  /** Le groupe mis en relief. */
  readonly relief: string;
  /** Un mot qui construit la phrase emphatique sans être mis en relief. */
  readonly outil: string;
  /** Un autre groupe de la phrase, qui n'est pas mis en relief. */
  readonly autre: string;
}
export const EMPHASES: readonly Emphase[] = [
  {
    neutre: 'Léa a gagné la course.',
    emphatique: 'C’est Léa qui a gagné la course.',
    construction: 'encadrement',
    relief: 'Léa',
    outil: 'c’est',
    autre: 'la course',
  },
  {
    neutre: 'Nous voulons ce film.',
    emphatique: 'C’est ce film que nous voulons.',
    construction: 'encadrement',
    relief: 'ce film',
    outil: 'c’est',
    autre: 'nous',
  },
  {
    neutre: 'Mon frère a cassé la fenêtre.',
    emphatique: 'C’est mon frère qui a cassé la fenêtre.',
    construction: 'encadrement',
    relief: 'mon frère',
    outil: 'c’est',
    autre: 'la fenêtre',
  },
  {
    neutre: 'Ma tante prépare ce gâteau.',
    emphatique: 'C’est ce gâteau que ma tante prépare.',
    construction: 'encadrement',
    relief: 'ce gâteau',
    outil: 'c’est',
    autre: 'ma tante',
  },
  {
    neutre: 'Je connais cette histoire.',
    emphatique: 'Cette histoire, je la connais.',
    construction: 'reprise',
    relief: 'cette histoire',
    outil: 'la',
    autre: 'je',
  },
  {
    neutre: 'Ces pompiers sont courageux.',
    emphatique: 'Ils sont courageux, ces pompiers.',
    construction: 'reprise',
    relief: 'ces pompiers',
    outil: 'ils',
    autre: 'courageux',
  },
  {
    neutre: 'J’ai lu ce roman deux fois.',
    emphatique: 'Ce roman, je l’ai lu deux fois.',
    construction: 'reprise',
    relief: 'ce roman',
    outil: 'l’',
    autre: 'deux fois',
  },
  {
    neutre: 'Cette plage est belle.',
    emphatique: 'Elle est belle, cette plage.',
    construction: 'reprise',
    relief: 'cette plage',
    outil: 'elle',
    autre: 'belle',
  },
  {
    neutre: 'Ce bruit m’inquiète.',
    emphatique: 'Ce qui m’inquiète, c’est ce bruit.',
    construction: 'cequi',
    relief: 'ce bruit',
    outil: 'ce qui',
    autre: 'm’inquiète',
  },
  {
    neutre: 'J’aime la lecture.',
    emphatique: 'Ce que j’aime, c’est la lecture.',
    construction: 'cequi',
    relief: 'la lecture',
    outil: 'ce que',
    autre: 'j’aime',
  },
  {
    neutre: 'La réussite de l’équipe compte.',
    emphatique: 'Ce qui compte, c’est la réussite de l’équipe.',
    construction: 'cequi',
    relief: 'la réussite de l’équipe',
    outil: 'ce qui',
    autre: 'compte',
  },
  {
    neutre: 'Je déteste le retard.',
    emphatique: 'Ce que je déteste, c’est le retard.',
    construction: 'cequi',
    relief: 'le retard',
    outil: 'ce que',
    autre: 'je',
  },
];

/** Phrases à l'ordre habituel, pour les pièges. */
export const ORDINAIRES: readonly string[] = [
  'Les élèves visitent le musée.',
  'Le chien dort devant la porte.',
  'Ma voisine arrose les rosiers.',
  'Nous mangeons à midi.',
];

/** Une phrase à mettre en relief avec « c’est … qui / que ». */
export interface Mise {
  readonly neutre: string;
  readonly cible: string;
  readonly reponse: string;
  /** La même phrase avec le mauvais pronom. */
  readonly inverse: string;
  readonly pronom: 'qui' | 'que';
}
export const MISES: readonly Mise[] = [
  {
    neutre: 'Mon frère prépare le repas.',
    cible: 'mon frère',
    reponse: 'C’est mon frère qui prépare le repas.',
    inverse: 'C’est mon frère que prépare le repas.',
    pronom: 'qui',
  },
  {
    neutre: 'Mon frère prépare le repas.',
    cible: 'le repas',
    reponse: 'C’est le repas que mon frère prépare.',
    inverse: 'C’est le repas qui mon frère prépare.',
    pronom: 'que',
  },
  {
    neutre: 'Ma tante lit ce roman.',
    cible: 'ma tante',
    reponse: 'C’est ma tante qui lit ce roman.',
    inverse: 'C’est ma tante que lit ce roman.',
    pronom: 'qui',
  },
  {
    neutre: 'Ma tante lit ce roman.',
    cible: 'ce roman',
    reponse: 'C’est ce roman que ma tante lit.',
    inverse: 'C’est ce roman qui ma tante lit.',
    pronom: 'que',
  },
  {
    neutre: 'Le boulanger vend ce pain dans sa boutique.',
    cible: 'le boulanger',
    reponse: 'C’est le boulanger qui vend ce pain dans sa boutique.',
    inverse: 'C’est le boulanger que vend ce pain dans sa boutique.',
    pronom: 'qui',
  },
  {
    neutre: 'Le boulanger vend ce pain dans sa boutique.',
    cible: 'dans sa boutique',
    reponse: 'C’est dans sa boutique que le boulanger vend ce pain.',
    inverse: 'C’est dans sa boutique qui le boulanger vend ce pain.',
    pronom: 'que',
  },
  {
    neutre: 'Ce chat dort sur le canapé.',
    cible: 'ce chat',
    reponse: 'C’est ce chat qui dort sur le canapé.',
    inverse: 'C’est ce chat que dort sur le canapé.',
    pronom: 'qui',
  },
  {
    neutre: 'Ce chat dort sur le canapé.',
    cible: 'sur le canapé',
    reponse: 'C’est sur le canapé que ce chat dort.',
    inverse: 'C’est sur le canapé qui ce chat dort.',
    pronom: 'que',
  },
];

// ───────────────────────── 3. Subordonnées circonstancielles ─────────────────────────

export const VALEURS = ['temps', 'cause', 'but', 'condition', 'concession'] as const;
export type Valeur = (typeof VALEURS)[number];

/** Intitulé montré à l'élève. */
export const NOM_VALEUR: Readonly<Record<Valeur, string>> = {
  temps: 'le temps',
  cause: 'la cause',
  but: 'le but',
  condition: 'la condition',
  concession: 'la concession (l’opposition)',
};
export const POURQUOI_VALEUR: Readonly<Record<Valeur, string>> = {
  temps: 'Le temps répond à « quand ? » : la subordonnée situe le moment.',
  cause: 'La cause répond à « pourquoi ? » : la subordonnée donne la raison.',
  but: 'Le but répond à « dans quel objectif ? » : la subordonnée dit ce qu’on veut obtenir.',
  condition: 'La condition répond à « à quelle condition ? » : le fait dépend de la subordonnée.',
  concession: 'La concession annonce un obstacle qui n’empêche pas le fait de la principale.',
};
/** Réponses écrites acceptées pour chaque valeur. */
export const ECRITURES_VALEUR: Readonly<Record<Valeur, readonly string[]>> = {
  temps: ['temps', 'le temps', 'de temps'],
  cause: ['cause', 'la cause', 'de cause'],
  but: ['but', 'le but', 'de but'],
  condition: ['condition', 'la condition', 'de condition'],
  concession: ['concession', 'la concession', 'de concession', 'opposition', 'l’opposition', 'd’opposition'],
};

export interface Circonstancielle {
  readonly phrase: string;
  readonly principale: string;
  readonly sub: string;
  readonly mot: string;
  readonly valeur: Valeur;
  /** Locution ou conjonction moins fréquente. */
  readonly rare: boolean;
}
const circ = (valeur: Valeur, mot: string, phrase: string, sub: string, principale: string): Circonstancielle => ({
  valeur,
  mot,
  phrase,
  sub,
  principale,
  rare: false,
});
/** Locution ou conjonction moins fréquente. */
const circR = (...args: Parameters<typeof circ>): Circonstancielle => ({ ...circ(...args), rare: true });
export const CIRCONSTANCIELLES: readonly Circonstancielle[] = [
  circ(
    'temps',
    'quand',
    'Nous irons au parc quand le soleil reviendra.',
    'quand le soleil reviendra',
    'Nous irons au parc',
  ),
  circR(
    'temps',
    'dès que',
    'Dès que la cloche sonne, les élèves sortent.',
    'Dès que la cloche sonne',
    'les élèves sortent',
  ),
  circR(
    'temps',
    'avant que',
    'Je range ma chambre avant que mes cousins arrivent.',
    'avant que mes cousins arrivent',
    'Je range ma chambre',
  ),
  circ(
    'temps',
    'lorsque',
    'Lorsque la nuit tombe, les chauves-souris sortent.',
    'Lorsque la nuit tombe',
    'les chauves-souris sortent',
  ),
  circ(
    'cause',
    'parce que',
    'Nous attendons parce que le bus est en retard.',
    'parce que le bus est en retard',
    'Nous attendons',
  ),
  circR('cause', 'puisque', 'Puisque tu as terminé, tu peux jouer.', 'Puisque tu as terminé', 'tu peux jouer'),
  circR(
    'cause',
    'puisque',
    'Je te prête mon vélo puisque le tien est cassé.',
    'puisque le tien est cassé',
    'Je te prête mon vélo',
  ),
  circ(
    'cause',
    'parce que',
    'Le terrain est fermé parce que la pelouse est trempée.',
    'parce que la pelouse est trempée',
    'Le terrain est fermé',
  ),
  circ(
    'but',
    'pour que',
    'Je répète pour que mon exposé soit parfait.',
    'pour que mon exposé soit parfait',
    'Je répète',
  ),
  circR(
    'but',
    'afin que',
    'Le professeur parle lentement afin que tout le monde comprenne.',
    'afin que tout le monde comprenne',
    'Le professeur parle lentement',
  ),
  circR(
    'but',
    'de peur que',
    'Il ferme la porte de peur que le chat sorte.',
    'de peur que le chat sorte',
    'Il ferme la porte',
  ),
  circ(
    'but',
    'pour que',
    'Nous éteignons les lumières pour que la classe soit calme.',
    'pour que la classe soit calme',
    'Nous éteignons les lumières',
  ),
  circ('condition', 'si', 'Si tu révises, tu réussiras le contrôle.', 'Si tu révises', 'tu réussiras le contrôle'),
  circR(
    'condition',
    'à condition que',
    'Nous partirons à condition que le temps soit beau.',
    'à condition que le temps soit beau',
    'Nous partirons',
  ),
  circR(
    'condition',
    'au cas où',
    'Prends un parapluie au cas où la pluie reviendrait.',
    'au cas où la pluie reviendrait',
    'Prends un parapluie',
  ),
  circR(
    'condition',
    'pourvu que',
    'Je viendrai pourvu que mes parents soient d’accord.',
    'pourvu que mes parents soient d’accord',
    'Je viendrai',
  ),
  circR(
    'concession',
    'bien que',
    'Le match a lieu bien que le terrain soit mouillé.',
    'bien que le terrain soit mouillé',
    'Le match a lieu',
  ),
  circR('concession', 'même si', 'Nous sortons même si la pluie tombe.', 'même si la pluie tombe', 'Nous sortons'),
  circR(
    'concession',
    'alors que',
    'Elle chante faux alors que le morceau est facile.',
    'alors que le morceau est facile',
    'Elle chante faux',
  ),
  circR(
    'concession',
    'quoique',
    'Quoique le sac soit lourd, il continue sa route.',
    'Quoique le sac soit lourd',
    'il continue sa route',
  ),
];

/** Subordonnées introduites par « que » après un verbe : ce ne sont pas des circonstancielles. */
export const COMPLETIVES_CIRC: readonly string[] = [
  'Je crois que le train est en retard.',
  'Elle pense que l’exposé est prêt.',
  'Nous savons que la mer est calme.',
  'Le maire annonce que le marché ouvre à huit heures.',
];

// ───────────────────────── 4. Pronom relatif ─────────────────────────

export const SIMPLES = ['qui', 'que', 'dont', 'où'] as const;
export type Simple = (typeof SIMPLES)[number];
export const POURQUOI_PRONOM: Readonly<Record<Simple, string>> = {
  qui: 'Teste « qui » : il doit être le sujet du verbe qui suit, ce qui ne marche pas ici.',
  que: 'Teste « que » : il doit être le complément d’objet direct, avec un sujet avant le verbe, ce qui ne marche pas ici.',
  dont: 'Teste « dont » : il remplace un groupe introduit par « de », ce qui ne marche pas ici.',
  où: 'Teste « où » : il reprend un lieu ou un moment, ce qui ne marche pas ici.',
};

export interface Relatif {
  /** Phrase avec « … » à la place du pronom. */
  readonly trou: string;
  readonly pronom: string;
  readonly antecedent: string;
  readonly preuve: string;
}
const rel = (pronom: string, trou: string, antecedent: string, preuve: string): Relatif => ({
  pronom,
  trou,
  antecedent,
  preuve,
});
export const RELATIFS_SIMPLES: readonly Relatif[] = [
  rel(
    'qui',
    'Le livre … est sur la table est à moi.',
    'le livre',
    'Le verbe « est » n’a pas de sujet : le pronom est ce sujet.',
  ),
  rel(
    'qui',
    'J’ai un ami … habite à Lyon.',
    'un ami',
    'Le verbe « habite » n’a pas de sujet : le pronom est ce sujet.',
  ),
  rel(
    'qui',
    'Les enfants … jouent dans la cour sont contents.',
    'les enfants',
    'Le verbe « jouent » n’a pas de sujet : le pronom est ce sujet.',
  ),
  rel(
    'que',
    'Le film … nous avons vu hier était drôle.',
    'le film',
    'Le verbe a déjà son sujet « nous » : le pronom est l’objet de « avons vu ».',
  ),
  rel(
    'que',
    'La chanson … tu écoutes me plaît.',
    'la chanson',
    'Le verbe a déjà son sujet « tu » : le pronom est l’objet de « écoutes ».',
  ),
  rel(
    'que',
    'Le gâteau … ma tante prépare sent bon.',
    'le gâteau',
    'Le verbe a déjà son sujet « ma tante » : le pronom est l’objet de « prépare ».',
  ),
  rel(
    'dont',
    'Le film … je t’ai parlé sort demain.',
    'le film',
    'On dit « parler de » : le pronom remplace « de ce film ».',
  ),
  rel(
    'dont',
    'La maison … le toit est rouge est celle de mon oncle.',
    'la maison',
    'Le pronom remplace « de la maison » : « le toit de la maison ».',
  ),
  rel(
    'dont',
    'Le sport … il rêve est le judo.',
    'le sport',
    'On dit « rêver de » : le pronom remplace « de ce sport ».',
  ),
  rel(
    'où',
    'La ville … j’habite est petite.',
    'la ville',
    'Le pronom reprend un lieu : « j’habite dans cette ville ».',
  ),
  rel(
    'où',
    'Le jour … nous sommes partis, il pleuvait.',
    'le jour',
    'Le pronom reprend un moment : « nous sommes partis ce jour-là ».',
  ),
  rel(
    'où',
    'Le village … nous allons se trouve en montagne.',
    'le village',
    'Le pronom reprend un lieu : « nous allons dans ce village ».',
  ),
];
/** Pronoms composés : la préposition qui précède (ou la contraction) et le genre du nom décident de la forme. */
export const RELATIFS_COMPOSES: readonly Relatif[] = [
  rel(
    'auquel',
    'Le projet … je participe est passionnant.',
    'le projet',
    'On dit « participer à » et « projet » est masculin singulier : « à » + « lequel ».',
  ),
  rel(
    'lequel',
    'Le stylo avec … j’écris est neuf.',
    'le stylo',
    '« Stylo » est masculin singulier : « lequel » après « avec ».',
  ),
  rel(
    'laquelle',
    'La table sur … j’ai posé mon sac est cassée.',
    'la table',
    '« Table » est féminin singulier : « laquelle » après « sur ».',
  ),
  rel(
    'lesquelles',
    'Les montagnes derrière … le soleil se couche sont enneigées.',
    'les montagnes',
    '« Montagnes » est féminin pluriel : « lesquelles » après « derrière ».',
  ),
  rel(
    'auquel',
    'Le problème … je pense est grave.',
    'le problème',
    'On dit « penser à » et « problème » est masculin singulier : « à » + « lequel ».',
  ),
  rel(
    'auxquelles',
    'Les règles … il faut obéir sont simples.',
    'les règles',
    'On dit « obéir à » et « règles » est féminin pluriel : « à » + « lesquelles ».',
  ),
  rel(
    'lequel',
    'Le pont sous … passe la rivière date du Moyen Âge.',
    'le pont',
    '« Pont » est masculin singulier : « lequel » après « sous ».',
  ),
  rel(
    'laquelle',
    'La clé grâce à … j’ai ouvert la porte est perdue.',
    'la clé',
    '« Clé » est féminin singulier : « laquelle » après « grâce à ».',
  ),
];

// ───────────────────────── 5. Connecteurs logiques ─────────────────────────

export const RAPPORTS = ['cause', 'conséquence', 'opposition', 'addition', 'illustration'] as const;
export type Rapport = (typeof RAPPORTS)[number];
export const NOM_RAPPORT: Readonly<Record<Rapport, string>> = {
  cause: 'la cause',
  conséquence: 'la conséquence',
  opposition: 'l’opposition',
  addition: 'l’addition d’une idée',
  illustration: 'l’illustration par un exemple',
};
export const CONNECTEURS: Readonly<Record<Rapport, readonly string[]>> = {
  cause: ['car', 'en effet', 'parce que', 'puisque'],
  conséquence: ['donc', 'par conséquent', 'c’est pourquoi'],
  opposition: ['mais', 'cependant', 'pourtant', 'toutefois'],
  addition: ['de plus', 'en outre', 'par ailleurs'],
  illustration: ['par exemple', 'notamment', 'en particulier'],
};
export const rapportDe = (mot: string): Rapport => RAPPORTS.find((r) => CONNECTEURS[r].includes(mot)) ?? 'cause';

export interface Liaison {
  readonly phrase: string;
  readonly mot: string;
  readonly rapport: Rapport;
}
export const LIAISONS: readonly Liaison[] = [
  { phrase: 'Je prends mon écharpe, car il fait froid.', mot: 'car', rapport: 'cause' },
  { phrase: 'Le match est annulé ; en effet, le terrain est inondé.', mot: 'en effet', rapport: 'cause' },
  { phrase: 'Nous restons à la maison parce que la pluie tombe.', mot: 'parce que', rapport: 'cause' },
  { phrase: 'Il a beaucoup révisé ; il a donc réussi son contrôle.', mot: 'donc', rapport: 'conséquence' },
  { phrase: 'Le vélo est cassé ; par conséquent, nous irons à pied.', mot: 'par conséquent', rapport: 'conséquence' },
  {
    phrase: 'La pluie tombe depuis hier ; c’est pourquoi la rivière déborde.',
    mot: 'c’est pourquoi',
    rapport: 'conséquence',
  },
  { phrase: 'Il est fatigué, mais il continue de courir.', mot: 'mais', rapport: 'opposition' },
  { phrase: 'Le ciel est gris ; pourtant, il ne pleut pas.', mot: 'pourtant', rapport: 'opposition' },
  { phrase: 'Le film est long ; toutefois, il reste passionnant.', mot: 'toutefois', rapport: 'opposition' },
  { phrase: 'Ce parc est gratuit ; de plus, il est ouvert tous les jours.', mot: 'de plus', rapport: 'addition' },
  {
    phrase: 'Le musée propose des visites guidées ; en outre, il organise des ateliers.',
    mot: 'en outre',
    rapport: 'addition',
  },
  {
    phrase: 'Cette application aide à réviser ; par ailleurs, elle propose des jeux.',
    mot: 'par ailleurs',
    rapport: 'addition',
  },
  {
    phrase: 'Plusieurs sports se pratiquent en équipe, par exemple le football.',
    mot: 'par exemple',
    rapport: 'illustration',
  },
  { phrase: 'Certains animaux hibernent, notamment l’ours et la marmotte.', mot: 'notamment', rapport: 'illustration' },
  {
    phrase: 'Ce quartier compte beaucoup de commerces, en particulier des boulangeries.',
    mot: 'en particulier',
    rapport: 'illustration',
  },
];

/** Deux idées séparées par un point-virgule : le rapport logique est imposé par le sens. */
export interface Articulation {
  readonly avant: string;
  readonly apres: string;
}
export const ARTICULATIONS: Readonly<
  Record<'cause' | 'conséquence' | 'opposition' | 'addition', readonly Articulation[]>
> = {
  cause: [
    { avant: 'Nous annulons le pique-nique ;', apres: 'le ciel est noir de nuages.' },
    { avant: 'Je n’irai pas à la piscine ;', apres: 'j’ai un rhume.' },
    { avant: 'Le match est reporté ;', apres: 'le terrain est inondé.' },
    { avant: 'Ma sœur est contente ;', apres: 'elle a obtenu la meilleure note.' },
    { avant: 'Le bus est en retard ;', apres: 'la route est bloquée par un accident.' },
    { avant: 'Les oiseaux migrent vers le sud ;', apres: 'l’hiver approche.' },
  ],
  conséquence: [
    { avant: 'Il a oublié son vélo chez lui ;', apres: 'il rentrera à pied.' },
    { avant: 'La rivière a beaucoup gonflé ;', apres: 'le pont est fermé.' },
    { avant: 'Mon frère s’est entraîné chaque jour ;', apres: 'il a gagné la course.' },
    { avant: 'Le film commence dans cinq minutes ;', apres: 'nous devons nous dépêcher.' },
    { avant: 'Les élèves ont bien révisé ;', apres: 'le contrôle s’est bien passé.' },
    { avant: 'Il fait très chaud ;', apres: 'nous restons à l’ombre.' },
  ],
  opposition: [
    { avant: 'Le ciel est couvert ;', apres: 'il ne pleut pas.' },
    { avant: 'Ce livre est très long ;', apres: 'je le lis d’une traite.' },
    { avant: 'Il est fatigué ;', apres: 'il continue de courir.' },
    { avant: 'Le sac est lourd ;', apres: 'elle le porte sans se plaindre.' },
    { avant: 'Le test est difficile ;', apres: 'tous les élèves ont réussi.' },
    { avant: 'Il a beaucoup neigé ;', apres: 'la route reste dégagée.' },
  ],
  addition: [
    { avant: 'Ce parc est très grand ;', apres: 'il est gratuit.' },
    { avant: 'Le musée est ouvert le dimanche ;', apres: 'il propose des ateliers pour les enfants.' },
    { avant: 'Ce vélo est léger ;', apres: 'il est équipé de freins performants.' },
    { avant: 'La bibliothèque prête des romans ;', apres: 'elle prête des jeux de société.' },
    { avant: 'Cette plage est propre ;', apres: 'elle est surveillée en été.' },
    { avant: 'Mon voisin joue du piano ;', apres: 'il compose ses propres morceaux.' },
  ],
};
/** Connecteurs acceptés dans un trou placé après un point-virgule, devant une proposition complète. */
export const ACCEPTES_TROU: Readonly<Record<'cause' | 'conséquence' | 'opposition' | 'addition', readonly string[]>> = {
  cause: ['car', 'en effet'],
  conséquence: ['donc', 'par conséquent', 'c’est pourquoi', 'ainsi', 'alors'],
  opposition: ['pourtant', 'cependant', 'toutefois', 'néanmoins', 'mais'],
  addition: ['de plus', 'en outre', 'par ailleurs', 'de surcroît'],
};
