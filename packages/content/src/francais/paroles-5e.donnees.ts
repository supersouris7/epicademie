/**
 * Données du chapitre « Paroles rapportées et registres » (5e) : faits cités et phrases écrites pour l'exercice
 * (aucun prénom). Chaque fait porte l'identifiant de sa source (registre `sources.ts`) et sa citation exacte.
 */
import type { Sens } from '../types.ts';
import type { Fait } from './phrases.donnees.ts';

const PROGRAMME = 'francais-cycle4-2026';
const GRAMMAIRE = 'eduscol-grammaire-francais';

const fait =
  (source: string) =>
  (id: string, citation: string): Fait => ({ id, source, citation });
const prog = fait(PROGRAMME);
const gram = fait(GRAMMAIRE);
const acad = (article: string, citation: string): Fait => fait(`academie-${article}`)(`p5-mot-${article}`, citation);
const tlfi = (id: string, article: string, citation: string): Fait => fait(`cnrtl-${article}`)(id, citation);

const REGLES: readonly Fait[] = [
  prog('p5-identifier', 'Identifier des paroles rapportées aux discours direct et indirect.'),
  prog('p5-inserer', 'Insérer des paroles au discours direct dans un texte.'),
  prog('p5-registres', 'Observer et distinguer les registres de langue et ajuster ses choix au contexte'),
  prog(
    'p5-ecrit-oral',
    'Découvrir et comprendre les différences entre grammaire de l’écrit et grammaire de l’oral (registre de langue, syntaxe, langue écrite ou parlée plus ou moins normée, contexte d’énonciation).',
  ),
  prog(
    'p5-spontane',
    'Les élèves apprennent à distinguer l’oral spontané, ou en interaction, de l’écrit en admettant la possibilité de redites, de corrections, de pauses et d’interruptions.',
  ),
  prog(
    'p5-syntaxe-orale',
    'Ils distinguent la syntaxe de l’oral, qui repose notamment sur des phénomènes de répétition, de thématisation (mise en relief d’une idée) et d’emphase, de celle de l’écrit.',
  ),
  tlfi(
    'p5-direct',
    'discours',
    "Discours direct. Mode d'expression selon lequel un narrateur rapporte les propos d'autrui dans leur forme originale.",
  ),
  tlfi(
    'p5-indirect',
    'discours',
    "Discours indirect. Mode d'expression selon lequel un narrateur rapporte les propos d'autrui en les faisant entrer dans la dépendance grammaticale de son propre énoncé",
  ),
  gram(
    'p5-interro-indirecte',
    'L’interrogation indirecte est une construction interrogative en proposition subordonnée, qui n’est jamais marquée ni par un point d’interrogation ni par l’inversion du sujet.',
  ),
  tlfi(
    'p5-deux-points',
    'deux-points',
    'Signe de ponctuation constitué de deux points superposés, servant à introduire un énoncé du discours direct, une citation, une énumération, une explication.',
  ),
  acad(
    'guillemet',
    "Signe typographique, composé de deux petits crochets, qu'on emploie pour marquer le début d'une citation («), puis, dans le sens opposé, pour en marquer la fin (»).",
  ),
  tlfi(
    'p5-tiret',
    'tiret',
    "Petit trait horizontal qui détache une phrase, une proposition ou indiquant en remplacement du point de suspension le changement de sujet ou le changement d'interlocuteur dans un dialogue.",
  ),
  acad('incise', "Type de proposition incidente qui indique qu'on rapporte les paroles ou la pensée de quelqu'un."),
  gram(
    'p5-incise-exemple',
    'je comprends, dit-elle, il faut partir. La proposition dit-elle est nommée proposition « incise ».',
  ),
  gram(
    'p5-trois-registres',
    'On distingue usuellement trois registres de langue : familier (canasson), courant (cheval) et soutenu (destrier).',
  ),
  gram(
    'p5-bagnole',
    'des synonymes peuvent également se distinguer en termes de registres de langue (livre/bouquin, voiture/bagnole).',
  ),
  gram('p5-humer', 'humer a une connotation plus soutenue que sentir'),
  fait('academie-registre')(
    'p5-registre-familier',
    'Les niveaux de langue trivial, argotique, populaire appartiennent au registre familier.',
  ),
  fait('academie-registre')(
    'p5-registre-coursier',
    'Les mots « canasson », « cheval » et « coursier » sont des synonymes de registre différent.',
  ),
  tlfi('p5-soutenu', 'soutenu', 'Qui reste constamment élevé et noble en évitant toute familiarité.'),
  gram(
    'p5-question-orale',
    'Dans le cas d’une interrogation au moyen d’un adverbe interrogatif, l’absence d’inversion du sujet est caractéristique d’un registre de langue familier ou de l’oral (Pourquoi tu vas à la plage ?).',
  ),
  gram('p5-on', 'Dans la langue orale, son usage tend à supplanter l’utilisation de nous.'),
  tlfi('p5-sans-ne', 'pas', "l'ell. de la nég. est très fréq. dans la lang. fam."),
  tlfi(
    'p5-ca',
    'cela',
    'cela est synon. de ceci et le remplace de plus en plus dans la lang. parlée, très souvent sous la forme abrégée ça.',
  ),
  gram(
    'p5-detachement',
    'Le détachement d’un constituant de la phrase consiste à placer en tête de phrase ou en fin de phrase le constituant que l’on souhaite mettre en relief et à le détacher par une virgule du reste de la phrase.',
  ),
];

