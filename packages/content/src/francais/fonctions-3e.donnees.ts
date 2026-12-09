/**
 * Données du chapitre « Fonctions dans les structures complexes » (3e) : phrases écrites pour l'exercice.
 * Les faits cités sont dans `grammaire-3e-outils.ts`. Aucun prénom.
 */
import { sens3e } from './grammaire-3e-outils.ts';

export const SENS_FONCTIONS_3E = {
  completives: [
    sens3e('savais-tu', 'Une complétive peut valoir un groupe nominal : « Je souhaite sa réussite ».', 'completive-gn'),
  ],
  relatives: [
    sens3e(
      'savais-tu',
      'Une relative peut être épithète ou apposition : ce sont ses deux fonctions principales.',
      'rel-fonctions',
    ),
  ],
  groupeVerbal: [
    sens3e('savais-tu', 'Chaque proposition est formée d’un groupe sujet et d’un groupe verbal.', 'proposition'),
  ],
  groupeNominal: [
    sens3e('usage', 'Quand tu précises un nom par une expansion, ton propos gagne en précision.', 'precision'),
  ],
} as const;

// ───────────────────────── 1. Subordonnées complétives ─────────────────────────

export const FONCTIONS_COMPLETIVE = ['sujet', 'COD', 'attribut du sujet', 'complément du nom'] as const;
export type FonctionCompletive = (typeof FONCTIONS_COMPLETIVE)[number];

export const POURQUOI_FONCTION: Readonly<Record<FonctionCompletive, string>> = {
  sujet: 'Ce n’est pas le sujet : le sujet se place devant le verbe qu’il commande.',
  COD: 'Ce n’est pas un COD : le COD suit directement un verbe d’action, pas le verbe « être » ni un nom.',
  'attribut du sujet': 'Ce n’est pas un attribut : l’attribut suit le verbe « être ».',
  'complément du nom': 'Ce n’est pas un complément du nom : il précise un nom placé juste avant « que ».',
};
export const ECRITURES_FONCTION: Readonly<Record<FonctionCompletive, readonly string[]>> = {
  sujet: ['sujet', 'sujet du verbe'],
  COD: ['COD', 'complément d’objet direct'],
  'attribut du sujet': ['attribut du sujet', 'attribut'],
  'complément du nom': ['complément du nom'],
};

/** Pourquoi une complétive a telle fonction (pour les corrections du niveau 5). */
export const RAISON_FONCTION: Readonly<Record<FonctionCompletive, string>> = {
  sujet: 'elle se place avant le verbe et on peut la remplacer par « cela » : sujet',
  COD: 'elle suit un verbe d’action et on peut la remplacer par « cela » : COD',
  'attribut du sujet': 'elle suit le verbe « être » et on peut la remplacer par « cela » : attribut du sujet',
  'complément du nom': 'elle précise un nom placé juste avant « que » : complément du nom',
};

