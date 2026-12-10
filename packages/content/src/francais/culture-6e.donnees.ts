/**
 * Données du chapitre « Culture littéraire » (6e). Faits cités : identifiant de source (registre `sources.ts`) et
 * citation exacte. Tous les récits, poèmes et scènes à lire sont écrits pour l'exercice.
 */
import type { Chronologie, Long } from './lecture-6e.donnees.ts';
import type { Choix, Saisie } from './lecture-cm2.donnees.ts';
import type { Fait } from './phrases.donnees.ts';

const PROGRAMME = 'francais-cycle3-2025';

const faits = new Map<string, Fait>();
const fait = (id: string, source: string, citation: string): string => {
  faits.set(id, { id: `cl6-${id}`, source, citation });
  return `cl6-${id}`;
};
/** Article du Dictionnaire de l'Académie française, 9e édition (identifiant `academie-…`). */
const acad = (article: string, citation: string, id = article) => fait(`def-${id}`, `academie-${article}`, citation);
/** Article du Trésor de la langue française informatisé (identifiant `cnrtl-…`). */
const tlf = (article: string, citation: string, id = article) => fait(`def-${id}`, `cnrtl-${article}`, citation);

// ───────────────────────── Programme (cycle 3, 6e) ─────────────────────────

fait('prog-origines', PROGRAMME, 'Créer, recréer le monde : récits des origines (récit, fiction)');
fait(
  'prog-etiologiques',
  PROGRAMME,
  'découvre au moins un texte fondateur (issu notamment des religions monothéistes) et quelques mythes et contes étiologiques (issus de différents continents et traditions culturelles)',
);
fait('prog-comparer', PROGRAMME, 'Il les compare, devient sensible aux symboles et aux métaphores');
fait('prog-poesie', PROGRAMME, 'Chanter et enchanter le monde : mots et merveilles (poésie)');
fait('prog-images', PROGRAMME, 'la force de la poésie réside dans ses images et son pouvoir d’évocation');
fait('prog-ruses', PROGRAMME, 'Se masquer, jouer, déjouer : ruses en action (théâtre)');
fait('prog-ressort', PROGRAMME, 'le ressort dramatique et comique que constitue la ruse');
fait('prog-paraitre', PROGRAMME, 'entre l’illusion et le réel, l’artifice et la vérité, l’être et le paraitre');
fait('prog-aventure', PROGRAMME, 'Partir à l’aventure ! (récit, fiction)');
fait('prog-elan', PROGRAMME, 'l’élève interroge l’élan constitutif de l’aventure');
fait(
  'prog-recits-personnels',
  PROGRAMME,
  'en engageant son imagination et sa créativité artistique notamment à travers la production de récits personnels',
);
fait('prog-monstres', PROGRAMME, 'Rencontrer des monstres : expérience de l’autre, expérience de soi (récit, fiction)');
fait(
  'prog-humanite',
  PROGRAMME,
  'découvrir la part d’humanité d’un personnage monstrueux inspirant la peur ou la compassion',
);
fait('prog-permanence', PROGRAMME, 'permanence de la figure du monstre à travers les âges');

// ───────────────────────── Définitions ─────────────────────────

// Récits des origines
acad('mythe', 'Récit fabuleux, transmis par les traditions, qui contient en général un sens allégorique.');
acad('mythologie', 'Ensemble des mythes propres à une religion, à une civilisation, à un peuple.');
tlf('etiologie', 'Discipline qui a pour objet la recherche des causes.');
tlf('etiologique', "Qui a rapport à l'étiologie.");
acad(
  'legende',
  "Récit fabuleux, souvent à caractère historique, qui s'est transmis par la tradition populaire ou par la littérature.",
);
acad('deluge', 'Inondation générale de la terre, selon la Bible et les mythologies orientales et grecques.');
acad('genese', 'nom du premier livre du Pentateuque, qui contient le récit de la Création');
acad('genese', 'Emprunté du grec genesis, « création, naissance »', 'genese-origine');
acad('arche', "Vaisseau que Noé construisit sur l'ordre de Dieu afin d'échapper au déluge.");
acad(
  'metamorphose',
  "Changement de forme, de nature ou d'état qui, dans la légende ou les récits merveilleux, s'opère par quelque cause surnaturelle.",
);
acad('monotheisme', 'Foi en un Dieu unique et personnel.');

// Poésie
acad('poesie', 'Art du langage en vers, de ses rythmes et figures, par opposition à la prose');
acad('poeme', 'pièce en vers');
tlf('vers', 'disposition unilinéaire');
tlf(
  'vers',
  "Du lat. versus (part. passé de vertere « tourner »), propr. « fait de tourner la charrue au bout du sillon » d'où « tour, ligne, sillon » et, p. anal. « ligne d'écriture »",
  'vers-origine',
);
tlf('strophe', "Unité structurelle du discours versifié formée d'un nombre déterminé de vers");
acad('rime', "Retour d'un ou plusieurs phonèmes à la fin de deux ou plusieurs vers");
acad('quatrain', 'Pièce de poésie ou strophe de quatre vers.');
acad(
  'comparaison',
  'Figure de style qui consiste à comparer une personne ou une chose à une autre pour orner le discours ou pour y apporter de la clarté.',
);
tlf(
  'comparaison',
  "Beau comme le jour, prompt comme l'éclair, bavard comme une pie sont des comparaisons",
  'comparaison-comme',
);
tlf(
  'metaphore',
  "La métaphore se distingue de la similitude ou comparaison par le fait qu'aucun élément formel de comparaison ne s'y trouve présent",
);
acad(
  'personnification',
  "Figure de style consistant à évoquer, à représenter une abstraction, une chose ou un animal sous les traits d'une personne, ou à lui en donner certains attributs.",
);
acad('enchanter', 'Charmer, ensorceler par une influence magique.');

// Théâtre
acad('ruse', 'Art de duper autrui ; habileté dont une personne fait preuve pour arriver à ses fins.');
acad('dupe', "Personne que l'on trompe ou qu'il est facile de tromper.");
acad(
  'quiproquo',
  'Méprise qui consiste à prendre une personne, une chose pour une autre et crée une situation confuse, embrouillée.',
);
acad(
  'aparte',
  "Ce qu'un acteur dit à part soi et que les personnages en scène sont censés ne pas entendre, mais que le public comprend parfaitement.",
);
tlf('didascalie', "Instructions données par un auteur dramatique aux acteurs sur la manière d'interpréter leur rôle");
tlf('replique', 'Dans un dialogue, partie de son rôle que chaque comédien prononce.');
acad('deguisement', 'Ce qui sert à déguiser.');
acad('deguiser', 'Dans « Le Malade imaginaire », Toinette se déguise en médecin.');
acad('comedie', 'Œuvre théâtrale en prose ou en vers, qui a pour objet de divertir');
tlf('valet', "Serviteur qui se caractérise par son sens de la ruse et de l'intrigue.");

// Aventure
acad('aventure', 'Entreprise hasardeuse, comportant imprévu et risque.');
acad('aventure', 'Histoire, vraie ou imaginaire, riche en péripéties et en rebondissements.', 'aventure-histoire');
acad('peripetie', 'circonstance imprévue, fait inattendu qui modifie la situation du héros');
acad('rebondissement', 'Cours nouveau, le plus souvent imprévu, que prend une affaire, une situation, une intrigue');
acad('obstacle', "Ce qui arrête ou ralentit le passage, ce qui empêche d'avancer.");
acad('peril', "Ce qui met en danger, menace les biens, la santé ou l'existence.");
acad('denouement', "Ce qui termine une pièce de théâtre, un roman, un film, en démêlant le nœud de l'action");
acad('narrateur', 'Celui, celle qui narre, qui raconte quelque chose.');
acad('heros', "Principal personnage d'une œuvre d'imagination");

// Monstres et épopée
acad(
  'epopee',
  "Vaste composition littéraire en vers, qui développe un thème historique ou légendaire et célèbre les actions d'un héros exemplaire ou les hauts faits d'un groupe.",
);
acad('exploit', 'Action éclatante, courageuse ou héroïque, accomplie au combat.');
acad(
  'monstre',
  'Être imaginaire des légendes, de la Fable, en qui se retrouvent et se mélangent souvent des formes empruntées à des créatures réelles.',
);
acad('monstre', 'Emprunté du latin monstrum, « prodige ; monstre ».', 'monstre-origine');
acad('compassion', "Sentiment qui porte à prendre part à la douleur et aux souffrances d'autrui.");
acad('cyclope', "Géant monstrueux qui n'avait qu'un œil, de forme ronde, placé au milieu du front.");
acad('centaure', 'Être fabuleux, moitié homme et moitié cheval.');
acad(
  'chimere',
  "Monstre fabuleux ayant la tête d'un lion, le corps d'une chèvre, la queue d'un dragon, et vomissant des flammes.",
);
acad(
  'sirene',
  'Créature fabuleuse pourvue d’un corps d’oiseau et d’une tête de femme chez les Grecs, ou moitié femme et moitié poisson dans les légendes nordiques',
);
acad('hydre', 'Monstre fabuleux à corps de serpent, dont les multiples têtes repoussaient aussitôt');
tlf('minotaure', "animal fabuleux de la mythologie grecque, au corps d'homme et à tête de taureau");
acad(
  'dragon',
  "Animal fabuleux qu'on représente avec des ailes déployées, des pattes armées de griffes et une queue de saurien.",
);

export const FAITS_CULTURE_6E: readonly Fait[] = [...faits.values()];

export const faitCulture6e = (id: string): Fait => {
  const f = FAITS_CULTURE_6E.find((x) => x.id === id);
  if (!f) throw new RangeError(`fait inconnu : ${id}`);
  return f;
};

/** Identifiants de sources distincts des faits donnés. */
export const sourcesCulture6e = (ids: readonly string[]): string[] => [
  ...new Set([PROGRAMME, ...ids.map((id) => faitCulture6e(id).source)]),
];

// ───────────────────────── Formes ─────────────────────────

/** Les cinq niveaux d'une notion. */
export interface Banque {
  /** N1 : QCM à 3 propositions. */
  readonly decouvrir: readonly Choix[];
  /** N2 : QCM à 4 propositions ou association de 3 paires. */
  readonly reconnaitre: readonly Choix[];
  readonly paires: readonly Paire[];
  /** N3 : saisie. */
  readonly ecrire: readonly Saisie[];
  /** N4 : saisie piégée, et association de 5 paires ou récit à ranger. */
  readonly pieges: readonly Saisie[];
  readonly cinq: readonly Paire[];
  readonly ordres: readonly Chronologie[];
  /** N5 : texte long, trois listes puis un mot à écrire. */
  readonly longs: readonly Long[];
}

export type Paire = readonly [string, string];
type Faux = readonly [string, string];

export const qc = (
  [titre = '', ...lignes]: readonly string[],
  question: string,
  bon: string,
  preuve: string,
  ...faux: Faux[]
): Choix => ({ titre, lignes, question, bon, faux, preuve });

export const sa = (
  [titre = '', ...lignes]: readonly string[],
  question: string,
  accepted: readonly string[],
  preuve: string,
  ...pieges: Faux[]
): Saisie => ({ titre, lignes, question, accepted, pieges, preuve });

/** Trou à liste : libellé, bonne proposition, deux fausses. */
export const t = (etiquette: string, bon: string, f1: string, f2: string) => ({
  etiquette,
  bon,
  faux: [f1, f2] as const,
});

export const long = (
  titre: string,
  lignes: readonly string[],
  trous: Long['trous'],
  [etiquette, ...accepted]: readonly string[],
  preuve: string,
): Long => ({ titre, lignes, trous, saisie: { etiquette: etiquette ?? '', accepted }, preuve });

// ───────────────────────── 1. Récits des origines ─────────────────────────

const EXPLIQUE = 'Qu’explique ce récit ?';

