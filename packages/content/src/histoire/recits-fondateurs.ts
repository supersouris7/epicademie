import type { Sens, Skill } from '../types.ts';
import { notionGuidee, type FaitGuide, type LibreGuide, type NotionGuidee } from './avant-la-france-guide.ts';
import { PREUVES as P } from './recits-fondateurs-sources.ts';
import type { Preuve } from './kit.ts';

/**
 * 6e, thème 2 « Récits fondateurs, croyances et citoyenneté dans la Méditerranée antique au Ier millénaire avant J.-C. »
 * (lot hi-6e-02, repassé par rp-hi-6e-02) : le monde des cités grecques, Rome du mythe à l'histoire, la naissance du
 * monothéisme juif, la citoyenneté et la naissance de la démocratie à Athènes. Croyances et récits sont toujours
 * présentés comme tels, distingués des faits attestés. Les preuves sont dans `recits-fondateurs-sources.ts` ; les textes
 * à lire du niveau 5 sont écrits pour l'exercice. Chaque explication tient en 3 bulles qui disent quoi faire ; la
 * dernière donne la réponse en gras. Les dates des explications s'écrivent « avant notre ère ».
 */
export const SOURCE = 'cycle3-2020';

const PROG = 'Programme du cycle 3 (BOEN n° 31 du 30 juillet 2020, version 2023), histoire, classe de sixième';
const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de sixième.';

type Paires = readonly (readonly [string, string])[];
type Etapes = readonly [string, string];

const wrong = (...w: Paires) => w.map(([label, why]) => ({ label, why }));

/** Fait cité : question à choix et texte à trou. */
const fait = (preuve: Preuve, f: Omit<FaitGuide, keyof Preuve>): FaitGuide => ({ ...preuve, ...f });

/** Réponse à écrire (niveaux 4 et 5). */
const libre = (
  preuve: Preuve,
  { erreurs, ...l }: Omit<LibreGuide, keyof Preuve | 'traps'> & { readonly erreurs: Paires },
): LibreGuide => ({ ...preuve, ...l, traps: erreurs.map(([text, why]) => ({ text, why })) });

/** Repère daté d'une remise en ordre : `annee` négative avant notre ère (début du siècle cité), vérifiée par un test. */
export interface Repere extends Preuve {
  readonly label: string;
  readonly annee: number;
}

const ordre = (reperes: readonly Repere[], reponse: string, indice: string, etapes: Etapes) => ({
  reperes: reperes.map((r) => r.label),
  reponse,
  indice,
  etapes,
});

// ——— Notion 1 : le monde des cités grecques ———

export const REPERES_CITES: readonly Repere[] = [
  { ...P.alphabet, label: 'Les Grecs adoptent l’alphabet phénicien', annee: -800 },
  { ...P.olympie, label: 'Les jeux olympiques sont institués à Olympie', annee: -776 },
  { ...P.lois, label: 'L’écrit entre dans la cité', annee: -650 },
  { ...P.pericles, label: 'Athènes au temps de Périclès', annee: -450 },
];

const SENS_CITES: Sens = {
  type: 'savais-tu',
  text: 'L’alphabet grec a donné naissance à l’alphabet latin.',
  source: 'bnf-alphabet-grec',
  citation: P.latin.quote,
};

