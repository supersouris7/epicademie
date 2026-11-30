/**
 * Données du chapitre « Culture littéraire » (CM2). Faits cités : identifiant de source (registre `sources.ts`) et
 * citation exacte. Les textes à lire sont écrits pour l'exercice ; les deux morales de La Fontaine (domaine public)
 * sont reprises des articles cités.
 */
import type { Rich, Sens } from '../types.ts';
import type { Choix, Saisie } from './lecture-cm2.donnees.ts';
import type { TexteLong, Trou } from './lecture.donnees.ts';
import type { Fait } from './phrases.donnees.ts';

const PROGRAMME = 'francais-cycle3-2025';

const faits = new Map<string, Fait>();
const fait = (id: string, source: string, citation: string): string => {
  faits.set(id, { id: `cl2-${id}`, source, citation });
  return `cl2-${id}`;
};
/** Article du Dictionnaire de l'Académie française, 9e édition (identifiant `academie-…`). */
const acad = (id: string, article: string, citation: string) => fait(id, `academie-${article}`, citation);
/** Article du Trésor de la langue française informatisé (identifiant `cnrtl-…`). */
const tlf = (id: string, article: string, citation: string) => fait(id, `cnrtl-${article}`, citation);

// ───────────────────────── Programme (cycle 3) ─────────────────────────

fait(
  'prog-genres',
  PROGRAMME,
  'Reconnaître et nommer les principaux genres littéraires à l’aide de critères travaillés en classe',
);
fait(
  'prog-forme',
  PROGRAMME,
  'Distinguer, par la mise en page et les caractéristiques d’écriture spécifiques, un extrait de théâtre, un poème, un texte narratif',
);
fait('prog-heros', PROGRAMME, '(épopée, roman, fable, conte, nouvelle, pièce de théâtre)');
fait(
  'prog-poesie',
  PROGRAMME,
  'Par l’écoute et la lecture d’un recueil de poèmes et de textes poétiques de siècles différents',
);
fait('prog-morale', PROGRAMME, 'Il apprend à comprendre les valeurs morales portées par les');
fait('prog-merveilleux', PROGRAMME, 'Découvrir des mondes imaginaires et éveiller la sensibilité à l’inconnu');

// ───────────────────────── Définitions ─────────────────────────

const RECIT = [
  acad('recit', 'recit', "Relation, narration, orale ou écrite, d'un évènement."),
  acad('recit-personne', 'recit', 'Énoncé, le plus souvent à la troisième personne'),
  acad('narrateur', 'narrateur', 'Celui, celle qui narre, qui raconte quelque chose.'),
  acad('narrateur-je', 'narrateur', 'celui ou celle qui mène le récit à la première personne'),
  acad('auteur', 'auteur', 'Personne qui a composé et réalisé une œuvre littéraire, scientifique ou artistique.'),
  acad('personnage', 'personnage', "Être fictif d'une œuvre littéraire quelle qu'elle soit"),
  acad('heros', 'heros', "Principal personnage d'une œuvre d'imagination"),
  acad(
    'denouement',
    'denouement',
    "Ce qui termine une pièce de théâtre, un roman, un film, en démêlant le nœud de l'action",
  ),
];
const THEATRE = [
  acad('replique', 'replique', 'partie du texte que doit prononcer un acteur dans un dialogue'),
  tlf(
    'didascalie',
    'didascalie',
    "Instructions données par un auteur dramatique aux acteurs sur la manière d'interpréter leur rôle",
  ),
  tlf(
    'indication',
    'indication',
    "[Dans une pièce de théâtre] Précisions que fournit l'auteur sur le décor, les jeux de scène",
  ),
  tlf(
    'tirade',
    'tirade',
    "Longue suite de phrases ou de vers débitée par un personnage sans qu'il soit interrompu par un de ses interlocuteurs.",
  ),
  acad(
    'aparte',
    'aparte',
    "Ce qu'un acteur dit à part soi et que les personnages en scène sont censés ne pas entendre",
  ),
  acad('scene', 'scene', 'Chacune des parties constituant un acte dans une pièce de théâtre'),
  acad('acte', 'acte', "Chacune des grandes divisions d'une pièce, d'un opéra"),
  acad('scene-lieu', 'scene', 'Partie du théâtre où les acteurs jouent devant le public'),
  acad('personnage-theatre', 'personnage', "Être fictif d'une œuvre théâtrale, incarné sur scène par un acteur"),
  acad('comedie', 'comedie', 'Œuvre théâtrale en prose ou en vers, qui a pour objet de divertir'),
];
const POESIE = [
  acad('poesie', 'poesie', 'Art du langage en vers, de ses rythmes et figures, par opposition à la prose'),
  acad('poeme', 'poeme', 'pièce en vers'),
  tlf('vers', 'vers', 'disposition unilinéaire'),
  tlf('strophe', 'strophe', "Unité structurelle du discours versifié formée d'un nombre déterminé de vers"),
  acad('rime', 'rime', "Retour d'un ou plusieurs phonèmes à la fin de deux ou plusieurs vers"),
  acad('quatrain', 'quatrain', 'Pièce de poésie ou strophe de quatre vers.'),
  acad('rimes-plates', 'rime', 'les vers qui se suivent riment deux par deux, selon le schéma AABBCC'),
  acad('rimes-croisees', 'rime', 'le premier vers rime avec le troisième, le deuxième avec le quatrième'),
  acad('rimes-embrassees', 'rime', 'deux rimes masculines sont intercalées entre deux rimes féminines, ou inversement'),
];
const FABLE = [
  acad(
    'fable',
    'fable',
    'court récit en prose ou en vers par lequel on exprime une vérité générale, le plus souvent morale, sous le voile de la fiction',
  ),
  acad('fabulistes', 'fable', "Les fables d'Ésope, de Phèdre, de La Fontaine, de Florian."),
  acad('morale', 'morale', "La morale d'un ouvrage, la leçon morale qui s'en dégage"),
  acad('moralite-place', 'moralite', 'La moralité peut être placée avant le récit'),
  acad(
    'moralite-lievre',
    'moralite',
    '« Rien ne sert de courir, il faut partir à point », dans « Le Lièvre et la Tortue »',
  ),
  acad('moralite-bouc', 'moralite', '« En toute chose il faut considérer la fin », dans « Le Renard et le Bouc »'),
];
const CONTE = [
  acad('conte', 'conte', "Court récit d'aventures imaginaires, de caractère souvent merveilleux."),
  acad('perrault', 'conte', "Contes de ma mère l'Oye, de Perrault (1697)"),
  acad('merveilleux', 'merveilleux', "intervention d'êtres ou d'éléments surnaturels"),
  acad('fee', 'fee', 'Être féminin imaginaire à qui sont attribués des pouvoirs magiques.'),
  acad('ogre', 'ogre', 'Personnage des contes et légendes, sorte de géant'),
  acad(
    'metamorphose',
    'metamorphose',
    "Changement de forme, de nature ou d'état qui, dans la légende ou les récits merveilleux, s'opère par quelque cause surnaturelle.",
  ),
  acad('fois', 'fois', 'La plupart des anciens contes commencent par : « Il était une fois »'),
];

/** Faits cités par chaque notion. */
export const DEFINITIONS_CULTURE = {
  recit: ['cl2-prog-genres', 'cl2-prog-heros', ...RECIT],
  theatre: ['cl2-prog-forme', 'cl2-prog-heros', ...THEATRE],
  poesie: ['cl2-prog-poesie', 'cl2-prog-forme', ...POESIE],
  fable: ['cl2-prog-morale', 'cl2-prog-heros', ...FABLE],
  conte: ['cl2-prog-merveilleux', 'cl2-prog-heros', ...CONTE],
} as const;

export const FAITS_CULTURE_CM2: readonly Fait[] = [...faits.values()];

export const faitCultureCm2 = (id: string): Fait => {
  const f = FAITS_CULTURE_CM2.find((x) => x.id === id);
  if (!f) throw new RangeError(`fait inconnu : ${id}`);
  return f;
};

// ───────────────────────── Sens des notions ─────────────────────────

export const SENS_CULTURE_CM2: Readonly<Record<'recit' | 'theatre' | 'poesie' | 'fable' | 'conte', Sens>> = {
  recit: {
    type: 'usage',
    text: 'Les récits de vie t’aident à t’imaginer dans de nouvelles vies.',
    source: PROGRAMME,
    citation:
      'Les récits de vie offerts par la littérature de jeunesse aident les élèves à se projeter dans des existences nouvelles',
  },
  theatre: {
    type: 'usage',
    text: 'Jouer des héros, comme sur scène, t’aide à comprendre pourquoi ils agissent.',
    source: PROGRAMME,
    citation:
      'les jeux avec ces figures (lecture à voix haute, jeu scénique, etc.) conduisent les élèves à comprendre les motivations de ces personnages',
  },
  poesie: {
    type: 'usage',
    text: 'Écouter et lire des poèmes t’aide à sentir la langue et les émotions qu’elle donne.',
    source: PROGRAMME,
    citation:
      'Par l’écoute et la lecture d’un recueil de poèmes et de textes poétiques de siècles différents, l’élève développe une posture subjective de lecteur fondée sur la sensibilité à la langue, sur l’émotion qu’elle procure',
  },
  fable: {
    type: 'savais-tu',
    text: 'La leçon d’une fable, sa moralité, peut même être placée avant le récit.',
    source: 'academie-moralite',
    citation: 'La moralité peut être placée avant le récit',
  },
  conte: {
    type: 'histoire',
    text: 'Les « Contes de ma mère l’Oye », écrits par Perrault, datent de 1697.',
    source: 'academie-conte',
    citation: "Contes de ma mère l'Oye, de Perrault (1697)",
  },
};

/** Identifiants de sources distincts des faits donnés. */
export const sourcesCultureCm2 = (ids: readonly string[]): string[] => [
  ...new Set([PROGRAMME, ...ids.map((id) => faitCultureCm2(id).source)]),
];

// ───────────────────────── Formes ─────────────────────────

/** Les deux premières bulles d'une explication : quoi faire, puis pourquoi. La réponse est ajoutée ensuite. */
export type Bulles = readonly [Rich, Rich];
export type ChoixGuide = Omit<Choix, 'preuve'> & { readonly etapes: Bulles };
export type SaisieGuidee = Omit<Saisie, 'preuve'> & { readonly etapes: Bulles };
export interface SuiteCulture {
  readonly titre: string;
  readonly ordre: readonly string[];
  readonly etapes: Bulles;
  /** Chaque élément en quelques mots, dans l'ordre juste (dernière bulle). */
  readonly resume: readonly string[];
}
/** Une paire : description, nom, et quelques mots qui la désignent (énoncé et dernière bulle). */
export type Paire = readonly [string, string, string];