const ORIGINES: Banque = {
  decouvrir: [
    qc(
      [
        'Le corbeau',
        'Autrefois, le corbeau avait des plumes blanches.',
        'Il vola trop près d’un grand feu.',
        'Depuis ce jour, il est tout noir.',
      ],
      EXPLIQUE,
      'Pourquoi le corbeau est noir.',
      'Compare le début et la fin : blanc, puis noir.',
      ['Comment on allume un grand feu.', 'Le feu change la couleur, mais le récit n’apprend pas à l’allumer.'],
      ['Pourquoi les oiseaux savent voler.', 'Le vol est cité, mais rien n’explique d’où il vient.'],
    ),
    qc(
      [
        'La tortue',
        'Au commencement, la tortue n’avait aucun abri.',
        'Pendant un orage, elle posa une grosse écorce sur son dos.',
        'L’écorce ne la quitta plus jamais.',
      ],
      EXPLIQUE,
      'Pourquoi la tortue porte une carapace.',
      'Observe ce qui reste pour toujours sur son dos.',
      ['Comment naissent les orages.', 'L’orage est déjà là : son origine n’est pas racontée.'],
      ['Pourquoi les arbres ont une écorce.', 'L’écorce sert à la tortue, rien n’explique l’arbre.'],
    ),
    qc(
      [
        'La mer',
        'Un pêcheur possédait un moulin qui fabriquait du sel.',
        'Un soir, le moulin tomba au fond de la mer.',
        'Il tourne encore, et l’eau est devenue salée.',
      ],
      EXPLIQUE,
      'Pourquoi l’eau de mer est salée.',
      'Relie la dernière ligne au moulin qui fabrique du sel.',
      ['Comment on construit un moulin.', 'Le moulin existe déjà : on ne le construit pas.'],
      ['Pourquoi les poissons nagent.', 'Aucun poisson n’agit dans ce récit.'],
    ),
    qc(
      [
        'La lune',
        'Jadis, la lune brillait sans aucune tache.',
        'Un enfant lui lança une poignée de boue.',
        'Les marques sont restées sur son visage.',
      ],
      EXPLIQUE,
      'Pourquoi la lune a des taches.',
      'Cherche ce qui a changé depuis « jadis ».',
      ['Pourquoi le soleil se couche.', 'Le soleil n’apparaît pas dans le récit.'],
      ['Comment l’enfant apprend à lancer.', 'Le geste provoque les taches, il n’est pas appris.'],
    ),
    qc(
      [
        'Le lapin',
        'Au début des temps, le lapin avait une longue queue.',
        'Une porte de pierre se referma brusquement sur elle.',
        'Depuis, tous les lapins ont une queue courte.',
      ],
      EXPLIQUE,
      'Pourquoi le lapin a une queue courte.',
      'Observe le mot « Depuis » : il annonce le résultat durable.',
      ['Pourquoi les portes sont en pierre.', 'La pierre est un détail, pas ce que le récit explique.'],
      ['Comment le lapin creuse son terrier.', 'Aucun terrier n’est creusé dans ce récit.'],
    ),
    qc(
      [
        'Le désert',
        'Le grand vent se fâcha contre une vallée verte.',
        'Il souffla du sable pendant cent nuits.',
        'Voilà pourquoi s’étend aujourd’hui un désert.',
      ],
      EXPLIQUE,
      'Pourquoi un désert s’étend à cet endroit.',
      'Lis « Voilà pourquoi » : le récit nomme alors ce qu’il explique.',
      ['Pourquoi les nuits sont longues.', 'Les cent nuits donnent la durée du souffle seulement.'],
      ['Comment les vallées verdissent.', 'La vallée est verte au début, sans explication.'],
    ),
    qc(
      [
        'Le hibou',
        'Autrefois, le hibou dormait la nuit comme les autres.',
        'Il se moqua du soleil, qui lui éblouit les yeux.',
        'Depuis, il ne sort que lorsqu’il fait noir.',
      ],
      EXPLIQUE,
      'Pourquoi le hibou sort la nuit.',
      'Compare « autrefois » et « depuis » : sa vie a changé.',
      ['Pourquoi le soleil se lève.', 'Le soleil punit le hibou, son lever n’est pas expliqué.'],
      ['Comment le hibou fait son nid.', 'Aucun nid n’est cité dans le récit.'],
    ),
  ],
  reconnaitre: [
    qc(
      [
        'Deux récits',
        'Récit A : un dieu du vent souffle, et la première île sort de l’eau.',
        'Récit B : une géante pétrit l’argile et forme la première montagne.',
      ],
      'Qu’ont en commun ces deux récits ?',
      'Ils racontent la naissance d’un lieu.',
      'Compare : une île naît dans A, une montagne dans B.',
      ['Ils se terminent par une morale.', 'Aucun des deux ne donne de leçon.'],
      ['Ils montrent un animal qui change de couleur.', 'Aucun animal n’apparaît dans ces récits.'],
      ['Ils racontent une inondation.', 'L’eau entoure l’île, mais rien n’est inondé.'],
    ),
    qc(
      [
        'Deux récits',
        'Récit A : un héron reste debout dans l’eau, et ses pattes s’allongent.',
        'Récit B : un écureuil traîne sa queue au vent, et elle devient touffue.',
      ],
      'Qu’ont en commun ces deux récits ?',
      'Ils expliquent la forme d’un animal.',
      'Observe les pattes du héron et la queue de l’écureuil.',
      ['Ils racontent la naissance du monde.', 'Le monde existe déjà : seuls des animaux changent.'],
      ['Ils expliquent l’origine d’une montagne.', 'Aucune montagne n’est citée.'],
      ['Ils racontent un voyage en mer.', 'Personne ne voyage en mer.'],
    ),
    qc(
      [
        'Deux récits',
        'Récit A : les eaux montent partout, et une famille se réfugie sur un radeau.',
        'Récit B : la pluie couvre les vallées, et un vieil homme sauve des graines.',
      ],
      'Qu’ont en commun ces deux récits ?',
      'Ils racontent une grande inondation et des survivants.',
      'Cherche l’eau qui envahit tout, puis ceux qui sont sauvés.',
      ['Ils expliquent la couleur d’un oiseau.', 'Aucun oiseau n’est présent.'],
      ['Ils montrent une personne changée en arbre.', 'Personne ne change de forme.'],
      ['Ils racontent la naissance du feu.', 'Le feu n’apparaît jamais, l’eau domine.'],
    ),
    qc(
      [
        'La source',
        'Une jeune fille pleura longtemps au pied d’un rocher.',
        'Ses larmes devinrent une source qui coule encore.',
      ],
      'Quel élément merveilleux explique la source ?',
      'Des larmes se changent en source.',
      'Cherche le fait impossible dans la réalité.',
      ['Une jeune fille s’assoit près d’un rocher.', 'Ce geste est possible dans la vie réelle.'],
      ['Un rocher se trouve au bord du chemin.', 'Un rocher n’a rien de surnaturel.'],
      ['Une source coule dans une vallée.', 'Une source existe réellement : sa naissance est merveilleuse.'],
    ),
    qc(
      [
        'Le premier feu',
        'Les hommes grelottaient dans la nuit.',
        'Un renard vola une braise au soleil et la leur porta.',
        'Sa queue en garda une couleur rousse.',
      ],
      'Que symbolise surtout le feu dans ce récit ?',
      'La chaleur et la lumière offertes aux hommes.',
      'Observe : les hommes grelottent dans la nuit avant la braise.',
      ['La colère du renard contre les hommes.', 'Le renard les aide, il ne les attaque pas.'],
      ['La fin de toute vie sur la terre.', 'La braise sauve les hommes du froid.'],
      ['Le départ des hommes vers la mer.', 'Aucun départ ni aucune mer ne sont cités.'],
    ),
    qc(
      [
        'Le tonnerre',
        'Là-haut, un forgeron géant frappe son enclume.',
        'Quand il est en colère, tout le ciel résonne.',
        'Les villageois disent que le tonnerre vient de là.',
      ],
      'Quel phénomène ce récit explique-t-il ?',
      'Le bruit du tonnerre.',
      'Relie le bruit de l’enclume au dernier mot du texte.',
      ['La fabrication des outils.', 'Le forgeron frappe, mais le récit parle du ciel.'],
      ['La forme des villages.', 'Les villageois racontent, leur village n’est pas expliqué.'],
      ['La couleur des nuages.', 'Aucune couleur n’est citée.'],
    ),
  ],
  paires: [
    ['Un renard trempe sa queue dans la neige.', 'un bout de queue blanc'],
    ['Une grenouille crie trop fort.', 'une gorge gonflée'],
    ['Un cerf se coiffe de branches.', 'des bois'],
    ['Un géant renverse son seau.', 'un lac'],
    ['Une étoile se brise sur le sable.', 'des cailloux brillants'],
    ['Un ours coince sa queue dans la glace.', 'une queue courte'],
    ['Un arbre plie sous les larmes.', 'un saule pleureur'],
    ['Un colibri frôle une fleur rouge.', 'une gorge rouge'],
  ],
  ecrire: [
    sa(
      ['Une définition', 'Ce récit fabuleux se transmet par les traditions.', 'Il contient en général un sens caché.'],
      'Écris son nom. Il commence par « my ».',
      ['mythe', 'un mythe', 'le mythe', 'mythes'],
      'Retiens : un mythe est un récit fabuleux, transmis et souvent à sens caché.',
      ['conte', 'Le conte est un court récit d’aventures imaginaires : il ne commence pas par « my ».'],
      ['mythologie', 'La mythologie réunit tous ces récits : écris le nom d’un seul.'],
    ),
    sa(
      [
        'Un ensemble',
        'Un peuple raconte de nombreux récits sacrés ou fabuleux.',
        'Un savant les rassemble tous dans un seul livre.',
      ],
      'Écris le nom qui désigne l’ensemble des mythes d’un peuple.',
      ['mythologie', 'la mythologie', 'une mythologie'],
      'Retiens : la mythologie est l’ensemble des mythes d’un peuple, ici réunis.',
      ['mythe', 'Un mythe est un seul récit : cherche le nom de l’ensemble.'],
      ['légende', 'Une légende est un récit, pas l’ensemble des mythes.'],
    ),
    sa(
      ['Un récit ancien', 'La Bible et plusieurs mythologies racontent une inondation générale de la terre.'],
      'Écris le nom de cette inondation.',
      ['déluge', 'le déluge', 'un déluge'],
      'Retiens : un déluge est une inondation générale de la terre.',
      ['tempête', 'Une tempête est un vent violent, pas une inondation générale.'],
      ['marée', 'Une marée ne couvre pas toute la terre : cherche un autre nom.'],
    ),
    sa(
      ['L’histoire de Noé', 'Dans le récit biblique, Noé construit un vaisseau pour échapper au déluge.'],
      'Écris le nom de ce vaisseau.',
      ['arche', 'l’arche', 'une arche', 'arche de Noé', 'l’arche de Noé'],
      'Retiens : l’arche est le vaisseau que Noé construit contre le déluge.',
      ['radeau', 'Un radeau est une plate-forme : le récit donne un autre nom.'],
      ['barque', 'Une barque est petite : le récit donne un autre nom.'],
    ),
    sa(
      [
        'Un changement',
        'Dans un récit merveilleux, une jeune fille devient un laurier.',
        'Ce changement de forme vient d’une cause surnaturelle.',
      ],
      'Écris le nom de ce changement de forme.',
      [
        'métamorphose',
        'la métamorphose',
        'une métamorphose',
        'transformation',
        'une transformation',
        'la transformation',
      ],
      'Retiens : une métamorphose est un changement de forme : ici, en laurier.',
      ['déluge', 'Le déluge est une inondation, pas un changement de forme.'],
      ['mythologie', 'La mythologie est un ensemble de mythes.'],
    ),
    sa(
      [
        'Une croyance',
        'Certaines religions croient en un Dieu unique.',
        'En 6e, tu lis des textes fondateurs, issus notamment de ces religions.',
      ],
      'Écris le nom de la foi en un Dieu unique.',
      ['monothéisme', 'le monothéisme'],
      'Retiens : le monothéisme est la foi en un seul Dieu ; « mono » veut dire un.',
      ['polythéisme', 'La question parle d’un Dieu unique, pas de plusieurs.'],
      ['mythologie', 'La mythologie réunit des mythes, elle ne nomme pas cette foi.'],
    ),
    sa(
      ['Un livre', 'Ce livre de la Bible ouvre l’ensemble appelé Pentateuque.', 'Il contient le récit de la Création.'],
      'Écris le nom de ce livre.',
      ['Genèse', 'la Genèse'],
      'Retiens : la Genèse contient le récit de la Création ; son nom veut dire « naissance ».',
      ['Déluge', 'Le Déluge est un épisode raconté, pas le nom du livre.'],
      ['Mythologie', 'La mythologie réunit des mythes : ce n’est pas un livre de la Bible.'],
    ),
  ],
  pieges: [
    sa(
      [
        'La cause',
        'Le geai enviait la voix du rossignol.',
        'Il cria toute la nuit sous l’arbre du chanteur.',
        'Depuis, le jaloux ne sait plus que jacasser.',
      ],
      'Quel oiseau est « le jaloux » ? Écris son nom.',
      ['geai', 'le geai', 'un geai'],
      'Retiens : « le jaloux » reprend celui qui enviait la voix : le geai.',
      ['rossignol', 'Le rossignol est envié : il n’est pas jaloux.'],
      ['arbre', 'L’arbre est un lieu, pas un oiseau.'],
    ),
    sa(
      [
        'L’échange',
        'La chouette prêta ses lunettes à la taupe.',
        'La taupe les garda, puis les enterra par erreur.',
        'Depuis, l’étourdie creuse sans y voir clair.',
      ],
      'Quel animal est « l’étourdie » ? Écris son nom.',
      ['taupe', 'la taupe'],
      'Retiens : « l’étourdie » reprend celle qui enterre les lunettes par erreur : la taupe.',
      ['chouette', 'La chouette prête ses lunettes, mais elle ne les enterre pas.'],
      ['lunettes', 'Les lunettes sont un objet, pas un animal.'],
    ),
    sa(
      [
        'Trois acteurs',
        'Le vent, un vieux chêne et un jeune saule se disputaient.',
        'Le vent secoua le chêne jusqu’à tordre son tronc.',
        'Le saule les regarda sans bouger.',
        'Voilà pourquoi ses descendants poussent tout tordus.',
      ],
      'De quel arbre le récit explique-t-il la forme ? Écris son nom.',
      ['chêne', 'le chêne', 'un chêne', 'les chênes'],
      'Retiens : « ses descendants » sont ceux de l’arbre au tronc tordu : le chêne.',
      ['vent', 'Le vent tord le tronc, mais il n’est pas un arbre.'],
      ['saule', 'Le saule regarde la dispute : le vent ne le tord pas.'],
    ),
    sa(
      [
        'La dispute',
        'La loutre et le castor se disputaient la rivière.',
        'La loutre mordit la queue du castor.',
        'La blessure gonfla, puis s’aplatit pour toujours.',
        'Depuis, le mordu nage avec une queue plate.',
      ],
      'Quel animal est « le mordu » ? Écris son nom.',
      ['castor', 'le castor', 'un castor'],
      'Retiens : « le mordu » reprend celui dont la queue est mordue : le castor.',
      ['loutre', 'La loutre mord : elle n’est pas mordue.'],
      ['rivière', 'La rivière est un lieu, pas un animal.'],
    ),
    sa(
      [
        'Le coq',
        'Le coq se croyait maître du soleil et chantait pour l’appeler.',
        'La lune, vexée, lui offrit une crête rouge pour le punir.',
        'Il la porte encore.',
      ],
      'Quel détail du corps ce récit explique-t-il ? Écris son nom.',
      ['crête', 'la crête', 'une crête', 'crête rouge', 'la crête rouge', 'sa crête'],
      'Repère ce que le coq porte encore à la fin.',
      ['chant', 'Le coq chante déjà au début : le récit explique autre chose.'],
      ['lune', 'La lune punit le coq : ce n’est pas une partie de son corps.'],
    ),
    sa(
      [
        'Le sorcier',
        'Un sorcier changea en fourmis les serviteurs d’un roi avare.',
        'Le roi, lui, devint une grosse pie.',
        'Voilà pourquoi ces petites bêtes courent après chaque miette.',
      ],
      'Quels animaux sont « ces petites bêtes » ? Écris leur nom.',
      ['fourmis', 'les fourmis', 'des fourmis', 'fourmi'],
      'Retiens : « ces petites bêtes » reprend les serviteurs changés en fourmis.',
      ['pie', 'La pie est le roi changé : elle est seule.'],
      ['serviteurs', 'Les serviteurs sont des personnes : écris les animaux.'],
    ),
  ],
  cinq: [
    ['un mythe', 'récit fabuleux à sens caché'],
    ['la mythologie', 'ensemble des mythes d’un peuple'],
    ['une légende', 'récit fabuleux souvent historique'],
    ['le déluge', 'inondation générale de la terre'],
    ['l’arche', 'vaisseau de Noé'],
    ['la Genèse', 'livre biblique de la Création'],
    ['une métamorphose', 'changement de forme surnaturel'],
    ['le monothéisme', 'foi en un seul Dieu'],
  ],
  ordres: [],
  longs: [
    long(
      'La première nuit',
      [
        'Au commencement, le soleil ne se couchait jamais.',
        'Les bêtes, épuisées, ne trouvaient plus le sommeil.',
        'Une vieille tisseuse fila un grand voile bleu sombre.',
        'Elle le lança vers le ciel avec un crochet d’argent.',
        'Des trous du tissu laissèrent passer de petites lumières.',
        'Les bêtes fermèrent enfin les yeux.',
        'Depuis ce temps, la nuit revient chaque soir.',
      ],
      [
        t('Ce récit explique', 'l’origine de la nuit', 'la naissance du soleil', 'l’invention du métier à tisser'),
        t('Le fait merveilleux est', 'un voile lancé jusqu’au ciel', 'des bêtes qui ont sommeil', 'une femme qui file'),
        t('Les petites lumières symbolisent', 'les étoiles', 'les fenêtres', 'les yeux des bêtes'),
      ],
      ['Le métier de la vieille femme : elle est', 'tisseuse', 'une tisseuse', 'fileuse', 'une fileuse'],
      'Cherche « Depuis ce temps » à la fin. Relie les trous du voile aux lumières du ciel.',
    ),
    long(
      'La rivière',
      [
        'La terre des Roseaux ne connaissait pas l’eau.',
        'Un enfant nommé Ilo marcha jusqu’à la montagne.',
        'Il supplia le vieux rocher de l’aider.',
        'Le rocher s’ouvrit et offrit une goutte claire.',
        'Ilo la posa au creux du sol.',
        'La goutte devint une rivière aux longs méandres.',
        'Voilà pourquoi les roseaux poussent aujourd’hui sur ses rives.',
      ],
      [
        t('Ce récit explique', 'la naissance d’une rivière', 'la hauteur d’une montagne', 'le prénom d’un enfant'),
        t('La métamorphose touche', 'la goutte', 'l’enfant', 'les roseaux'),
        t(
          'Ilo montre surtout',
          'son courage pour aider sa terre',
          'sa colère contre le rocher',
          'son goût pour la pêche',
        ),
      ],
      ['L’eau commence par une', 'goutte', 'une goutte', 'goutte claire'],
      'Repère le changement : la goutte devient rivière. Observe pourquoi Ilo marche jusqu’à la montagne.',
    ),
    long(
      'La couleur du ciel',
      [
        'Jadis, le ciel était gris comme la cendre.',
        'La fillette Sarane trouva une plume d’un bleu éclatant.',
        'Elle la tendit à l’oiseau le plus rapide.',
        'L’oiseau monta et frotta la plume contre les nuages.',
        'La couleur se répandit d’un horizon à l’autre.',
        'Il revint si las qu’il garda une tache bleue sur l’aile.',
        'C’est ainsi que le ciel devint bleu.',
      ],
      [
        t('Le récit explique', 'la couleur bleue du ciel', 'la forme des nuages', 'la vitesse des oiseaux'),
        t(
          'La tache sur l’aile vient',
          'de la plume frottée aux nuages',
          'd’une chute dans la cendre',
          'd’un cadeau du soleil',
        ),
        t('Au début, le ciel est', 'gris', 'bleu', 'noir'),
      ],
      ['Le prénom de la fillette est', 'Sarane'],
      'Observe le début gris et la fin bleue. Relie la tache à la plume.',
    ),
    long(
      'Le silence des poissons',
      [
        'Au tout début, les poissons chantaient sous les vagues.',
        'Leur vacarme réveillait chaque nuit la reine des mers.',
        'Elle leur demanda trois fois de se taire.',
        'Ils rirent et chantèrent plus fort encore.',
        'La reine souffla alors une bulle sur leur bouche.',
        'Depuis, les poissons ouvrent la bouche sans aucun son.',
        'La reine dort enfin tranquille.',
      ],
      [
        t(
          'Le récit explique',
          'pourquoi les poissons sont muets',
          'pourquoi la mer est salée',
          'pourquoi la reine règne',
        ),
        t('Le silence est présenté comme', 'une punition', 'une récompense', 'un jeu'),
        t('La reine agit après', 'trois demandes sans effet', 'un chant très doux', 'une grande tempête'),
      ],
      ['Le fait de chanter trop fort est puni par une', 'bulle', 'une bulle'],
      'Compare le chant du début au silence de la fin. Cherche le geste de la reine.',
    ),
  ],
};

