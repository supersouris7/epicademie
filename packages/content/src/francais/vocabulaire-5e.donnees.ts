/**
 * Données des chapitres « Vocabulaire » et « Orthographe » (5e) : faits cités et banques écrites pour l'exercice
 * (aucun prénom). Chaque fait porte l'identifiant de sa source (registre `sources.ts`) et sa citation exacte.
 */
import type { Sens } from '../types.ts';
import type { Fait } from './phrases.donnees.ts';
import { ENTREES, MOTS_COMPOSES, faitVocabulaire6e } from './vocabulaire-6e.donnees.ts';

const PROGRAMME = 'francais-cycle4-2026';

const faits = new Map<string, Fait>();
/** Identifiant de source : le mot sans accents (« pièce » → « piece »). */
const slug = (mot: string): string => mot.normalize('NFD').replace(/\p{M}/gu, '').replaceAll(' ', '-');
/** Enregistre un fait et renvoie son identifiant. */
const fait = (id: string, source: string, citation: string): string => {
  faits.set(id, { id, source, citation });
  return id;
};
const prog = (id: string, citation: string) => fait(`v5-prog-${id}`, PROGRAMME, citation);
/** Article du Dictionnaire de l'Académie française, 9e édition. */
const acad = (article: string, citation: string, id: string = slug(article)) =>
  fait(`v5-${id}`, `academie-${slug(article)}`, citation);
/** Article du Trésor de la langue française informatisé. */
const tlf = (article: string, citation: string, id: string = slug(article)) =>
  fait(`v5-${id}`, `cnrtl-${slug(article)}`, citation);

// ───────────────────────── Programme ─────────────────────────

prog('sens', 'Savoir déduire, vérifier ou rechercher le sens d’un mot.');
prog('dictionnaire', 'Maitriser l’usage du dictionnaire de langue en version papier et numérique.');
prog('relations-sens', 'Reconnaitre et savoir nommer les relations de sens entre les mots.');
prog('relations-forme', 'Reconnaitre et savoir nommer les relations de forme (morphologie) entre les mots.');
prog('affixes', 'Connaitre le sens des préfixes et suffixes les plus fréquents.');
prog(
  'etymologie',
  'Appréhender la dimension historique des mots (étymologie) en maitrisant quelques éléments latins, grecs ou empruntés aux langues étrangères.',
);
prog('neologisme', 'Comprendre le fonctionnement du néologisme (de forme et de sens).');
prog('derivation', 'Comprendre le principe de la dérivation des mots et son incidence sur l’orthographe.');
prog('radical', 'Utiliser sa connaissance de l’étymologie pour orthographier des mots ayant le même radical.');
prog('regularites', 'Construire des réflexes d’écriture en s’appuyant sur les régularités orthographiques.');

// ───────────────────────── 1. Sens d'un mot et dictionnaire ─────────────────────────

acad('dictionnaire', 'Recueil méthodique de mots rangés le plus souvent dans l’ordre alphabétique.');
acad('infinitif', 'L’entrée des verbes dans les dictionnaires se fait sous la forme de l’infinitif présent.');
acad('polysémie', 'Caractère d’un mot qui présente plusieurs sens.');

export interface Verbe {
  /** Phrase avec le verbe conjugué entre guillemets. */
  readonly phrase: string;
  readonly forme: string;
  readonly infinitif: string;
  /** Un participe : l'erreur typique. */
  readonly participe: string;
}

const verbe = (phrase: string, forme: string, infinitif: string, participe: string): Verbe => ({
  phrase,
  forme,
  infinitif,
  participe,
});

/** Formes régulières et typiques (niveaux 1 et 3). */
export const VERBES: readonly Verbe[] = [
  verbe('Nous chantions dans le car.', 'chantions', 'chanter', 'chanté'),
  verbe('Les élèves rangent la salle.', 'rangent', 'ranger', 'rangé'),
  verbe('Tu dessineras un plan.', 'dessineras', 'dessiner', 'dessiné'),
  verbe('Les coureurs franchissaient la ligne.', 'franchissaient', 'franchir', 'franchi'),
  verbe('Vous réfléchissez à la question.', 'réfléchissez', 'réfléchir', 'réfléchi'),
  verbe('Le public applaudira les acteurs.', 'applaudira', 'applaudir', 'applaudi'),
  verbe('Je regardais le ciel.', 'regardais', 'regarder', 'regardé'),
  verbe('Elles voyageront en train.', 'voyageront', 'voyager', 'voyagé'),
  verbe('Il obéissait au capitaine.', 'obéissait', 'obéir', 'obéi'),
  verbe('Nous finirons ce soir.', 'finirons', 'finir', 'fini'),
];

/** Formes dont le radical change : plus difficiles à ramener à l'infinitif (niveaux 3 et 5). */
export const VERBES_DIFFICILES: readonly Verbe[] = [
  verbe('Ils partirent à l’aube.', 'partirent', 'partir', 'parti'),
  verbe('Nous voyions la côte.', 'voyions', 'voir', 'vu'),
  verbe('Elle viendra demain.', 'viendra', 'venir', 'venu'),
  verbe('Les marins prirent le large.', 'prirent', 'prendre', 'pris'),
  verbe('Il faudra que tu saches ta leçon.', 'saches', 'savoir', 'su'),
  verbe('Les enfants buvaient de l’eau.', 'buvaient', 'boire', 'bu'),
  verbe('Je tiendrai ma promesse.', 'tiendrai', 'tenir', 'tenu'),
  verbe('Vous écriviez une lettre.', 'écriviez', 'écrire', 'écrit'),
];

export interface Acception {
  /** Définition courte, reformulée pour l'exercice. */
  readonly definition: string;
  readonly phrase: string;
  readonly faitId: string;
}

export interface Article {
  readonly mot: string;
  readonly sens: readonly Acception[];
}

const article = (mot: string, sens: readonly (readonly [string, string, string])[]): Article => ({
  mot,
  sens: sens.map(([definition, phrase, citation], i) => ({
    definition,
    phrase,
    faitId: acad(mot, citation, `${slug(mot)}-${i + 1}`),
  })),
});

