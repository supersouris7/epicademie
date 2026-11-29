/**
 * Données du chapitre « Les accords » (5e) : faits cités et phrases écrites pour l'exercice (aucun prénom). Les formes
 * accordées sont écrites en entier et contrôlées par le test du chapitre.
 */
import type { Sens } from '../types.ts';
import { at } from './outils.ts';
import type { Fait } from './phrases.donnees.ts';

const PROGRAMME = 'francais-cycle4-2026';
const GRAMMAIRE = 'eduscol-grammaire-francais';

const fait =
  (source: string) =>
  (id: string, citation: string): Fait => ({ id, source, citation });
const prog = fait(PROGRAMME);
const gram = fait(GRAMMAIRE);
const academie = fait('academie-questions-langue');

export const FAITS_ACCORDS_5E: readonly Fait[] = [
  prog('k5-gn', 'Maitriser les chaines d’accord du groupe nominal en développant son raisonnement.'),
  prog('k5-attribut', 'Maitriser les chaines d’accord de l’attribut du sujet en développant son raisonnement.'),
  prog(
    'k5-sujet',
    'Maitriser les cas complexes de l’accord sujet-verbe (sujet séparé du verbe par un complément, sujet comportant plusieurs noms).',
  ),
  prog(
    'k5-participe',
    'Justifier à l’oral ou à l’écrit l’accord du participe passé employé avec l’auxiliaire être et avec l’auxiliaire avoir (COD antéposé dont pronom personnel COD, à distinguer du COI).',
  ),
  prog(
    'k5-attributifs',
    'Identifier les verbes attributifs en repérant l’emploi occasionnellement attributif de certains verbes.',
  ),
  gram('k5-noyau', 'Le groupe nominal (GN) est un groupe syntaxique dont le noyau est un nom (N).'),
  gram('k5-determinant', 'Le déterminant s’accorde en genre et en nombre avec le nom.'),
  gram('k5-adjectif', 'Il s’accorde en genre et en nombre avec le nom auquel il se rapporte.'),
  gram(
    'k5-attribut-def',
    'L’attribut du sujet est un constituant obligatoire du GV dont le noyau est un verbe attributif.',
  ),
  gram(
    'k5-etre',
    'Le premier des verbes attributifs est le verbe être, qui permet l’expression d’une propriété du sujet (Alice est grande), d’un état du sujet (Alice est malade) ou d’effectuer une catégorisation du sujet (Alice est avocate).',
  ),
  gram('k5-nuances', 'D’autres verbes attributifs ajoutent des nuances aspectuelles'),
  gram('k5-modales', '(sembler, paraître, avoir l’air : Elle semble/paraît/a l’air heureuse)'),
  gram(
    'k5-emplois-etre',
    'être n’est pas intrinsèquement un verbe attributif : il connaît des emplois attributifs, mais peut aussi être employé dans d’autres emplois',
  ),
  gram('k5-gs', 'Le groupe sujet (GS) règle l’accord du verbe'),
  gram(
    'k5-gs-pronom',
    'Dans tous les cas, il est l’équivalent syntaxique d’un groupe nominal (GN) et peut être remplacé par il, elle ou cela',
  ),
  fait('littre-et')(
    'k5-plusieurs',
    'La règle est que, et joignant deux ou plusieurs substantifs, le verbe qui s’y rapporte, se mette au pluriel.',
  ),
  academie(
    'k5-pp-etre',
    'Conjugué avec l’auxiliaire « être » ou avec un verbe d’état, ou employé comme adjectif, le participe passé des verbes non pronominaux s’accorde comme un adjectif : Elle est arrivée ; Elles semblent découragées',
  ),
  academie(
    'k5-pp-avoir',
    'Employé avec l’auxiliaire avoir, le participe passé s’accorde en genre et en nombre avec le complément d’objet direct quand cet objet le précède : les crêpes qu’elle a mangées.',
  ),
  academie(
    'k5-pp-apres',
    'Si le complément d’objet direct le suit ou s’il n’y a pas de complément d’objet direct, il ne varie pas : Elle a mangé des crêpes.',
  ),
  academie(
    'k5-pp-place',
    'le participe passé s’accorde en genre et en nombre avec le complément d’objet direct quand cet objet le précède : les crêpes qu’elle a mangées. Si le complément d’objet direct le suit ou s’il n’y a pas de complément d’objet direct, il ne varie pas',
  ),
  academie(
    'k5-pp-coi',
    'Le participe des verbes intransitifs, transitifs indirects et impersonnels, n’ayant pas de complément d’objet direct, reste toujours invariable : Ces romans nous ont beaucoup plu',
  ),
  gram('k5-cod', 'pronoms personnels de fonction complément d’objet direct : le, la, les'),
  gram('k5-coi', 'pronoms personnels de fonction complément d’objet indirect : lui'),
  fait('academie-devenir')('k5-devenir', 'Avec un adjectif en position d’attribut. Devenir sage, savant, jaloux.'),
  fait('cnrtl-demeurer')(
    'k5-demeurer',
    'Rester, continuer d’être dans un certain état ou situation. — [Suivi d’un attribut] Demeurer immobile',
  ),
  fait('cnrtl-rester')('k5-rester', '[Suivi d’un adj. attribut ou d’une expr.] Rester coi'),
  fait('cnrtl-tomber')(
    'k5-tomber',
    'Se retrouver dans tel ou tel état physique ou moral, sous tel ou tel aspect. 1.Tomber + attribut.',
  ),
  fait('cnrtl-paraitre')('k5-paraitre', 'Paraître (à qqn) + attribut du suj.'),
];