// ───────────────────────── Registres : mots ─────────────────────────

export type Registre = 'familier' | 'courant' | 'soutenu';
export const REGISTRES: readonly Registre[] = ['familier', 'courant', 'soutenu'];

export interface Mot {
  /** Mot marqué (familier ou soutenu). */
  readonly mot: string;
  readonly registre: 'familier' | 'soutenu';
  /** Équivalent courant, avec son déterminant éventuel. */
  readonly courant: string;
  /** Phrase avec le mot marqué ; la même avec le mot courant. */
  readonly phrase: string;
  readonly neutre: string;
  readonly fait: string;
}

const mot = (
  m: string,
  registre: 'familier' | 'soutenu',
  courant: string,
  [phrase, neutre]: readonly [string, string],
  f = `p5-mot-${m}`,
): Mot => ({ mot: m, registre, courant, phrase, neutre, fait: f });

const MOTS_ACAD: readonly Fait[] = [
  acad('gosse', 'Familier. Enfant, jeune garçon ou petite fille.'),
  acad('copain', "Familier. Camarade d'école, de travail, de jeux ; compagnon."),
  acad('rigoler', 'Familier. 1. S’amuser, prendre du bon temps ; rire sans retenue, sans réserve.'),
  acad('rigolo', 'Familier. I. Adjectif. Drôle, amusant.'),
  acad('frousse', 'Familier. Très grande peur.'),
  acad('gadoue', 'Familier. Terre détrempée, boue.'),
  acad('rafistoler', 'Familier. Réparer avec des moyens de fortune, sommairement.'),
  acad('bobo', 'Familier. Douleur physique et, spécialement, petite blessure sans gravité'),
  acad(
    'patraque',
    'Familier. 1. Nom féminin. Vieilli. Machine usée, qui fonctionne mal ; en particulier, vieille horloge ou vieille montre détraquée. 2. Adjectif. En piètre forme ou légèrement souffrant.',
  ),
  acad(
    'raler',
    'Familier. Manifester par des récriminations sa mauvaise humeur, son mécontentement ; protester bruyamment',
  ),
  acad('boulot', 'Populaire. Travail.'),
  acad('bagnole', 'Populaire. Voiture automobile.'),
  tlfi('p5-mot-bouquin', 'bouquin', 'fam. Livre, en général.'),
  acad('godasse', 'Populaire. Chaussure.'),
  acad('roupiller', 'Populaire. Dormir.'),
  acad('coursier', 'Cheval de belle allure et de grande taille.'),
  acad('nef', "S'emploie particulièrement dans la langue soutenue, le style poétique."),
  acad('nuee', "Nuage étendu, épais. S'emploie dans la langue soutenue."),
  tlfi(
    'p5-mot-courroux',
    'courroux',
    "Courroux se rencontre surtout en poésie et dans le style soutenu à la différence de colère, dont l'emploi est plus courant.",
  ),
  tlfi('p5-mot-labeur', 'labeur', 'Labeur est employé comme synon. de travail dans le style soutenu'),
];