/** Mots à quatre sens : définitions reformulées, phrases écrites pour l'exercice. */
export const ARTICLES: readonly Article[] = [
  article('glace', [
    ['eau gelée', 'Une couche de glace couvre l’étang.', 'Eau solidifiée par le gel.'],
    [
      'dessert congelé à base de lait ou de crème',
      'Je choisis une glace à la vanille.',
      'Préparation à base de lait ou de crème parfumés qu’on fait congeler.',
    ],
    [
      'plaque de verre, comme un miroir',
      'Elle se regarde dans la glace.',
      'Plaque de verre ou de cristal dont on fait des miroirs, des vitrages.',
    ],
    [
      'couche sucrée posée sur un gâteau',
      'Le pâtissier verse la glace sur le gâteau.',
      'Préparation à base de sucre et de blanc d’œuf, dont on recouvre les gâteaux',
    ],
  ]),
  article('note', [
    [
      'appréciation d’un travail',
      'J’ai obtenu une bonne note au devoir.',
      'Appréciation d’un travail, d’un comportement, exprimée de manière conventionnelle par un chiffre ou une lettre.',
    ],
    [
      'compte à payer à un commerçant',
      'Le client demande la note à l’hôtel.',
      'Compte établi par un commerçant et indiquant le montant qui doit lui être payé',
    ],
    [
      'signe qui représente un son en musique',
      'Le pianiste rate une note.',
      'Chacun des différents signes qui, par leur position et par leur forme, figurent les sons musicaux',
    ],
    [
      'explication placée en marge d’un texte',
      'Une note en bas de page explique ce mot.',
      'Indication figurant en marge d’un écrit et apportant une explication, un commentaire sur un passage particulier.',
    ],
  ]),
  article('pièce', [
    [
      'partie d’une maison, entre des murs',
      'Cet appartement compte une pièce de plus.',
      'Chacune des parties d’une maison ou d’un appartement, délimitée et isolée par des murs et des cloisons.',
    ],
    [
      'petit disque de métal qui sert de monnaie',
      'Il trouve une pièce dans sa poche.',
      'petit disque métallique frappé d’une empreinte légale',
    ],
    [
      'élément d’un mécanisme ou d’un assemblage',
      'L’horloger remplace une pièce de la montre.',
      'Chacune des parties d’un mécanisme, d’un assemblage, d’une structure.',
    ],
    [
      'morceau d’étoffe qui répare un trou',
      'Elle coud une pièce sur le genou du pantalon.',
      'Morceau d’étoffe, de toile dont on se sert pour raccommoder, réparer ce qui est troué',
    ],
  ]),
  article('carte', [
    [
      'carton illustré d’un jeu',
      'Il pose sa dernière carte et gagne la partie.',
      'petit carton rectangulaire fin illustré sur un côté par une figure et une couleur.',
    ],
    [
      'liste des plats proposés au restaurant',
      'Le serveur nous apporte la carte.',
      'Liste des mets, des vins, proposés au choix du client, avec leur prix.',
    ],
    [
      'rectangle de papier envoyé avec une image',
      'De la mer, il envoie une carte illustrée.',
      'Carte postale illustrée, dont un côté porte une image',
    ],
    [
      'représentation de la Terre ou d’une région',
      'Les randonneurs consultent la carte avant le départ.',
      'Ce qui représente le globe terrestre ou une de ses parties.',
    ],
  ]),
  article('racine', [
    [
      'partie souterraine d’une plante',
      'La racine du chêne soulève le trottoir.',
      'Partie, le plus souvent entièrement ou partiellement souterraine, par laquelle les végétaux se fixent dans le sol',
    ],
    [
      'partie d’une dent fixée dans la mâchoire',
      'Le dentiste soigne la racine de la dent.',
      'La racine d’une dent, la partie de la dent implantée dans un alvéole.',
    ],
    [
      'origine d’une chose',
      'Il faut chercher la racine du problème.',
      'Ce qui est à l’origine, au principe de quelque chose.',
    ],
    [
      'mot d’où viennent d’autres mots',
      'Le mot « front » est la racine de « frontal ».',
      'Mot d’où dérivent d’autres mots.',
    ],
  ]),
];

/** Groupes de mots à ranger dans l'ordre alphabétique (mêmes premières lettres). */
export const RANGEMENTS: readonly (readonly string[])[] = [
  ['carte', 'cartable', 'carton', 'caravane', 'carotte'],
  ['porte', 'portail', 'port', 'portrait', 'portée'],
  ['marin', 'marée', 'marbre', 'marche', 'mari'],
  ['chant', 'chanson', 'chance', 'champ', 'chandelle'],
  ['plan', 'planche', 'plante', 'planète', 'plage'],
  ['bord', 'borne', 'bordure', 'boréal', 'bonheur'],
  ['tracer', 'train', 'trace', 'traîneau', 'trafic'],
  ['grain', 'graine', 'graisse', 'gramme', 'grange'],
];

export interface LectureSens {
  readonly texte: string;
  readonly mot: string;
  /** Sens juste, puis deux autres sens possibles du même mot. */
  readonly sens: readonly [string, string, string];
  readonly verbe: Pick<Verbe, 'forme' | 'infinitif'>;
  readonly faitId: string;
}

const lecture = (mot: string, bon: number, texte: string, forme: string, infinitif: string): LectureSens => {
  const a = ARTICLES.find((x) => x.mot === mot);
  const juste = a?.sens[bon];
  if (!a || !juste) throw new RangeError(`article inconnu : ${mot}`);
  const autres = a.sens.filter((s) => s !== juste).map((s) => s.definition);
  return {
    texte,
    mot,
    sens: [juste.definition, autres[0] ?? '', autres[1] ?? ''],
    verbe: { forme, infinitif },
    faitId: juste.faitId,
  };
};

export const LECTURES: readonly LectureSens[] = [
  lecture(
    'glace',
    0,
    'Le vent soufflait sur le lac. Les patineurs glissaient sur la glace épaisse.',
    'glissaient',
    'glisser',
  ),
  lecture('glace', 2, 'Avant la fête, le comédien se maquille devant la glace. Il sourit.', 'sourit', 'sourire'),
  lecture('note', 1, 'Les voyageurs finirent leur repas. L’aubergiste apporta alors la note.', 'finirent', 'finir'),
  lecture('note', 2, 'La chanteuse retenait son souffle. Elle tint la dernière note longtemps.', 'retenait', 'retenir'),
  lecture('pièce', 0, 'Nous entrâmes dans la maison vide. La première pièce sentait la cire.', 'sentait', 'sentir'),
  lecture('pièce', 2, 'Le moteur refusait de partir. Une pièce manquait près de la roue.', 'manquait', 'manquer'),
  lecture('carte', 3, 'Le guide déplia la carte. Il chercha le col entre les montagnes.', 'chercha', 'chercher'),
  lecture('carte', 1, 'À table, chacun lisait la carte. Le choix des desserts nous étonna.', 'lisait', 'lire'),
  lecture('racine', 1, 'Il souffrait depuis lundi. La racine de sa dent était abîmée.', 'souffrait', 'souffrir'),
  lecture(
    'racine',
    2,
    'Les deux amis se disputaient souvent. Il fallait trouver la racine de leur querelle.',
    'disputaient',
    'disputer',
  ),
];

/** Autres entrées justes du dictionnaire : la forme pronominale du verbe employé dans le texte. */
export const AUTRES_ENTREES: Readonly<Record<string, readonly string[]>> = { disputer: ['se disputer'] };

// ───────────────────────── 2. Relations de sens ─────────────────────────

acad('antonyme', 'Mot dont le sens s’oppose totalement à celui d’un autre.', 'def-antonyme');
tlf('synonyme', 'De forme différente et de même sens (ou de sens voisin) qu’un autre mot.', 'def-synonyme');
acad('champ', 'Champ lexical, ensemble d’unités lexicales groupées autour d’une même notion.', 'def-champ');

