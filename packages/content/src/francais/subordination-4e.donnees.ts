/**
 * Données du chapitre « La subordination » (4e) : faits cités et phrases écrites pour l'exercice.
 * Chaque fait porte l'identifiant de sa source (registre `sources.ts`) et sa citation exacte. Aucun prénom.
 */
import type { Sens } from '../types.ts';
import type { Fait } from './phrases.donnees.ts';

const fait =
  (source: string) =>
  (id: string, citation: string): Fait => ({ id, source, citation });
const prog = fait('francais-cycle4-2026');
const gram = fait('eduscol-grammaire-francais');

export const FAITS_SUBORDINATION_4E: readonly Fait[] = [
  prog(
    'subordination-programme',
    'Comprendre la relation de subordination en analysant les liens entre proposition principale et proposition subordonnée.',
  ),
  prog('imbrication-programme', 'Analyser l’enchainement et l’imbrication des propositions subordonnées.'),
  prog(
    'fonctions-sub-programme',
    'Comprendre les fonctions grammaticales des propositions subordonnées relatives et conjonctives.',
  ),
  prog(
    'interrogative-programme',
    'Identifier la proposition subordonnée interrogative indirecte dans le cadre d’une interrogation totale ou partielle.',
  ),
  prog('point-virgule-programme', 'Employer à bon escient le point-virgule.'),

  // Principale et subordonnée.
  gram(
    'subordonnee-definition',
    'Une proposition subordonnée se définit comme une proposition incluse dans une autre proposition, dite « principale » et dépendant de celle-ci',
  ),
  gram(
    'subordonnant',
    'En français, la subordination requiert généralement la présence d’un mot subordonnant (conjonction de subordination ou pronom relatif)',
  ),
  gram('subordonnee-inclut', 'la proposition subordonnée inclut le mot subordonnant'),
  fait('academie-f4-proposition')(
    'proposition-academie',
    'ou d’une proposition principale dont dépendent d’autres propositions appelées subordonnées',
  ),
  gram(
    'conjonctions-histoire',
    'Le latin, qui privilégiait l’hypotaxe à la parataxe, c’est-à-dire la subordination à la juxtaposition, faisait un très grand usage des conjonctions de subordination.',
  ),

  // Relatives.
  gram(
    'relative-pronom',
    'Les propositions subordonnées relatives présentent cette particularité d’être introduites par un pronom relatif.',
  ),
  gram('antecedent', 'les pronoms relatifs renvoient à un nom, un GN ou un autre pronom appelé « antécédent »'),
  fait('cnrtl-f4-relative')(
    'relative-tlfi',
    'Tout groupe centré autour d’un verbe à un mode personnel et introduit par un pronom relatif (simple, composé) ou par un adverbe relatif (où, dont)',
  ),
  gram(
    'proverbe-relative',
    'dans le proverbe Qui veut voyager loin ménage sa monture, la proposition subordonnée relative substantive qui veut voyager loin est de fonction sujet de ménage',
  ),

  // Conjonctive.
  gram('conjonctive', 'La proposition subordonnée conjonctive est introduite par la conjonction de subordination que.'),
  gram(
    'completive-gn',
    'sont équivalentes à des groupes nominaux (Je souhaite qu’elle réussisse = Je souhaite sa réussite).',
  ),
  gram(
    'que-relatif',
    'dans les propositions subordonnées relatives, le mot subordonnant joue non seulement un rôle d’outil de subordination mais aussi un autre rôle, pronominal.',
  ),
  gram(
    'que-histoire',
    'quia, initialement conjonction de subordination de cause (« parce que »), qui a évolué en qui puis en que',
  ),

  // Interrogation indirecte.
  gram(
    'indirecte',
    'L’interrogation indirecte est une construction interrogative en proposition subordonnée, qui n’est jamais marquée ni par un point d’interrogation ni par l’inversion du sujet.',
  ),
  gram(
    'totale',
    'La proposition subordonnée interrogative totale est introduite par la conjonction de subordination si.',
  ),
  gram(
    'partielle',
    'La proposition subordonnée interrogative partielle est une interrogation indirecte, puisqu’il s’agit d’une subordonnée, et qui porte non pas sur l’ensemble de la phrase (comme dans le cas de l’interrogation totale) mais sur un de ses constituants.',
  ),
  gram('partielle-mots', 'un adverbe interrogatif : où, quand, pourquoi, comment, etc.'),
  gram(
    'si-hypothese',
    'on ne confondra pas la valeur hypothétique de la conjonction si (Si tu viens, je serai heureux) avec son emploi en proposition subordonnée interrogative totale (Je te demande si elle viendra)',
  ),
  gram('si-histoire', 'Le français a remplacé les conjonctions de subordination latines par si (du latin si)'),

  // Point-virgule.
  fait('academie-f4-point')(
    'point-virgule',
    'Le point-virgule (;), séparant des propositions unies par une idée logique, ou les parties d’une proposition lorsqu’elles sont d’une certaine étendue ou comportent déjà des virgules.',
  ),
  gram(
    'juxtaposition',
    'Le terme « juxtaposition » est utilisé lorsque les propositions indépendantes ne sont pas reliées par une conjonction de coordination, mais par une virgule, un point-virgule ou par les deux points (:).',
  ),
];

