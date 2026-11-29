/**
 * Données du chapitre « Paroles rapportées et registres » (4e) : faits cités et phrases écrites pour l'exercice
 * (aucun prénom). Chaque fait porte l'identifiant de sa source (registre `sources.ts`) et sa citation exacte. Les mots
 * familiers et soutenus viennent du chapitre de 5e, avec leur article de dictionnaire.
 */
import type { Sens } from '../types.ts';
import { faitParoles } from './paroles-5e.donnees.ts';
import type { Fait } from './phrases.donnees.ts';

const fait =
  (source: string) =>
  (id: string, citation: string): Fait => ({ id, source, citation });
const prog = fait('francais-cycle4-2026');
const gram = fait('eduscol-grammaire-francais');

const REGLES: readonly Fait[] = [
  prog('f4-registres-programme', 'Identifier les différents registres de langue.'),
  prog(
    'f4-oral-programme',
    'Employer le registre de langue courant, contrôlé, voire soutenu, dans un oral scolaire et en exclure volontairement le registre de langue familier.',
  ),
  prog(
    'f4-alternance-programme',
    'Insérer dans un texte des paroles rapportées au discours indirect en alternance avec le discours direct.',
  ),
  prog(
    'f4-oral-approprie',
    'Dans toutes les situations de classe, les élèves tendent à formuler à l’oral leur pensée dans un registre de langue approprié et une syntaxe correcte',
  ),
  fait('academie-registre')(
    'f4-registre-definition',
    "ensemble des emplois lexicaux ou syntaxiques et des faits de prononciation qui caractérisent une manière de s'exprimer",
  ),
  fait('academie-registre')(
    'f4-trois-registres',
    'On distingue généralement trois registres de langue, un registre familier, un registre courant et un registre soutenu.',
  ),
  gram(
    'f4-connotations',
    'Les mots qui désignent le même être ou le même objet mais qui diffèrent par leur registre de langue ont la même dénotation',
  ),
  fait('cnrtl-discours')(
    'f4-direct',
    "Discours direct. Mode d'expression selon lequel un narrateur rapporte les propos d'autrui dans leur forme originale.",
  ),
  fait('cnrtl-discours')(
    'f4-indirect',
    "Discours indirect. Mode d'expression selon lequel un narrateur rapporte les propos d'autrui en les faisant entrer dans la dépendance grammaticale de son propre énoncé",
  ),
  fait('cnrtl-discours')(
    'f4-transposition',
    'par la subordination, la substitution des pronoms, la transposition des personnes, des modes et des temps des verbes',
  ),
  fait('academie-concordance')(
    'f4-concordance',
    "Concordance des temps, dans une phrase complexe, ensemble des règles qui déterminent l'emploi du temps du verbe de la subordonnée en fonction de celui du verbe de la principale.",
  ),
  fait('cnrtl-imparfait')(
    'f4-imparfait',
    "Temps simple de l'indicatif, exprimant notamment qu'une action s'est déroulée ou répétée pendant une certaine période dans un passé réel ou imaginaire, qu'elle a été concomitante ou antérieure à une autre action passée.",
  ),
  gram(
    'f4-futur-passe',
    'le passage d’un énoncé du type Je dis qu’elle viendra à Je disais qu’elle viendrait montre bien que le conditionnel ne constitue qu’une variante du futur dans un contexte au passé',
  ),
  fait('academie-plus-que-parfait')(
    'f4-plus-que-parfait',
    "Temps composé, qui présente une action achevée au moment de l'énonciation et antérieure à une autre action, elle-même située dans le passé et prise comme point de référence.",
  ),
  fait('cnrtl-lendemain')(
    'f4-lendemain',
    'Jour qui suit immédiatement celui dont on parle, que celui-ci soit situé à un moment du passé ou du futur.',
  ),
  fait('cnrtl-veille')('f4-veille', 'Jour précédant celui dont il est question.'),
  gram(
    'f4-interro-totale',
    'La proposition subordonnée interrogative totale est introduite par la conjonction de subordination si.',
  ),
  gram(
    'f4-interro-indirecte',
    'L’interrogation indirecte est une construction interrogative en proposition subordonnée, qui n’est jamais marquée ni par un point d’interrogation ni par l’inversion du sujet.',
  ),
  fait('cnrtl-style')(
    'f4-flaubert',
    'Pourquoi ne pas vous servir plus souvent de la forme narrative et réserver le style direct pour les scènes principales?',
  ),
];

