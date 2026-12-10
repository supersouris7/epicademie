/**
 * Données du chapitre « Lire et comprendre » (6e). Faits cités : identifiant de source (registre `sources.ts`) et
 * citation exacte. Tous les textes et documents à lire sont inventés pour l'exercice.
 */
import type { Choix, Saisie } from './lecture-cm2.donnees.ts';
import type { Fait } from './phrases.donnees.ts';

const PROGRAMME = 'francais-cycle3-2025';

const faits = new Map<string, Fait>();
const fait = (id: string, source: string, citation: string): string => {
  faits.set(id, { id: `l6-${id}`, source, citation });
  return `l6-${id}`;
};
/** Article du Dictionnaire de l'Académie française, 9e édition (identifiant `academie-…`). */
const acad = (article: string, citation: string, id = article) => fait(`def-${id}`, `academie-${article}`, citation);
/** Article du Trésor de la langue française informatisé (identifiant `cnrtl-…`). */
const tlf = (article: string, citation: string, id = article) => fait(`def-${id}`, `cnrtl-${article}`, citation);

// ───────────────────────── Programme (cycle 3, 6e) ─────────────────────────

fait(
  'prog-global',
  PROGRAMME,
  'Dégager le sens global d’un texte, affiner sa compréhension et devenir un lecteur autonome',
);
fait('prog-genre', PROGRAMME, 'Dégager les principales caractéristiques d’un texte et le rattacher à un genre');
fait('prog-inferences', PROGRAMME, 'inférences sur de larges extraits');
fait('prog-origines', PROGRAMME, 'Créer, recréer le monde : récits des origines');
fait('prog-etiologiques', PROGRAMME, 'mythes et contes étiologiques');
fait(
  'prog-reprises',
  PROGRAMME,
  'Repérer les informations explicites et implicites, les liens logiques, les reprises nominales',
);
fait(
  'prog-justifier',
  PROGRAMME,
  'Justifier ses interprétations ou ses réponses en prenant appui sur le texte ou sur ses connaissances',
);
fait('prog-nature-source', PROGRAMME, 'Identifier la nature et la source des documents');
fait(
  'prog-composite',
  PROGRAMME,
  'Apprendre à mettre en relation des informations dans le cas de documents composites',
);
fait(
  'prog-comparer',
  PROGRAMME,
  'Comparer des documents de genres différents et repérer ce qui les rapproche et ce qui les différencie',
);
fait(
  'prog-disciplines',
  PROGRAMME,
  'Lire et comprendre des textes, des documents et des images pour apprendre dans toutes les disciplines',
);
fait(
  'prog-strategies',
  PROGRAMME,
  'Choisir, de manière autonome, les stratégies les plus efficaces pour comprendre un mot inconnu en prenant l’initiative de déduire, de vérifier ou de rechercher le sens d’un mot',
);
fait(
  'prog-polysemie',
  PROGRAMME,
  'À l’oral et à l’écrit, utiliser à bon escient les mots polysémiques dans différents contextes disciplinaires',
);

// ───────────────────────── Définitions ─────────────────────────

tlf('recit', "Présentation (orale ou écrite) d'événements (réels ou imaginaires).");
acad('implicite', 'sans y être énoncé expressément, mais qui s’en tire naturellement par induction ou déduction');
acad('indice', 'Signe apparent et probable qu’une chose est, existe, qui met sur la trace de son existence.');
tlf(
  'inference',
  'Opération qui consiste à admettre une proposition en raison de son lien avec une proposition préalable tenue pour vraie.',
);
acad('contexte', 'Ensemble du texte entourant un mot, une phrase, un passage.');
acad('polysemie', 'Caractère d’un mot qui présente plusieurs sens.');
acad('conte', "Court récit d'aventures imaginaires, de caractère souvent merveilleux.");
acad('mythe', 'Récit fabuleux, transmis par les traditions, qui contient en général un sens allégorique.');
acad('mythe', 'du grec muthos, « récit, fable »', 'mythe-origine');
tlf('mythe', 'mettant en scène des êtres représentant symboliquement des forces physiques', 'mythe-etres');
acad(
  'fable',
  'court récit en prose ou en vers par lequel on exprime une vérité générale, le plus souvent morale, sous le voile de la fiction',
);
acad('poeme', 'pièce en vers');
tlf(
  'theatre',
  'genre littéraire regroupant toutes les œuvres qui, obéissant à certaines conventions, sont destinées à être jouées en public',
);
tlf('didascalie', "Instructions données par un auteur dramatique aux acteurs sur la manière d'interpréter leur rôle");
tlf('replique', 'Dans un dialogue, partie de son rôle que chaque comédien prononce.');
tlf('moralite', "[À propos d'une fable, d'un apologue, d'un conte] Conclusion morale.");
tlf('documentaire', 'Qui a le caractère, l’intérêt d’un document; qui offre une source de documents.');
acad('document', 'tout objet pouvant apporter un renseignement, établir ou infirmer un fait.');
acad('composite', "Qui est composé d'éléments divers.");
tlf('source', "Origine d'une information.");
tlf('tableau', 'Composition comportant des chiffres ou un texte, divisée en colonnes séparées par des filets');
tlf('titre', 'Inscription au début d’un ouvrage pour indiquer son sujet');
acad(
  'legende',
  'Notice, liste placée dans un coin ou aux marges d’une carte géographique, d’un plan, etc., et fournissant l’explication des signes conventionnels utilisés.',
);
acad('dictionnaire', "Recueil méthodique de mots rangés le plus souvent dans l'ordre alphabétique.");
acad('dictionnaire', "La première édition du Dictionnaire de l'Académie française parut en 1694.", 'dictionnaire-1694');

// ───────────────────────── 1. Comprendre un récit ─────────────────────────

const RESUME = 'Quelle phrase résume le mieux ce récit ?';

/** Question « quelle phrase résume le récit ? ». */
const resume = (titre: string, lignes: readonly string[], bon: string, faux: Choix['faux'], preuve: string): Choix => ({
  titre,
  lignes,
  question: RESUME,
  bon,
  faux,
  preuve,
});

/** Résumés à trois propositions très distinctes. */
export const RESUMES_SIMPLES: readonly Choix[] = [
  resume(
    'La clé',
    [
      'Manon cherche la clé de la remise.',
      'Elle fouille le tiroir puis le panier.',
      'Elle la trouve enfin sous un pot.',
    ],
    'Manon cherche une clé et finit par la trouver.',
    [
      ['Manon perd un panier au marché.', 'Aucun marché n’apparaît : le panier est seulement fouillé.'],
      ['Manon plante des fleurs dans un pot.', 'Le pot cache la clé : personne ne plante.'],
    ],
    'Relie le début et la fin : « cherche la clé », puis « la trouve enfin ».',
  ),
  resume(
    'La traversée',
    [
      'Le vieux passeur détache sa barque.',
      'Il conduit trois voyageurs sur la rivière.',
      'Tous arrivent sains et saufs sur l’autre rive.',
    ],
    'Un passeur fait traverser la rivière à des voyageurs.',
    [
      ['Des voyageurs pêchent toute la journée.', 'Personne ne pêche : la barque sert à traverser.'],
      ['Un passeur répare sa barque cassée.', 'La barque est détachée, pas réparée.'],
    ],
    'Relie les trois lignes : on part, on avance, on arrive.',
  ),
  resume(
    'Le gâteau',
    [
      'Sacha veut surprendre sa mère.',
      'Il suit la recette, mais oublie le sucre.',
      'Le gâteau est raté, pourtant sa mère rit de bon cœur.',
    ],
    'Sacha prépare un gâteau surprise qui n’est pas réussi.',
    [
      ['La mère de Sacha cuisine pour son fils.', 'C’est Sacha qui suit la recette.'],
      ['Sacha achète un gâteau au sucre.', 'Il le fabrique lui-même et oublie le sucre.'],
    ],
    'Repère le projet à la ligne 1 et le résultat à la ligne 3.',
  ),
  resume(
    'Le chiot',
    [
      'Un chiot gémit derrière la grille.',
      'Aïcha appelle le gardien du parc.',
      'Le gardien libère l’animal, qui bondit de joie.',
    ],
    'Grâce à Aïcha, un chiot coincé est libéré.',
    [
      ['Aïcha adopte un chiot à la maison.', 'Le texte s’arrête quand le chiot est libéré : pas d’adoption.'],
      ['Le gardien chasse un chien méchant.', 'Le gardien libère un chiot qui gémit.'],
    ],
    'Relie le problème (ligne 1) et la solution (ligne 3).',
  ),
  resume(
    'La lanterne',
    ['La nuit tombe sur le sentier.', 'Perrin allume sa lanterne.', 'Grâce à sa lumière, il rejoint le village.'],
    'Perrin rentre au village de nuit grâce à sa lanterne.',
    [
      ['Perrin vend des lanternes au village.', 'Il se sert d’une lanterne, il n’en vend pas.'],
      ['Perrin se perd et dort dans la forêt.', 'Il rejoint le village.'],
    ],
    'Relis la dernière ligne : elle montre la réussite de Perrin.',
  ),
  resume(
    'Le concours',
    [
      'Inès répète son poème chaque soir.',
      'Le jour du concours, sa voix tremble un peu.',
      'Elle continue et le public applaudit.',
    ],
    'Inès surmonte sa peur et réussit sa récitation.',
    [
      ['Inès abandonne le concours parce qu’elle a peur.', 'Elle continue malgré sa voix qui tremble.'],
      ['Inès écrit un poème pour le public.', 'Elle répète et récite : on ne dit pas qu’elle écrit.'],
    ],
    'Compare le début, le moment difficile et la fin.',
  ),
  resume(
    'La tempête',
    [
      'Le vent arrache la voile du bateau.',
      'Les marins rament toute la nuit.',
      'À l’aube, ils aperçoivent enfin le port.',
    ],
    'Des marins luttent dans la tempête et approchent du port.',
    [
      ['Des marins se reposent au port toute la nuit.', 'Ils rament toute la nuit, ils ne se reposent pas.'],
      ['Le bateau coule avant l’aube.', 'À l’aube, les marins voient le port.'],
    ],
    'Suis l’ordre : le danger, l’effort, l’espoir.',
  ),
  resume(
    'La graine',
    [
      'Yanis sème une graine dans un bocal.',
      'Il l’arrose et la place près de la fenêtre.',
      'Dix jours plus tard, une pousse verte sort de terre.',
    ],
    'Yanis sème une graine et la voit germer.',
    [
      ['Yanis cueille des fleurs à la fenêtre.', 'Rien n’est cueilli : une pousse sort.'],
      ['Yanis oublie sa graine qui sèche.', 'Il l’arrose : la pousse apparaît.'],
    ],
    'Relie les gestes de Yanis au résultat de la dernière ligne.',
  ),
];