export const faitSubordination4e = (id: string): Fait => {
  const f = FAITS_SUBORDINATION_4E.find((x) => x.id === id);
  if (!f) throw new Error(`fait inconnu : ${id}`);
  return f;
};

export const faitsSubordination4e = (...ids: readonly string[]): Fait[] => ids.map(faitSubordination4e);

const sens = (type: Sens['type'], text: string, f: string): Sens => {
  const { source, citation } = faitSubordination4e(f);
  return { type, text, source, citation };
};

export const SENS_SUBORDINATION_4E = {
  principale: [
    sens(
      'histoire',
      'Le latin faisait un très grand usage des conjonctions de subordination.',
      'conjonctions-histoire',
    ),
  ],
  relative: [
    sens(
      'savais-tu',
      'Le proverbe « Qui veut voyager loin ménage sa monture » commence par une relative.',
      'proverbe-relative',
    ),
  ],
  conjonctive: [
    sens('histoire', 'Notre « que » vient de loin : un mot latin qui voulait dire « parce que ».', 'que-histoire'),
  ],
  interrogative: [sens('histoire', 'Le « si » des questions indirectes vient du mot latin « si ».', 'si-histoire')],
  pointVirgule: [
    sens(
      'usage',
      'Dans tes textes, le point-virgule unit des propositions liées par une idée logique.',
      'point-virgule',
    ),
  ],
} as const;

// ───────────────────────── 1. Principale et subordonnée ─────────────────────────