export const faitAccords = (id: string): Fait => {
  const x = FAITS_ACCORDS_5E.find((y) => y.id === id);
  if (!x) throw new Error(`fait inconnu : ${id}`);
  return x;
};

const sensDe = (type: Sens['type'], text: string, id: string): Sens => {
  const f = faitAccords(id);
  return { type, text, source: f.source, citation: f.citation };
};

export const SENS_ACCORDS = {
  gn: sensDe(
    'savais-tu',
    'Dans un groupe nominal, le déterminant prend le genre et le nombre du nom.',
    'k5-determinant',
  ),
  attribut: sensDe('usage', 'L’attribut permet de dire une qualité, un état ou une catégorie du sujet.', 'k5-etre'),
  sujet: sensDe(
    'savais-tu',
    'Quand « et » relie plusieurs noms, le verbe qui s’y rapporte se met au pluriel.',
    'k5-plusieurs',
  ),
  participe: sensDe(
    'savais-tu',
    'Avec « avoir », l’accord dépend de la place du complément d’objet direct.',
    'k5-pp-place',
  ),
  attributifs: sensDe(
    'savais-tu',
    'Le verbe « être » n’est pas toujours attributif : il a aussi d’autres emplois.',
    'k5-emplois-etre',
  ),
};

// ───────────────────────── 1. Chaîne d'accord du groupe nominal ─────────────────────────

export interface Gn {
  /** [déterminant, nom, adjectif] au nombre et au genre voulus. */
  readonly det: string;
  readonly nom: string;
  readonly adj: string;
  /** Déterminant, nom et adjectif fautifs (autre genre ou autre nombre). */
  readonly fauxDet: string;
  readonly fauxNom: string;
  readonly fauxAdj: string;
  /** Complément du nom, d'un autre nombre ou d'un autre genre. */
  readonly complement: string;
  /** Adjectif accordé (à tort) avec le nom du complément. */
  readonly adjComplement: string;
}

const gn = (
  [det, nom, adj]: readonly [string, string, string],
  [fauxDet, fauxNom, fauxAdj]: readonly [string, string, string],
  complement: string,
  adjComplement: string,
): Gn => ({ det, nom, adj, fauxDet, fauxNom, fauxAdj, complement, adjComplement });

export const GNS: readonly Gn[] = [
  gn(['les', 'lanternes', 'allumées'], ['la', 'lanterne', 'allumés'], 'du port', 'allumé'),
  gn(['des', 'barques', 'blanches'], ['une', 'barque', 'blancs'], 'du pêcheur', 'blanc'),
  gn(['les', 'portes', 'fermées'], ['la', 'porte', 'fermés'], 'du grenier', 'fermé'),
  gn(['des', 'sentiers', 'étroits'], ['un', 'sentier', 'étroites'], 'de la forêt', 'étroite'),
  gn(['les', 'feuilles', 'mortes'], ['la', 'feuille', 'morts'], 'du chêne', 'mort'),
  gn(['les', 'gardiennes', 'attentives'], ['la', 'gardienne', 'attentifs'], 'du musée', 'attentif'),
  gn(['des', 'rideaux', 'épais'], ['un', 'rideau', 'épaisses'], 'de la salle', 'épaisse'),
  gn(['les', 'cloches', 'anciennes'], ['la', 'cloche', 'anciens'], 'du clocher', 'ancien'),
  gn(['des', 'valises', 'lourdes'], ['une', 'valise', 'lourds'], 'du voyageur', 'lourd'),
  gn(['les', 'chevaux', 'nerveux'], ['le', 'cheval', 'nerveuses'], 'de la cavalière', 'nerveuse'),
  gn(['des', 'fenêtres', 'ouvertes'], ['une', 'fenêtre', 'ouverts'], 'du château', 'ouvert'),
  gn(['les', 'marches', 'usées'], ['la', 'marche', 'usés'], 'de l’escalier', 'usé'),
];

export interface Accorder {
  readonly avant: string;
  /** Adjectif donné au masculin singulier. */
  readonly base: string;
  readonly forme: string;
  readonly apres: string;
  /** Écritures fautives typiques. */
  readonly fautes: readonly [string, string];
}

const ac = (avant: string, base: string, forme: string, apres: string, fautes: Accorder['fautes']): Accorder => ({
  avant,
  base,
  forme,
  apres,
  fautes,
});

