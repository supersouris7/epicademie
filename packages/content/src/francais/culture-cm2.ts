import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, Skill } from '../types.ts';
import {
  BANQUES,
  DEFINITIONS_CULTURE,
  SENS_CULTURE_CM2,
  faitCultureCm2,
  sourcesCultureCm2,
  type Banque,
  type ChoixGuide,
  type Paire,
  type SaisieGuidee,
} from './culture-cm2.donnees.ts';
import { associer, qcm, ranger, saisir, trous } from './lecture-outils.ts';
import { pickN } from './outils.ts';

/**
 * Chapitre « Culture littéraire » (CM2). Programme de français du cycle 3 (BO du 17 avril 2025) : genres littéraires
 * (récit, théâtre, poésie, fable, conte), morale et merveilleux.
 */

/** Textes d'accompagnement d'une notion : les indices ne donnent pas la réponse. */
interface Guide {
  /** Consigne d’association, si les paires ne sont pas « description → nom ». */
  readonly consigne?: string;
  /** Première bulle d'une association : quoi se demander. */
  readonly association: string;
  readonly indice: string;
  readonly indiceLong: string;
}

const sansPoint = (t: string) => t.replace(/\.$/, '');
/** Les bulles d'une réponse : quoi faire, pourquoi, puis la réponse en gras. */
const bulles = (q: QuestionDraft, ...steps: Rich[]): QuestionDraft => ({ ...q, steps });
const enGras = (verbe: string, reponses: readonly string[]): Rich =>
  `${verbe} : **${reponses.map(sansPoint).join(' ; ')}**.`;

const apparier = (rng: Rng, paires: readonly Paire[], n: 3 | 5, g: Guide): QuestionDraft => {
  const choisies = pickN(rng, paires, n);
  const cartes = choisies.map(([, , cle]) => `« ${cle} »`).join(', ');
  return bulles(
    associer(
      rng,
      `${g.consigne ?? 'Associe chaque description à son nom.'} Mots-clés : ${cartes}.`,
      choisies.map(([a, b]) => [a, b] as const),
      'Commence par la paire dont tu es sûr.',
      [],
    ),
    g.association,
    'Relie d’abord les paires sûres, puis vérifie les autres.',
    enGras(
      'Associe',
      choisies.map(([, nom, cle]) => `${cle} → ${sansPoint(nom)}`),
    ),
  );
};

const choisir = (rng: Rng, c: ChoixGuide, n: 2 | 3, consigne: string, g: Guide): QuestionDraft =>
  bulles(
    qcm(rng, { ...c, preuve: '' }, n, { consigne, definition: '', hint: g.indice }),
    ...c.etapes,
    enGras('Choisis', [c.bon]),
  );

const repondre = (s: SaisieGuidee, consigne: string, g: Guide): QuestionDraft =>
  bulles(saisir({ ...s, preuve: '' }, consigne, [], g.indice), ...s.etapes, enGras('Écris', s.accepted.slice(0, 1)));

const draft =
  (banque: Banque, g: Guide) =>
  (rng: Rng, level: Level): QuestionDraft => {
    const unSurDeux = () => rng.int(1, 2) === 1;
    switch (level) {
      case 1:
        return choisir(rng, rng.pick(banque.decouvrir), 2, 'Lis le texte.', g);
      case 2:
        return unSurDeux()
          ? apparier(rng, banque.paires, 3, g)
          : choisir(rng, rng.pick(banque.reconnaitre), 3, 'Observe bien.', g);
      case 3:
        if (banque.suites.length > 0 && unSurDeux()) {
          const s = rng.pick(banque.suites);
          return ranger(rng, s.ordre, {
            prompt: `Remets l’histoire dans l’ordre. (${s.titre})`,
            hint: 'Cherche d’abord le tout premier fait. Les mots de temps t’aident.',
            steps: [...s.etapes, enGras('Range', s.resume)],
          });
        }
        return repondre(rng.pick(banque.ecrire), 'Lis, puis écris.', g);
      case 4:
        return unSurDeux()
          ? apparier(rng, banque.cinq, 5, g)
          : repondre(rng.pick(banque.pieges), 'Attention au piège ! Lis, puis écris.', g);
      default: {
        const t = rng.pick(banque.longs);
        const preuves = t.trous.map((x) => x.preuve);
        return bulles(
          trous(rng, t, t.trous, {
            prompt: `Lis « ${t.titre} » en entier. Complète chaque phrase.`,
            hint: g.indiceLong,
            etapes: [],
          }),
          preuves.slice(0, 2).join(' '),
          preuves.slice(2).join(' '),
          enGras(
            'Choisis dans l’ordre',
            t.trous.map((x) => x.bon),
          ),
        );
      }
    }
  };

interface Notion {
  readonly id: string;
  readonly title: string;
  readonly memo: readonly Rich[];
  readonly factId: string;
  readonly faits: readonly string[];
  readonly banque: Banque;
  readonly guide: Guide;
  readonly sens: Sens;
}