/** Phrase à une subordonnée facultative : sans elle, la principale reste complète. */
export interface Complexe {
  readonly phrase: string;
  readonly principale: string;
  readonly subordonnee: string;
  /** Mot (ou locution) qui introduit la subordonnée. */
  readonly mot: string;
  /** Groupe sans verbe conjugué, pris dans la phrase (distracteur). */
  readonly groupe: string;
}
const cp = (phrase: string, principale: string, subordonnee: string, mot: string, groupe: string): Complexe => ({
  phrase,
  principale,
  subordonnee,
  mot,
  groupe,
});
/** La subordonnée termine la phrase. */
export const SUBORDONNEE_APRES: readonly Complexe[] = [
  cp(
    'Les élèves sortent dans la cour quand la cloche sonne.',
    'Les élèves sortent dans la cour',
    'quand la cloche sonne',
    'quand',
    'dans la cour',
  ),
  cp(
    'Le chat dort sur le toit parce que les tuiles sont chaudes.',
    'Le chat dort sur le toit',
    'parce que les tuiles sont chaudes',
    'parce que',
    'sur le toit',
  ),
  cp(
    'Nous rangeons le matériel avant que la nuit tombe.',
    'Nous rangeons le matériel',
    'avant que la nuit tombe',
    'avant que',
    'le matériel',
  ),
  cp(
    'Mon oncle arrose ses tomates puisque la pluie manque.',
    'Mon oncle arrose ses tomates',
    'puisque la pluie manque',
    'puisque',
    'ses tomates',
  ),
  cp(
    'La gardienne ferme la grille dès que les visiteurs partent.',
    'La gardienne ferme la grille',
    'dès que les visiteurs partent',
    'dès que',
    'la grille',
  ),
  cp(
    'Les marins restent au port pendant que la tempête gronde.',
    'Les marins restent au port',
    'pendant que la tempête gronde',
    'pendant que',
    'au port',
  ),
  cp(
    'Le public se tait lorsque le rideau se lève.',
    'Le public se tait',
    'lorsque le rideau se lève',
    'lorsque',
    'le rideau',
  ),
  cp(
    'Ma voisine prend son parapluie parce que le ciel se couvre.',
    'Ma voisine prend son parapluie',
    'parce que le ciel se couvre',
    'parce que',
    'son parapluie',
  ),
];
/** La subordonnée ouvre la phrase. */
export const SUBORDONNEE_AVANT: readonly Complexe[] = [
  cp(
    'Quand le train arrive, les voyageurs se lèvent.',
    'les voyageurs se lèvent',
    'Quand le train arrive',
    'Quand',
    'les voyageurs',
  ),
  cp(
    'Comme la salle est pleine, le gardien ferme la porte.',
    'le gardien ferme la porte',
    'Comme la salle est pleine',
    'Comme',
    'la porte',
  ),
  cp(
    'Lorsque la neige tombe, le village devient silencieux.',
    'le village devient silencieux',
    'Lorsque la neige tombe',
    'Lorsque',
    'le village',
  ),
  cp(
    'Puisque le vent se calme, nous sortons la barque.',
    'nous sortons la barque',
    'Puisque le vent se calme',
    'Puisque',
    'la barque',
  ),
  cp(
    'Dès que le four est chaud, mon frère enfourne la tarte.',
    'mon frère enfourne la tarte',
    'Dès que le four est chaud',
    'Dès que',
    'la tarte',
  ),
  cp(
    'Pendant que le film commence, la salle reste sombre.',
    'la salle reste sombre',
    'Pendant que le film commence',
    'Pendant que',
    'la salle',
  ),
  cp(
    'Si le temps le permet, la classe visitera le port.',
    'la classe visitera le port',
    'Si le temps le permet',
    'Si',
    'le port',
  ),
  cp(
    'Après que l’orage est passé, les oiseaux reviennent au jardin.',
    'les oiseaux reviennent au jardin',
    'Après que l’orage est passé',
    'Après que',
    'au jardin',
  ),
];
/** La subordonnée coupe la principale en deux. */
export const SUBORDONNEE_INSEREE: readonly Complexe[] = [
  cp('Le chien qui garde la ferme aboie.', 'Le chien aboie', 'qui garde la ferme', 'qui', 'la ferme'),
  cp('La lettre que tu attends arrivera demain.', 'La lettre arrivera demain', 'que tu attends', 'que', 'demain'),
  cp('Le pont où nous passons tremble un peu.', 'Le pont tremble un peu', 'où nous passons', 'où', 'un peu'),
  cp(
    'Les fruits que mon oncle cueille sentent bon.',
    'Les fruits sentent bon',
    'que mon oncle cueille',
    'que',
    'mon oncle',
  ),
  cp(
    'Le peintre dont on parle expose à la mairie.',
    'Le peintre expose à la mairie',
    'dont on parle',
    'dont',
    'à la mairie',
  ),
  cp(
    'Mon voisin, quand il jardine, chante très fort.',
    'Mon voisin chante très fort',
    'quand il jardine',
    'quand',
    'très fort',
  ),
  cp(
    'La rivière, après qu’il a plu, déborde sur le chemin.',
    'La rivière déborde sur le chemin',
    'après qu’il a plu',
    'après qu’',
    'sur le chemin',
  ),
  cp(
    'Les élèves qui chantent répètent au gymnase.',
    'Les élèves répètent au gymnase',
    'qui chantent',
    'qui',
    'au gymnase',
  ),
];