/** Résumés à quatre propositions proches : un détail ou une fin inventée trompe. */
export const RESUMES_FINS: readonly Choix[] = [
  resume(
    'Le pont',
    [
      'Le meunier découvre que le pont s’est écroulé.',
      'Sans lui, impossible de porter la farine au village.',
      'Il demande de l’aide à ses voisins.',
      'Ensemble, ils bâtissent un nouveau passage.',
    ],
    'Un meunier privé de pont s’entraide avec ses voisins pour en refaire un.',
    [
      ['Un meunier vend de la farine au village.', 'La farine est un détail : le problème est le pont.'],
      ['Les voisins détruisent le pont du meunier.', 'Les voisins construisent : ils ne détruisent rien.'],
      ['Un meunier traverse la rivière à la nage.', 'Aucune ligne ne parle de nager.'],
    ],
    'Cherche le problème, puis la solution : voisins et nouveau passage.',
  ),
  resume(
    'La lettre',
    [
      'Clara trouve une vieille lettre dans un grenier.',
      'L’écriture est effacée à plusieurs endroits.',
      'Elle passe la soirée à la déchiffrer avec sa grand-mère.',
      'Elles comprennent qu’un aïeul promettait de revenir.',
    ],
    'Clara et sa grand-mère déchiffrent une lettre ancienne et en découvrent le message.',
    [
      ['Clara range le grenier de sa grand-mère.', 'Le grenier n’est que le lieu de la découverte.'],
      ['L’aïeul de Clara revient le soir même.', 'La lettre promettait de revenir : le texte ne montre aucun retour.'],
      ['Clara efface une lettre par erreur.', 'L’écriture était déjà effacée.'],
    ],
    'Retiens ce qui se passe de bout en bout : la découverte, la lecture, le message.',
  ),
  resume(
    'L’arbre',
    [
      'La foudre frappe le vieux chêne de la place.',
      'Certains habitants veulent l’abattre aussitôt.',
      'La jardinière demande d’attendre le printemps.',
      'En avril, des feuilles neuves apparaissent.',
    ],
    'La patience de la jardinière permet de sauver un chêne frappé par la foudre.',
    [
      ['Les habitants abattent le chêne dès l’orage.', 'La jardinière demande d’attendre, et l’arbre repart.'],
      ['La jardinière plante un chêne neuf en avril.', 'Les feuilles neuves poussent sur le vieil arbre.'],
      ['La foudre tombe sur la place au mois d’avril.', 'Avril est le moment des feuilles, pas de l’orage.'],
    ],
    'Relie la demande d’attendre au résultat de la dernière ligne.',
  ),
  resume(
    'La course',
    [
      'Hugo est le plus rapide de la classe.',
      'Pendant la course, un camarade tombe devant lui.',
      'Hugo s’arrête et l’aide à se relever.',
      'Il finit dernier, mais toute la classe le félicite.',
    ],
    'Hugo renonce à gagner pour aider un camarade tombé.',
    [
      ['Hugo gagne la course grâce à sa vitesse.', 'Il finit dernier.'],
      ['Hugo tombe et un camarade le relève.', 'Les rôles sont inversés : c’est Hugo qui aide.'],
      ['Hugo est le plus lent de la classe.', 'La ligne 1 dit qu’il est le plus rapide.'],
    ],
    'Compare ce qu’on attend à la ligne 1 et ce qui arrive.',
  ),
  resume(
    'Le musée',
    [
      'Lina visite le musée avec sa classe.',
      'Elle s’éloigne pour observer une armure.',
      'Quand elle se retourne, le groupe a disparu.',
      'Un gardien la ramène auprès de son professeur.',
    ],
    'Lina s’égare au musée, puis un gardien la ramène à sa classe.',
    [
      ['Lina achète une armure au musée.', 'Elle l’observe seulement.'],
      ['Le professeur de Lina se perd dans le musée.', 'C’est Lina qui perd le groupe.'],
      ['Lina rentre seule chez elle.', 'Un gardien la reconduit à son professeur.'],
    ],
    'Repère le moment où tout change, puis la fin.',
  ),
  resume(
    'Le puits',
    [
      'Dans le village, l’eau du puits baisse chaque jour.',
      'Nina remarque une fuite au fond de la vieille pompe.',
      'Le forgeron la répare dès le lendemain.',
      'Le puits se remplit de nouveau.',
    ],
    'Une fille repère la cause d’un manque d’eau, et la pompe est réparée.',
    [
      ['Le forgeron creuse un nouveau puits.', 'Il répare la pompe : aucun puits n’est creusé.'],
      ['Nina boit toute l’eau du puits.', 'La baisse vient d’une fuite.'],
      ['La pompe tombe en panne après la réparation.', 'Après la réparation, le puits se remplit.'],
    ],
    'Associe le problème, la cause trouvée et le résultat.',
  ),
  resume(
    'Le concert',
    [
      'Théo doit jouer du violon samedi soir.',
      'Vendredi, une corde casse pendant la répétition.',
      'Sa sœur court chercher une corde neuve.',
      'Samedi, Théo joue son morceau sans erreur.',
    ],
    'Malgré une corde cassée, Théo peut jouer son concert grâce à sa sœur.',
    [
      ['La sœur de Théo joue au concert à sa place.', 'Elle rapporte la corde ; c’est Théo qui joue.'],
      ['Théo annule son concert du samedi.', 'Il joue le samedi.'],
      ['Théo casse son violon pendant le concert.', 'La corde casse la veille, à la répétition.'],
    ],
    'Ordonne les jours : vendredi le problème, samedi la réussite.',
  ),
  resume(
    'Le renard',
    [
      'Un renard affamé repère un poulailler.',
      'Le chien de la ferme veille devant la porte.',
      'Le renard attend la nuit, mais le chien ne dort pas.',
      'Il repart le ventre vide.',
    ],
    'Un renard ne peut rien voler, car le chien veille.',
    [
      ['Le renard mange les poules pendant la nuit.', 'Il repart le ventre vide.'],
      ['Le chien et le renard partagent un repas.', 'Le chien garde la porte contre lui.'],
      ['Le renard garde le poulailler de la ferme.', 'C’est le chien qui veille.'],
    ],
    'Cherche qui l’emporte et pourquoi.',
  ),
];

/** Suite d'événements à remettre dans l'ordre (texte écrit dans le document). */
export interface Chronologie {
  readonly titre: string;
  readonly lignes: readonly string[];
  readonly ordre: readonly string[];
  readonly preuve: string;
}

const chrono = (titre: string, lignes: readonly string[], ordre: readonly string[], preuve: string): Chronologie => ({
  titre,
  lignes,
  ordre,
  preuve,
});

/** Récits racontés dans l'ordre : quatre actions à ranger. */
export const CHRONOLOGIES: readonly Chronologie[] = [
  chrono(
    'La cabane',
    [
      'Léo ramasse des branches.',
      'Ensuite, il les attache avec une corde.',
      'Puis il pose une bâche sur le toit.',
      'Enfin, il s’assoit à l’intérieur.',
    ],
    ['Léo ramasse des branches', 'Il attache les branches', 'Il couvre le toit', 'Il s’assoit dedans'],
    'Suis les mots « ensuite », « puis » et « enfin ».',
  ),
  chrono(
    'Le départ',
    [
      'Au réveil, Zoé prépare son sac.',
      'Après le petit déjeuner, elle attrape le bus.',
      'À midi, elle arrive à la gare.',
      'Le soir, elle dort chez sa tante.',
    ],
    ['Zoé prépare son sac', 'Elle prend le bus', 'Elle arrive à la gare', 'Elle dort chez sa tante'],
    'Suis les moments : réveil, petit déjeuner, midi, soir.',
  ),
  chrono(
    'Le pain',
    [
      'Le boulanger mélange la farine et l’eau.',
      'Il laisse la pâte reposer.',
      'Il façonne ensuite les boules.',
      'Pour finir, il les glisse dans le four.',
    ],
    ['Il mélange la pâte', 'La pâte repose', 'Il forme des boules', 'Il met au four'],
    'Observe les mots « ensuite » et « pour finir ».',
  ),
  chrono(
    'L’alerte',
    [
      'Une fumée monte de la grange.',
      'Aussitôt, Paul sonne la cloche.',
      'Les voisins accourent avec des seaux.',
      'Bientôt, le feu s’éteint.',
    ],
    ['De la fumée monte', 'Paul sonne la cloche', 'Les voisins arrivent', 'Le feu s’éteint'],
    'Chaque action déclenche la suivante : suis cette chaîne.',
  ),
  chrono(
    'La graine',
    [
      'Mia creuse un petit trou.',
      'Elle y dépose une graine.',
      'Elle recouvre le trou de terre.',
      'Puis elle arrose abondamment.',
    ],
    ['Mia creuse un trou', 'Elle dépose la graine', 'Elle recouvre de terre', 'Elle arrose'],
    'Pense au trou : il faut le creuser avant la graine.',
  ),
  chrono(
    'Le trésor',
    [
      'Un marin déplie une carte usée.',
      'Il suit le chemin jusqu’à la grotte.',
      'Là, il déplace une grosse pierre.',
      'Il découvre alors un coffre.',
    ],
    ['Le marin déplie la carte', 'Il marche vers la grotte', 'Il déplace la pierre', 'Il découvre le coffre'],
    'Cherche la carte au début ; « alors » marque la fin.',
  ),
  chrono(
    'La lettre',
    [
      'Nour écrit quelques lignes à son ami.',
      'Elle plie la feuille.',
      'Elle la ferme dans une enveloppe.',
      'Le lendemain, elle la poste.',
    ],
    ['Nour écrit', 'Elle plie la feuille', 'Elle ferme l’enveloppe', 'Elle poste la lettre'],
    'La mention « le lendemain » place l’envoi à la fin.',
  ),
  chrono(
    'La neige',
    [
      'La neige tombe toute la nuit.',
      'Au matin, Tom enfile ses bottes.',
      'Il court dans le jardin.',
      'Il façonne un bonhomme.',
    ],
    ['La neige tombe', 'Tom met ses bottes', 'Il court au jardin', 'Il fait un bonhomme'],
    'Observe la nuit puis le matin ; Tom s’habille avant de sortir.',
  ),
];

/** Récits qui reviennent en arrière : cinq faits à ranger du premier au dernier. */
export const RETOURS_ARRIERE: readonly Chronologie[] = [
  chrono(
    'La médaille',
    [
      'Sami serre sa médaille contre lui.',
      'Un an plus tôt, il savait à peine nager.',
      'Il s’était alors inscrit au club.',
      'Chaque mercredi, il s’était entraîné.',
      'La semaine dernière, il a gagné sa course.',
    ],
    ['Sami nage mal', 'Il rejoint le club', 'Il s’entraîne', 'Il gagne la course', 'Il serre la médaille'],
    'Repère « un an plus tôt » : le récit remonte au début.',
  ),
  chrono(
    'Le chat',
    [
      'Ce soir, Misti ronronne sur le canapé.',
      'La veille, il avait disparu.',
      'Juste après sa fuite, la famille avait collé des affiches.',
      'Ce matin, une voisine l’a rapporté.',
      'Avant tout cela, quelqu’un avait laissé la porte ouverte.',
    ],
    ['La porte reste ouverte', 'Misti disparaît', 'On colle des affiches', 'La voisine le rapporte', 'Misti ronronne'],
    'Cherche « avant tout cela » : c’est le premier fait.',
  ),
  chrono(
    'La statue',
    [
      'La statue trône aujourd’hui sur la place.',
      'Au départ, un sculpteur avait choisi un bloc de pierre.',
      'Pendant des mois, il l’avait taillé.',
      'Puis une charrette l’avait transportée jusqu’ici.',
      'Peu après, le maire l’avait inaugurée.',
    ],
    [
      'Il choisit le bloc',
      'Il taille la pierre',
      'Une charrette la transporte',
      'Le maire l’inaugure',
      'La statue trône',
    ],
    'Repère « au départ » : l’histoire commence là.',
  ),
  chrono(
    'Le refuge',
    [
      'Les randonneurs se réchauffent au refuge.',
      'Ils étaient partis à l’aube sous le soleil.',
      'Vers midi, le brouillard les avait surpris.',
      'Ils avaient alors perdu le sentier.',
      'Enfin, la cloche du refuge les avait guidés.',
    ],
    [
      'Ils partent à l’aube',
      'Le brouillard arrive',
      'Ils perdent le sentier',
      'La cloche les guide',
      'Ils se réchauffent',
    ],
    'Observe « étaient partis » : ce fait précède la ligne 1.',
  ),
  chrono(
    'Le jardin',
    [
      'Mamie cueille de belles tomates.',
      'En mars, elle avait semé les graines.',
      'Auparavant, elle avait retourné la terre.',
      'En mai, elle avait planté les jeunes pousses dehors.',
      'Tout l’été, elle les avait arrosées.',
    ],
    ['Elle retourne la terre', 'Elle sème', 'Elle plante dehors', 'Elle arrose', 'Elle cueille'],
    '« Auparavant » place la terre retournée avant les semis de mars.',
  ),
  chrono(
    'Le spectacle',
    [
      'Rose salue sous les applaudissements.',
      'En arrivant au théâtre, la peur l’avait presque paralysée.',
      'Trois semaines avant, elle avait reçu son rôle.',
      'Elle avait ensuite appris son texte.',
      'Juste avant d’entrer, une amie l’avait encouragée.',
    ],
    ['Rose reçoit son rôle', 'Elle apprend son texte', 'La peur la saisit', 'Son amie l’encourage', 'Rose salue'],
    'Remonte aux trois semaines avant, puis avance jusqu’au salut.',
  ),
  chrono(
    'La barque',
    [
      'La barque flotte de nouveau.',
      'Une nuit, une pierre avait percé sa coque.',
      'Au matin, le pêcheur avait vu le trou.',
      'Il était parti chercher du bois.',
      'Puis il avait cloué une planche.',
    ],
    [
      'La pierre perce la coque',
      'Le pêcheur voit le trou',
      'Il cherche du bois',
      'Il cloue la planche',
      'La barque flotte',
    ],
    'Lis la ligne 1 comme la fin : remonte ensuite aux causes.',
  ),
  chrono(
    'Le concours de cuisine',
    [
      'Karim reçoit un prix.',
      'La veille, il avait goûté sa sauce.',
      'Il avait grimacé : trop de sel !',
      'Il avait donc recommencé sa recette.',
      'Le jour même, le jury l’avait félicité.',
    ],
    ['Karim goûte sa sauce', 'Il fait la grimace', 'Il recommence', 'Le jury le félicite', 'Karim reçoit son prix'],
    'Repère la veille : il goûte puis grimace.',
  ),
];