/** Les cinq niveaux d'une notion. */
export interface Banque {
  /** N1 : QCM à 3 propositions. */
  readonly decouvrir: readonly ChoixGuide[];
  /** N2 : QCM à 4 propositions ou association de 3 paires. */
  readonly reconnaitre: readonly ChoixGuide[];
  readonly paires: readonly Paire[];
  /** N3 : saisie ou remise en ordre. */
  readonly ecrire: readonly SaisieGuidee[];
  readonly suites: readonly SuiteCulture[];
  /** N4 : saisie piégée ou association de 5 paires. */
  readonly pieges: readonly SaisieGuidee[];
  readonly cinq: readonly Paire[];
  /** N5 : texte long à quatre trous. */
  readonly longs: readonly TexteLong[];
}

type Faux = readonly [string, string];
const qc = (
  [titre = '', ...lignes]: string[],
  question: string,
  bon: string,
  etapes: Bulles,
  ...faux: Faux[]
): ChoixGuide => ({ titre, lignes, question, bon, faux, etapes });
const sa = (
  [titre = '', ...lignes]: string[],
  question: string,
  accepted: string[],
  etapes: Bulles,
  ...pieges: Faux[]
): SaisieGuidee => ({ titre, lignes, question, accepted, pieges, etapes });
const suite = (titre: string, ordre: string[], etapes: Bulles, resume: string[]): SuiteCulture => ({
  titre,
  ordre,
  etapes,
  resume,
});
const trou = (etiquette: string, bon: string, faux: readonly [string, string], preuve: string): Trou => ({
  etiquette,
  bon,
  faux,
  preuve,
});
const long = (titre: string, lignes: string[], ...trous: Trou[]): TexteLong => ({ titre, lignes, trous });

// ───────────────────────── 1. Récit, personnage, narrateur ─────────────────────────

const BANQUE_RECIT: Banque = {
  decouvrir: [
    qc(
      ['La barque', 'Un matin, Zélie détacha la barque.', 'Le courant l’emporta loin du village.'],
      'Qui est le personnage de ce récit ?',
      'Zélie',
      [
        'Cherche qui fait une action dans le texte.',
        'Regarde « Zélie détacha la barque » : Zélie agit, c’est le personnage.',
      ],
      ['La barque', 'La barque est un objet : elle ne décide rien.'],
      ['Le village', 'Le village est un lieu, pas un personnage.'],
    ),
    qc(
      ['Le robot', 'Bip le robot ouvrit les yeux.', 'Il partit chercher son ami dans la ville.'],
      'Qui est le héros de ce récit ?',
      'Bip',
      [
        'Cherche qui l’histoire suit du début à la fin.',
        'Remarque que tout parle de Bip : c’est le héros, le personnage principal.',
      ],
      ['La ville', 'La ville est le lieu de l’histoire.'],
      ['L’ami', 'L’ami est cherché, mais l’histoire suit un autre personnage.'],
    ),
    qc(
      ['La clé', 'Je trouvai une clé sous la mousse.', 'Je la glissai dans ma poche.'],
      'Comment le narrateur raconte-t-il ?',
      'Avec « je »',
      ['Repère le petit mot placé devant les verbes.', 'Lis « Je trouvai » : le narrateur raconte avec « je ».'],
      ['Avec « il »', 'Relis le premier mot : ce n’est pas « il ».'],
      ['Avec « tu »', 'Personne ne s’adresse à « tu » dans ce texte.'],
    ),
    qc(
      [
        'La couverture',
        'Sur la couverture du livre, on lit :',
        '« Le Phare endormi, une histoire écrite par Rosa Brun. »',
      ],
      'Qui est Rosa Brun ?',
      'L’autrice du livre',
      [
        'Cherche ce que Rosa Brun a fait pour ce livre.',
        'Lis « écrite par Rosa Brun » : écrire un livre, c’est être autrice.',
      ],
      ['Un personnage', 'Rien ne dit qu’elle agit dans l’histoire.'],
      ['Le titre du livre', 'Le titre est « Le Phare endormi ».'],
    ),
    qc(
      ['La forêt', 'Noé marchait dans la forêt.', 'Il entendit un hibou et se cacha.'],
      'Qu’est-ce que ce texte ?',
      'Un récit',
      [
        'Demande-toi si le texte raconte, liste ou explique une recette.',
        'Remarque que Noé marche, entend et se cache : le texte raconte.',
      ],
      ['Une liste de courses', 'Une liste ne raconte pas d’événements.'],
      ['Une recette', 'Une recette explique comment préparer un plat.'],
    ),
  ],
  reconnaitre: [
    qc(
      ['Le grenier', 'Marius monta au grenier.', 'Il ouvrit un vieux coffre et resta muet.'],
      'Qui raconte cette histoire ?',
      'Un narrateur qui n’est pas dans l’histoire',
      ['Cherche un « je » dans le texte.', 'Remarque « Marius » et « Il » : le narrateur reste hors de l’histoire.'],
      ['Marius, qui dit « je »', 'Marius ne dit jamais « je » ici.'],
      ['Le coffre', 'Un objet muet ne raconte rien dans ce texte.'],
      ['Un narrateur qui parle à Marius avec « tu »', 'Le mot « tu » n’apparaît pas.'],
    ),
    qc(
      ['La course', 'Ma sœur Lison courait devant.', 'Moi, je soufflais comme un vieux moteur.'],
      'Qui raconte cette histoire ?',
      'Un personnage de l’histoire',
      ['Cherche qui dit « je » dans le texte.', 'Lis « Moi, je soufflais » : le narrateur participe à la course.'],
      ['Lison', 'Lison est désignée par « Ma sœur » : un autre parle d’elle.'],
      ['Un narrateur absent de l’histoire', 'Le narrateur dit « Moi, je » : il est dans l’histoire.'],
      ['Le moteur', 'Le moteur sert seulement de comparaison.'],
    ),
    qc(
      [
        'La fin',
        'Le trésor était perdu depuis des jours.',
        'Enfin, Maya le retrouva sous le pont.',
        'Toute l’équipe rentra, ravie.',
      ],
      'Comment s’appelle ce qui termine ce récit ?',
      'Le dénouement',
      [
        'Regarde ce qui arrive au trésor à la fin.',
        'Retiens que le dénouement règle le problème : Maya retrouve le trésor.',
      ],
      ['Le titre', 'Un titre annonce l’histoire, au début.'],
      ['Le tout début', 'Au début, le trésor n’est pas encore retrouvé.'],
      ['La liste des personnages', 'Ces phrases racontent, elles ne dressent pas de liste.'],
    ),
    qc(
      ['Le dragon', 'Dans ce roman, Olga Pierre invente un dragon timide.', 'Ce dragon, Brume, a peur des chandelles.'],
      'Qui est Brume ?',
      'Un personnage',
      ['Cherche qui est Brume dans le roman.', 'Remarque que Brume est un dragon inventé : un personnage.'],
      ['L’autrice', 'L’autrice est Olga Pierre.'],
      ['Le lecteur', 'Le lecteur lit le livre : il n’y est pas inventé.'],
      ['Le titre du roman', 'Aucun titre n’est donné ici.'],
    ),
  ],
  paires: [
    ['la personne qui écrit le livre', 'l’auteur', 'écrit'],
    ['celui qui raconte l’histoire', 'le narrateur', 'raconte'],
    ['un être inventé qui agit', 'le personnage', 'agit'],
    ['le personnage principal', 'le héros', 'principal'],
    ['ce qui termine l’histoire', 'le dénouement', 'termine'],
    ['la narration d’un événement', 'le récit', 'événement'],
  ],
  ecrire: [
    sa(
      ['La lettre', 'Sur la plage, je vis une bouteille.', 'Je tirai le bouchon avec les dents.'],
      'Quel petit mot montre que le narrateur est dans l’histoire ?',
      ['je'],
      ['Cherche le petit mot devant « vis » et « tirai ».', 'Retiens que « je » montre un narrateur dans l’histoire.'],
      ['la', '« la » désigne une plage : cherche qui agit.'],
      ['il', 'Le texte n’emploie pas « il ».'],
    ),
    sa(
      ['Le métier', 'Camille imagine une histoire de pirates.', 'Elle l’écrit et la signe.'],
      'Camille a composé cette histoire. Comment l’appelle-t-on ? (un mot qui commence par « a »)',
      ['autrice', 'auteur', 'auteure', 'l’autrice', 'son autrice', 'son auteur'],
      [
        'Regarde ce que fait Camille : elle écrit et signe.',
        'Rappelle-toi que la personne qui écrit s’appelle l’autrice ou l’auteur.',
      ],
      ['narratrice', 'Le narrateur raconte dans le texte. Ici, on parle de la personne qui écrit.'],
      ['héroïne', 'L’héroïne est un personnage inventé.'],
    ),
    sa(
      ['L’exploit', 'Tout le roman suit Aïcha.', 'C’est elle qui sauve le village, du premier au dernier chapitre.'],
      'Aïcha est le personnage principal. Quel autre nom lui donne-t-on ? (il commence par « h »)',
      ['héroïne', 'l’héroïne', 'une héroïne', 'héros'],
      ['Lis « Tout le roman suit Aïcha ».', 'Retiens que le personnage principal s’appelle aussi le héros.'],
      ['narratrice', 'Rien ne dit qu’Aïcha raconte.'],
      ['autrice', 'L’autrice écrit le livre. Aïcha est inventée.'],
    ),
    sa(
      [
        'La voix',
        'Une voix te raconte l’histoire d’un chat perdu.',
        'Elle te dit ce qu’il fait, puis ce qu’il ressent.',
      ],
      'Dans un récit, comment s’appelle celui qui raconte ? (un mot qui commence par « n »)',
      ['le narrateur', 'narrateur', 'la narratrice', 'narratrice', 'un narrateur'],
      ['Repère le rôle de la voix : raconter.', 'Souviens-toi : « narrer » veut dire raconter.'],
      ['l’auteur', 'L’auteur écrit le livre. La voix qui raconte porte un autre nom.'],
      ['le héros', 'Le héros est le chat : il vit l’aventure.'],
    ),
    sa(
      [
        'La grotte',
        'Pia et son chien entrent dans la grotte.',
        'La lampe s’éteint.',
        'Ils trouvent la sortie à tâtons.',
      ],
      'Ce texte raconte des événements. Quel est son nom ? (un mot qui commence par « r »)',
      ['récit', 'un récit', 'histoire', 'une histoire', 'texte narratif', 'un texte narratif'],
      [
        'Repère les actions : ils entrent, puis trouvent la sortie.',
        'Retiens qu’un texte qui raconte des événements est un récit.',
      ],
      ['poème', 'Le texte n’est pas écrit pour ses vers ou ses rimes : il raconte.'],
      ['dialogue', 'Personne ne parle dans ces phrases.'],
    ),
  ],
  suites: [
    suite(
      'Le cerf-volant',
      [
        'Un jour de vent, Nino sort son cerf-volant.',
        'Soudain, la ficelle casse.',
        'Alors, Nino court après le cerf-volant jusqu’au verger.',
        'Enfin, il le décroche d’un pommier.',
      ],
      [
        'Cherche les mots de temps au début des phrases.',
        'Range « Un jour », puis « Soudain », « Alors » et « Enfin ».',
      ],
      ['jour de vent', 'ficelle cassée', 'course au verger', 'cerf-volant décroché'],
    ),
    suite(
      'Le phare',
      [
        'Depuis toujours, le phare guide les bateaux.',
        'Mais une nuit, sa lampe s’éteint.',
        'Aussitôt, la gardienne grimpe l’escalier.',
        'Elle change l’ampoule et la lumière revient.',
      ],
      ['Commence par la phrase « Depuis toujours ».', 'Place la panne ensuite, puis la montée et la réparation.'],
      ['le phare guide', 'lampe éteinte', 'la gardienne monte', 'lumière revenue'],
    ),
    suite(
      'La graine',
      [
        'Au printemps, Ilyes plante une graine.',
        'Quelques jours plus tard, une pousse sort de terre.',
        'En été, la pousse devient un grand tournesol.',
        'À l’automne, Ilyes récolte les graines de la fleur.',
      ],
      [
        'Repère les saisons : printemps, été, puis automne.',
        'Place « Quelques jours plus tard » juste après le printemps.',
      ],
      ['graine plantée', 'pousse', 'tournesol', 'récolte'],
    ),
  ],
  pieges: [
    sa(
      [
        'Le journal',
        '« Je m’appelle Biscotte et je ronge les chaussons. »',
        'Ce livre a été écrit par Hélène Vasseur.',
      ],
      'Qui est le narrateur de ce livre ?',
      ['Biscotte'],
      [
        'Cherche qui dit « je » dans le texte.',
        'Remarque « Je m’appelle Biscotte » : Biscotte raconte, Hélène Vasseur écrit.',
      ],
      ['Hélène Vasseur', 'Elle est l’autrice : elle écrit, mais le « je » qui raconte est un autre.'],
      ['Hélène', 'Hélène écrit le livre. Cherche qui dit « je ».'],
    ),
    sa(
      [
        'Le sauvetage',
        'Je regardais Bastien grimper à l’arbre.',
        'C’est lui, le héros : il a sauvé le chaton, pas moi.',
      ],
      'Qui le narrateur appelle-t-il « le héros » ?',
      ['Bastien'],
      ['Lis la phrase « C’est lui, le héros ».', 'Cherche qui est « lui » : Bastien, qui a sauvé le chaton.'],
      ['le narrateur', 'Le narrateur dit « pas moi ».'],
      ['le chaton', 'Le chaton est sauvé : il n’est pas appelé héros.'],
    ),
    sa(
      ['Le témoin', 'La reine ferma les volets.', 'Elle ne voulait voir personne.', 'Dehors, le peuple attendait.'],
      'Ce narrateur est-il « dans » l’histoire ou « hors » de l’histoire ? (dans ou hors)',
      ['hors', 'hors de l’histoire', 'dehors', 'en dehors', 'en dehors de l’histoire'],
      [
        'Cherche un « je » ou un « nous » dans le texte.',
        'Remarque « La reine » et « Elle » : le narrateur reste hors de l’histoire.',
      ],
      ['dans', 'Cherche un « je » ou un « nous » : il n’y en a pas.'],
      ['dans l’histoire', 'Le narrateur ne participe à aucune action.'],
    ),
    sa(
      [
        'La visite',
        'Dans le récit, Mamie Rose dit : « Je pars. »',
        'Le narrateur ajoute : elle prit son parapluie et sortit.',
      ],
      'À quelle personne le narrateur raconte-t-il la fin : la première ou la troisième ?',
      ['troisième', 'la troisième', 'la troisième personne', 'troisième personne', '3e', '3e personne'],
      [
        'Mets de côté les paroles de Mamie Rose, entre guillemets.',
        'Regarde « elle prit » : « elle » marque la troisième personne.',
      ],
      ['première', 'Le « Je » appartient aux paroles du personnage, pas au narrateur.'],
      ['la première', 'Regarde le verbe après les paroles : qui est le sujet ?'],
    ),
  ],
  cinq: [
    ['la personne qui écrit le livre', 'l’auteur', 'écrit'],
    ['la voix qui dit l’histoire', 'le narrateur', 'voix'],
    ['un être inventé qui agit', 'le personnage', 'agit'],
    ['le personnage principal', 'le héros', 'principal'],
    ['ce qui termine l’histoire', 'le dénouement', 'termine'],
    ['raconter avec « je »', 'la première personne', 'je'],
    ['raconter avec « il » ou « elle »', 'la troisième personne', 'il ou elle'],
  ],
  longs: [
    long(
      'La traversée',
      [
        'Roman écrit par Julie Mercier.',
        'Je m’appelle Timéo et je déteste l’eau.',
        'Pourtant, ce matin-là, mon chien tomba dans le canal.',
        'Je sautai sans réfléchir.',
        'Le soir, nous séchions tous les deux près du poêle.',
      ],
      trou(
        'L’autrice est',
        'Julie Mercier',
        ['Timéo', 'le chien'],
        'Lis la première ligne : Julie Mercier a écrit le roman.',
      ),
      trou('Le narrateur est', 'Timéo', ['Julie Mercier', 'le chien'], 'Cherche qui dit « je » : c’est Timéo.'),
      trou(
        'Il raconte à la',
        'première personne',
        ['deuxième personne', 'troisième personne'],
        'Remarque qu’il dit « je » : c’est la première personne.',
      ),
      trou(
        'Le dénouement est',
        'le soir au sec près du poêle',
        ['la chute dans le canal', 'la présentation de Timéo'],
        'Regarde la dernière ligne, qui termine l’histoire.',
      ),
    ),
    long(
      'La boulangère',
      [
        'Conte écrit par Paul Aubert.',
        'Il était une fois une boulangère nommée Ondine.',
        'Une nuit, son four refusa de chauffer.',
        'Ondine chercha du bois dans toute la vallée.',
        'Au matin, le pain doré embaumait le village.',
      ],
      trou('Le personnage principal est', 'Ondine', ['Paul Aubert', 'le four'], 'Remarque que l’histoire suit Ondine.'),
      trou(
        'Paul Aubert est',
        'l’auteur',
        ['le héros', 'le village'],
        'Lis la première ligne : Paul Aubert a écrit le conte.',
      ),
      trou(
        'Le narrateur raconte à la',
        'troisième personne',
        ['première personne', 'deuxième personne'],
        'Cherche un « je » : il n’y en a pas.',
      ),
      trou(
        'Le problème de départ est',
        'le four qui ne chauffe pas',
        ['le pain doré', 'la vallée trop petite'],
        'Repère le problème : le four refuse de chauffer.',
      ),
    ),
  ],
};