/** Faits de la 5e repris pour les marques des registres et la ponctuation. */
const REPRIS = ['p5-question-orale', 'p5-sans-ne', 'p5-trois-registres'].map(faitParoles);

export const FAITS_PAROLES_4E: readonly Fait[] = [...REGLES, ...REPRIS];

export const faitParoles4e = (id: string): Fait => {
  const x = FAITS_PAROLES_4E.find((y) => y.id === id) ?? faitParoles(id);
  return x;
};
export const faitsParoles4e = (...ids: readonly string[]): Fait[] => ids.map(faitParoles4e);

const sens = (type: Sens['type'], text: string, f: string): Sens => {
  const { source, citation } = faitParoles4e(f);
  return { type, text, source, citation };
};

export const SENS_PAROLES_4E = {
  registres: [
    sens('savais-tu', 'Des mots de registres différents peuvent désigner exactement le même objet.', 'f4-connotations'),
  ],
  oral: [
    sens('usage', 'En classe, on vise un registre de langue adapté pour dire sa pensée à l’oral.', 'f4-oral-approprie'),
  ],
  transposition: [
    sens('savais-tu', 'Au discours indirect, les pronoms et les temps peuvent changer.', 'f4-transposition'),
  ],
  alternance: [
    sens(
      'histoire',
      'L’écrivain Flaubert suggérait de réserver le style direct aux scènes principales.',
      'f4-flaubert',
    ),
  ],
} as const;

// ───────────────────────── Registres ─────────────────────────

export type Registre = 'familier' | 'courant' | 'soutenu';
export const REGISTRES: readonly Registre[] = ['familier', 'courant', 'soutenu'];

/** Phrases dont la seule marque familière est la syntaxe (négation sans « ne », question sans inversion). */
export interface Syntaxe {
  readonly oral: string;
  readonly courant: string;
  /** La marque à repérer. */
  readonly marque: 'sans-ne' | 'question';
  /** Autre écriture courante de la question, avec « est-ce que ». */
  readonly autre?: string;
}

const sx = (marque: Syntaxe['marque'], oral: string, courant: string, autre?: string): Syntaxe => ({
  marque,
  oral,
  courant,
  ...(autre ? { autre } : {}),
});

export const SYNTAXE: readonly Syntaxe[] = [
  sx('sans-ne', 'J’ai pas fini mon exposé.', 'Je n’ai pas fini mon exposé.'),
  sx('sans-ne', 'Nous voyons pas le tableau.', 'Nous ne voyons pas le tableau.'),
  sx('sans-ne', 'Elle a pas apporté son livre.', 'Elle n’a pas apporté son livre.'),
  sx('sans-ne', 'Vous écoutez pas la réponse.', 'Vous n’écoutez pas la réponse.'),
  sx('sans-ne', 'Je comprends pas la consigne.', 'Je ne comprends pas la consigne.'),
  sx('sans-ne', 'Le musée ouvre pas le lundi.', 'Le musée n’ouvre pas le lundi.'),
  sx(
    'question',
    'Pourquoi tu quittes la salle ?',
    'Pourquoi quittes-tu la salle ?',
    'Pourquoi est-ce que tu quittes la salle ?',
  ),
  sx(
    'question',
    'Quand vous rendez le dossier ?',
    'Quand rendez-vous le dossier ?',
    'Quand est-ce que vous rendez le dossier ?',
  ),
  sx('question', 'Où tu ranges les cartes ?', 'Où ranges-tu les cartes ?', 'Où est-ce que tu ranges les cartes ?'),
  sx(
    'question',
    'Comment vous préparez l’exposé ?',
    'Comment préparez-vous l’exposé ?',
    'Comment est-ce que vous préparez l’exposé ?',
  ),
];

// ───────────────────────── Oral scolaire ─────────────────────────

/** Une phrase adaptée à la classe et deux versions avec une marque familière (mot ou négation). */
export interface Situation {
  readonly correct: string;
  readonly mot: string;
  readonly syntaxe: string;
}

const sit = (correct: string, mot: string, syntaxe: string): Situation => ({ correct, mot, syntaxe });