/** Autres groupes du texte (ou presque) qui nomment le même personnage : des réponses justes. */
const AUTRES_NOMS: Readonly<Record<string, readonly string[]>> = {
  Basile: ['le magicien Basile', 'magicien Basile', 'le magicien'],
  Célestin: ['le petit frère', 'son petit frère', 'petit frère', 'le petit frère de Fanny'],
  Ursule: ['la grand-mère', 'sa grand-mère', 'grand-mère Ursule', 'la grand-mère de Joris'],
  Maëlle: ['la capitaine', 'capitaine Maëlle', 'la capitaine Maëlle'],
  Armand: ['le bibliothécaire', 'bibliothécaire', 'le bibliothécaire Armand'],
};

/** Reprise nominale : écrire le prénom que désigne un autre groupe de mots. */
const reprise = (titre: string, lignes: readonly string[], groupe: string, prenom: string, autre: string): Saisie => ({
  titre,
  lignes,
  question: `Qui est désigné par « ${groupe} » ?`,
  accepted: [prenom, ...(AUTRES_NOMS[prenom] ?? [])],
  pieges: [
    [
      autre,
      `Le prénom « ${autre} » est bien là, mais « ${groupe} » ne le désigne pas. Cherche le métier, l’âge ou le lien.`,
    ],
  ],
  preuve: `Relie « ${groupe} » à un prénom du texte.`,
});

export const REPRISES_6E: readonly Saisie[] = [
  reprise(
    'Au port',
    [
      'Alban est pêcheur, et Rosalie vend du pain.',
      'Chaque matin, la boulangère salue son voisin.',
      '« Le marin part tôt », dit-elle.',
    ],
    'la boulangère',
    'Rosalie',
    'Alban',
  ),
  reprise(
    'À l’atelier',
    ['Octave sculpte, Margaux peint.', 'Un jour, le sculpteur emprunte un pinceau à son amie.'],
    'le sculpteur',
    'Octave',
    'Margaux',
  ),
  reprise(
    'La visite',
    ['Joris reçoit sa grand-mère, Ursule.', 'Le garçon lui offre un dessin.', 'La vieille dame sourit.'],
    'la vieille dame',
    'Ursule',
    'Joris',
  ),
  reprise(
    'Le duel',
    ['Le chevalier Aymeric affronte le magicien Basile.', 'Soudain, l’enchanteur lance un sort.'],
    'l’enchanteur',
    'Basile',
    'Aymeric',
  ),
  reprise(
    'Le potager',
    ['Fanny a un petit frère, Célestin.', 'La fillette sème des radis, et le cadet les mange.'],
    'le cadet',
    'Célestin',
    'Fanny',
  ),
  reprise(
    'Le voyage',
    ['Maëlle, capitaine, embarque avec Ruben, son cuisinier.', 'La nuit venue, la commandante observe les étoiles.'],
    'la commandante',
    'Maëlle',
    'Ruben',
  ),
  reprise(
    'La forge',
    ['Thibaut forge des fers, Gisèle dresse des chevaux.', 'La dresseuse apporte son cheval au forgeron.'],
    'la dresseuse',
    'Gisèle',
    'Thibaut',
  ),
  reprise(
    'La bibliothèque',
    [
      'Armand, le bibliothécaire au gilet vert, conseille Louison.',
      'Le jeune lecteur repart avec trois livres.',
      'L’homme au gilet vert lui fait signe.',
    ],
    'l’homme au gilet vert',
    'Armand',
    'Louison',
  ),
];

/** Trou d'un texte long : étiquette, bonne réponse, deux erreurs plausibles. */
export interface TrouLong {
  readonly etiquette: string;
  readonly bon: string;
  readonly faux: readonly [string, string];
}

/** Texte long à compléter : trois listes, puis un mot à écrire. */
export interface Long {
  readonly titre: string;
  readonly lignes: readonly string[];
  readonly trous: readonly TrouLong[];
  readonly saisie: { readonly etiquette: string; readonly accepted: readonly string[] };
  /** Deux preuves : une bulle chacune. */
  readonly preuve: string;
}

const t = (etiquette: string, bon: string, f1: string, f2: string): TrouLong => ({ etiquette, bon, faux: [f1, f2] });
const long = (
  titre: string,
  lignes: readonly string[],
  trous: readonly TrouLong[],
  saisie: Long['saisie'],
  preuve: string,
): Long => ({ titre, lignes, trous, saisie, preuve });

export const LONGS_RECITS: readonly Long[] = [
  long(
    'Le phare',
    [
      'Depuis trois nuits, la lampe du phare reste éteinte.',
      'Le vieux gardien, Anselme, est couché avec la fièvre.',
      'Sa petite-fille Maud observe la mer qui grossit.',
      'Un navire approche des rochers dans l’obscurité.',
      'Pourtant, Maud n’a jamais allumé la grande lampe.',
      'Elle grimpe l’escalier en se rappelant les gestes de son grand-père.',
      'La lumière jaillit, et le bateau change de route.',
      'Au matin, le vieil homme apprend ce qu’elle a fait.',
    ],
    [
      t('Ce récit raconte surtout', 'une enfant qui sauve un navire', 'un gardien qui guérit', 'un bateau qui coule'),
      t('Maud monte au phare car', 'un navire approche des rochers', 'son grand-père l’y envoie', 'la mer est calme'),
      t(
        'Elle réussit grâce',
        'aux gestes appris de son grand-père',
        'à un livre trouvé sur place',
        'à l’aide d’un marin',
      ),
    ],
    { etiquette: 'Le prénom du « vieil homme » est', accepted: ['Anselme'] },
    'Cherche la ligne 2 pour « le vieil homme », puis les lignes 4 et 6.',
  ),
  long(
    'La carte',
    [
      'Capucine trouve une carte froissée dans un manteau.',
      'La carte appartient à son oncle Firmin, explorateur disparu depuis un mois.',
      'Une croix rouge marque une cabane, au nord de la forêt.',
      'Son frère Marceau juge le voyage inutile.',
      'La jeune fille part malgré tout avec le chien de la maison.',
      'Après deux heures de marche, le chien aboie près d’une porte.',
      'Derrière, l’explorateur, la jambe blessée, attend du secours.',
      'Marceau, prévenu par radio, arrive avec les voisins.',
    ],
    [
      t('Le but de Capucine est de', 'retrouver son oncle', 'vendre la carte', 'construire une cabane'),
      t('Son frère pense que le voyage est', 'sans intérêt', 'très urgent', 'déjà terminé'),
      t('La cabane est découverte grâce', 'au chien qui aboie', 'à la radio', 'aux voisins'),
    ],
    { etiquette: 'Le prénom de « l’explorateur » est', accepted: ['Firmin'] },
    'Relis la ligne 2 pour l’explorateur et la ligne 6 pour le chien.',
  ),
  long(
    'Le marché',
    [
      'Gaspard vend des pommes au marché de la ville.',
      'Ce matin-là, une cliente oublie sa bourse sur l’étal.',
      'Le marchand court derrière elle, mais la foule la cache.',
      'Il garde la bourse sans l’ouvrir et attend.',
      'Un voisin, Léandre, lui conseille de la garder pour lui.',
      'Gaspard refuse, et le soir il la porte au bureau des objets trouvés.',
      'Le lendemain, la dame revient le remercier avec un panier de poires.',
    ],
    [
      t('Le récit montre surtout', 'un marchand honnête', 'un voleur habile', 'une dame distraite et fâchée'),
      t(
        'Gaspard n’a pas rejoint la cliente car',
        'la foule la cache',
        'il ne voulait pas',
        'elle courait plus vite que lui',
      ),
      t('Le conseil du voisin est', 'refusé', 'suivi aussitôt', 'oublié'),
    ],
    { etiquette: 'Le prénom de celui qui est appelé « le marchand » est', accepted: ['Gaspard'] },
    'Relis les lignes 1 et 3 pour « le marchand », puis la ligne 6.',
  ),
  long(
    'La source',
    [
      'Le hameau de Pierrefine manque d’eau depuis l’été.',
      'Chaque soir, Ondine part avec deux seaux vers la montagne.',
      'Les habitants se moquent d’elle, car la source paraît à sec.',
      'Sous une roche, la bergère entend pourtant un léger clapotis.',
      'Elle creuse pendant des jours avec une vieille pioche.',
      'Un matin, un filet d’eau surgit enfin.',
      'Ceux qui riaient viennent remplir leurs cruches.',
    ],
    [
      t('Ondine continue de creuser car', 'elle entend de l’eau', 'le maire l’ordonne', 'on la paie'),
      t('Au début, les habitants la jugent avec', 'moquerie', 'admiration', 'inquiétude'),
      t('À la fin, les habitants', 'profitent de son travail', 'abandonnent le hameau', 'rebouchent le trou'),
    ],
    { etiquette: 'Le prénom de « la bergère » est', accepted: ['Ondine'] },
    'Relis les lignes 2 et 4 pour la bergère, puis la fin.',
  ),
  long(
    'L’horloge',
    [
      'Au sommet de la tour, l’horloge s’est arrêtée à minuit.',
      'L’horloger Barnabé a perdu sa clé de remontage.',
      'La fête du village commence demain au premier coup de midi.',
      'Son apprentie Solène fouille l’atelier de fond en comble.',
      'Elle ne trouve rien, mais remarque un moule en cire.',
      'Avec ce moule, ils fondent une nouvelle clé.',
      'À midi, les douze coups retentissent sur la place.',
    ],
    [
      t('Le problème de départ est', 'une horloge arrêtée', 'une fête annulée', 'un atelier brûlé'),
      t('Solène aide Barnabé en découvrant', 'un moule en cire', 'l’ancienne clé', 'une autre horloge'),
      t('À la fin, la fête', 'peut commencer à l’heure', 'est repoussée', 'se déroule sans horloge'),
    ],
    { etiquette: 'Le prénom de « l’apprentie » est', accepted: ['Solène'] },
    'Suis le problème, la découverte et le dernier coup de midi.',
  ),
  long(
    'La traversée',
    [
      'Clovis doit porter un remède de l’autre côté du lac.',
      'Le vent se lève quand il s’installe dans la barque.',
      'La passeuse Hermine refuse d’abord de partir.',
      'Le garçon lui explique que sa sœur est malade.',
      'Alors la femme saisit les rames sans un mot.',
      'Ils accostent trempés, juste avant l’orage.',
      'Le soir même, la fillette va déjà mieux.',
    ],
    [
      t('Hermine change d’avis car', 'une enfant est malade', 'le vent tombe', 'le lac est gelé'),
      t('La passeuse accepte', 'en silence', 'en réclamant de l’argent', 'en chantant'),
      t('Le récit se termine sur', 'une amélioration de la santé', 'un naufrage', 'un retour au point de départ'),
    ],
    { etiquette: 'Le prénom de « la passeuse » est', accepted: ['Hermine'] },
    'Cherche la raison donnée à la ligne 4, puis la réaction.',
  ),
];

// ───────────────────────── 2. L'implicite ─────────────────────────

const devine = (
  question: string,
  lignes: readonly string[],
  bon: string,
  faux: Choix['faux'],
  preuve: string,
): Choix => ({ titre: 'Le texte', lignes, question, bon, faux, preuve });