const cites: NotionGuidee = {
  id: 'h6-cites-grecques',
  title: 'Le monde des cités grecques',
  sens: SENS_CITES,
  memo: [
    'Au Ier millénaire avant notre ère, le monde grec est **morcelé** en **cités** rivales ; elles partagent un même sang, une même langue et des **sanctuaires** **panhelléniques** : à Olympie, jeux dès 776 avec des **trêves** ; à Delphes, la **Pythie** sert le dieu Apollon.',
    'Homère, « éducateur de la Grèce » selon Platon, passe pour l’auteur de deux **épopées** : l’Iliade raconte la dernière année du siège de Troie, qui aurait duré dix ans ; l’Odyssée raconte le retour d’Ulysse à Ithaque ; un **aède** est un poète qui chante ses œuvres.',
    'Retiens ces repères : vers 800 avant notre ère, les Grecs adoptent l’**alphabet** phénicien et ajoutent des voyelles ; vers 650, l’écrit entre dans la cité ; au Ve siècle, c’est l’Athènes de Périclès.',
  ],
  faits: [
    fait(P.morcele, {
      q: 'Comment le monde grec est-il organisé au Ier millénaire avant notre ère ?',
      a: 'en cités rivales, séparées les unes des autres',
      wrong: wrong(
        [
          'en un seul empire dirigé par un empereur',
          'Il n’existe pas d’empereur des Grecs : chaque cité reste à part.',
        ],
        ['en une seule monarchie avec un roi unique', 'Aucun roi ne gouverne tous les Grecs à cette époque.'],
        ['en provinces dirigées depuis Rome', 'La domination romaine est bien plus tardive.'],
      ),
      gap: [
        'Les Grecs ne forment pas un seul État : politiquement, leur monde est ',
        '.',
        [
          'morcelé',
          'morcele',
          'divisé',
          'divise',
          'partagé',
          'partage',
          'fragmenté',
          'fragmente',
          'éclaté',
          'eclate',
          'séparé',
          'separe',
          'découpé',
          'decoupe',
          'désuni',
          'desuni',
        ],
      ],
      indice: 'Imagine plusieurs petits États voisins : forment-ils un seul pays ?',
      etapes: [
        'Pense à des villes voisines qui se gouvernent chacune à part.',
        'Cherche l’idée d’un monde coupé en plusieurs morceaux.',
      ],
    }),
    fait(P.morcele, {
      q: 'Quelles deux œuvres incarnent l’univers culturel commun des Grecs ?',
      a: 'l’Iliade et l’Odyssée',
      wrong: wrong(
        ['l’Énéide et l’Histoire romaine', 'Ces œuvres sont romaines : elles parlent des origines de Rome.'],
        ['la Torah et les Prophètes', 'Ce sont des textes de la Bible hébraïque.'],
        ['l’Épopée de Guilgamesh et la Genèse', 'Ces récits viennent de Mésopotamie et de la Bible.'],
      ),
      gap: ['L’univers culturel commun des Grecs est incarné par l’Iliade et l’', '.', ['Odyssée', 'Odyssee']],
      indice: 'Pense aux deux grands poèmes attribués à Homère.',
      etapes: [
        'Cherche les deux longs poèmes que tous les Grecs connaissent.',
        'Rappelle-toi la guerre de Troie, puis un long voyage de retour.',
      ],
    }),
    fait(P.educateur, {
      q: 'Quel poète Platon présente-t-il comme « l’éducateur de la Grèce » ?',
      a: 'Homère',
      wrong: wrong(
        ['Virgile', 'Virgile est un poète romain, auteur de l’Énéide.'],
        ['Tite-Live', 'Tite-Live est un historien romain.'],
        ['Hérodote', 'Hérodote est un auteur grec qui décrit les Grecs, pas le poète des épopées.'],
      ),
      gap: ['Platon dit qu’', ' fut l’éducateur de la Grèce.', ['Homère', 'Homere']],
      indice: 'Cherche à qui l’on attribue les deux grands poèmes grecs.',
      etapes: [
        'Pense à un poète dont les récits servent de modèle aux jeunes.',
        'Cherche l’auteur à qui l’on attribue les deux grandes épopées.',
      ],
    }),
    fait(P.olympie, {
      q: 'Dès 776 avant notre ère, dans quel sanctuaire organise-t-on des jeux ?',
      a: 'à Olympie',
      wrong: wrong(
        ['à Delphes', 'Delphes est le sanctuaire d’Apollon et de la Pythie.'],
        ['à Troie', 'Troie est la ville assiégée dans l’Iliade, pas un sanctuaire des jeux.'],
        ['sur l’Acropole d’Athènes', 'L’Acropole porte le Parthénon, un temple de la cité d’Athènes.'],
      ),
      gap: ['Dès 776 avant notre ère, des jeux sont institués au sanctuaire d’', '.', ['Olympie']],
      indice: 'Ces jeux s’accompagnent d’une trêve entre les cités.',
      etapes: [
        'Pense aux fêtes où seuls des Grecs peuvent concourir.',
        'Cherche le sanctuaire des athlètes, différent de celui de la Pythie.',
      ],
    }),
    fait(P.delphes, {
      q: 'Quel dieu est honoré à Delphes, où parle sa prêtresse, la Pythie ?',
      a: 'Apollon',
      wrong: wrong(
        ['Mars', 'Mars est un dieu romain, père de Romulus dans la légende.'],
        ['Poséidon', 'Poséidon est lié à la mer ; la Pythie sert un autre dieu.'],
        ['Zeus', 'Zeus est le roi des dieux grecs ; la Pythie sert un autre dieu.'],
      ),
      gap: ['À Delphes, la Pythie est la prêtresse du dieu ', '.', ['Apollon']],
      indice: 'Pense au dieu que sert la prêtresse de Delphes.',
      etapes: ['Repère le lieu, Delphes, puis sa prêtresse, la Pythie.', 'Cherche le dieu que cette prêtresse sert.'],
    }),
    fait(P.herodote, {
      q: 'D’après l’auteur grec Hérodote, qu’est-ce qui rassemble les Grecs ?',
      a: 'un même sang, une même langue et des sanctuaires communs',
      wrong: wrong(
        ['un même roi et une même capitale', 'Les cités sont séparées : il n’y a ni roi ni capitale commune.'],
        ['un seul dieu', 'Les Grecs honorent plusieurs dieux.'],
        ['une seule armée permanente', 'Les cités sont rivales : elles ne partagent pas une seule armée.'],
      ),
      gap: ['Pour Hérodote, les Grecs sont unis parce qu’ils parlent une même ', '.', ['langue']],
      indice: 'Pense à ce que deux Grecs de cités différentes peuvent partager.',
      etapes: [
        'Imagine deux Grecs de cités rivales qui se rencontrent.',
        'Cherche ce qui leur permet de se comprendre et de prier ensemble.',
      ],
    }),
    fait(P.aede, {
      q: 'Qu’est-ce qu’un aède dans la Grèce ancienne ?',
      a: 'un poète qui chante souvent lui-même ses œuvres',
      wrong: wrong(
        ['un soldat qui défend les remparts', 'L’aède est un poète, pas un guerrier.'],
        ['un prêtre qui rend des oracles', 'À Delphes, c’est la Pythie qui parle au nom d’Apollon.'],
        ['un athlète des jeux d’Olympie', 'L’aède chante des poèmes : il ne concourt pas comme athlète.'],
      ),
      gap: ['Un poète de la Grèce ancienne qui chante ses œuvres s’appelle un ', '.', ['aède', 'aede']],
      indice: 'Pense à un artiste qui fait entendre ses poèmes avec sa voix.',
      etapes: [
        'Imagine un homme qui chante les exploits des héros pendant une fête.',
        'Cherche le métier qui réunit la poésie et le chant.',
      ],
    }),
    fait(P.alphabet, {
      q: 'À quel alphabet les Grecs empruntent-ils leur écriture, vraisemblablement vers 800 avant notre ère ?',
      a: 'à l’alphabet phénicien',
      wrong: wrong(
        ['à l’alphabet latin', 'C’est l’inverse : l’alphabet latin naît de l’alphabet grec.'],
        ['aux hiéroglyphes égyptiens', 'Les hiéroglyphes sont des signes égyptiens, pas un alphabet emprunté ici.'],
        ['à l’écriture cunéiforme', 'Le cunéiforme est l’écriture de la Mésopotamie ancienne.'],
      ),
      gap: ['Les Grecs adoptent l’alphabet ', ', puis ils y ajoutent des voyelles.', ['phénicien', 'phenicien']],
      indice: 'Pense à un peuple que des Grecs côtoient à Chypre ou en Syrie.',
      etapes: [
        'Rappelle-toi que les Grecs côtoient un peuple qui écrit avec des consonnes.',
        'Cherche l’adjectif tiré du nom de ce peuple.',
      ],
    }),
  ],
  paires3: [
    ['Olympie', 'sanctuaire des jeux olympiques'],
    ['Delphes', 'sanctuaire d’Apollon'],
    ['Iliade', 'poème sur le siège de Troie'],
  ],
  paires5: [
    ['Olympie', 'lieu des jeux olympiques'],
    ['Pythie', 'prêtresse d’Apollon'],
    ['Iliade', 'siège de Troie'],
    ['Odyssée', 'retour d’Ulysse'],
    ['aède', 'poète qui chante'],
  ],
  ordre: ordre(
    REPERES_CITES,
    'l’alphabet, les jeux, l’écrit dans la cité, puis Périclès',
    'Avant notre ère, le plus grand nombre désigne la date la plus ancienne.',
    [
      'Compare les dates : avant notre ère, le plus grand nombre est le plus ancien.',
      'Range : alphabet vers 800, jeux en 776, écrit vers 650, Périclès au Ve siècle.',
    ],
  ),
  libres: [
    libre(P.olympie, {
      q: 'Dès 776 avant notre ère, dans quel sanctuaire organise-t-on des jeux ?',
      accepted: [
        'Olympie',
        'à Olympie',
        'a Olympie',
        'le sanctuaire d’Olympie',
        'sanctuaire d’Olympie',
        'au sanctuaire d’Olympie',
      ],
      erreurs: [
        ['Delphes', 'Delphes est le sanctuaire d’Apollon et de la Pythie.'],
        ['Athènes', 'Athènes est une cité ; les jeux olympiques sont institués dans un sanctuaire.'],
      ],
      indice: 'Ces jeux s’accompagnent d’une trêve entre les cités.',
      etapes: [
        'Pense aux fêtes où seuls des Grecs peuvent concourir.',
        'Cherche le sanctuaire des athlètes, différent de celui de la Pythie.',
      ],
    }),
    libre(P.delphes, {
      q: 'Comment appelle-t-on la prêtresse d’Apollon à Delphes ?',
      accepted: ['Pythie', 'la Pythie', 'une Pythie'],
      erreurs: [
        ['Athéna', 'Athéna est une déesse, pas la prêtresse de Delphes.'],
        ['aède', 'L’aède est un poète chanteur.'],
      ],
      indice: 'Son nom commence par la lettre P.',
      etapes: [
        'Repère le lieu : le sanctuaire de Delphes.',
        'Cherche le titre de la femme qui sert Apollon dans ce sanctuaire.',
      ],
    }),
    libre(P.poemes, {
      q: 'À quel poète attribue-t-on l’Iliade et l’Odyssée ?',
      accepted: ['Homère', 'Homere', 'à Homère', 'a Homere', 'au poète Homère'],
      erreurs: [
        ['Virgile', 'Virgile écrit l’Énéide, un poème romain.'],
        ['Hérodote', 'Hérodote décrit les Grecs : ce n’est pas le poète des épopées.'],
      ],
      indice: 'Platon l’appelle l’éducateur de la Grèce.',
      etapes: [
        'Pense aux deux grands poèmes des Grecs.',
        'Cherche le poète que Platon appelle l’éducateur de la Grèce.',
      ],
    }),
    libre(P.ulysse, {
      q: 'Quel héros de l’Odyssée veut rentrer à Ithaque ?',
      accepted: ['Ulysse'],
      erreurs: [
        ['Achille', 'Achille est un grand héros de l’Iliade, le récit de guerre.'],
        ['Énée', 'Énée est un prince troyen, lié à un récit sur Rome.'],
      ],
      indice: 'Ce héros est connu pour sa ruse.',
      etapes: ['Pense au poème qui raconte un long retour.', 'Cherche le héros rusé qui veut revoir son île.'],
    }),
    libre(P.voyelles, {
      q: 'Quelle sorte de lettres les Grecs ajoutent-ils à l’alphabet venu des Phéniciens ?',
      accepted: ['voyelles', 'les voyelles', 'des voyelles', 'voyelle', 'la voyelle'],
      erreurs: [
        ['consonnes', 'L’alphabet phénicien note déjà des consonnes : la nouveauté est ailleurs.'],
        ['chiffres', 'Les chiffres ne sont pas des lettres.'],
      ],
      indice: 'Les lettres A, E et O en font partie.',
      etapes: [
        'Compare les deux alphabets : le phénicien note surtout des consonnes.',
        'Cherche le nom de l’autre famille de lettres, comme A et O.',
      ],
    }),
    libre(P.delphes, {
      q: 'Quel adjectif, qui commence par « pan », qualifie un sanctuaire commun aux Grecs ?',
      accepted: [
        'panhellénique',
        'panhellenique',
        'panhelléniques',
        'panhelleniques',
        'pan-hellénique',
        'pan-hellenique',
      ],
      erreurs: [
        ['panathénien', 'Les Panathénées sont la fête d’une seule cité, Athènes.'],
        ['hellénique', 'Le début « pan », qui veut dire « tout », manque.'],
      ],
      indice: '« Pan » veut dire « tout » ; les Grecs se nomment aussi les Hellènes.',
      etapes: [
        'Pars du début « pan », qui veut dire « tout ».',
        'Ajoute l’adjectif formé sur le nom des Hellènes, les Grecs.',
      ],
    }),
    libre(P.siege, {
      q: 'Combien d’années le siège de Troie aurait-il duré, d’après le récit ?',
      accepted: ['10', 'dix', '10 ans', 'dix ans', '10 années', 'dix années'],
      erreurs: [
        ['1', 'L’Iliade raconte la dernière année : le siège entier est plus long.'],
        ['100', 'Le récit ne parle pas d’un siège d’un siècle.'],
      ],
      indice: 'L’Iliade ne raconte que la dernière de ces années.',
      etapes: [
        'Distingue la durée du siège de la partie racontée.',
        'Cherche un nombre rond d’années, plus petit que vingt.',
      ],
    }),
  ],
  docs: [
    {
      title: 'Le récit d’un voyageur (texte imaginé)',
      lines: [
        'J’arrive au sanctuaire où des jeux ont été institués en 776 avant notre ère.',
        'Pendant la fête, une trêve arrête les combats entre nos cités.',
        'Le soir, un poète chante ses vers sur un héros qui rentre à Ithaque.',
        'Pour concourir, il faut être reconnu comme Grec.',
      ],
      qs: [
        libre(P.olympie, {
          q: 'Dans quel sanctuaire le voyageur arrive-t-il ?',
          accepted: [
            'Olympie',
            'à Olympie',
            'a Olympie',
            'le sanctuaire d’Olympie',
            'sanctuaire d’Olympie',
            'au sanctuaire d’Olympie',
          ],
          erreurs: [
            ['Delphes', 'Delphes est lié à Apollon et à la Pythie, pas à ces jeux.'],
            ['Troie', 'Troie est la ville de l’Iliade.'],
          ],
          indice: 'Repère la date des jeux donnée à la ligne 1.',
          etapes: ['Repère à la ligne 1 les jeux et leur date.', 'Cherche le sanctuaire où ces jeux sont nés.'],
        }),
        libre(P.aede, {
          q: 'Quel nom grec donne-t-on au poète de la ligne 3, qui chante ses vers ?',
          accepted: ['aède', 'aede', 'un aède', 'un aede', 'l’aède', 'l’aede'],
          erreurs: [
            ['Pythie', 'La Pythie est la prêtresse de Delphes.'],
            ['héros', 'Le héros est le personnage chanté, pas le chanteur.'],
          ],
          indice: 'Ce nom commence par la lettre A.',
          etapes: [
            'Relis la ligne 3 : le poète utilise sa voix.',
            'Cherche le nom du poète chanteur de la Grèce ancienne.',
          ],
        }),
        libre(P.ulysse, {
          q: 'Quelle épopée raconte l’histoire chantée à la ligne 3 ?',
          accepted: ['Odyssée', 'l’Odyssée', 'Odyssee', 'l’Odyssee', 'une Odyssée'],
          erreurs: [
            ['Iliade', 'L’Iliade raconte la fin du siège de Troie, pas un retour à Ithaque.'],
            ['Énéide', 'L’Énéide est un poème romain sur Énée.'],
          ],
          indice: 'Pense au poème du long retour.',
          etapes: [
            'Repère à la ligne 3 le voyage vers Ithaque.',
            'Cherche le titre de l’épopée qui raconte ce retour.',
          ],
        }),
        libre(P.ulysse, {
          q: 'Comment s’appelle le héros dont parle la ligne 3 ?',
          accepted: ['Ulysse'],
          erreurs: [
            ['Achille', 'Achille combat à Troie : le récit du retour à Ithaque n’est pas le sien.'],
            ['Homère', 'Homère est le poète à qui l’on attribue le récit.'],
          ],
          indice: 'Ce héros rusé règne sur une île.',
          etapes: ['Repère l’île nommée à la ligne 3.', 'Cherche le héros qui veut y revenir.'],
        }),
        libre(P.treves, {
          q: 'La trêve de la ligne 2 montre que le monde grec est politiquement… Écris l’adjectif.',
          accepted: [
            'morcelé',
            'morcele',
            'divisé',
            'divise',
            'partagé',
            'partage',
            'fragmenté',
            'fragmente',
            'éclaté',
            'eclate',
            'séparé',
            'separe',
            'désuni',
            'desuni',
          ],
          erreurs: [
            ['uni', 'Si un seul pouvoir gouvernait, les cités ne se combattraient pas ainsi.'],
            ['rival', '« Rivales » décrit les cités ; cherche l’idée d’un monde en morceaux.'],
          ],
          indice: 'Pense à un ensemble coupé en plusieurs morceaux.',
          etapes: [
            'Relis la ligne 2 : des cités se combattent.',
            'Cherche l’adjectif qui décrit un monde coupé en morceaux.',
          ],
        }),
      ],
    },
    {
      title: 'Deux Grecs en voyage (texte imaginé)',
      lines: [
        'Lysias et Théron viennent de deux cités rivales.',
        'Au sanctuaire d’Apollon, ils interrogent sa célèbre prêtresse.',
        'Ils écrivent avec des lettres venues des Phéniciens, complétées par les Grecs.',
        'Tous deux aiment le poème sur la dernière année du siège de Troie.',
      ],
      qs: [
        libre(P.delphes, {
          q: 'Dans quel sanctuaire les deux Grecs de la ligne 2 se trouvent-ils ?',
          accepted: [
            'Delphes',
            'à Delphes',
            'a Delphes',
            'le sanctuaire de Delphes',
            'sanctuaire de Delphes',
            'au sanctuaire de Delphes',
          ],
          erreurs: [
            ['Olympie', 'Olympie est le sanctuaire des jeux olympiques.'],
            ['Athènes', 'Athènes est une cité, pas ce sanctuaire d’Apollon.'],
          ],
          indice: 'Pense au sanctuaire où sert la Pythie.',
          etapes: ['Repère à la ligne 2 le dieu et sa prêtresse.', 'Cherche le sanctuaire commun où ils sont honorés.'],
        }),
        libre(P.delphes, {
          q: 'Quel nom porte la prêtresse de la ligne 2 ?',
          accepted: ['Pythie', 'la Pythie'],
          erreurs: [
            ['Athéna', 'Athéna est une déesse, pas une prêtresse.'],
            ['aède', 'L’aède est un poète chanteur.'],
          ],
          indice: 'Son nom commence par la lettre P.',
          etapes: ['Relis la ligne 2 : la prêtresse sert Apollon.', 'Cherche le nom donné à cette prêtresse.'],
        }),
        libre(P.voyelles, {
          q: 'Quelles lettres les Grecs ont-ils ajoutées, comme le suggère la ligne 3 ?',
          accepted: ['voyelles', 'les voyelles', 'des voyelles', 'voyelle'],
          erreurs: [
            ['consonnes', 'Les Phéniciens écrivaient déjà des consonnes.'],
            ['chiffres', 'Les chiffres ne complètent pas un alphabet.'],
          ],
          indice: 'Les lettres A, E et O en font partie.',
          etapes: [
            'Pense à ce qui manque à l’alphabet phénicien.',
            'Cherche la famille de lettres des sons A, E ou O.',
          ],
        }),
        libre(P.siege, {
          q: 'Quel est le titre du poème évoqué à la ligne 4 ?',
          accepted: ['Iliade', 'l’Iliade'],
          erreurs: [
            ['Odyssée', 'L’Odyssée raconte le retour d’Ulysse après la guerre.'],
            ['Énéide', 'L’Énéide est un poème romain de Virgile.'],
          ],
          indice: 'Ce poème raconte la guerre, pas le retour.',
          etapes: [
            'Repère à la ligne 4 les mots « siège de Troie ».',
            'Cherche le titre de l’épopée qui raconte cette guerre.',
          ],
        }),
        libre(P.delphes, {
          q: 'Quel adjectif en « pan » qualifie le sanctuaire commun de la ligne 2 ?',
          accepted: ['panhellénique', 'panhellenique', 'pan-hellénique', 'pan-hellenique'],
          erreurs: [
            ['panathénien', 'Les Panathénées sont la fête d’Athènes seule.'],
            ['hellénique', 'Il manque le début « pan », qui veut dire « tout ».'],
          ],
          indice: '« Pan » veut dire « tout ».',
          etapes: [
            'Remarque que des Grecs de cités différentes viennent à la ligne 2.',
            'Associe « pan » à un adjectif tiré du nom des Hellènes.',
          ],
        }),
      ],
    },
  ],
};