export const A_ACCORDER: readonly Accorder[] = [
  ac('Il raconte des histoires', 'merveilleux', 'merveilleuses', '.', ['merveilleux', 'merveilleuse']),
  ac('Elle donne une réponse', 'franc', 'franche', '.', ['franc', 'franches']),
  ac('Nous lisons des journaux', 'local', 'locaux', '.', ['local', 'locals']),
  ac('Il porte des bottes', 'neuf', 'neuves', '.', ['neufs', 'neuve']),
  ac('On entend une voix', 'doux', 'douce', 'au loin.', ['doux', 'douces']),
  ac('La cave garde des pommes', 'frais', 'fraîches', '.', ['frais', 'fraîche']),
  ac('Ils ouvrent une porte', 'secret', 'secrète', '.', ['secret', 'secrètes']),
  ac('La nuit apporte des brumes', 'épais', 'épaisses', '.', ['épais', 'épaisse']),
  ac('Le renard ouvre des yeux', 'vif', 'vifs', '.', ['vives', 'vif']),
  ac('Ils vivent des aventures', 'dangereux', 'dangereuses', '.', ['dangereux', 'dangereuse']),
  ac('Elle prépare une soirée', 'long', 'longue', '.', ['long', 'longues']),
  ac('Le jardin offre des roses', 'blanc', 'blanches', '.', ['blancs', 'blanche']),
];

/** Groupe nominal étendu : trois adjectifs, séparés du nom noyau. */
export interface Etendu {
  readonly noyau: string;
  /** Six morceaux : texte avant le premier trou, puis après chaque trou. */
  readonly morceaux: readonly [string, string, string, string];
  /** [donné, forme juste] pour chaque trou. */
  readonly trous: readonly [readonly [string, string], readonly [string, string], readonly [string, string]];
}

const et = (noyau: string, morceaux: Etendu['morceaux'], trous: Etendu['trous']): Etendu => ({
  noyau,
  morceaux,
  trous,
});

export const ETENDUS: readonly Etendu[] = [
  et(
    'bannières',
    ['Les', 'bannières', 'de ces navires,', ', claquent au vent.'],
    [
      ['grand', 'grandes'],
      ['blanc', 'blanches'],
      ['déchiré', 'déchirées'],
    ],
  ),
  et(
    'lanternes',
    ['Ces', 'lanternes', 'du vieux pont,', ', éclairent la nuit.'],
    [
      ['petit', 'petites'],
      ['rouillé', 'rouillées'],
      ['allumé', 'allumées'],
    ],
  ),
  et(
    'chiens',
    ['Ces', 'chiens', 'de la bergère,', ', surveillent le troupeau.'],
    [
      ['grand', 'grands'],
      ['noir', 'noirs'],
      ['attentif', 'attentifs'],
    ],
  ),
  et(
    'tour',
    ['La', 'tour', 'des remparts,', ', domine la ville.'],
    [
      ['haut', 'haute'],
      ['carré', 'carrée'],
      ['abandonné', 'abandonnée'],
    ],
  ),
  et(
    'manteaux',
    ['Les', 'manteaux', 'de la voyageuse,', ', sèchent près du feu.'],
    [
      ['long', 'longs'],
      ['vert', 'verts'],
      ['mouillé', 'mouillés'],
    ],
  ),
  et(
    'cabanes',
    ['Les', 'cabanes', 'du bûcheron,', ', résistent à l’orage.'],
    [
      ['vieux', 'vieilles'],
      ['bas', 'basses'],
      ['isolé', 'isolées'],
    ],
  ),
  et(
    'sentiers',
    ['Ces', 'sentiers', 'de la montagne,', ', fatiguent les marcheurs.'],
    [
      ['long', 'longs'],
      ['étroit', 'étroits'],
      ['gelé', 'gelés'],
    ],
  ),
  et(
    'robe',
    ['La', 'robe', 'de ces danseurs,', ', brille sous la lampe.'],
    [
      ['joli', 'jolie'],
      ['bleu', 'bleue'],
      ['brodé', 'brodée'],
    ],
  ),
];

/** Groupes à récrire au pluriel : déterminant, adjectif, nom, adjectif. */
export interface Pluriel {
  readonly singulier: string;
  /** [déterminant, premier adjectif, nom, second adjectif] au pluriel. */
  readonly pluriel: readonly [string, string, string, string];
  readonly suite: string;
}

const pl = (singulier: string, pluriel: Pluriel['pluriel'], suite: string): Pluriel => ({ singulier, pluriel, suite });

export const A_PLURALISER: readonly Pluriel[] = [
  pl('le vieux cheval fatigué', ['les', 'vieux', 'chevaux', 'fatigués'], 'dorment dans le pré.'),
  pl('la grande tour isolée', ['les', 'grandes', 'tours', 'isolées'], 'veillent sur la côte.'),
  pl('le beau bateau blanc', ['les', 'beaux', 'bateaux', 'blancs'], 'quittent le port.'),
  pl('la longue rue déserte', ['les', 'longues', 'rues', 'désertes'], 'traversent le quartier.'),
  pl('le nouveau journal local', ['les', 'nouveaux', 'journaux', 'locaux'], 'paraissent ce matin.'),
  pl('la petite lampe allumée', ['les', 'petites', 'lampes', 'allumées'], 'éclairent la salle.'),
  pl('le joyeux garçon curieux', ['les', 'joyeux', 'garçons', 'curieux'], 'attendent le car.'),
  pl('la grosse pierre grise', ['les', 'grosses', 'pierres', 'grises'], 'bloquent le chemin.'),
];

// ───────────────────────── 2. Accord de l'attribut ─────────────────────────