export const IMPLICITES_SIMPLES: readonly Choix[] = [
  devine(
    'Quel temps fait-il ?',
    ['Julie ouvre son parapluie et saute par-dessus une flaque.'],
    'Il pleut ou vient de pleuvoir.',
    [
      ['Il fait un grand soleil sec.', 'Un parapluie et une flaque indiquent la pluie.'],
      ['Il neige abondamment.', 'Aucun flocon : une flaque, c’est de l’eau.'],
    ],
    'Observe le parapluie et la flaque.',
  ),
  devine(
    'Que ressent Noé ?',
    ['Noé serre les poings et claque la porte de sa chambre.'],
    'De la colère.',
    [
      ['De la joie.', 'Quelqu’un de joyeux ne claque pas la porte.'],
      ['De la fatigue.', 'Les poings serrés ne montrent pas la fatigue.'],
    ],
    'Observe ses poings et la porte claquée.',
  ),
  devine(
    'Où se trouve le personnage ?',
    ['Il choisit un roman sur l’étagère et chuchote pour demander sa carte d’emprunt.'],
    'Dans une bibliothèque.',
    [
      ['Dans une piscine.', 'On n’y emprunte pas de romans.'],
      ['Au stade.', 'Au stade, on crie plutôt qu’on chuchote.'],
    ],
    'Relie l’étagère, le roman et la carte d’emprunt.',
  ),
  devine(
    'À quel moment de la journée sommes-nous ?',
    ['Les lampadaires s’allument et les hiboux commencent à hululer.'],
    'À la tombée de la nuit.',
    [
      ['En plein midi.', 'À midi, les lampadaires restent éteints.'],
      ['Au début de l’après-midi.', 'Les hiboux se manifestent à la nuit.'],
    ],
    'Pense au moment où les lampadaires s’allument.',
  ),
  devine(
    'Que s’est-il sans doute passé ?',
    ['La vitre est brisée et un ballon gît sur le tapis du salon.'],
    'Le ballon a cassé la vitre.',
    [
      ['Quelqu’un a lavé la vitre.', 'Une vitre lavée n’est pas brisée.'],
      ['Le tapis a été déroulé.', 'Cela n’explique ni la vitre ni le ballon.'],
    ],
    'Relie la vitre brisée au ballon trouvé à côté.',
  ),
  devine(
    'Quel métier exerce cette femme ?',
    ['Elle écoute le cœur du patient, puis rédige une ordonnance.'],
    'Médecin.',
    [
      ['Cuisinière.', 'Une cuisinière n’écoute pas le cœur d’un patient.'],
      ['Mécanicienne.', 'Une ordonnance concerne la santé.'],
    ],
    'Observe le cœur, le patient et l’ordonnance.',
  ),
  devine(
    'Que ressent Élise ?',
    ['Élise relit la liste des reçus, trouve son nom et bondit de sa chaise.'],
    'Une grande joie.',
    [
      ['Une profonde tristesse.', 'Voir son nom parmi les reçus est une bonne nouvelle.'],
      ['De l’ennui.', 'Bondir de sa chaise ne montre pas l’ennui.'],
    ],
    'Pense à ce que signifie être sur la liste des reçus.',
  ),
  devine(
    'Quelle saison est-ce ?',
    ['Les feuilles rousses tapissent l’allée et les écoliers reprennent le chemin des cours.'],
    'L’automne.',
    [
      ['Le printemps.', 'Au printemps, les feuilles poussent et sont vertes.'],
      ['L’hiver enneigé.', 'Aucune neige : les feuilles tombent seulement.'],
    ],
    'Relie les feuilles rousses à la rentrée.',
  ),
];

export const IMPLICITES_PROCHES: readonly Choix[] = [
  devine(
    'Que peut-on comprendre ?',
    ['« Tu as encore mis tes chaussures sur le canapé », soupire papa en prenant un chiffon.'],
    'Papa est contrarié et va nettoyer.',
    [
      ['Papa est ravi de voir les chaussures.', '« Soupire » et « encore » montrent la contrariété.'],
      ['Papa cherche ses propres chaussures.', 'Il parle des chaussures de la personne à qui il s’adresse.'],
      ['Papa va acheter un canapé.', 'Le chiffon sert à nettoyer, pas à acheter.'],
    ],
    'Observe « soupire », « encore » et le chiffon.',
  ),
  devine(
    'Pourquoi Lucas rentre-t-il tard ?',
    ['Lucas rentre à la nuit, les genoux verts, un ballon sous le bras.'],
    'Il a joué dehors sur l’herbe.',
    [
      ['Il a repeint un mur en vert.', 'Un ballon et des genoux verts évoquent le jeu sur l’herbe.'],
      ['Il était à la piscine.', 'La piscine ne verdit pas les genoux.'],
      ['Il a travaillé dans une bibliothèque.', 'Un ballon n’a rien à voir avec cela.'],
    ],
    'Relie les genoux verts et le ballon.',
  ),
  devine(
    'Que ressent sans doute Maya avant d’entrer ?',
    ['Maya essuie ses mains moites, répète son texte tout bas et fixe la porte de la scène.'],
    'De la peur avant d’entrer en scène.',
    [
      ['De l’impatience tranquille.', 'Les mains moites et la répétition inquiète montrent la peur de se tromper.'],
      ['De la colère contre le public.', 'Aucune parole fâchée n’apparaît.'],
      ['De l’ennui.', 'Elle se prépare avec tension, elle ne s’ennuie pas.'],
    ],
    'Observe les mains moites et le texte répété.',
  ),
  devine(
    'Que comprend-on sur la maison ?',
    ['Le courrier déborde de la boîte et une épaisse poussière couvre les volets clos.'],
    'Personne n’y est venu depuis longtemps.',
    [
      ['La famille vient de partir ce matin.', 'La poussière épaisse et le courrier accumulé prennent du temps.'],
      ['Des voisins y font la fête.', 'Les volets sont clos et poussiéreux.'],
      ['La maison est en train d’être construite.', 'Un chantier n’aurait pas de courrier accumulé.'],
    ],
    'Pense au temps nécessaire pour tant de courrier.',
  ),
  devine(
    'Que comprend-on ?',
    ['Grand-père sort ses lunettes, rapproche le journal, puis demande qu’on allume la lampe.'],
    'Il voit mal pour lire.',
    [
      ['Il veut dormir.', 'Pour dormir, on n’allume pas la lampe.'],
      ['Il cherche un journal disparu.', 'Le journal est dans ses mains.'],
      ['Il a trop chaud.', 'Rien ne parle de chaleur.'],
    ],
    'Relie les lunettes, le journal rapproché et la lampe.',
  ),
  devine(
    'Que vient de faire la famille ?',
    ['Des cartons encombrent l’entrée et le chat inspecte chaque pièce, méfiant.'],
    'Elle vient de déménager.',
    [
      ['Elle vient de fêter un anniversaire.', 'Des cartons et un chat qui découvre les lieux n’évoquent pas la fête.'],
      ['Elle rentre de vacances.', 'Le chat ne connaîtrait pas la maison : il la découvre.'],
      ['Elle vend son chat.', 'Le chat explore, rien ne parle de vente.'],
    ],
    'Pense à ce que signifie un chat qui découvre chaque pièce.',
  ),
  devine(
    'Que pense probablement Rémi de ce plat ?',
    ['Rémi repousse son assiette, boit un grand verre d’eau et dit : « C’est… original. »'],
    'Il ne l’aime pas vraiment.',
    [
      ['Il le trouve délicieux.', 'Repousser l’assiette montre le contraire d’un régal.'],
      ['Il a très faim.', 'Quelqu’un d’affamé ne repousse pas son assiette.'],
      ['Il veut la recette pour demain.', '« Original » est ici une façon polie d’éviter de critiquer.'],
    ],
    'Compare ses gestes et sa parole polie.',
  ),
  devine(
    'Où se déroule la scène ?',
    ['« Attachez vos ceintures », annonce la voix, tandis que les nuages défilent sous le hublot.'],
    'Dans un avion.',
    [
      ['Dans une voiture.', 'Les nuages sont sous le hublot : on vole.'],
      ['Dans un train.', 'Un train ne passe pas au-dessus des nuages.'],
      ['Sur un bateau.', 'Un bateau n’est pas au-dessus des nuages.'],
    ],
    'Observe les nuages vus par le hublot.',
  ),
];

const enigme = (
  question: string,
  lignes: readonly string[],
  accepted: readonly string[],
  pieges: Saisie['pieges'],
  preuve: string,
): Saisie => ({ titre: 'Le texte', lignes, question, accepted, pieges, preuve });

/** Une réponse à déduire et à écrire. */
export const ENIGMES_6E: readonly Saisie[] = [
  enigme(
    'Dans quel lieu sommes-nous ?',
    ['L’odeur du chlore flotte, un sifflet retentit et des nageurs plongent dans les couloirs d’eau.'],
    ['piscine', 'la piscine', 'à la piscine', 'une piscine', 'dans une piscine', 'dans la piscine'],
    [['la mer', 'Les couloirs et l’odeur de chlore ne sont pas ceux de la mer.']],
    'Relie le chlore, le sifflet et les couloirs d’eau.',
  ),
  enigme(
    'Quel métier fait cet homme ?',
    ['Il pétrit la pâte avant l’aube, enfourne les miches et vend des croissants tièdes.'],
    [
      'boulanger',
      'un boulanger',
      'le boulanger',
      'il est boulanger',
      'boulanger-pâtissier',
      'boulanger pâtissier',
      'un boulanger-pâtissier',
      'un boulanger pâtissier',
    ],
    [['cuisinier', 'Les miches et les croissants désignent un métier du pain.']],
    'Relie la pâte, les miches et les croissants.',
  ),
  enigme(
    'De quel instrument joue Léna ?',
    ['Léna enfonce les touches noires et blanches ; à chaque note, un petit marteau frappe une corde.'],
    ['piano', 'du piano', 'le piano', 'un piano', 'au piano', 'de piano', 'elle joue du piano'],
    [
      ['la guitare', 'Une guitare a des cordes à pincer, sans touches ni marteaux.'],
      ['l’orgue', 'L’orgue envoie de l’air dans des tuyaux : il n’a pas de marteaux.'],
    ],
    'Observe les touches et le marteau qui frappe une corde.',
  ),
  enigme(
    'À quel endroit sommes-nous ?',
    ['Un guichet vend des billets, un lion rugit derrière un fossé et des girafes broutent les branches.'],
    [
      'zoo',
      'au zoo',
      'le zoo',
      'un zoo',
      'dans un zoo',
      'parc zoologique',
      'un parc zoologique',
      'parc animalier',
      'un parc animalier',
      'dans le zoo',
      'le parc zoologique',
      'au parc zoologique',
      'dans un parc zoologique',
      'le parc animalier',
      'au parc animalier',
      'dans un parc animalier',
    ],
    [['la savane', 'Il y a un guichet et un fossé : les animaux sont enfermés.']],
    'Relie le guichet, le fossé et les animaux.',
  ),
  enigme(
    'Quel métier exerce cette personne ?',
    ['Elle porte un casque, déroule la lance à eau et grimpe à la grande échelle vers les flammes.'],
    [
      'pompier',
      'pompière',
      'un pompier',
      'une pompière',
      'sapeur-pompier',
      'un sapeur-pompier',
      'sapeur pompier',
      'un sapeur pompier',
      'elle est pompier',
      'elle est pompière',
    ],
    [['maçon', 'Un maçon utilise une échelle, mais pas de lance contre les flammes.']],
    'Relie la lance à eau, l’échelle et les flammes.',
  ),
  enigme(
    'Quel temps fait-il ?',
    ['Les toits disparaissent sous le blanc, les pas crissent et les enfants roulent de grosses boules.'],
    [
      'il neige',
      'neige',
      'la neige',
      'temps de neige',
      'un temps de neige',
      'de la neige',
      'neigeux',
      'temps neigeux',
      'un temps neigeux',
    ],
    [['il pleut', 'La pluie ne laisse pas les toits blancs et ne fait pas crisser les pas.']],
    'Relie le blanc, les pas qui crissent et les boules.',
  ),
  enigme(
    'Dans quel lieu se déroule la scène ?',
    ['La cloche sonne, les cartables s’empilent et une surveillante compte les élèves sous le préau.'],
    [
      'école',
      'l’école',
      'à l’école',
      'une école',
      'dans une école',
      'collège',
      'le collège',
      'un collège',
      'au collège',
      'cour de récréation',
      'la cour de récréation',
      'lycée',
      'au lycée',
      'un lycée',
      'le lycée',
      'dans un lycée',
      'dans l’école',
      'dans un collège',
      'dans le collège',
      'la cour',
      'dans la cour',
      'cour d’école',
      'la cour d’école',
      'une cour d’école',
      'dans la cour d’école',
      'dans une cour d’école',
      'une cour de récréation',
      'dans la cour de récréation',
      'dans une cour de récréation',
    ],
    [['la gare', 'Les cartables et les élèves ne désignent pas une gare.']],
    'Observe la cloche, les cartables et le préau.',
  ),
  enigme(
    'Quel animal est caché ?',
    ['La nuit, deux yeux jaunes brillent dans l’arbre ; un « hou-hou » grave résonne.'],
    ['hibou', 'un hibou', 'le hibou', 'une chouette', 'chouette', 'la chouette'],
    [['un chat', 'Un chat miaule : il ne pousse pas de « hou-hou ».']],
    'Écoute le cri et observe les yeux dans la nuit.',
  ),
];