export const MOTS: readonly Mot[] = [
  mot('gosse', 'familier', 'enfant', ['Le gosse attend le bus.', 'L’enfant attend le bus.']),
  mot('copain', 'familier', 'camarade', ['Mon copain habite près du parc.', 'Mon camarade habite près du parc.']),
  mot('rigoler', 'familier', 'rire', ['Nous allons bien rigoler.', 'Nous allons bien rire.']),
  mot('rigolo', 'familier', 'amusant', ['Ce film est rigolo.', 'Ce film est amusant.']),
  mot('frousse', 'familier', 'peur', ['J’ai eu la frousse dans le noir.', 'J’ai eu peur dans le noir.']),
  mot('gadoue', 'familier', 'boue', ['Le vélo roule dans la gadoue.', 'Le vélo roule dans la boue.']),
  mot('bobo', 'familier', 'blessure', ['Il a un bobo au genou.', 'Il a une blessure au genou.']),
  mot('rafistoler', 'familier', 'réparer', ['Je vais rafistoler ma chaise.', 'Je vais réparer ma chaise.']),
  mot('patraque', 'familier', 'malade', ['Mon voisin se sent patraque.', 'Mon voisin se sent malade.']),
  mot('râler', 'familier', 'protester', ['Il ne cesse de râler.', 'Il ne cesse de protester.'], 'p5-mot-raler'),
  mot('boulot', 'familier', 'travail', ['Elle a fini son boulot.', 'Elle a fini son travail.']),
  mot(
    'godasses',
    'familier',
    'chaussures',
    ['Mes godasses sont mouillées.', 'Mes chaussures sont mouillées.'],
    'p5-mot-godasse',
  ),
  mot('roupiller', 'familier', 'dormir', ['Le chat va roupiller au soleil.', 'Le chat va dormir au soleil.']),
  mot('bouquin', 'familier', 'livre', ['Prête-moi ton bouquin.', 'Prête-moi ton livre.']),
  mot('bagnole', 'familier', 'voiture', [
    'La bagnole est garée devant l’école.',
    'La voiture est garée devant l’école.',
  ]),
  mot(
    'canasson',
    'familier',
    'cheval',
    ['Le canasson avance au pas.', 'Le cheval avance au pas.'],
    'p5-trois-registres',
  ),
  mot(
    'destrier',
    'soutenu',
    'cheval',
    ['Le destrier avance au pas.', 'Le cheval avance au pas.'],
    'p5-trois-registres',
  ),
  mot(
    'coursier',
    'soutenu',
    'cheval',
    ['Le fier coursier galope dans la plaine.', 'Le fier cheval galope dans la plaine.'],
    'p5-registre-coursier',
  ),
  mot('courroux', 'soutenu', 'colère', ['Le roi cache son courroux.', 'Le roi cache sa colère.']),
  mot('labeur', 'soutenu', 'travail', ['Le paysan reprend son labeur.', 'Le paysan reprend son travail.']),
  mot('nef', 'soutenu', 'navire', ['La nef quitte le port.', 'Le navire quitte le port.']),
  mot('nuée', 'soutenu', 'nuage', ['Une nuée couvre la montagne.', 'Un nuage couvre la montagne.'], 'p5-mot-nuee'),
  mot('humer', 'soutenu', 'sentir', ['Elle aime humer les roses.', 'Elle aime sentir les roses.'], 'p5-humer'),
];