// ───────────────────────── 2. Poésie ─────────────────────────

const FIGURE = 'Quel procédé reconnais-tu dans ces vers ?';
const comparaisonF = 'une comparaison';
const metaphoreF = 'une métaphore';
const persoF = 'une personnification';
const aucuneF = 'aucune image';
const FAUX_COMPARAISON: Faux = [comparaisonF, 'Aucun mot comme « comme » ne rapproche deux éléments.'];
const FAUX_METAPHORE: Faux = [metaphoreF, 'Une métaphore remplace sans mot de comparaison : observe bien.'];
const FAUX_PERSO: Faux = [persoF, 'Aucune chose n’agit comme une personne.'];
const FAUX_AUCUNE: Faux = [aucuneF, 'Une image est bien là : relis le sens des mots.'];

/** N2 : une association relie un exemple de chaque procédé à son nom. */
export const EXEMPLES_IMAGES = {
  'une comparaison': [
    '« Rouge comme une braise »',
    '« Lent comme un escargot »',
    '« Le ciel, tel un drap »',
    '« Des yeux pareils à des billes »',
  ],
  'une métaphore': [
    '« Tes yeux, deux étoiles »',
    '« La mer, ce grand miroir »',
    '« La neige est un manteau »',
    '« Le soleil est une orange »',
  ],
  'une personnification': [
    '« L’arbre salue le voyageur »',
    '« La rivière bavarde gaiement »',
    '« La porte grogne de colère »',
    '« Le vent siffle sa chanson »',
  ],
} as const;