/** Fausse piste : un détail trompe, un autre tranche. */
export const FAUSSES_PISTES: readonly Saisie[] = [
  enigme(
    'Qui a mangé le gâteau ?',
    [
      'Le gâteau a disparu. Bruno a de la farine sur le nez, car il a aidé à cuisiner.',
      'Sa sœur Elsa, elle, a des miettes de chocolat sur le col.',
    ],
    [
      'Elsa',
      'sa sœur',
      'sa sœur Elsa',
      'la sœur',
      'la sœur de Bruno',
      'sa soeur',
      'sa soeur Elsa',
      'la soeur',
      'la soeur de Bruno',
    ],
    [['Bruno', 'La farine vient de la cuisine : ce sont les miettes qui prouvent qu’on a mangé.']],
    'Compare les deux traces : l’une vient de la cuisine, l’autre du repas.',
  ),
  enigme(
    'Qui vient de sortir de l’eau ?',
    [
      'Karim porte un maillot, mais il est sec de la tête aux pieds.',
      'Iris, en jean, dégouline sur le carrelage et claque des dents.',
    ],
    ['Iris'],
    [['Karim', 'Un maillot ne suffit pas : il est sec, il n’a pas encore nagé.']],
    'Demande-toi qui est mouillé, pas qui est habillé pour nager.',
  ),
  enigme(
    'Qui a couru jusqu’ici ?',
    [
      'Adèle tient ses chaussures de course, mais respire calmement.',
      'Victor, en chemise, est rouge et à bout de souffle.',
    ],
    ['Victor'],
    [['Adèle', 'Elle porte des chaussures de course à la main, sans être essoufflée.']],
    'Cherche qui montre les effets de l’effort.',
  ),
  enigme(
    'Qui vient de jardiner ?',
    [
      'Fabrice porte un grand chapeau de paille, pour le soleil.',
      'Noémie a de la terre sous les ongles et un sécateur dans la poche.',
    ],
    ['Noémie'],
    [['Fabrice', 'Le chapeau protège du soleil : il ne prouve aucun travail au jardin.']],
    'Repère les traces du travail de la terre.',
  ),
  enigme(
    'Qui a peint le portail ?',
    [
      'Yvon tient le pinceau, propre et sec, qu’on lui a prêté.',
      'Sa voisine Rachel a les mains tachées de bleu et le portail est bleu frais.',
    ],
    ['Rachel', 'sa voisine', 'sa voisine Rachel', 'la voisine', 'la voisine Rachel'],
    [['Yvon', 'Son pinceau est propre et sec : il n’a pas servi.']],
    'Compare le pinceau propre et les mains tachées.',
  ),
  enigme(
    'Qui a pris le vélo ?',
    [
      'Marius a gardé son casque sur la tête toute la matinée, assis au salon.',
      'Chloé revient avec un genou écorché et de la boue sur le pantalon ; le vélo est crotté.',
    ],
    ['Chloé'],
    [['Marius', 'Un casque ne prouve rien : il est resté assis au salon.']],
    'Cherche qui porte les mêmes traces de boue que le vélo.',
  ),
  enigme(
    'Qui a lu la lettre ?',
    [
      'L’enveloppe est ouverte. Basile jure ne pas savoir lire l’anglais, et la lettre est en anglais.',
      'Pourtant, il cite à voix haute la date du rendez-vous écrite dedans, puis rougit.',
    ],
    ['Basile'],
    [['personne', 'La date n’est écrite que dans la lettre : quelqu’un l’a donc lue.']],
    'Demande-toi comment il connaît la date.',
  ),
  enigme(
    'Qui part en voyage ?',
    [
      'Simone prépare la valise de son mari, qui l’attend à la porte avec les billets.',
      'Elle reste pour garder la maison et lui souhaite bonne route.',
    ],
    ['son mari', 'le mari', 'mari', 'le mari de Simone'],
    [['Simone', 'Elle prépare la valise, mais elle reste à la maison.']],
    'Cherche qui part, pas qui prépare la valise.',
  ),
];

/** Situations à relier à ce qu'elles laissent comprendre (déductions courtes). */
export const PAIRES_6E: readonly (readonly [string, string])[] = [
  ['Il bâille sans cesse.', 'Il a sommeil'],
  ['La vapeur monte de la casserole.', 'L’eau chauffe'],
  ['Elle rougit et baisse les yeux.', 'Elle est gênée'],
  ['Il compte et recompte son argent.', 'Il craint d’en manquer'],
  ['Les valises attendent près de la porte.', 'Un départ approche'],
  ['La salle se lève et applaudit.', 'Le spectacle a plu'],
  ['Elle enfile gants et écharpe.', 'Il fait froid'],
  ['Les bougies brillent sur le gâteau.', 'C’est un anniversaire'],
  ['Il relit trois fois la consigne.', 'Il n’a pas tout compris'],
  ['Le chien gratte à la porte.', 'Il veut sortir'],
];

export const LONGS_INFERENCE: readonly Long[] = [
  long(
    'La visite surprise',
    [
      'Depuis ce matin, Mamie sort la nappe brodée.',
      'Elle astique les verres et vérifie l’heure sans cesse.',
      'Au four, le gratin préféré de son fils dore doucement.',
      'Quand une voiture s’arrête, elle se précipite à la fenêtre.',
      'Un uniforme apparaît : elle porte la main à sa bouche.',
      'Puis elle ouvre les bras et pleure en riant.',
    ],
    [
      t('Mamie attend', 'son fils', 'le facteur', 'un médecin'),
      t('Elle surveille l’heure car', 'elle est impatiente', 'sa montre est cassée', 'elle doit partir'),
      t('Ses larmes montrent', 'une émotion heureuse', 'de la douleur', 'de la colère'),
    ],
    { etiquette: 'La personne tant attendue porte un', accepted: ['uniforme'] },
    'Relie le plat préféré, l’attente et les larmes mêlées de rire.',
  ),
  long(
    'Le mot sur la table',
    [
      'Tristan rentre de l’école, il trouve la cuisine vide.',
      'Un mot dit : « Nous sommes chez le vétérinaire. »',
      'La gamelle est pleine, et le panier de Plume est vide.',
      'Tristan pose son sac sans goûter.',
      'Il s’assoit près de la porte et tord le bord de son pull.',
      'Quand les clés tournent, il bondit.',
      'Sa mère entre, un petit pansement dépasse de la cage.',
    ],
    [
      t('Plume est sans doute', 'un animal de la maison', 'un voisin', 'un professeur'),
      t('Tristan ne mange pas parce qu’il est', 'inquiet', 'rassasié', 'content'),
      t('Le pansement montre que Plume', 'a été soigné', 'a gagné un prix', 'va déménager'),
    ],
    { etiquette: 'Plume revient de chez le', accepted: ['vétérinaire', 'veterinaire'] },
    'Associe le vétérinaire, le panier vide et l’attente près de la porte.',
  ),
  long(
    'La nuit au camp',
    [
      'La lampe de Basile vacille puis s’éteint.',
      'Autour de la tente, quelque chose gratte la toile.',
      'Il retient sa respiration et serre son sac de couchage.',
      'Un grognement s’approche, suivi d’un bruit de papier froissé.',
      'Au matin, des empreintes rondes entourent le sac de biscuits.',
      'Le paquet est vide, et Basile éclate de rire.',
    ],
    [
      t('Pendant la nuit, Basile éprouve', 'de la peur', 'de la joie', 'de l’ennui'),
      t('Le visiteur cherchait', 'de la nourriture', 'la lampe', 'un abri pour dormir'),
      t('Au matin, Basile comprend que le danger était', 'faible', 'immense', 'toujours là'),
    ],
    {
      etiquette: 'Le visiteur de la nuit a mangé les',
      accepted: ['biscuits', 'gâteaux secs', 'gâteaux'],
    },
    'Relie les bruits de la nuit aux traces du matin.',
  ),
  long(
    'La lettre du collège',
    [
      'Amandine découvre une enveloppe à son nom.',
      'Elle la retourne, la pose, puis la reprend.',
      'Son père propose de l’ouvrir ; elle secoue la tête.',
      'Elle déchire enfin le papier d’un geste sec.',
      'Ses yeux parcourent la page et s’arrêtent sur un mot.',
      'Elle saute au cou de son père et réclame le téléphone pour appeler son amie.',
    ],
    [
      t('Avant d’ouvrir, Amandine est', 'anxieuse', 'indifférente', 'ravie'),
      t('La nouvelle est', 'bonne', 'mauvaise', 'sans importance'),
      t('Elle veut téléphoner pour', 'partager sa joie', 'demander pardon', 'annuler un rendez-vous'),
    ],
    { etiquette: 'Au téléphone, la nouvelle sera pour son', accepted: ['amie'] },
    'Observe ses hésitations, puis son geste après la lecture.',
  ),
  long(
    'Le potager',
    [
      'Chaque matin, Papi inspecte ses salades.',
      'Aujourd’hui, les feuilles sont trouées et luisantes.',
      'Il suit du doigt un ruban argenté sur la terre.',
      'Sous une planche, il découvre de petites coquilles.',
      'Le soir, il répand de la cendre autour des plants.',
      'Le lendemain, il sourit devant des feuilles intactes.',
    ],
    [
      t('Les feuilles sont abîmées par', 'des escargots', 'le vent', 'un chien'),
      t('Le ruban argenté est', 'une trace laissée par eux', 'un fil de couture', 'une rivière'),
      t('La cendre a', 'protégé les salades', 'abîmé les plants', 'attiré les animaux'),
    ],
    { etiquette: 'Pour protéger ses plants, Papi utilise de la', accepted: ['cendre'] },
    'Relie les trous, la trace argentée et les coquilles.',
  ),
  long(
    'Le match',
    [
      'Les joueurs rentrent aux vestiaires, la tête basse.',
      'Le maillot de Solal est trempé et plein de terre.',
      'L’entraîneur range les ballons sans dire un mot.',
      'Sur le tableau, on lit encore « 4 » du côté adverse et « 1 » du leur.',
      'Puis le capitaine propose : « Samedi, on se rattrape ! »',
      'Des sourires reviennent peu à peu.',
    ],
    [
      t('L’équipe de Solal a', 'perdu', 'gagné', 'fait match nul'),
      t('Au début, les joueurs sont', 'déçus', 'fiers', 'surexcités'),
      t('Le capitaine veut', 'redonner du courage', 'arrêter le sport', 'gronder les joueurs'),
    ],
    { etiquette: 'L’écart entre les deux scores est (écris un nombre)', accepted: ['3', 'trois'] },
    'Compare les deux scores, puis observe les visages à la fin.',
  ),
];

// ───────────────────────── 3. Genres littéraires ─────────────────────────

export type Genre = 'conte' | 'mythe' | 'fable' | 'poeme' | 'theatre' | 'documentaire';

export const GENRES: Readonly<
  Record<Genre, { readonly nom: string; readonly critere: string; readonly accepted: readonly string[] }>
> = {
  conte: {
    nom: 'un conte',
    critere: 'un récit imaginaire avec du merveilleux',
    accepted: ['conte', 'un conte', 'le conte', 'conte merveilleux', 'un conte merveilleux'],
  },
  mythe: {
    nom: 'un mythe',
    critere: 'un récit ancien qui explique l’origine de quelque chose, avec des dieux',
    accepted: ['mythe', 'un mythe', 'le mythe'],
  },
  fable: {
    nom: 'une fable',
    critere: 'un court récit qui se termine par une morale',
    accepted: ['fable', 'une fable', 'la fable'],
  },
  poeme: {
    nom: 'un poème',
    critere: 'un texte en vers, avec souvent des rimes',
    accepted: ['poème', 'un poème', 'le poème', 'poésie', 'une poésie', 'de la poésie'],
  },
  theatre: {
    nom: 'du théâtre',
    critere: 'des noms de personnages devant leurs paroles, avec des indications de jeu',
    accepted: [
      'théâtre',
      'du théâtre',
      'le théâtre',
      'pièce de théâtre',
      'une pièce de théâtre',
      'scène de théâtre',
      'une scène de théâtre',
    ],
  },
  documentaire: {
    nom: 'un texte documentaire',
    critere: 'des informations sur le réel, sans histoire inventée',
    accepted: ['documentaire', 'un documentaire', 'texte documentaire', 'un texte documentaire'],
  },
};