/** Deux subordonnées : la seconde, une relative, dépend de la principale ou de l’autre subordonnée. */
export interface Imbriquee {
  readonly phrase: string;
  /** Verbe conjugué de la principale. */
  readonly verbe: string;
  readonly premiere: string;
  readonly seconde: string;
  readonly dependDe: 'la principale' | 'l’autre subordonnée';
  /** Groupe nominal que la seconde complète. */
  readonly appui: readonly [string, string];
}
const im = (
  [phrase, verbe]: readonly [string, string],
  premiere: string,
  seconde: string,
  dependDe: Imbriquee['dependDe'],
  appui: Imbriquee['appui'],
): Imbriquee => ({ phrase, verbe, premiere, seconde, dependDe, appui });
export const IMBRIQUEES: readonly Imbriquee[] = [
  im(
    ['Je rentre quand le magasin qui vend des vélos ferme.', 'rentre'],
    'quand le magasin ferme',
    'qui vend des vélos',
    'l’autre subordonnée',
    ['le magasin', 'magasin'],
  ),
  im(
    ['Le chien aboie parce que le facteur que nous connaissons approche.', 'aboie'],
    'parce que le facteur approche',
    'que nous connaissons',
    'l’autre subordonnée',
    ['le facteur', 'facteur'],
  ),
  im(
    ['La classe applaudit lorsque l’acteur dont elle parlait salue.', 'applaudit'],
    'lorsque l’acteur salue',
    'dont elle parlait',
    'l’autre subordonnée',
    ['l’acteur', 'acteur'],
  ),
  im(
    ['Lorsque le vent tombe, les enfants lancent un cerf-volant qui brille.', 'lancent'],
    'Lorsque le vent tombe',
    'qui brille',
    'la principale',
    ['un cerf-volant', 'cerf-volant'],
  ),
  im(
    ['Quand il neige, nous jouons dans la cour où le sol glisse.', 'jouons'],
    'Quand il neige',
    'où le sol glisse',
    'la principale',
    ['la cour', 'cour'],
  ),
  im(
    ['Puisque tu insistes, je lirai le roman que tu préfères.', 'lirai'],
    'Puisque tu insistes',
    'que tu préfères',
    'la principale',
    ['le roman', 'roman'],
  ),
  im(
    ['Dès que le jour se lève, le pêcheur rejoint le bateau qui l’attend.', 'rejoint'],
    'Dès que le jour se lève',
    'qui l’attend',
    'la principale',
    ['le bateau', 'bateau'],
  ),
  im(
    ['Elle sourit parce que le jardin où elle travaille fleurit.', 'sourit'],
    'parce que le jardin fleurit',
    'où elle travaille',
    'l’autre subordonnée',
    ['le jardin', 'jardin'],
  ),
];

// ───────────────────────── 2. Subordonnée relative ─────────────────────────