export type Relation = 'synonymes' | 'antonymes' | 'champ' | 'polysemie';

export interface Lien {
  readonly relation: Relation;
  /** Les deux mots comparés (le même mot deux fois pour la polysémie). */
  readonly a: string;
  readonly b: string;
  /** Deux phrases courtes où les mots s'emploient. */
  readonly phrases: readonly [string, string];
  readonly faitId: string;
}

const repris = (id: string): string => {
  const f = faitVocabulaire6e(id);
  faits.set(f.id, f);
  return f.id;
};

const paire = (relation: 'synonymes' | 'antonymes', mot: string, p1: string, p2: string): Lien => {
  const e = ENTREES.find((x) => x.mot === mot);
  const r = relation === 'synonymes' ? e?.synonyme : e?.antonyme;
  if (!r) throw new RangeError(`paire inconnue : ${mot}`);
  return { relation, a: mot, b: r.mots[0], phrases: [p1, p2], faitId: repris(r.faitId) };
};

export const SYNONYMIES: readonly Lien[] = [
  paire('synonymes', 'courage', 'Le pompier montre son courage.', 'Chacun salue sa bravoure.'),
  paire('synonymes', 'victoire', 'L’équipe fête sa victoire.', 'Ce triomphe fait la une.'),
  paire('synonymes', 'pénurie', 'La ville craint une pénurie d’eau.', 'Ce manque inquiète les habitants.'),
  paire('synonymes', 'habile', 'Ce potier est habile.', 'Ses mains sont celles d’un homme adroit.'),
  paire('synonymes', 'immense', 'Le navire traverse un océan immense.', 'Une vague gigantesque se lève.'),
  paire('synonymes', 'paisible', 'Le vieux chat garde un air paisible.', 'Son maître reste serein.'),
  paire('synonymes', 'sincérité', 'On apprécie sa sincérité.', 'Sa franchise surprend parfois.'),
  paire('synonymes', 'diminuer', 'Le prix va diminuer.', 'La boutique veut réduire ses tarifs.'),
  paire('synonymes', 'cacher', 'Le renard veut cacher sa proie.', 'Il sait dissimuler sa trace.'),
  paire('synonymes', 'autoriser', 'Le règlement va autoriser ce jeu.', 'Il va permettre aussi la musique.'),
];

export const ANTONYMIES: readonly Lien[] = [
  paire('antonymes', 'courage', 'Le héros montre son courage.', 'Le traître fait preuve de lâcheté.'),
  paire('antonymes', 'richesse', 'Ce roi vante sa richesse.', 'Son peuple vit dans la pauvreté.'),
  paire('antonymes', 'victoire', 'Ils rêvent d’une victoire.', 'Ils redoutent la défaite.'),
  paire('antonymes', 'généreux', 'Mon voisin est généreux.', 'Ce personnage de comédie est avare.'),
  paire('antonymes', 'antique', 'Le musée montre un vase antique.', 'La salle voisine expose un art moderne.'),
  paire('antonymes', 'édifier', 'La ville veut édifier une tour.', 'La tempête risque de détruire le pont.'),
  paire('antonymes', 'rarement', 'Il pleut rarement ici.', 'Le vent souffle souvent.'),
  paire('antonymes', 'jamais', 'Il ne ment jamais.', 'Il dit toujours la vérité.'),
  paire('antonymes', 'pénurie', 'La région connaît la pénurie.', 'La vallée vit dans l’abondance.'),
  paire('antonymes', 'sincérité', 'On loue sa sincérité.', 'On critique l’hypocrisie du courtisan.'),
];

const champ = (a: string, b: string, p1: string, p2: string): Lien => ({
  relation: 'champ',
  a,
  b,
  phrases: [p1, p2],
  faitId: 'v5-def-champ',
});

export const CHAMPS_LIES: readonly Lien[] = [
  champ('vague', 'port', 'Une vague frappe le quai.', 'Le port reste calme.'),
  champ('acteur', 'rideau', 'L’acteur salue.', 'Le rideau tombe.'),
  champ('forêt', 'bûcheron', 'La forêt est sombre.', 'Le bûcheron rentre chez lui.'),
  champ('école', 'cahier', 'L’école ouvre ses portes.', 'Le cahier est neuf.'),
  champ('volcan', 'lave', 'Le volcan gronde.', 'La lave coule.'),
  champ('orchestre', 'violon', 'L’orchestre s’installe.', 'Un violon s’accorde.'),
  champ('ferme', 'récolte', 'La ferme s’éveille.', 'La récolte commence.'),
  champ('gare', 'wagon', 'La gare est bondée.', 'Un wagon reste vide.'),
];

export const POLYSEMIES: readonly Lien[] = ARTICLES.flatMap((a) => {
  const [x, y, z, w] = a.sens;
  if (!x || !y || !z || !w) return [];
  return [
    { relation: 'polysemie' as const, a: a.mot, b: a.mot, phrases: [x.phrase, y.phrase] as const, faitId: x.faitId },
    { relation: 'polysemie' as const, a: a.mot, b: a.mot, phrases: [z.phrase, w.phrase] as const, faitId: z.faitId },
  ];
});

// ───────────────────────── 3. Relations de forme ─────────────────────────

acad(
  'radical',
  'Élément commun à plusieurs mots d’une même famille, à plusieurs formes d’un même verbe',
  'def-radical',
);
acad(
  'préfixe',
  'Élément de composition placé avant un radical pour former une unité lexicale de sens différent',
  'def-prefixe',
);
tlf(
  'suffixe',
  'Affixe placé à la fin d’une unité lexicale, après le radical, et qui modifie le sens de ce radical.',
  'def-suffixe',
);
acad('composé', 'Mot composé, formé de deux ou plusieurs mots', 'def-compose');
acad(
  'paronyme',
  'Se dit de mots dont la prononciation ou la graphie se ressemblent, mais dont l’origine et le sens sont différents.',
  'def-paronyme',
);

export interface Derive {
  readonly mot: string;
  readonly base: string;
  readonly formation: 'prefixe' | 'suffixe';
  /** Morceau ajouté à la base. */
  readonly ajout: string;
  readonly faitId: string;
}

const derive = (
  mot: string,
  base: string,
  formation: Derive['formation'],
  ajout: string,
  citation: string,
): Derive => ({ mot, base, formation, ajout, faitId: acad(mot, citation, `derive-${slug(mot)}`) });