const POESIE_BANQUE: Banque = {
  decouvrir: [
    qc(
      ['Nuit', 'La lune est ronde comme un ballon.'],
      'À quoi la lune est-elle comparée ?',
      'à un ballon',
      'Cherche le mot placé après « comme ».',
      ['à un oiseau', 'Aucun oiseau n’est cité dans le vers.'],
      ['à une fenêtre', 'La fenêtre n’apparaît pas.'],
    ),
    qc(
      ['Matin', 'La rosée brille comme des perles.'],
      'À quoi la rosée est-elle comparée ?',
      'à des perles',
      'Observe ce qui suit « comme ».',
      ['à des cailloux', 'Les cailloux ne sont pas écrits.'],
      ['à la pluie', 'La rosée n’est pas comparée à la pluie ici.'],
    ),
    qc(
      ['Le soir', 'Le vent est doux comme une plume.'],
      'À quoi le vent est-il comparé ?',
      'à une plume',
      'Cherche le mot placé après « comme ».',
      ['à une pierre', 'Une pierre est dure et n’est pas citée.'],
      ['à une chanson', 'La chanson n’apparaît pas.'],
    ),
    qc(
      ['La mer', 'Les vagues sautent comme des chevaux.'],
      'À quoi les vagues sont-elles comparées ?',
      'à des chevaux',
      'Observe le nom après « comme ».',
      ['à des bateaux', 'Aucun bateau n’est cité.'],
      ['à des montagnes', 'Les montagnes ne sont pas écrites.'],
    ),
    qc(
      ['L’hiver', 'La neige couvre le pré comme un drap.'],
      'À quoi la neige est-elle comparée ?',
      'à un drap',
      'Cherche le mot qui suit « comme ».',
      ['à un nid', 'Le nid n’apparaît pas.'],
      ['à une vague', 'La vague n’est pas citée.'],
    ),
    qc(
      ['Le jardin', 'Le tournesol se dresse comme un soldat.'],
      'À quoi le tournesol est-il comparé ?',
      'à un soldat',
      'Observe le nom placé après « comme ».',
      ['à un soleil', 'Le soleil n’est pas écrit dans ce vers.'],
      ['à un panier', 'Aucun panier n’est cité.'],
    ),
    qc(
      ['La forêt', 'La brume flotte comme une écharpe.'],
      'À quoi la brume est-elle comparée ?',
      'à une écharpe',
      'Cherche le mot après « comme ».',
      ['à une rivière', 'La rivière n’est pas citée.'],
      ['à un feu', 'Le feu n’apparaît pas.'],
    ),
  ],
  reconnaitre: [
    qc(
      ['Vers', 'Le lac est un miroir.'],
      FIGURE,
      metaphoreF,
      'Cherche « comme » : il manque, et le lac devient miroir.',
      FAUX_COMPARAISON,
      FAUX_PERSO,
      FAUX_AUCUNE,
    ),
    qc(
      ['Vers', 'La vieille maison pleure et soupire.'],
      FIGURE,
      persoF,
      'Observe : une maison pleure et soupire comme une personne.',
      FAUX_COMPARAISON,
      ['une rime', 'Un seul vers ne fait pas rimer deux fins de vers.'],
      FAUX_AUCUNE,
    ),
    qc(
      ['Vers', 'Ses mains sont froides comme la glace.'],
      FIGURE,
      comparaisonF,
      'Repère « comme », qui rapproche les mains et la glace.',
      FAUX_METAPHORE,
      FAUX_PERSO,
      FAUX_AUCUNE,
    ),
    qc(
      ['Vers', 'La porte de la cour est en bois.'],
      FIGURE,
      aucuneF,
      'Lis : cette ligne décrit la porte sans rien rapprocher.',
      FAUX_COMPARAISON,
      FAUX_METAPHORE,
      FAUX_PERSO,
    ),
    qc(
      ['Vers', 'Ce champ de blé est un océan d’or.'],
      FIGURE,
      metaphoreF,
      'Observe : le champ devient océan sans le mot « comme ».',
      FAUX_COMPARAISON,
      FAUX_PERSO,
      FAUX_AUCUNE,
    ),
    qc(
      ['Vers', 'Le vieux volet gémit et se plaint au passant.'],
      FIGURE,
      persoF,
      'Observe : un volet se plaint comme le ferait une personne.',
      FAUX_COMPARAISON,
      ['une rime', 'Un seul vers ne fait pas rimer deux fins de vers.'],
      FAUX_AUCUNE,
    ),
  ],
  // Les trois paires viennent de EXEMPLES_IMAGES : une par procédé, sinon deux réponses se vaudraient.
  paires: [],
  ecrire: [
    sa(
      ['Vers', 'La nuit est noire comme un puits.'],
      'Écris le nom du procédé employé.',
      ['comparaison', 'une comparaison', 'la comparaison'],
      'Retiens : une comparaison rapproche avec « comme » : ici la nuit et le puits.',
      ['métaphore', 'Une métaphore se passe de mot comme « comme ».'],
      ['personnification', 'La nuit n’agit pas comme une personne.'],
    ),
    sa(
      ['Vers', 'La lune est une faucille d’argent.'],
      'Écris le nom de cette image sans mot de comparaison.',
      ['métaphore', 'une métaphore', 'la métaphore'],
      'Retiens : une métaphore se passe de « comme » : la lune devient faucille.',
      ['comparaison', 'Une comparaison contient un mot comme « comme ».'],
      ['personnification', 'La lune n’agit pas comme une personne.'],
    ),
    sa(
      ['Vers', 'Les roseaux chuchotent leur secret.'],
      'Écris le nom du procédé qui prête une voix aux roseaux.',
      ['personnification', 'la personnification', 'une personnification'],
      'Retiens : la personnification prête des gestes humains : les roseaux chuchotent.',
      ['comparaison', 'Aucun mot de comparaison ne se trouve dans le vers.'],
      ['rime', 'Un vers seul ne fait pas de rime.'],
    ),
    sa(
      ['Vers', 'Le chat dort tel un coussin.'],
      'Écris le mot qui introduit la comparaison.',
      ['tel', 'tel un'],
      'Retiens : « tel » compare : il rapproche le chat et le coussin.',
      ['dort', '« dort » est le verbe : il n’introduit pas la comparaison.'],
      ['coussin', '« coussin » est ce à quoi on compare le chat.'],
    ),
    sa(
      ['Vers', 'Ses cheveux brillent pareils à la paille.'],
      'Écris le mot qui introduit la comparaison.',
      ['pareils', 'pareils à'],
      'Retiens : « pareils à » compare : il rapproche les cheveux et la paille.',
      ['brillent', '« brillent » est le verbe de la phrase.'],
      ['paille', '« paille » est ce à quoi on compare les cheveux.'],
    ),
    sa(
      ['Poème', 'Le soir tombe sur le chemin.', 'Je rentre seul avec mon chien.'],
      'Écris le nom du retour du même son à la fin des vers.',
      ['rime', 'la rime', 'une rime', 'des rimes', 'les rimes'],
      'Retiens : la rime est un son qui revient : ici « chemin » et « chien ».',
      ['strophe', 'Une strophe est un groupe de vers.'],
      ['vers', 'Un vers est une ligne du poème.'],
    ),
    sa(
      [
        'Poème',
        'Le givre sur la vitre',
        'Dessine des fleurs blanches,',
        'La mésange s’y niche,',
        'Puis chante dans les branches.',
      ],
      'Comment appelle-t-on ce groupe de quatre vers ? Écris un seul mot.',
      ['quatrain', 'un quatrain', 'le quatrain', 'strophe', 'une strophe', 'la strophe'],
      'Retiens : un quatrain est une strophe de quatre vers : compte les lignes.',
      ['poésie', 'La poésie est l’art des vers, pas un groupe de lignes.'],
      ['rime', 'La rime est le retour d’un son.'],
    ),
  ],
  pieges: [
    sa(
      ['Vers', 'Ses cheveux sont comme des blés mûrs.'],
      'Écris le nom de ce qui est comparé.',
      ['cheveux', 'les cheveux', 'ses cheveux'],
      'Repère ce dont on parle avant « comme ».',
      ['blés', 'Les blés servent d’image : on ne les décrit pas.'],
      ['mûrs', '« mûrs » est un adjectif qui qualifie les blés.'],
    ),
    sa(
      ['Vers', 'La colline ressemble à un gros chat endormi.'],
      'Écris le nom de ce qui sert d’image à la colline.',
      ['chat', 'un chat', 'le chat', 'gros chat', 'un gros chat', 'un gros chat endormi'],
      'Observe ce qui suit « ressemble à ».',
      ['colline', 'La colline est ce qu’on compare, pas l’image.'],
      ['endormi', '« endormi » qualifie le chat.'],
    ),
    sa(
      ['Vers', 'Mon cartable, ce matin, boude au coin du couloir.'],
      'Quel verbe donne au cartable une attitude de personne ? Écris-le.',
      ['boude'],
      'Cherche ce qu’une personne peut faire : bouder.',
      ['cartable', 'Le cartable est la chose personnifiée, pas le verbe.'],
      ['matin', '« matin » indique le moment.'],
    ),
    sa(
      ['Vers', 'Les nuages, moutons du ciel, avancent lentement.'],
      'Écris le nom de ce à quoi la métaphore assimile les nuages.',
      ['moutons', 'des moutons', 'les moutons', 'moutons du ciel'],
      'Observe le groupe placé entre les virgules.',
      ['nuages', 'Les nuages sont ce qu’on décrit, pas l’image.'],
      ['ciel', '« ciel » complète le nom « moutons ».'],
    ),
    sa(
      ['Poème', 'La pluie frappe au carreau,', 'Le chat dort au chaud,', 'Le chien court sous le pont.'],
      'Quel mot de fin de vers rime avec « carreau » ?',
      ['chaud'],
      'Écoute les derniers mots : « carreau » et « chaud » partagent un son.',
      ['pont', '« pont » finit par un son différent.'],
      ['dort', '« dort » n’est pas à la fin d’un vers.'],
    ),
    sa(
      ['Vers', 'Le vieux moulin tend ses grands bras au vent.'],
      'Quel nom désigne la partie du corps prêtée au moulin ?',
      ['bras', 'des bras', 'les bras', 'ses bras', 'grands bras'],
      'Cherche le nom que l’on réserve d’habitude aux personnes.',
      ['vent', '« vent » est ce vers quoi le moulin tend.'],
      ['moulin', 'Le moulin est la chose personnifiée.'],
    ),
  ],
  cinq: [
    ['une comparaison', 'rapprochement avec un mot comme « comme »'],
    ['une métaphore', 'image sans mot de comparaison'],
    ['une personnification', 'chose présentée comme une personne'],
    ['un vers', 'ligne d’un poème'],
    ['une strophe', 'groupe de vers'],
    ['une rime', 'son qui revient à la fin des vers'],
    ['un quatrain', 'strophe de quatre vers'],
    ['la poésie', 'art du langage en vers'],
  ],
  ordres: [],
  longs: [
    long(
      'Le matin au port',
      [
        'La brume dort comme un chat gris,',
        'Les mâts sont des aiguilles fines,',
        'La mer murmure à nos oreilles,',
        'Un marin chante sur le quai.',
        'Le soleil ouvre un œil doré,',
        'Il bâille, puis se lève enfin.',
      ],
      [
        t('Le vers 1 contient', 'une comparaison', 'une métaphore', 'une rime'),
        t('Le vers 2 contient', 'une métaphore', 'une comparaison', 'un quatrain'),
        t('Aux vers 5 et 6, le soleil est', 'personnifié', 'comparé avec « comme »', 'absent'),
      ],
      ['Au vers 1, l’animal cité est un', 'chat', 'chat gris', 'un chat', 'un chat gris'],
      'Repère « comme » au vers 1, puis son absence au vers 2. Observe le soleil qui bâille.',
    ),
    long(
      'La nuit des jardins',
      [
        'Le jardin ferme ses paupières,',
        'La lune est une lampe blanche,',
        'L’étang luit comme une assiette,',
        'Les grillons sèment leur musique.',
        'Une rose s’endort sans bruit,',
        'La nuit la borde doucement.',
      ],
      [
        t('Le vers 1 personnifie', 'le jardin', 'la lune', 'les grillons'),
        t('Le vers 2 emploie', 'une métaphore', 'une comparaison', 'une rime'),
        t('Le vers 3 emploie', 'une comparaison', 'une métaphore', 'une personnification'),
      ],
      ['Au vers 3, l’objet cité est une', 'assiette', 'une assiette'],
      'Observe le jardin qui ferme ses paupières. Cherche « comme » au vers 3.',
    ),
    long(
      'L’orage',
      [
        'Le ciel gronde comme un tambour,',
        'La pluie danse sur les ardoises,',
        'L’éclair est un couteau d’argent,',
        'Le chemin boit toute cette eau.',
        'Puis le vent retient son haleine,',
        'Et le silence redescend.',
      ],
      [
        t('Au vers 1, le ciel est', 'comparé à un tambour', 'personnifié par un chant', 'rimé avec la pluie'),
        t('Le vers 3 contient', 'une métaphore', 'une comparaison', 'un quatrain'),
        t('Au vers 4, le chemin est', 'personnifié', 'comparé avec « comme »', 'décrit sans aucune image'),
      ],
      ['Au vers 3, l’objet cité est un', 'couteau', 'un couteau', 'couteau d’argent'],
      'Cherche « comme » au vers 1. Observe le chemin qui boit.',
    ),
    long(
      'Le vieux phare',
      [
        'Le phare veille sur les marins,',
        'Sa lumière est un long ruban,',
        'Les barques filent comme des flèches,',
        'La côte attend leur retour.',
        'Les mouettes crient dans le matin,',
        'L’écume brode le rocher.',
      ],
      [
        t('Au vers 1, le phare est', 'personnifié', 'comparé avec « comme »', 'caché'),
        t('Le vers 2 emploie', 'une métaphore', 'une comparaison', 'une rime'),
        t(
          'Au vers 3, les barques sont',
          'comparées à des flèches',
          'personnifiées par la parole',
          'changées en mouettes',
        ),
      ],
      ['Au vers 2, l’objet cité est un', 'ruban', 'un ruban', 'long ruban'],
      'Observe qui veille au vers 1. Repère « comme » au vers 3.',
    ),
  ],
};

// ───────────────────────── 3. Ruses au théâtre ─────────────────────────

const TROMPE = 'Qui est trompé dans cette scène ?';