export const FAITS_PAROLES_5E: readonly Fait[] = [...REGLES, ...MOTS_ACAD];

export const faitParoles = (id: string): Fait => {
  const x = FAITS_PAROLES_5E.find((y) => y.id === id);
  if (!x) throw new Error(`fait inconnu : ${id}`);
  return x;
};

/** Sources (programme + documents officiels) des faits cités par une notion. */
export const sourcesParoles = (faits: readonly string[]): string[] => [
  ...new Set([PROGRAMME, ...faits.map((id) => faitParoles(id).source)]),
];

// ───────────────────────── Paroles rapportées ─────────────────────────

export interface Replique {
  /** Celui qui parle, en tête de phrase. */
  readonly sujet: string;
  readonly verbe: string;
  readonly paroles: string;
  readonly direct: string;
  readonly indirect: string;
}

const rep = (sujet: string, verbe: string, paroles: string, indirect: string): Replique => ({
  sujet,
  verbe,
  paroles,
  direct: `${sujet} ${verbe} : « ${paroles} »`,
  indirect: `${sujet} ${verbe} ${indirect}`,
});

export const REPLIQUES: readonly Replique[] = [
  rep('La guide', 'annonce', 'Le musée ferme à six heures.', 'que le musée ferme à six heures.'),
  rep('Le gardien', 'explique', 'La grille reste ouverte.', 'que la grille reste ouverte.'),
  rep('Mon voisin', 'demande', 'La piscine ouvre-t-elle ?', 'si la piscine ouvre.'),
  rep('La capitaine', 'répète', 'Le départ approche.', 'que le départ approche.'),
  rep('Le facteur', 'répond', 'La lettre arrive demain.', 'que la lettre arrive demain.'),
  rep('La libraire', 'précise', 'Le magasin ouvre le lundi.', 'que le magasin ouvre le lundi.'),
  rep('Un passant', 'demande', 'Le bus passe-t-il ici ?', 'si le bus passe ici.'),
  rep('La cuisinière', 'ajoute', 'La soupe est prête.', 'que la soupe est prête.'),
  rep('Le maire', 'déclare', 'La fête aura lieu samedi.', 'que la fête aura lieu samedi.'),
  rep('La vendeuse', 'affirme', 'Ces pommes sont fraîches.', 'que ces pommes sont fraîches.'),
  rep('Le jardinier', 'raconte', 'Les roses poussent vite.', 'que les roses poussent vite.'),
  rep('L’arbitre', 'confirme', 'Le match reprend.', 'que le match reprend.'),
];

/** Phrases de récit : personne ne parle. */
export const RECITS_SANS_PAROLES: readonly string[] = [
  'La guide ferme la porte du musée.',
  'Le gardien traverse la cour.',
  'Mon voisin arrose ses fleurs.',
  'La capitaine observe la mer.',
  'Le facteur pose son vélo.',
  'La libraire range les livres.',
  'La cuisinière coupe les légumes.',
  'Le jardinier ratisse l’allée.',
];

/** Phrases pièges du niveau 4 : le verbe vient après les paroles, ou la question est indirecte. */
export interface Piegee {
  readonly phrase: string;
  readonly type: 'direct' | 'indirect';
  /** Écritures du verbe (ou groupe verbal) qui introduit les paroles. */
  readonly verbes: readonly string[];
}

