import type { Skill } from '../types.ts';
import { HEROS_BANQUE, RECITS_LECON, SOCIETE, VOYAGE } from './culture-5e.donnees.ts';
import { acad, faitsDe, notion5e, prog, tlf, type Notion5e } from './lettres-5e-outils.ts';

/**
 * Chapitre « Culture littéraire » (5e) : les quatre entrées de cinquième du programme de français du cycle 4
 * (arrêté du 18 février 2026), perspective « Éprouver, expérimenter ».
 */

const NOTIONS: readonly Notion5e[] = [
  {
    id: 'f5-destins-heros',
    title: 'Destins romanesques : héroïnes et héros',
    memo: [
      'Un **héros** se distingue par un courage hors du commun et accomplit de grandes actions.',
      'L’**épopée** célèbre un héros exemplaire ; dans le **roman** moderne, le héros devient plus ordinaire.',
      'La **bravoure** est le courage face au danger.',
    ],
    programme: prog('heros', 'Devenir héroïne/héros : destins romanesques (récit, fiction)'),
    faits: [
      prog('heros-figures', 'les figures héroïques conjuguent bravoure, exploits extraordinaires et destins édifiants'),
      prog(
        'heros-communaute',
        'l’héroïne ou le héros met sa puissance d’incarnation au service d’une communauté qu’il soude',
      ),
      prog('heros-banalite', 'de l’épopée au roman moderne où le héros perd en superbe et gagne en banalité'),
      acad(
        'heros',
        'Celui qui se distingue par une valeur extraordinaire, un courage hors du commun, qui obtient à la guerre des succès éclatants, qui exécute de grandes et périlleuses entreprises.',
      ),
      acad('heros', "Demi-dieu de l'Antiquité.", 'heros-mythologie'),
      acad('epopee', "célèbre les actions d'un héros exemplaire ou les hauts faits d'un groupe"),
      acad('exploit', 'Action éclatante, courageuse ou héroïque, accomplie au combat.'),
      acad('bravoure', 'Courage face au danger ; vaillance, notamment au combat.'),
      acad('mythe', 'Récit fabuleux, transmis par les traditions, qui contient en général un sens allégorique.'),
      acad('roman', 'Œuvre de fiction en prose'),
      acad('narrateur', 'Celui, celle qui narre, qui raconte quelque chose.'),
      acad('denouement', "Ce qui termine une pièce de théâtre, un roman, un film, en démêlant le nœud de l'action"),
    ],
    sens: {
      type: 'savais-tu',
      text: '« L’Iliade » et « La Chanson de Roland » sont des épopées.',
      fait: acad(
        'epopee',
        "« L'Iliade », « L'Énéide », « La Chanson de Roland », « Le Poème du Cid » sont des épopées.",
        'epopee-exemples',
      ),
    },
    banque: HEROS_BANQUE,
    guide: {
      qcm: {
        methode: 'Observe les actes, les dangers et ceux qui en profitent.',
        hint: 'Demande-toi ce que le personnage risque et pour qui.',
      },
      ecrire: { methode: 'Compare ce que fait chaque personnage.', hint: 'Un titre ne suffit pas : cherche l’acte.' },
      piege: {
        methode: 'Observe les actes plutôt que l’apparence ou la gloire.',
        hint: 'Cherche qui prend vraiment un risque.',
      },
      paires: {
        consigne: 'Associe chaque description à son nom.',
        methode: 'Sépare les qualités, les actions et les genres de récits.',
        hint: 'Commence par les mots que tu connais le mieux.',
      },
      cinq: {
        consigne: 'Associe chaque description à son nom.',
        methode: 'Sépare les qualités, les actions et les genres de récits.',
        hint: 'Commence par les mots que tu connais le mieux.',
      },
      longue: {
        methode: 'Lis le récit et compare le personnage avec les autres.',
        hint: 'Regarde ses origines, ses actes et ceux qu’il aide.',
      },
    },
  },
  {
    id: 'f5-voyage-poesie',
    title: 'Voyager en poésie',
    memo: [
      'La poésie fait voyager vers des **horizons** réels ou imaginaires, et au fond de soi.',
      'Les **images**, les **sonorités** et le **rythme** portent ce voyage.',
      'Une **anaphore** répète un mot en tête de vers, comme « Partir » au début de chaque ligne.',
    ],
    programme: prog('voyage', 'Voyager en poésie : « Du monde entier au cœur du monde » (poésie)'),
    faits: [
      prog('voyage-horizons', 'l’exploration des horizons réels ou imaginaires jouxte celle des continents intérieurs'),
      prog('voyage-images', 'la force des mots, des sonorités, des rythmes et des images'),
      acad(
        'anaphore',
        "Figure de style consistant en la répétition voulue d'un ou de plusieurs mots en tête d'une série de propositions ou de vers qui se suivent.",
      ),
      acad('calligramme', "Poème dont la disposition typographique évoque l'objet qui en constitue le thème."),
      acad(
        'horizon',
        'Ligne circulaire qui apparaît à un observateur qui en est le centre, et où le ciel et la terre semblent se joindre',
      ),
      acad('depaysement', "Changement d'horizon, d'atmosphère."),
      acad('refrain', 'suite de mots qui revient entre les couplets'),
      acad('rime', "Retour d'un ou plusieurs phonèmes à la fin de deux ou plusieurs vers"),
      tlf('strophe', "Unité structurelle du discours versifié formée d'un nombre déterminé de vers"),
      tlf('sonorite', "Caractère particulier d'un son"),
      acad('rythme', "Distribution, caractéristique du vers, d'éléments formels récurrents, tels que les accents"),
    ],
    sens: {
      type: 'savais-tu',
      text: 'La formule « Du monde entier au cœur du monde » est de Blaise Cendrars.',
      fait: prog('cendrars', '« [d]u monde entier au cœur du monde », selon la formule de Blaise Cendrars'),
    },
    banque: VOYAGE,
    guide: {
      qcm: {
        methode: 'Cherche les lieux, les sentiments et les mots répétés.',
        hint: 'Observe les noms de lieux, le début des vers et les images.',
      },
      ecrire: { methode: 'Lis les vers et repère le mot demandé.', hint: 'Relis le vers qui répond à la question.' },
      piege: {
        methode: 'Distingue le lieu cité de celui où mène vraiment le poème.',
        hint: 'Relis les derniers vers avec attention.',
      },
      paires: {
        consigne: 'Associe chaque description à son nom.',
        methode: 'Sépare les répétitions, les formes et les idées de voyage.',
        hint: 'Commence par les mots que tu connais le mieux.',
      },
      cinq: {
        consigne: 'Associe chaque description à son nom.',
        methode: 'Sépare les répétitions, les formes et les idées de voyage.',
        hint: 'Commence par les mots que tu connais le mieux.',
      },
      longue: {
        methode: 'Lis tout le poème et suis le voyage.',
        hint: 'Observe les débuts de vers, les rimes et les images.',
      },
    },
  },
  {
    id: 'f5-theatre-societe',
    title: 'Théâtre : la société sens dessus dessous',
    memo: [
      'Au théâtre, le **renversement** met l’ordre à l’envers : le **valet** commande, le maître obéit.',
      'Une **comédie** divertit par des situations plaisantes ou la peinture des mœurs.',
      'La scène devient un miroir grossissant tendu aux spectateurs.',
    ],
    programme: prog(
      'dominants',
      'l’élève mesure la portée des relations entre dominants et dominés, lorsqu’elles sont incarnées sur scène – et renversées',
    ),
    faits: [
      prog('theatre-societe', 'Expérimenter et jouer au théâtre : la société sens dessus dessous (théâtre)'),
      prog('miroir', 'la scène en folie n’est jamais non-sens, mais miroir grossissant tendu aux spectateurs'),
      acad('comedie', 'Œuvre théâtrale en prose ou en vers, qui a pour objet de divertir'),
      acad('laquais', 'Valet portant la livrée.'),
      tlf('valet', "Serviteur qui se caractérise par son sens de la ruse et de l'intrigue."),
      acad('ridicule', 'Digne de risée, qui excite la dérision, la moquerie.'),
      acad(
        'caricature',
        "Image satirique dans laquelle on représente d'une manière humoristique, bouffonne, grotesque, des personnages qu'on veut tourner en dérision.",
      ),
      acad('renversement', "Action de retourner ou de se retourner, de mettre ou de se mettre à l'envers."),
      acad(
        'quiproquo',
        'Méprise qui consiste à prendre une personne, une chose pour une autre et crée une situation confuse, embrouillée.',
      ),
      acad('aparte', "Ce qu'un acteur dit à part soi et que les personnages en scène sont censés ne pas entendre"),
      acad(
        'carnaval',
        "Temps de réjouissances qui commençait d'ordinaire le jour des Rois pour s'achever le mercredi des Cendres.",
      ),
    ],
    sens: {
      type: 'savais-tu',
      text: 'Au théâtre, même une scène folle tend aux spectateurs un miroir grossissant.',
      fait: prog(
        'miroir-sens',
        'la scène en folie n’est jamais non-sens, mais miroir grossissant tendu aux spectateurs',
      ),
    },
    banque: SOCIETE,
    guide: {
      qcm: {
        methode: 'Cherche qui a le pouvoir au départ et qui agit.',
        hint: 'Compare le rang de chacun avec sa conduite.',
      },
      ecrire: {
        methode: 'Lis la scène et repère qui domine.',
        hint: 'Observe les ordres, les gestes et les réponses.',
      },
      piege: {
        methode: 'Compare les apparences du pouvoir avec ce qui se passe.',
        hint: 'Écoute les paroles à part et observe la fin.',
      },
      paires: {
        consigne: 'Associe chaque description à son nom.',
        methode: 'Sépare les personnes, les images et les situations.',
        hint: 'Commence par les mots que tu connais le mieux.',
      },
      cinq: {
        consigne: 'Associe chaque description à son nom.',
        methode: 'Sépare les personnes, les images et les situations.',
        hint: 'Commence par les mots que tu connais le mieux.',
      },
      longue: {
        methode: 'Lis la scène et suis le changement de rôles.',
        hint: 'Compare le rang annoncé et la conduite de chacun.',
      },
    },
  },
  {
    id: 'f5-recits-plaire-instruire',
    title: 'Des histoires pour plaire et instruire',
    memo: [
      'Un **conte** est un court récit d’aventures imaginaires, souvent **merveilleux**.',
      'Un **apologue** illustre une leçon, la **morale** : la **fable** est souvent un apologue.',
      'Les personnages, parfois des animaux, montrent des qualités et des défauts humains.',
    ],
    programme: prog('contes', 'Imaginer, sentir, raisonner : des histoires pour plaire et instruire (récit, fiction)'),
    faits: [
      prog('facettes', 'les personnages incarnent différentes facettes de l’être humain'),
      prog('fable', 'l’univers du conte ou de la fable allie les charmes de la narration à la réflexion morale'),
      acad('conte', "Court récit d'aventures imaginaires, de caractère souvent merveilleux."),
      acad('apologue', 'Petit récit servant à illustrer une vérité morale et instructive.'),
      acad(
        'fable',
        'court récit en prose ou en vers par lequel on exprime une vérité générale, le plus souvent morale, sous le voile de la fiction',
      ),
      acad('morale', "La morale d'un ouvrage, la leçon morale qui s'en dégage"),
      acad('merveilleux', "intervention d'êtres ou d'éléments surnaturels"),
      acad('fabuliste', 'Auteur qui compose des fables, des apologues.'),
      acad('allegorie', 'a pour objet de donner indirectement accès à un sens autre que le sens littéral'),
      acad(
        'personnification',
        "Figure de style consistant à évoquer, à représenter une abstraction, une chose ou un animal sous les traits d'une personne",
      ),
      acad('denouement', "Ce qui termine une pièce de théâtre, un roman, un film, en démêlant le nœud de l'action"),
    ],
    sens: {
      type: 'histoire',
      text: 'Ésope est considéré comme le plus ancien des fabulistes.',
      fait: acad('fabuliste', 'Ésope est considéré comme le plus ancien des fabulistes.', 'fabuliste-esope'),
    },
    banque: RECITS_LECON,
    guide: {
      qcm: {
        methode: 'Compare la conduite des personnages avec ce qui leur arrive.',
        hint: 'La fin du récit éclaire sa leçon.',
      },
      ecrire: { methode: 'Observe ce que fait chaque animal.', hint: 'Compare les conduites une par une.' },
      piege: {
        methode: 'Compare les paroles des personnages avec leurs actes.',
        hint: 'Relis la fin pour vérifier chaque promesse.',
      },
      paires: {
        consigne: 'Associe chaque description à son nom.',
        methode: 'Sépare les genres de récits, leurs auteurs et leurs leçons.',
        hint: 'Commence par les mots que tu connais le mieux.',
      },
      cinq: {
        consigne: 'Associe chaque description à son nom.',
        methode: 'Sépare les genres de récits, leurs auteurs et leurs effets.',
        hint: 'Commence par les mots que tu connais le mieux.',
      },
      longue: {
        methode: 'Lis tout le récit et cherche sa leçon.',
        hint: 'Observe qui change, qui perd et ce que dit la fin.',
      },
    },
  },
];

export const FAITS_CULTURE_5E = faitsDe(NOTIONS);
export const BANQUES_CULTURE_5E = [HEROS_BANQUE, VOYAGE, SOCIETE, RECITS_LECON] as const;
export const F5_CULTURE: readonly Skill[] = NOTIONS.map(notion5e);