export const DERIVES: readonly Derive[] = [
  derive('dentiste', 'dent', 'suffixe', '-iste', 'Dérivé de dent.'),
  derive('longueur', 'long', 'suffixe', '-ueur', 'Dérivé de long.'),
  derive('laitage', 'lait', 'suffixe', '-age', 'Dérivé de lait.'),
  derive('grandeur', 'grand', 'suffixe', '-eur', 'Dérivé de grand.'),
  derive('bordure', 'border', 'suffixe', '-ure', 'Dérivé de border.'),
  derive('plombier', 'plomb', 'suffixe', '-ier', 'Dérivé de plomb.'),
  derive('désordre', 'ordre', 'prefixe', 'dés-', 'Dérivé d’ordre.'),
  derive('illogique', 'logique', 'prefixe', 'il-', 'Dérivé de logique.'),
  derive('irréel', 'réel', 'prefixe', 'ir-', 'Dérivé de réel.'),
  derive('desservir', 'servir', 'prefixe', 'des-', 'Dérivé de servir.'),
  derive('ressortir', 'sortir', 'prefixe', 'res-', 'Dérivé de sortir.'),
  derive('refaire', 'faire', 'prefixe', 're-', 'Dérivé de faire.'),
];

/** Dérivés dont on peut demander le mot de départ : « bordure » appelle aussi « bord », hors de la source. */
export const BASES_A_ECRIRE: readonly Derive[] = DERIVES.filter((d) => d.mot !== 'bordure');

export const SIMPLES: readonly string[] = ['dent', 'long', 'lait', 'plomb', 'ordre', 'faire', 'sortir', 'drap'];

/** Deux phrases par mot dérivé : le mot de départ, puis le dérivé. */
export const PHRASES_DERIVES: Readonly<Record<string, readonly [string, string]>> = {
  dentiste: ['Il a mal à une dent.', 'Le dentiste le reçoit.'],
  longueur: ['Le couloir est long.', 'Mesure sa longueur.'],
  laitage: ['Verse le lait.', 'Ce laitage est frais.'],
  grandeur: ['Ce palais est grand.', 'Sa grandeur impressionne.'],
  bordure: ['Il faut border le massif.', 'La bordure est en pierre.'],
  plombier: ['Le tuyau est en plomb.', 'Le plombier arrive.'],
  désordre: ['Remets de l’ordre.', 'Quel désordre dans la salle !'],
  illogique: ['La logique l’exige.', 'Cette réponse est illogique.'],
  irréel: ['Ce danger est réel.', 'Le décor paraît irréel.'],
  desservir: ['Il va servir le repas.', 'Il faut desservir la table.'],
  ressortir: ['Tu peux sortir.', 'Tu devras ressortir ce soir.'],
  refaire: ['Je sais le faire.', 'Je dois tout refaire.'],
};

/** Mots composés cités au chapitre de 6e. */
export const COMPOSES: readonly string[] = MOTS_COMPOSES.map((m) => {
  repris(m.faitId);
  return m.mot;
});

/** Paires de paronymes citées par l'Académie. */
export const PARONYMES: readonly {
  readonly a: string;
  readonly b: string;
  readonly phrases: readonly [string, string];
}[] = [
  { a: 'percepteur', b: 'précepteur', phrases: ['Le percepteur réclame l’impôt.', 'Le précepteur donne la leçon.'] },
  { a: 'conjecture', b: 'conjoncture', phrases: ['Ce n’est qu’une conjecture.', 'La conjoncture est favorable.'] },
  { a: 'sceptre', b: 'spectre', phrases: ['Le roi tient son sceptre.', 'Un spectre hante la tour.'] },
  { a: 'chasse', b: 'châsse', phrases: ['La chasse est fermée.', 'La châsse brille dans l’église.'] },
];
acad(
  'paronyme',
  '« Bailler » et « bâiller », « chasse » et « châsse », « percepteur » et « précepteur »',
  'paires-paronymes',
);
acad(
  'paronyme',
  '« conjecture » et « conjoncture », « sceptre » et « spectre » sont des paronymes.',
  'paires-paronymes-2',
);

// ───────────────────────── 4. Préfixes et suffixes ─────────────────────────

export interface Affixe {
  readonly affixe: string;
  readonly genre: 'préfixe' | 'suffixe';
  readonly sens: string;
  /** Le sens en un ou deux mots, pour la bulle de réponse d'une association. */
  readonly court: string;
  readonly faitId: string;
}

const COURTS: Readonly<Record<string, string>> = {
  'qu’on peut…': 'possible',
  'l’action de…': 'action',
  'la qualité de ce qui est…': 'qualité',
  'l’arbre qui produit…': 'arbre',
};

const affixe = (affixe: string, genre: Affixe['genre'], sens: string, faitId: string): Affixe => ({
  affixe,
  genre,
  sens,
  court: COURTS[sens] ?? sens,
  faitId,
});

export const AFFIXES: readonly Affixe[] = [
  affixe('re-', 'préfixe', 'à nouveau', fait('v5-aff-re', 'academie-pref-re', 'Il marque la répétition ou la reprise')),
  affixe(
    'in-',
    'préfixe',
    'ne… pas',
    fait('v5-aff-in', 'academie-pref-in', 'Préfixe négatif servant à former des adjectifs'),
  ),
  affixe(
    'pré-',
    'préfixe',
    'avant',
    fait('v5-aff-pre', 'academie-pref-pre', 'Marque l’antériorité temporelle ou spatiale'),
  ),
  affixe('anti-', 'préfixe', 'contre', fait('v5-aff-anti', 'academie-pref-anti', 'Préfixe marquant une opposition.')),
  affixe(
    'inter-',
    'préfixe',
    'entre',
    fait('v5-aff-inter', 'academie-pref-inter', 'Élément de composition signifiant Entre'),
  ),
  affixe(
    'sur-',
    'préfixe',
    'au-dessus',
    fait('v5-aff-sur', 'cnrtl-prefixe-sur', 'Sur- signifie « au-dessus de, par-dessus »'),
  ),
  affixe(
    'sous-',
    'préfixe',
    'au-dessous',
    fait('v5-aff-sous', 'cnrtl-prefixe-sous', 'Sous- marque l’infériorité spatiale ou qualitative'),
  ),
  affixe(
    'trans-',
    'préfixe',
    'à travers',
    fait('v5-aff-trans', 'cnrtl-prefixe-trans', 'qui traverse l’espace ou la limite'),
  ),
  affixe(
    '-able',
    'suffixe',
    'qu’on peut…',
    fait('v5-aff-able', 'cnrtl-suffixe-able', 'Sert à former des adj. à partir de verbes, exprime la possibilité.'),
  ),
  affixe(
    '-age',
    'suffixe',
    'l’action de…',
    fait('v5-aff-age', 'cnrtl-suffixe-age', 'Suff. formateur de subst. d’action'),
  ),
  affixe('-ette', 'suffixe', 'petit', fait('v5-aff-ette', 'cnrtl-suffixe-ette', 'exprimant la petitesse')),
  affixe(
    '-eur',
    'suffixe',
    'la qualité de ce qui est…',
    fait('v5-aff-eur', 'cnrtl-suffixe-eur', 'désignant la qualité exprimée par l’adj. de base'),
  ),
  affixe(
    '-ier',
    'suffixe',
    'l’arbre qui produit…',
    fait('v5-aff-ier', 'cnrtl-suffixe-ier', 'l’arbre ou la plante qui produit le fruit'),
  ),
];