const skill = (n: Notion): Skill => ({
  id: n.id,
  title: n.title,
  levels: 5,
  version: 2,
  sens: [n.sens],
  lesson: {
    memo: n.memo,
    source: `Programme de français du cycle 3 (BO du 17 avril 2025), cours moyen — « ${faitCultureCm2(n.factId).citation} »`,
    sources: sourcesCultureCm2(n.faits),
  },
  generate: draft(n.banque, n.guide),
});

export const FCM2_CULTURE: readonly Skill[] = [
  skill({
    id: 'fcm2-recit-narrateur',
    title: 'Le récit : personnage et narrateur',
    memo: [
      'L’**auteur** écrit, le **narrateur** raconte et le **personnage** agit.',
      'Le **héros** est le personnage principal ; le **dénouement** termine l’histoire.',
      'Exemple : avec « Je courus », le narrateur est dans l’histoire.',
    ],
    factId: 'cl2-prog-genres',
    faits: DEFINITIONS_CULTURE.recit,
    banque: BANQUES.recit,
    sens: SENS_CULTURE_CM2.recit,
    guide: {
      association: 'Demande-toi : qui écrit, qui raconte, qui agit ?',
      indice: 'Demande-toi qui écrit, qui raconte et qui agit.',
      indiceLong: 'Repère le nom de la personne qui écrit, puis celui qui agit.',
    },
  }),
  skill({
    id: 'fcm2-theatre',
    title: 'Le théâtre : réplique et didascalie',
    memo: [
      'Au théâtre, un personnage dit sa **réplique** ; la **didascalie** guide le jeu.',
      'Exemple : dans « LÉA (en riant) — Bravo », on dit seulement « Bravo ».',
      'Une **tirade** est longue ; un **aparté** est caché aux autres ; un **acte** contient des **scènes**.',
    ],
    factId: 'cl2-prog-forme',
    faits: DEFINITIONS_CULTURE.theatre,
    banque: BANQUES.theatre,
    sens: SENS_CULTURE_CM2.theatre,
    guide: {
      association: 'Demande-toi : est-ce dit, joué, ou une partie de la pièce ?',
      indice: 'Regarde les parenthèses et les noms. Cherche qui peut entendre.',
      indiceLong: 'Les parenthèses guident le jeu ; le nom indique qui parle.',
    },
  }),
  skill({
    id: 'fcm2-poesie',
    title: 'La poésie : vers, strophe, rime',
    memo: [
      'En poésie, un **vers** est une ligne ; une **strophe** groupe des vers ; un **quatrain** en a quatre.',
      'Une **rime** est un son répété en fin de vers : « lune » et « prune ».',
      'Rimes plates : AABB ; croisées : ABAB ; embrassées : ABBA.',
    ],
    factId: 'cl2-prog-poesie',
    faits: DEFINITIONS_CULTURE.poesie,
    banque: BANQUES.poesie,
    sens: SENS_CULTURE_CM2.poesie,
    guide: {
      association: 'Pense à la ligne, au groupe de lignes et au son.',
      indice: 'Dis les derniers mots de chaque ligne à voix haute et compte les lignes.',
      indiceLong: 'Compare le dernier son de chaque ligne.',
    },
  }),
  skill({
    id: 'fcm2-fable-morale',
    title: 'La fable et la morale',
    memo: [
      'Une **fable** est un court récit qui porte une leçon : la **morale**.',
      'La morale peut ouvrir ou fermer le texte.',
      'Exemple : « Rien ne sert de courir, il faut partir à point ».',
    ],
    factId: 'cl2-prog-morale',
    faits: DEFINITIONS_CULTURE.fable,
    banque: BANQUES.fable,
    sens: SENS_CULTURE_CM2.fable,
    guide: {
      consigne: 'Associe chaque histoire à sa morale.',
      association: 'Pour chaque histoire, demande-toi : qu’est-ce qu’elle apprend ?',
      indice: 'Qui réussit, qui échoue, et pourquoi ?',
      indiceLong: 'Relis la fin : quelle leçon en tires-tu ?',
    },
  }),
  skill({
    id: 'fcm2-conte-merveilleux',
    title: 'Le conte merveilleux',
    memo: [
      'Un **conte** est un court récit d’aventures imaginaires.',
      'Le **merveilleux** y fait entrer des **fées**, des **ogres** ou des **métamorphoses**.',
      'Perrault a écrit des contes ; la plupart des anciens contes commencent par « Il était une fois ».',
    ],
    factId: 'cl2-prog-merveilleux',
    faits: DEFINITIONS_CULTURE.conte,
    banque: BANQUES.conte,
    sens: SENS_CULTURE_CM2.conte,
    guide: {
      association: 'Imagine chaque mot dans un conte que tu connais.',
      indice: 'Demande-toi : est-ce possible dans la vraie vie ?',
      indiceLong: 'Cherche ce qui est impossible dans la vraie vie, puis la fin.',
    },
  }),
];