export interface Relative {
  readonly phrase: string;
  readonly relative: string;
  readonly pronom: string;
  /** Antécédent attendu en premier, puis les écritures aussi justes. */
  readonly antecedent: readonly [string, ...string[]];
  /** Autres noms ou groupes de la phrase (distracteurs). */
  readonly autres: readonly [string, string, string];
}
const rel = (
  phrase: string,
  relative: string,
  pronom: string,
  antecedent: Relative['antecedent'],
  autres: Relative['autres'],
): Relative => ({ phrase, relative, pronom, antecedent, autres });
/** L’antécédent précède juste le pronom relatif. */
export const RELATIVES: readonly Relative[] = [
  rel(
    'Mon oncle répare dans son atelier le vélo qui grince au démarrage.',
    'qui grince au démarrage',
    'qui',
    ['le vélo', 'vélo'],
    ['Mon oncle', 'son atelier', 'démarrage'],
  ),
  rel(
    'La classe visite en autocar un musée que le guide présente avec soin.',
    'que le guide présente avec soin',
    'que',
    ['un musée', 'musée'],
    ['La classe', 'autocar', 'le guide'],
  ),
  rel(
    'Ce matin, nous longeons la rivière où les pêcheurs s’installent.',
    'où les pêcheurs s’installent',
    'où',
    ['la rivière', 'rivière'],
    ['Ce matin', 'nous', 'les pêcheurs'],
  ),
  rel(
    'Au salon, ma tante lit un roman dont la fin surprend.',
    'dont la fin surprend',
    'dont',
    ['un roman', 'roman'],
    ['Au salon', 'ma tante', 'la fin'],
  ),
  rel(
    'Pour la fête, le boulanger prépare des pains qui sentent la noisette.',
    'qui sentent la noisette',
    'qui',
    ['des pains', 'pains'],
    ['la fête', 'le boulanger', 'la noisette'],
  ),
  rel(
    'Depuis la fenêtre, les enfants observent le nid que les merles ont construit.',
    'que les merles ont construit',
    'que',
    ['le nid', 'nid'],
    ['la fenêtre', 'les enfants', 'les merles'],
  ),
  rel(
    'Après un long voyage, le marin retrouve la ville où il a grandi.',
    'où il a grandi',
    'où',
    ['la ville', 'ville'],
    ['un long voyage', 'le marin', 'il'],
  ),
  rel(
    'En réunion, la directrice annonce une sortie dont les élèves rêvaient.',
    'dont les élèves rêvaient',
    'dont',
    ['une sortie', 'sortie'],
    ['réunion', 'la directrice', 'les élèves'],
  ),
];
/** L’antécédent est éloigné du pronom : l’accord ou le sens le désigne. */
export const RELATIVES_ELOIGNEES: readonly Relative[] = [
  rel(
    'Les roues du vélo, qui sont crevées, attendent une réparation.',
    'qui sont crevées',
    'qui',
    ['les roues', 'roues', 'les roues du vélo'],
    ['vélo', 'réparation', 'attendent'],
  ),
  rel(
    'La porte des vestiaires, qui est ouverte, claque sans cesse.',
    'qui est ouverte',
    'qui',
    ['la porte', 'porte', 'la porte des vestiaires'],
    ['vestiaires', 'cesse', 'claque'],
  ),
  rel(
    'Les branches du pommier, qui plient sous les fruits, touchent le mur.',
    'qui plient sous les fruits',
    'qui',
    ['les branches', 'branches', 'les branches du pommier'],
    ['pommier', 'fruits', 'mur'],
  ),
  rel(
    'Le toit des maisons, qui a été refait, brille au soleil.',
    'qui a été refait',
    'qui',
    ['le toit', 'toit', 'le toit des maisons'],
    ['maisons', 'soleil', 'brille'],
  ),
  rel(
    'La couverture des livres, qui est déchirée, doit être recollée.',
    'qui est déchirée',
    'qui',
    ['la couverture', 'couverture', 'la couverture des livres'],
    ['livres', 'recollée', 'doit'],
  ),
  rel(
    'Les marches de la tour, qui sont usées, glissent par temps humide.',
    'qui sont usées',
    'qui',
    ['les marches', 'marches', 'les marches de la tour'],
    ['tour', 'temps', 'glissent'],
  ),
  rel(
    'Le chant des oiseaux, qui est puissant, réveille tout le camping.',
    'qui est puissant',
    'qui',
    ['le chant', 'chant', 'le chant des oiseaux'],
    ['oiseaux', 'camping', 'réveille'],
  ),
  rel(
    'Les pages du cahier, qui sont tachées, sèchent près du radiateur.',
    'qui sont tachées',
    'qui',
    ['les pages', 'pages', 'les pages du cahier'],
    ['cahier', 'radiateur', 'sèchent'],
  ),
];

// ───────────────────────── 3. Subordonnée conjonctive ─────────────────────────