export interface MotAffixe {
  readonly mot: string;
  readonly affixe: string;
  readonly base: string;
  readonly sens: string;
  /** Trois autres sens, tentants mais faux. */
  readonly faux: readonly [string, string, string];
  readonly phrase: string;
}

export const CONSTRUITS: readonly MotAffixe[] = [
  {
    mot: 'relire',
    affixe: 're-',
    base: 'lire',
    sens: 'lire à nouveau',
    faux: ['lire avant', 'ne pas lire', 'lire entre les lignes'],
    phrase: 'Je dois relire ma copie.',
  },
  {
    mot: 'inconnu',
    affixe: 'in-',
    base: 'connu',
    sens: 'qui n’est pas connu',
    faux: ['très connu', 'connu avant', 'à moitié connu'],
    phrase: 'Un visage inconnu apparaît.',
  },
  {
    mot: 'préchauffer',
    affixe: 'pré-',
    base: 'chauffer',
    sens: 'chauffer à l’avance',
    faux: ['chauffer à nouveau', 'cesser de chauffer', 'chauffer très fort'],
    phrase: 'Pense à préchauffer le four.',
  },
  {
    mot: 'antivol',
    affixe: 'anti-',
    base: 'vol',
    sens: 'objet contre le vol',
    faux: ['vol fait avant', 'second vol', 'petit vol'],
    phrase: 'Il attache son vélo avec un antivol.',
  },
  {
    mot: 'interurbain',
    affixe: 'inter-',
    base: 'urbain',
    sens: 'entre des villes',
    faux: ['sous la ville', 'contre la ville', 'avant la ville'],
    phrase: 'Un car interurbain part à midi.',
  },
  {
    mot: 'survoler',
    affixe: 'sur-',
    base: 'voler',
    sens: 'voler au-dessus',
    faux: ['voler au-dessous', 'voler à nouveau', 'ne pas voler'],
    phrase: 'L’avion va survoler la baie.',
  },
  {
    mot: 'sous-sol',
    affixe: 'sous-',
    base: 'sol',
    sens: 'ce qui est au-dessous du sol',
    faux: ['ce qui est au-dessus du sol', 'un second sol', 'ce qui traverse le sol'],
    phrase: 'La cave se trouve au sous-sol.',
  },
  {
    mot: 'transatlantique',
    affixe: 'trans-',
    base: 'Atlantique',
    sens: 'qui traverse l’Atlantique',
    faux: ['qui longe l’Atlantique', 'qui est contre l’Atlantique', 'qui est sous l’Atlantique'],
    phrase: 'Un paquebot transatlantique entre au port.',
  },
  {
    mot: 'lavable',
    affixe: '-able',
    base: 'laver',
    sens: 'qu’on peut laver',
    faux: ['qu’on a déjà lavé', 'qui lave', 'petit lavage'],
    phrase: 'Cette peinture est lavable.',
  },
  {
    mot: 'balayage',
    affixe: '-age',
    base: 'balayer',
    sens: 'l’action de balayer',
    faux: ['la personne qui balaie', 'un petit balai', 'ce qu’on peut balayer'],
    phrase: 'Le balayage de la cour commence.',
  },
  {
    mot: 'fléchette',
    affixe: '-ette',
    base: 'flèche',
    sens: 'petite flèche',
    faux: ['grande flèche', 'action de tirer des flèches', 'personne qui tire des flèches'],
    phrase: 'La fléchette touche la cible.',
  },
  {
    mot: 'blancheur',
    affixe: '-eur',
    base: 'blanc',
    sens: 'la qualité de ce qui est blanc',
    faux: ['l’action de blanchir', 'un petit objet blanc', 'ce qu’on peut blanchir'],
    phrase: 'La blancheur de la neige éblouit.',
  },
  {
    mot: 'cerisier',
    affixe: '-ier',
    base: 'cerise',
    sens: 'l’arbre qui produit les cerises',
    faux: ['une petite cerise', 'l’action de cueillir', 'la couleur des cerises'],
    phrase: 'Un cerisier fleurit au jardin.',
  },
];

export interface Fabrique {
  /** Définition à transformer en un seul mot. */
  readonly definition: string;
  readonly base: string;
  readonly affixe: string;
  readonly mot: string;
  readonly pieges: readonly string[];
  /** Autres mots justes quand aucune liste de morceaux n'est imposée (niveau 5). */
  readonly sansListe?: readonly string[];
}

const fab = (definition: string, base: string, affixe: string, mot: string, ...pieges: string[]): Fabrique => ({
  definition,
  base,
  affixe,
  mot,
  pieges,
});

/** Mots à fabriquer : un seul préfixe ou suffixe de la liste convient. */
export const FABRIQUES: readonly Fabrique[] = [
  fab('lire à nouveau', 'lire', 're-', 'relire', 'prélire', 'surlire'),
  fab('faire à nouveau', 'faire', 're-', 'refaire', 'préfaire', 'surfaire'),
  fab('chauffer à l’avance', 'chauffer', 'pré-', 'préchauffer', 'rechauffer', 'surchauffer'),
  fab('voler au-dessus', 'voler', 'sur-', 'survoler', 'sousvoler', 'transvoler'),
  fab('qui n’est pas utile', 'utile', 'in-', 'inutile', 'antiutile', 'désutile'),
  fab('qu’on peut laver', 'laver', '-able', 'lavable', 'lavage', 'laveur'),
  fab('qu’on peut manger', 'manger', '-able', 'mangeable', 'mangeur', 'mangeaille'),
  {
    ...fab('l’action de laver', 'laver', '-age', 'lavage', 'lavable', 'laverie'),
    sansListe: ['lavement'],
  },
  fab('la qualité de ce qui est grand', 'grand', '-eur', 'grandeur', 'grandage', 'grandette'),
  fab('une petite fille', 'fille', '-ette', 'fillette', 'fillage', 'filleur'),
  fab('une petite maison', 'maison', '-ette', 'maisonnette', 'maisonette', 'maisonnier'),
  fab('l’arbre qui produit les abricots', 'abricot', '-ier', 'abricotier', 'abricotage', 'abricotette'),
];

export const FAIT_LAVEMENT = acad('lavement', 'Action de laver');

// ───────────────────────── 5. Étymologie et emprunts ─────────────────────────

export interface Element {
  readonly element: string;
  readonly sens: string;
  readonly langue: 'grec' | 'latin';
  /** Mot français qui contient l'élément. */
  readonly mot: string;
  /** Second mot qui contient l'élément, donné en exemple dans l'explication. */
  readonly autre: string;
  readonly faitId: string;
  readonly faitAutreId: string;
}

const element = (
  donnees: Omit<Element, 'faitId' | 'faitAutreId'>,
  article: string,
  citation: string,
  citationAutre: string,
): Element => ({
  ...donnees,
  faitId: acad(article, citation, `element-${slug(donnees.element)}`),
  faitAutreId: acad(donnees.autre, citationAutre, `exemple-${slug(donnees.autre)}`),
});