export interface Attribut {
  readonly sujet: string;
  readonly noyau: string;
  readonly verbe: string;
  readonly base: string;
  /** Forme accordée. */
  readonly forme: string;
  /** Autres formes (fautives) de l'adjectif. */
  readonly fautes: readonly [string, string, string];
}

const at4 = (
  [sujet, noyau]: readonly [string, string],
  verbe: string,
  [base, forme]: readonly [string, string],
  fautes: Attribut['fautes'],
): Attribut => ({ sujet, noyau, verbe, base, forme, fautes });

export const ATTRIBUTS_SIMPLES: readonly Attribut[] = [
  at4(['La rivière', 'rivière'], 'est', ['profond', 'profonde'], ['profond', 'profonds', 'profondes']),
  at4(['Les nuits', 'nuits'], 'sont', ['froid', 'froides'], ['froid', 'froids', 'froide']),
  at4(['Le jardin', 'jardin'], 'est', ['vert', 'vert'], ['verte', 'verts', 'vertes']),
  at4(['Les ruelles', 'ruelles'], 'sont', ['étroit', 'étroites'], ['étroit', 'étroits', 'étroite']),
  at4(['La soupe', 'soupe'], 'est', ['chaud', 'chaude'], ['chaud', 'chauds', 'chaudes']),
  at4(['Les rochers', 'rochers'], 'sont', ['glissant', 'glissants'], ['glissant', 'glissante', 'glissantes']),
  at4(['Cette histoire', 'histoire'], 'est', ['long', 'longue'], ['long', 'longs', 'longues']),
  at4(['Les fenêtres', 'fenêtres'], 'sont', ['ouvert', 'ouvertes'], ['ouvert', 'ouverts', 'ouverte']),
];

/** Sujet suivi d'un complément du nom, avec un autre verbe attributif. */
export const ATTRIBUTS_COMPLEMENT: readonly Attribut[] = [
  at4(['Les murs de la ville', 'murs'], 'semblent', ['haut', 'hauts'], ['haut', 'haute', 'hautes']),
  at4(['La toiture des granges', 'toiture'], 'paraît', ['neuf', 'neuve'], ['neuf', 'neufs', 'neuves']),
  at4(['Les pas du géant', 'pas'], 'deviennent', ['lourd', 'lourds'], ['lourd', 'lourde', 'lourdes']),
  at4(['La couleur des tapis', 'couleur'], 'reste', ['vif', 'vive'], ['vif', 'vifs', 'vives']),
  at4(['Les branches du sapin', 'branches'], 'demeurent', ['vert', 'vertes'], ['vert', 'verts', 'verte']),
  at4(['Le regard des fillettes', 'regard'], 'semble', ['content', 'content'], ['contente', 'contents', 'contentes']),
  at4(['Les serrures du coffre', 'serrures'], 'paraissent', ['ancien', 'anciennes'], ['ancien', 'anciens', 'ancienne']),
  at4(['La voix des marins', 'voix'], 'devient', ['sourd', 'sourde'], ['sourd', 'sourds', 'sourdes']),
  at4(['Les gardiens de la tour', 'gardiens'], 'restent', ['muet', 'muets'], ['muet', 'muette', 'muettes']),
];

export interface AttributDifficile {
  readonly avant: string;
  readonly base: string;
  readonly forme: string;
  readonly apres: string;
  readonly fautes: readonly [string, string];
  readonly repere: string;
}

const ad = (
  [avant, apres]: readonly [string, string],
  [base, forme]: readonly [string, string],
  fautes: AttributDifficile['fautes'],
  repere: string,
): AttributDifficile => ({ avant, base, forme, apres, fautes, repere });

export const ATTRIBUTS_DIFFICILES: readonly AttributDifficile[] = [
  ad(['La table et la chaise sont', '.'], ['vert', 'vertes'], ['verte', 'verts'], 'deux noms féminins'),
  ad(['Le mur et le toit paraissent', '.'], ['neuf', 'neufs'], ['neuf', 'neuves'], 'deux noms masculins'),
  ad(['La mer et la plage semblent', '.'], ['désert', 'désertes'], ['déserte', 'déserts'], 'deux noms féminins'),
  ad(['Au loin, les collines restent', '.'], ['brumeux', 'brumeuses'], ['brumeux', 'brumeuse'], 'les collines'),
  ad(
    ['Dans la cour, tout au fond, les dalles deviennent', '.'],
    ['glissant', 'glissantes'],
    ['glissants', 'glissante'],
    'les dalles',
  ),
  ad(['Depuis l’orage, la route des vignes demeure', '.'], ['boueux', 'boueuse'], ['boueux', 'boueuses'], 'la route'),
  ad(['Comme elles paraissent', ' !'], ['joyeux', 'joyeuses'], ['joyeux', 'joyeuse'], 'elles'),
  ad(['Très', 'sont les ruelles du bourg.'], ['étroit', 'étroites'], ['étroit', 'étroits'], 'les ruelles'),
  ad(['Le chien et le chat semblent', '.'], ['content', 'contents'], ['content', 'contentes'], 'deux noms masculins'),
];