export const SITUATIONS: readonly Situation[] = [
  sit(
    'Mon camarade n’a pas fini son travail.',
    'Mon copain n’a pas fini son travail.',
    'Mon camarade a pas fini son travail.',
  ),
  sit('Ce livre n’est pas à moi.', 'Ce bouquin n’est pas à moi.', 'Ce livre est pas à moi.'),
  sit('La voiture ne démarre pas.', 'La bagnole ne démarre pas.', 'La voiture démarre pas.'),
  sit('Je n’ai pas peur de parler.', 'Je n’ai pas la frousse de parler.', 'J’ai pas peur de parler.'),
  sit('Ce travail n’est pas terminé.', 'Ce boulot n’est pas terminé.', 'Ce travail est pas terminé.'),
  sit('Mes chaussures ne sont pas sèches.', 'Mes godasses ne sont pas sèches.', 'Mes chaussures sont pas sèches.'),
  sit('L’enfant ne dort pas encore.', 'Le gosse ne dort pas encore.', 'L’enfant dort pas encore.'),
  sit('Ce film n’est pas amusant.', 'Ce film n’est pas rigolo.', 'Ce film est pas amusant.'),
  sit('Je ne vais pas réparer la chaise.', 'Je ne vais pas rafistoler la chaise.', 'Je vais pas réparer la chaise.'),
  sit('Le chien ne joue pas dans la boue.', 'Le chien ne joue pas dans la gadoue.', 'Le chien joue pas dans la boue.'),
];

/** Mots familiers à remplacer au niveau 2, avec un mot courant et des intrus. */
export interface Remplacement {
  readonly familier: string;
  readonly courant: string;
  readonly phrase: string;
  /** Mot familier d’un autre sens, puis mot courant d’un autre sens. */
  readonly intrus: readonly [string, string];
}

const rem = (
  familier: string,
  courant: string,
  phrase: string,
  ...intrus: readonly [string, string]
): Remplacement => ({
  familier,
  courant,
  phrase,
  intrus,
});

export const REMPLACEMENTS: readonly Remplacement[] = [
  rem('gosse', 'enfant', 'Un gosse a posé la question.', 'bouquin', 'voisin'),
  rem('copain', 'camarade', 'Mon copain présente la carte.', 'gosse', 'professeur'),
  rem('bouquin', 'livre', 'J’ai lu ce bouquin pour l’exposé.', 'boulot', 'journal'),
  rem('boulot', 'travail', 'Notre boulot porte sur les volcans.', 'bagnole', 'voyage'),
  rem('bagnole', 'voiture', 'La bagnole pollue moins qu’avant.', 'godasse', 'moto'),
  rem('frousse', 'peur', 'Le héros a la frousse du dragon.', 'gadoue', 'honte'),
  rem('gadoue', 'boue', 'Les soldats marchent dans la gadoue.', 'frousse', 'neige'),
  rem('rafistoler', 'réparer', 'Le marin doit rafistoler la voile.', 'roupiller', 'vendre'),
  rem('roupiller', 'dormir', 'La nuit, le renard va roupiller.', 'rigoler', 'chasser'),
  rem('rigolo', 'amusant', 'Ce personnage est très rigolo.', 'patraque', 'sérieux'),
];

/** Questions familières avec négation : une seule version courante (inversion ou « est-ce que »). */
export interface Double {
  readonly oral: string;
  readonly inversion: string;
  readonly estCeQue: string;
}

const dbl = (oral: string, inversion: string, estCeQue: string): Double => ({ oral, inversion, estCeQue });

export const DOUBLES_ORAL: readonly Double[] = [
  dbl('Pourquoi tu viens pas ?', 'Pourquoi ne viens-tu pas ?', 'Pourquoi est-ce que tu ne viens pas ?'),
  dbl('Pourquoi tu réponds pas ?', 'Pourquoi ne réponds-tu pas ?', 'Pourquoi est-ce que tu ne réponds pas ?'),
  dbl('Pourquoi tu écoutes pas ?', 'Pourquoi n’écoutes-tu pas ?', 'Pourquoi est-ce que tu n’écoutes pas ?'),
  dbl('Pourquoi vous partez pas ?', 'Pourquoi ne partez-vous pas ?', 'Pourquoi est-ce que vous ne partez pas ?'),
  dbl('Pourquoi vous jouez pas ?', 'Pourquoi ne jouez-vous pas ?', 'Pourquoi est-ce que vous ne jouez pas ?'),
  dbl('Pourquoi tu finis pas ?', 'Pourquoi ne finis-tu pas ?', 'Pourquoi est-ce que tu ne finis pas ?'),
  dbl('Pourquoi vous chantez pas ?', 'Pourquoi ne chantez-vous pas ?', 'Pourquoi est-ce que vous ne chantez pas ?'),
  dbl('Pourquoi tu manges pas ?', 'Pourquoi ne manges-tu pas ?', 'Pourquoi est-ce que tu ne manges pas ?'),
];