export const ELEMENTS: readonly Element[] = [
  element(
    { element: 'bio', sens: 'vie', langue: 'grec', mot: 'biologie', autre: 'biographie' },
    'bio-',
    'Du grec bios, « vie ».',
    'Composé de bio- et de -graphie',
  ),
  element(
    { element: 'géo', sens: 'terre', langue: 'grec', mot: 'géologie', autre: 'géographie' },
    'géo-',
    'Tiré du grec gê, « terre ».',
    'du grec geôgraphia, « description de la terre »',
  ),
  element(
    { element: 'chrono', sens: 'temps', langue: 'grec', mot: 'chronomètre', autre: 'chronologie' },
    'chrono-',
    'Emprunté du grec kronos, « temps ».',
    'composé de khronos, « temps », et logos, « discours ».',
  ),
  element(
    { element: 'phono', sens: 'son', langue: 'grec', mot: 'phonographe', autre: 'phonétique' },
    'phono-',
    'Tiré du grec phônê, « voix, son, langage ».',
    'Emprunté du grec phônêtikos, « qui concerne le son, la parole »',
  ),
  element(
    { element: 'hydro', sens: 'eau', langue: 'grec', mot: 'hydravion', autre: 'hydrogène' },
    'hydro-',
    'Tiré du grec hudôr, « eau ».',
    'Composé d’hydro- et de -gène',
  ),
  element(
    { element: 'photo', sens: 'lumière', langue: 'grec', mot: 'photographie', autre: 'photosynthèse' },
    'photo-',
    'Tiré du grec phôs, phôtos, « lumière ».',
    'Composé de photo- et de synthèse.',
  ),
  element(
    { element: 'auto', sens: 'soi-même', langue: 'grec', mot: 'autoportrait', autre: 'autobiographie' },
    'auto-',
    '« même, (de) soi-même »',
    'Dérivé de biographie avec l’élément préfixal auto',
  ),
  element(
    { element: 'poly', sens: 'nombreux', langue: 'grec', mot: 'polygone', autre: 'polyculture' },
    'poly-',
    'Tiré du grec polus, « abondant, nombreux »',
    'Composé de poly- et de culture.',
  ),
  element(
    { element: 'omni', sens: 'tout', langue: 'latin', mot: 'omnivore', autre: 'omniprésent' },
    'omni-',
    'Tiré du latin omnis, omnes, « chaque », « tous ».',
    'Composé d’omni- et de présent',
  ),
  element(
    { element: 'micro', sens: 'petit', langue: 'grec', mot: 'microscope', autre: 'microfilm' },
    'micro-',
    'Tiré du grec mikros, « petit ».',
    'Composé de micro- et de film.',
  ),
  element(
    { element: 'mono', sens: 'seul', langue: 'grec', mot: 'monologue', autre: 'monogramme' },
    'mono-',
    'Tiré du grec monos, « seul ».',
    'composé à partir du grec monos, « seul », et gramma, « lettre ».',
  ),
  element(
    { element: 'biblio', sens: 'livre', langue: 'grec', mot: 'bibliothèque', autre: 'bibliographie' },
    'biblio-',
    'Emprunté du grec biblion, « livre ».',
    'Composé de biblio- et de -graphie',
  ),
];
// « hydravion » contient « hydr- », forme de l'élément devant une voyelle.
export const ECRIT_DANS: Readonly<Record<string, string>> = { hydravion: 'hydr' };
/** Autre forme juste de l’élément : « phon- » est la partie commune à « phonographe » et « phonétique ». */
export const AUTRES_FORMES: Readonly<Record<string, readonly string[]>> = { phonographe: ['phon', 'phon-'] };

export interface Compose {
  readonly mot: string;
  readonly parties: readonly [string, string];
  readonly sens: string;
  readonly faux: readonly [string, string, string];
  readonly faitId: string;
}

const savant = (
  mot: string,
  parties: Compose['parties'],
  sens: string,
  faux: Compose['faux'],
  citation: string,
): Compose => ({ mot, parties, sens, faux, faitId: acad(mot, citation, `savant-${slug(mot)}`) });

export const SAVANTS: readonly Compose[] = [
  savant(
    'omnivore',
    ['omni', 'vore'],
    'qui mange de tout',
    ['qui ne mange que de la viande', 'qui mange très peu', 'qui vit dans l’eau'],
    'Composé d’omni- et de -vore, tiré du latin vorare, « manger ».',
  ),
  savant(
    'géologie',
    ['géo', 'logie'],
    'l’étude de la terre',
    ['l’étude de la vie', 'le dessin de la terre', 'la mesure du temps'],
    'Composé de géo- et de -logie, tiré du grec logos, « discours, traité ».',
  ),
  savant(
    'chronomètre',
    ['chrono', 'mètre'],
    'un instrument qui mesure le temps',
    ['un instrument qui mesure la lumière', 'un récit du passé', 'un instrument qui observe le petit'],
    'Composé de chrono- et de mètre, du grec metron, « mesure ».',
  ),
  savant(
    'biologie',
    ['bio', 'logie'],
    'la science de la vie',
    ['la science de la terre', 'l’écriture de sa vie', 'la science des livres'],
    'formé à partir du grec bios, « vie », et logos, « discours, traité ».',
  ),
  savant(
    'bibliothèque',
    ['biblio', 'thèque'],
    'un lieu où l’on dépose des livres',
    ['un livre sur la vie', 'une écriture ancienne', 'un lieu où l’on mesure'],
    'composé de biblion, « livre », et thêkê, « lieu de dépôt ».',
  ),
  savant(
    'photographie',
    ['photo', 'graphie'],
    'une « écriture » avec la lumière',
    ['une mesure de la lumière', 'une écriture sur la terre', 'une étude des sons'],
    'Composé de photo- et de -graphie, tiré du grec graphein, « écrire ».',
  ),
  savant(
    'carnivore',
    ['carni', 'vore'],
    'qui se nourrit de chair',
    ['qui se nourrit de tout', 'qui se nourrit de plantes', 'qui vit dans la terre'],
    'Emprunté du latin carnivorus, « qui se nourrit de chair »',
  ),
  savant(
    'orthographe',
    ['ortho', 'graphe'],
    'la façon droite, juste, d’écrire',
    ['la façon de parler', 'l’étude des mots anciens', 'le dessin de la terre'],
    'lui-même composé à partir de orthos, « droit, juste, sensé », et graphein, « écrire ».',
  ),
];

export type Langue = 'italien' | 'espagnol' | 'anglais' | 'japonais' | 'allemand' | 'arabe' | 'portugais';

export interface Emprunt {
  readonly mot: string;
  readonly langue: Langue;
  readonly phrase: string;
  /** Forme ou composition d'origine, reprise de la citation. */
  readonly origine: string;
  readonly faitId: string;
}