export interface ExtraitGenre {
  readonly genre: Genre;
  readonly lignes: readonly string[];
  readonly preuve: string;
}

const ex = (genre: Genre, preuve: string, ...lignes: string[]): ExtraitGenre => ({ genre, lignes, preuve });

/** Extraits typiques. */
export const EXTRAITS_TYPES: readonly ExtraitGenre[] = [
  ex(
    'poeme',
    'Observe les vers : les fins de lignes riment.',
    'Le soir descend sur la colline,',
    'La lune y pose un fil d’argent,',
    'Et dans les herbes s’incline',
    'Un souffle doux et diligent.',
  ),
  ex(
    'poeme',
    'Observe les vers et les rimes.',
    'Petite pluie sur le chemin,',
    'Tu fais chanter le vieux moulin,',
    'Et sous ta goutte qui s’enfuit',
    'La fleur s’éveille dans la nuit.',
  ),
  ex(
    'theatre',
    'Repère le nom du personnage devant chaque parole.',
    'LE ROI. — Qu’on m’apporte ma couronne !',
    'LA SERVANTE (inquiète). — Majesté, elle a disparu.',
    'LE ROI. — Disparu ?',
  ),
  ex(
    'theatre',
    'Repère les noms et la didascalie entre parenthèses.',
    'LÉONIE (à voix basse). — Ne fais aucun bruit.',
    'GASPARD. — Qui est là ?',
    'LÉONIE. — Le gardien !',
  ),
  ex(
    'conte',
    'Repère « Il était une fois » et la formule magique.',
    'Il était une fois une petite meunière.',
    'Un soir, une fée lui offrit une noisette magique.',
    '« Brise-la quand tu auras peur », dit la fée.',
  ),
  ex(
    'conte',
    'Repère l’objet magique qui fait des prodiges.',
    'Il était une fois un pauvre bûcheron.',
    'Sa hache parlait chaque nuit.',
    'Elle lui promit trois souhaits.',
  ),
  ex(
    'documentaire',
    'Repère les informations pratiques, sans histoire.',
    'Le centre de documentation du collège des Lilas ouvre à huit heures.',
    'Il prête deux livres à la fois.',
    'Chaque prêt dure quinze jours.',
  ),
  ex(
    'documentaire',
    'Repère des faits annoncés, sans histoire.',
    'La cantine du collège des Lilas propose deux services.',
    'Le premier commence à midi.',
    'Chaque élève présente sa carte à l’entrée.',
  ),
  ex(
    'fable',
    'Repère la leçon annoncée par « Morale ».',
    'Un corbeau se moquait d’une tortue trop lente.',
    'Il s’endormit, et elle arriva la première.',
    'Morale : la constance vaut mieux que la vantardise.',
  ),
  ex(
    'mythe',
    'Repère les dieux et l’explication d’un phénomène.',
    'Au commencement, le dieu du ciel pleurait chaque matin.',
    'Ses larmes devinrent la rosée.',
    'Depuis ce temps, les prés brillent à l’aube.',
  ),
];

/** Extraits à distinguer : conte, mythe, fable ou documentaire. */
export const EXTRAITS_PROCHES: readonly ExtraitGenre[] = [
  ex(
    'mythe',
    'Cherche le dieu et le « depuis ce jour ».',
    'La déesse des eaux voulut calmer le soleil.',
    'Elle jeta son voile bleu entre eux.',
    'Depuis ce jour, les nuits sont fraîches.',
  ),
  ex(
    'mythe',
    'Cherche les dieux et l’origine d’un lieu.',
    'Quand les dieux se partagèrent la terre, un géant frappa le sol.',
    'Une vallée s’ouvrit sous son poing.',
    'C’est ainsi que naquit la première rivière.',
  ),
  ex(
    'conte',
    'Cherche la sorcière, la métamorphose et l’aventure d’un héros.',
    'Une sorcière changea le prince en grenouille.',
    'Il traversa trois forêts pour retrouver sa forme.',
    'Au bout du chemin, une bergère l’embrassa.',
  ),
  ex(
    'conte',
    'Cherche le merveilleux : un objet parle.',
    'La marmite de la vieille femme se remit à chanter.',
    'Elle ordonna à la fillette de suivre la mélodie.',
    'La fillette y découvrit un château de sucre.',
  ),
  ex(
    'fable',
    'Cherche les animaux et la morale.',
    'Une fourmi refusa d’aider un hanneton imprévoyant.',
    'L’hiver venu, la fourmi se retrouva seule, sans personne pour porter sa récolte.',
    'Morale : qui n’aide personne reste seul.',
  ),
  ex(
    'fable',
    'Cherche la leçon finale.',
    'Un lièvre vantait ses longues oreilles devant un hérisson.',
    'Un chasseur les aperçut dans les herbes.',
    'Morale : trop se montrer attire le danger.',
  ),
  ex(
    'documentaire',
    'Cherche des faits expliqués et des termes précis.',
    'Un dictionnaire range les mots dans l’ordre alphabétique.',
    'Chaque mot est suivi de ses sens.',
    'Les sens sont souvent numérotés.',
  ),
  ex(
    'documentaire',
    'Cherche des explications valables pour tous.',
    'Les atlas rassemblent des cartes.',
    'Chaque carte porte une légende.',
    'Cette légende explique les signes utilisés.',
  ),
];

/** Pièges : un genre ressemble à un autre. */
export const EXTRAITS_PIEGES: readonly ExtraitGenre[] = [
  ex(
    'poeme',
    'Observe la forme : il raconte, mais en vers.',
    'Un vieux marin quitta le port,',
    'Il chercha loin son beau trésor,',
    'Mais ne trouva que le silence',
    'Et le roulis de l’espérance.',
  ),
  ex(
    'conte',
    'Observe : une fée et des bottes magiques, mais aucune morale ne conclut.',
    'Un petit hérisson rencontra une fée sous la mousse.',
    'Elle lui donna des bottes qui couraient toutes seules.',
    'Il partit alors à la recherche de son frère disparu.',
  ),
  ex(
    'conte',
    'Observe : des paroles existent, mais un narrateur raconte.',
    '« Qui frappe à ma porte ? » demanda l’ogre.',
    '« C’est moi, la petite voyageuse », répondit une voix.',
    'L’ogre ouvrit et vit un anneau magique briller.',
  ),
  ex(
    'mythe',
    'Observe : des animaux apparaissent, mais le texte explique une origine.',
    'Autrefois, les dieux donnèrent la nuit au hibou.',
    'Il devait veiller sur le sommeil des vivants.',
    'Depuis ce temps, le hibou dort le jour.',
  ),
  ex(
    'fable',
    'Observe : un narrateur raconte, puis une leçon conclut.',
    '« Je suis le plus fort », répétait le roseau.',
    'Une tempête le coucha, tandis que l’herbe pliait sans se briser.',
    'Morale : celui qui se vante tombe souvent.',
  ),
  ex(
    'documentaire',
    'Observe : des détails précis, mais aucun personnage inventé.',
    'Le club jardin du collège des Lilas compte douze membres.',
    'Il se réunit le jeudi à midi.',
    'Une serre abrite ses semis.',
  ),
  ex(
    'theatre',
    'Observe : une histoire, mais écrite en répliques avec didascalies.',
    'LE CONTEUR (assis sur un banc). — Il était une fois un roi.',
    'L’ENFANT. — Un roi triste ?',
    'LE CONTEUR (riant). — Un roi bavard !',
  ),
  ex(
    'theatre',
    'Observe : les noms précèdent les paroles, même avec des vers.',
    'PIERROT (levant les yeux). — La lune est ronde,',
    'COLOMBINE. — Elle éclaire le monde.',
    'PIERROT. — Et moi, je la regarde.',
  ),
];

export const LONGS_GENRES: readonly Long[] = [
  long(
    'Extrait A',
    [
      'Au commencement, le monde n’avait pas de jour.',
      'La déesse Aube ouvrit un coffre d’or.',
      'La lumière s’échappa et grimpa dans le ciel.',
      'Le dieu de la nuit, furieux, voulut la reprendre.',
      'Ils se partagèrent alors le temps.',
      'Depuis ce jour, le soir succède au matin.',
    ],
    [
      t('Ce texte est', 'un mythe', 'une fable', 'un texte documentaire'),
      t(
        'Il cherche à expliquer',
        'l’alternance du jour et de la nuit',
        'la forme des montagnes',
        'le bruit de la pluie',
      ),
      t('Ses personnages principaux sont', 'des divinités', 'des savants', 'des marchands'),
    ],
    { etiquette: 'Dans ce récit, Aube est une', accepted: ['déesse', 'divinité'] },
    'Repère les dieux, puis « depuis ce jour » qui annonce une origine.',
  ),
  long(
    'Extrait B',
    [
      'LA REINE (assise sur son trône). — Où est mon messager ?',
      'LE PAGE (essoufflé). — Me voici, Madame.',
      'LA REINE. — Tu arrives bien tard !',
      'LE PAGE. — La rivière débordait.',
      'LA REINE (se levant). — Alors parle vite.',
    ],
    [
      t('Ce texte est', 'du théâtre', 'un poème', 'un conte'),
      t('La parenthèse « essoufflé » indique', 'comment jouer', 'ce que dit la reine', 'le titre de la pièce'),
      t('Chaque nom en majuscules annonce', 'qui parle', 'le lieu', 'l’auteur'),
    ],
    {
      etiquette: 'Les paroles dites à son tour par un personnage s’appellent des',
      accepted: ['répliques', 'réplique'],
    },
    'Observe les noms en majuscules et les indications entre parenthèses.',
  ),
  long(
    'Extrait C',
    [
      'Un hanneton montrait sa cuirasse à tout le jardin.',
      'Il méprisait l’escargot et sa vieille coquille.',
      'Un orage éclata soudain.',
      'L’escargot rentra chez lui, bien à l’abri.',
      'Le hanneton fut projeté dans la boue.',
      'Morale : ne ris pas de ce qui protège les autres.',
    ],
    [
      t('Ce texte est', 'une fable', 'un mythe', 'du théâtre'),
      t('La dernière ligne donne', 'une leçon', 'la liste des personnages', 'la source'),
      t('Le défaut critiqué est', 'la moquerie', 'la gourmandise', 'la paresse'),
    ],
    {
      etiquette: 'La leçon donnée à la dernière ligne s’appelle la',
      accepted: ['morale', 'moralité'],
    },
    'Lis la dernière ligne et le défaut du hanneton.',
  ),
  long(
    'Extrait D',
    [
      'La mer s’étend, grise et profonde,',
      'Le vent y glisse en murmurant,',
      'Il porte au large la ronde',
      'Des goélands au vol errant.',
      'Je reste seul sur le rivage',
      'Et je regarde le nuage.',
    ],
    [
      t('Ce texte est', 'un poème', 'un conte', 'un texte documentaire'),
      t('Les fins de lignes « profonde » et « ronde » forment', 'une rime', 'une didascalie', 'une morale'),
      t('Le « je » du texte exprime', 'ce qu’il voit et ressent', 'une règle de jeu', 'une information scientifique'),
    ],
    { etiquette: 'Chaque ligne de ce texte s’appelle un', accepted: ['vers'] },
    'Observe les retours à la ligne et les sons qui se répètent.',
  ),
  long(
    'Extrait E',
    [
      'Il était une fois un cordonnier très pauvre.',
      'Une nuit, trois lutins entrèrent dans son atelier.',
      'Au matin, des chaussures neuves brillaient sur l’établi.',
      'Intrigué, l’homme resta caché pour les surprendre.',
      'Les lutins s’enfuirent en riant et ne revinrent pas.',
    ],
    [
      t('Ce texte est', 'un conte', 'un poème', 'un texte documentaire'),
      t('Le merveilleux vient', 'd’êtres magiques', 'du cuir', 'de la pauvreté'),
      t(
        'La formule « Il était une fois » signale',
        'le début d’un récit imaginaire',
        'la fin d’une fable',
        'une date précise',
      ),
    ],
    { etiquette: 'Les visiteurs de l’atelier sont des', accepted: ['lutins'] },
    'Repère la formule du début et les êtres magiques.',
  ),
  long(
    'Extrait F',
    [
      'Une bibliothèque garde des livres et des revues.',
      'Les lecteurs s’inscrivent pour les emprunter.',
      'Chaque prêt a une date de retour.',
      'Un catalogue permet de chercher un titre.',
      'Un employé aide à le trouver en rayon.',
    ],
    [
      t('Ce texte est', 'un texte documentaire', 'un conte', 'une fable'),
      t('Il vise à', 'informer', 'faire rire', 'raconter un combat'),
      t('On n’y trouve', 'aucun personnage inventé', 'aucune information', 'aucun mot précis'),
    ],
    { etiquette: 'Pour chercher un titre, on utilise un', accepted: ['catalogue'] },
    'Demande-toi si le texte informe ou s’il raconte.',
  ),
];