export interface RecitAttribut {
  readonly titre: string;
  readonly lignes: readonly [AttributDifficile, AttributDifficile, AttributDifficile];
}

const ra = (titre: string, ...lignes: RecitAttribut['lignes']): RecitAttribut => ({ titre, lignes });

export const RECITS_ATTRIBUT: readonly RecitAttribut[] = [
  ra(
    'Le manoir',
    ad(['La façade du manoir paraît', '.'], ['gris', 'grise'], ['gris', 'grises'], 'la façade'),
    ad(
      ['Les volets, tout en haut de la façade, semblent', '.'],
      ['pourri', 'pourris'],
      ['pourri', 'pourries'],
      'les volets',
    ),
    ad(['Très', ' sont les allées du parc.'], ['calme', 'calmes'], ['calme', 'calment'], 'les allées'),
  ),
  ra(
    'La tempête',
    ad(['Le ciel devient', '.'], ['noir', 'noir'], ['noire', 'noirs'], 'le ciel'),
    ad(
      ['Les vagues, au pied de la falaise, sont', '.'],
      ['violent', 'violentes'],
      ['violents', 'violente'],
      'les vagues',
    ),
    ad(['La barque et la bouée semblent', '.'], ['perdu', 'perdues'], ['perdus', 'perdue'], 'deux noms féminins'),
  ),
  ra(
    'Le marché',
    ad(['Le panier et le sac sont', '.'], ['plein', 'pleins'], ['plein', 'pleines'], 'deux noms masculins'),
    ad(['L’odeur des épices devient', '.'], ['fort', 'forte'], ['fort', 'fortes'], 'l’odeur'),
    ad(
      ['Très', ' paraissent les clientes.'],
      ['satisfait', 'satisfaites'],
      ['satisfaits', 'satisfaite'],
      'les clientes',
    ),
  ),
  ra(
    'La classe',
    ad(['La salle est', '.'], ['silencieux', 'silencieuse'], ['silencieux', 'silencieuses'], 'la salle'),
    ad(['Les cahiers, au fond de l’armoire, restent', '.'], ['fermé', 'fermés'], ['fermé', 'fermées'], 'les cahiers'),
    ad(['Très', ' semblent les questions.'], ['curieux', 'curieuses'], ['curieux', 'curieuse'], 'les questions'),
  ),
  ra(
    'L’hiver',
    ad(['Le toit et le clocher deviennent', '.'], ['blanc', 'blancs'], ['blanc', 'blanches'], 'deux noms masculins'),
    ad(['La fontaine paraît', '.'], ['gelé', 'gelée'], ['gelé', 'gelées'], 'la fontaine'),
    ad(['Très', ' sont les rues du village.'], ['désert', 'désertes'], ['déserts', 'déserte'], 'les rues'),
  ),
  ra(
    'Le voyage',
    ad(['La route semble', '.'], ['long', 'longue'], ['long', 'longues'], 'la route'),
    ad(
      ['Les voyageuses, après des heures de marche, sont', '.'],
      ['las', 'lasses'],
      ['las', 'lasse'],
      'les voyageuses',
    ),
    ad(
      ['La mule et la jument restent', '.'],
      ['courageux', 'courageuses'],
      ['courageux', 'courageuse'],
      'deux noms féminins',
    ),
  ),
];

// ───────────────────────── 3. Sujet éloigné ou plusieurs noms ─────────────────────────

export interface Accord {
  readonly avant: string;
  readonly apres: string;
  readonly infinitif: string;
  readonly temps: 'présent' | 'imparfait';
  /** Formes au singulier et au pluriel (3e personne). */
  readonly formes: readonly [string, string];
  readonly nombre: 'sg' | 'pl';
  /** Comment trouver le sujet. */
  readonly repere: string;
}

const sv = (
  [avant, apres]: readonly [string, string],
  [infinitif, singulier, pluriel]: readonly [string, string, string],
  nombre: Accord['nombre'],
  repere: string,
  temps: Accord['temps'] = 'présent',
): Accord => ({ avant, apres, infinitif, temps, formes: [singulier, pluriel], nombre, repere });

export const juste = (a: Accord): string => a.formes[a.nombre === 'sg' ? 0 : 1];
export const faux = (a: Accord): string => a.formes[a.nombre === 'sg' ? 1 : 0];

export const SUJETS_ELOIGNES: readonly Accord[] = [
  sv(['Le chant des oiseaux', 'les promeneurs.'], ['charmer', 'charme', 'charment'], 'sg', 'le noyau « chant »'),
  sv(['Les lumières de la ville', 'au loin.'], ['briller', 'brille', 'brillent'], 'pl', 'le noyau « lumières »'),
  sv(
    ['Le propriétaire des vignes', 'les grappes.'],
    ['surveiller', 'surveille', 'surveillent'],
    'sg',
    'le noyau « propriétaire »',
  ),
  sv(['Les voisins de ma tante', 'des légumes.'], ['cultiver', 'cultive', 'cultivent'], 'pl', 'le noyau « voisins »'),
  sv(['La cloche des deux chapelles', 'à midi.'], ['sonner', 'sonne', 'sonnent'], 'sg', 'le noyau « cloche »'),
  sv(
    ['Les pages du vieux livre', 'sous mes doigts.'],
    ['trembler', 'tremble', 'tremblent'],
    'pl',
    'le noyau « pages »',
  ),
  sv(['L’odeur des crêpes', 'dans la maison.'], ['monter', 'monte', 'montent'], 'sg', 'le noyau « odeur »'),
  sv(['Les enfants de la gardienne', 'dans la cour.'], ['jouer', 'joue', 'jouent'], 'pl', 'le noyau « enfants »'),
  sv(['Le toit des granges', 'sous la pluie.'], ['ruisseler', 'ruisselle', 'ruissellent'], 'sg', 'le noyau « toit »'),
];

