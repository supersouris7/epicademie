/**
 * Données du chapitre « Fonctions » (4e) : faits cités et phrases écrites pour l'exercice.
 * Chaque fait porte l'identifiant de sa source (registre `sources.ts`) et sa citation exacte. Aucun prénom.
 */
import type { Sens } from '../types.ts';
import type { Fait } from './phrases.donnees.ts';

const fait =
  (source: string) =>
  (id: string, citation: string): Fait => ({ id, source, citation });
const prog = fait('francais-cycle4-2026');
const gram = fait('eduscol-grammaire-francais');

export const FAITS_FONCTIONS_4E: readonly Fait[] = [
  prog('fonctions-sub-programme', 'Identifier les fonctions des propositions subordonnées conjonctives et relatives.'),
  prog(
    'cc-programme',
    'Identifier les fonctions de complément circonstanciel d’opposition, de condition et la fonction apposition.',
  ),
  prog(
    'gn-programme',
    'Approfondir l’analyse de la structure du groupe nominal étendu et de ses différentes fonctions grammaticales.',
  ),
  prog(
    'mots-programme',
    'Identifier et nommer les conjonctions de subordination et pronoms relatifs, sans chercher l’exhaustivité.',
  ),

  // Fonctions des subordonnées.
  gram('conj-sujet', 'Sujet : Qu’elle n’ait pas compris me surprend.'),
  gram('conj-attribut', 'Attribut du sujet : Mon souhait est que vous réussissiez.'),
  gram('conj-cod', 'COD : Je crois que vous avez raison.'),
  gram('conj-cdn', 'Complément du nom : La crainte qu’elle parte m’envahit.'),
  gram('conj-apposition', 'Apposition : Je ne souhaite qu’une chose : que vous réussissiez.'),
  gram(
    'rel-fonctions',
    'Les deux principales fonctions des propositions subordonnées relatives adjectives sont la fonction épithète et la fonction apposition.',
  ),
  gram('rel-virgules', 'en raison des virgules qui encadrent la relative et lui donnent la fonction d’apposition'),
  gram('circ-fonction', 'Elles ont toujours, comme l’indique leur nom, la fonction complément circonstanciel.'),
  gram(
    'latin-fonctions',
    'Les propositions introduites par quod pouvaient être sujet, attribut du sujet ou apposées à un pronom neutre.',
  ),

  // Opposition et condition.
  fait('academie-f4-condition')(
    'condition',
    'Complément circonstanciel de condition, qui présente une hypothèse, une éventualité dont la réalisation est indispensable pour que s’accomplisse l’action exprimée par le verbe de la proposition.',
  ),
  fait('academie-f4-condition')(
    'condition-sans-si',
    'Dans les phrases : « Avec du travail, il réussirait », « Sans l’amitié, la vie ne serait rien », « avec du travail », « sans l’amitié », sont des compléments circonstanciels de condition.',
  ),
  fait('academie-f4-concession')(
    'concession',
    'Mention d’une circonstance qui représente un obstacle ou une opposition à l’action principale, mais qui ne l’empêche pas de s’accomplir.',
  ),
  fait('academie-f4-alors')('alors-que', 'Marque l’opposition. Tandis que, au lieu que.'),
  gram('concession-mots', 'même si, bien que, quoique, alors que, tandis que'),
  gram('hypothese-mots', 'si, au cas où, à condition que, pourvu que, à moins que, etc.'),
  gram('concession-gn', 'malgré la pluie dans Le facteur distribue le courrier malgré la pluie.'),
  gram(
    'si-interrogatif',
    'on ne confondra pas la valeur hypothétique de la conjonction si (Si tu viens, je serai heureux) avec son emploi en proposition subordonnée interrogative totale (Je te demande si elle viendra)',
  ),
  gram(
    'locutions-histoire',
    'leur préférant généralement des conjonctions majoritairement composées d’un premier mot et de la conjonction que (par exemple : bien que)',
  ),

  // Apposition.
  gram(
    'apposition-definition',
    'Un constituant de fonction apposition (ou apposé) n’est pas une expansion interne au groupe nominal (GN), mais un apport d’information externe au support que constitue le GN.',
  ),
  gram(
    'apposition-virgules',
    'L’apposition se caractérise en outre par le fait qu’elle est détachée de son support par des virgules.',
  ),
  gram('apposition-natures', 'Trois types de constituants peuvent être apposés.'),
  gram(
    'apposition-ville',
    'Les GNP du type La ville de Strasbourg (« la ville qui se nomme Strasbourg ») seront analysés comme des compléments du nom',
  ),
  gram(
    'apposition-latin',
    'le latin se démarque du français dans le groupe nominal la ville de Rome (urbs Roma) où de Rome n’est pas un complément du nom (il serait alors au génitif) mais une apposition',
  ),

  // Groupe nominal étendu.
  gram('gn-noyau', 'le groupe nominal (GN) est un groupe syntaxique dont le noyau est un nom (N)'),
  gram('epithete', 'Trois types de constituants peuvent occuper la fonction épithète.'),
  gram('complement-nom', 'La fonction complément du nom est principalement exercée par un groupe prépositionnel (GP).'),
  gram(
    'relative-epithete',
    'La proposition subordonnée relative adjective Les élèves qui avaient bien révisé ont obtenu d’excellentes notes.',
  ),
  gram(
    'precision',
    'Cette réduction de l’extension nominale est souvent nécessaire pour apporter de la précision au propos',
  ),

  // Mots subordonnants.
  gram(
    'conjonction',
    'Les conjonctions de subordination sont des mots invariables qui introduisent une proposition subordonnée en la mettant en dépendance syntaxique par rapport à la proposition principale.',
  ),
  gram(
    'conjonction-sens',
    'Elles peuvent exprimer le temps (quand, lorsque, toutes les fois que, etc.), la cause (parce que, sous prétexte que, etc.)',
  ),
  gram('conjonction-temps', 'quand, lorsque, dès que, pendant que, avant que, après que'),
  gram('conjonction-cause', 'comme, parce que, puisque'),
  gram('conjonction-but', 'afin que, pour que, de peur que, etc.'),
  gram('locution', 'on les nomme « locutions conjonctives (de subordination) »'),
  gram('pronom-relatif', 'Les pronoms relatifs servent à introduire une proposition subordonnée relative.'),
  gram('formes-simples', 'Formes simples qui, que, quoi, dont, où'),
  gram(
    'formes-composees',
    'lequel, laquelle, lesquels, lesquelles auquel, à laquelle, auxquels, auxquelles duquel, de laquelle, desquels, desquelles',
  ),
  gram(
    'lequel-histoire',
    'les pronoms relatifs de forme composée lequel, laquelle, etc. sont inconnues du latin et constituent une innovation du français',
  ),
];