const RUSES: Banque = {
  decouvrir: [
    qc(
      [
        'Le gâteau',
        'LINA, à Bastien. — Le gâteau brûle, cours à la cuisine !',
        'BASTIEN sort en courant.',
        'LINA. — Enfin seule avec les bonbons.',
      ],
      TROMPE,
      'Bastien',
      'Compare ce que dit Lina avec ce qu’elle fait ensuite.',
      ['Lina', 'Lina invente la ruse : elle sait la vérité.'],
      ['Le gâteau', 'Le gâteau n’est pas un personnage qui croit une histoire.'],
    ),
    qc(
      [
        'La lettre',
        'SCARLO. — Monsieur, votre oncle vous attend au port !',
        'ARISTE prend son chapeau et part.',
        'SCARLO, seul. — Le voilà loin, je peux ouvrir le coffre.',
      ],
      TROMPE,
      'Ariste',
      'Lis la dernière réplique : Scarlo se réjouit du départ d’Ariste.',
      ['Scarlo', 'Scarlo est celui qui ment.'],
      ['L’oncle', 'L’oncle n’apparaît pas et n’apprend rien.'],
    ),
    qc(
      [
        'La lampe',
        'MARTINE. — Cette lampe porte bonheur, elle vaut dix pièces.',
        'GÉRONTE paie aussitôt.',
        'MARTINE, à part. — Elle vient du grenier.',
      ],
      TROMPE,
      'Géronte',
      'Cherche celui qui croit la phrase et paie.',
      ['Martine', 'Martine connaît la vérité sur la lampe.'],
      ['Personne', 'Géronte paie pour une lampe qui ne vaut pas ce prix.'],
    ),
    qc(
      [
        'La fièvre',
        'PAUL, à sa tante. — J’ai une terrible fièvre.',
        'La tante lui apporte un thé et sort.',
        'PAUL saute du lit en riant.',
      ],
      TROMPE,
      'La tante',
      'Observe : Paul saute du lit dès qu’elle sort.',
      ['Paul', 'Paul joue le malade : il connaît la vérité.'],
      ['Le médecin', 'Aucun médecin n’apparaît.'],
    ),
    qc(
      [
        'Le coffre',
        'FIGUE. — Ce coffre mord les curieux !',
        'LE VOISIN recule, effrayé.',
        'FIGUE, bas. — Il est vide, mais chut.',
      ],
      TROMPE,
      'Le voisin',
      'Repère celui qui recule parce qu’il croit Figue.',
      ['Figue', 'Figue invente le danger.'],
      ['Le coffre', 'Un coffre ne peut pas être trompé.'],
    ),
    qc(
      ['La signature', 'ROSE, déguisée en notaire. — Signez ici, monsieur.', 'DAMIEN signe sans lever les yeux.'],
      TROMPE,
      'Damien',
      'Compare le rôle joué par Rose et la réaction de Damien.',
      ['Rose', 'Rose porte le déguisement : elle sait qui elle est.'],
      ['Le notaire', 'Aucun vrai notaire ne parle dans la scène.'],
    ),
  ],
  reconnaitre: [
    qc(
      ['Scène', 'NOÉMIE, à Julien. — Bonne nouvelle, tout va bien !', 'NOÉMIE, à part. — S’il savait pour le vase…'],
      'Comment appelle-t-on la seconde réplique, que Julien n’entend pas ?',
      'un aparté',
      'Lis « à part » : le public entend, Julien non.',
      ['un quiproquo', 'Personne ne prend quelqu’un pour un autre.'],
      ['une didascalie', 'La didascalie indique le jeu ; ici on te demande la parole dite.'],
      ['un dénouement', 'La scène ne se termine pas sur ces mots.'],
    ),
    qc(
      [
        'Scène',
        'LE FACTEUR. — Voici votre colis, docteur.',
        'LUC, jardinier, croit qu’on parle de son paquet de graines.',
        'Il remercie et l’emporte.',
      ],
      'Quel procédé comique crée la confusion ?',
      'un quiproquo',
      'Observe : Luc prend un colis pour un autre.',
      ['un aparté', 'Personne ne parle à part.'],
      ['une rime', 'La scène n’est pas en vers rimés.'],
      ['un monologue', 'Plusieurs personnages sont présents.'],
    ),
    qc(
      ['Scène', 'CRISPIN (enfilant la robe du juge). — Maintenant, on m’écoutera.'],
      'Quelle ruse prépare Crispin ?',
      'un déguisement',
      'Observe la parenthèse : il enfile une autre tenue.',
      ['un quiproquo', 'La confusion pourra venir ensuite ; le texte montre un habit.'],
      ['une dispute', 'Personne ne se dispute.'],
      ['une longue histoire', 'Crispin ne raconte rien de long.'],
    ),
    qc(
      [
        'Scène',
        'ALICE (très bas, derrière le rideau). — Il me croit partie.',
        'BRUNO continue de chercher dans la pièce.',
      ],
      'Qu’apprend le public que Bruno ignore ?',
      'Alice est cachée derrière le rideau.',
      'Relie la didascalie « derrière le rideau » à la recherche de Bruno.',
      ['Bruno est parti depuis longtemps.', 'Bruno est encore dans la pièce.'],
      ['Alice cherche un objet perdu.', 'C’est Bruno qui cherche.'],
      ['Bruno sait où est Alice.', 'S’il le savait, il ne chercherait plus.'],
    ),
    qc(
      ['Scène', 'ISIDORE. — Quel courage, j’affronterais un lion !', 'Un chat miaule : ISIDORE saute sur une chaise.'],
      'Quel écart rend la scène comique ?',
      'Ses paroles et ses actes se contredisent.',
      'Compare sa phrase courageuse et son saut sur la chaise.',
      ['Le chat prend la parole.', 'Le chat miaule seulement.'],
      ['Isidore se déguise en lion.', 'Aucun déguisement n’est porté.'],
      ['Le public ignore tout.', 'Le public voit les deux : paroles et peur.'],
    ),
  ],
  paires: [
    ['la ruse', 'l’art de tromper'],
    ['la dupe', 'la personne trompée'],
    ['le quiproquo', 'prendre l’un pour l’autre'],
    ['l’aparté', 'une parole cachée aux autres'],
    ['la didascalie', 'une indication de jeu'],
    ['la réplique', 'une prise de parole du rôle'],
    ['le déguisement', 'ce qui change l’apparence'],
  ],
  ecrire: [
    sa(
      ['Scène', 'LÉON, tout bas, pour le public. — Il ne se doute de rien.'],
      'Comment nomme-t-on ces paroles que l’autre personnage n’entend pas ? Écris le mot.',
      ['aparté', 'un aparté', 'l’aparté', 'en aparté'],
      'Retiens : un aparté est une parole que le public entend, pas l’autre personnage.',
      ['réplique', 'C’est une réplique, mais cherche le nom précis.'],
      ['didascalie', 'La didascalie est l’indication « à part », pas la parole.'],
    ),
    sa(
      ['Scène', 'JEAN prend la servante pour la maîtresse de maison.', 'La conversation devient embrouillée.'],
      'Écris le mot de théâtre pour cette méprise qui crée la confusion.',
      ['quiproquo', 'un quiproquo', 'le quiproquo'],
      'Retiens : un quiproquo prend une personne pour une autre : ici la servante.',
      ['aparté', 'L’aparté est une parole cachée, pas une méprise.'],
      ['ruse', 'La ruse est voulue ; ici, nomme la méprise.'],
    ),
    sa(
      ['Scène', 'BÉATRICE (essuyant une fausse larme). — Je suis si triste.'],
      'Comment nomme-t-on l’indication écrite entre parenthèses ? Écris le mot.',
      ['didascalie', 'une didascalie', 'la didascalie'],
      'Retiens : une didascalie indique comment jouer : elle n’est pas dite.',
      ['réplique', 'La réplique est dite ; la parenthèse ne se dit pas.'],
      ['aparté', 'L’aparté est une parole, pas une indication de jeu.'],
    ),
    sa(
      ['Scène', 'Un valet raconte une histoire fausse pour obtenir la clé.'],
      'Écris le nom de l’habileté utilisée pour tromper. Il commence par « r ».',
      ['ruse', 'la ruse', 'une ruse'],
      'Retiens : une ruse est une habileté pour tromper : ici, obtenir la clé.',
      ['réplique', 'Une réplique est une parole du rôle.'],
      ['rime', 'La rime est un son à la fin des vers.'],
    ),
    sa(
      ['Scène', 'ORGON croit tout ce que dit le rusé valet.', 'Il donne sa bourse.'],
      'Écris, en quatre lettres, le nom de la personne que l’on trompe.',
      ['dupe', 'la dupe', 'une dupe'],
      'Retiens : une dupe est la personne que l’on trompe : ici Orgon.',
      ['ruse', 'La ruse est le moyen, pas la personne trompée.'],
      ['valet', 'Le valet trompe, il n’est pas trompé.'],
    ),
    sa(
      ['Scène', 'Toinette met une robe noire et des lunettes.', 'Personne ne la reconnaît.'],
      'Écris le nom de ce qui sert à changer son apparence.',
      ['déguisement', 'un déguisement', 'le déguisement', 'costume', 'un costume', 'le costume'],
      'Retiens : un déguisement change l’apparence : Toinette n’est plus reconnue.',
      ['aparté', 'L’aparté est une parole cachée.'],
      ['didascalie', 'La didascalie est une indication de jeu.'],
    ),
    sa(
      ['Scène', 'ÉLISE. — Bonjour, père.', 'LE PÈRE. — Bonjour, ma fille.'],
      'Écris le nom de chaque prise de parole d’un personnage.',
      ['réplique', 'une réplique', 'la réplique', 'répliques'],
      'Retiens : une réplique est ce qu’un comédien dit à son tour dans le dialogue.',
      ['didascalie', 'La didascalie ne se prononce pas.'],
      ['aparté', 'Ici, chacun entend l’autre : aucune parole n’est cachée.'],
    ),
  ],
  pieges: [
    sa(
      [
        'Scène',
        'LISETTE, vêtue de la robe de sa maîtresse, reçoit Monsieur Gaspard.',
        'GASPARD. — Madame, quel honneur !',
      ],
      'Qui se cache sous la robe, devant Gaspard ?',
      ['Lisette'],
      'Compare le nom dans la didascalie et le mot « Madame ».',
      ['la maîtresse', 'La robe lui appartient, mais Lisette la porte.'],
      ['Gaspard', 'Gaspard reçoit, il ne se cache pas.'],
    ),
    sa(
      [
        'Scène',
        'FLORIAN. — Je n’ai jamais touché à la tarte.',
        'FLORIAN, à part. — Sauf trois parts.',
        'Sa mère le croit.',
      ],
      'Qui est trompé par Florian ? Écris qui est cette personne pour lui.',
      ['mère', 'sa mère', 'la mère', 'la mère de Florian', 'maman', 'sa maman'],
      'Cherche celle qui croit le mensonge de la première réplique.',
      ['Florian', 'Florian ment, il connaît la vérité.'],
      ['tarte', 'La tarte n’est pas un personnage.'],
    ),
    sa(
      [
        'Scène',
        'HECTOR, dans le placard, entend tout.',
        'NINON ignore qu’il est là.',
        'NINON. — Mon oncle ne saura rien.',
      ],
      'Qui entend la scène sans que Ninon le sache ?',
      ['Hector'],
      'Repère le personnage caché qui écoute.',
      ['Ninon', 'Ninon se trompe : elle se croit seule.'],
      ['oncle', 'L’oncle n’est pas en scène.'],
    ),
    sa(
      ['Scène', 'RUFIN (à part). — Il me prend pour un savant !', 'RUFIN (haut). — Oui, monsieur, je suis docteur.'],
      'Comment appelle-t-on la première parole, que le monsieur n’entend pas ?',
      ['aparté', 'un aparté', 'l’aparté'],
      'Compare la parole « à part » et la parole « haut ».',
      ['quiproquo', 'La méprise existe, mais on te demande la parole cachée.'],
      ['didascalie', 'La didascalie est la mention entre parenthèses.'],
    ),
    sa(
      [
        'Scène',
        'Pour berner Argan, la servante Mina enfile une robe noire et ordonne des remèdes.',
        'ARGAN. — Merci, docteur !',
      ],
      'Quel métier Mina semble-t-elle exercer ? Écris-le.',
      ['médecin', 'un médecin', 'le médecin', 'docteur', 'un docteur', 'docteure', 'une docteure'],
      'Distingue ce qu’elle est de ce qu’elle paraît être.',
      ['servante', 'La servante est son vrai métier, pas son apparence.'],
      ['voisin', 'Aucun voisin n’intervient.'],
    ),
  ],
  cinq: [
    ['la ruse', 'l’art de tromper'],
    ['la dupe', 'la personne trompée'],
    ['le quiproquo', 'prendre l’un pour l’autre'],
    ['l’aparté', 'une parole cachée aux autres'],
    ['la didascalie', 'une indication de jeu'],
    ['la réplique', 'une prise de parole du rôle'],
    ['le déguisement', 'ce qui change l’apparence'],
    ['la comédie', 'une pièce qui veut divertir'],
  ],
  ordres: [],
  longs: [
    long(
      'Le trésor du grenier',
      [
        'GÉRÔME, maître avare, serre sa bourse.',
        'PIVOINE, sa servante. — Monsieur, un fantôme garde le grenier !',
        'GÉRÔME (tremblant). — Un fantôme ?',
        'PIVOINE, à part. — C’est un drap sur une chaise.',
        'GÉRÔME. — Prends ma bourse et chasse-le.',
        'PIVOINE (saluant). — Comptez sur moi.',
      ],
      [
        t('La ruse de Pivoine consiste à', 'inventer un fantôme', 'cacher la chaise', 'voler un drap'),
        t('La dupe est', 'Gérôme', 'Pivoine', 'le fantôme'),
        t('Le public sait que', 'le fantôme n’est qu’un drap', 'la bourse est vide', 'Gérôme joue la comédie'),
      ],
      ['La parole « C’est un drap sur une chaise » est un', 'aparté', 'un aparté'],
      'Lis la réplique « à part » : elle dévoile la vérité. Repère qui croit au fantôme.',
    ),
    long(
      'La fausse nouvelle',
      [
        'MADAME ROCHE veut lire le journal en paix.',
        'TOM (accourant). — Votre chat est sur le toit !',
        'MADAME ROCHE sort aussitôt.',
        'TOM (ravi). — Le journal est à moi.',
        'LE CHAT dort sous le fauteuil.',
      ],
      [
        t('Tom ment pour', 'obtenir le journal', 'sauver le chat', 'sortir dans la rue'),
        t('La dupe de Tom est', 'Madame Roche', 'le chat', 'Tom lui-même'),
        t('Le comique vient de', 'ce que le chat dort à côté', 'ce que Tom tombe du toit', 'ce que le journal parle'),
      ],
      ['Les indications comme « (accourant) » sont des', 'didascalies', 'didascalie', 'des didascalies'],
      'Observe le chat sous le fauteuil. Compare avec la phrase de Tom.',
    ),
    long(
      'Les deux lettres',
      [
        'CÉLIMON attend une lettre de son ami.',
        'FANTINE lui tend la liste des courses.',
        'CÉLIMON. — « Trois œufs et du lait » : mon ami a-t-il faim ?',
        'FANTINE (à part). — Il lit ma liste !',
        'CÉLIMON (inquiet). — Je pars le nourrir.',
      ],
      [
        t('La méprise vient de', 'deux papiers confondus', 'un déguisement', 'un fantôme'),
        t('Célimon croit lire', 'la lettre de son ami', 'une affiche', 'un livre de comptes'),
        t('Fantine comprend que', 'Célimon lit sa liste', 'Célimon plaisante', 'l’ami est arrivé'),
      ],
      ['Le mot de théâtre pour cette scène est un', 'quiproquo', 'un quiproquo'],
      'Cherche le papier que Fantine donne vraiment. Compare avec ce que Célimon croit.',
    ),
    long(
      'Le docteur improvisé',
      [
        'MATHURIN, jardinier, enfile une longue robe noire.',
        'LA BARONNE. — Docteur, soignez ma migraine !',
        'MATHURIN (grave). — Arrosez-vous matin et soir.',
        'LA BARONNE. — Quel savoir !',
        'MATHURIN, à part. — C’est ce que je dis à mes salades.',
      ],
      [
        t('Mathurin paraît', 'médecin', 'jardinier', 'baron'),
        t('En réalité, il est', 'jardinier', 'médecin', 'cuisinier'),
        t('La dupe est', 'la baronne', 'Mathurin', 'les salades'),
      ],
      ['La robe noire qui change son apparence est un', 'déguisement', 'un déguisement', 'costume', 'un costume'],
      'Compare le métier de la première ligne et le titre « Docteur ».',
    ),
  ],
};