export const PIEGEES: readonly Piegee[] = [
  { phrase: '« La salle est prête », annonce le gardien.', type: 'direct', verbes: ['annonce'] },
  { phrase: '« Le train part », explique la voyageuse.', type: 'direct', verbes: ['explique'] },
  { phrase: '« Où est la gare ? » demande un touriste.', type: 'direct', verbes: ['demande'] },
  { phrase: '« Je reviens ce soir », promet-elle.', type: 'direct', verbes: ['promet', 'promet-elle'] },
  { phrase: '« La mer est calme », affirme le pêcheur.', type: 'direct', verbes: ['affirme'] },
  { phrase: '« Quel beau jardin ! » s’écrie la visiteuse.', type: 'direct', verbes: ['s’écrie', "s'écrie", 'écrie'] },
  { phrase: 'Le touriste demande où se trouve la gare.', type: 'indirect', verbes: ['demande'] },
  {
    phrase: 'La visiteuse veut savoir si le jardin ouvre.',
    type: 'indirect',
    verbes: ['veut savoir', 'savoir', 'veut'],
  },
  { phrase: 'Le pêcheur affirme que la mer est calme.', type: 'indirect', verbes: ['affirme'] },
  { phrase: 'La voyageuse explique que le train part.', type: 'indirect', verbes: ['explique'] },
  { phrase: 'Le gardien demande qui a laissé ce sac.', type: 'indirect', verbes: ['demande'] },
  { phrase: 'La directrice annonce que la salle est prête.', type: 'indirect', verbes: ['annonce'] },
];

/** Textes du niveau 5 : trois passages à reconnaître, désignés par une lettre. */
export interface Extrait {
  readonly titre: string;
  readonly passages: readonly (readonly [string, 'direct' | 'indirect', string])[];
}

export const EXTRAITS: readonly Extrait[] = [
  {
    titre: 'Au refuge',
    passages: [
      ['« La neige arrive », annonce la guide.', 'direct', 'annonce'],
      ['Un randonneur demande si le sentier reste ouvert.', 'indirect', 'demande'],
      ['La guide répond que le passage est fermé.', 'indirect', 'répond'],
    ],
  },
  {
    titre: 'Sur le port',
    passages: [
      ['Le capitaine explique que la marée monte.', 'indirect', 'explique'],
      ['Le mousse demande : « Partons-nous ce soir ? »', 'direct', 'demande'],
      ['« Pas avant l’aube », répond le capitaine.', 'direct', 'répond'],
    ],
  },
  {
    titre: 'Au marché',
    passages: [
      ['La marchande crie : « Mes melons sont mûrs ! »', 'direct', 'crie'],
      ['Un client veut savoir si elle vend des figues.', 'indirect', 'veut savoir'],
      ['La marchande affirme qu’il n’en reste plus.', 'indirect', 'affirme'],
    ],
  },
  {
    titre: 'À la bibliothèque',
    passages: [
      ['La bibliothécaire murmure : « Parlez moins fort. »', 'direct', 'murmure'],
      ['Un élève explique qu’il cherche un atlas.', 'indirect', 'explique'],
      ['« Il est au fond de la salle », précise-t-elle.', 'direct', 'précise'],
    ],
  },
  {
    titre: 'Chez le vétérinaire',
    passages: [
      ['Le vétérinaire demande si le chien mange bien.', 'indirect', 'demande'],
      ['« Il mange très peu », répond sa maîtresse.', 'direct', 'répond'],
      ['Le vétérinaire déclare que ce n’est pas grave.', 'indirect', 'déclare'],
    ],
  },
  {
    titre: 'Au théâtre',
    passages: [
      ['« Le rideau se lève », chuchote une spectatrice.', 'direct', 'chuchote'],
      ['Son voisin demande qui joue le roi.', 'indirect', 'demande'],
      ['Elle répond que c’est un jeune comédien.', 'indirect', 'répond'],
    ],
  },
];

// ───────────────────────── Dialogue : ponctuation ─────────────────────────

export interface Dialogue {
  readonly locuteur: string;
  readonly verbe: string;
  readonly question: string;
  readonly autre: string;
  /** Début et fin de la réponse, de part et d'autre de l'incise. */
  readonly debut: string;
  readonly fin: string;
}