export const faitFonctions4e = (id: string): Fait => {
  const f = FAITS_FONCTIONS_4E.find((x) => x.id === id);
  if (!f) throw new Error(`fait inconnu : ${id}`);
  return f;
};

export const faitsFonctions4e = (...ids: readonly string[]): Fait[] => ids.map(faitFonctions4e);

const sens = (type: Sens['type'], text: string, f: string): Sens => {
  const { source, citation } = faitFonctions4e(f);
  return { type, text, source, citation };
};

export const SENS_FONCTIONS_4E = {
  subordonnees: [
    sens('histoire', 'En latin, une subordonnée pouvait déjà être sujet ou attribut du sujet.', 'latin-fonctions'),
  ],
  circonstances: [
    sens(
      'histoire',
      'Le français a formé beaucoup de conjonctions avec « que », comme « bien que ».',
      'locutions-histoire',
    ),
  ],
  apposition: [
    sens('histoire', 'En latin, dans « la ville de Rome », le nom « Rome » était une apposition.', 'apposition-latin'),
  ],
  groupeNominal: [
    sens('usage', 'Quand tu précises un nom par une expansion, ton propos gagne en précision.', 'precision'),
  ],
  mots: [
    sens(
      'histoire',
      '« Lequel » et « laquelle » n’existaient pas en latin : le français les a créés.',
      'lequel-histoire',
    ),
  ],
} as const;