// ───────────────────────── 4. Récits d'aventure ─────────────────────────

const DEPART = 'Quel événement lance l’aventure ?';

const AVENTURES: Banque = {
  decouvrir: [
    qc(
      [
        'La grotte',
        'Nolwenn jouait tranquillement sur la plage.',
        'Une bouteille échouée contenait un plan de grotte.',
        'Elle partit aussitôt à la recherche de la grotte.',
      ],
      DEPART,
      'La découverte du plan dans la bouteille.',
      'Cherche le fait qui fait partir Nolwenn.',
      ['Le jeu tranquille sur la plage.', 'Le jeu précède l’aventure : rien ne pousse à partir.'],
      ['Le retour à la maison.', 'Aucun retour n’est raconté.'],
    ),
    qc(
      [
        'La montgolfière',
        'Aubin balayait la cour de la ferme.',
        'Le vent détacha un ballon où il était monté.',
        'Il s’envola vers les montagnes.',
      ],
      DEPART,
      'Le ballon détaché par le vent.',
      'Repère le fait soudain qui change tout.',
      ['Le balayage de la cour.', 'C’est la vie ordinaire avant l’aventure.'],
      ['Les montagnes aperçues.', 'Elles sont la destination, pas la cause du départ.'],
    ),
    qc(
      [
        'Le message',
        'Solène rangeait des livres à la bibliothèque.',
        'Entre deux pages, un message demandait de l’aide.',
        'Elle décida de suivre la piste.',
      ],
      DEPART,
      'Le message trouvé entre deux pages.',
      'Cherche ce qui donne un but à Solène.',
      ['Le rangement des livres.', 'C’est son travail ordinaire.'],
      ['La couleur des livres.', 'Aucune couleur n’est citée.'],
    ),
    qc(
      [
        'La barque',
        'Ewen pêchait au bord de la rivière.',
        'Un chien aboyait sur une barque qui s’éloignait.',
        'Le garçon sauta dans un canot.',
      ],
      DEPART,
      'Le chien emporté par la barque.',
      'Observe ce qui pousse Ewen à sauter dans le canot.',
      ['La pêche au bord de l’eau.', 'Ewen pêche avant que l’action commence.'],
      ['Le repas du soir.', 'Aucun repas n’est raconté.'],
    ),
    qc(
      [
        'La carte',
        'Au grenier, Perle ouvrit un coffre poussiéreux.',
        'Une carte portait le nom de sa grand-mère.',
        'Perle boucla son sac le soir même.',
      ],
      DEPART,
      'La carte découverte dans le coffre.',
      'Relie la découverte au sac bouclé.',
      ['La poussière du grenier.', 'La poussière décrit le lieu seulement.'],
      ['La grand-mère qui cuisine.', 'La grand-mère ne cuisine pas dans le texte.'],
    ),
    qc(
      [
        'La passerelle',
        'Célestin gardait les chèvres sur la colline.',
        'La plus petite disparut derrière une passerelle de corde.',
        'Il s’engagea à sa suite.',
      ],
      DEPART,
      'La chèvre disparue derrière la passerelle.',
      'Cherche la raison de son départ.',
      ['La garde des chèvres.', 'C’est la situation de départ, tranquille.'],
      ['Le lever du soleil.', 'Le soleil n’est pas mentionné.'],
    ),
  ],
  reconnaitre: [
    qc(
      [
        'Le col',
        'Les voyageurs montaient vers le col.',
        'Soudain, le pont de bois s’effondra devant eux.',
        'Ils durent chercher un autre passage.',
      ],
      'Quelle péripétie change la situation ?',
      'L’effondrement du pont.',
      'Repère le mot « Soudain » : l’imprévu surgit.',
      ['La montée vers le col.', 'Elle est prévue : rien ne bascule.'],
      ['La recherche d’un autre passage.', 'Elle répond à la péripétie.'],
      ['La couleur du bois.', 'Une couleur ne modifie pas la situation.'],
    ),
    qc(
      [
        'La jungle',
        'Ysée avançait entre les lianes.',
        'Un torrent grondait et barrait le sentier.',
        'Elle tendit une corde entre deux arbres.',
      ],
      'Quel est l’obstacle rencontré ?',
      'Le torrent qui barre le sentier.',
      'Cherche ce qui l’empêche d’avancer.',
      ['La corde tendue.', 'La corde l’aide à franchir l’obstacle.'],
      ['Les lianes sans effet.', 'Les lianes entourent la route, Ysée avance.'],
      ['Les deux arbres.', 'Ils servent d’appui à la corde.'],
    ),
    qc(
      [
        'La tempête',
        'La voile déchirée, le bateau partit à la dérive.',
        'Après trois jours, une île apparut et tous débarquèrent sains et saufs.',
      ],
      'Quel est le dénouement ?',
      'L’arrivée des marins sains et saufs sur une île.',
      'Lis la fin : le danger s’achève.',
      ['La voile déchirée.', 'C’est une péripétie au milieu du récit.'],
      ['La dérive du bateau.', 'La dérive prolonge le danger.'],
      ['La tempête qui commence.', 'Le début du danger ne termine rien.'],
    ),
    qc(
      ['Le journal', 'Je tenais la lampe quand la voûte trembla.', 'Mon ami cria : « Reculons ! »'],
      'Qui raconte l’aventure ?',
      'Un narrateur qui dit « je ».',
      'Observe le pronom « Je » au début.',
      ['L’ami qui crie.', 'Il parle dans le récit, mais ne le raconte pas.'],
      ['La lampe.', 'La lampe ne raconte rien.'],
      ['Un narrateur absent de l’histoire.', 'Celui qui dit « je » tient la lampe : il est dans l’histoire.'],
    ),
    qc(
      [
        'Le désert',
        'La caravane n’avait plus qu’une outre d’eau.',
        'Le soleil montait, et le puits était encore loin.',
      ],
      'Comment le texte crée-t-il l’attente ?',
      'Il montre un danger qui grandit.',
      'Relie l’eau qui manque au puits lointain.',
      ['Il annonce déjà la fin heureuse.', 'Aucune fin n’est annoncée.'],
      ['Il raconte une blague.', 'La situation est inquiétante, pas drôle.'],
      ['Il compare deux contes.', 'Un seul moment est raconté.'],
    ),
  ],
  paires: [
    ['une aventure', 'une entreprise risquée'],
    ['une péripétie', 'un fait imprévu'],
    ['un obstacle', 'ce qui bloque'],
    ['un péril', 'ce qui menace'],
    ['le dénouement', 'la fin de l’action'],
    ['le narrateur', 'celui qui raconte'],
    ['le héros', 'le personnage principal'],
  ],
  ecrire: [
    sa(
      ['Récit', 'Alors que la route semblait calme, un éboulement obligea Mathis à changer de chemin.'],
      'Écris le nom de ce fait imprévu qui modifie la situation du héros.',
      ['péripétie', 'une péripétie', 'la péripétie', 'rebondissement', 'un rebondissement', 'le rebondissement'],
      'Retiens : une péripétie est un fait imprévu : ici, l’éboulement.',
      ['dénouement', 'Le dénouement termine l’histoire : Mathis continue.'],
      ['narrateur', 'Le narrateur raconte, ce n’est pas un fait.'],
    ),
    sa(
      ['Récit', 'La dernière page : Adèle rapporte le trésor au village, et tout rentre dans l’ordre.'],
      'Écris le nom de la partie qui termine le récit. Il commence par « d ».',
      ['dénouement', 'un dénouement', 'le dénouement'],
      'Retiens : le dénouement termine l’histoire en dénouant l’action.',
      ['fin', 'Le sens est proche, mais le mot demandé commence par « d ».'],
      ['péripétie', 'La péripétie relance l’action, elle ne clôt pas.'],
      ['obstacle', 'Un obstacle empêche d’avancer.'],
    ),
    sa(
      ['Récit', 'Un mur de glace empêche l’explorateur d’avancer.'],
      'Écris le nom de ce qui arrête ou ralentit le passage. Il commence par « o ».',
      ['obstacle', 'un obstacle', 'l’obstacle'],
      'Retiens : un obstacle empêche d’avancer : ici, le mur de glace.',
      ['barrière', 'Le sens est proche, mais le mot demandé commence par « o ».'],
      ['péril', 'Le péril menace la vie : ici, cherche ce qui bloque.'],
      ['dénouement', 'Le dénouement termine l’histoire.'],
    ),
    sa(
      ['Récit', 'La crue menace la vie des voyageurs réfugiés sur le toit.'],
      'Écris le nom de ce qui met en danger. Il commence par « p ».',
      ['péril', 'un péril', 'le péril'],
      'Retiens : un péril met en danger : ici, la crue menace des vies.',
      ['péripétie', 'La péripétie est un fait imprévu : on te demande un danger.'],
      ['obstacle', 'Un obstacle bloque le passage et commence par « o ».'],
    ),
    sa(
      ['Récit', 'Dans le livre, Garance agit sans cesse et occupe le centre de l’histoire.'],
      'Comment nomme-t-on ce personnage principal féminin ? Écris le mot.',
      ['héroïne', 'une héroïne', 'l’héroïne'],
      'Retiens : l’héroïne est le personnage principal : ici Garance.',
      ['narratrice', 'La narratrice raconte, rien ne dit que Garance raconte.'],
      ['auteur', 'L’auteur écrit le livre, il n’est pas ce personnage.'],
    ),
    sa(
      ['Récit', '« J’ai suivi la rivière », dit la voix qui raconte tout le livre.'],
      'Comment appelle-t-on celui ou celle qui raconte l’histoire ? Le mot commence par « n ».',
      ['narrateur', 'le narrateur', 'un narrateur', 'narratrice', 'la narratrice', 'une narratrice'],
      'Retiens : le narrateur est celui qui narre, c’est-à-dire qui raconte.',
      ['conteur', 'Le sens est proche, mais le mot demandé commence par « n ».'],
      ['héros', 'Le héros agit ; cherche celui qui raconte.'],
      ['auteur', 'L’auteur écrit le livre ; cherche la voix qui raconte.'],
    ),
    sa(
      ['Récit', 'Partir sans savoir ce qui arrivera, braver les risques et l’inconnu.'],
      'Écris le nom d’une entreprise hasardeuse, pleine de risque. Il commence par « a ».',
      ['aventure', 'une aventure', 'l’aventure'],
      'Retiens : une aventure est une entreprise risquée, pleine d’imprévu.',
      ['expédition', 'Le sens est proche, mais le mot demandé commence par « a ».'],
      ['obstacle', 'Un obstacle est une difficulté sur la route.'],
      ['péripétie', 'La péripétie est un fait précis du récit.'],
    ),
  ],
  pieges: [
    sa(
      [
        'Le gouffre',
        'Je suis Clovis et je raconte.',
        'Mon cousin Rémi descend seul au fond du gouffre.',
        'C’est lui qui affronte tous les dangers.',
      ],
      'Qui est le héros de cette aventure ? Écris son prénom.',
      ['Rémi'],
      'Distingue celui qui raconte et celui qui affronte les dangers.',
      ['Clovis', 'Clovis raconte, mais il n’affronte pas les dangers.'],
      ['cousin', 'Le texte donne un prénom : écris-le.'],
    ),
    sa(
      [
        'La falaise',
        'Le vieux guide Albin conduit le groupe.',
        'La jeune Éline escalade la falaise et sauve tout le monde.',
      ],
      'Quel prénom porte l’héroïne ? Écris-le.',
      ['Éline'],
      'Repère qui accomplit l’action décisive.',
      ['Albin', 'Albin guide, mais Éline sauve le groupe.'],
      ['guide', 'Le métier n’est pas un prénom.'],
    ),
    sa(
      [
        'La caverne',
        'Une porte de pierre se ferme derrière Bastien.',
        'Il cherche la sortie dans le noir.',
        'Sa lampe commence à faiblir.',
      ],
      'Quel objet annonce un nouveau péril ? Écris-le.',
      ['lampe', 'la lampe', 'sa lampe', 'une lampe'],
      'Cherche ce qui risque de laisser Bastien sans lumière.',
      ['porte', 'La porte est déjà fermée : la menace nouvelle vient ensuite.'],
      ['sortie', 'La sortie est ce que Bastien cherche.'],
    ),
    sa(
      ['L’île', 'Il y a un an, Oriane a trouvé une clef rouillée.', 'Aujourd’hui, elle ouvre enfin la tour.'],
      'Quel objet permet le dénouement ? Écris-le.',
      ['clef', 'la clef', 'une clef', 'clé', 'la clé', 'une clé'],
      'Relie la découverte d’il y a un an à l’ouverture.',
      ['tour', 'La tour est le lieu qui s’ouvre.'],
      ['île', 'L’île donne le titre, elle n’ouvre rien.'],
    ),
    sa(
      [
        'La forêt',
        'Mina croit suivre un loup.',
        'Les empreintes mènent à un chien perdu.',
        'Elle le ramène à son maître.',
      ],
      'Quel animal avait vraiment laissé les empreintes ? Écris son nom.',
      ['chien', 'un chien', 'le chien'],
      'Compare ce que Mina croit et ce qu’elle découvre.',
      ['loup', 'Le loup n’est qu’une supposition de Mina.'],
      ['maître', 'Le maître attend le chien, il n’a pas laissé d’empreintes.'],
    ),
  ],
  cinq: [],
  ordres: [
    {
      titre: 'Le volcan',
      lignes: [
        'Sacha gravit enfin le volcan ce matin.',
        'La veille, il avait préparé son sac.',
        'Autrefois, son père lui avait montré ce sommet.',
        'À midi, une pluie de cendres l’arrête.',
        'Le soir, il redescend sain et sauf.',
      ],
      ordre: [
        'Son père montre le sommet',
        'Sacha prépare son sac',
        'Sacha gravit le volcan',
        'La cendre l’arrête',
        'Sacha redescend',
      ],
      preuve: 'Repère « autrefois » puis « la veille » : ils précèdent « ce matin ».',
    },
    {
      titre: 'La mer',
      lignes: [
        'Maëlle accoste sur une plage inconnue.',
        'Une semaine plus tôt, elle avait quitté son village.',
        'Pendant la traversée, une tempête avait brisé son mât.',
        'Avant le départ, sa tante lui avait offert une boussole.',
        'Sur la plage, un enfant l’accueille.',
      ],
      ordre: [
        'La tante offre une boussole',
        'Maëlle quitte son village',
        'La tempête brise le mât',
        'Maëlle accoste',
        'Un enfant l’accueille',
      ],
      preuve: 'Observe « avant le départ » : la boussole vient en premier.',
    },
    {
      titre: 'La montagne',
      lignes: [
        'Le chalet apparaît dans la neige.',
        'Deux heures plus tôt, Noé avait perdu le sentier.',
        'Le matin, il avait promis de rentrer avant la nuit.',
        'Il frappe à la porte du chalet.',
        'Une bergère lui offre une soupe chaude.',
      ],
      ordre: [
        'Noé promet de rentrer',
        'Noé perd le sentier',
        'Le chalet apparaît',
        'Noé frappe à la porte',
        'La bergère offre une soupe',
      ],
      preuve: 'Cherche « le matin », puis « deux heures plus tôt » : ils précèdent le chalet.',
    },
    {
      titre: 'Le désert',
      lignes: [
        'Ilyas arrive à l’oasis, épuisé.',
        'La veille, son chameau s’était enfui.',
        'Avant la fuite, une tempête de sable avait éclaté.',
        'Il boit longuement l’eau fraîche.',
        'Au soir, il retrouve son chameau près des palmiers.',
      ],
      ordre: [
        'La tempête éclate',
        'Le chameau s’enfuit',
        'Ilyas arrive à l’oasis',
        'Ilyas boit',
        'Ilyas retrouve son chameau',
      ],
      preuve: 'Repère « avant la fuite » : la tempête précède la fuite du chameau.',
    },
    {
      titre: 'La rivière',
      lignes: [
        'Capucine atteint la rive opposée.',
        'Auparavant, elle avait attaché des troncs ensemble.',
        'Avant cela, la crue avait emporté le pont.',
        'Elle amarre son radeau à un saule.',
        'Enfin, elle court prévenir le hameau.',
      ],
      ordre: [
        'La crue emporte le pont',
        'Capucine attache des troncs',
        'Capucine atteint la rive',
        'Capucine amarre son radeau',
        'Capucine prévient le hameau',
      ],
      preuve: 'Cherche « avant cela » et « auparavant » : ils remontent dans le passé.',
    },
    {
      titre: 'La grotte',
      lignes: [
        'Théo sort de la grotte au lever du jour.',
        'Pendant la nuit, il avait suivi une lueur.',
        'Avant la nuit, sa lampe s’était éteinte.',
        'Dehors, ses amis l’attendent.',
        'Ensemble, ils rentrent au camp.',
      ],
      ordre: [
        'La lampe s’éteint',
        'Théo suit une lueur',
        'Théo sort de la grotte',
        'Ses amis l’accueillent',
        'Tous rentrent au camp',
      ],
      preuve: 'Compare « avant la nuit » et « pendant la nuit ».',
    },
  ],
  longs: [
    long(
      'Le message des falaises',
      [
        'Yvain vivait tranquillement près du port.',
        'Une mouette lui apporta un message attaché à sa patte.',
        'Une gardienne de phare, blessée, demandait du secours.',
        'Il prit une barque malgré la houle.',
        'Une vague brisa sa rame au pied des falaises.',
        'Il nagea jusqu’à l’échelle de fer.',
        'Le soir, la gardienne était soignée au village.',
      ],
      [
        t('Ce qui lance l’aventure est', 'le message de la mouette', 'la rame brisée', 'la vie au port'),
        t('Une péripétie du récit est', 'la rame brisée', 'la vie tranquille', 'la gardienne soignée'),
        t('Le dénouement est', 'la gardienne soignée', 'le départ en barque', 'le message reçu'),
      ],
      ['Le héros se prénomme', 'Yvain'],
      'Repère le message au début, puis la rame brisée. Lis la dernière ligne pour la fin.',
    ),
    long(
      'La cité engloutie',
      [
        'Noor dessinait des cartes dans l’atelier de son maître.',
        'Elle découvrit un plan d’une cité sous un lac.',
        'Avec un radeau, elle gagna le centre de l’eau.',
        'Un brouillard épais lui cacha soudain les rives.',
        'Elle suivit le chant d’un oiseau pour s’orienter.',
        'Au fond, elle aperçut des toits de pierre.',
        'Elle revint heureuse et dessina sa découverte.',
      ],
      [
        t('La découverte qui lance l’aventure est', 'le plan d’une cité', 'un radeau', 'un oiseau'),
        t('L’obstacle principal est', 'le brouillard', 'le plan', 'les toits'),
        t('L’héroïne retrouve son chemin grâce', 'au chant d’un oiseau', 'à un compas', 'à son maître'),
      ],
      ['L’héroïne se prénomme', 'Noor'],
      'Observe le brouillard soudain. Cherche ce qui aide Noor à s’orienter.',
    ),
    long(
      'La piste du faucon',
      [
        'Eudes gardait le faucon du seigneur.',
        'Un matin, l’oiseau avait disparu de la volière.',
        'Le garçon suivit des plumes jusqu’à la forêt.',
        'Un ravin profond lui barra la route.',
        'Il tressa des lianes pour descendre.',
        'Le faucon était pris dans un filet au fond.',
        'Eudes le libéra et rentra avant la nuit.',
      ],
      [
        t('Le but d’Eudes est de', 'retrouver le faucon', 'construire un filet', 'visiter la forêt'),
        t('Le ravin est', 'un obstacle', 'le dénouement', 'le narrateur'),
        t('Pour le franchir, Eudes', 'tresse des lianes', 'appelle le seigneur', 'saute d’un bond'),
      ],
      ['L’animal disparu est un', 'faucon', 'un faucon'],
      'Lis la deuxième ligne pour le départ. Observe ce qui barre la route.',
    ),
    long(
      'Le passage des glaces',
      [
        'Je m’appelle Solveig et je traversais la banquise.',
        'Ma boussole tomba dans une crevasse.',
        'Le ciel se couvrit, et je ne vis plus les étoiles.',
        'Un renard blanc avançait devant moi.',
        'Je suivis ses traces jusqu’à une cabane.',
        'Au matin, les secours me retrouvèrent.',
      ],
      [
        t('La voix qui raconte est celle de', 'Solveig, qui dit « je »', 'l’animal aperçu', 'l’équipe de secours'),
        t('La perte de la boussole est', 'une péripétie', 'le dénouement', 'un portrait'),
        t('L’histoire se termine quand', 'les secours la retrouvent', 'la boussole tombe', 'le ciel se couvre'),
      ],
      ['L’animal qui la guide est un', 'renard', 'un renard', 'renard blanc'],
      'Repère le « je » de la première ligne. Cherche la fin au matin.',
    ),
  ],
};