const dia = (
  locuteur: string,
  verbe: string,
  question: string,
  [debut, autre, fin]: readonly [string, string, string],
): Dialogue => ({ locuteur, verbe, question, autre, debut, fin });

export const DIALOGUES: readonly Dialogue[] = [
  dia('Le marin', 'demande', 'Pars-tu demain ?', ['Oui', 'le mousse', 'dès le lever du jour.']),
  dia('La guide', 'demande', 'Voyez-vous le château ?', ['Oui', 'un visiteur', 'juste derrière les arbres.']),
  dia('Le boulanger', 'demande', 'Voulez-vous du pain ?', ['Non', 'la cliente', 'seulement une brioche.']),
  dia('La directrice', 'demande', 'La salle est-elle prête ?', ['Presque', 'le gardien', 'il manque deux chaises.']),
  dia('Le facteur', 'demande', 'Habitez-vous ici ?', ['Non', 'la passante', 'je visite le quartier.']),
  dia('La vétérinaire', 'demande', 'Le chat dort-il bien ?', ['Oui', 'son maître', 'toute la nuit.']),
  dia('Un touriste', 'demande', 'Où est la gare ?', ['Tout droit', 'la passante', 'après le pont.']),
  dia('La capitaine', 'demande', 'Voit-on la côte ?', ['Pas encore', 'le marin', 'la brume est épaisse.']),
  dia('Le libraire', 'demande', 'Cherchez-vous un roman ?', ['Oui', 'le lecteur', 'un récit d’aventures.']),
];

// ───────────────────────── Oral et écrit ─────────────────────────

export type Trait = 'sans-ne' | 'question' | 'on' | 'ca' | 'detachement' | 'hesitation';

export const NOM_TRAIT: Record<Trait, string> = {
  'sans-ne': 'La négation perd « ne »',
  question: 'La question garde l’ordre sujet puis verbe',
  on: '« On » prend la place de « nous »',
  ca: '« Ça » prend la place de « cela »',
  detachement: 'Un élément est détaché puis repris',
  hesitation: 'La parole hésite et se répète',
};

export const FAIT_TRAIT: Record<Trait, string> = {
  'sans-ne': 'p5-sans-ne',
  question: 'p5-question-orale',
  on: 'p5-on',
  ca: 'p5-ca',
  detachement: 'p5-detachement',
  hesitation: 'p5-spontane',
};

export interface Paire {
  readonly trait: Trait;
  readonly oral: string;
  readonly ecrit: string;
}

const p = (trait: Trait, oral: string, ecrit: string): Paire => ({ trait, oral, ecrit });