// ───────────────────────── 1. Fonctions des subordonnées ─────────────────────────

export type FonctionSub =
  | 'sujet'
  | 'attribut du sujet'
  | 'complément d’objet direct'
  | 'complément du nom'
  | 'épithète'
  | 'apposition'
  | 'complément circonstanciel';
export interface Subordonnee {
  readonly phrase: string;
  readonly sub: string;
  readonly fonction: FonctionSub;
  /** La manipulation qui prouve la fonction. */
  readonly preuve: string;
  /** Compléments qu’on peut ajouter, justes, au nom de la fonction (« de temps », « du nom vélo »). */
  readonly precisions: readonly string[];
}
const su = (
  fonction: FonctionSub,
  phrase: string,
  sub: string,
  preuve: string,
  ...precisions: readonly string[]
): Subordonnee => ({
  fonction,
  phrase,
  sub,
  preuve,
  precisions,
});
/** Fonctions les plus fréquentes : COD, épithète, complément circonstanciel. */
export const SUB_COURANTES: readonly Subordonnee[] = [
  su(
    'complément d’objet direct',
    'Le gardien pense que la porte est fermée.',
    'que la porte est fermée',
    'Remplace-la par « cela » : « Le gardien pense cela ».',
    'de pense',
    'du verbe pense',
    'du verbe penser',
  ),
  su(
    'complément d’objet direct',
    'Nous espérons que le beau temps reviendra.',
    'que le beau temps reviendra',
    'Remplace-la par « cela » : « Nous espérons cela ».',
    'de espérons',
    'd’espérons',
    'du verbe espérer',
  ),
  su(
    'complément d’objet direct',
    'La directrice annonce que la fête aura lieu.',
    'que la fête aura lieu',
    'Remplace-la par « cela » : « La directrice annonce cela ».',
    'd’annonce',
    'du verbe annonce',
    'du verbe annoncer',
  ),
  su(
    'épithète',
    'Mon oncle répare le vélo qui grince.',
    'qui grince',
    'Relie-la au nom « vélo », sans virgule : elle précise de quel vélo on parle.',
    'du nom vélo',
    'de vélo',
    'du vélo',
  ),
  su(
    'épithète',
    'La classe lit le roman que la bibliothèque prête.',
    'que la bibliothèque prête',
    'Relie-la au nom « roman », sans virgule : elle précise de quel roman on parle.',
    'du nom roman',
    'de roman',
    'du roman',
  ),
  su(
    'épithète',
    'Nous longeons le quai où les bateaux accostent.',
    'où les bateaux accostent',
    'Relie-la au nom « quai », sans virgule : elle précise de quel quai on parle.',
    'du nom quai',
    'de quai',
    'du quai',
  ),
  su(
    'complément circonstanciel',
    'Les élèves sortent quand la cloche sonne.',
    'quand la cloche sonne',
    'Mets-la en tête : « Quand la cloche sonne, les élèves sortent ».',
    'de temps',
  ),
  su(
    'complément circonstanciel',
    'Le chat dort parce que le soleil chauffe.',
    'parce que le soleil chauffe',
    'Enlève la proposition : « Le chat dort » reste correct.',
    'de cause',
  ),
  su(
    'complément circonstanciel',
    'Nous rangeons tout avant que la nuit tombe.',
    'avant que la nuit tombe',
    'Mets-la en tête : « Avant que la nuit tombe, nous rangeons tout ».',
    'de temps',
  ),
];
/** Fonctions plus rares : sujet, attribut du sujet, complément du nom, apposition. */
export const SUB_RARES: readonly Subordonnee[] = [
  su(
    'sujet',
    'Que la neige tombe en mai surprend les voisins.',
    'Que la neige tombe en mai',
    'Remplace-la par « cela » devant le verbe : « Cela surprend les voisins ».',
    'de surprend',
    'du verbe surprend',
    'de surprendre',
    'du verbe surprendre',
  ),
  su(
    'sujet',
    'Que le musée soit fermé déçoit les visiteurs.',
    'Que le musée soit fermé',
    'Remplace-la par « cela » devant le verbe : « Cela déçoit les visiteurs ».',
    'de déçoit',
    'du verbe déçoit',
    'de décevoir',
    'du verbe décevoir',
  ),
  su(
    'attribut du sujet',
    'Mon espoir est que le match ait lieu.',
    'que le match ait lieu',
    'Repère le verbe « est » : la proposition dit ce qu’est « Mon espoir ».',
    'mon espoir',
    'de mon espoir',
  ),
  su(
    'attribut du sujet',
    'Le problème est que la clé reste introuvable.',
    'que la clé reste introuvable',
    'Repère le verbe « est » : la proposition dit ce qu’est « Le problème ».',
    'le problème',
    'du problème',
  ),
  su(
    'complément du nom',
    'L’idée que le cirque revienne réjouit le village.',
    'que le cirque revienne',
    'Relie-la au nom « idée » : elle dit quelle est cette idée.',
    'idée',
    'l’idée',
  ),
  su(
    'complément du nom',
    'La crainte que le pont cède inquiète les riverains.',
    'que le pont cède',
    'Relie-la au nom « crainte » : elle dit quelle est cette crainte.',
    'crainte',
    'la crainte',
  ),
  su(
    'apposition',
    'Mon oncle, qui adore la pêche, part tôt.',
    'qui adore la pêche',
    'Remarque les virgules : enlève la proposition, on sait toujours de qui on parle.',
  ),
  su(
    'apposition',
    'Cette tour, que les touristes photographient, domine la ville.',
    'que les touristes photographient',
    'Remarque les virgules : enlève la proposition, on sait toujours de quoi on parle.',
  ),
  su(
    'apposition',
    'Je ne demande qu’une chose : que le calme revienne.',
    'que le calme revienne',
    'Relie-la à « une chose » : après les deux points, elle dit laquelle.',
  ),
];