export const SUJETS_MULTIPLES: readonly Accord[] = [
  sv(['Le vent et la pluie', 'les vitres.'], ['frapper', 'frappe', 'frappent'], 'pl', 'deux noms liés par « et »'),
  sv(['Le renard et le blaireau', 'sous la haie.'], ['dormir', 'dort', 'dorment'], 'pl', 'deux noms liés par « et »'),
  sv(
    ['La boulangère et son apprenti', 'la pâte.'],
    ['pétrir', 'pétrit', 'pétrissent'],
    'pl',
    'deux noms liés par « et »',
  ),
  sv(['Le tambour et la flûte', 'la fête.'], ['annoncer', 'annonce', 'annoncent'], 'pl', 'deux noms liés par « et »'),
  sv(['Ma sœur et ma cousine', 'un exposé.'], ['préparer', 'prépare', 'préparent'], 'pl', 'deux noms liés par « et »'),
  sv(['Le chêne et le frêne', 'leurs feuilles.'], ['perdre', 'perd', 'perdent'], 'pl', 'deux noms liés par « et »'),
  sv(['Le marin et le mousse', 'la voile.'], ['hisser', 'hisse', 'hissent'], 'pl', 'deux noms liés par « et »'),
  sv(
    ['La peinture et la musique', 'ma tante.'],
    ['passionner', 'passionne', 'passionnent'],
    'pl',
    'deux noms liés par « et »',
  ),
];

/** Cas plus difficiles, à l'imparfait : sujet inversé, pronom placé devant le verbe, deux noms éloignés. */
export const SUJETS_DIFFICILES: readonly Accord[] = [
  sv(
    ['Au fond de la vallée', 'les cloches des troupeaux.'],
    ['tinter', 'tintait', 'tintaient'],
    'pl',
    'le sujet placé après le verbe',
    'imparfait',
  ),
  sv(
    ['Derrière les volets', 'une lumière.'],
    ['trembler', 'tremblait', 'tremblaient'],
    'sg',
    'le sujet placé après le verbe',
    'imparfait',
  ),
  sv(
    ['Les histoires du vieux marin les', 'toujours.'],
    ['étonner', 'étonnait', 'étonnaient'],
    'pl',
    'le noyau « histoires », et non « les »',
    'imparfait',
  ),
  sv(
    ['Le gardien des clés les', 'chaque soir.'],
    ['compter', 'comptait', 'comptaient'],
    'sg',
    'le noyau « gardien », et non « les »',
    'imparfait',
  ),
  sv(
    ['La neige et le gel des nuits', 'la route.'],
    ['couvrir', 'couvrait', 'couvraient'],
    'pl',
    'les deux noms « neige » et « gel »',
    'imparfait',
  ),
  sv(
    ['Sur la branche la plus haute', 'deux merles.'],
    ['chanter', 'chantait', 'chantaient'],
    'pl',
    'le sujet placé après le verbe',
    'imparfait',
  ),
  sv(
    ['La maîtresse de ces chiens les', 'près du pont.'],
    ['appeler', 'appelait', 'appelaient'],
    'sg',
    'le noyau « maîtresse »',
    'imparfait',
  ),
  sv(
    ['Le fils et la fille du meunier', 'au moulin.'],
    ['travailler', 'travaillait', 'travaillaient'],
    'pl',
    'les deux noms « fils » et « fille »',
    'imparfait',
  ),
];

// ───────────────────────── 4. Participe passé ─────────────────────────

/** Participes passés : masculin singulier, féminin singulier, masculin pluriel, féminin pluriel. */
export const PARTICIPES = {
  partir: ['parti', 'partie', 'partis', 'parties'],
  arriver: ['arrivé', 'arrivée', 'arrivés', 'arrivées'],
  tomber: ['tombé', 'tombée', 'tombés', 'tombées'],
  venir: ['venu', 'venue', 'venus', 'venues'],
  sortir: ['sorti', 'sortie', 'sortis', 'sorties'],
  rester: ['resté', 'restée', 'restés', 'restées'],
  manger: ['mangé', 'mangée', 'mangés', 'mangées'],
  lire: ['lu', 'lue', 'lus', 'lues'],
  voir: ['vu', 'vue', 'vus', 'vues'],
  prendre: ['pris', 'prise', 'pris', 'prises'],
  écrire: ['écrit', 'écrite', 'écrits', 'écrites'],
  finir: ['fini', 'finie', 'finis', 'finies'],
  cueillir: ['cueilli', 'cueillie', 'cueillis', 'cueillies'],
  ouvrir: ['ouvert', 'ouverte', 'ouverts', 'ouvertes'],
  ranger: ['rangé', 'rangée', 'rangés', 'rangées'],
  parler: ['parlé', 'parlée', 'parlés', 'parlées'],
  téléphoner: ['téléphoné', 'téléphonée', 'téléphonés', 'téléphonées'],
} as const;