/** Lignes d'un exposé à reformuler au niveau 5 : la bonne version et deux versions encore familières. */
export interface Reformulation {
  readonly oral: string;
  readonly correct: string;
  readonly partielles: readonly [string, string];
}

const ref = (oral: string, correct: string, ...partielles: readonly [string, string]): Reformulation => ({
  oral,
  correct,
  partielles,
});

export const EXPOSES: readonly { readonly titre: string; readonly lignes: readonly Reformulation[] }[] = [
  {
    titre: 'Exposé sur la forêt',
    lignes: [
      ref(
        'Les gosses connaissent pas ce bois.',
        'Les enfants ne connaissent pas ce bois.',
        'Les enfants connaissent pas ce bois.',
        'Les gosses ne connaissent pas ce bois.',
      ),
      ref(
        'Ce bouquin explique tout.',
        'Ce livre explique tout.',
        'Ce bouquin explique absolument tout.',
        'Ce bouquin nous explique tout.',
      ),
      ref(
        'Pourquoi les arbres tombent ?',
        'Pourquoi les arbres tombent-ils ?',
        'Les arbres, pourquoi ils tombent ?',
        'Pourquoi ils tombent, les arbres ?',
      ),
    ],
  },
  {
    titre: 'Exposé sur un métier',
    lignes: [
      ref(
        'Ce boulot est pas facile.',
        'Ce travail n’est pas facile.',
        'Ce travail est pas facile.',
        'Ce boulot n’est pas facile.',
      ),
      ref(
        'Mon copain a un oncle boulanger.',
        'Mon camarade a un oncle boulanger.',
        'Mon copain, il a un oncle boulanger.',
        'Mon copain possède un oncle boulanger.',
      ),
      ref(
        'Il roupille pas beaucoup.',
        'Il ne dort pas beaucoup.',
        'Il dort pas beaucoup.',
        'Il ne roupille pas beaucoup.',
      ),
    ],
  },
  {
    titre: 'Exposé sur les transports',
    lignes: [
      ref(
        'Une bagnole prend beaucoup de place.',
        'Une voiture prend beaucoup de place.',
        'Une bagnole, ça prend beaucoup de place.',
        'La bagnole prend beaucoup de place.',
      ),
      ref(
        'Le vélo coûte pas cher.',
        'Le vélo ne coûte pas cher.',
        'Le vélo, il coûte pas cher.',
        'Le vélo coûte pas très cher.',
      ),
      ref(
        'Pourquoi les gens marchent peu ?',
        'Pourquoi les gens marchent-ils peu ?',
        'Pourquoi les gens, ils marchent peu ?',
        'Les gens, pourquoi ils marchent peu ?',
      ),
    ],
  },
  {
    titre: 'Exposé sur un roman',
    lignes: [
      ref(
        'Le héros a pas la frousse.',
        'Le héros n’a pas peur.',
        'Le héros a pas peur.',
        'Le héros n’a pas la frousse.',
      ),
      ref(
        'Il rafistole un vieux radeau.',
        'Il répare un vieux radeau.',
        'Il rafistole son vieux radeau.',
        'Il rafistole le vieux radeau.',
      ),
      ref(
        'La fin est rigolote.',
        'La fin est amusante.',
        'La fin, elle est rigolote.',
        'La fin est vraiment rigolote.',
      ),
    ],
  },
];

// ───────────────────────── Discours direct → indirect ─────────────────────────

/** Paroles rapportées avec un verbe au présent (aucun changement de temps). */
export interface Citation {
  readonly sujet: string;
  readonly verbe: string;
  readonly paroles: string;
  readonly mot: 'que' | 'si';
  /** Proposition sans le mot subordonnant : « la grille est ouverte ». */
  readonly suite: string;
  /** La question avec l’inversion, pour le piège. */
  readonly inversee?: string;
}