export interface Completive {
  readonly phrase: string;
  readonly sub: string;
  /** Le reste de la phrase, hors de la subordonnée. */
  readonly reste: string;
  readonly fonction: FonctionCompletive;
  /** La manipulation qui prouve la fonction. */
  readonly preuve: string;
}
const comp = (
  fonction: FonctionCompletive,
  phrase: string,
  sub: string,
  reste: string,
  preuve: string,
): Completive => ({ fonction, phrase, sub, reste, preuve });
export const COMPLETIVES: readonly Completive[] = [
  comp(
    'COD',
    'Ma sœur affirme que le gâteau est délicieux.',
    'que le gâteau est délicieux',
    'Ma sœur affirme',
    'Remplace-la par « cela » : « Ma sœur affirme cela ».',
  ),
  comp(
    'COD',
    'Le médecin dit que nous devons boire de l’eau.',
    'que nous devons boire de l’eau',
    'Le médecin dit',
    'Remplace-la par « cela » : « Le médecin dit cela ».',
  ),
  comp(
    'COD',
    'Je vois que tu es fatigué.',
    'que tu es fatigué',
    'Je vois',
    'Remplace-la par « cela » : « Je vois cela ».',
  ),
  comp(
    'COD',
    'Les élèves savent que le brevet approche.',
    'que le brevet approche',
    'Les élèves savent',
    'Remplace-la par « cela » : « Les élèves savent cela ».',
  ),
  comp(
    'sujet',
    'Qu’il ait réussi me réjouit.',
    'Qu’il ait réussi',
    'me réjouit',
    'Remplace-la par « cela » : « Cela me réjouit ».',
  ),
  comp(
    'sujet',
    'Que le train soit en retard inquiète les voyageurs.',
    'Que le train soit en retard',
    'inquiète les voyageurs',
    'Remplace-la par « cela » : « Cela inquiète les voyageurs ».',
  ),
  comp(
    'sujet',
    'Qu’elle n’ait pas répondu étonne tout le monde.',
    'Qu’elle n’ait pas répondu',
    'étonne tout le monde',
    'Remplace-la par « cela » : « Cela étonne tout le monde ».',
  ),
  comp(
    'sujet',
    'Qu’il neige en avril surprend les enfants.',
    'Qu’il neige en avril',
    'surprend les enfants',
    'Remplace-la par « cela » : « Cela surprend les enfants ».',
  ),
  comp(
    'attribut du sujet',
    'Mon souhait est que tu réussisses.',
    'que tu réussisses',
    'Mon souhait est',
    'Remplace-la par « cela » après le verbe « est » : « Mon souhait est cela ».',
  ),
  comp(
    'attribut du sujet',
    'Son espoir est que le car arrive à l’heure.',
    'que le car arrive à l’heure',
    'Son espoir est',
    'Remplace-la par « cela » après le verbe « est » : « Son espoir est cela ».',
  ),
  comp(
    'attribut du sujet',
    'Notre but est que chacun participe.',
    'que chacun participe',
    'Notre but est',
    'Remplace-la par « cela » après le verbe « est » : « Notre but est cela ».',
  ),
  comp(
    'attribut du sujet',
    'Sa crainte est que la neige tombe.',
    'que la neige tombe',
    'Sa crainte est',
    'Remplace-la par « cela » après le verbe « est » : « Sa crainte est cela ».',
  ),
  comp(
    'complément du nom',
    'L’espoir que le beau temps revienne nous rassure.',
    'que le beau temps revienne',
    'L’espoir … nous rassure',
    'Cherche le nom qu’elle précise : « espoir ».',
  ),
  comp(
    'complément du nom',
    'La nouvelle que le musée ferme a surpris tout le monde.',
    'que le musée ferme',
    'La nouvelle … a surpris tout le monde',
    'Cherche le nom qu’elle précise : « nouvelle ».',
  ),
  comp(
    'complément du nom',
    'L’idée que le concert soit annulé déçoit mes amis.',
    'que le concert soit annulé',
    'L’idée … déçoit mes amis',
    'Cherche le nom qu’elle précise : « idée ».',
  ),
  comp(
    'complément du nom',
    'Il a l’impression que le temps passe vite.',
    'que le temps passe vite',
    'Il a l’impression',
    'Cherche le nom qu’elle précise : « impression ».',
  ),
];

/** Relatives en « que » : le « que » reprend un nom, ce ne sont pas des complétives. */
export const RELATIVES_QUE: readonly string[] = [
  'Le livre que tu lis est ancien.',
  'La chanson que j’écoute me plaît.',
  'Le gâteau que ma tante prépare sent bon.',
  'Les fleurs que nous cueillons sentent bon.',
];

// ───────────────────────── 2. Subordonnées relatives ─────────────────────────

export type FonctionRelative = 'épithète' | 'apposition' | 'sujet';
export interface RelativeFonction {
  readonly phrase: string;
  readonly relative: string;
  /** Le nom repris par le pronom (absent des relatives sans antécédent). */
  readonly antecedent: string;
  readonly fonction: FonctionRelative;
}
const relFn = (fonction: FonctionRelative, phrase: string, relative: string, antecedent: string): RelativeFonction => ({
  fonction,
  phrase,
  relative,
  antecedent,
});
export const RELATIVES_FONCTIONS: readonly RelativeFonction[] = [
  relFn(
    'épithète',
    'Les élèves qui avaient bien révisé ont obtenu d’excellentes notes.',
    'qui avaient bien révisé',
    'les élèves',
  ),
  relFn('épithète', 'Le vélo que j’ai acheté hier roule très bien.', 'que j’ai acheté hier', 'le vélo'),
  relFn('épithète', 'J’ai lu le livre que tu m’as prêté.', 'que tu m’as prêté', 'le livre'),
  relFn('épithète', 'Les enfants qui jouent au ballon sont dans la cour.', 'qui jouent au ballon', 'les enfants'),
  relFn('épithète', 'La maison où j’ai grandi se trouve près de la mer.', 'où j’ai grandi', 'la maison'),
  relFn('épithète', 'Le chemin qui monte à la colline est très étroit.', 'qui monte à la colline', 'le chemin'),
  relFn('apposition', 'Mon oncle, qui habite à Lyon, joue du violon.', 'qui habite à Lyon', 'mon oncle'),
  relFn('apposition', 'La Seine, qui traverse Paris, passe près du Louvre.', 'qui traverse Paris', 'la Seine'),
  relFn(
    'apposition',
    'Ma grand-mère, qui a quatre-vingts ans, fait encore du vélo.',
    'qui a quatre-vingts ans',
    'ma grand-mère',
  ),
  relFn(
    'apposition',
    'Le Mont Blanc, que de nombreux alpinistes gravissent, domine les Alpes.',
    'que de nombreux alpinistes gravissent',
    'le Mont Blanc',
  ),
  relFn(
    'apposition',
    'Notre village, où il y a une école, compte deux cents habitants.',
    'où il y a une école',
    'notre village',
  ),
  relFn(
    'apposition',
    'Le chat de la voisine, qui dort sur le canapé, ronronne.',
    'qui dort sur le canapé',
    'le chat de la voisine',
  ),
];
/** Proverbes (domaine public) : la relative sans antécédent est sujet du verbe qui suit. */
export const PROVERBES: readonly { phrase: string; relative: string }[] = [
  { phrase: 'Qui veut voyager loin ménage sa monture.', relative: 'Qui veut voyager loin' },
  { phrase: 'Qui sème le vent récolte la tempête.', relative: 'Qui sème le vent' },
  { phrase: 'Qui ne risque rien n’a rien.', relative: 'Qui ne risque rien' },
  { phrase: 'Qui va lentement va sûrement.', relative: 'Qui va lentement' },
  { phrase: 'Qui aime bien châtie bien.', relative: 'Qui aime bien' },
];