/** Chaque tournure de l'oral n'a qu'un seul des six traits. */
export const PAIRES_ORALES: readonly Paire[] = [
  p('sans-ne', 'Je comprends pas la consigne.', 'Je ne comprends pas la consigne.'),
  p('sans-ne', 'Il vient pas ce soir.', 'Il ne vient pas ce soir.'),
  p('sans-ne', 'Nous avons pas fini.', 'Nous n’avons pas fini.'),
  p('sans-ne', 'Elle trouve pas son sac.', 'Elle ne trouve pas son sac.'),
  p('question', 'Pourquoi tu cries ?', 'Pourquoi cries-tu ?'),
  p('question', 'Quand tu pars ?', 'Quand pars-tu ?'),
  p('question', 'Comment vous faites ?', 'Comment faites-vous ?'),
  p('question', 'Où tu vas ?', 'Où vas-tu ?'),
  p('on', 'On part à huit heures.', 'Nous partons à huit heures.'),
  p('on', 'On visite le musée demain.', 'Nous visitons le musée demain.'),
  p('on', 'On attend le bus.', 'Nous attendons le bus.'),
  p('on', 'On chante dans la salle.', 'Nous chantons dans la salle.'),
  p('ca', 'Ça m’intéresse beaucoup.', 'Cela m’intéresse beaucoup.'),
  p('ca', 'Ça dépend du temps.', 'Cela dépend du temps.'),
  p('ca', 'Ça paraît difficile.', 'Cela paraît difficile.'),
  p('ca', 'Ça change tout.', 'Cela change tout.'),
  p('detachement', 'Mon frère, il adore le judo.', 'Mon frère adore le judo.'),
  p('detachement', 'Ce film, il est très long.', 'Ce film est très long.'),
  p('detachement', 'La voisine, elle jardine souvent.', 'La voisine jardine souvent.'),
  p('detachement', 'Les billets, ils sont vendus.', 'Les billets sont vendus.'),
  p('hesitation', 'Je voulais, euh, je voulais te remercier.', 'Je voulais te remercier.'),
  p('hesitation', 'Le train… le train arrive bientôt.', 'Le train arrive bientôt.'),
  p('hesitation', 'Nous sommes, euh, nous sommes prêts.', 'Nous sommes prêts.'),
  p('hesitation', 'Il faut… il faut fermer la porte.', 'Il faut fermer la porte.'),
];

/** Phrases écrites soignées sans trait de l'oral, pour comparer. */
export const ECRITES: readonly string[] = [
  'Le jardinier n’arrose pas le soir.',
  'Quand reviendrez-vous ?',
  'Nous préparons un exposé.',
  'Cela demande de la patience.',
  'La rivière déborde au printemps.',
  'Les élèves lisent en silence.',
  'Pourquoi la porte est-elle ouverte ?',
  'Le spectacle commence bientôt.',
];

/** Réécritures du niveau 3 : un seul changement, un ou deux trous. */
export interface Reecriture {
  readonly oral: string;
  readonly parts: readonly string[];
  readonly reponses: readonly (readonly string[])[];
  readonly trait: Trait;
}

const r = (trait: Trait, oral: string, parts: readonly string[], ...reponses: (readonly string[])[]): Reecriture => ({
  trait,
  oral,
  parts,
  reponses,
});

export const REECRITURES: readonly Reecriture[] = [
  r('sans-ne', 'Je sais pas.', ['Je ', ' sais pas.'], ['ne']),
  r('sans-ne', 'Il court pas.', ['Il ', ' court pas.'], ['ne']),
  r('sans-ne', 'Vous avez pas compris.', ['Vous ', 'avez pas compris.'], ['n’', "n'"]),
  r('on', 'On part à midi.', ['', ' ', ' à midi.'], ['Nous'], ['partons']),
  r('on', 'On reste ici.', ['', ' ', ' ici.'], ['Nous'], ['restons']),
  r('on', 'On finit le jeu.', ['', ' ', ' le jeu.'], ['Nous'], ['finissons']),
  r('ca', 'Ça suffit.', ['', ' suffit.'], ['Cela']),
  r('ca', 'Ça me plaît.', ['', ' me plaît.'], ['Cela']),
  r('question', 'Pourquoi tu pleures ?', ['Pourquoi ', '-', ' ?'], ['pleures'], ['tu']),
  r('question', 'Quand vous arrivez ?', ['Quand ', '-', ' ?'], ['arrivez'], ['vous']),
  r('question', 'Où tu habites ?', ['Où ', '-', ' ?'], ['habites'], ['tu']),
];