// ───────────────────────── 4. Documents composites ─────────────────────────

/** Dossier inventé : titre, texte, tableau (libellé, valeur), légende, source. */
export interface Dossier {
  readonly titre: string;
  readonly texte: string;
  /** Ce que comptent les valeurs, au pluriel : « livres empruntés ». */
  readonly unite: string;
  readonly colonne: string;
  readonly lignes: readonly (readonly [string, number])[];
  /** Phrase du texte qui relie un événement au maximum du tableau. */
  readonly regle: string;
  readonly auteur: string;
}

const dos = (
  titre: string,
  texte: string,
  tableau: Pick<Dossier, 'colonne' | 'unite' | 'lignes'>,
  regle: string,
  auteur: string,
): Dossier => ({ titre, texte, ...tableau, regle, auteur });

export const DOSSIERS_6E: readonly Dossier[] = [
  dos(
    'Le club lecture',
    'Le club ouvre chaque midi au centre de documentation.',
    {
      colonne: 'Jour',
      unite: 'livres empruntés',
      lignes: [
        ['lundi', 12],
        ['mardi', 7],
        ['jeudi', 19],
        ['vendredi', 9],
      ],
    },
    'La rencontre avec un auteur aura lieu le jour où l’on emprunte le plus.',
    'les élèves du club lecture',
  ),
  dos(
    'Le potager du collège',
    'Les classes de 6e cultivent un carré de légumes.',
    {
      colonne: 'Légume',
      unite: 'kilos récoltés',
      lignes: [
        ['carottes', 8],
        ['courges', 21],
        ['radis', 5],
        ['haricots', 11],
      ],
    },
    'La soupe de fête utilisera le légume récolté en plus grande quantité.',
    'le jardinier du collège',
  ),
  dos(
    'Les sorties de la chorale',
    'La chorale chante dans la ville toute l’année.',
    {
      colonne: 'Mois',
      unite: 'spectateurs',
      lignes: [
        ['mars', 45],
        ['avril', 30],
        ['mai', 60],
        ['juin', 52],
      ],
    },
    'Le prochain concert reprendra le programme du mois qui a réuni le plus de monde.',
    'la cheffe de chœur',
  ),
  dos(
    'La collecte solidaire',
    'Les élèves apportent des livres pour une association.',
    {
      colonne: 'Classe',
      unite: 'livres collectés',
      lignes: [
        ['6e A', 34],
        ['6e B', 27],
        ['6e C', 41],
        ['6e D', 18],
      ],
    },
    'La classe qui a le plus collecté portera les cartons.',
    'le conseil des élèves',
  ),
  dos(
    'La station météo',
    'Un élève note la pluie tombée dans la cour.',
    {
      colonne: 'Semaine',
      unite: 'millimètres de pluie',
      lignes: [
        ['semaine 1', 14],
        ['semaine 2', 3],
        ['semaine 3', 22],
        ['semaine 4', 9],
      ],
    },
    'On n’arrosera pas le jardin la semaine la plus pluvieuse.',
    'le club de sciences',
  ),
  dos(
    'Le tournoi d’échecs',
    'Quatre équipes s’affrontent pendant la pause.',
    {
      colonne: 'Équipe',
      unite: 'points',
      lignes: [
        ['les Tours', 15],
        ['les Fous', 23],
        ['les Cavaliers', 11],
        ['les Pions', 8],
      ],
    },
    'La coupe reviendra à l’équipe en tête du classement.',
    'l’animateur du club',
  ),
  dos(
    'La fréquentation de la salle de musique',
    'La salle de musique reste ouverte à midi.',
    {
      colonne: 'Jour',
      unite: 'élèves présents',
      lignes: [
        ['lundi', 6],
        ['mardi', 17],
        ['jeudi', 10],
        ['vendredi', 13],
      ],
    },
    'La professeure sera présente le jour le plus fréquenté.',
    'la professeure de musique',
  ),
  dos(
    'Le recyclage du papier',
    'Chaque étage dépose son papier dans un bac.',
    {
      colonne: 'Étage',
      unite: 'kilos de papier',
      lignes: [
        ['rez-de-chaussée', 16],
        ['premier étage', 29],
        ['deuxième étage', 12],
        ['troisième étage', 7],
      ],
    },
    'Le grand bac sera placé à l’étage qui trie le plus de papier.',
    'l’équipe des éco-délégués',
  ),
];

export const DOCUMENTS_REGLES: readonly (readonly [string, string])[] = [
  ['Titre', 'annonce le sujet'],
  ['Tableau', 'range des données en colonnes'],
  ['Légende', 'explique les signes utilisés'],
  ['Source', 'dit d’où vient l’information'],
];

// ───────────────────────── 5. Le sens d'un mot ─────────────────────────

export interface Mot {
  readonly mot: string;
  /** Écritures à saisir : la forme du texte (avec son article ou son « se » éventuel). */
  readonly accepted: readonly string[];
  readonly lignes: readonly string[];
  readonly sens: string;
  readonly faux: readonly (readonly [string, string])[];
  readonly indice: string;
  readonly faitId: string;
}

const mot = (
  m: string,
  accepted: readonly string[],
  contexte: Pick<Mot, 'lignes' | 'indice'>,
  definition: Pick<Mot, 'sens' | 'faux'>,
  { article, citation }: { readonly article: string; readonly citation: string },
): Mot => ({ mot: m, accepted, ...contexte, ...definition, faitId: tlf(article, citation) });

export const MOTS_6E: readonly Mot[] = [
  mot(
    'harassés',
    ['harassés'],
    {
      lignes: ['Après douze heures de marche, les voyageurs, harassés, s’endorment sans dîner.'],
      indice: 'Après douze heures de marche, ils s’endorment aussitôt.',
    },
    {
      sens: 'très fatigués',
      faux: [
        ['très affamés', 'Ils ne dînent pas : ce n’est pas la faim qui domine.'],
        ['très joyeux', 'On ne parle d’aucune joie.'],
      ],
    },
    { article: 'harasser', citation: "Fatiguer jusqu'à l'épuisement" },
  ),
  mot(
    'vocifère',
    ['vocifère'],
    {
      lignes: ['Furieux, le capitaine vocifère des ordres sur le pont.'],
      indice: 'Le capitaine est « furieux » et lance des ordres.',
    },
    {
      sens: 'crie avec colère',
      faux: [
        ['chuchote avec douceur', 'Il est furieux : il ne parle pas doucement.'],
        ['écrit lentement', 'Des ordres lancés sur le pont sont dits à voix haute.'],
      ],
    },
    { article: 'vociferer', citation: "Parler d'une voix forte avec colère et emportement" },
  ),
  mot(
    'tumulte',
    ['tumulte', 'le tumulte', 'un tumulte'],
    {
      lignes: ['La porte s’ouvre, et un tumulte de cris et de bousculades envahit la halle.'],
      indice: 'Les mots « cris » et « bousculades » l’accompagnent.',
    },
    {
      sens: 'une agitation bruyante',
      faux: [
        ['un silence profond', 'Des cris envahissent la halle : ce n’est pas le silence.'],
        ['une douce musique', 'Les bousculades ne sont pas de la musique.'],
      ],
    },
    { article: 'tumulte', citation: 'Grand mouvement de foule accompagné de désordre et souvent de bruit' },
  ),
  mot(
    'intrépide',
    ['intrépide'],
    {
      lignes: ['L’intrépide jeune fille s’avance vers le gouffre sans trembler.'],
      indice: '« Sans trembler » dit son courage.',
    },
    {
      sens: 'qui n’a pas peur devant le danger',
      faux: [
        ['qui hésite beaucoup', 'Elle s’avance sans trembler : elle n’hésite pas.'],
        ['qui est maladroite', 'Rien ne parle de maladresse.'],
      ],
    },
    { article: 'intrepide', citation: 'Qui ne tremble pas, qui demeure ferme devant le danger' },
  ),
  mot(
    'frugal',
    ['frugal'],
    {
      lignes: ['Le soir, l’ermite se contente d’un repas frugal : un peu de pain et une pomme.'],
      indice: 'Regarde ce qu’il mange : très peu de chose.',
    },
    {
      sens: 'simple et peu abondant',
      faux: [
        ['riche et très copieux', 'Un peu de pain et une pomme ne forment pas un festin.'],
        ['chaud et épicé', 'Rien ne parle de chaleur ou d’épices.'],
      ],
    },
    { article: 'frugal', citation: 'Qui consiste en mets simples et peu abondants' },
  ),
  mot(
    'livide',
    ['livide'],
    {
      lignes: ['En apprenant la nouvelle, il devient livide : son visage perd toute couleur.'],
      indice: 'La suite : « son visage perd toute couleur ».',
    },
    {
      sens: 'très pâle, sans éclat',
      faux: [
        ['très rouge', 'Son visage perd toute couleur : il ne rougit pas.'],
        ['très bronzé', 'Un teint pâle n’est pas bronzé.'],
      ],
    },
    { article: 'livide', citation: "D'une pâleur terne, terreuse" },
  ),
  mot(
    'loquace',
    ['loquace'],
    {
      lignes: ['D’habitude loquace, Nadia raconte tout, sans s’arrêter, à qui veut l’entendre.'],
      indice: 'Elle raconte tout « sans s’arrêter ».',
    },
    {
      sens: 'qui parle beaucoup',
      faux: [
        ['qui reste silencieuse', 'Elle raconte tout sans s’arrêter.'],
        ['qui écoute attentivement', 'La phrase dit qu’elle raconte.'],
      ],
    },
    { article: 'loquace', citation: 'Qui parle volontiers et abondamment' },
  ),
  mot(
    'blottit',
    ['blottit', 'se blottit'],
    {
      lignes: ['Effrayé, le chaton se blottit au fond du panier, pour qu’on le voie à peine.'],
      indice: '« Pour qu’on le voie à peine ».',
    },
    {
      sens: 'se replie pour prendre peu de place',
      faux: [
        ['se dresse pour paraître grand', 'Il veut qu’on le voie à peine : il se fait petit.'],
        ['saute en miaulant fort', 'Il reste caché au fond du panier.'],
      ],
    },
    { article: 'blottir', citation: 'Se replier sur soi-même de façon à occuper le moins de place possible' },
  ),
  mot(
    'prodigieux',
    ['prodigieux'],
    {
      lignes: ['Le prestidigitateur accomplit un tour prodigieux : la salle reste bouche bée.'],
      indice: 'La salle reste « bouche bée ».',
    },
    {
      sens: 'extraordinaire et surprenant',
      faux: [
        ['ordinaire et ennuyeux', 'La salle reste bouche bée : le tour étonne.'],
        ['dangereux et interdit', 'Rien ne parle de danger.'],
      ],
    },
    { article: 'prodigieux', citation: 'est extraordinaire, surprenant' },
  ),
  mot(
    'taciturne',
    ['taciturne'],
    {
      lignes: ['Le berger, taciturne, répond par un seul mot et garde le silence.'],
      indice: '« Un seul mot » puis le silence.',
    },
    {
      sens: 'qui parle peu',
      faux: [
        ['qui rit sans cesse', 'La phrase ne parle d’aucun rire : il dit un seul mot, puis se tait.'],
        ['qui parle très fort', 'Il répond par un seul mot, sans hausser la voix.'],
      ],
    },
    { article: 'taciturne', citation: 'Qui, par tempérament, parle peu; qui est laconique' },
  ),
  mot(
    'chétif',
    ['chétif'],
    {
      lignes: ['Le chiot chétif tient à peine sur ses pattes et tremble au moindre souffle.'],
      indice: 'Il « tient à peine sur ses pattes ».',
    },
    {
      sens: 'faible et fragile',
      faux: [
        ['grand et vigoureux', 'Il tient à peine debout : il manque de force.'],
        ['féroce et agressif', 'Rien ne montre de la férocité.'],
      ],
    },
    { article: 'chetif', citation: 'Qui est faible, fragile' },
  ),
  mot(
    'dédaigne',
    ['dédaigne'],
    {
      lignes: ['Fier de son rang, le baron dédaigne les paysans et refuse de les regarder.'],
      indice: '« Fier de son rang », il refuse de les voir.',
    },
    {
      sens: 'méprise',
      faux: [
        ['admire', 'Il refuse de les regarder : il ne les admire pas.'],
        ['protège', 'Rien ne parle de protection.'],
      ],
    },
    {
      article: 'dedaigner',
      citation:
        "Considérer quelque chose ou quelqu'un, par orgueil, par fierté ou par dignité, comme indigne d'attention ou d'intérêt",
    },
  ),
  mot(
    'sournois',
    ['sournois'],
    {
      lignes: ['Le marchand sournois cache ses intentions et sourit pour mieux tromper.'],
      indice: '« Cache ses intentions » pour tromper.',
    },
    {
      sens: 'qui dissimule ses intentions',
      faux: [
        ['qui dit tout franchement', 'Il cache ses intentions.'],
        ['qui se montre très généreux', 'Son sourire sert à tromper.'],
      ],
    },
    { article: 'sournois', citation: 'Qui dissimule ses sentiments, ses intentions véritables' },
  ),
];

