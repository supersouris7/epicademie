import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, Skill } from '../types.ts';
import {
  BANQUES_CULTURE_6E,
  EXEMPLES_IMAGES,
  faitCulture6e,
  sourcesCulture6e,
  type Banque,
  type Paire,
} from './culture-6e.donnees.ts';
import { longue, ordonner, qcm, relier, saisie } from './lecture-6e.ts';
import { pickN } from './outils.ts';

/**
 * Chapitre « Culture littéraire » (6e). Programme de français du cycle 3 (BO du 17 avril 2025), sixième : récits des
 * origines, poésie, ruses au théâtre, aventure, monstres. La notion « monstres et héros » s'appuie sur l'épopée.
 */

/** Bulle de méthode et indice (l’indice ne donne pas la réponse). */
interface Aide {
  readonly methode: Rich;
  readonly hint: string;
}

/** Association : consigne, bulle de méthode et indice. */
interface AideAssociation extends Aide {
  readonly consigne: string;
}

/** Textes d'accompagnement d'une notion, adaptés à chaque forme de question. */
export interface Guide {
  /** QCM des niveaux 1 et 2. */
  readonly qcm: Aide;
  /** Mot à écrire au niveau 3. */
  readonly ecrire: Aide;
  /** Mot piégé à écrire au niveau 4. */
  readonly piege: Aide;
  /** Trois paires au niveau 2. */
  readonly paires: AideAssociation;
  /** Cinq paires au niveau 4 (notions sans récit à ranger). */
  readonly cinq: AideAssociation;
  readonly longue: Aide;
}

const unSurDeux = (rng: Rng) => rng.int(1, 2) === 1;

/** Trois paires de la notion ; en poésie, un exemple par procédé. */
function troisPaires(rng: Rng, banque: Banque): readonly Paire[] {
  if (banque !== BANQUES_CULTURE_6E.poesie) return pickN(rng, banque.paires, 3);
  return rng.shuffle(Object.entries(EXEMPLES_IMAGES).map(([nom, exemples]) => [rng.pick(exemples), nom] as const));
}

const associer = (rng: Rng, paires: readonly Paire[], a: AideAssociation): QuestionDraft =>
  relier(rng, a.consigne, paires, a);

export const draft =
  (banque: Banque, g: Guide) =>
  (rng: Rng, level: Level): QuestionDraft => {
    switch (level) {
      case 1:
        return qcm(rng, rng.pick(banque.decouvrir), 2, { consigne: 'Lis le texte.', ...g.qcm });
      case 2:
        return unSurDeux(rng)
          ? associer(rng, troisPaires(rng, banque), g.paires)
          : qcm(rng, rng.pick(banque.reconnaitre), 3, { consigne: 'Observe bien.', ...g.qcm });
      case 3:
        return saisie(rng.pick(banque.ecrire), 'À toi d’écrire.', g.ecrire.methode, g.ecrire.hint);
      case 4:
        if (unSurDeux(rng))
          return saisie(rng.pick(banque.pieges), 'Attention au piège !', g.piege.methode, g.piege.hint);
        return banque.ordres.length > 0
          ? ordonner(
              rng,
              rng.pick(banque.ordres),
              'Le récit revient en arrière. Range les faits du premier au dernier.',
              'Repère les mots qui renvoient au passé.',
            )
          : associer(rng, pickN(rng, banque.cinq, 5), g.cinq);
      default:
        return longue(
          rng,
          rng.pick(banque.longs),
          'Lis le texte en entier. Complète chaque phrase.',
          g.longue.methode,
          g.longue.hint,
        );
    }
  };

interface Notion {
  readonly id: string;
  readonly title: string;
  readonly memo: readonly Rich[];
  readonly factId: string;
  readonly faits: readonly string[];
  readonly sens: Sens;
  readonly banque: Banque;
  readonly guide: Guide;
}

const sens = (type: Sens['type'], text: Rich, factId: string): Sens => {
  const f = faitCulture6e(factId);
  return { type, text, source: f.source, citation: f.citation };
};

const skill = (n: Notion): Skill => ({
  id: n.id,
  title: n.title,
  levels: 5,
  version: 1,
  sens: [n.sens],
  lesson: {
    memo: n.memo,
    source: `Programme de français du cycle 3 (BO du 17 avril 2025), 6e — « ${faitCulture6e(n.factId).citation} »`,
    sources: sourcesCulture6e([n.factId, ...n.faits]),
  },
  generate: draft(n.banque, n.guide),
});

const def = (...ids: string[]) => ids.map((id) => `cl6-def-${id}`);