const emprunt = (donnees: Omit<Emprunt, 'faitId'>, citation: string): Emprunt => ({
  ...donnees,
  faitId: acad(donnees.mot, citation, `emprunt-${slug(donnees.mot)}`),
});

export const EMPRUNTS: readonly Emprunt[] = [
  emprunt(
    { mot: 'balcon', langue: 'italien', phrase: 'Du linge sèche au balcon.', origine: '« balcone »' },
    'Emprunté de l’italien balcone',
  ),
  emprunt(
    {
      mot: 'costume',
      langue: 'italien',
      phrase: 'Le comédien enfile son costume.',
      origine: '« costume », au sens de « coutume »',
    },
    'Emprunté de l’italien costume, « coutume »',
  ),
  emprunt(
    { mot: 'corridor', langue: 'italien', phrase: 'Un long corridor mène à la salle.', origine: '« corridore »' },
    'Emprunté de l’italien corridore',
  ),
  emprunt(
    { mot: 'façade', langue: 'italien', phrase: 'La façade du château brille.', origine: '« facciata »' },
    'Emprunté de l’italien facciata',
  ),
  emprunt(
    { mot: 'chocolat', langue: 'espagnol', phrase: 'Le chocolat fond au soleil.', origine: '« chocolate »' },
    'Emprunté de l’espagnol chocolate',
  ),
  emprunt(
    { mot: 'moustique', langue: 'espagnol', phrase: 'Un moustique bourdonne.', origine: '« mosquito »' },
    'Emprunté de l’espagnol mosquito',
  ),
  emprunt(
    { mot: 'camarade', langue: 'espagnol', phrase: 'Mon camarade m’attend.', origine: '« camarada »' },
    'Emprunté de l’espagnol camarada',
  ),
  emprunt(
    { mot: 'budget', langue: 'anglais', phrase: 'La commune vote son budget.', origine: '« budget », « sac de cuir »' },
    'Emprunté de l’anglais budget, proprement « sac de cuir »',
  ),
  emprunt(
    { mot: 'football', langue: 'anglais', phrase: 'Le football remplit le stade.', origine: '« foot » et « ball »' },
    'Mot anglais composé de foot, « pied », et ball',
  ),
  emprunt(
    { mot: 'kimono', langue: 'japonais', phrase: 'Elle noue son kimono.', origine: '« ki » et « mono »' },
    'Mot japonais composé de ki, « vêtir », et mono, « chose ».',
  ),
  emprunt(
    { mot: 'judo', langue: 'japonais', phrase: 'Le club de judo ouvre ses portes.', origine: '« ju » et « do »' },
    'Mot japonais composé de ju, « souplesse », et do',
  ),
  emprunt(
    {
      mot: 'karaté',
      langue: 'japonais',
      phrase: 'Il pratique le karaté.',
      origine: 'un mot qui signifie « main vide »',
    },
    'Mot japonais signifiant proprement « main vide ».',
  ),
  emprunt(
    { mot: 'nouille', langue: 'allemand', phrase: 'Une nouille reste au fond du plat.', origine: '« Nudel »' },
    'Emprunté de l’allemand Nudel',
  ),
  emprunt(
    { mot: 'accordéon', langue: 'allemand', phrase: 'L’accordéon anime la fête.', origine: '« Akkordion »' },
    'Emprunté de l’allemand Akkordion',
  ),
  emprunt(
    { mot: 'magasin', langue: 'arabe', phrase: 'Le magasin ferme tard.', origine: '« mahazin »' },
    'Emprunté de l’arabe mahazin, pluriel de mahzan, « entrepôt ».',
  ),
  emprunt(
    { mot: 'banane', langue: 'portugais', phrase: 'La banane est mûre.', origine: '« banana »' },
    'Emprunté du portugais banana',
  ),
];

// ───────────────────────── 6. Néologismes ─────────────────────────

acad(
  'néologisme',
  'Mot de création nouvelle ou, par extension, terme auquel on donne une signification différente de celle qui est en usage.',
  'def-neologisme',
);
tlf(
  'néologisme',
  'Expression ou mot nouveau, soit créé de toutes pièces, soit, plus couramment, formé par un procédé morphologique',
  'neo-forme',
);
tlf(
  'néologisme',
  'Expression ou mot existant dans une langue donnée mais utilisé dans une acception nouvelle.',
  'neo-sens',
);

export interface SensNouveau {
  readonly mot: string;
  /** Sens récent, reformulé. */
  readonly nouveau: string;
  /** Le sens récent en un ou deux mots, pour la bulle de réponse d'une association. */
  readonly court: string;
  /** Sens plus ancien du même mot. */
  readonly ancien: string;
  readonly phraseNouvelle: string;
  readonly phraseAncienne: string;
  /** Fait du sens récent, puis du sens ancien. */
  readonly faitId: string;
  readonly faitAncienId: string;
}

const sensNouveau = (
  donnees: Omit<SensNouveau, 'faitId' | 'faitAncienId'>,
  citation: string,
  citationAncienne: string,
): SensNouveau => ({
  ...donnees,
  faitId: acad(donnees.mot, citation, `neo-${slug(donnees.mot)}`),
  faitAncienId: acad(donnees.mot, citationAncienne, `neo-ancien-${slug(donnees.mot)}`),
});

export const SENS_NOUVEAUX: readonly SensNouveau[] = [
  sensNouveau(
    {
      mot: 'portail',
      nouveau: 'page d’accueil d’un site internet',
      court: 'site',
      ancien: 'grande porte d’un bâtiment',
      phraseNouvelle: 'Le portail du collège affiche les devoirs sur internet.',
      phraseAncienne: 'Le portail de l’église est sculpté.',
    },
    'Page d’accueil d’un site sur l’internet',
    'Ensemble monumental comportant une ou plusieurs portes, situé sur l’une des façades d’un édifice religieux',
  ),
  sensNouveau(
    {
      mot: 'mémoire',
      nouveau: 'dispositif qui enregistre les données d’un ordinateur',
      court: 'données',
      ancien: 'faculté de se souvenir',
      phraseNouvelle: 'La mémoire de l’ordinateur est pleine.',
      phraseAncienne: 'Ce vieil homme a une bonne mémoire.',
    },
    'Mémoire d’un ordinateur, d’une machine électronique, etc., dispositif permettant à l’ordinateur',
    'Faculté qu’a l’esprit de fixer, de conserver et de rappeler des idées',
  ),
  sensNouveau(
    {
      mot: 'fichier',
      nouveau: 'ensemble de données enregistré par un ordinateur',
      court: 'document',
      ancien: 'ensemble de fiches classées',
      phraseNouvelle: 'J’enregistre mon fichier avant d’éteindre l’ordinateur.',
      phraseAncienne: 'La bibliothécaire consulte le fichier en carton des auteurs.',
    },
    'Ensemble organisé de données ayant trait à un même sujet, enregistré sur un support informatique',
    'Ensemble de fiches ayant trait à un même sujet',
  ),
  sensNouveau(
    {
      mot: 'menu',
      nouveau: 'liste des opérations affichée sur un écran',
      court: 'écran',
      ancien: 'liste des plats d’un repas',
      phraseNouvelle: 'J’ouvre le menu de l’application.',
      phraseAncienne: 'Le menu du jour propose une soupe.',
    },
    'Liste, affichée sur l’écran d’un appareil électronique, des différentes opérations proposées à l’utilisateur.',
    'Liste détaillée des mets qui composent un repas',
  ),
  sensNouveau(
    {
      mot: 'pirate',
      nouveau: 'personne qui force un système informatique',
      court: 'intrus',
      ancien: 'brigand qui attaque les navires',
      phraseNouvelle: 'Un pirate a volé les mots de passe.',
      phraseAncienne: 'Le pirate attaque le navire marchand.',
    },
    'Personne qui pirate un système informatique.',
    'membre d’un équipage qui attaque et pille des navires marchands',
  ),
  sensNouveau(
    {
      mot: 'moteur',
      nouveau: 'logiciel qui cherche des sites sur internet',
      court: 'recherche',
      ancien: 'machine qui produit un mouvement',
      phraseNouvelle: 'Je tape un mot clef dans le moteur de recherche.',
      phraseAncienne: 'Le moteur du bateau tousse.',
    },
    'Moteur de recherche, logiciel permettant de trouver des sites',
    'Appareil qui utilise une source quelconque d’énergie pour produire de l’énergie mécanique, du mouvement',
  ),
];