export interface Conjonctive {
  readonly phrase: string;
  readonly conjonctive: string;
  /** Verbe de la principale. */
  readonly verbe: string;
  readonly sujet: string;
}
const cj = (phrase: string, conjonctive: string, verbe: string, sujet: string): Conjonctive => ({
  phrase,
  conjonctive,
  verbe,
  sujet,
});
export const CONJONCTIVES: readonly Conjonctive[] = [
  cj('Le gardien pense que la porte est fermée.', 'que la porte est fermée', 'pense', 'Le gardien'),
  cj('Nous espérons que le beau temps reviendra.', 'que le beau temps reviendra', 'espérons', 'Nous'),
  cj('La directrice annonce que la fête aura lieu.', 'que la fête aura lieu', 'annonce', 'La directrice'),
  cj('Ma tante sait que son voisin adore les fleurs.', 'que son voisin adore les fleurs', 'sait', 'Ma tante'),
  cj('Le public croit que le magicien disparaît.', 'que le magicien disparaît', 'croit', 'Le public'),
  cj('Les élèves remarquent que la rivière monte.', 'que la rivière monte', 'remarquent', 'Les élèves'),
  cj('Mon oncle affirme que ce gâteau est réussi.', 'que ce gâteau est réussi', 'affirme', 'Mon oncle'),
  cj('Le marin voit que les nuages approchent.', 'que les nuages approchent', 'voit', 'Le marin'),
];
/** Une relative avec « que » et une conjonctive dans la même phrase. */
export const CONJONCTIVES_PIEGES: readonly (Conjonctive & { readonly relative: string })[] = [
  {
    ...cj('Le livre que tu lis prouve que tu es curieux.', 'que tu es curieux', 'prouve', 'Le livre'),
    relative: 'que tu lis',
  },
  {
    ...cj('Le voisin que nous saluons dit que le marché ouvre.', 'que le marché ouvre', 'dit', 'Le voisin'),
    relative: 'que nous saluons',
  },
  {
    ...cj('La carte que tu déplies montre que le port est loin.', 'que le port est loin', 'montre', 'La carte'),
    relative: 'que tu déplies',
  },
  {
    ...cj('Je crois que le chien que tu promènes boite.', 'que le chien que tu promènes boite', 'crois', 'Je'),
    relative: 'que tu promènes',
  },
  {
    ...cj(
      'Le message que le guide envoie confirme que la visite commence.',
      'que la visite commence',
      'confirme',
      'Le message',
    ),
    relative: 'que le guide envoie',
  },
  {
    ...cj(
      'Nous savons que la tarte que tu prépares sera bonne.',
      'que la tarte que tu prépares sera bonne',
      'savons',
      'Nous',
    ),
    relative: 'que tu prépares',
  },
  {
    ...cj('La lettre que ma sœur reçoit annonce que le colis arrive.', 'que le colis arrive', 'annonce', 'La lettre'),
    relative: 'que ma sœur reçoit',
  },
];

export type RoleQue = 'conjonction de subordination' | 'pronom relatif';
export interface PhraseQue {
  readonly phrase: string;
  readonly role: RoleQue;
  /** Mot placé juste avant « que ». */
  readonly avant: string;
}
const pq = (role: RoleQue, phrase: string, avant: string): PhraseQue => ({ role, phrase, avant });
/** Un seul « que » par phrase. */
export const PHRASES_QUE: readonly PhraseQue[] = [
  pq('conjonction de subordination', 'Je pense que le train sera à l’heure.', 'pense'),
  pq('conjonction de subordination', 'Le médecin affirme que le repos suffit.', 'affirme'),
  pq('conjonction de subordination', 'Nous voyons que la mer se retire.', 'voyons'),
  pq('conjonction de subordination', 'Le facteur répond que le colis est parti.', 'répond'),
  pq('conjonction de subordination', 'La classe apprend que le spectacle est maintenu.', 'apprend'),
  pq('conjonction de subordination', 'Mon frère jure que le placard est vide.', 'jure'),
  pq('pronom relatif', 'Le train que nous prenons est à l’heure.', 'train'),
  pq('pronom relatif', 'La soupe que ma tante prépare sent bon.', 'soupe'),
  pq('pronom relatif', 'Le colis que le facteur dépose est lourd.', 'colis'),
  pq('pronom relatif', 'Les chansons que la chorale répète sont anciennes.', 'chansons'),
  pq('pronom relatif', 'Le dessin que tu montres me plaît.', 'dessin'),
  pq('pronom relatif', 'La maison que nous visitons possède une tour.', 'maison'),
];
/** Phrases où « que » n’introduit ni relative ni subordonnée conjonctive (distracteurs). */
export const AUTRES_QUE: readonly (readonly [string, string])[] = [
  ['Mon vélo est plus léger que le tien.', 'Ici, « que » introduit une comparaison après « plus léger ».'],
  ['Il ne reste que deux places.', 'Ici, « ne… que » veut dire « seulement ».'],
  ['Que fais-tu ce soir ?', 'Ici, « Que » pose une question directe.'],
  ['Que ce paysage est beau !', 'Ici, « Que » renforce une exclamation.'],
];

// ───────────────────────── 4. Interrogative indirecte ─────────────────────────