// ───────────────────────── 5. Monstres et héros ─────────────────────────

const CREATURE = 'Quelle créature de la mythologie est décrite ?';
const sansPortrait = (nom: string, portrait: string): Faux => [nom, `Les détails diffèrent : ${portrait}`];
const CYCLOPE = sansPortrait('le Cyclope', 'le Cyclope n’a qu’un œil.');
const CENTAURE = sansPortrait('le centaure', 'le centaure est mi-homme, mi-cheval.');
const CHIMERE = sansPortrait('la Chimère', 'la Chimère a une tête de lion et crache des flammes.');
const SIRENE = sansPortrait('la sirène', 'la sirène mêle une femme à un oiseau ou à un poisson.');
const HYDRE = sansPortrait('l’hydre', 'les têtes de l’hydre repoussent.');
const MINOTAURE = sansPortrait('le Minotaure', 'le Minotaure a un corps d’homme et une tête de taureau.');
const DRAGON = sansPortrait('le dragon', 'le dragon a des ailes et des griffes.');

const MONSTRES: Banque = {
  decouvrir: [
    qc(
      ['Portrait', 'Un géant monstrueux n’a qu’un œil rond au milieu du front.'],
      CREATURE,
      'le Cyclope',
      'Repère le nombre d’yeux : un seul.',
      CENTAURE,
      SIRENE,
    ),
    qc(
      ['Portrait', 'Cet être fabuleux est moitié homme et moitié cheval.'],
      CREATURE,
      'le centaure',
      'Observe les deux moitiés : homme et cheval.',
      MINOTAURE,
      CYCLOPE,
    ),
    qc(
      ['Portrait', 'Ce monstre a la tête d’un lion, le corps d’une chèvre et crache des flammes.'],
      CREATURE,
      'la Chimère',
      'Relie lion, chèvre et flammes.',
      HYDRE,
      CENTAURE,
    ),
    qc(
      ['Portrait', 'Chez les Grecs, elle a un corps d’oiseau et une tête de femme.'],
      CREATURE,
      'la sirène',
      'Relie le corps d’oiseau à la tête de femme.',
      CHIMERE,
      HYDRE,
    ),
    qc(
      ['Portrait', 'Ce serpent a de nombreuses têtes qui repoussent quand on les coupe.'],
      CREATURE,
      'l’hydre',
      'Observe les têtes qui reviennent.',
      DRAGON,
      MINOTAURE,
    ),
    qc(
      ['Portrait', 'Il a un corps d’homme et une tête de taureau.'],
      CREATURE,
      'le Minotaure',
      'Relie le corps d’homme à la tête de taureau.',
      CENTAURE,
      CYCLOPE,
    ),
    qc(
      ['Portrait', 'Cet animal fabuleux a des ailes, des griffes et une queue de lézard.'],
      CREATURE,
      'le dragon',
      'Observe les ailes, les griffes et la queue.',
      SIRENE,
      CENTAURE,
    ),
  ],
  reconnaitre: [
    qc(
      [
        'La créature',
        'La bête aux écailles pleurait seule au fond du marais.',
        'Aucun enfant ne voulait jouer avec elle.',
      ],
      'Quel sentiment le monstre inspire-t-il surtout ?',
      'la compassion',
      'Cherche sa solitude et ses larmes.',
      ['la peur', 'La bête ne menace personne.'],
      ['la moquerie', 'Rien n’invite à rire d’elle.'],
      ['la jalousie', 'Personne n’envie sa solitude.'],
    ),
    qc(
      ['La créature', 'Un grondement fit trembler la vallée.', 'Une gueule pleine de crocs surgit devant les bergers.'],
      'Quel sentiment le monstre inspire-t-il surtout ?',
      'la peur',
      'Observe le grondement et les crocs.',
      ['la compassion', 'Rien ne montre ici une souffrance à partager.'],
      ['la joie', 'Les bergers sont menacés.'],
      ['l’ennui', 'L’apparition est soudaine et terrible.'],
    ),
    qc(
      [
        'Le géant',
        'Le géant cachait ses mains énormes pour ne pas effrayer l’enfant.',
        'Puis il répara sa poupée avec douceur.',
      ],
      'Quel trait humain le géant montre-t-il ?',
      'la délicatesse envers l’enfant',
      'Observe sa façon de réparer la poupée.',
      ['la cruauté envers l’enfant', 'Il évite de l’effrayer.'],
      ['l’envie de dévorer', 'Rien n’évoque un repas.'],
      ['le mépris de la poupée', 'Il la répare.'],
    ),
    qc(
      ['L’exploit', 'Armand traverse seul la rivière en furie.', 'Il rapporte la cloche volée au village.'],
      'Quel est l’exploit du héros ?',
      'Il traverse la rivière en furie pour rapporter la cloche.',
      'Cherche l’action courageuse et rare.',
      ['Il dort au bord de l’eau.', 'Dormir n’a rien d’éclatant.'],
      ['Il regarde la rivière.', 'Regarder n’est pas agir avec courage.'],
      ['Il achète une cloche neuve.', 'La cloche est rapportée, pas achetée.'],
    ),
    qc(
      ['La leçon', 'Un ogre riait de ceux qui partageaient.', 'Seul dans son château, il finit par offrir son pain.'],
      'Quelle leçon ce conte propose-t-il ?',
      'Partager peut sortir de la solitude.',
      'Compare le début moqueur et le geste final.',
      ['Rire des autres rend plus fort.', 'La fin montre que l’ogre change.'],
      ['Il faut rester seul au château.', 'La solitude pèse à l’ogre.'],
      ['Le pain ne sert à rien.', 'Le pain devient un cadeau.'],
    ),
    qc(
      ['Le genre', '« Je chante Aldric, le guerrier au grand cœur,', 'Qui défit le serpent et sauva son pays. »'],
      'À quel genre ces vers ressemblent-ils ?',
      'une épopée',
      'Repère les vers qui célèbrent les actions d’un héros.',
      ['une comédie', 'Aucun jeu de scène ne divertit ici.'],
      ['une recette', 'Aucune préparation n’est expliquée.'],
      ['un article de journal', 'Ces lignes sont des vers.'],
    ),
  ],
  paires: [
    ['le Cyclope', 'géant à un seul œil'],
    ['le centaure', 'moitié homme, moitié cheval'],
    ['la Chimère', 'lion, chèvre et queue de dragon'],
    ['l’hydre', 'serpent aux têtes qui repoussent'],
    ['le Minotaure', 'corps d’homme, tête de taureau'],
    ['la sirène', 'moitié femme, moitié poisson'],
    ['le dragon', 'animal ailé aux griffes'],
  ],
  ecrire: [
    sa(
      ['Un genre', 'Un long poème célèbre les actions d’un héros exemplaire sur un thème légendaire.'],
      'Écris le nom de ce genre littéraire.',
      ['épopée', 'une épopée', 'l’épopée'],
      'Retiens : une épopée est un long poème qui célèbre les actions d’un héros.',
      ['comédie', 'La comédie est du théâtre qui divertit.'],
      ['fable', 'La fable est un court récit avec une vérité générale.'],
    ),
    sa(
      ['Un acte', 'Le chevalier accomplit une action éclatante et courageuse au combat.'],
      'Écris le nom de cette action. Il commence par « ex ».',
      ['exploit', 'un exploit', 'l’exploit'],
      'Retiens : un exploit est une action éclatante et courageuse, comme au combat.',
      ['prouesse', 'Le sens est proche, mais le mot demandé commence par « ex ».'],
      ['épreuve', 'L’épreuve met au défi ; cherche l’action accomplie.'],
      ['combat', 'Le combat est le lieu de l’action, pas son nom.'],
    ),
    sa(
      ['Un être', 'Créature imaginaire des légendes, mélange de formes prises à des animaux réels.'],
      'Écris le nom qui désigne ce genre d’être.',
      ['monstre', 'un monstre', 'le monstre'],
      'Retiens : un monstre est un être imaginaire qui mélange souvent des formes réelles.',
      ['héros', 'Le héros est remarquable pour son courage.'],
      ['géant', 'Le géant est grand, mais n’est pas forcément un mélange de formes.'],
    ),
    sa(
      ['Un sentiment', 'Devant la bête blessée, Aïssa souffre avec elle et veut la plaindre.'],
      'Écris le nom de ce sentiment.',
      ['compassion', 'la compassion', 'une compassion', 'pitié', 'la pitié', 'empathie', 'l’empathie', 'de l’empathie'],
      'Retiens : la compassion fait prendre part à la souffrance : ici, Aïssa plaint la bête.',
      ['peur', 'La peur fuit le danger ; ici, on partage la douleur.'],
      ['colère', 'La colère attaque ; ici, Aïssa plaint la bête.'],
    ),
    sa(
      ['Un personnage', 'Un homme courageux affronte de grands périls et sauve sa cité.'],
      'Écris le nom de ce personnage remarquable par son courage.',
      ['héros', 'un héros', 'le héros'],
      'Retiens : un héros est un personnage principal ; ici, il brille par son courage.',
      ['monstre', 'Le monstre est une créature fabuleuse ou effrayante.'],
      ['narrateur', 'Le narrateur raconte.'],
    ),
    sa(
      ['Un géant', 'Ce géant monstrueux n’a qu’un œil rond, au milieu du front.'],
      'Écris le nom de ce monstre.',
      ['Cyclope', 'le Cyclope', 'un Cyclope'],
      'Retiens : le Cyclope se reconnaît à son œil unique, au milieu du front.',
      ['centaure', 'Le centaure est moitié homme, moitié cheval.'],
      ['Minotaure', 'Le Minotaure a une tête de taureau.'],
    ),
    sa(
      ['Un serpent', 'Quand ce serpent perd des têtes, elles repoussent aussitôt.'],
      'Écris le nom de ce monstre.',
      ['hydre', 'l’hydre', 'une hydre', 'hydre de Lerne', 'l’hydre de Lerne'],
      'Retiens : l’hydre se reconnaît à son corps de serpent et à ses têtes qui repoussent.',
      ['dragon', 'Le dragon a des ailes et des griffes.'],
      ['Chimère', 'La Chimère a une tête de lion.'],
    ),
  ],
  pieges: [
    sa(
      [
        'Le gardien',
        'La bête grondait devant la source.',
        'Elle gardait l’eau pour ses petits assoiffés.',
        'Le chasseur Idris baissa alors son arc.',
      ],
      'Quel sentiment Idris éprouve-t-il pour la bête ? Écris-le.',
      [
        'compassion',
        'la compassion',
        'de la compassion',
        'pitié',
        'la pitié',
        'de la pitié',
        'empathie',
        'l’empathie',
        'de l’empathie',
      ],
      'Observe le geste : il baisse son arc pour les petits.',
      ['peur', 'Il baisse son arme : il ne fuit pas.'],
      ['colère', 'Un arc baissé ne montre pas la colère.'],
    ),
    sa(
      [
        'La victoire',
        'Brun, le géant au visage balafré, sauve les enfants de l’incendie.',
        'Le seigneur Oton, si beau, ferme la porte et fuit.',
      ],
      'Qui agit en héros ? Écris son nom.',
      ['Brun'],
      'Regarde les actes, pas les visages.',
      ['Oton', 'Oton est beau, mais il fuit.'],
      ['enfants', 'Les enfants sont sauvés par un autre.'],
    ),
    sa(
      [
        'Un mélange',
        'La créature porte une tête de lion, un corps de chèvre et une queue de dragon.',
        'Elle vomit des flammes.',
      ],
      'Écris le nom de ce monstre.',
      ['Chimère', 'la Chimère', 'une Chimère'],
      'Relie les trois animaux et les flammes.',
      ['dragon', 'Le dragon n’est ici qu’une partie : la queue.'],
      ['hydre', 'L’hydre est un serpent aux têtes nombreuses.'],
    ),
    sa(
      ['En mer', 'Les marins aperçoivent une créature près des rochers.', 'Elle est moitié femme, moitié poisson.'],
      'Écris le nom de cette créature.',
      ['sirène', 'la sirène', 'une sirène'],
      'Retiens : dans les légendes nordiques, la sirène est moitié femme, moitié poisson.',
      ['centaure', 'Le centaure est moitié homme, moitié cheval.'],
      ['hydre', 'L’hydre est un serpent.'],
    ),
    sa(
      [
        'Les armes',
        'La reine Ilda jette une lance dorée.',
        'Son écuyer Pons tient le bouclier et tremble.',
        'Ilda seule terrasse la bête.',
      ],
      'Qui accomplit l’exploit ? Écris son prénom.',
      ['Ilda'],
      'Cherche qui accomplit l’action éclatante.',
      ['Pons', 'Pons tient le bouclier sans combattre.'],
      ['reine', 'Écris le prénom, pas le titre.'],
    ),
    sa(
      ['La bête', 'Au labyrinthe, le jeune guerrier avance vers un être à tête de taureau et à corps d’homme.'],
      'Écris le nom de ce monstre.',
      ['Minotaure', 'le Minotaure', 'un Minotaure'],
      'Retiens : le Minotaure a un corps d’homme et une tête de taureau.',
      ['centaure', 'Le centaure a un corps de cheval.'],
      ['Cyclope', 'Le Cyclope n’a qu’un œil.'],
    ),
  ],
  cinq: [
    ['le Cyclope', 'géant à un seul œil'],
    ['le centaure', 'moitié homme, moitié cheval'],
    ['la Chimère', 'lion, chèvre et queue de dragon'],
    ['l’hydre', 'serpent aux têtes qui repoussent'],
    ['le Minotaure', 'corps d’homme, tête de taureau'],
    ['l’épopée', 'poème célébrant un héros'],
    ['un exploit', 'action éclatante et courageuse'],
    ['la compassion', 'sentiment de partager une souffrance'],
  ],
  ordres: [],
  longs: [
    long(
      'Le chant de Roch',
      [
        '« Écoutez la gloire de Roch, le bras fort,',
        'Qui marcha seul vers la bête des marais.',
        'La bête rugissait, la gueule en flammes,',
        'Et tout le peuple tremblait dans ses murs.',
        'Roch leva sa lance et la terrassa,',
        'Puis il rendit l’eau claire à sa cité. »',
      ],
      [
        t(
          'Ces vers ressemblent à une épopée car ils',
          'célèbrent un héros',
          'font rire d’un valet',
          'donnent une recette',
        ),
        t('La bête inspire surtout', 'la peur', 'la compassion', 'l’ennui'),
        t('L’exploit chanté est de', 'terrasser la bête', 'trembler dans les murs', 'fuir le marais'),
      ],
      ['Le nom du combattant est', 'Roch'],
      'Observe la gloire chantée au début. Cherche l’action de la cinquième ligne.',
    ),
    long(
      'La bête du puits',
      [
        'Au fond du vieux puits vivait une créature à six yeux.',
        'Les villageois lui jetaient des pierres.',
        'Un soir, Lise l’entendit pleurer.',
        'Elle descendit une lanterne et du pain.',
        'La créature remercia à voix basse.',
        'Dès ce jour, elle protégea l’eau du village.',
      ],
      [
        t('Au début, le monstre est surtout traité avec', 'rejet', 'admiration', 'amitié'),
        t('Ses pleurs inspirent à la fillette', 'de la compassion', 'de la jalousie', 'du mépris'),
        t('La fin montre que la créature a', 'une part d’humanité', 'un goût du pillage', 'un cœur de pierre'),
      ],
      ['Le prénom de la personne qui l’aide est', 'Lise'],
      'Compare les pierres jetées et le pain apporté. Observe la gratitude de la créature.',
    ),
    long(
      'La gloire de Tessa',
      [
        '« Chantons Tessa, la guerrière au cœur droit,',
        'Elle franchit la mer sur un navire étroit.',
        'Le géant à trois bras barrait le passage,',
        'Il voulait piller les maisons du rivage.',
        'Tessa le désarma d’un geste hardi,',
        'Et la côte reprit sa paisible vie. »',
      ],
      [
        t('Le personnage célébré est', 'Tessa', 'le géant', 'un marchand'),
        t('L’adversaire est monstrueux par', 'ses trois bras', 'sa petite taille', 'sa voix douce'),
        t('L’exploit chanté est de', 'désarmer son adversaire', 'piller le rivage', 'quitter la guerre'),
      ],
      ['Le passage est barré par un', 'géant', 'un géant', 'géant à trois bras'],
      'Repère qui est chanté au premier vers. Cherche le geste hardi.',
    ),
    long(
      'L’ogre berger',
      [
        'Un ogre immense gardait un troupeau de nuages.',
        'Les enfants du bourg fuyaient dès qu’ils le voyaient.',
        'Un jour, un agneau tomba dans le ruisseau.',
        'L’ogre le sortit de l’eau avec grand soin.',
        'Il le sécha contre sa poitrine.',
        'Les enfants, étonnés, vinrent enfin lui parler.',
      ],
      [
        t('D’abord, l’ogre inspire', 'la peur', 'la moquerie', 'la fierté'),
        t('Son geste montre', 'sa douceur', 'sa gourmandise', 'sa paresse'),
        t('Ce conte invite à', 'ne pas juger sur l’apparence', 'fuir les troupeaux', 'rester sans parler'),
      ],
      ['L’animal tombé dans l’eau est un', 'agneau', 'un agneau'],
      'Compare la fuite du début et la parole finale. Observe le geste envers l’agneau.',
    ),
  ],
};

export const BANQUES_CULTURE_6E = {
  origines: ORIGINES,
  poesie: POESIE_BANQUE,
  ruses: RUSES,
  aventures: AVENTURES,
  monstres: MONSTRES,
} as const;