// ───────────────────────── 2. Théâtre ─────────────────────────

const BANQUE_THEATRE: Banque = {
  decouvrir: [
    qc(
      ['Au parc', 'LOU. — Tu viens jouer ?', 'SAM (en bâillant). — J’arrive.'],
      'Que signifie « (en bâillant) » ?',
      'Une didascalie : elle dit comment jouer',
      ['Regarde les mots entre parenthèses.', 'Retiens que la didascalie dit comment jouer : ici, bâiller.'],
      ['Une réplique de Lou', 'Lou dit « Tu viens jouer ? ».'],
      ['Le titre de la pièce', 'Un titre ne se glisse pas devant une réplique.'],
    ),
    qc(
      ['La cuisine', 'MAX. — Qui a mangé la tarte ?', 'NINA. — Pas moi !'],
      'Que lis-tu après « NINA. — » ?',
      'Une réplique',
      ['Lis ce qui suit le nom « NINA ».', 'Retiens que les paroles dites par un personnage forment une réplique.'],
      ['Une didascalie', 'La didascalie n’est pas prononcée : « Pas moi ! » l’est.'],
      ['Le nom d’un lieu', '« Pas moi ! » n’est pas un lieu.'],
    ),
    qc(
      ['La porte', 'LE GARDE. — Halte !', 'LE VOYAGEUR. — Je viens en ami.'],
      'À quoi servent les noms en majuscules ?',
      'Ils disent quel personnage parle',
      [
        'Regarde où sont placés les noms en majuscules.',
        'Remarque que chaque nom vient avant des paroles : il dit qui parle.',
      ],
      ['Ils sont criés par les acteurs', 'Les noms ne sont pas prononcés.'],
      ['Ils annoncent la fin', 'Ils ouvrent chaque prise de parole.'],
    ),
    qc(
      ['Le marché', '(La scène se passe sur une place. Il pleut.)', 'ROSE. — Quel temps !'],
      'Que donne la première ligne ?',
      'Des indications sur le décor',
      ['Lis la ligne entre parenthèses.', 'Remarque la place et la pluie : elle décrit le décor.'],
      ['La réplique de Rose', 'La réplique de Rose est « Quel temps ! ».'],
      ['Une rime', 'Aucun vers ne répond à un autre.'],
    ),
    qc(
      ['Le bus', 'INÈS. — Il est parti !', 'HUGO. — Courons !'],
      'De quel genre est ce texte ?',
      'Du théâtre',
      ['Observe la mise en page des deux lignes.', 'Remarque un nom avant chaque phrase : c’est la forme du théâtre.'],
      ['Un poème', 'Le texte n’est pas écrit en vers.'],
      ['Un documentaire', 'Il ne donne pas d’informations sur le réel.'],
    ),
  ],
  reconnaitre: [
    qc(
      ['Le coffre', 'PIRATE (à voix basse, au public). — Il ne sait pas que la clé est dans ma botte !'],
      'Comment appelle-t-on ces paroles que les autres personnages n’entendent pas ?',
      'Un aparté',
      [
        'Lis la parenthèse « à voix basse, au public ».',
        'Retiens que des paroles cachées aux autres personnages forment un aparté.',
      ],
      ['Une didascalie', 'La didascalie est la parenthèse, pas la phrase prononcée.'],
      ['Un titre', 'Un titre nomme la pièce.'],
      ['Une strophe', 'La strophe appartient à la poésie.'],
    ),
    qc(
      [
        'Le discours',
        'LE MAIRE. — Chers amis, notre fontaine est sèche. J’ai cherché partout, interrogé les anciens, creusé le jardin.',
        'Et ce matin, enfin, j’ai une idée. Écoutez-moi jusqu’au bout.',
      ],
      'Cette longue prise de parole, sans interruption, s’appelle…',
      'Une tirade',
      ['Compte les personnages qui parlent : un seul.', 'Retiens qu’une longue réplique sans coupure est une tirade.'],
      ['Un aparté', 'Le maire parle à tous : ce n’est pas caché.'],
      ['Une didascalie', 'La didascalie n’est pas dite par le personnage.'],
      ['Une rime', 'La rime est un son répété en fin de vers.'],
    ),
    qc(
      ['Les parties', 'ACTE I', 'Scène 1', 'Scène 2', 'ACTE II'],
      'Quelle partie est la plus grande ?',
      'L’acte',
      ['Observe les titres rangés sous « ACTE I ».', 'Remarque que l’acte contient les scènes : il est plus grand.'],
      ['La scène', 'Les scènes sont rangées à l’intérieur d’un acte.'],
      ['La réplique', 'Une réplique est seulement une prise de parole.'],
      ['La didascalie', 'La didascalie donne une indication de jeu.'],
    ),
    qc(
      ['La lettre', 'JULES (déchirant l’enveloppe). — Enfin !'],
      'Quel mot Jules doit-il prononcer ?',
      'Enfin !',
      [
        'Sépare le nom, la parenthèse et les paroles.',
        'Écarte le nom et la didascalie : seules les paroles sont dites.',
      ],
      ['Déchirant l’enveloppe', 'C’est une didascalie : on la joue, on ne la dit pas.'],
      ['Jules', 'Le nom indique qui parle : il n’est pas dit.'],
      ['Tout, du début à la fin', 'Le nom et la parenthèse ne se prononcent pas.'],
    ),
  ],
  paires: [
    ['les paroles dites par un acteur', 'la réplique', 'paroles'],
    ['une indication de jeu non prononcée', 'la didascalie', 'jeu'],
    ['une longue prise de parole sans interruption', 'la tirade', 'longue prise'],
    ['des mots que les autres ne sont pas censés entendre', 'l’aparté', 'mots cachés'],
    ['une grande division de la pièce', 'l’acte', 'grande division'],
    ['l’endroit où jouent les acteurs', 'la scène', 'endroit'],
  ],
  ecrire: [
    sa(
      ['La nuit', 'MILA (tremblant). — Il y a quelqu’un ?'],
      'Quel mot de ce texte est une didascalie ?',
      ['tremblant', '(tremblant)'],
      ['Cherche le mot entre parenthèses.', 'Retiens que ce mot dit comment jouer : on ne le prononce pas.'],
      ['Mila', 'C’est le nom du personnage qui parle.'],
      ['quelqu’un', 'Ce mot est prononcé : il fait partie de la réplique.'],
    ),
    sa(
      ['Le goûter', 'PAUL. — J’ai faim.', 'ZOÉ. — Déjà ?', 'PAUL. — Toujours !'],
      'Combien de répliques lis-tu ? (en chiffres ou en lettres)',
      ['3', 'trois'],
      ['Compte chaque ligne qui commence par un nom.', 'Compte Paul, puis Zoé, puis encore Paul.'],
      ['2', 'Il y a deux personnages, mais Paul parle deux fois.'],
      ['deux', 'Compte les prises de parole, pas les personnages.'],
    ),
    sa(
      ['Les mots du jeu', 'LÉON (en chuchotant). — Cache-toi !'],
      'Comment appelle-t-on l’indication « (en chuchotant) » ?',
      ['didascalie', 'la didascalie', 'une didascalie', 'indication scénique', 'une indication scénique'],
      ['Regarde la parenthèse : on ne la dit pas.', 'Retiens que cette indication de jeu s’appelle une didascalie.'],
      ['réplique', 'La réplique, c’est « Cache-toi ! ».'],
      ['aparté', 'Un aparté est une parole dite : ici, c’est une indication.'],
    ),
    sa(
      ['La réponse', 'LA REINE. — Où est mon chapeau ?', 'LE VALET. — Sur votre tête, Madame.'],
      'La phrase « Sur votre tête, Madame » est une… (un mot)',
      ['réplique', 'une réplique', 'la réplique'],
      ['Cherche qui prononce cette phrase.', 'Retiens que les paroles dites par un personnage forment une réplique.'],
      ['didascalie', 'Cette phrase est dite sur scène : ce n’est pas une indication.'],
      ['rime', 'La rime est un son en fin de vers.'],
    ),
    sa(
      ['Qui parle ?', 'LE CHAT. — Ouvre la porte.', 'LA SOURIS. — Jamais de la vie !'],
      'Quel personnage dit « Jamais de la vie » ?',
      ['la souris', 'souris'],
      ['Cherche la ligne « Jamais de la vie ».', 'Regarde le nom placé juste avant : il dit qui parle.'],
      ['le chat', 'Le chat demande d’ouvrir la porte.'],
      ['le narrateur', 'Ici, chaque personnage parle lui-même.'],
    ),
    sa(
      ['Le découpage', 'ACTE II', 'Il est découpé en trois petites parties.'],
      'Comment appelle-t-on les trois parties de cet acte ? (un mot qui commence par « s »)',
      ['scènes', 'des scènes', 'les scènes', 'scène'],
      [
        'Lis la phrase sous « ACTE II » : cet acte a trois petites parties.',
        'Retiens qu’un acte est découpé en scènes.',
      ],
      ['actes', 'L’acte est la grande partie qui contient les trois autres.'],
      ['répliques', 'Une réplique est une prise de parole.'],
    ),
  ],
  suites: [],
  pieges: [
    sa(
      ['La farce', 'NOAH. — Je ne dirai rien.', '(Il sort en sifflant.)', 'EVA. — Quel menteur !'],
      'Combien de répliques lis-tu ? (en chiffres ou en lettres)',
      ['2', 'deux'],
      ['Compte les lignes qui commencent par un nom.', 'Écarte la ligne entre parenthèses : c’est une didascalie.'],
      ['3', 'La ligne entre parenthèses n’est pas dite : ne la compte pas.'],
      ['trois', 'Une didascalie n’est pas une réplique.'],
    ),
    sa(
      ['La surprise', 'ALBA (à part). — S’il savait ce qu’il y a dans ce sac !', 'TOM. — Tu disais ?'],
      'La première réplique est cachée à Tom. C’est un… (un mot)',
      ['aparté', 'un aparté'],
      ['Lis la parenthèse « à part ».', 'Retiens qu’une parole cachée aux autres est un aparté.'],
      ['didascalie', '« (à part) » en est une, mais on demande le nom de la parole cachée.'],
      ['tirade', 'La phrase est courte : une tirade est longue.'],
    ),
    sa(
      ['Les divisions', 'Une pièce comporte deux grandes parties.', 'Chacune est découpée en plusieurs scènes.'],
      'Comment s’appelle une grande partie ?',
      ['acte', 'un acte', 'l’acte'],
      ['Cherche la grande partie qui contient des scènes.', 'Retiens que les scènes sont rangées dans un acte.'],
      ['chapitre', 'Le chapitre découpe un roman, pas une pièce.'],
      ['strophe', 'La strophe découpe un poème.'],
    ),
    sa(
      [
        'Le long récit du berger',
        'LE BERGER (à son maître). — Je marchais depuis l’aube, mes brebis suivaient, le brouillard montait.',
        'Soudain, plus rien ! Ni chien, ni cloche. J’ai appelé, couru, pleuré presque.',
      ],
      'Le berger parle longtemps sans être coupé. Quel est le nom de cette prise de parole ?',
      ['tirade', 'une tirade', 'la tirade'],
      [
        'Remarque que le berger parle longtemps, sans coupure.',
        'Retiens qu’une longue réplique sans interruption est une tirade.',
      ],
      ['aparté', 'Rien ne dit que les autres n’entendent pas.'],
      ['monologue', 'Dans un monologue, un personnage se parle à lui-même. Ici, le berger parle à son maître.'],
      ['didascalie', 'Ces phrases sont dites par le berger.'],
    ),
  ],
  cinq: [
    ['les paroles dites par un acteur', 'la réplique', 'paroles'],
    ['une indication de jeu non prononcée', 'la didascalie', 'jeu'],
    ['une longue prise de parole sans interruption', 'la tirade', 'longue prise'],
    ['des mots que les autres ne sont pas censés entendre', 'l’aparté', 'mots cachés'],
    ['une grande division de la pièce', 'l’acte', 'grande division'],
    ['une partie d’un acte', 'la scène', 'partie'],
    ['une pièce faite pour divertir', 'la comédie', 'divertir'],
  ],
  longs: [
    long(
      'Le gâteau disparu',
      [
        'ACTE I, scène 1',
        '(Une cuisine. Une assiette vide sur la table.)',
        'MAMAN. — Qui a pris le gâteau ?',
        'LILI (cachant ses mains). — Pas moi.',
        'MAMAN. — Montre-moi tes doigts !',
      ],
      trou(
        'La ligne entre parenthèses sur la cuisine est',
        'une didascalie',
        ['une réplique', 'un titre'],
        'Lis la parenthèse sur la cuisine : elle décrit le décor.',
      ),
      trou('Le nombre de répliques est', 'trois', ['deux', 'cinq'], 'Compte les paroles : Maman, Lili, puis Maman.'),
      trou(
        'Lili doit',
        'cacher ses mains',
        ['dire « cachant ses mains »', 'quitter la scène'],
        'Lis « cachant ses mains » : c’est un geste à faire.',
      ),
      trou(
        'Le texte est',
        'une pièce de théâtre',
        ['un poème', 'un documentaire'],
        'Observe les noms avant les paroles : c’est du théâtre.',
      ),
    ),
    long(
      'Le dragon enrhumé',
      [
        'Scène 2',
        'CHEVALIER (brandissant son épée). — Sors de là, monstre !',
        'DRAGON. — Atchoum !',
        'CHEVALIER (à part). — Il est malade, je suis sauvé.',
        '(Le dragon se mouche bruyamment.)',
      ],
      trou(
        '« brandissant son épée » est',
        'une didascalie',
        ['une réplique', 'une tirade'],
        'Regarde les parenthèses : « brandissant son épée » guide le jeu.',
      ),
      trou(
        '« Il est malade, je suis sauvé » est',
        'un aparté',
        ['un titre', 'une tirade'],
        'Lis « à part » : le dragon est censé ne pas entendre.',
      ),
      trou(
        'Celui qui dit « Atchoum » est',
        'le dragon',
        ['le chevalier', 'le narrateur'],
        'Regarde le nom placé avant « Atchoum ».',
      ),
      trou(
        'La dernière ligne est',
        'jouée sans être dite',
        ['criée par le chevalier', 'dite par le dragon'],
        'Observe la dernière ligne entre parenthèses : on la joue.',
      ),
    ),
  ],
};