export const NOMS_FONCTION_RELATIVE: Readonly<Record<FonctionRelative, string>> = {
  épithète: 'épithète du nom',
  apposition: 'apposition',
  sujet: 'sujet (relative sans antécédent)',
};
export const POURQUOI_FONCTION_RELATIVE: Readonly<Record<FonctionRelative, string>> = {
  épithète: 'Ce n’est pas une épithète : l’épithète n’est pas détachée du nom par des virgules.',
  apposition: 'Ce n’est pas une apposition : elle est toujours détachée du nom par des virgules.',
  sujet: 'Ce n’est pas un sujet : une relative sujet n’a pas d’antécédent.',
};
export const ECRITURES_FONCTION_RELATIVE: Readonly<Record<FonctionRelative, readonly string[]>> = {
  épithète: ['épithète', 'epithete', 'épithète du nom'],
  apposition: ['apposition', 'apposée', 'apposé'],
  sujet: ['sujet', 'sujet du verbe'],
};

// ───────────────────────── 3. Groupe verbal complexe ─────────────────────────

export interface Phrase3 {
  readonly phrase: string;
  readonly gs: string;
  readonly gv: string;
  readonly verbe: string;
  /** Complément circonstanciel, facultatif, qui ne fait pas partie du groupe verbal. */
  readonly cc?: string;
}
const ph = (phrase: string, gs: string, verbe: string, gv: string, cc?: string): Phrase3 => ({
  phrase,
  gs,
  verbe,
  gv,
  ...(cc ? { cc } : {}),
});
export const SANS_CC: readonly Phrase3[] = [
  ph('Le gardien pense que la porte est fermée.', 'Le gardien', 'pense', 'pense que la porte est fermée'),
  ph(
    'Ma voisine parle de ses vacances à tout le monde.',
    'Ma voisine',
    'parle',
    'parle de ses vacances à tout le monde',
  ),
  ph('Les élèves attendent que le car arrive.', 'Les élèves', 'attendent', 'attendent que le car arrive'),
  ph('Mon frère s’intéresse à l’histoire de France.', 'Mon frère', 's’intéresse', 's’intéresse à l’histoire de France'),
  ph(
    'Le cuisinier se souvient de la recette de sa grand-mère.',
    'Le cuisinier',
    'se souvient',
    'se souvient de la recette de sa grand-mère',
  ),
  ph('Nous espérons que tu viendras à la fête.', 'Nous', 'espérons', 'espérons que tu viendras à la fête'),
];
export const AVEC_CC: readonly Phrase3[] = [
  ph('Hier, ma tante a dit que le train arrivait.', 'ma tante', 'a dit', 'a dit que le train arrivait', 'Hier'),
  ph('Le facteur apporte le courrier chaque matin.', 'Le facteur', 'apporte', 'apporte le courrier', 'chaque matin'),
  ph(
    'Chaque soir, mon grand-père raconte que la mer était calme.',
    'mon grand-père',
    'raconte',
    'raconte que la mer était calme',
    'Chaque soir',
  ),
  ph(
    'Ma cousine pense à ses vacances pendant le cours.',
    'Ma cousine',
    'pense',
    'pense à ses vacances',
    'pendant le cours',
  ),
  ph(
    'À la récréation, les élèves discutent de leur match.',
    'les élèves',
    'discutent',
    'discutent de leur match',
    'À la récréation',
  ),
  ph('Mon voisin répare son vélo dans le garage.', 'Mon voisin', 'répare', 'répare son vélo', 'dans le garage'),
];