const cit = (
  [sujet, verbe]: readonly [string, string],
  paroles: string,
  mot: 'que' | 'si',
  suite: string,
  inversee?: string,
): Citation => ({
  sujet,
  verbe,
  paroles,
  mot,
  suite,
  ...(inversee ? { inversee } : {}),
});

export const CITATIONS: readonly Citation[] = [
  cit(['Le gardien', 'explique'], 'La grille est ouverte.', 'que', 'la grille est ouverte'),
  cit(['La libraire', 'précise'], 'Le magasin ferme le soir.', 'que', 'le magasin ferme le soir'),
  cit(['Le maire', 'annonce'], 'La fête commence samedi.', 'que', 'la fête commence samedi'),
  cit(['La capitaine', 'répète'], 'La mer est calme.', 'que', 'la mer est calme'),
  cit(['Le vendeur', 'affirme'], 'Ces melons sont mûrs.', 'que', 'ces melons sont mûrs'),
  cit(['La guide', 'déclare'], 'Le château est ancien.', 'que', 'le château est ancien'),
  cit(['Un touriste', 'demande'], 'Le musée ouvre-t-il ?', 'si', 'le musée ouvre', 'le musée ouvre-t-il'),
  cit(['Une voyageuse', 'demande'], 'Le train est-il parti ?', 'si', 'le train est parti', 'le train est-il parti'),
  cit(['Le cycliste', 'demande'], 'La route est-elle libre ?', 'si', 'la route est libre', 'la route est-elle libre'),
  cit(['La fleuriste', 'demande'], 'Le colis arrive-t-il ?', 'si', 'le colis arrive', 'le colis arrive-t-il'),
];

/** Changement de personne : « je » devient « il » ou « elle ». */
export interface Personnel {
  readonly sujet: string;
  readonly verbe: string;
  readonly paroles: string;
  readonly pronom: 'il' | 'elle';
  /** Verbe transposé à la troisième personne. */
  readonly forme: string;
  /** Terminaison fautive : la forme de la première personne gardée après « il ». */
  readonly formeJe: string;
  /** Reste de la phrase. */
  readonly fin: string;
}

const per = (
  [sujet, verbe]: readonly [string, string],
  pronom: 'il' | 'elle',
  formeJe: string,
  forme: string,
  fin: string,
): Personnel => ({
  sujet,
  verbe,
  paroles: `Je ${formeJe} ${fin}.`,
  pronom,
  forme,
  formeJe,
  fin,
});

export const PERSONNELS: readonly Personnel[] = [
  per(['Le voisin', 'dit'], 'il', 'pars', 'part', 'en voyage'),
  per(['La voisine', 'affirme'], 'elle', 'prends', 'prend', 'le bus'),
  per(['Le jardinier', 'explique'], 'il', 'tonds', 'tond', 'la pelouse'),
  per(['La nageuse', 'répète'], 'elle', 'dors', 'dort', 'huit heures par nuit'),
  per(['Le boulanger', 'précise'], 'il', 'finis', 'finit', 'à midi'),
  per(['La directrice', 'annonce'], 'elle', 'viens', 'vient', 'avec les élèves'),
  per(['Le peintre', 'raconte'], 'il', 'peins', 'peint', 'un grand portrait'),
  per(['La chanteuse', 'ajoute'], 'elle', 'sors', 'sort', 'du théâtre'),
];

/** Introducteur au passé : le temps du verbe cité change. */
export type Changement = 'présent' | 'futur' | 'passé composé';

export interface Transposition {
  readonly sujet: string;
  /** « a dit », « a annoncé » : verbe de parole au passé. */
  readonly intro: string;
  readonly paroles: string;
  readonly pronom: 'il' | 'elle';
  readonly changement: Changement;
  /** Groupe verbal transposé. */
  readonly forme: string;
  /** Formes à ne pas écrire (temps non changé, autre temps). */
  readonly fautes: readonly [string, string];
  readonly fin: string;
}

const tr = (
  changement: Changement,
  [sujet, intro, pronom]: readonly [string, string, 'il' | 'elle'],
  paroles: string,
  [forme, fautes]: readonly [string, readonly [string, string]],
  fin: string,
): Transposition => ({ changement, sujet, intro, pronom, paroles, forme, fautes, fin });