// ───────────────────────── 3. Poésie ─────────────────────────

const BANQUE_POESIE: Banque = {
  decouvrir: [
    qc(
      ['Le matin', 'Le soleil sur le chemin', 'Réveille tout le jardin.'],
      'Comment appelle-t-on chacune de ces deux lignes ?',
      'Un vers',
      ['Regarde chaque ligne du poème.', 'Retiens qu’une ligne de poème s’appelle un vers.'],
      ['Une strophe', 'La strophe regroupe plusieurs vers.'],
      ['Une réplique', 'La réplique appartient au théâtre.'],
    ),
    qc(
      ['La lune', 'Dans le ciel monte la lune,', 'Ronde et douce comme une prune.'],
      'Quels mots riment ?',
      '« lune » et « prune »',
      ['Écoute les derniers mots des deux vers.', 'Remarque « lune » et « prune » : le même son « une » revient.'],
      ['« ciel » et « douce »', 'Ces mots ne finissent pas par le même son.'],
      ['« monte » et « ronde »', 'La rime se trouve à la fin des vers.'],
    ),
    qc(
      ['Deux groupes', 'Le vent chante', 'Dans la plaine.', '* * *', 'L’eau dormante', 'Se promène.'],
      'La ligne « * * * » marque un blanc. Il sépare deux…',
      'strophes',
      ['Regarde les deux groupes séparés par un blanc.', 'Retiens qu’un groupe de vers s’appelle une strophe.'],
      ['rimes', 'La rime est un son, pas un groupe de lignes.'],
      ['didascalies', 'La didascalie appartient au théâtre.'],
    ),
    qc(
      ['La forme', 'Petit nuage blanc,', 'Où vas-tu en courant ?'],
      'Qu’est-ce qui montre que c’est un poème ?',
      'Il est écrit en vers qui riment',
      ['Écoute la fin de chaque ligne.', 'Remarque « blanc » et « courant » : ces vers riment, c’est un poème.'],
      ['Il donne des chiffres', 'Aucun nombre dans ces lignes.'],
      ['Des noms précèdent les paroles', 'C’est la forme du théâtre.'],
    ),
    qc(
      ['Le son', 'Au bord de l’eau, un bateau', 'Attend le chant d’un oiseau.'],
      'Quel son revient à la fin des deux vers ?',
      '« o »',
      [
        'Écoute les derniers mots : « bateau » et « oiseau ».',
        'Remarque que les deux mots finissent par le son « o ».',
      ],
      ['« an »', '« chant » est au milieu du vers.'],
      ['« a »', 'Écoute les derniers mots : « bateau », « oiseau ».'],
    ),
  ],
  reconnaitre: [
    qc(
      [
        'La pluie',
        'La pluie tombe sur le toit,',
        'Elle tapote sans un bruit,',
        'Je l’écoute près de toi,',
        'Blotti au fond de mon lit.',
      ],
      'Comment appelle-t-on une strophe de quatre vers, comme celle-ci ?',
      'Un quatrain',
      ['Compte les lignes de la strophe.', 'Retiens qu’une strophe de quatre vers est un quatrain.'],
      ['Une rime', 'La rime est un son qui revient.'],
      ['Une réplique', 'La réplique appartient au théâtre.'],
      ['Un acte', 'L’acte divise une pièce de théâtre.'],
    ),
    qc(
      ['La chasse aux rimes', 'Le renard sort le soir,', 'Il se glisse dans le …'],
      'Quel mot fait rimer les deux vers ?',
      'noir',
      ['Écoute la fin du premier vers : « soir ».', 'Cherche le mot qui finit pareil : « noir ».'],
      ['pré', '« pré » ne finit pas comme « soir ».'],
      ['buisson', '« buisson » finit par le son « on ».'],
      ['jardin', '« jardin » finit par le son « in ».'],
    ),
    qc(
      ['La fleur', 'J’ai cueilli une fleur', 'Que je porte sur mon …'],
      'Quel mot fait rimer les deux vers ?',
      'cœur',
      ['Écoute la fin du premier vers : « fleur ».', 'Cherche le mot qui finit pareil : « cœur ».'],
      ['sac', '« sac » ne finit pas comme « fleur ».'],
      ['chapeau', '« chapeau » finit par le son « o ».'],
      ['vélo', '« vélo » finit par le son « o ».'],
    ),
    qc(
      ['La strophe', 'Le feu danse', 'En cadence,', 'La nuit brune', 'Boit la lune.'],
      'Combien de vers compte cette strophe ?',
      'Quatre',
      ['Compte les lignes une par une.', 'Retiens que chaque ligne est un vers.'],
      ['Deux', 'Deux est le nombre de sons qui riment.'],
      ['Un', 'Chaque ligne est un vers.'],
      ['Huit', 'Compte les lignes, pas les mots.'],
    ),
  ],
  paires: [
    ['une ligne d’un poème', 'un vers', 'ligne'],
    ['un groupe de vers', 'une strophe', 'groupe'],
    ['le même son à la fin de plusieurs vers', 'une rime', 'son'],
    ['une strophe de quatre vers', 'un quatrain', 'quatre vers'],
    ['un texte en vers', 'un poème', 'texte'],
    ['l’art du langage en vers', 'la poésie', 'art'],
  ],
  ecrire: [
    sa(
      ['L’étoile', 'Une étoile dans la nuit', 'Brille au-dessus de la pluie.'],
      'Avec quel mot « nuit » rime-t-il ?',
      ['pluie', 'la pluie'],
      ['Écoute la fin du premier vers : « nuit ».', 'Compare avec la fin du second vers : « pluie ».'],
      ['étoile', '« étoile » ne finit pas comme « nuit ».'],
      ['brille', '« brille » est au début du second vers.'],
    ),
    sa(
      ['Le nom du groupe', 'Un poète saute une ligne', 'entre deux groupes de vers.'],
      'Comment s’appelle un groupe de vers ?',
      ['strophe', 'une strophe', 'la strophe'],
      ['Pense aux groupes de vers séparés par un blanc.', 'Retiens que chaque groupe de vers porte le nom de strophe.'],
      ['paragraphe', 'Le paragraphe découpe un texte en prose.'],
      ['rime', 'La rime est un son, pas un groupe.'],
    ),
    sa(
      ['La ligne', 'Dans un poème, le poète choisit', 'où chaque ligne s’arrête.'],
      'Comment s’appelle une ligne d’un poème ?',
      ['vers', 'un vers', 'le vers'],
      ['Pense à une ligne qui s’arrête dans un poème.', 'Retiens que cette ligne s’appelle un vers.'],
      ['phrase', 'Une phrase peut courir sur plusieurs lignes d’un poème.'],
      ['strophe', 'La strophe contient plusieurs de ces lignes.'],
    ),
    sa(
      ['Le son commun', 'Le chat guette sur le mur', 'Il attend un fruit bien …'],
      'Écris le mot qui complète la rime : « mûr » ou « sucré » ?',
      ['mûr', 'mur'],
      ['Écoute la fin du premier vers : « mur ».', 'Cherche le mot proposé qui finit pareil.'],
      ['sucré', '« sucré » finit par le son « é ».'],
      ['fruit', '« fruit » ne finit pas comme « mur ».'],
    ),
    sa(
      ['Le son répété', 'Les vers finissent par « matin » puis « jardin ».'],
      'Ce son répété à la fin des vers s’appelle une… (un mot)',
      ['rime', 'une rime', 'la rime'],
      ['Écoute la fin de « matin » et de « jardin ».', 'Retiens qu’un son répété en fin de vers est une rime.'],
      ['strophe', 'La strophe est un groupe de vers.'],
      ['réplique', 'La réplique appartient au théâtre.'],
    ),
    sa(
      [
        'Quatre lignes',
        'La neige tombe sans bruit',
        'Sur le toit de la maison,',
        'Elle brille dans la nuit',
        'Et recouvre le gazon.',
      ],
      'Quel nom précis porte cette strophe de quatre vers ? (un mot)',
      ['quatrain', 'un quatrain', 'le quatrain'],
      ['Compte les vers de la strophe : il y en a quatre.', 'Cherche le nom qui commence comme « quatre ».'],
      ['strophe', 'C’est bien une strophe. Cherche son nom précis quand elle a quatre vers.'],
      ['rime', 'La rime est un son répété en fin de vers.'],
    ),
  ],
  suites: [],
  pieges: [
    sa(
      [
        'Au bord de la mer',
        'Le vent siffle sur la mer (A)',
        'Il fait froid, c’est l’hiver (A)',
        'Un marin tient la barre (B)',
        'Il cherche son phare (B)',
      ],
      'Les vers riment deux par deux (AABB). Ces rimes sont-elles plates, croisées ou embrassées ?',
      ['plates', 'plate', 'rimes plates', 'des rimes plates', 'suivies'],
      ['Repère les lettres A, A, B, B.', 'Retiens que deux vers voisins qui riment forment des rimes plates.'],
      ['croisées', 'Croisées, ce serait A B A B.'],
      ['embrassées', 'Embrassées, ce serait A B B A.'],
    ),
    sa(
      [
        'La rivière',
        'La rivière court au matin (A)',
        'Sous le grand pont de pierre (B)',
        'Elle salue le vieux moulin (A)',
        'Et caresse le lierre (B)',
      ],
      'Le 1er vers rime avec le 3e, le 2e avec le 4e. Ces rimes sont-elles plates, croisées ou embrassées ?',
      ['croisées', 'croisée', 'rimes croisées', 'des rimes croisées', 'alternées'],
      [
        'Relie « matin » à « moulin », puis « pierre » à « lierre ».',
        'Retiens que l’ordre A B A B donne des rimes croisées.',
      ],
      ['plates', 'Plates, les vers qui se suivent rimeraient : A A B B.'],
      ['embrassées', 'Embrassées, la rime A entourerait la rime B.'],
    ),
    sa(
      [
        'Le hibou',
        'Le hibou veille dans le soir (A)',
        'Il fixe la lune ronde (B)',
        'Qui doucement luit sur le monde (B)',
        'Et disparaît dans le noir (A)',
      ],
      'La rime A entoure la rime B (ABBA). Ces rimes sont-elles plates, croisées ou embrassées ?',
      ['embrassées', 'embrassée', 'rimes embrassées', 'des rimes embrassées'],
      ['Observe « soir » et « noir » au début et à la fin.', 'Retiens que A autour de B donne des rimes embrassées.'],
      ['plates', 'Plates : A A B B. Ici, les deux « A » sont séparés.'],
      ['croisées', 'Croisées : A B A B. Ici, les deux « B » se suivent.'],
    ),
    sa(
      ['Compter', 'La mer monte,', 'Le sable fond,', '* * *', 'Un crabe compte', 'Les vagues du fond.'],
      'La ligne « * * * » marque un blanc. Combien de strophes lis-tu ? (en chiffres ou en lettres)',
      ['2', 'deux'],
      ['Cherche le blanc marqué « * * * ».', 'Compte le groupe avant le blanc, puis le groupe après.'],
      ['4', 'Quatre est le nombre de vers.'],
      ['quatre', 'Compte les groupes, pas les vers.'],
    ),
  ],
  cinq: [
    ['une ligne d’un poème', 'un vers', 'ligne'],
    ['un groupe de vers', 'une strophe', 'groupe'],
    ['le même son à la fin de plusieurs vers', 'une rime', 'son'],
    ['une strophe de quatre vers', 'un quatrain', 'quatre vers'],
    ['des rimes en A A B B', 'des rimes plates', 'AABB'],
    ['des rimes en A B A B', 'des rimes croisées', 'ABAB'],
    ['des rimes en A B B A', 'des rimes embrassées', 'ABBA'],
  ],
  longs: [
    long(
      'Le verger',
      [
        'Au verger, quand vient le soir,',
        'Les pommiers parlent tout bas,',
        'La chouette ouvre son œil noir,',
        'Le hérisson traîne ses pas.',
      ],
      trou(
        'Chaque ligne est',
        'un vers',
        ['une strophe', 'une réplique'],
        'Retiens qu’une ligne de poème est un vers.',
      ),
      trou(
        'La strophe est',
        'un quatrain',
        ['une rime', 'un acte'],
        'Compte quatre vers : la strophe est un quatrain.',
      ),
      trou('« soir » rime avec', 'noir', ['bas', 'pas'], 'Écoute « soir » et « noir » : ils finissent pareil.'),
      trou('Les rimes sont', 'croisées', ['plates', 'embrassées'], 'Relie le vers 1 au 3, puis le 2 au 4.'),
    ),
    long(
      'La bougie',
      [
        'Petite flamme sur la table,',
        'Tu danses comme une fée aimable,',
        'Quand le vent frappe à la maison,',
        'Tu trembles et perds la raison.',
      ],
      trou(
        'Ce texte est',
        'un poème',
        ['une pièce de théâtre', 'un documentaire'],
        'Remarque les vers qui riment : c’est un poème.',
      ),
      trou('Le nombre de vers est', 'quatre', ['deux', 'huit'], 'Compte les lignes du poème.'),
      trou(
        '« maison » rime avec',
        'raison',
        ['table', 'aimable'],
        'Écoute « maison » et « raison » : ils finissent pareil.',
      ),
      trou(
        'Les rimes sont',
        'plates',
        ['croisées', 'embrassées'],
        'Remarque que les vers voisins riment deux par deux.',
      ),
    ),
  ],
};