export type Portee = 'totale' | 'partielle';
export interface Indirecte {
  readonly phrase: string;
  readonly subordonnee: string;
  /** Mot ou groupe qui introduit la subordonnée. */
  readonly mot: string;
  readonly portee: Portee;
  /** La question directe correspondante. */
  readonly directe: string;
}
const ind = (portee: Portee, phrase: string, subordonnee: string, mot: string, directe: string): Indirecte => ({
  portee,
  phrase,
  subordonnee,
  mot,
  directe,
});
export const INDIRECTES: readonly Indirecte[] = [
  ind(
    'totale',
    'Je me demande si le musée ouvre le lundi.',
    'si le musée ouvre le lundi',
    'si',
    'Le musée ouvre-t-il le lundi ?',
  ),
  ind(
    'totale',
    'Le guide veut savoir si le groupe est complet.',
    'si le groupe est complet',
    'si',
    'Le groupe est-il complet ?',
  ),
  ind('totale', 'Nous ignorons si le pont est ouvert.', 'si le pont est ouvert', 'si', 'Le pont est-il ouvert ?'),
  ind(
    'totale',
    'La gardienne demande si la salle est libre.',
    'si la salle est libre',
    'si',
    'La salle est-elle libre ?',
  ),
  ind(
    'partielle',
    'Je me demande où mon oncle range ses outils.',
    'où mon oncle range ses outils',
    'où',
    'Où mon oncle range-t-il ses outils ?',
  ),
  ind(
    'partielle',
    'Le voyageur demande quand le bateau partira.',
    'quand le bateau partira',
    'quand',
    'Quand le bateau partira-t-il ?',
  ),
  ind(
    'partielle',
    'Nous cherchons comment la machine fonctionne.',
    'comment la machine fonctionne',
    'comment',
    'Comment la machine fonctionne-t-elle ?',
  ),
  ind(
    'partielle',
    'La classe ignore pourquoi le spectacle est annulé.',
    'pourquoi le spectacle est annulé',
    'pourquoi',
    'Pourquoi le spectacle est-il annulé ?',
  ),
  ind(
    'partielle',
    'Le gardien demande qui a laissé la porte ouverte.',
    'qui a laissé la porte ouverte',
    'qui',
    'Qui a laissé la porte ouverte ?',
  ),
  ind(
    'partielle',
    'Je ne sais pas quel chemin le facteur prend.',
    'quel chemin le facteur prend',
    'quel',
    'Quel chemin le facteur prend-il ?',
  ),
];
/** « si » d’hypothèse : une condition, pas une question. */
export const HYPOTHESES: readonly { readonly phrase: string; readonly subordonnee: string }[] = [
  { phrase: 'Si le musée ouvre, nous entrerons.', subordonnee: 'Si le musée ouvre' },
  { phrase: 'Le groupe partira si le guide arrive.', subordonnee: 'si le guide arrive' },
  { phrase: 'Si la salle est libre, la chorale répétera.', subordonnee: 'Si la salle est libre' },
  { phrase: 'Nous passerons si le pont est ouvert.', subordonnee: 'si le pont est ouvert' },
  { phrase: 'Si la pluie cesse, le match reprendra.', subordonnee: 'Si la pluie cesse' },
  { phrase: 'Le bateau sortira si le vent se calme.', subordonnee: 'si le vent se calme' },
];
export const DIRECTES: readonly string[] = [
  'Le musée ouvre-t-il le lundi ?',
  'Où ranges-tu tes outils ?',
  'Quand partira le bateau ?',
  'La salle est-elle libre ?',
  'Pourquoi pars-tu si tôt ?',
  'Comment fonctionne cette machine ?',
];