export const TRANSPOSITIONS: readonly Transposition[] = [
  tr(
    'présent',
    ['Le voisin', 'a dit', 'il'],
    'Je finis mon travail.',
    ['finissait', ['finit', 'finira']],
    'son travail',
  ),
  tr(
    'présent',
    ['La guide', 'a expliqué', 'elle'],
    'Je dessine la carte.',
    ['dessinait', ['dessine', 'dessinera']],
    'la carte',
  ),
  tr(
    'présent',
    ['Le marin', 'a répondu', 'il'],
    'Je prépare le bateau.',
    ['préparait', ['prépare', 'préparera']],
    'le bateau',
  ),
  tr(
    'présent',
    ['La cuisinière', 'a précisé', 'elle'],
    'Je cherche le sel.',
    ['cherchait', ['cherche', 'cherchera']],
    'le sel',
  ),
  tr(
    'futur',
    ['Le maire', 'a annoncé', 'il'],
    'Je parlerai aux habitants.',
    ['parlerait', ['parlera', 'parlait']],
    'aux habitants',
  ),
  tr(
    'futur',
    ['La directrice', 'a promis', 'elle'],
    'Je viendrai à la fête.',
    ['viendrait', ['viendra', 'venait']],
    'à la fête',
  ),
  tr(
    'futur',
    ['Le facteur', 'a assuré', 'il'],
    'Je passerai avant midi.',
    ['passerait', ['passera', 'passait']],
    'avant midi',
  ),
  tr(
    'futur',
    ['La capitaine', 'a déclaré', 'elle'],
    'Je prendrai la barre.',
    ['prendrait', ['prendra', 'prenait']],
    'la barre',
  ),
  tr(
    'passé composé',
    ['Le libraire', 'a raconté', 'il'],
    'J’ai reçu les livres.',
    ['avait reçu', ['a reçu', 'recevait']],
    'les livres',
  ),
  tr(
    'passé composé',
    ['La voyageuse', 'a expliqué', 'elle'],
    'J’ai perdu la carte.',
    ['avait perdu', ['a perdu', 'perdait']],
    'la carte',
  ),
  tr(
    'passé composé',
    ['Le gardien', 'a affirmé', 'il'],
    'J’ai fermé la grille.',
    ['avait fermé', ['a fermé', 'fermait']],
    'la grille',
  ),
  tr(
    'passé composé',
    ['La peintre', 'a répété', 'elle'],
    'J’ai peint ce mur.',
    ['avait peint', ['a peint', 'peignait']],
    'ce mur',
  ),
];

/** Paroles avec un repère de temps : le verbe et le repère changent. */
export interface Repere {
  readonly sujet: string;
  readonly intro: string;
  readonly pronom: 'il' | 'elle';
  readonly paroles: string;
  readonly forme: string;
  /** « demain » ou « hier » : le repère à transposer. */
  readonly repere: 'demain' | 'hier';
  readonly fin: string;
}

const rp = (
  [sujet, intro, pronom]: readonly [string, string, 'il' | 'elle'],
  paroles: string,
  forme: string,
  repere: 'demain' | 'hier',
  fin: string,
): Repere => ({ sujet, intro, pronom, paroles, forme, repere, fin });

export const REPERES: readonly Repere[] = [
  rp(['Le guide', 'a annoncé', 'il'], 'Je reviendrai demain.', 'reviendrait', 'demain', ''),
  rp(['La voisine', 'a expliqué', 'elle'], 'J’ai fini hier.', 'avait fini', 'hier', ''),
  rp(['Le peintre', 'a promis', 'il'], 'Je terminerai la toile demain.', 'terminerait', 'demain', 'la toile'),
  rp(['La nageuse', 'a raconté', 'elle'], 'J’ai gagné la course hier.', 'avait gagné', 'hier', 'la course'),
  rp(['Le maire', 'a déclaré', 'il'], 'Je visiterai le port demain.', 'visiterait', 'demain', 'le port'),
  rp(['La libraire', 'a précisé', 'elle'], 'J’ai rangé les cartons hier.', 'avait rangé', 'hier', 'les cartons'),
  rp(['Le marin', 'a assuré', 'il'], 'Je réparerai le filet demain.', 'réparerait', 'demain', 'le filet'),
  rp(['La directrice', 'a dit', 'elle'], 'J’ai appelé les parents hier.', 'avait appelé', 'hier', 'les parents'),
];

export const REPERE_TRANSPOSE: Record<Repere['repere'], readonly string[]> = {
  demain: ['le lendemain', 'le jour suivant', 'le jour d’après'],
  hier: ['la veille', 'le jour précédent', 'le jour d’avant'],
};