// ───────────────────────── 4. Fable et morale ─────────────────────────

const BANQUE_FABLE: Banque = {
  decouvrir: [
    qc(
      [
        'La fourmi et le merle',
        'Un merle riait d’une fourmi qui portait des graines.',
        'L’hiver venu, la fourmi eut de quoi manger.',
        'Qui prépare demain ne craint pas l’hiver.',
      ],
      'Quelle ligne donne la morale ?',
      'Qui prépare demain ne craint pas l’hiver.',
      [
        'Cherche la ligne qui donne une leçon à tous.',
        'Remarque la dernière ligne : elle ne raconte plus, elle conseille.',
      ],
      ['Un merle riait d’une fourmi qui portait des graines.', 'Cette ligne raconte le début.'],
      ['L’hiver venu, la fourmi eut de quoi manger.', 'Cette ligne raconte la fin de l’histoire.'],
    ),
    qc(
      [
        'Le lion et la mésange',
        'Un lion se moquait d’une petite mésange.',
        'Un jour, elle le prévint du feu et le sauva.',
      ],
      'Quels sont les personnages ?',
      'Un lion et une mésange',
      ['Cherche qui agit dans l’histoire.', 'Remarque que le lion se moque et la mésange le sauve.'],
      ['Un roi et un paysan', 'Aucun être humain dans cette histoire.'],
      ['Le feu et le jour', 'Ils ne sont pas des personnages ici.'],
    ),
    qc(
      ['Le genre', 'Un court récit met en scène des animaux.', 'Il se termine par une leçon.'],
      'De quel genre s’agit-il ?',
      'Une fable',
      [
        'Repère les deux indices : un court récit et une leçon.',
        'Retiens qu’une fable est un court récit avec une leçon.',
      ],
      ['Une recette', 'Une recette explique comment cuisiner.'],
      ['Un journal', 'Un journal donne les nouvelles.'],
    ),
    qc(
      ['Le mot', 'Une fable se termine souvent par une leçon.'],
      'Comment s’appelle cette leçon ?',
      'La morale',
      ['Pense à la leçon que donne la fable.', 'Retiens que cette leçon s’appelle la morale.'],
      ['La rime', 'La rime est un son répété.'],
      ['La didascalie', 'La didascalie appartient au théâtre.'],
    ),
    qc(
      ['L’auteur', 'La Fontaine a écrit des fables célèbres.'],
      'Qui d’autre est un auteur de fables célèbre ?',
      'Ésope',
      ['Cherche un auteur, pas un personnage.', 'Retiens qu’Ésope est connu pour ses fables.'],
      ['La Tortue', 'La Tortue est un personnage.'],
      ['Le Lièvre', 'Le Lièvre est un personnage.'],
    ),
  ],
  reconnaitre: [
    qc(
      [
        'La grenouille vantarde',
        'Une grenouille se vantait de sauter plus haut que tous.',
        'Elle sauta devant ses amis et tomba dans la boue.',
      ],
      'Quelle morale va avec cette histoire ?',
      'Qui se vante trop finit par tomber.',
      [
        'Regarde ce que fait la grenouille, puis ce qui arrive.',
        'Remarque qu’elle se vante et tombe : cherche la même leçon.',
      ],
      ['Il faut toujours dire merci.', 'Personne n’a rendu service dans ce récit.'],
      ['L’union fait la force.', 'La grenouille agit seule.'],
      ['La nuit porte conseil.', 'Rien ne se passe la nuit.'],
    ),
    qc(
      ['Les trois mulots', 'Un seul mulot ne pouvait pas pousser la pierre.', 'À trois, ils la firent rouler.'],
      'Quelle morale va avec cette histoire ?',
      'Ensemble, on est plus forts.',
      ['Compare un seul mulot et trois mulots.', 'Remarque qu’à trois ils réussissent : l’union les rend forts.'],
      ['Qui ment perd ses amis.', 'Personne ne ment.'],
      ['Il ne faut pas voler.', 'Aucun vol ici.'],
      ['Chacun doit rester seul.', 'L’histoire montre le contraire.'],
    ),
    qc(
      ['La pie menteuse', 'La pie criait « Au loup ! » pour rire.', 'Le jour où le loup vint, personne ne la crut.'],
      'Quelle morale va avec cette histoire ?',
      'On ne croit plus celui qui a menti.',
      ['Regarde ce que fait la pie, puis la fin.', 'Remarque que personne ne la croit après ses mensonges.'],
      ['Mieux vaut courir très vite.', 'Personne ne fait la course.'],
      ['Un travail bien fait récompense.', 'La pie n’a fait aucun travail.'],
      ['Les petits sont toujours les plus forts.', 'L’histoire ne compare pas les tailles.'],
    ),
    qc(
      ['La place', 'Rien ne sert de courir, il faut partir à point.', 'Un lièvre et une tortue faisaient la course…'],
      'Où est placée la morale ?',
      'Avant le récit',
      ['Repère la phrase qui donne la leçon.', 'Regarde sa place : elle vient avant l’histoire.'],
      ['Après le récit', 'La leçon est ici la première phrase.'],
      ['Au milieu du récit', 'Le récit n’a pas encore commencé quand on la lit.'],
      ['Il n’y en a pas', '« Il faut partir à point » est une leçon.'],
    ),
  ],
  paires: [
    ['Un renard complimente le corbeau, qui lâche son fromage.', 'Méfie-toi des flatteurs.', 'renard'],
    ['La fourmi range des graines avant l’hiver.', 'Prépare-toi à l’avance.', 'fourmi'],
    ['Deux ânes tirent ensemble la charrette.', 'À deux, c’est plus facile.', 'ânes'],
    ['Le chat prétend savoir nager et boit la tasse.', 'Ne te vante pas.', 'chat'],
    ['La souris libère le lion pris dans un filet.', 'Les petits aident aussi.', 'souris'],
    ['Le coq garde tout le grain et mange seul.', 'Mieux vaut partager.', 'coq'],
  ],
  ecrire: [
    sa(
      ['Le mot clé', 'À la fin d’une fable, on lit souvent une leçon sur la conduite à tenir.'],
      'Comment appelle-t-on cette leçon ?',
      ['morale', 'la morale', 'une morale', 'moralité', 'la moralité'],
      ['Pense au nom de la leçon d’une fable.', 'Retiens qu’on dit la morale, ou la moralité.'],
      ['rime', 'La rime est un son répété.'],
      ['dénouement', 'Le dénouement termine l’action ; la leçon est autre chose.'],
    ),
    sa(
      [
        'La course célèbre',
        '« Rien ne sert de courir, il faut partir à point. »',
        'C’est la morale de « Le Lièvre et la … ».',
      ],
      'Écris le mot manquant.',
      ['tortue', 'la tortue'],
      ['Pense à la course la plus connue des fables.', 'Rappelle-toi qui fait la course contre le Lièvre.'],
      ['cigale', 'La Cigale apparaît dans une autre fable.'],
      ['grenouille', 'La Grenouille apparaît dans une autre fable.'],
    ),
    sa(
      ['Le genre', 'Un court récit avec des animaux qui parlent donne une leçon.'],
      'Quel est le nom de ce genre ?',
      ['fable', 'une fable', 'la fable'],
      ['Repère les indices : récit court, animaux, leçon.', 'Retiens que ces indices désignent la fable.'],
      ['poème', 'Un poème est un texte en vers ; la leçon est ici le signe d’un autre genre.'],
      ['pièce de théâtre', 'Le théâtre fait parler des personnages sur scène.'],
      ['conte', 'Le conte fait rêver avec du merveilleux. Ici, le signe clé est la leçon.'],
    ),
    sa(
      ['Le renard', '« En toute chose il faut considérer la fin. »', 'C’est la morale de « Le Renard et le … ».'],
      'Écris le mot manquant : « bouc », « corbeau » ou « lion » ?',
      ['bouc', 'le bouc'],
      ['Lis les trois animaux proposés.', 'Rappelle-toi qui accompagne le Renard dans le titre de la fable.'],
      ['corbeau', 'Le Corbeau apparaît dans une autre fable.'],
      ['lion', 'Le Lion apparaît dans d’autres fables.'],
    ),
    sa(
      [
        'Le héros de l’histoire',
        'Un hérisson patient attend la pluie.',
        'Il boit, tandis que le geai impatient part et se perd.',
        'Patience vaut mieux que hâte.',
      ],
      'Quel animal donne l’exemple à suivre ?',
      ['hérisson', 'le hérisson', 'un hérisson'],
      ['Lis la dernière ligne : elle préfère la patience.', 'Cherche l’animal qui attend sans se presser.'],
      ['geai', 'Le geai est impatient : la morale le critique.'],
      ['pluie', 'La pluie n’est pas un animal.'],
    ),
  ],
  suites: [
    suite(
      'La corneille et la cruche',
      [
        'Une corneille a soif et trouve une cruche presque vide.',
        'Son bec ne peut pas atteindre l’eau.',
        'Alors, elle jette des cailloux dans la cruche.',
        'L’eau monte et la corneille boit enfin.',
      ],
      ['Commence par la soif de la corneille.', 'Place ensuite le problème, l’idée des cailloux, puis la réussite.'],
      ['la soif', 'eau trop basse', 'cailloux', 'boire'],
    ),
    suite(
      'La fourmi et la colombe',
      [
        'Une fourmi tombe dans le ruisseau.',
        'Une colombe lui jette une brindille pour la sauver.',
        'Plus tard, un chasseur vise la colombe.',
        'La fourmi le pique au pied et la colombe s’envole.',
      ],
      [
        'Commence par la chute de la fourmi et son sauvetage.',
        'Place ensuite « Plus tard », puis la fourmi qui rend le service.',
      ],
      ['chute', 'sauvetage', 'chasseur', 'piqûre'],
    ),
  ],
  pieges: [
    sa(
      [
        'La double leçon',
        'Un écureuil entasse des noisettes et ne les partage jamais.',
        'Une nuit, la neige cache sa réserve.',
        'Ses voisins, qu’il avait ignorés, ne viennent pas l’aider.',
      ],
      'Complète la morale avec « aide », « neige » ou « nuit » : « Qui ne partage rien reste sans … »',
      ['aide', 'sans aide'],
      [
        'Regarde ce que les voisins refusent à la fin.',
        'Remarque « ne viennent pas l’aider » : il ne reçoit aucun secours.',
      ],
      ['nuit', 'La nuit dit seulement quand la neige arrive. La leçon parle de ce que les voisins refusent.'],
      ['neige', 'La neige tombe pour tous : ce n’est pas la conséquence de son égoïsme.'],
    ),
    sa(
      ['Le loup rusé', 'Dans une fable, un loup parle, raisonne et ruse.'],
      'Les animaux des fables se comportent comme des… (un mot)',
      [
        'humains',
        'des humains',
        'êtres humains',
        'des êtres humains',
        'hommes',
        'des hommes',
        'personnes',
        'des personnes',
        'gens',
        'des gens',
      ],
      ['Regarde ce que fait le loup : il parle et ruse.', 'Demande-toi qui parle et raisonne dans la vraie vie.'],
      ['plantes', 'Une plante ne parle pas ni ne ruse.'],
      ['pierres', 'Une pierre ne raisonne pas.'],
    ),
    sa(
      [
        'Où est la leçon ?',
        'Un moineau refuse d’écouter les anciens.',
        'Il vole sous l’orage et revient trempé.',
        'Écoute le conseil de ceux qui savent.',
      ],
      'Écris le premier mot de la ligne qui donne la morale.',
      ['Écoute'],
      ['Cherche la ligne qui donne un conseil à tous.', 'Prends la dernière ligne et recopie son premier mot.'],
      ['Un', 'La première ligne raconte, elle ne donne pas de leçon.'],
      ['Il', 'La deuxième ligne raconte ce qui arrive.'],
    ),
    sa(
      [
        'Le début',
        'Mieux vaut prévenir que regretter.',
        'Un castor, un jour, vit monter la rivière près de son barrage.',
      ],
      'La morale est-elle placée avant ou après le récit ?',
      ['avant', 'avant le récit'],
      ['Repère la phrase qui donne un conseil.', 'Regarde sa place par rapport à l’histoire du castor.'],
      ['après', 'Relis l’ordre : l’histoire vient ensuite.'],
      ['au milieu', 'La leçon précède tout le récit.'],
    ),
  ],
  cinq: [
    ['Un renard complimente le corbeau, qui lâche son fromage.', 'Méfie-toi des flatteurs.', 'renard'],
    ['La fourmi range des graines avant l’hiver.', 'Prépare-toi à l’avance.', 'fourmi'],
    ['Deux ânes tirent ensemble la charrette.', 'À deux, c’est plus facile.', 'ânes'],
    ['Le chat prétend savoir nager et boit la tasse.', 'Ne te vante pas.', 'chat'],
    ['La souris libère le lion pris dans un filet.', 'Les petits aident aussi.', 'souris'],
    ['Le coq garde tout le grain et mange seul.', 'Mieux vaut partager.', 'coq'],
    ['Le geai crie « au feu » pour rire et plus personne ne le croit.', 'Mentir fait perdre la confiance.', 'geai'],
  ],
  longs: [
    long(
      'La chèvre et la montagne',
      [
        'Une jeune chèvre voulait grimper plus haut que toutes.',
        'Sa mère lui dit de regarder où elle posait les pattes.',
        'La chèvre rit et sauta sans regarder.',
        'Elle glissa dans un trou et dut attendre le berger.',
        'Qui n’écoute pas les conseils apprend à ses dépens.',
      ],
      trou(
        'Le genre est',
        'une fable',
        ['un documentaire', 'une recette'],
        'Remarque le court récit qui finit par une leçon.',
      ),
      trou(
        'La morale est dans',
        'la dernière ligne',
        ['la première ligne', 'la deuxième ligne'],
        'Cherche la ligne qui donne la leçon, à la fin.',
      ),
      trou(
        'La chèvre a eu tort de',
        'ne pas écouter sa mère',
        ['attendre le berger', 'vouloir manger'],
        'Lis « La chèvre rit et sauta sans regarder ».',
      ),
      trou(
        'La leçon conseille',
        'd’écouter les conseils',
        ['de grimper vite', 'de rire souvent'],
        'Relis la dernière ligne, qui parle des conseils.',
      ),
    ),
    long(
      'Le héron difficile',
      [
        'Un héron trouvait les petits poissons trop maigres.',
        'Il attendit un gros brochet toute la matinée.',
        'Le soir, la rivière était vide.',
        'Il dut se contenter d’un têtard.',
        'Qui veut trop choisir risque de tout perdre.',
      ],
      trou(
        'Le personnage principal est',
        'le héron',
        ['le brochet', 'le têtard'],
        'Remarque que l’histoire suit le héron.',
      ),
      trou(
        'Il refuse d’abord',
        'les petits poissons',
        ['les brochets', 'la rivière'],
        'Lis la première ligne : il trouve des poissons « trop maigres ».',
      ),
      trou(
        'À la fin, il mange',
        'un têtard',
        ['un brochet', 'rien du tout'],
        'Lis « Il dut se contenter d’un têtard ».',
      ),
      trou(
        'La morale conseille de',
        'ne pas être trop difficile',
        ['manger le matin', 'pêcher la nuit'],
        'Relis la dernière ligne sur celui qui veut trop choisir.',
      ),
    ),
  ],
};