// ——— Notion 2 : Rome du mythe à l’histoire ———

export const REPERES_ROME: readonly Repere[] = [
  { ...P.peuplement, label: 'Des habitants vivent déjà sur le site de Rome', annee: -950 },
  { ...P.date753, label: 'Date de la fondation de Rome selon la légende', annee: -753 },
  { ...P.hellanicos, label: 'Hellanicos raconte l’origine troyenne de Rome', annee: -450 },
  { ...P.titeLive, label: 'Tite-Live rapporte la légende de Romulus', annee: -20 },
  { ...P.muraille, label: 'Un archéologue découvre une muraille ancienne', annee: 1988 },
];

const SENS_ROME: Sens = {
  type: 'histoire',
  text: 'Une muraille ancienne découverte en 1988 a vite été baptisée « muraille de Romulus ».',
  source: 'eduscol-6e-recits-fondateurs',
  citation: P.muraille.quote,
};

const rome: NotionGuidee = {
  id: 'h6-rome-mythe-histoire',
  title: 'Rome, du mythe à l’histoire',
  sens: SENS_ROME,
  memo: [
    'Un **mythe** raconte des faits imaginaires transmis par la tradition ; selon la **légende**, Romulus, fils du dieu Mars, fonde Rome le 21 avril 753 avant notre ère ; une louve abrite et nourrit Romulus et son jumeau Rémus ; Romulus finit par tuer Rémus.',
    'Un autre récit rattache Rome au prince troyen Énée ; le Grec Hellanicos le rapporte au Ve siècle ; le poète Virgile le met en scène dans l’**Énéide** ; Rome veut ainsi apparaître comme l’**héritière** de la puissance grecque ; la légende des jumeaux glorifie sa future **domination**.',
    'L’**archéologie** montre des habitants dès le Xe siècle avant notre ère ; le site change beaucoup au VIIIe siècle ; en 1988, un archéologue découvre une muraille de ce siècle ; à l’époque d’Auguste, l’historien Tite-Live raconte la légende avec **scepticisme** : il en doute.',
  ],
  faits: [
    fait(P.romulus, {
      q: 'Selon la légende, qui fonde la ville de Rome ?',
      a: 'Romulus',
      wrong: wrong(
        ['Rémus', 'Rémus est le jumeau de Romulus : dans la légende, il est tué.'],
        ['Virgile', 'Virgile est le poète qui écrit l’Énéide.'],
        ['Ulysse', 'Ulysse est le héros grec de l’Odyssée.'],
      ),
      gap: ['Selon la légende, ', ', fils du dieu Mars, fonde Rome.', ['Romulus']],
      indice: 'C’est l’un des deux jumeaux, celui qui survit.',
      etapes: ['Rappelle-toi les deux jumeaux de la légende.', 'Cherche celui qui fonde la ville le 21 avril.'],
    }),
    fait(P.romulus, {
      q: 'De quel dieu Romulus est-il le fils, selon la légende ?',
      a: 'du dieu Mars',
      wrong: wrong(
        ['du dieu Apollon', 'Apollon est le dieu honoré à Delphes.'],
        ['du dieu Zeus', 'Zeus est le roi des dieux grecs ; le récit nomme un autre père.'],
        ['du dieu Poséidon', 'Poséidon est le dieu grec de la mer.'],
      ),
      gap: ['Dans la légende, Romulus est le fils du dieu ', '.', ['Mars']],
      indice: 'Un mois de l’année porte presque le même nom.',
      etapes: [
        'Sépare la légende des faits prouvés : un dieu est une croyance.',
        'Cherche le dieu romain donné comme père à Romulus.',
      ],
    }),
    fait(P.date753, {
      q: 'Selon la légende, à quelle date Romulus fonde-t-il Rome ?',
      a: 'le 21 avril 753 avant notre ère',
      wrong: wrong(
        ['le 21 avril 1988', '1988 est l’année d’une découverte d’archéologue.'],
        ['en 776 avant notre ère', '776 est la date des jeux olympiques à Olympie.'],
        ['en 587 avant notre ère', '587 est la date de la prise de Jérusalem.'],
      ),
      gap: ['La légende place la fondation de Rome en ', ' avant notre ère.', ['753', '-753']],
      indice: 'La date est au VIIIe siècle avant notre ère.',
      etapes: ['Pense au VIIIe siècle avant notre ère.', 'Retiens que la légende donne même le jour : le 21 avril.'],
    }),
    fait(P.remus, {
      q: 'Dans la légende, qui est le frère jumeau tué par Romulus ?',
      a: 'Rémus',
      wrong: wrong(
        ['Énée', 'Énée est un prince troyen, héros d’un autre récit.'],
        ['Auguste', 'Auguste a vraiment existé : Tite-Live écrit à son époque.'],
        ['Tite-Live', 'Tite-Live est l’historien qui rapporte la légende.'],
      ),
      gap: ['Dans la légende, Romulus tue son frère jumeau ', '.', ['Rémus', 'Remus']],
      indice: 'Son nom rime avec celui de son frère.',
      etapes: ['Rappelle-toi que la louve nourrit deux enfants.', 'Cherche le nom du second jumeau.'],
    }),
    fait(P.enee, {
      q: 'Quel prince troyen est au cœur de l’autre récit sur l’origine de Rome ?',
      a: 'Énée',
      wrong: wrong(
        ['Ulysse', 'Ulysse est un héros grec, pas un prince troyen.'],
        ['Achille', 'Achille est du côté grec dans l’Iliade.'],
        ['Romulus', 'Romulus appartient à la légende des jumeaux.'],
      ),
      gap: ['Un autre récit rattache Rome au prince troyen ', '.', ['Énée', 'Enée', 'Enee', 'Énee']],
      indice: 'Le poème de Virgile porte un titre tiré de son nom.',
      etapes: ['Pense à un homme venu de Troie.', 'Cherche celui qui donne son nom au poème de Virgile.'],
    }),
    fait(P.virgile, {
      q: 'Quel poète romain met la légende d’Énée en scène dans l’Énéide ?',
      a: 'Virgile',
      wrong: wrong(
        ['Homère', 'Homère est le poète grec de l’Iliade et de l’Odyssée.'],
        ['Hellanicos de Mytilène', 'Hellanicos est un auteur grec : il n’écrit pas l’Énéide.'],
        ['Tite-Live', 'Tite-Live écrit une histoire de Rome.'],
      ),
      gap: ['L’Énéide est un poème de ', '.', ['Virgile']],
      indice: 'Cherche un poète, et non un historien.',
      etapes: ['Élimine l’historien et le poète grec des épopées.', 'Cherche le poète romain qui raconte Énée.'],
    }),
    fait(P.peuplement, {
      q: 'Que montrent les fouilles sur le site de Rome ?',
      a: 'il est habité dès le Xe siècle avant notre ère',
      wrong: wrong(
        ['il est resté désert jusqu’au temps d’Auguste', 'Les fouilles montrent un peuplement bien plus ancien.'],
        ['il est habité seulement depuis 1988', '1988 est l’année d’une découverte : le site est habité bien avant.'],
        ['il n’a aucun habitant avant 753 avant notre ère', 'Des habitants sont là avant la date de la légende.'],
      ),
      gap: [
        'Les fouilles montrent des habitants sur le site de Rome dès le ',
        ' siècle avant notre ère.',
        ['Xe', 'X', '10e', '10ème', 'Xème', 'dixième', '10'],
      ],
      indice: 'Les habitants sont là avant la date donnée par la légende.',
      etapes: [
        'Compare la date de la légende avec les traces trouvées.',
        'Cherche un siècle plus ancien que le VIIIe.',
      ],
    }),
    fait(P.titeLive, {
      q: 'Comment l’historien romain Tite-Live présente-t-il la légende de Romulus ?',
      a: 'avec un doute qu’il ne cache pas',
      wrong: wrong(
        ['comme un fait sûr et prouvé', 'Tite-Live n’est pas lui-même convaincu par la légende.'],
        ['sans jamais la raconter', 'Tite-Live rapporte bien la légende.'],
        ['comme un récit sans lien avec Rome', 'La légende parle justement de la fondation de Rome.'],
      ),
      gap: ['Tite-Live rapporte la légende de Romulus avec un ', ' qu’il ne cache pas.', ['doute', 'scepticisme']],
      indice: 'Pense à quelqu’un qui n’est pas convaincu.',
      etapes: [
        'Imagine un auteur qui raconte sans être convaincu.',
        'Cherche le sentiment qu’il montre envers ce récit.',
      ],
    }),
  ],
  paires3: [
    ['Romulus', 'fondateur légendaire de Rome'],
    ['Virgile', 'auteur de l’Énéide'],
    ['Tite-Live', 'historien qui doute'],
  ],
  paires5: [
    ['Mars', 'père de Romulus dans la légende'],
    ['Rémus', 'jumeau tué'],
    ['Énée', 'prince troyen'],
    ['Virgile', 'auteur de l’Énéide'],
    ['archéologue', 'étudie les traces'],
  ],
  ordre: ordre(
    REPERES_ROME,
    'les habitants, la date de la légende, Hellanicos, Tite-Live, puis la muraille découverte',
    'Repère d’abord les dates avant notre ère ; la découverte moderne vient en dernier.',
    [
      'Place d’abord le Xe siècle, puis 753, puis le Ve siècle.',
      'Mets ensuite Tite-Live, au temps d’Auguste, avant la découverte de 1988.',
    ],
  ),
  libres: [
    libre(P.romulus, {
      q: 'Comment s’appelle le fondateur de Rome selon la légende ?',
      accepted: ['Romulus'],
      erreurs: [
        ['Rémus', 'Rémus est le jumeau tué dans la légende.'],
        ['Énée', 'Énée est le prince troyen d’un autre récit.'],
      ],
      indice: 'La légende en fait le fils du dieu Mars.',
      etapes: ['Pense à la légende des deux jumeaux.', 'Cherche celui qui survit et fonde la ville.'],
    }),
    libre(P.date753, {
      q: 'En quelle année avant notre ère la légende place-t-elle la fondation de Rome ?',
      accepted: [
        '753',
        '753 avant notre ère',
        '753 av. J.-C.',
        '753 av. J.-C',
        '753 avant J.-C.',
        '753 avant J.-C',
        'en 753',
        '-753',
        'l’an 753',
      ],
      erreurs: [
        ['776', '776 est la date des jeux olympiques à Olympie.'],
        ['587', '587 est la date de la prise de Jérusalem.'],
      ],
      indice: 'C’est une année du VIIIe siècle avant notre ère.',
      etapes: [
        'Rappelle-toi que la légende donne même le jour : le 21 avril.',
        'Retrouve l’année, au VIIIe siècle avant notre ère.',
      ],
    }),
    libre(P.mythe, {
      q: 'Le récit de la louve et des jumeaux est imaginaire, transmis par la tradition. Comment appelle-t-on ce genre de récit ?',
      accepted: ['mythe', 'un mythe', 'le mythe', 'légende', 'une légende', 'la légende', 'legende', 'une legende'],
      erreurs: [
        ['archéologie', 'L’archéologie étudie des traces réelles.'],
        ['chronologie', 'La chronologie range les événements dans le temps.'],
      ],
      indice: 'On le distingue de ce que l’histoire peut prouver.',
      etapes: [
        'Pense au récit des jumeaux et de la louve.',
        'Cherche le nom de ce genre de récit, différent des faits prouvés.',
      ],
    }),
    libre(P.louve, {
      q: 'Quel animal, selon la légende, abrite et nourrit les jumeaux Romulus et Rémus ?',
      accepted: ['louve', 'la louve', 'une louve', 'loup', 'un loup', 'le loup'],
      erreurs: [
        ['aigle', 'L’aigle est un autre symbole romain : il ne nourrit pas les jumeaux.'],
        ['ourse', 'La légende des jumeaux ne parle pas d’une ourse.'],
      ],
      indice: 'C’est la femelle d’un animal sauvage qui hurle.',
      etapes: ['Imagine la grotte où vivent les deux bébés.', 'Cherche la femelle sauvage qui les allaite.'],
    }),
    libre(P.virgile, {
      q: 'Quel est le titre du poème de Virgile qui met Énée en scène ?',
      accepted: ['Énéide', 'l’Énéide', 'Eneide', 'l’Eneide', 'Enéide', 'l’Enéide'],
      erreurs: [
        ['Iliade', 'L’Iliade est l’épopée grecque de la guerre de Troie.'],
        ['Odyssée', 'L’Odyssée raconte le retour d’Ulysse.'],
      ],
      indice: 'Le titre est formé sur le nom du héros.',
      etapes: ['Pense au nom du héros du poème.', 'Cherche le titre tiré de ce nom.'],
    }),
    libre(P.recits, {
      q: 'Quelle science étudie les traces fouillées dans le sol pour les comparer aux récits ?',
      accepted: ['archéologie', 'l’archéologie', 'archeologie', 'l’archeologie', 'une archéologie'],
      erreurs: [
        ['mythologie', 'La mythologie concerne les mythes, pas les traces du sol.'],
        ['poésie', 'La poésie raconte : elle ne fouille pas le sol.'],
      ],
      indice: 'Ses chercheurs font des fouilles.',
      etapes: ['Pense aux personnes qui fouillent le sol.', 'Cherche le nom de leur science, et non leur métier.'],
    }),
  ],
  docs: [
    {
      title: 'La fiche d’une élève (texte imaginé)',
      lines: [
        'Récit : un animal sauvage abrite et nourrit deux bébés jumeaux.',
        'Récit : l’un des jumeaux fonde la ville et tue son frère.',
        'Fouilles : des habitants vivent là dès le Xe siècle avant notre ère.',
        'Fouilles : le site se transforme beaucoup au VIIIe siècle avant notre ère.',
      ],
      qs: [
        libre(P.louve, {
          q: 'Quel est l’animal de la ligne 1, selon la légende ?',
          accepted: ['louve', 'la louve', 'une louve', 'loup', 'un loup', 'le loup'],
          erreurs: [
            ['aigle', 'La légende des jumeaux ne parle pas d’un aigle.'],
            ['ourse', 'Aucune ourse n’apparaît dans cette légende.'],
          ],
          indice: 'C’est la femelle d’un animal qui hurle.',
          etapes: ['Repère la légende des jumeaux à la ligne 1.', 'Cherche la femelle sauvage qui nourrit les bébés.'],
        }),
        libre(P.romulus, {
          q: 'Comment s’appelle le jumeau fondateur de la ligne 2 ?',
          accepted: ['Romulus'],
          erreurs: [
            ['Rémus', 'Rémus est le frère tué.'],
            ['Énée', 'Énée est le prince troyen d’un autre récit.'],
          ],
          indice: 'La légende en fait le fils du dieu Mars.',
          etapes: ['Repère à la ligne 2 le jumeau qui fonde la ville.', 'Rappelle-toi la légende et nomme ce jumeau.'],
        }),
        libre(P.remus, {
          q: 'Comment s’appelle le frère tué à la ligne 2 ?',
          accepted: ['Rémus', 'Remus'],
          erreurs: [
            ['Romulus', 'Romulus est celui qui fonde la ville.'],
            ['Énée', 'Énée est le héros d’un autre récit.'],
          ],
          indice: 'Son nom rime avec celui de son frère.',
          etapes: ['Nomme d’abord les deux jumeaux de la légende.', 'Garde celui qui est tué.'],
        }),
        libre(P.date753, {
          q: 'En quelle année avant notre ère la légende situe-t-elle l’action de la ligne 2 ?',
          accepted: [
            '753',
            '753 avant notre ère',
            '753 av. J.-C.',
            '753 av. J.-C',
            '753 avant J.-C.',
            '753 avant J.-C',
            'en 753',
            '-753',
          ],
          erreurs: [
            ['776', '776 est la date des jeux olympiques.'],
            ['1988', '1988 est l’année d’une découverte d’archéologue.'],
          ],
          indice: 'La fiche ne le dit pas : pense à la date de la légende.',
          etapes: [
            'Repère à la ligne 2 la fondation de la ville.',
            'Retrouve l’année que la légende donne à cette fondation.',
          ],
        }),
        libre(P.recits, {
          q: 'Quelle science apporte les informations des lignes 3 et 4 ?',
          accepted: ['archéologie', 'l’archéologie', 'archeologie', 'l’archeologie'],
          erreurs: [
            ['mythologie', 'La mythologie concerne les mythes.'],
            ['poésie', 'La poésie raconte : elle ne fouille pas.'],
          ],
          indice: 'Les lignes 3 et 4 commencent par « Fouilles ».',
          etapes: [
            'Repère le mot qui ouvre les lignes 3 et 4.',
            'Cherche la science qui étudie les traces trouvées dans le sol.',
          ],
        }),
      ],
    },
    {
      title: 'Pourquoi raconter ces origines ? (texte imaginé)',
      lines: [
        'Un récit relie Rome à un prince qui a fui la ville de Troie.',
        'Un poète romain en fait un grand poème.',
        'La ville veut paraître l’héritière d’un peuple puissant, celui des cités rivales et d’Homère.',
        'Un historien romain rapporte une autre légende, sans en être convaincu.',
      ],
      qs: [
        libre(P.enee, {
          q: 'Quel est le nom du prince de la ligne 1 ?',
          accepted: ['Énée', 'Enée', 'Enee', 'le prince Énée'],
          erreurs: [
            ['Ulysse', 'Ulysse est un héros grec.'],
            ['Romulus', 'Romulus appartient à la légende des jumeaux.'],
          ],
          indice: 'Le poème de Virgile porte un titre tiré de son nom.',
          etapes: [
            'Repère à la ligne 1 que le prince vient de Troie.',
            'Cherche le prince troyen lié à l’origine de Rome.',
          ],
        }),
        libre(P.virgile, {
          q: 'Comment s’appelle le poète de la ligne 2 ?',
          accepted: ['Virgile', 'le poète Virgile'],
          erreurs: [
            ['Homère', 'Homère est un poète grec.'],
            ['Tite-Live', 'Tite-Live est un historien.'],
          ],
          indice: 'Il écrit l’Énéide.',
          etapes: ['Repère à la ligne 2 qu’il s’agit d’un Romain.', 'Cherche l’auteur du poème sur Énée.'],
        }),
        libre(P.virgile, {
          q: 'Quel est le titre du poème évoqué à la ligne 2 ?',
          accepted: ['Énéide', 'l’Énéide', 'Eneide', 'l’Eneide', 'Enéide', 'l’Enéide'],
          erreurs: [
            ['Iliade', 'L’Iliade est un poème grec.'],
            ['Odyssée', 'L’Odyssée raconte le retour d’Ulysse.'],
          ],
          indice: 'Le titre vient du nom du héros.',
          etapes: ['Retrouve le nom du prince de la ligne 1.', 'Cherche le titre du poème, tiré de ce nom.'],
        }),
        libre(P.heritiers, {
          q: 'De quel peuple Rome veut-elle paraître l’héritière à la ligne 3 ?',
          accepted: ['grec', 'les Grecs', 'Grecs', 'le peuple grec', 'des Grecs', 'aux Grecs', 'peuple grec'],
          erreurs: [
            ['égyptien', 'La ligne 3 parle d’Homère, qui n’est pas égyptien.'],
            ['hébreu', 'La ligne 3 parle d’Homère, pas de la Bible.'],
          ],
          indice: 'Homère est un de leurs poètes.',
          etapes: ['Repère à la ligne 3 le nom d’Homère.', 'Cherche le peuple de ce poète.'],
        }),
        libre(P.titeLive, {
          q: 'Comment s’appelle l’historien de la ligne 4 ?',
          accepted: ['Tite-Live', 'Tite Live', 'l’historien Tite-Live'],
          erreurs: [
            ['Virgile', 'Virgile est un poète.'],
            ['Hellanicos', 'Hellanicos est un auteur grec, pas romain.'],
          ],
          indice: 'Il écrit à l’époque d’Auguste.',
          etapes: [
            'Repère à la ligne 4 qu’il est romain et historien.',
            'Cherche celui qui doute de la légende qu’il raconte.',
          ],
        }),
      ],
    },
  ],
};