// ───────────────────────── 4. Groupe nominal étendu ─────────────────────────

export const TYPES_EXPANSION = {
  adjectif: 'adjectif épithète',
  complement: 'complément du nom (groupe prépositionnel)',
  relative: 'proposition subordonnée relative',
  apposition: 'apposition',
} as const;
export const POURQUOI_EXPANSION: Readonly<Record<string, string>> = {
  [TYPES_EXPANSION.adjectif]: 'Un adjectif épithète est un seul mot qui qualifie le nom, sans préposition.',
  [TYPES_EXPANSION.complement]: 'Un complément du nom commence par une préposition (de, à, en…).',
  [TYPES_EXPANSION.relative]: 'Une relative commence par un pronom relatif et contient un verbe conjugué.',
  [TYPES_EXPANSION.apposition]: 'Une apposition est détachée du nom par des virgules : il n’y en a pas ici.',
};
/** Ce que désigne chaque type dans une consigne. */
export const DESIGNE_EXPANSION: Readonly<Record<'adjectif' | 'complement' | 'relative', string>> = {
  adjectif: 'un adjectif épithète',
  complement: 'un complément du nom',
  relative: 'une proposition relative',
};

export interface Expansion {
  readonly texte: string;
  readonly type: 'adjectif' | 'complement' | 'relative';
}
export interface GroupeNominal {
  readonly phrase: string;
  readonly gn: string;
  readonly noyau: string;
  /** Le groupe nominal sans une partie de ses expansions. */
  readonly incomplet: string;
  /** Le reste de la phrase. */
  readonly reste: string;
  readonly expansions: readonly Expansion[];
}
const gnx = (
  [phrase, gn, noyau, incomplet, reste]: readonly [string, string, string, string, string],
  ...expansions: readonly Expansion[]
): GroupeNominal => ({ phrase, gn, noyau, incomplet, reste, expansions });
const adj = (texte: string): Expansion => ({ texte, type: 'adjectif' });
const cdn = (texte: string): Expansion => ({ texte, type: 'complement' });
const rel = (texte: string): Expansion => ({ texte, type: 'relative' });
export const GROUPES_NOMINAUX: readonly GroupeNominal[] = [
  gnx(
    [
      'Le vieux pont de pierre résiste aux crues.',
      'Le vieux pont de pierre',
      'pont',
      'Le vieux pont',
      'résiste aux crues',
    ],
    adj('vieux'),
    cdn('de pierre'),
  ),
  gnx(
    ['Les élèves qui ont révisé réussissent.', 'Les élèves qui ont révisé', 'élèves', 'Les élèves', 'réussissent'],
    rel('qui ont révisé'),
  ),
  gnx(
    [
      'La vieille maison que nous visitons date du Moyen Âge.',
      'La vieille maison que nous visitons',
      'maison',
      'La vieille maison',
      'date du Moyen Âge',
    ],
    adj('vieille'),
    rel('que nous visitons'),
  ),
  gnx(
    [
      'La table ronde du salon fait trois mètres.',
      'La table ronde du salon',
      'table',
      'La table ronde',
      'fait trois mètres',
    ],
    adj('ronde'),
    cdn('du salon'),
  ),
  gnx(
    [
      'Un chemin étroit qui monte vers la forêt mène au refuge.',
      'Un chemin étroit qui monte vers la forêt',
      'chemin',
      'Un chemin étroit',
      'mène au refuge',
    ],
    adj('étroit'),
    rel('qui monte vers la forêt'),
  ),
  gnx(
    [
      'Le gâteau au chocolat que ma tante prépare régale tout le monde.',
      'Le gâteau au chocolat que ma tante prépare',
      'gâteau',
      'Le gâteau au chocolat',
      'régale tout le monde',
    ],
    cdn('au chocolat'),
    rel('que ma tante prépare'),
  ),
  gnx(
    [
      'Les petits oiseaux du jardin chantent.',
      'Les petits oiseaux du jardin',
      'oiseaux',
      'Les petits oiseaux',
      'chantent',
    ],
    adj('petits'),
    cdn('du jardin'),
  ),
  gnx(
    ['Ce film que j’adore passe ce soir.', 'Ce film que j’adore', 'film', 'Ce film', 'passe ce soir'],
    rel('que j’adore'),
  ),
];