// ───────────────────────── 5. Conte merveilleux ─────────────────────────

const BANQUE_CONTE: Banque = {
  decouvrir: [
    qc(
      ['Le début', 'Il était une fois une princesse qui vivait près d’un étang.'],
      'Quelle formule ouvre ce conte ?',
      'Il était une fois',
      ['Lis les premiers mots du texte.', 'Retiens que la plupart des anciens contes commencent ainsi.'],
      ['Cher journal', 'Cette formule ouvre un journal intime.'],
      ['Mode d’emploi', 'Cette formule annonce une notice.'],
    ),
    qc(
      ['La fée', 'La fée toucha la citrouille de sa baguette.', 'Aussitôt, le légume devint un carrosse.'],
      'Qu’est-ce qui est merveilleux ici ?',
      'La citrouille devient un carrosse',
      [
        'Cherche ce qui est impossible dans la vraie vie.',
        'Remarque que la citrouille change de forme grâce à la fée.',
      ],
      ['La citrouille est un légume', 'C’est vrai dans la réalité : rien de magique.'],
      ['Un carrosse a des roues', 'C’est normal pour un carrosse.'],
    ),
    qc(
      ['Qui est magique ?', 'Au village vivaient un boulanger, une fée et un facteur.'],
      'Quel personnage a des pouvoirs magiques ?',
      'La fée',
      ['Compare les trois personnages du village.', 'Retiens que seule la fée a des pouvoirs magiques.'],
      ['Le boulanger', 'Un boulanger fait du pain : métier réel.'],
      ['Le facteur', 'Un facteur porte le courrier : métier réel.'],
    ),
    qc(
      ['Le géant', 'Un géant affamé flairait les enfants cachés dans sa maison.'],
      'Comment appelle-t-on ce personnage de conte ?',
      'Un ogre',
      ['Repère les indices : un géant affamé près d’enfants.', 'Retiens que ce géant des contes s’appelle un ogre.'],
      ['Un nain', 'Un nain est petit, pas géant.'],
      ['Un lutin', 'Un lutin est un petit être.'],
    ),
    qc(
      ['Le genre', 'Un tapis vole, un loup parle, une fée surgit.'],
      'Dans quel genre trouve-t-on souvent tout cela ?',
      'Le conte merveilleux',
      [
        'Regarde les faits : tapis volant, loup parlant, fée.',
        'Retiens que ces faits impossibles sont typiques du conte merveilleux.',
      ],
      ['Le documentaire', 'Un documentaire parle du réel.'],
      ['La recette', 'Une recette explique comment cuisiner.'],
    ),
  ],
  reconnaitre: [
    qc(
      ['La grenouille', 'Le prince, changé en grenouille, attendait au bord du puits.'],
      'Comment s’appelle ce changement de forme magique ?',
      'Une métamorphose',
      ['Lis « changé en grenouille ».', 'Retiens qu’un changement de forme magique est une métamorphose.'],
      ['Une rime', 'La rime est un son en fin de vers.'],
      ['Un aparté', 'L’aparté appartient au théâtre.'],
      ['Un dénouement', 'Le dénouement termine l’histoire.'],
    ),
    qc(
      ['Les objets', 'Sam reçut des bottes qui couraient sept fois plus vite que le vent.'],
      'Quel objet est magique ?',
      'Les bottes',
      ['Cherche l’objet qui fait une chose impossible.', 'Remarque que les bottes courent plus vite que le vent.'],
      ['Le vent', 'Le vent est un phénomène réel.'],
      ['Sam', 'Sam est un personnage, pas un objet.'],
      ['La maison', 'Aucune maison n’est citée.'],
    ),
    qc(
      ['Réel ou merveilleux', 'Une reine possède un miroir.'],
      'Quelle phrase est merveilleuse ?',
      'Le miroir répondit à la reine.',
      [
        'Vérifie chaque phrase : est-ce possible dans la vraie vie ?',
        'Remarque qu’un miroir ne peut pas répondre : c’est merveilleux.',
      ],
      ['La reine se regarda dans le miroir.', 'C’est possible dans la réalité.'],
      ['La reine posa le miroir sur la table.', 'C’est une action ordinaire.'],
      ['Le miroir tomba et se cassa.', 'Un miroir peut vraiment se casser.'],
    ),
    qc(
      ['La fin', 'La méchante sorcière s’enfuit, le sort se brise.', 'Les enfants rentrent chez eux, heureux.'],
      'Quelle partie du conte est-ce ?',
      'Le dénouement',
      ['Regarde ce qui arrive au sort et aux enfants.', 'Retiens que la fin qui règle le problème est le dénouement.'],
      ['Le début', 'Au début, le problème n’existe pas encore.'],
      ['Le titre', 'Un titre annonce l’histoire.'],
      ['Une didascalie', 'La didascalie appartient au théâtre.'],
    ),
  ],
  paires: [
    ['un être féminin aux pouvoirs magiques', 'la fée', 'pouvoirs'],
    ['un géant qui dévore les enfants', 'l’ogre', 'géant'],
    ['un changement de forme par magie', 'la métamorphose', 'forme'],
    ['l’intervention de choses surnaturelles', 'le merveilleux', 'surnaturel'],
    ['la formule « Il était une fois »', 'le début du conte', 'formule'],
    ['un court récit d’aventures imaginaires', 'le conte', 'récit court'],
  ],
  ecrire: [
    sa(
      ['Il manque un mot', '« Il était une … , un roi qui avait trois filles. »'],
      'Complète la formule du début.',
      ['fois'],
      ['Rappelle-toi la formule qui ouvre beaucoup de contes.', 'Complète « Il était une » avec le mot qui manque.'],
      ['nuit', 'La formule parle d’une « fois ».'],
      ['histoire', 'Relis la formule célèbre des contes.'],
    ),
    sa(
      ['La baguette', 'Une gentille marraine lève sa baguette magique : la souris devient cheval.'],
      'Quel personnage de conte est cette marraine ? (un mot de trois lettres)',
      ['fée', 'une fée', 'la fée'],
      [
        'Repère les indices : baguette magique et transformation.',
        'Pense au personnage féminin qui a des pouvoirs magiques.',
      ],
      ['ogre', 'L’ogre dévore les enfants : il ne manie pas la baguette ici.'],
      ['reine', 'Une reine règne : le texte parle d’un pouvoir magique.'],
    ),
    sa(
      ['La citrouille', 'La citrouille se change en carrosse.'],
      'Comment s’appelle ce changement magique ? (un mot)',
      ['métamorphose', 'une métamorphose', 'la métamorphose', 'transformation', 'une transformation'],
      ['Regarde la citrouille avant et après.', 'Retiens qu’un changement de forme magique est une métamorphose.'],
      ['dénouement', 'Le dénouement est la fin de l’histoire.'],
      ['morale', 'La morale est une leçon.'],
    ),
    sa(
      ['Les recueils', 'En 1697 paraissent les « Contes de ma mère l’Oye ».'],
      'Quel auteur les a écrits ?',
      ['Perrault', 'Charles Perrault'],
      ['Lis la date et le titre du recueil.', 'Rappelle-toi que ces contes de 1697 sont de Perrault.'],
      ['La Fontaine', 'La Fontaine est connu pour ses fables.'],
      ['Molière', 'Molière est connu pour ses comédies.'],
    ),
    sa(
      ['Le genre', 'Un récit court, des fées, un sortilège, une fin heureuse.'],
      'Écris le nom du genre : un … merveilleux.',
      ['conte', 'un conte'],
      ['Repère les indices : récit court, fées, sortilège.', 'Retiens que ce récit imaginaire s’appelle un conte.'],
      ['poème', 'Un poème se reconnaît à ses vers.'],
      ['documentaire', 'Un documentaire parle du réel.'],
    ),
  ],
  suites: [
    suite(
      'Le sort de la tour',
      [
        'Il était une fois une princesse dans un royaume paisible.',
        'Un jour, une sorcière l’enferme dans une tour.',
        'Alors, un oiseau magique lui apporte une clé.',
        'Enfin, la princesse rentre chez elle, libre.',
      ],
      ['Commence par « Il était une fois ».', 'Range ensuite « Un jour », puis « Alors » et « Enfin ».'],
      ['royaume paisible', 'tour', 'clé', 'retour'],
    ),
    suite(
      'La graine d’or',
      [
        'Il était une fois un jardinier très pauvre.',
        'Un matin, une fée lui offre une graine dorée.',
        'Il la plante, et un arbre d’or pousse aussitôt.',
        'Depuis ce jour, le village ne manque plus de rien.',
      ],
      [
        'Commence par « Il était une fois », puis cherche la fée.',
        'Place la plantation ensuite et finis par « Depuis ce jour ».',
      ],
      ['jardinier pauvre', 'graine dorée', 'arbre d’or', 'village comblé'],
    ),
  ],
  pieges: [
    sa(
      [
        'Un seul est magique',
        'Un renard court dans la neige.',
        'Il croise une louve, puis une poule qui pond des perles.',
      ],
      'Quel animal rend l’histoire merveilleuse ?',
      ['poule', 'la poule', 'une poule'],
      [
        'Vérifie chaque animal : fait-il une chose impossible ?',
        'Remarque que pondre des perles est impossible dans la vraie vie.',
      ],
      ['renard', 'Un renard qui court, c’est réel.'],
      ['louve', 'Croiser une louve est possible.'],
    ),
    sa(
      ['L’intrus', 'Fée, ogre, dragon, boulangère.'],
      'Quel mot ne désigne pas un être surnaturel ?',
      ['boulangère', 'la boulangère', 'une boulangère'],
      ['Cherche qui existe dans la vraie vie.', 'Écarte la fée, l’ogre et le dragon : ils sont imaginaires.'],
      ['dragon', 'Un dragon n’existe pas dans la réalité.'],
      ['ogre', 'L’ogre est un géant de conte.'],
    ),
    sa(
      ['Le roi', 'Depuis le sortilège, le roi est devenu un chêne.', 'Seule une larme pourra lui rendre sa forme.'],
      'Le roi change de forme. Comment s’appelle ce changement magique ? (un mot)',
      ['métamorphose', 'une métamorphose', 'la métamorphose', 'transformation', 'une transformation'],
      ['Regarde ce que le sortilège fait au roi.', 'Retiens qu’un changement de forme magique est une métamorphose.'],
      ['rime', 'La rime concerne les sons des vers.'],
      ['morale', 'La morale est une leçon.'],
    ),
    sa(
      ['Les indices', 'Dans un conte, des fées, des sorts et des animaux parlants surgissent.'],
      'Tous ces éléments surnaturels forment le… (un mot qui commence par « m »)',
      ['merveilleux', 'le merveilleux'],
      [
        'Repère les indices : fées, sorts, animaux qui parlent.',
        'Retiens le nom qui réunit ces éléments surnaturels dans un conte.',
      ],
      ['dénouement', 'Le dénouement termine l’histoire.'],
      ['réel', 'Des fées et des sorts n’appartiennent pas au réel.'],
    ),
  ],
  cinq: [
    ['un être féminin aux pouvoirs magiques', 'la fée', 'pouvoirs'],
    ['un géant qui dévore les enfants', 'l’ogre', 'géant'],
    ['un changement de forme par magie', 'la métamorphose', 'forme'],
    ['l’intervention de choses surnaturelles', 'le merveilleux', 'surnaturel'],
    ['la formule « Il était une fois »', 'le début du conte', 'formule'],
    ['ce qui termine l’histoire', 'le dénouement', 'termine'],
    ['le personnage principal', 'le héros', 'principal'],
  ],
  longs: [
    long(
      'La clé de cristal',
      [
        'Il était une fois une fille de bûcheron nommée Aube.',
        'Un soir, un ogre emporta son petit frère.',
        'Une vieille fée lui donna une clé de cristal.',
        'La clé ouvrit la cage, et l’ogre se changea en rocher.',
        'Aube et son frère rentrèrent enfin chez eux.',
      ],
      trou('L’héroïne est', 'Aube', ['la fée', 'l’ogre'], 'Remarque que l’histoire suit Aube.'),
      trou(
        'L’objet magique est',
        'la clé de cristal',
        ['la cage', 'le rocher'],
        'Lis « La clé ouvrit la cage » : la clé agit.',
      ),
      trou(
        'La métamorphose touche',
        'l’ogre',
        ['la fée', 'le frère'],
        'Cherche qui change de forme : « l’ogre se changea en rocher ».',
      ),
      trou(
        'Le dénouement est',
        'le retour à la maison',
        ['l’enlèvement du frère', 'le don de la clé'],
        'Regarde la fin : les enfants rentrent chez eux.',
      ),
    ),
    long(
      'Le puits qui parle',
      [
        'Il était une fois un berger nommé Silvère.',
        'Un jour, son puits se mit à parler.',
        'Il lui demanda de retrouver une étoile tombée.',
        'Silvère traversa la forêt et rapporta l’étoile.',
        'Depuis, l’eau du puits brille chaque nuit.',
      ],
      trou(
        'Le conte commence par',
        'Il était une fois',
        ['Cher journal', 'Scène première'],
        'Lis les premiers mots du conte.',
      ),
      trou(
        'Le premier fait merveilleux est',
        'le puits qui parle',
        ['le berger qui marche', 'la forêt traversée'],
        'Cherche le premier fait impossible : un puits qui parle.',
      ),
      trou('Le héros est', 'Silvère', ['le puits', 'l’étoile'], 'Remarque que Silvère agit et réussit.'),
      trou(
        'À la fin,',
        'l’eau du puits brille',
        ['le puits disparaît', 'Silvère se perd'],
        'Lis la dernière ligne, qui commence par « Depuis ».',
      ),
    ),
  ],
};

export const BANQUES = {
  recit: BANQUE_RECIT,
  theatre: BANQUE_THEATRE,
  poesie: BANQUE_POESIE,
  fable: BANQUE_FABLE,
  conte: BANQUE_CONTE,
} as const;