// ——— Notion 3 : la naissance du monothéisme juif ———

export const REPERES_MONOTHEISME: readonly Repere[] = [
  { ...P.royaumes, label: 'Les royaumes d’Israël et de Juda sont attestés', annee: -750 },
  { ...P.prise, label: 'Les Babyloniens prennent Jérusalem', annee: -587 },
  { ...P.prise, label: 'Des exilés reviennent à Jérusalem', annee: -538 },
  { ...P.qumran, label: 'Date du manuscrit du livre de Samuel trouvé à Qumran', annee: -250 },
];

const SENS_MONOTHEISME: Sens = {
  type: 'savais-tu',
  text: 'Le plus ancien manuscrit d’un livre de la Bible hébraïque a été découvert à Qumran en 1947.',
  source: 'bnf-judaisme-textes',
  citation: P.qumran.quote,
};

const monotheisme: NotionGuidee = {
  id: 'h6-monotheisme-juif',
  title: 'La naissance du monothéisme juif',
  sens: SENS_MONOTHEISME,
  memo: [
    'Le monde **polythéiste** admet plusieurs dieux ; selon les historiens, les Hébreux passent de la **monolâtrie** au **monothéisme** ; la monolâtrie adore un seul dieu sans nier les autres ; le monothéisme affirme qu’un seul dieu existe, créateur du monde.',
    'Ce passage a lieu pendant l’**exil** : les Babyloniens prennent Jérusalem en 587 avant notre ère ; après la défaite, les **élites** du royaume de Juda sont déportées à Babylone ; le retour à Jérusalem a lieu en 538 ; l’archéologie confirme les royaumes d’Israël et de Juda à partir du VIIIe siècle.',
    'La **Bible** hébraïque est rédigée au Ier millénaire avant notre ère ; la **Torah**, qui veut dire « enseignement », réunit les cinq livres du **Pentateuque** ; selon le récit biblique, Moïse reçoit les « Dix Paroles » sur le mont Sinaï ; la tradition croyante lui attribue le Pentateuque ; les historiens le datent de plusieurs siècles plus tard ; à Qumran, on découvre en 1947 un manuscrit du livre de Samuel ; il date du IIIe siècle avant notre ère.',
  ],
  faits: [
    fait(P.monotheisme, {
      q: 'Qu’est-ce que le monothéisme ?',
      a: 'la croyance en un seul dieu, créateur du monde',
      wrong: wrong(
        ['la croyance en plusieurs dieux', 'C’est la définition du polythéisme.'],
        ['l’absence de toute croyance', 'Le monothéisme est une croyance religieuse.'],
        [
          'adorer un dieu sans nier que d’autres existent',
          'C’est la monolâtrie : les autres dieux restent jugés réels.',
        ],
      ),
      gap: ['Croire qu’il n’existe qu’un seul dieu, c’est le ', '.', ['monothéisme', 'monotheisme']],
      indice: 'Le début du mot veut dire « un seul ».',
      etapes: [
        'Regarde le début du mot : « mono » veut dire un seul.',
        'Pense au mot grec « theos », qui veut dire dieu.',
      ],
    }),
    fait(P.polytheisme, {
      q: 'Qu’est-ce que le polythéisme ?',
      a: 'une religion qui admet plusieurs dieux',
      wrong: wrong(
        ['une religion avec un seul dieu', 'C’est le monothéisme.'],
        ['un livre sacré', 'Le polythéisme est une croyance, pas un livre.'],
        ['un bâtiment pour prier', 'Le mot désigne une croyance, pas un bâtiment.'],
      ),
      gap: ['Admettre l’existence de plusieurs dieux, c’est le ', '.', ['polythéisme', 'polytheisme']],
      indice: 'Le début du mot veut dire « plusieurs ».',
      etapes: [
        'Regarde le début du mot : « poly » veut dire plusieurs.',
        'Pense aux dieux grecs, comme Apollon et Athéna.',
      ],
    }),
    fait(P.monolatrie, {
      q: 'Qu’est-ce que la monolâtrie ?',
      a: 'adorer un seul dieu sans nier l’existence d’autres dieux',
      wrong: wrong(
        ['honorer tous les dieux à égalité', 'La monolâtrie préfère un dieu aux autres.'],
        ['ne croire en aucun dieu', 'La monolâtrie est une forme de culte.'],
        ['croire qu’un seul dieu existe', 'C’est le monothéisme : les autres dieux sont alors niés.'],
      ),
      gap: ['Adorer un seul dieu sans nier que d’autres existent, c’est la ', '.', ['monolâtrie', 'monolatrie']],
      indice: 'Ce n’est pas encore la croyance en un dieu unique.',
      etapes: [
        'Distingue deux idées : préférer un dieu, ou nier tous les autres.',
        'Garde l’idée d’un dieu préféré, honoré au milieu d’autres dieux.',
      ],
    }),
    fait(P.passage, {
      q: 'Selon les historiens, à quel moment les Hébreux passent-ils au monothéisme ?',
      a: 'au moment de l’exil à Babylone',
      wrong: wrong(
        ['au moment de la fondation de Rome', 'La fondation légendaire de Rome n’a aucun lien avec ce passage.'],
        ['au moment des premiers jeux d’Olympie', 'Les jeux sont une fête grecque.'],
        ['au temps des premiers outils', 'Ce passage a lieu au Ier millénaire avant notre ère, bien plus tard.'],
      ),
      gap: ['Selon les historiens, les Hébreux passent au monothéisme pendant l’exil à ', '.', ['Babylone']],
      indice: 'Pense à la grande épreuve qui suit une défaite.',
      etapes: [
        'Rappelle-toi la défaite du royaume de Juda.',
        'Cherche ce que vivent alors les élites, déportées loin de chez elles.',
      ],
    }),
    fait(P.prise, {
      q: 'En quelle année les Babyloniens prennent-ils Jérusalem ?',
      a: 'en 587 avant notre ère',
      wrong: wrong(
        ['en 753 avant notre ère', '753 est la date légendaire de la fondation de Rome.'],
        ['en 776 avant notre ère', '776 est la date des jeux olympiques.'],
        ['en 538 avant notre ère', '538 est la date du retour à Jérusalem.'],
      ),
      gap: ['Les Babyloniens prennent Jérusalem en ', ' avant notre ère.', ['587', '-587']],
      indice: 'La prise de la ville précède le retour de 538.',
      etapes: [
        'Pense que la prise de la ville vient avant le retour.',
        'Cherche une année du VIe siècle, plus ancienne que 538.',
      ],
    }),
    fait(P.torah, {
      q: 'La Torah réunit cinq livres de la Bible hébraïque. Quel autre nom porte cet ensemble ?',
      a: 'le Pentateuque',
      wrong: wrong(
        ['l’Odyssée', 'L’Odyssée est une épopée grecque.'],
        ['l’Énéide', 'L’Énéide est un poème de Virgile.'],
        ['les Prophètes', 'Les Prophètes forment une autre partie de la Bible hébraïque.'],
      ),
      gap: ['La Torah désigne les cinq livres du ', '.', ['Pentateuque']],
      indice: 'Le début du mot rappelle le nombre cinq.',
      etapes: [
        'Compte les livres : il y en a cinq.',
        'Cherche le nom qui commence comme « pentagone », une figure à cinq côtés.',
      ],
    }),
    fait(P.redaction, {
      q: 'Quand les livres de la Bible hébraïque ont-ils été rédigés ?',
      a: 'au Ier millénaire avant notre ère',
      wrong: wrong(
        ['avant l’invention de l’écriture', 'Un livre ne peut pas être rédigé sans écriture.'],
        ['au Moyen Âge', 'Ces livres existent bien avant le Moyen Âge.'],
        ['au XXe siècle', '1947 est l’année de la découverte d’un manuscrit, pas de sa rédaction.'],
      ),
      gap: [
        'La Bible hébraïque est rédigée au ',
        ' millénaire avant notre ère.',
        ['Ier', '1er', 'premier', 'I er', '1 er'],
      ],
      indice: 'C’est le dernier millénaire avant notre ère.',
      etapes: [
        'Sépare la date de rédaction et la découverte des manuscrits.',
        'Compte les millénaires en remontant avant notre ère.',
      ],
    }),
    fait(P.royaumes, {
      q: 'Quels royaumes des Hébreux sont confirmés par l’archéologie ?',
      a: 'les royaumes d’Israël et de Juda',
      wrong: wrong(
        ['les royaumes d’Athènes et de Sparte', 'Athènes et Sparte sont des cités grecques.'],
        ['les royaumes de Troie et d’Ithaque', 'Ce sont des lieux des épopées grecques.'],
        ['les royaumes de Rome et de Babylone', 'Rome et Babylone ne sont pas des royaumes des Hébreux.'],
      ),
      gap: ['L’archéologie confirme les deux royaumes d’Israël et de ', '.', ['Juda']],
      indice: 'Les élites de ce royaume partent ensuite en exil.',
      etapes: ['Pense au royaume dont les élites sont déportées.', 'Associe-le au royaume d’Israël, son voisin.'],
    }),
  ],
  paires3: [
    ['monothéisme', 'un seul dieu existe'],
    ['polythéisme', 'plusieurs dieux existent'],
    ['Torah', 'cinq livres du Pentateuque'],
  ],
  paires5: [
    ['monothéisme', 'un seul dieu existe'],
    ['polythéisme', 'plusieurs dieux existent'],
    ['monolâtrie', 'un dieu préféré parmi d’autres'],
    ['exil', 'départ forcé à Babylone'],
    ['Torah', 'mot qui veut dire enseignement'],
  ],
  ordre: ordre(
    REPERES_MONOTHEISME,
    'les deux royaumes, la prise de Jérusalem, le retour, puis le manuscrit',
    'Avant notre ère, le plus grand nombre désigne la date la plus ancienne.',
    ['Place le VIIIe siècle, puis 587 et 538.', 'Mets en dernier le manuscrit, daté du IIIe siècle avant notre ère.'],
  ),
  libres: [
    libre(P.monotheisme, {
      q: 'Comment appelle-t-on la croyance en un seul dieu ?',
      accepted: ['monothéisme', 'le monothéisme', 'monotheisme', 'un monothéisme'],
      erreurs: [
        ['polythéisme', 'Le polythéisme admet plusieurs dieux.'],
        ['monolâtrie', 'La monolâtrie ne nie pas les autres dieux.'],
      ],
      indice: 'Le début du mot veut dire « un seul ».',
      etapes: ['Commence le mot par « mono », un seul.', 'Ajoute la partie du mot qui parle de dieu.'],
    }),
    libre(P.passage, {
      q: 'Vers quelle ville les élites du royaume de Juda sont-elles déportées ?',
      accepted: ['Babylone', 'à Babylone', 'a Babylone', 'vers Babylone'],
      erreurs: [
        ['Rome', 'Rome n’est pas la destination de cet exil.'],
        ['Jérusalem', 'Jérusalem est la ville quittée, puis retrouvée.'],
      ],
      indice: 'Les vainqueurs de la guerre en sont les habitants.',
      etapes: ['Rappelle-toi qui prend Jérusalem.', 'Cherche la ville de ces vainqueurs.'],
    }),
    libre(P.prise, {
      q: 'En quelle année avant notre ère a lieu le retour à Jérusalem ?',
      accepted: [
        '538',
        '538 avant notre ère',
        '538 av. J.-C.',
        '538 av. J.-C',
        '538 avant J.-C.',
        '538 avant J.-C',
        'en 538',
        '-538',
      ],
      erreurs: [
        ['587', '587 est la date de la prise de la ville.'],
        ['753', '753 est la date légendaire de Rome.'],
      ],
      indice: 'Le retour vient après la prise de 587.',
      etapes: [
        'Pars de la prise de la ville, en 587.',
        'Cherche l’année du retour, une cinquantaine d’années plus tard.',
      ],
    }),
    libre(P.torah, {
      q: 'Quel mot hébreu, qui veut dire « enseignement », désigne les cinq livres du Pentateuque ?',
      accepted: ['Torah', 'la Torah', 'Thora', 'la Thora', 'Tora', 'la Tora', 'Thorah'],
      erreurs: [
        ['Talmud', 'Le Talmud est issu de l’enseignement oral.'],
        ['Bible', 'La Bible est un ensemble plus large.'],
      ],
      indice: 'Le mot commence par la lettre T.',
      etapes: ['Pense au cœur de la Bible hébraïque.', 'Cherche le nom hébreu de ses cinq livres.'],
    }),
    libre(P.tables, {
      q: 'Selon le récit biblique, qui reçoit les « Dix Paroles » sur le mont Sinaï ?',
      accepted: ['Moïse', 'à Moïse', 'Moise', 'a Moise'],
      erreurs: [
        ['Noé', 'Noé est le héros du récit du déluge.'],
        ['Romulus', 'Romulus appartient à la légende de Rome.'],
      ],
      indice: 'La tradition croyante lui attribue aussi le Pentateuque.',
      etapes: [
        'Rappelle-toi que ce récit est une croyance religieuse.',
        'Cherche le personnage à qui la tradition attribue le Pentateuque.',
      ],
    }),
    libre(P.polytheisme, {
      q: 'Comment appelle-t-on une religion qui admet plusieurs dieux ?',
      accepted: ['polythéisme', 'le polythéisme', 'polytheisme', 'un polythéisme'],
      erreurs: [
        ['monothéisme', 'Le monothéisme n’admet qu’un seul dieu.'],
        ['judaïsme', 'Le judaïsme est monothéiste.'],
      ],
      indice: 'Le début du mot veut dire « plusieurs ».',
      etapes: ['Commence le mot par « poly », plusieurs.', 'Ajoute la partie du mot qui parle de dieux.'],
    }),
  ],
  docs: [
    {
      title: 'Le texte et les traces (texte imaginé)',
      lines: [
        'Selon le récit biblique, un homme reçoit les « Dix Paroles » au Sinaï.',
        'La tradition croyante lui attribue aussi cinq livres de la Bible hébraïque.',
        'Les historiens datent ces cinq livres de plusieurs siècles plus tard.',
        'En 1947, on découvre un très ancien manuscrit du livre de Samuel.',
      ],
      qs: [
        libre(P.tables, {
          q: 'Qui est l’homme des lignes 1 et 2 ?',
          accepted: ['Moïse', 'Moise'],
          erreurs: [
            ['Noé', 'Noé est le héros du récit du déluge.'],
            ['Énée', 'Énée est un prince troyen.'],
          ],
          indice: 'Le récit se passe sur une montagne.',
          etapes: [
            'Repère à la ligne 1 les « Dix Paroles » et le Sinaï.',
            'Cherche le personnage qui les reçoit dans le récit.',
          ],
        }),
        libre(P.torah, {
          q: 'Comment appelle-t-on les cinq livres de la ligne 2 ?',
          accepted: ['Torah', 'la Torah', 'Pentateuque', 'le Pentateuque', 'Thora', 'la Thora', 'Tora', 'la Tora'],
          erreurs: [
            ['Talmud', 'Le Talmud est issu de l’enseignement oral.'],
            ['Prophètes', 'Les Prophètes forment une autre partie de la Bible.'],
          ],
          indice: 'Deux noms sont possibles : un seul suffit.',
          etapes: ['Compte les livres de la ligne 2.', 'Donne leur nom hébreu, ou celui qui évoque le nombre cinq.'],
        }),
        libre(P.qumran, {
          q: 'Dans quel site le manuscrit de la ligne 4 a-t-il été découvert ?',
          accepted: ['Qumran', 'Qumrân', 'à Qumran', 'a Qumran', 'à Qumrân', 'Qoumrân', 'Qoumran'],
          erreurs: [
            ['Babylone', 'Babylone est le lieu de l’exil.'],
            ['Olympie', 'Olympie est un sanctuaire grec.'],
          ],
          indice: 'Le nom de ce site commence par la lettre Q.',
          etapes: ['Repère à la ligne 4 l’année de la découverte.', 'Cherche le site où ce manuscrit a été trouvé.'],
        }),
        libre(P.qumran, {
          q: 'De quel siècle avant notre ère date le manuscrit de la ligne 4 ?',
          accepted: [
            '3e',
            'IIIe',
            '3',
            'III',
            'troisième',
            '3ème',
            'IIIème',
            'le 3e',
            'le IIIe',
            '3e siècle',
            'IIIe siècle',
            'le 3e siècle',
            'le IIIe siècle',
            'troisième siècle',
            'le troisième siècle',
            '3e siècle avant notre ère',
            'IIIe siècle avant notre ère',
            '3e siècle av. J.-C.',
            'IIIe siècle av. J.-C.',
            '3e siècle av. J.-C',
            'IIIe siècle av. J.-C',
          ],
          erreurs: [
            ['1er', 'Le Ier millénaire concerne la rédaction : la question porte sur un siècle.'],
            ['20e', 'Le XXe siècle est celui de la découverte, pas du manuscrit.'],
          ],
          indice: 'C’est un siècle avant notre ère, bien après l’exil.',
          etapes: [
            'Distingue la découverte en 1947 et l’âge du manuscrit.',
            'Écris le numéro du siècle avant notre ère.',
          ],
        }),
        libre(P.recits, {
          q: 'Quelle science, qui fouille le sol, permet de confronter ces récits à des traces ?',
          accepted: ['archéologie', 'l’archéologie', 'archeologie', 'l’archeologie'],
          erreurs: [
            ['mythologie', 'La mythologie concerne les mythes.'],
            ['poésie', 'La poésie ne fouille pas le sol.'],
          ],
          indice: 'Ses chercheurs font des fouilles.',
          etapes: [
            'Distingue le récit religieux et les objets retrouvés.',
            'Cherche la science qui étudie ces objets.',
          ],
        }),
      ],
    },
    {
      title: 'Les grandes dates d’un exil (texte imaginé)',
      lines: [
        'Les Babyloniens prennent Jérusalem en 587 avant notre ère.',
        'Les élites du royaume vaincu sont emmenées loin de chez elles.',
        'Pendant cette époque, selon les historiens, le dieu préféré devient le seul dieu.',
        'Les exilés reviennent en 538 avant notre ère.',
      ],
      qs: [
        libre(P.passage, {
          q: 'Quel est le nom du royaume vaincu de la ligne 2 ?',
          accepted: ['Juda', 'le royaume de Juda', 'de Juda', 'royaume de Juda'],
          erreurs: [
            ['Israël', 'La ligne 2 parle du royaume dont Jérusalem est prise.'],
            ['Troie', 'Troie est la ville de l’Iliade.'],
          ],
          indice: 'C’est l’un des deux royaumes confirmés par l’archéologie.',
          etapes: ['Repère à la ligne 1 la ville de Jérusalem.', 'Cherche le royaume dont les élites partent en exil.'],
        }),
        libre(P.passage, {
          q: 'Dans quelle ville les élites de la ligne 2 sont-elles emmenées ?',
          accepted: ['Babylone', 'à Babylone', 'a Babylone'],
          erreurs: [
            ['Jérusalem', 'C’est la ville qu’elles quittent.'],
            ['Rome', 'Rome n’est pas liée à cet exil.'],
          ],
          indice: 'Les vainqueurs de la ligne 1 en sont les habitants.',
          etapes: ['Repère à la ligne 1 le peuple vainqueur.', 'Cherche la ville qui porte le nom de ce peuple.'],
        }),
        libre(P.prise, {
          q: 'Combien d’années séparent la prise de la ville et le retour ?',
          accepted: ['49', '49 ans', 'quarante-neuf', 'quarante neuf', 'quarante-neuf ans', '49 années'],
          erreurs: [
            ['1125', 'Avant notre ère, on soustrait les dates, on ne les additionne pas.'],
            ['59', 'Refais la soustraction : le résultat est inférieur à cinquante.'],
          ],
          indice: 'Soustrais la plus petite date de la plus grande.',
          etapes: ['Relève les dates des lignes 1 et 4.', 'Soustrais la plus petite de la plus grande.'],
        }),
        libre(P.passage, {
          q: 'Quel mot désigne la croyance obtenue à la fin de la ligne 3 ?',
          accepted: ['monothéisme', 'le monothéisme', 'monotheisme', 'un monothéisme'],
          erreurs: [
            ['polythéisme', 'Le polythéisme admet plusieurs dieux.'],
            ['monolâtrie', 'La monolâtrie est le point de départ : elle ne nie pas les autres dieux.'],
          ],
          indice: 'Le début du mot veut dire « un seul ».',
          etapes: [
            'Repère à la ligne 3 les mots « le seul dieu ».',
            'Cherche le nom de la croyance en un dieu unique.',
          ],
        }),
        libre(P.monolatrie, {
          q: 'À la ligne 3, avant ce changement, un dieu est préféré sans nier les autres. Comment appelle-t-on ce culte ?',
          accepted: ['monolâtrie', 'la monolâtrie', 'monolatrie', 'une monolâtrie'],
          erreurs: [
            ['monothéisme', 'Le monothéisme vient ensuite : les autres dieux sont niés.'],
            ['polythéisme', 'Le polythéisme admet plusieurs dieux sans dire qu’un seul est préféré.'],
          ],
          indice: 'Le mot commence par « mono ».',
          etapes: [
            'Distingue le dieu préféré et le dieu unique.',
            'Cherche le nom du culte d’un dieu préféré parmi d’autres.',
          ],
        }),
      ],
    },
  ],
};