export type Infinitif = keyof typeof PARTICIPES;
/** Rang de la forme : masculin singulier, féminin singulier, masculin pluriel, féminin pluriel. */
export type Rang = 0 | 1 | 2 | 3;

export interface Participe {
  /** Phrase d’introduction éventuelle puis début de la phrase, jusqu’au participe. */
  readonly avant: string;
  readonly infinitif: Infinitif;
  readonly rang: Rang;
  readonly apres: string;
  /** Raison de l’accord (ou de son absence), pour l’explication. */
  readonly regle: Regle;
}

export type Regle = 'etre' | 'avoirApres' | 'avoirAvant' | 'coi';

export const REPERE_REGLE: Record<Regle, string> = {
  etre: 'Avec « être », le participe s’accorde avec le sujet.',
  avoirApres: 'Avec « avoir », si le COD suit le verbe, le participe ne change pas.',
  avoirAvant: 'Avec « avoir », le participe s’accorde avec le COD placé avant.',
  coi: 'Le pronom placé avant est un COI : le participe reste invariable.',
};

export const forme = (x: Pick<Participe, 'infinitif' | 'rang'>): string => PARTICIPES[x.infinitif][x.rang];

const pp = (regle: Regle, avant: string, infinitif: Infinitif, rang: Rang, apres: string): Participe => ({
  regle,
  avant,
  infinitif,
  rang,
  apres,
});

export const AVEC_ETRE: readonly Participe[] = [
  pp('etre', 'Les voyageuses sont', 'partir', 3, 'à l’aube.'),
  pp('etre', 'La messagère est', 'arriver', 1, 'avant midi.'),
  pp('etre', 'Les feuilles sont', 'tomber', 3, 'pendant la nuit.'),
  pp('etre', 'Mes cousins sont', 'venir', 2, 'nous voir.'),
  pp('etre', 'La cavalière est', 'sortir', 1, 'de la grange.'),
  pp('etre', 'Les marins sont', 'rester', 2, 'sur le quai.'),
  pp('etre', 'Les hirondelles sont', 'partir', 3, 'vers le sud.'),
  pp('etre', 'Le facteur est', 'venir', 0, 'très tôt.'),
  pp('etre', 'Ma tante est', 'rester', 1, 'au village.'),
];

export const AVOIR_APRES: readonly Participe[] = [
  pp('avoirApres', 'La cuisinière a', 'manger', 0, 'des fraises.'),
  pp('avoirApres', 'Les élèves ont', 'lire', 0, 'des légendes.'),
  pp('avoirApres', 'Mes voisines ont', 'cueillir', 0, 'des pommes.'),
  pp('avoirApres', 'Les gardiens ont', 'ouvrir', 0, 'les grilles.'),
  pp('avoirApres', 'Elle a', 'écrire', 0, 'deux lettres.'),
  pp('avoirApres', 'Les touristes ont', 'prendre', 0, 'des photos.'),
  pp('avoirApres', 'Nous avons', 'ranger', 0, 'les chaises.'),
  pp('avoirApres', 'La randonneuse a', 'voir', 0, 'des chamois.'),
];

export const AVOIR_AVANT: readonly Participe[] = [
  pp('avoirAvant', 'Ta lettre ? Je l’ai', 'lire', 1, 'hier.'),
  pp('avoirAvant', 'Les photos ? Il les a', 'prendre', 3, 'au sommet.'),
  pp('avoirAvant', 'Ces pommes, nous les avons', 'cueillir', 3, 'ce matin.'),
  pp('avoirAvant', 'La grille ? Le gardien l’a', 'ouvrir', 1, 'à huit heures.'),
  pp('avoirAvant', 'Les chamois ? Elle les a', 'voir', 2, 'de loin.'),
  pp('avoirAvant', 'Quant aux chaises, vous les avez', 'ranger', 3, 'au fond.'),
  pp('avoirAvant', 'Ce roman, ma sœur l’a', 'finir', 0, 'dimanche.'),
  pp('avoirAvant', 'Quelles légendes avez-vous', 'lire', 3, '?'),
  pp('avoirAvant', 'Combien de lettres as-tu', 'écrire', 3, '?'),
];

export const AVEC_COI: readonly Participe[] = [
  pp('coi', 'Tes cousines ? Je leur ai', 'parler', 0, 'ce matin.'),
  pp('coi', 'Ma voisine ? Je lui ai', 'téléphoner', 0, 'hier.'),
  pp('coi', 'Les marins ? La guide leur a', 'écrire', 0, 'une lettre.'),
  pp('coi', 'Les fillettes ? Nous leur avons', 'parler', 0, 'dans la cour.'),
  pp('coi', 'Mes tantes ? Il leur a', 'téléphoner', 0, 'ce soir.'),
  pp('coi', 'La directrice ? Les délégués lui ont', 'parler', 0, 'longuement.'),
];