/** Écritures acceptées d’une fonction saisie. */
export const ECRITURES_FONCTION: Readonly<Record<FonctionSub, readonly string[]>> = {
  sujet: ['sujet', 'le sujet', 'sujet du verbe'],
  'attribut du sujet': ['attribut du sujet', 'attribut', 'l’attribut du sujet', 'un attribut du sujet'],
  'complément d’objet direct': [
    'complément d’objet direct',
    'COD',
    'le COD',
    'un COD',
    'complément d’objet direct du verbe',
    'complément d’objet',
    'C.O.D.',
    'C.O.D',
  ],
  'complément du nom': [
    'complément du nom',
    'le complément du nom',
    'un complément du nom',
    'complément de nom',
    'CDN',
  ],
  épithète: ['épithète', 'epithète', 'epithete', 'l’épithète', 'une épithète', 'épithète du nom'],
  apposition: ['apposition', 'une apposition', 'l’apposition', 'apposée', 'apposé'],
  'complément circonstanciel': [
    'complément circonstanciel',
    'un complément circonstanciel',
    'le complément circonstanciel',
    'CC',
  ],
};

// ───────────────────────── 2. Opposition et condition ─────────────────────────

export type Valeur = 'opposition' | 'condition' | 'cause' | 'temps';
export interface Circonstancielle {
  readonly phrase: string;
  readonly groupe: string;
  readonly valeur: Valeur;
  /** Mot ou locution qui marque le sens. */
  readonly mot: string;
}
const ci = (valeur: Valeur, phrase: string, groupe: string, mot: string): Circonstancielle => ({
  valeur,
  phrase,
  groupe,
  mot,
});
export const PROPOSITIONS_CC: readonly Circonstancielle[] = [
  ci(
    'opposition',
    'Le gardien me croit parti alors que je suis encore là.',
    'alors que je suis encore là',
    'alors que',
  ),
  ci(
    'opposition',
    'Mon frère adore la mer tandis que ma sœur préfère la montagne.',
    'tandis que ma sœur préfère la montagne',
    'tandis que',
  ),
  ci('opposition', 'La randonnée continue bien que la pluie tombe.', 'bien que la pluie tombe', 'bien que'),
  ci('opposition', 'Ce coureur sourit quoique la côte soit raide.', 'quoique la côte soit raide', 'quoique'),
  ci('condition', 'Nous pique-niquerons si le ciel reste clair.', 'si le ciel reste clair', 'si'),
  ci(
    'condition',
    'La visite aura lieu à condition que le guide arrive.',
    'à condition que le guide arrive',
    'à condition que',
  ),
  ci('condition', 'Tu peux venir pourvu que tu préviennes.', 'pourvu que tu préviennes', 'pourvu que'),
  ci(
    'condition',
    'Le match se jouera à moins que le terrain soit inondé.',
    'à moins que le terrain soit inondé',
    'à moins que',
  ),
  ci('cause', 'La salle est vide parce que le film est terminé.', 'parce que le film est terminé', 'parce que'),
  ci('cause', 'Nous partons puisque la nuit arrive.', 'puisque la nuit arrive', 'puisque'),
  ci('temps', 'Le public applaudit dès que le rideau tombe.', 'dès que le rideau tombe', 'dès que'),
  ci('temps', 'La gardienne ferme la grille quand le soir vient.', 'quand le soir vient', 'quand'),
];
export const GROUPES_CC: readonly Circonstancielle[] = [
  ci('opposition', 'Malgré la fatigue, le randonneur avance.', 'Malgré la fatigue', 'Malgré'),
  ci('opposition', 'Les élèves sortent malgré le froid.', 'malgré le froid', 'malgré'),
  ci('opposition', 'Malgré ses efforts, le nageur finit dernier.', 'Malgré ses efforts', 'Malgré'),
  ci('condition', 'Avec un peu de patience, tu réussiras ce puzzle.', 'Avec un peu de patience', 'Avec'),
  ci('condition', 'En cas de pluie, le concert se tiendra au gymnase.', 'En cas de pluie', 'En cas de'),
  ci('condition', 'Sans ton aide, je perdrais la partie.', 'Sans ton aide', 'Sans'),
  ci('cause', 'En raison du brouillard, le bateau reste au port.', 'En raison du brouillard', 'En raison du'),
  ci('temps', 'Pendant les vacances, la bibliothèque ouvre le matin.', 'Pendant les vacances', 'Pendant'),
];
/** Deux circonstances : le temps ou le lieu, et l’opposition ou la condition. */
export const DOUBLES_CC: readonly Circonstancielle[] = [
  ci('opposition', 'Ce matin, malgré la neige, le facteur passe.', 'malgré la neige', 'malgré'),
  ci(
    'opposition',
    'Au stade, les joueurs s’entraînent bien que le vent souffle.',
    'bien que le vent souffle',
    'bien que',
  ),
  ci(
    'opposition',
    'Chaque été, mon voisin adore la chaleur tandis que sa fille la déteste.',
    'tandis que sa fille la déteste',
    'tandis que',
  ),
  ci('opposition', 'En hiver, ce chat sort quoique le froid pique.', 'quoique le froid pique', 'quoique'),
  ci('condition', 'Demain, en cas d’orage, la classe restera ici.', 'en cas d’orage', 'en cas d’'),
  ci(
    'condition',
    'Au printemps, le jardin fleurira à condition que tu arroses.',
    'à condition que tu arroses',
    'à condition que',
  ),
  ci('condition', 'Samedi, nous irons à la plage si le vent faiblit.', 'si le vent faiblit', 'si'),
  ci(
    'condition',
    'À midi, la cantine servira dehors à moins que le temps change.',
    'à moins que le temps change',
    'à moins que',
  ),
];
/** « si » qui introduit une question : pas un complément circonstanciel. */
export const SI_QUESTIONS: readonly { readonly phrase: string; readonly groupe: string }[] = [
  { phrase: 'Je me demande si le vent faiblit.', groupe: 'si le vent faiblit' },
  { phrase: 'Le guide ignore si le musée ouvre.', groupe: 'si le musée ouvre' },
  { phrase: 'Nous demandons si le car partira.', groupe: 'si le car partira' },
  { phrase: 'La classe veut savoir si le concert a lieu.', groupe: 'si le concert a lieu' },
];