// ——— Notion 4 : citoyenneté et démocratie à Athènes ———

export const REPERES_CITOYENNETE: readonly Repere[] = [
  { ...P.solon, label: 'Les réformes de Solon', annee: -590 },
  { ...P.pisistrate, label: 'La tyrannie de Pisistrate', annee: -561 },
  { ...P.clisthene, label: 'Les réformes de Clisthène', annee: -507 },
  { ...P.salamine, label: 'La bataille de Salamine', annee: -480 },
];

const SENS_CITOYENNETE: Sens = {
  type: 'histoire',
  text: 'La qualité de citoyen est une invention des cités grecques.',
  source: 'vie-publique-citoyennete-antiquite',
  citation: P.invention.quote,
};

const citoyennete: NotionGuidee = {
  id: 'h6-citoyennete-athenes',
  title: 'Citoyenneté et démocratie à Athènes',
  sens: SENS_CITOYENNETE,
  memo: [
    'La **citoyenneté** est inventée par les cités grecques : à Athènes, le citoyen participe à la vie politique et défend la cité ; il prend part à la **religion civique** ; la fête des **Panathénées** honore la déesse protectrice ; un **bas-relief** du Parthénon, appelé la frise, montre ce culte au temps de Périclès.',
    'La **démocratie**, pouvoir des citoyens, naît par étapes : au début du VIe siècle avant notre ère, Solon annule les **dettes** ; il fait entrer les plus pauvres à l’**Ecclésia**, l’assemblée ; de 561 à 510, la cité connaît la **tyrannie**, d’abord avec Pisistrate ; à partir de 507, Clisthène réforme la cité et le pouvoir politique passe à l’Ecclésia ; en 480, à Salamine, les citoyens les plus pauvres, **rameurs**, sauvent la cité face aux Perses.',
    'Environ 10 % des habitants seulement sont citoyens : les femmes, les esclaves et les **métèques**, des étrangers installés, sont exclus ; l’**ostracisme** bannit un citoyen pour dix ans, après un jugement du peuple.',
  ],
  faits: [
    fait(P.invention, {
      q: 'Qui invente la qualité de citoyen, dans l’Antiquité ?',
      a: 'les cités grecques',
      wrong: wrong(
        ['les pharaons d’Égypte', 'Le pharaon est un souverain : il n’invente pas la qualité de citoyen.'],
        ['les Babyloniens', 'La citoyenneté vient des cités grecques.'],
        ['les chasseurs de la préhistoire', 'La citoyenneté suppose une cité organisée.'],
      ),
      gap: ['La qualité de citoyen est une invention des cités de la ', ' antique.', ['Grèce', 'Grece']],
      indice: 'Pense à la région d’Athènes et de ses voisines.',
      etapes: ['Pense à un monde organisé en cités.', 'Cherche où se trouvent ces cités rivales, comme Athènes.'],
    }),
    fait(P.droit, {
      q: 'Quel droit essentiel le citoyen grec possède-t-il ?',
      a: 'participer à la gestion des affaires publiques',
      wrong: wrong(
        ['gouverner seul, sans les autres', 'Le citoyen participe avec les autres, il ne gouverne pas seul.'],
        ['ne jamais défendre la cité', 'Défendre la cité fait partie de la citoyenneté athénienne.'],
        ['commander aux dieux', 'La citoyenneté donne un droit politique, pas un pouvoir sur les dieux.'],
      ),
      gap: ['Le citoyen a le droit de participer à la gestion des ', ' publiques.', ['affaires', 'choses']],
      indice: 'Il aide à gérer ce qui concerne toute la cité.',
      etapes: ['Imagine une décision qui concerne toute la cité.', 'Cherche ce que le citoyen aide alors à gérer.'],
    }),
    fait(P.exclus, {
      q: 'À Athènes, qui est exclu de la citoyenneté ?',
      a: 'les femmes, les esclaves et les métèques',
      wrong: wrong(
        ['tous les hommes libres nés dans la cité', 'Les citoyens sont justement des hommes libres de la cité.'],
        ['les citoyens qui votent', 'Voter est un droit du citoyen.'],
        ['seulement les soldats', 'Défendre la cité fait partie de la citoyenneté.'],
      ),
      gap: [
        'À Athènes, les femmes, les esclaves et les étrangers installés, appelés les ',
        ', ne sont pas citoyens.',
        ['métèques', 'metèques', 'meteques', 'métèque'],
      ],
      indice: 'Habiter Athènes ne suffit pas pour être citoyen.',
      etapes: ['Cherche les habitants qui ne votent pas.', 'Pense aussi à ceux qui sont venus d’ailleurs.'],
    }),
    fait(P.meteque, {
      q: 'Qu’est-ce qu’un métèque à Athènes ?',
      a: 'un étranger installé dans la cité, sans la citoyenneté',
      wrong: wrong(
        ['un tyran qui dirige la cité', 'Le tyran prend le pouvoir : le métèque n’en a pas.'],
        ['une prêtresse du sanctuaire de Delphes', 'La prêtresse de Delphes est la Pythie.'],
        ['un citoyen banni pour dix ans', 'C’est le sort d’un citoyen frappé d’ostracisme.'],
      ),
      gap: ['Un étranger installé dans la cité sans être citoyen est un ', '.', ['métèque', 'meteque', 'metèque']],
      indice: 'Il habite la cité mais vient d’ailleurs.',
      etapes: ['Distingue l’habitant venu d’ailleurs du citoyen.', 'Cherche son nom grec, qui commence par M.'],
    }),
    fait(P.panathenees, {
      q: 'Quelle fête honore surtout la déesse protectrice d’Athènes ?',
      a: 'les Panathénées',
      wrong: wrong(
        ['les jeux olympiques', 'Les jeux olympiques ont lieu à Olympie.'],
        ['l’ostracisme', 'L’ostracisme bannit un citoyen : ce n’est pas une fête.'],
        ['les trêves', 'Une trêve est un arrêt des combats, pas cette fête.'],
      ),
      gap: [
        'La principale fête de la déesse protectrice d’Athènes est celle des ',
        '.',
        ['Panathénées', 'Panathenees'],
      ],
      indice: 'Le mot contient « pan », qui veut dire « tout ».',
      etapes: [
        'Pense au culte que toute la cité rend à sa déesse.',
        'Cherche la fête dont le nom commence par « Pan ».',
      ],
    }),
    fait(P.dettes, {
      q: 'Au début du VIe siècle avant notre ère, quelle mesure Solon prend-il à Athènes ?',
      a: 'il annule les dettes',
      wrong: wrong(
        ['il devient tyran de la cité', 'La tyrannie vient après Solon, avec Pisistrate.'],
        ['il fait construire le Parthénon', 'Le Parthénon est lié au temps de Périclès, plus tard.'],
        ['il chasse les citoyens les plus pauvres', 'Au contraire, il leur permet de participer.'],
      ),
      gap: ['La loi de Solon annule les ', ' publiques et privées.', ['dettes', 'dette']],
      indice: 'Il s’agit de l’argent que des gens devaient.',
      etapes: [
        'Imagine des gens qui doivent de l’argent et perdent leur liberté.',
        'Cherche ce que Solon efface pour les libérer.',
      ],
    }),
    fait(P.thetes, {
      q: 'Grâce à Solon, où les citoyens les plus pauvres peuvent-ils entrer ?',
      a: 'à l’Ecclésia, l’assemblée des citoyens',
      wrong: wrong(
        ['au sanctuaire de Delphes', 'Delphes est un sanctuaire, pas une assemblée d’Athènes.'],
        ['dans la famille des tyrans', 'Solon ouvre une assemblée ; la tyrannie vient après.'],
        ['au sanctuaire d’Olympie', 'Olympie accueille des jeux, pas l’assemblée d’Athènes.'],
      ),
      gap: [
        'Solon fait entrer les citoyens les plus pauvres à l’assemblée appelée l’',
        '.',
        ['Ecclésia', 'Ecclesia', 'Ecclésie'],
      ],
      indice: 'Son nom grec commence par la lettre E.',
      etapes: ['Pense au lieu où les citoyens se réunissent.', 'Cherche le nom grec de cette assemblée.'],
    }),
    fait(P.tyrannie, {
      q: 'Entre 561 et 510 avant notre ère, que connaît Athènes ?',
      a: 'la tyrannie, un pouvoir personnel',
      wrong: wrong(
        ['la démocratie complète', 'La nouvelle constitution vient après, à partir de 507.'],
        ['le gouvernement de tous les habitants', 'Cette période est celle d’un pouvoir personnel.'],
        ['la domination des Perses', 'La guerre contre les Perses vient plus tard.'],
      ),
      gap: ['En 561, Pisistrate prend le pouvoir : la période qui va jusqu’en 510 est celle de la ', '.', ['tyrannie']],
      indice: 'Un seul homme commande, sans vote de l’assemblée.',
      etapes: ['Repère que Pisistrate s’empare du pouvoir.', 'Cherche le nom du pouvoir exercé par un tyran.'],
    }),
    fait(P.clisthene, {
      q: 'Quel réformateur, à partir de 507 avant notre ère, change la constitution d’Athènes ?',
      a: 'Clisthène',
      wrong: wrong(
        ['Pisistrate', 'Pisistrate est un tyran, qui prend le pouvoir bien avant.'],
        ['Homère', 'Homère est le poète des épopées.'],
        ['Solon', 'Solon agit plus tôt, au début du VIe siècle.'],
      ),
      gap: [
        'À partir de 507 avant notre ère, la cité est réformée par ',
        '.',
        ['Clisthène', 'Clisthene', 'Clisthènes'],
      ],
      indice: 'Il agit après la fin de la tyrannie.',
      etapes: ['Place la date après la tyrannie.', 'Cherche le réformateur qui vient après Solon et les tyrans.'],
    }),
    fait(P.pouvoir, {
      q: 'Après les réformes de Clisthène, qui détient le pouvoir politique à Athènes ?',
      a: 'l’Ecclésia, l’assemblée des citoyens',
      wrong: wrong(
        ['un tyran seul', 'Les réformes suivent la chute des tyrans.'],
        ['la Pythie de Delphes', 'La Pythie est une prêtresse.'],
        ['les métèques', 'Les métèques ne sont pas citoyens.'],
      ),
      gap: [
        'Après Clisthène, le pouvoir politique passe à l’assemblée appelée l’',
        '.',
        ['Ecclésia', 'Ecclesia', 'Ecclésie'],
      ],
      indice: 'Les citoyens s’y réunissent.',
      etapes: ['Pense à l’endroit où les citoyens décident ensemble.', 'Cherche le nom grec de leur assemblée.'],
    }),
    fait(P.salamine, {
      q: 'En 480 avant notre ère, où les Athéniens battent-ils les Perses sur la mer ?',
      a: 'à Salamine',
      wrong: wrong(
        ['à Delphes', 'Delphes est un sanctuaire dans les terres.'],
        ['à Olympie', 'Olympie est le sanctuaire des jeux.'],
        ['à Troie', 'Troie est la ville du récit de l’Iliade.'],
      ),
      gap: ['En 480, la flotte d’Athènes l’emporte sur les Perses à ', '.', ['Salamine']],
      indice: 'C’est une baie dont le nom commence par S.',
      etapes: ['Pense à une grande bataille de navires.', 'Cherche la baie près d’Athènes où les Perses sont vaincus.'],
    }),
    fait(P.rameurs, {
      q: 'En 480 avant notre ère, quels citoyens sauvent Athènes sur les navires ?',
      a: 'les plus pauvres, qui sont rameurs',
      wrong: wrong(
        ['les anciens tyrans', 'La tyrannie a pris fin en 510.'],
        ['les femmes de la cité', 'Les femmes ne sont pas citoyennes.'],
        ['les métèques seuls', 'La question porte sur des citoyens.'],
      ),
      gap: [
        'Comparés aux citoyens riches, les rameurs de Salamine sont les plus ',
        '.',
        ['pauvres', 'modestes', 'démunis', 'demunis'],
      ],
      indice: 'Ils n’ont pas les moyens d’acheter des armes.',
      etapes: ['Imagine les hommes qui font avancer les navires.', 'Cherche ce qui les distingue des citoyens riches.'],
    }),
    fait(P.devoirs, {
      q: 'La citoyenneté athénienne, c’est la vie politique, la défense de la cité et quoi encore ?',
      a: 'la religion civique',
      wrong: wrong(
        ['le commerce avec les Perses', 'La citoyenneté athénienne ne se définit pas par ce commerce.'],
        ['le culte des pharaons', 'Les pharaons sont les souverains de l’Égypte.'],
        ['l’écriture d’épopées', 'Écrire des poèmes n’est pas un devoir du citoyen.'],
      ),
      gap: ['La religion que le citoyen pratique pour sa cité est la religion ', '.', ['civique', 'poliade']],
      indice: 'L’adjectif ressemble au mot « civisme ».',
      etapes: [
        'Pense aux fêtes que la cité célèbre pour sa déesse.',
        'Cherche l’adjectif qui veut dire « lié aux citoyens ».',
      ],
    }),
    fait(P.frise, {
      q: 'Quel bas-relief du Parthénon témoigne du culte civique au temps de Périclès ?',
      a: 'la frise',
      wrong: wrong(
        ['la mosaïque', 'Une mosaïque assemble de petits morceaux : ce n’est pas une sculpture.'],
        ['la colonne', 'Une colonne est un pilier : ce n’est pas un bas-relief.'],
        ['la fresque', 'Une fresque est une peinture, pas une sculpture.'],
      ),
      gap: ['Le bas-relief qui décorait le temple du Parthénon s’appelle la ', '.', ['frise']],
      indice: 'C’est une longue bande sculptée.',
      etapes: ['Imagine une longue bande sculptée autour d’un temple.', 'Cherche le nom de cette décoration.'],
    }),
  ],
  paires3: [
    ['citoyen', 'participe à la vie politique'],
    ['métèque', 'étranger installé'],
    ['Solon', 'annule les dettes'],
  ],
  paires5: [
    ['métèque', 'étranger installé'],
    ['Solon', 'annule les dettes'],
    ['Pisistrate', 'tyran d’Athènes'],
    ['Clisthène', 'réforme la cité après les tyrans'],
    ['ostracisme', 'bannissement de dix ans'],
  ],
  ordre: ordre(
    REPERES_CITOYENNETE,
    'Solon, Pisistrate, Clisthène, puis Salamine',
    'Avant notre ère, le plus grand nombre désigne la date la plus ancienne.',
    [
      'Place d’abord Solon, au début du VIe siècle avant notre ère.',
      'Range ensuite : Pisistrate en 561, Clisthène en 507, Salamine en 480.',
    ],
  ),
  libres: [
    libre(P.meteque, {
      q: 'Quel mot désigne, à Athènes, un étranger installé qui n’est pas citoyen ?',
      accepted: ['métèque', 'un métèque', 'le métèque', 'meteque', 'metèque', 'un meteque'],
      erreurs: [
        ['esclave', 'L’esclave n’est pas libre : ici, on cherche l’étranger installé.'],
        ['citoyen', 'Le mot cherché désigne quelqu’un qui n’est pas citoyen.'],
      ],
      indice: 'Le mot commence par la lettre M.',
      etapes: ['Pense à un habitant venu d’une autre cité.', 'Cherche son nom grec.'],
    }),
    libre(P.democratie, {
      q: 'Comment appelle-t-on un régime où le pouvoir est exercé par le peuple, par les citoyens ?',
      accepted: ['démocratie', 'la démocratie', 'une démocratie', 'democratie'],
      erreurs: [
        ['monarchie', 'La monarchie donne le pouvoir à un seul souverain.'],
        ['tyrannie', 'La tyrannie est le pouvoir personnel d’un tyran.'],
      ],
      indice: '« Démos » veut dire peuple en grec.',
      etapes: ['Pars du mot grec « démos », le peuple.', 'Cherche le nom du pouvoir exercé par ce peuple.'],
    }),
    libre(P.ostracisme, {
      q: 'Quel nom porte le bannissement de dix ans d’un citoyen, après un jugement du peuple ?',
      accepted: ['ostracisme', 'l’ostracisme', 'un ostracisme'],
      erreurs: [
        ['exil à Babylone', 'L’exil à Babylone concerne les élites de Juda.'],
        ['esclavage', 'L’esclavage n’est pas un bannissement.'],
      ],
      indice: 'Le mot commence par la lettre O.',
      etapes: [
        'Pense à une sanction qui éloigne un citoyen jugé trop puissant.',
        'Cherche son nom grec, qui commence par O.',
      ],
    }),
    libre(P.ecclesia, {
      q: 'Quel est le nom grec de l’assemblée du peuple à Athènes ?',
      accepted: ['Ecclésia', 'l’Ecclésia', 'Ecclesia', 'l’Ecclesia', 'Ecclésie'],
      erreurs: [
        ['Pythie', 'La Pythie est la prêtresse de Delphes.'],
        ['Panathénées', 'Les Panathénées sont une fête.'],
      ],
      indice: 'Les citoyens s’y réunissent ; son nom commence par E.',
      etapes: ['Pense au lieu où les citoyens se réunissent.', 'Écris le nom grec de leur assemblée.'],
    }),
    libre(P.clisthene, {
      q: 'Quel réformateur change la constitution d’Athènes à partir de 507 avant notre ère ?',
      accepted: ['Clisthène', 'Clisthene', 'Clisthènes'],
      erreurs: [
        ['Solon', 'Solon agit plus tôt, au début du VIe siècle.'],
        ['Pisistrate', 'Pisistrate est un tyran.'],
      ],
      indice: 'Il agit après la fin de la tyrannie.',
      etapes: ['Place la date après la tyrannie.', 'Cherche le réformateur de cette période.'],
    }),
    libre(P.dettes, {
      q: 'Quel réformateur fait annuler les dettes à Athènes, au début du VIe siècle avant notre ère ?',
      accepted: ['Solon'],
      erreurs: [
        ['Clisthène', 'Clisthène agit à partir de 507.'],
        ['Périclès', 'Périclès marque le Ve siècle.'],
      ],
      indice: 'Il agit avant la tyrannie.',
      etapes: ['Place cette réforme avant la tyrannie.', 'Cherche le nom du premier des deux réformateurs.'],
    }),
    libre(P.tyrannie, {
      q: 'Quel mot désigne le pouvoir personnel que connaît Athènes de 561 à 510 ?',
      accepted: ['tyrannie', 'la tyrannie', 'une tyrannie'],
      erreurs: [
        ['démocratie', 'La démocratie donne le pouvoir aux citoyens.'],
        ['citoyenneté', 'La citoyenneté est la qualité de citoyen.'],
      ],
      indice: 'Pisistrate est le premier à l’exercer.',
      etapes: ['Repère qu’un seul homme gouverne alors.', 'Cherche son nom, tiré du mot « tyran ».'],
    }),
  ],
  docs: [
    {
      title: 'Une famille à Athènes (texte imaginé)',
      lines: [
        'Phédon, homme libre né dans la cité, vote à l’assemblée.',
        'Son épouse prend part aux fêtes religieuses, mais ne vote pas.',
        'Leur voisin, venu d’une autre cité, s’est installé à Athènes pour travailler.',
        'La famille suit la grande fête de la déesse protectrice.',
      ],
      qs: [
        libre(P.droit, {
          q: 'Quelle qualité, qui permet de voter, Phédon possède-t-il à la ligne 1 ?',
          accepted: [
            'citoyen',
            'un citoyen',
            'la citoyenneté',
            'citoyenneté',
            'de citoyen',
            'qualité de citoyen',
            'la qualité de citoyen',
            'citoyennete',
          ],
          erreurs: [
            ['métèque', 'Le métèque vient d’ailleurs : Phédon est né dans la cité.'],
            ['tyran', 'Un tyran gouverne seul : Phédon vote avec les autres.'],
          ],
          indice: 'Il peut participer aux affaires publiques.',
          etapes: [
            'Repère à la ligne 1 que Phédon vote.',
            'Cherche le mot pour celui qui participe aux affaires publiques.',
          ],
        }),
        libre(P.meteque, {
          q: 'Quel nom grec porte le voisin de la ligne 3 ?',
          accepted: ['métèque', 'un métèque', 'le métèque', 'meteque', 'metèque'],
          erreurs: [
            ['citoyen', 'Venu d’une autre cité, il n’est pas citoyen d’Athènes.'],
            ['esclave', 'La ligne 3 ne dit pas qu’il appartient à un maître.'],
          ],
          indice: 'Il vient d’ailleurs et s’est installé.',
          etapes: [
            'Relis la ligne 3 : le voisin vient d’une autre cité.',
            'Cherche le nom des étrangers installés à Athènes.',
          ],
        }),
        libre(P.ecclesia, {
          q: 'Quel nom grec porte l’assemblée de la ligne 1 ?',
          accepted: ['Ecclésia', 'l’Ecclésia', 'Ecclesia', 'l’Ecclesia', 'Ecclésie'],
          erreurs: [
            ['Pythie', 'La Pythie est une prêtresse.'],
            ['Panathénées', 'Les Panathénées sont une fête.'],
          ],
          indice: 'Le mot commence par la lettre E.',
          etapes: ['Repère à la ligne 1 le lieu du vote.', 'Écris le nom grec de cette assemblée.'],
        }),
        libre(P.panathenees, {
          q: 'Quel est le nom de la fête de la ligne 4 ?',
          accepted: ['Panathénées', 'les Panathénées', 'Panathenees', 'les Panathenees'],
          erreurs: [
            ['jeux olympiques', 'Les jeux olympiques ont lieu à Olympie.'],
            ['ostracisme', 'L’ostracisme est un bannissement.'],
          ],
          indice: 'Le nom commence par « Pan ».',
          etapes: [
            'Repère à la ligne 4 la déesse protectrice.',
            'Cherche la grande fête qui lui est consacrée à Athènes.',
          ],
        }),
        libre(P.democratie, {
          q: 'Athènes donne le pouvoir aux citoyens comme Phédon. Quel est le nom de ce régime ?',
          accepted: ['démocratie', 'la démocratie', 'une démocratie', 'democratie'],
          erreurs: [
            ['tyrannie', 'La tyrannie est le pouvoir personnel d’un tyran.'],
            ['monarchie', 'La monarchie donne le pouvoir à un roi.'],
          ],
          indice: 'En grec, « démos » veut dire peuple.',
          etapes: ['Relis la ligne 1 : les citoyens votent.', 'Cherche le régime où le pouvoir est exercé par eux.'],
        }),
      ],
    },
    {
      title: 'La démocratie en route (texte imaginé)',
      lines: [
        'Au début du VIe siècle avant notre ère, un réformateur annule les dettes.',
        'Il fait entrer les plus pauvres à l’assemblée des citoyens.',
        'De 561 à 510, la cité est soumise à un pouvoir personnel.',
        'À partir de 507, un autre réformateur change la constitution.',
        'En 480, les rameurs d’Athènes battent les Perses sur la mer.',
      ],
      qs: [
        libre(P.dettes, {
          q: 'Comment s’appelle le réformateur des lignes 1 et 2 ?',
          accepted: ['Solon'],
          erreurs: [
            ['Clisthène', 'Clisthène agit à partir de 507, comme à la ligne 4.'],
            ['Pisistrate', 'Pisistrate est un tyran.'],
          ],
          indice: 'Il agit avant la tyrannie.',
          etapes: ['Repère à la ligne 1 le siècle et les dettes.', 'Cherche le réformateur de cette époque.'],
        }),
        libre(P.tyrannie, {
          q: 'Quel mot désigne le pouvoir de la ligne 3 ?',
          accepted: ['tyrannie', 'la tyrannie', 'une tyrannie'],
          erreurs: [
            ['démocratie', 'La démocratie n’est pas un pouvoir personnel.'],
            ['citoyenneté', 'La citoyenneté est la qualité de citoyen.'],
          ],
          indice: 'Pisistrate est le premier à l’exercer.',
          etapes: ['Repère à la ligne 3 les mots « pouvoir personnel ».', 'Cherche son nom, tiré du mot « tyran ».'],
        }),
        libre(P.clisthene, {
          q: 'Comment s’appelle le réformateur de la ligne 4 ?',
          accepted: ['Clisthène', 'Clisthene', 'Clisthènes'],
          erreurs: [
            ['Solon', 'Solon est le réformateur des lignes 1 et 2.'],
            ['Périclès', 'Périclès marque le Ve siècle, mais n’est pas ce réformateur.'],
          ],
          indice: 'Il agit après la fin de la tyrannie.',
          etapes: ['Repère à la ligne 4 la date de 507.', 'Cherche le réformateur de cette année-là.'],
        }),
        libre(P.salamine, {
          q: 'Quel est le nom de la bataille navale de la ligne 5 ?',
          accepted: ['Salamine', 'la bataille de Salamine', 'bataille de Salamine', 'de Salamine'],
          erreurs: [
            ['Troie', 'Troie est la ville de l’Iliade.'],
            ['Olympie', 'Olympie est un sanctuaire.'],
          ],
          indice: 'Le nom commence par la lettre S.',
          etapes: ['Repère à la ligne 5 la date et les Perses.', 'Cherche le lieu de ce combat sur la mer.'],
        }),
        libre(P.ecclesia, {
          q: 'Quel nom grec porte l’assemblée de la ligne 2 ?',
          accepted: ['Ecclésia', 'l’Ecclésia', 'Ecclesia', 'l’Ecclesia', 'Ecclésie'],
          erreurs: [
            ['Pythie', 'La Pythie est une prêtresse.'],
            ['Panathénées', 'Les Panathénées sont une fête.'],
          ],
          indice: 'Le mot commence par la lettre E.',
          etapes: ['Repère à la ligne 2 le mot « assemblée ».', 'Écris son nom grec.'],
        }),
      ],
    },
  ],
};

export const NOTIONS: readonly NotionGuidee[] = [cites, rome, monotheisme, citoyennete];
/** Repères des remises en ordre, dans l'ordre des notions : leurs sources s'ajoutent à celles de la notion. */
const REPERES = [REPERES_CITES, REPERES_ROME, REPERES_MONOTHEISME, REPERES_CITOYENNETE];

export const SKILLS: readonly Skill[] = NOTIONS.map((n, i) => {
  const skill = notionGuidee(n, SOURCE, CREDIT, { source: PROG, version: 2 });
  const reperes = (REPERES[i] ?? []).flatMap((r) => (r.source ? [r.source] : []));
  const sources = [...new Set([...(skill.lesson.sources ?? []), ...reperes])];
  return { ...skill, lesson: { ...skill.lesson, sources } };
});