/** Phrases entières d’un QCM sur « avoir » : la bonne, puis trois erreurs expliquées. */
export interface PhraseAvoir {
  readonly juste: Participe;
  /** Rangs fautifs, d’écritures toutes différentes. */
  readonly faux: readonly [Rang, Rang, Rang];
}

const pa = (juste: Participe, faux: PhraseAvoir['faux']): PhraseAvoir => ({ juste, faux });

export const QCM_AVOIR: readonly PhraseAvoir[] = [
  pa(at(AVOIR_AVANT, 0), [0, 2, 3]),
  pa(at(AVOIR_AVANT, 2), [0, 1, 2]),
  pa(at(AVOIR_AVANT, 5), [0, 1, 2]),
  pa(at(AVOIR_AVANT, 4), [0, 1, 3]),
  pa(at(AVOIR_APRES, 0), [1, 2, 3]),
  pa(at(AVOIR_APRES, 2), [1, 2, 3]),
  pa(at(AVOIR_APRES, 3), [1, 2, 3]),
  pa(at(AVOIR_APRES, 6), [1, 2, 3]),
];

// ───────────────────────── 5. Verbes attributifs ─────────────────────────

export interface Attributif {
  readonly phrase: string;
  /** Écritures du verbe attributif, la première est celle de la phrase. */
  readonly verbes: readonly string[];
  readonly attribut: string;
}

const va = (phrase: string, attribut: string, ...verbes: string[]): Attributif => ({ phrase, verbes, attribut });

export const ATTRIBUTIFS: readonly Attributif[] = [
  va('Le ciel devient sombre.', 'sombre', 'devient'),
  va('La salle reste silencieuse.', 'silencieuse', 'reste'),
  va('Ce vieux pont paraît fragile.', 'fragile', 'paraît', 'parait'),
  va('Les marcheurs semblent fatigués.', 'fatigués', 'semblent'),
  va('Mon oncle est jardinier.', 'jardinier', 'est'),
  va('Les élèves demeurent attentifs.', 'attentifs', 'demeurent'),
  va('La gardienne a l’air inquiète.', 'inquiète', 'a l’air', "a l'air"),
  va('Le petit chien tombe malade.', 'malade', 'tombe'),
  va('Cette montagne est immense.', 'immense', 'est'),
  va('La nuit devient glaciale.', 'glaciale', 'devient'),
];

/** Phrases sans verbe attributif : action, complément d’objet, auxiliaire, lieu. */
export const NON_ATTRIBUTIFS: readonly (readonly [string, string])[] = [
  ['Le chien mange sa pâtée.', 'Ici, le groupe qui suit le verbe est un complément d’objet direct.'],
  ['La guide ouvre la porte.', 'Ici, le verbe a un complément d’objet direct.'],
  ['Les élèves sont arrivés.', 'Ici, « être » est un auxiliaire : il forme un temps composé.'],
  ['Ma tante habite près du port.', 'Ici, la suite indique un lieu : elle ne décrit pas le sujet.'],
  ['Le marin répare son filet.', 'Ici, le verbe exprime une action sur un objet.'],
  ['La voisine est partie tôt.', 'Ici, « être » est un auxiliaire : il forme un temps composé.'],
  ['Les oiseaux chantent à l’aube.', 'Ici, le verbe exprime une action.'],
  ['Le facteur distribue le courrier.', 'Ici, le verbe a un complément d’objet direct.'],
  ['Les randonneurs traversent la forêt.', 'Ici, le verbe a un complément d’objet direct.'],
];

export interface Emploi {
  readonly phrase: string;
  readonly verbe: string;
  readonly attributif: boolean;
  /** Attribut, si le verbe est attributif. */
  readonly attribut?: string;
  readonly repere: string;
}

const oui = (phrase: string, verbe: string, attribut: string): Emploi => ({
  phrase,
  verbe,
  attributif: true,
  attribut,
  repere: `« ${attribut} » décrit le sujet`,
});
const non = (phrase: string, verbe: string, repere: string): Emploi => ({ phrase, verbe, attributif: false, repere });

/** Un même verbe, tantôt attributif, tantôt non. */
export const EMPLOIS_ATTRIBUTIFS: readonly Emploi[] = [
  oui('Le petit chien tombe malade.', 'tombe', 'malade'),
  non('Le petit chien tombe dans la mare.', 'tombe', 'le chien chute à un endroit'),
  oui('La boutique reste ouverte.', 'reste', 'ouverte'),
  non('Mon frère reste à la maison.', 'reste', 'la suite indique un lieu'),
  oui('Les voyageurs demeurent silencieux.', 'demeurent', 'silencieux'),
  non('Les voyageurs demeurent près de la gare.', 'demeurent', 'la suite indique un lieu'),
  oui('Cette chaise paraît solide.', 'paraît', 'solide'),
  non('La lune paraît derrière la colline.', 'paraît', 'le verbe veut dire « apparaître »'),
  oui('La grange est vide.', 'est', 'vide'),
  non('La cavalière est sortie.', 'est', 'le verbe « être » sert d’auxiliaire'),
  oui('Ma voisine devient avocate.', 'devient', 'avocate'),
  non('Les clés sont dans le tiroir.', 'sont', 'la suite indique un lieu'),
];