export interface FormeNouvelle {
  readonly mot: string;
  readonly procede: 'derivation' | 'melange' | 'composition';
  /** Mot de départ à écrire (le premier pour une composition). */
  readonly base: string;
  readonly origine: string;
  readonly phrase: string;
  readonly faitId: string;
}

const forme = (donnees: Omit<FormeNouvelle, 'faitId'>, citation: string): FormeNouvelle => ({
  ...donnees,
  faitId: acad(donnees.mot, citation, `neo-${slug(donnees.mot)}`),
});

export const FORMES_NOUVELLES: readonly FormeNouvelle[] = [
  forme(
    {
      mot: 'cadreur',
      procede: 'derivation',
      base: 'cadrer',
      origine: 'formé sur « cadrer »',
      phrase: 'Le cadreur filme la scène.',
    },
    'XXe siècle. Dérivé de cadrer.',
  ),
  forme(
    {
      mot: 'logiciel',
      procede: 'derivation',
      base: 'logique',
      origine: 'formé sur « logique »',
      phrase: 'Ce logiciel dessine des plans.',
    },
    'XXe siècle. Dérivé de logique.',
  ),
  forme(
    {
      mot: 'numériser',
      procede: 'derivation',
      base: 'numérique',
      origine: 'formé sur « numérique »',
      phrase: 'Il faut numériser ces photos.',
    },
    'XXe siècle. Dérivé de numérique.',
  ),
  forme(
    {
      mot: 'informatique',
      procede: 'derivation',
      base: 'information',
      origine: 'formé sur « information »',
      phrase: 'Elle étudie l’informatique.',
    },
    'XXe siècle. Dérivé d’information sur le modèle de mathématique, électronique.',
  ),
  forme(
    {
      mot: 'progiciel',
      procede: 'melange',
      base: 'programme',
      origine: 'mélange de « programme » et « logiciel »',
      phrase: 'L’entreprise achète un progiciel.',
    },
    'XXe siècle. Composé à partir de programme et de logiciel.',
  ),
  forme(
    {
      mot: 'franglais',
      procede: 'melange',
      base: 'français',
      origine: 'croisement de « français » et « anglais »',
      phrase: 'Cette publicité parle franglais.',
    },
    'XXe siècle. Composé à partir du croisement de français et d’anglais.',
  ),
  forme(
    {
      mot: 'didacticiel',
      procede: 'melange',
      base: 'didactique',
      origine: 'début de « didactique » et fin de « logiciel »',
      phrase: 'Un didacticiel explique le montage.',
    },
    'XXe siècle. Composé du radical de didactique et de la finale de logiciel.',
  ),
  forme(
    {
      mot: 'multimédia',
      procede: 'composition',
      base: 'média',
      origine: '« multi- » ajouté à « média »',
      phrase: 'La salle multimédia ouvre à midi.',
    },
    'XXe siècle. Composé de multi- et de média.',
  ),
  forme(
    {
      mot: 'médiathèque',
      procede: 'composition',
      base: 'média',
      origine: '« média » suivi de « -thèque »',
      phrase: 'La médiathèque prête des films.',
    },
    'XXe siècle. Composé de média et de -thèque, sur le modèle de bibliothèque.',
  ),
];

/** Autres mots de départ justes : mot entier lisible dans le néologisme. */
export const AUTRES_BASES: Readonly<Record<string, readonly string[]>> = {
  cadreur: ['cadre'],
  multimédia: ['médias'],
  médiathèque: ['médias'],
};

// ───────────────────────── Faits et sources ─────────────────────────

export const FAITS_VOCABULAIRE_5E: readonly Fait[] = [...faits.values()];

export const faitVocabulaire5e = (id: string): Fait => {
  const x = faits.get(id);
  if (!x) throw new RangeError(`fait inconnu : ${id}`);
  return x;
};

export const SENS_VOCABULAIRE_5E = {
  dictionnaire: {
    type: 'savais-tu',
    text: 'Dans un dictionnaire, on cherche un verbe sous son infinitif présent.',
    source: 'academie-infinitif',
    citation: 'L’entrée des verbes dans les dictionnaires se fait sous la forme de l’infinitif présent.',
  },
  sens: {
    type: 'savais-tu',
    text: '« Polysémie » vient d’un mot grec qui veut dire « qui a beaucoup de significations ».',
    source: 'academie-polysemie',
    citation: 'Emprunté du grec chrétien polusêmos, « qui a beaucoup de significations »',
  },
  forme: {
    type: 'histoire',
    text: 'Le mot « préfixe » vient du latin : « devant » et « fixer ».',
    source: 'academie-prefixe',
    citation: 'lui-même composé de prae, « devant, avant », et figere, « ficher, planter, fixer ».',
  },
  affixes: {
    type: 'usage',
    text: 'Le préfixe « re- » marque souvent la répétition, comme dans « redire » ou « refaire ».',
    source: 'academie-pref-re',
    citation: 'Il marque la répétition ou la reprise, comme dans Redire, Refaire, Recommencer.',
  },
  etymologie: {
    type: 'savais-tu',
    text: 'Le mot « karaté », venu du japonais, signifie « main vide ».',
    source: 'academie-karate',
    citation: 'Mot japonais signifiant proprement « main vide ».',
  },
  neologisme: {
    type: 'histoire',
    text: 'Le mot « robot » a été créé par un écrivain tchèque, Karel Capek.',
    source: 'academie-robot',
    citation: 'Mot créé par l’écrivain tchèque Karel Capek',
  },
} as const satisfies Record<string, Sens>;