/** Un sens d'un mot polysémique, dans une phrase. */
export interface Emploi {
  readonly mot: string;
  readonly phrase: string;
  readonly sens: string;
  readonly faitId: string;
}

const emploi = (
  m: string,
  { article, id }: { readonly article: string; readonly id: string },
  phrase: string,
  sens: string,
  citation: string,
): Emploi => ({ mot: m, phrase, sens, faitId: tlf(article, citation, id) });

export const POLYSEMIE_6E: readonly (readonly Emploi[])[] = [
  [
    emploi(
      'sommet',
      { article: 'sommet', id: 'sommet-haut' },
      'Les alpinistes atteignent le sommet à midi.',
      'la partie la plus haute',
      "Point le plus élevé ou partie supérieure d'une chose considérée dans sa verticalité.",
    ),
    emploi(
      'sommet',
      { article: 'sommet', id: 'sommet-geo' },
      'En géométrie, on nomme chaque sommet du triangle par une lettre.',
      'le point où deux côtés se rejoignent',
      "point d'intersection des côtés d'une figure",
    ),
    emploi(
      'sommet',
      { article: 'sommet', id: 'sommet-conf' },
      'Les chefs d’État se réunissent lors d’un sommet sur le climat.',
      'une rencontre entre dirigeants',
      "Rencontre officielle entre les chefs d'État ou de gouvernement",
    ),
  ],
  [
    emploi(
      'foyer',
      { article: 'foyer', id: 'foyer-feu' },
      'Le feu crépite dans le foyer de la cheminée.',
      'l’endroit où brûle le feu',
      'partie de la cheminée où brûle le feu',
    ),
    emploi(
      'foyer',
      { article: 'foyer', id: 'foyer-famille' },
      'Après son long voyage, le marin regagne son foyer.',
      'le lieu où vit sa famille',
      'Lieu où habite, où vit une famille',
    ),
    emploi(
      'foyer',
      { article: 'foyer', id: 'foyer-theatre' },
      'Pendant l’entracte, les spectateurs bavardent dans le foyer.',
      'la salle du théâtre où le public circule',
      'Salle où les spectateurs peuvent circuler, prendre des consommations pendant les entractes',
    ),
  ],
  [
    emploi(
      'bassin',
      { article: 'bassin', id: 'bassin-plat' },
      'L’infirmier verse l’eau tiède dans un bassin.',
      'un récipient large et peu profond',
      'Récipient portatif à fond plat et bords relevés',
    ),
    emploi(
      'bassin',
      { article: 'bassin', id: 'bassin-piece' },
      'Les poissons rouges nagent dans le bassin du parc.',
      'une petite pièce d’eau',
      "petit étang, tenant lieu de pièce d'eau",
    ),
    emploi(
      'bassin',
      { article: 'bassin', id: 'bassin-os' },
      'Après sa chute, le cavalier a mal au bassin.',
      'les os à la base du tronc',
      'ceinture osseuse qui forme la base du tronc',
    ),
    emploi(
      'bassin',
      { article: 'bassin', id: 'bassin-geo' },
      'En géographie, on étudie le bassin d’un fleuve.',
      'le territoire qui alimente un cours d’eau',
      "Portion de territoire où s'alimente un cours d'eau, un lac ou une mer",
    ),
  ],
  [
    emploi(
      'volume',
      { article: 'volume', id: 'volume-livre' },
      'La bibliothécaire range un volume relié sur le rayon.',
      'un livre',
      "Ensemble de cahiers (manuscrits, dactylographiés, imprimés) réunis au moyen d'une reliure",
    ),
    emploi(
      'volume',
      { article: 'volume', id: 'volume-geo' },
      'En mathématiques, le cône est un volume.',
      'une forme à trois dimensions',
      'Figure à trois dimensions, délimitée par plusieurs faces jointives',
    ),
    emploi(
      'volume',
      { article: 'volume', id: 'volume-son' },
      'Baisse le volume de la radio, s’il te plaît.',
      'la force du son',
      "Force, intensité d'un son",
    ),
  ],
  [
    emploi(
      'figure',
      { article: 'figure', id: 'figure-geo' },
      'Trace une figure avec ta règle et ton compas.',
      'une forme limitée par son contour',
      'Étendue déterminée, essentiellement caractérisée par le contour',
    ),
    emploi(
      'figure',
      { article: 'figure', id: 'figure-visage' },
      'Lave ta figure avant de passer à table.',
      'le visage',
      'Synon. face, tête, visage',
    ),
    emploi(
      'figure',
      { article: 'figure', id: 'figure-carte' },
      'Au jeu de cartes, le roi est une figure.',
      'une carte à personnage',
      "Carte à jouer portant la représentation d'un personnage",
    ),
  ],
  [
    emploi(
      'échelle',
      { article: 'echelle', id: 'echelle-bois' },
      'Le peintre grimpe à l’échelle pour atteindre le plafond.',
      'un objet à barreaux pour monter',
      'Dispositif transportable composé de deux montants',
    ),
    emploi(
      'échelle',
      { article: 'echelle', id: 'echelle-carte' },
      'Sur la carte, l’échelle permet de calculer la distance réelle.',
      'le rapport entre le dessin et la réalité',
      "Rapport existant entre les dimensions d'un objet et celles de sa représentation",
    ),
    emploi(
      'échelle',
      { article: 'echelle', id: 'echelle-degres' },
      'Ce prix a fait monter l’artiste sur l’échelle de la célébrité.',
      'une suite de niveaux',
      'Série, suite continue ou progressive de degrés, de niveaux',
    ),
  ],
  [
    emploi(
      'source',
      { article: 'source', id: 'source-eau' },
      'Les randonneurs boivent à une source fraîche.',
      'une eau qui sort du sol',
      "Eau qui jaillit d'un lieu naturel",
    ),
    emploi(
      'source',
      { article: 'source', id: 'source-info' },
      'En histoire, cite toujours la source de ton document.',
      'l’origine d’une information',
      "Origine d'une information",
    ),
    emploi(
      'source',
      { article: 'source', id: 'source-cause' },
      'Ce malentendu fut la source de leur dispute.',
      'la cause d’un événement',
      "Origine, principe, point de départ, raison de quelque chose d'abstrait",
    ),
  ],
  [
    emploi(
      'tableau',
      { article: 'tableau', id: 'tableau-peint' },
      'Au musée, un tableau représente un port sous la neige.',
      'une peinture encadrée',
      'Œuvre picturale réalisée sur un support autonome',
    ),
    emploi(
      'tableau',
      { article: 'tableau', id: 'tableau-colonnes' },
      'Recopie les mesures dans un tableau à deux colonnes.',
      'des données rangées en colonnes',
      'Composition comportant des chiffres ou un texte, divisée en colonnes',
    ),
    emploi(
      'tableau',
      { article: 'tableau', id: 'tableau-scene' },
      'Le soleil, la mer et les barques formaient un charmant tableau.',
      'une vue d’ensemble qui frappe',
      "Spectacle, scène, vue d'ensemble évoquant une œuvre picturale",
    ),
  ],
];

export const LONGS_MOTS: readonly {
  readonly titre: string;
  readonly lignes: readonly string[];
  readonly mots: readonly [string, string, string];
  readonly ecrire: { readonly sens: string; readonly mot: string };
}[] = [
  {
    titre: 'La halle',
    lignes: [
      'Dès l’aube, les marchands harassés arrivent à la halle.',
      'Un tumulte de cris les accueille près de la porte.',
      'L’un d’eux, taciturne, range ses paniers sans un mot.',
      'Un voisin sournois cache ses intentions et regarde sa caisse.',
    ],
    mots: ['harassés', 'tumulte', 'taciturne'],
    ecrire: { sens: 'qui dissimule ses intentions', mot: 'sournois' },
  },
  {
    titre: 'Le gouffre',
    lignes: [
      'L’intrépide exploratrice descend au bord du gouffre sans trembler.',
      'Son guide, livide, plus blanc que la craie, la regarde.',
      'Le chien chétif, qui tient à peine debout, se blottit contre sa botte.',
      'En bas, un spectacle prodigieux la laisse bouche bée.',
    ],
    mots: ['intrépide', 'livide', 'prodigieux'],
    ecrire: { sens: 'faible et fragile', mot: 'chétif' },
  },
  {
    titre: 'Le repas du baron',
    lignes: [
      'Le baron, fier de son titre, dédaigne le meunier et refuse de le saluer.',
      'Le soir, il se contente pourtant d’un repas frugal : du pain et une pomme.',
      'Son valet loquace raconte tout sans s’arrêter.',
      'Le baron, furieux, vocifère qu’il doit se taire.',
    ],
    mots: ['dédaigne', 'frugal', 'vocifère'],
    ecrire: { sens: 'qui parle beaucoup', mot: 'loquace' },
  },
  {
    titre: 'La cuisine',
    lignes: [
      'La petite sœur, loquace, bavarde tout le long du dîner sans reprendre souffle.',
      'Son frère, taciturne, répond par un seul mot.',
      'Le chat se blottit près du four, pour qu’on le voie à peine.',
      'Dehors, un tumulte de cris éclate soudain.',
    ],
    mots: ['loquace', 'taciturne', 'tumulte'],
    ecrire: { sens: 'se replie pour prendre peu de place', mot: 'blottit' },
  },
  {
    titre: 'Le refuge',
    lignes: [
      'Les alpinistes harassés poussent la porte du refuge après quinze heures de montée.',
      'L’hôte leur sert un repas frugal : un bol de soupe et du pain.',
      'L’un d’eux, livide, plus blanc que la neige, refuse de manger.',
      'Sa compagne, intrépide, repart dans la tempête sans trembler.',
    ],
    mots: ['harassés', 'frugal', 'livide'],
    ecrire: { sens: 'qui n’a pas peur devant le danger', mot: 'intrépide' },
  },
  {
    titre: 'La foire',
    lignes: [
      'Un jongleur accomplit un numéro prodigieux qui laisse la foule bouche bée.',
      'Son rival le dédaigne et détourne les yeux avec orgueil.',
      'Le montreur d’ours vocifère, furieux, contre les curieux.',
      'Un enfant chétif, tout maigre et sans force, s’assied à l’écart.',
    ],
    mots: ['prodigieux', 'dédaigne', 'chétif'],
    ecrire: { sens: 'crie avec colère', mot: 'vocifère' },
  },
];

export const FAITS_LECTURE_6E: readonly Fait[] = [...faits.values()];

export const faitLecture6e = (id: string): Fait => {
  const f = FAITS_LECTURE_6E.find((x) => x.id === id);
  if (!f) throw new RangeError(`fait inconnu : ${id}`);
  return f;
};

export const sourcesLecture6e = (ids: readonly string[]): string[] => [
  ...new Set([PROGRAMME, ...ids.map((id) => faitLecture6e(id).source)]),
];