/** Passage de la question directe à la subordonnée, après « Je te demande ». */
export interface Passage {
  readonly directe: string;
  readonly fin: string;
  readonly portee: Portee;
  /** La même fin avec l’ordre de la question directe : fautive. */
  readonly inversee: string;
}
const pa = (portee: Portee, directe: string, fin: string, inversee: string): Passage => ({
  portee,
  directe,
  fin,
  inversee,
});
export const PASSAGES: readonly Passage[] = [
  pa('totale', 'Viens-tu au cinéma ?', 'si tu viens au cinéma', 'si viens-tu au cinéma'),
  pa('totale', 'As-tu fini ton exposé ?', 'si tu as fini ton exposé', 'si as-tu fini ton exposé'),
  pa('totale', 'Le magasin est-il ouvert ?', 'si le magasin est ouvert', 'si le magasin est-il ouvert'),
  pa('totale', 'Connais-tu la réponse ?', 'si tu connais la réponse', 'si connais-tu la réponse'),
  pa('partielle', 'Où ranges-tu ton vélo ?', 'où tu ranges ton vélo', 'où ranges-tu ton vélo'),
  pa('partielle', 'Pourquoi pars-tu si tôt ?', 'pourquoi tu pars si tôt', 'pourquoi pars-tu si tôt'),
  pa(
    'partielle',
    'Comment prépares-tu cette sauce ?',
    'comment tu prépares cette sauce',
    'comment prépares-tu cette sauce',
  ),
  pa('partielle', 'Quel livre lis-tu ?', 'quel livre tu lis', 'quel livre lis-tu'),
  pa('partielle', 'Quand reviens-tu ?', 'quand tu reviens', 'quand reviens-tu'),
];

// ───────────────────────── 5. Point-virgule ─────────────────────────

/** Deux propositions liées : le point-virgule se place entre elles. */
export interface Liees {
  readonly a: string;
  readonly b: string;
}
const li = (a: string, b: string): Liees => ({ a, b });
export const LIEES: readonly Liees[] = [
  li('La pluie redouble', 'les joueurs rentrent au vestiaire'),
  li('Le marché s’anime à l’aube', 'la place redevient calme le soir'),
  li('Mon frère adore la mer', 'ma sœur préfère la montagne'),
  li('La batterie est vide', 'le téléphone s’éteint'),
  li('Les uns montent la tente', 'les autres allument le réchaud'),
  li('Le soleil baisse', 'les ombres s’allongent'),
  li('La bibliothèque ferme tôt', 'nous reviendrons demain'),
  li('Le gardien siffle', 'la partie s’arrête'),
];
/** Parties d’une proposition qui contiennent déjà des virgules. */
export interface Enumeration {
  readonly debut: string;
  readonly premiere: string;
  readonly seconde: string;
}
const en = (debut: string, premiere: string, seconde: string): Enumeration => ({ debut, premiere, seconde });
export const ENUMERATIONS: readonly Enumeration[] = [
  en('Au menu, il y a', 'une soupe, servie chaude', 'une tarte, encore tiède'),
  en('Le club accueille', 'les petits, de six à huit ans', 'les grands, de neuf à onze ans'),
  en('Nous emportons', 'une tente, légère et solide', 'deux sacs, déjà remplis'),
  en('Le musée expose', 'des vases, venus de Grèce', 'des masques, taillés dans le bois'),
  en('La vitrine montre', 'un violon, au vernis sombre', 'une flûte, aux clés brillantes'),
  en('Le jardin compte', 'un pommier, planté au fond', 'trois rosiers, près de la porte'),
  en('La boîte contient', 'des clous, longs et fins', 'des vis, courtes et larges'),
  en('Le guide présente', 'une tour, haute et ronde', 'un pont, étroit et ancien'),
];
/** Emplois fautifs : le point-virgule coupe des mots qui vont ensemble. */
export const FAUTIFS: readonly (readonly [string, string])[] = [
  ['Le ; gardien ferme la grille.', 'Ici, il sépare un déterminant de son nom.'],
  ['Les joueurs ; rentrent au vestiaire.', 'Ici, il sépare un sujet de son verbe.'],
  ['La classe prépare ; un spectacle.', 'Ici, il sépare un verbe de son complément d’objet.'],
  ['Le marché ferme parce ; que la nuit tombe.', 'Ici, il coupe la conjonction « parce que ».'],
  ['Ma sœur porte une robe ; bleue.', 'Ici, il sépare un nom de son adjectif.'],
  ['Le chien de ; mon voisin aboie.', 'Ici, il coupe un complément du nom.'],
  ['Nous partons dans ; la soirée.', 'Ici, il sépare une préposition de son groupe.'],
  ['Le train qui ; arrive est complet.', 'Ici, il sépare un pronom relatif de son verbe.'],
];