// ───────────────────────── Alternance ─────────────────────────

/** Une réplique, citée telle quelle ou intégrée à la phrase. */
export interface Replique4e {
  readonly sujet: string;
  readonly verbe: string;
  readonly paroles: string;
  readonly mot: 'que' | 'si' | 'où' | 'quand';
  readonly suite: string;
  /** La proposition avec l’inversion ou le point d’interrogation (piège). */
  readonly inversee: string;
}

const r4 = (
  [sujet, verbe]: readonly [string, string],
  paroles: string,
  mot: Replique4e['mot'],
  suite: string,
  inversee: string,
): Replique4e => ({ sujet, verbe, paroles, mot, suite, inversee });

export const direct4 = (r: Replique4e): string => `${r.sujet} ${r.verbe} : « ${r.paroles} »`;
const liaison = (r: Replique4e): string => (r.mot === 'que' && /^[aàâeéèêiîouh]/i.test(r.suite) ? 'qu’' : `${r.mot} `);
export const proposition4 = (r: Replique4e): string => `${liaison(r)}${r.suite}`;
export const indirect4 = (r: Replique4e): string => `${r.sujet} ${r.verbe} ${proposition4(r)}.`;

export interface Echange {
  readonly titre: string;
  readonly premiere: Replique4e;
  readonly seconde: Replique4e;
}

const ech = (titre: string, premiere: Replique4e, seconde: Replique4e): Echange => ({ titre, premiere, seconde });

export const ECHANGES: readonly Echange[] = [
  ech(
    'Au port',
    r4(['La capitaine', 'demande'], 'La marée monte-t-elle ?', 'si', 'la marée monte', 'la marée monte-t-elle'),
    r4(['Le pêcheur', 'répond'], 'La barque est prête.', 'que', 'la barque est prête', 'la barque est-elle prête'),
  ),
  ech(
    'À la gare',
    r4(['Un voyageur', 'demande'], 'Le train est-il parti ?', 'si', 'le train est parti', 'le train est-il parti'),
    r4(['L’agent', 'répond'], 'Le quai est fermé.', 'que', 'le quai est fermé', 'le quai est-il fermé'),
  ),
  ech(
    'Au musée',
    r4(['La visiteuse', 'demande'], 'Où va-t-il ?', 'où', 'il va', 'va-t-il'),
    r4(['Le gardien', 'explique'], 'La porte est fermée.', 'que', 'la porte est fermée', 'la porte est-elle fermée'),
  ),
  ech(
    'Au marché',
    r4(['Le client', 'demande'], 'Quand revient-il ?', 'quand', 'il revient', 'revient-il'),
    r4(['La marchande', 'affirme'], 'Il viendra demain.', 'que', 'il viendra demain', 'viendra-t-il demain'),
  ),
  ech(
    'Au refuge',
    r4(
      ['Un randonneur', 'demande'],
      'Le sentier est-il ouvert ?',
      'si',
      'le sentier est ouvert',
      'le sentier est-il ouvert',
    ),
    r4(['La guide', 'annonce'], 'La neige arrive.', 'que', 'la neige arrive', 'la neige arrive-t-elle'),
  ),
  ech(
    'Au théâtre',
    r4(
      ['La spectatrice', 'demande'],
      'La pièce commence-t-elle ?',
      'si',
      'la pièce commence',
      'la pièce commence-t-elle',
    ),
    r4(['L’ouvreur', 'répond'], 'Le rideau va se lever.', 'que', 'le rideau va se lever', 'le rideau va-t-il se lever'),
  ),
  ech(
    'À la ferme',
    r4(['L’apprentie', 'demande'], 'Où dort-il ?', 'où', 'il dort', 'dort-il'),
    r4(
      ['La fermière', 'précise'],
      'La grange lui sert de maison.',
      'que',
      'la grange lui sert de maison',
      'la grange lui sert-elle de maison',
    ),
  ),
  ech(
    'À la bibliothèque',
    r4(
      ['Un élève', 'demande'],
      'Cet atlas est-il disponible ?',
      'si',
      'cet atlas est disponible',
      'cet atlas est-il disponible',
    ),
    r4(
      ['La documentaliste', 'assure'],
      'La carte est complète.',
      'que',
      'la carte est complète',
      'la carte est-elle complète',
    ),
  ),
];