/** Niveau 4 : deux changements dans la même phrase. */
export const DOUBLES: readonly Omit<Reecriture, 'trait'>[] = [
  { oral: 'On vient pas.', parts: ['', ' ', ' ', ' pas.'], reponses: [['Nous'], ['ne'], ['venons']] },
  { oral: 'On sait pas.', parts: ['', ' ', ' ', ' pas.'], reponses: [['Nous'], ['ne'], ['savons']] },
  { oral: 'On part pas.', parts: ['', ' ', ' ', ' pas.'], reponses: [['Nous'], ['ne'], ['partons']] },
  { oral: 'Ça change pas.', parts: ['', ' ', ' change pas.'], reponses: [['Cela'], ['ne']] },
  { oral: 'Ça compte pas.', parts: ['', ' ', ' compte pas.'], reponses: [['Cela'], ['ne']] },
  { oral: 'Pourquoi tu viens pas ?', parts: ['Pourquoi ', ' ', '-', ' pas ?'], reponses: [['ne'], ['viens'], ['tu']] },
  {
    oral: 'Pourquoi vous jouez pas ?',
    parts: ['Pourquoi ', ' ', '-', ' pas ?'],
    reponses: [['ne'], ['jouez'], ['vous']],
  },
];

/** Niveau 5 : transcription d'un message oral, un trait par ligne. */
export const MESSAGES_ORAUX: readonly { readonly titre: string; readonly lignes: readonly Paire[] }[] = [
  {
    titre: 'Message au sujet de la sortie',
    lignes: [
      p('on', 'On arrive à neuf heures.', 'Nous arrivons à neuf heures.'),
      p('sans-ne', 'Le car part pas avant.', 'Le car ne part pas avant.'),
      p('ca', 'Ça convient à tous.', 'Cela convient à tous.'),
    ],
  },
  {
    titre: 'Message au sujet du match',
    lignes: [
      p('detachement', 'Le match, il est reporté.', 'Le match est reporté.'),
      p('on', 'On joue samedi.', 'Nous jouons samedi.'),
      p('question', 'Pourquoi tu réponds ?', 'Pourquoi réponds-tu ?'),
    ],
  },
  {
    titre: 'Message au sujet de l’exposé',
    lignes: [
      p('hesitation', 'L’exposé, euh, l’exposé est fini.', 'L’exposé est fini.'),
      p('sans-ne', 'Il manque pas de pages.', 'Il ne manque pas de pages.'),
      p('ca', 'Ça paraît complet.', 'Cela paraît complet.'),
    ],
  },
  {
    titre: 'Message au sujet du voyage',
    lignes: [
      p('question', 'Quand vous rentrez ?', 'Quand rentrez-vous ?'),
      p('detachement', 'La valise, elle est lourde.', 'La valise est lourde.'),
      p('on', 'On attend la réponse.', 'Nous attendons la réponse.'),
    ],
  },
];

// ───────────────────────── Sens des notions ─────────────────────────

export const SENS_PAROLES = {
  discours: {
    type: 'usage',
    text: 'Le discours direct permet à un narrateur de rapporter des propos dans leur forme originale.',
    source: 'cnrtl-discours',
    citation:
      "Discours direct. Mode d'expression selon lequel un narrateur rapporte les propos d'autrui dans leur forme originale.",
  },
  ponctuation: {
    type: 'histoire',
    text: 'Le mot « guillemet » viendrait de Guillaume, nom de l’imprimeur à qui on attribue ce signe.',
    source: 'academie-guillemet',
    citation:
      "Probablement diminutif de Guillaume, prénom ou nom de l'imprimeur à qui on attribue l'invention de ce signe.",
  },
  registres: {
    type: 'savais-tu',
    text: '« Canasson », « cheval » et « coursier » sont des synonymes de registres différents.',
    source: 'academie-registre',
    citation: 'Les mots « canasson », « cheval » et « coursier » sont des synonymes de registre différent.',
  },
  oral: {
    type: 'savais-tu',
    text: 'Quand on parle spontanément, on peut redire, se corriger, faire des pauses ou être interrompu.',
    source: PROGRAMME,
    citation:
      'distinguer l’oral spontané, ou en interaction, de l’écrit en admettant la possibilité de redites, de corrections, de pauses et d’interruptions.',
  },
} as const satisfies Record<string, Sens>;