// ───────────────────────── 3. Apposition ─────────────────────────

export type FonctionGroupe = 'apposition' | 'épithète' | 'complément du nom' | 'attribut du sujet';
export interface Detail {
  readonly phrase: string;
  readonly groupe: string;
  readonly fonction: FonctionGroupe;
  /** Nom ou groupe nominal auquel le groupe se rapporte. */
  readonly support: readonly [string, ...string[]];
}
const dt = (fonction: FonctionGroupe, phrase: string, groupe: string, ...support: Detail['support']): Detail => ({
  fonction,
  phrase,
  groupe,
  support,
});
export const APPOSITIONS: readonly Detail[] = [
  dt(
    'apposition',
    'Ce vieux phare, haut et blanc, guide les marins.',
    'haut et blanc',
    'Ce vieux phare',
    'phare',
    'le phare',
    'vieux phare',
  ),
  dt(
    'apposition',
    'Ma voisine, une excellente cuisinière, prépare un gratin.',
    'une excellente cuisinière',
    'Ma voisine',
    'voisine',
  ),
  dt('apposition', 'Le randonneur, épuisé, s’assoit sur une pierre.', 'épuisé', 'Le randonneur', 'randonneur'),
  dt(
    'apposition',
    'Notre gardien, qui connaît chaque clé, ouvre la salle.',
    'qui connaît chaque clé',
    'Notre gardien',
    'gardien',
    'le gardien',
  ),
  dt('apposition', 'Ravie, la chorale salue le public.', 'Ravie', 'la chorale', 'chorale'),
  dt('apposition', 'Le Rhône, un fleuve rapide, traverse Lyon.', 'un fleuve rapide', 'Le Rhône', 'Rhône'),
  dt('apposition', 'Immobile, le héron guette un poisson.', 'Immobile', 'le héron', 'héron'),
  dt(
    'apposition',
    'Mon oncle, un ancien marin, raconte ses voyages.',
    'un ancien marin',
    'Mon oncle',
    'oncle',
    'l’oncle',
  ),
];
export const AUTRES_DETAILS: readonly Detail[] = [
  dt('épithète', 'Un chien fidèle attend devant la porte.', 'fidèle', 'chien', 'Un chien'),
  dt('épithète', 'La rivière profonde longe le village.', 'profonde', 'rivière', 'La rivière'),
  dt('épithète', 'Les élèves attentifs notent la consigne.', 'attentifs', 'élèves', 'Les élèves'),
  dt('complément du nom', 'La ville de Lyon accueille un festival.', 'de Lyon', 'ville', 'La ville'),
  dt('complément du nom', 'Le portail du jardin grince.', 'du jardin', 'portail', 'Le portail'),
  dt('complément du nom', 'Ma tante porte un chapeau de paille.', 'de paille', 'chapeau', 'un chapeau'),
  dt('attribut du sujet', 'Ce chemin est dangereux.', 'dangereux', 'Ce chemin', 'chemin'),
  dt('attribut du sujet', 'Mon oncle devient boulanger.', 'boulanger', 'Mon oncle', 'oncle'),
  dt('attribut du sujet', 'La mer semble calme.', 'calme', 'La mer', 'mer'),
];