export const F6_CULTURE: readonly Skill[] = [
  skill({
    id: 'f6-recits-origines',
    title: 'Les récits des origines',
    memo: [
      'Un **mythe** est un récit fabuleux transmis par les traditions, souvent à sens caché.',
      'Un récit **étiologique** explique la cause d’une chose : pourquoi le corbeau est noir.',
      'La **Genèse**, un livre de la Bible, contient le récit de la Création.',
    ],
    factId: 'cl6-prog-etiologiques',
    faits: [
      'cl6-prog-origines',
      'cl6-prog-comparer',
      ...def(
        'mythe',
        'mythologie',
        'etiologie',
        'etiologique',
        'legende',
        'deluge',
        'genese',
        'genese-origine',
        'arche',
        'metamorphose',
        'monotheisme',
      ),
    ],
    sens: sens(
      'savais-tu',
      'En 6e, les mythes et contes étiologiques que tu découvres viennent de différents continents.',
      'cl6-prog-etiologiques',
    ),
    banque: BANQUES_CULTURE_6E.origines,
    guide: {
      qcm: { methode: 'Cherche ce que le récit veut expliquer.', hint: 'Cherche ce qui change ou ce qui apparaît.' },
      ecrire: {
        methode: 'Lis le texte et repère la définition donnée.',
        hint: 'Pense aux mots appris sur les récits des origines.',
      },
      piege: {
        methode: 'Lis tout et repère ce qui est vraiment demandé.',
        hint: 'Relis la dernière phrase avant d’écrire.',
      },
      paires: {
        consigne: 'Associe chaque petit récit à ce qu’il explique.',
        methode: 'Dans chaque récit, repère l’action, puis ce qu’elle change.',
        hint: 'Cherche la chose nouvelle que chaque action peut créer.',
      },
      cinq: {
        consigne: 'Associe chaque mot à son sens.',
        methode: 'Commence par les mots liés à la Bible, puis compare les autres sens.',
        hint: 'Commence par les mots que tu connais le mieux.',
      },
      longue: {
        methode: 'Lis tout le récit et repère ce qui change.',
        hint: 'La dernière ligne montre souvent ce qui reste pour toujours.',
      },
    },
  }),
  skill({
    id: 'f6-poesie-merveilles',
    title: 'Mots et merveilles en poésie',
    memo: [
      'Un **poème** s’écrit en **vers**, et la **rime** fait revenir un son.',
      'La **comparaison** utilise un mot comme « comme » ; la **métaphore** s’en passe.',
      'La **personnification** prête à une chose les traits d’une personne.',
    ],
    factId: 'cl6-prog-poesie',
    faits: [
      'cl6-prog-images',
      ...def(
        'poesie',
        'poeme',
        'vers',
        'vers-origine',
        'strophe',
        'rime',
        'quatrain',
        'comparaison',
        'comparaison-comme',
        'metaphore',
        'personnification',
        'enchanter',
      ),
    ],
    sens: sens(
      'histoire',
      'Le mot « vers » vient d’un mot latin qui a désigné une « ligne d’écriture ».',
      'cl6-def-vers-origine',
    ),
    banque: BANQUES_CULTURE_6E.poesie,
    guide: {
      qcm: { methode: 'Cherche les éléments que le vers rapproche.', hint: 'Vérifie s’il y a un mot comme « comme ».' },
      ecrire: {
        methode: 'Lis les vers et observe leur forme et leurs images.',
        hint: 'Regarde les mots, leurs sons et leurs lignes.',
      },
      piege: {
        methode: 'Distingue ce qu’on décrit et l’image choisie.',
        hint: 'Relis la question, puis chaque mot du vers.',
      },
      paires: {
        consigne: 'Associe chaque exemple à son procédé.',
        methode: 'Cherche « comme », « tel » ou « pareil ». Sinon, une chose agit-elle comme une personne ?',
        hint: 'Cherche d’abord les mots comme « comme », « tel » ou « pareil ».',
      },
      cinq: {
        consigne: 'Associe chaque mot à son sens.',
        methode: 'Sépare les mots des images et les mots de la forme.',
        hint: 'Commence par les mots que tu connais le mieux.',
      },
      longue: {
        methode: 'Lis chaque vers et repère ses images.',
        hint: 'Compte les vers et relis celui qu’on te demande.',
      },
    },
  }),
  skill({
    id: 'f6-ruses-theatre',
    title: 'Les ruses au théâtre',
    memo: [
      'Au théâtre, une **ruse** sert à tromper : la personne trompée est la **dupe**.',
      'Un **quiproquo** confond une personne ou une chose avec une autre.',
      'L’**aparté** est caché aux autres personnages ; la **didascalie** indique comment jouer.',
    ],
    factId: 'cl6-prog-ruses',
    faits: [
      'cl6-prog-ressort',
      'cl6-prog-paraitre',
      ...def(
        'ruse',
        'dupe',
        'quiproquo',
        'aparte',
        'didascalie',
        'replique',
        'deguisement',
        'deguiser',
        'comedie',
        'valet',
      ),
    ],
    sens: sens('savais-tu', 'Dans « Le Malade imaginaire », Toinette se déguise en médecin.', 'cl6-def-deguiser'),
    banque: BANQUES_CULTURE_6E.ruses,
    guide: {
      qcm: {
        methode: 'Cherche qui sait la vérité et qui l’ignore.',
        hint: 'Compare ce que les personnages disent et ce qu’ils font.',
      },
      ecrire: {
        methode: 'Lis la scène et repère le mot de théâtre demandé.',
        hint: 'Demande-toi si on parle d’une personne, d’une parole ou d’un moyen.',
      },
      piege: {
        methode: 'Compare les apparences avec la réalité.',
        hint: 'Relis les paroles et les indications de jeu.',
      },
      paires: {
        consigne: 'Associe chaque mot à son sens.',
        methode: 'Commence par les mots d’une personne ou d’une parole, puis cherche les autres.',
        hint: 'Commence par les mots que tu connais le mieux.',
      },
      cinq: {
        consigne: 'Associe chaque mot à son sens.',
        methode: 'Commence par les mots d’une personne ou d’une parole, puis cherche les autres.',
        hint: 'Commence par les mots que tu connais le mieux.',
      },
      longue: {
        methode: 'Lis la scène et repère la ruse.',
        hint: 'Les parenthèses et les paroles « à part » donnent des indices.',
      },
    },
  }),
  skill({
    id: 'f6-recits-aventure',
    title: 'Les récits d’aventure',
    memo: [
      'Une **aventure** est une entreprise hasardeuse, pleine d’imprévu et de risque.',
      'Une **péripétie** est un fait inattendu qui change la situation du **héros**.',
      'Le **dénouement** termine l’histoire que le **narrateur** raconte.',
    ],
    factId: 'cl6-prog-aventure',
    faits: [
      'cl6-prog-elan',
      'cl6-prog-recits-personnels',
      ...def(
        'aventure',
        'aventure-histoire',
        'peripetie',
        'rebondissement',
        'obstacle',
        'peril',
        'denouement',
        'narrateur',
        'heros',
      ),
    ],
    sens: sens(
      'usage',
      'En 6e, les récits d’aventure t’invitent à imaginer et à écrire tes propres récits.',
      'cl6-prog-recits-personnels',
    ),
    banque: BANQUES_CULTURE_6E.aventures,
    guide: {
      qcm: {
        methode: 'Repère le héros, son but et ce qui le gêne.',
        hint: 'Demande-toi ce qui change la route du personnage.',
      },
      ecrire: { methode: 'Lis le texte et repère la définition donnée.', hint: 'Pense aux mots appris sur le récit.' },
      piege: { methode: 'Repère qui agit et ce qui lui arrive.', hint: 'Relis chaque phrase avant d’écrire.' },
      paires: {
        consigne: 'Associe chaque mot à son sens.',
        methode: 'Commence par les mots d’une personne, puis cherche ce qui arrive dans le récit.',
        hint: 'Commence par les mots que tu connais le mieux.',
      },
      cinq: {
        consigne: 'Associe chaque mot à son sens.',
        methode: 'Commence par les mots d’une personne, puis cherche ce qui arrive dans le récit.',
        hint: 'Commence par les mots que tu connais le mieux.',
      },
      longue: {
        methode: 'Lis tout le récit, du départ jusqu’à la fin.',
        hint: 'Cherche le départ, les imprévus puis la fin.',
      },
    },
  }),
  skill({
    id: 'f6-monstres-heros',
    title: 'Monstres, héros et épopée',
    memo: [
      'Un **monstre** de légende mêle souvent des formes de créatures réelles.',
      'Une **épopée** est un long poème qui célèbre les actions d’un **héros**.',
      'L’**exploit** est son action éclatante et courageuse.',
    ],
    factId: 'cl6-prog-monstres',
    faits: [
      'cl6-prog-humanite',
      'cl6-prog-permanence',
      ...def(
        'epopee',
        'heros',
        'exploit',
        'monstre',
        'monstre-origine',
        'compassion',
        'cyclope',
        'centaure',
        'chimere',
        'sirene',
        'hydre',
        'minotaure',
        'dragon',
      ),
    ],
    sens: sens(
      'histoire',
      'Le mot « monstre » vient du latin monstrum, qui veut dire « prodige ; monstre ».',
      'cl6-def-monstre-origine',
    ),
    banque: BANQUES_CULTURE_6E.monstres,
    guide: {
      qcm: {
        methode: 'Cherche les détails sur le corps et les actes.',
        hint: 'Observe ce que le texte montre et fait ressentir.',
      },
      ecrire: { methode: 'Lis le texte et repère chaque détail.', hint: 'Pense aux créatures et aux mots appris.' },
      piege: {
        methode: 'Compare les détails avant de répondre.',
        hint: 'Relis les actes et le portrait avant d’écrire.',
      },
      paires: {
        consigne: 'Associe chaque nom à sa description.',
        methode: 'Associe d’abord les créatures grâce aux yeux, aux têtes ou aux moitiés.',
        hint: 'Commence par les créatures que tu connais le mieux.',
      },
      cinq: {
        consigne: 'Associe chaque nom à sa description.',
        methode: 'Associe d’abord les créatures grâce aux yeux, aux têtes ou aux moitiés.',
        hint: 'Commence par les créatures que tu connais le mieux.',
      },
      longue: {
        methode: 'Lis tout le texte et compare les actes.',
        hint: 'Cherche l’action la plus courageuse ou la plus humaine.',
      },
    },
  }),
];