// ───────────────────────── 4. Groupe nominal étendu ─────────────────────────

export type FonctionGn = 'sujet' | 'complément d’objet direct' | 'complément circonstanciel' | 'attribut du sujet';
export interface Etendu {
  readonly phrase: string;
  /** Le groupe nominal en entier. */
  readonly gn: string;
  readonly noyau: string;
  readonly fonction: FonctionGn;
  readonly epithete: string;
  /** Complément du nom (groupe prépositionnel). */
  readonly complement: string;
  /** Relative épithète, si le groupe en contient une. */
  readonly relative?: string;
}
const gn = (
  [fonction, phrase, groupe, noyau]: readonly [FonctionGn, string, string, string],
  epithete: string,
  complement: string,
  relative?: string,
): Etendu => ({ fonction, phrase, gn: groupe, noyau, epithete, complement, ...(relative ? { relative } : {}) });
export const ETENDUS: readonly Etendu[] = [
  gn(
    ['sujet', 'Le vieux pommier du jardin donne encore des fruits.', 'Le vieux pommier du jardin', 'pommier'],
    'vieux',
    'du jardin',
  ),
  gn(
    [
      'complément d’objet direct',
      'Nous admirons la grande fresque de la mairie.',
      'la grande fresque de la mairie',
      'fresque',
    ],
    'grande',
    'de la mairie',
  ),
  gn(
    [
      'complément circonstanciel',
      'La dernière semaine de juin, le village prépare la fête.',
      'La dernière semaine de juin',
      'semaine',
    ],
    'dernière',
    'de juin',
  ),
  gn(
    ['attribut du sujet', 'Ce bâtiment est une ancienne gare de campagne.', 'une ancienne gare de campagne', 'gare'],
    'ancienne',
    'de campagne',
  ),
  gn(
    [
      'sujet',
      'La longue liste des courses qui est affichée attire les regards.',
      'La longue liste des courses qui est affichée',
      'liste',
    ],
    'longue',
    'des courses',
    'qui est affichée',
  ),
  gn(
    [
      'complément d’objet direct',
      'Le guide montre une jolie barque en bois que son voisin a peinte.',
      'une jolie barque en bois que son voisin a peinte',
      'barque',
    ],
    'jolie',
    'en bois',
    'que son voisin a peinte',
  ),
  gn(
    ['sujet', 'Les hautes tours du château dominent la vallée.', 'Les hautes tours du château', 'tours'],
    'hautes',
    'du château',
  ),
  gn(
    [
      'complément d’objet direct',
      'Ma sœur répare la petite roue des patins qui est usée.',
      'la petite roue des patins qui est usée',
      'roue',
    ],
    'petite',
    'des patins',
    'qui est usée',
  ),
  gn(
    ['attribut du sujet', 'Mon voisin reste un fidèle lecteur de romans.', 'un fidèle lecteur de romans', 'lecteur'],
    'fidèle',
    'de romans',
  ),
  gn(
    [
      'complément circonstanciel',
      'Le premier jour des grandes vacances, nous campons au bord du lac.',
      'Le premier jour des grandes vacances',
      'jour',
    ],
    'premier',
    'des grandes vacances',
  ),
];

// ───────────────────────── 5. Conjonctions et pronoms relatifs ─────────────────────────

export type SensConjonction = 'temps' | 'cause' | 'but' | 'condition';
export interface Mot {
  readonly phrase: string;
  /** Le mot ou la locution qui introduit la subordonnée. */
  readonly mot: string;
  /** Autres mots de la phrase (distracteurs), jamais subordonnants. */
  readonly autres: readonly [string, string];
}
export interface Conj extends Mot {
  readonly sens: SensConjonction;
}
const co = (sens: SensConjonction, phrase: string, mot: string, autres: Mot['autres']): Conj => ({
  sens,
  phrase,
  mot,
  autres,
});
export const CONJ: readonly Conj[] = [
  co('temps', 'Le chien aboie dès que le facteur arrive.', 'dès que', ['Le', 'facteur']),
  co('temps', 'La classe se tait lorsque le film commence.', 'lorsque', ['La', 'film']),
  co('temps', 'Nous attendons avant que la porte s’ouvre.', 'avant que', ['Nous', 'porte']),
  co('cause', 'La rue est déserte parce que la pluie tombe.', 'parce que', ['La', 'rue']),
  co('cause', 'Nous allumons la lampe puisque le soir vient.', 'puisque', ['Nous', 'soir']),
  co('cause', 'Comme la route est coupée, le car fait un détour.', 'Comme', ['le', 'détour']),
  co('but', 'Mon frère parle fort pour que la salle entende.', 'pour que', ['fort', 'salle']),
  co('but', 'Elle ferme la fenêtre afin que le chat reste dedans.', 'afin que', ['Elle', 'dedans']),
  co('condition', 'Le jardin fleurira à condition que la pluie vienne.', 'à condition que', ['Le', 'jardin']),
  co('condition', 'Tu peux entrer pourvu que tes chaussures soient propres.', 'pourvu que', ['Tu', 'propres']),
];
const mr = (phrase: string, mot: string, autres: Mot['autres']): Mot => ({ phrase, mot, autres });
export const PRONOMS_SIMPLES: readonly Mot[] = [
  mr('Le voisin qui jardine chante.', 'qui', ['Le', 'voisin']),
  mr('La soupe que tu sers est chaude.', 'que', ['La', 'chaude']),
  mr('Le village où nous campons est calme.', 'où', ['nous', 'calme']),
  mr('Le film dont tu parles sort demain.', 'dont', ['tu', 'demain']),
  mr('La clé qui ouvre la cave a disparu.', 'qui', ['La', 'cave']),
  mr('Le gâteau que la classe prépare sent bon.', 'que', ['la', 'bon']),
  mr('La gare où le train s’arrête est neuve.', 'où', ['le', 'neuve']),
  mr('Le métier dont ma sœur rêve exige du soin.', 'dont', ['ma', 'soin']),
];
/** Pronoms relatifs composés, avec une conjonction dans la même phrase. */
export const PRONOMS_COMPOSES: readonly (Mot & { readonly antecedent: string })[] = [
  {
    ...mr('Je pense que le banc sur lequel tu t’assois est mouillé.', 'lequel', ['Je', 'mouillé']),
    antecedent: 'banc',
  },
  {
    ...mr('Nous partirons quand la barque dans laquelle nous embarquons sera prête.', 'laquelle', ['Nous', 'prête']),
    antecedent: 'barque',
  },
  { ...mr('Si les amis auxquels tu écris répondent, préviens-moi.', 'auxquels', ['amis', 'moi']), antecedent: 'amis' },
  {
    ...mr('La raison pour laquelle il part est que le travail presse.', 'laquelle', ['il', 'travail']),
    antecedent: 'raison',
  },
  {
    ...mr('Le guide dit que les ponts sous lesquels on passe sont anciens.', 'lesquels', ['guide', 'anciens']),
    antecedent: 'ponts',
  },
  {
    ...mr('Quand le projet auquel elle tient avance, ma tante sourit.', 'auquel', ['elle', 'tante']),
    antecedent: 'projet',
  },
  { ...mr('Il faut que l’outil avec lequel tu coupes reste propre.', 'lequel', ['Il', 'propre']), antecedent: 'outil' },
];
