import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, Skill } from '../types.ts';
import {
  COMPREHENSION,
  FAITS_3E,
  INTERPRETATION,
  LANGUE,
  PROCEDES,
  type Banque3e,
  type Sujet,
} from './lecture-3e.donnees.ts';
import { qcm, saisie } from './lecture-6e.ts';
import { tolerer } from './lecture-outils.ts';
import { at, document } from './outils.ts';
import type { Fait } from './phrases.donnees.ts';

/**
 * Chapitre « Lire et comprendre (type brevet) » (3e). Programme de français du cycle 4 : arrêté du 18 février 2026,
 * troisième (« Comprendre, interpréter, apprécier »), et programme de 2020, qui reste celui du brevet jusqu'en 2028.
 */

interface Aide {
  readonly methode: Rich;
  readonly hint: string;
}

/** Niveau 5 : deux réponses à choisir parmi quatre, deux à écrire. */
function sujetBrevet(rng: Rng, s: Sujet, a: Aide): QuestionDraft {
  const listes = s.listes.map((l) => {
    const options = rng.shuffle([l.bon, ...l.faux]);
    return { mode: 'list' as const, options, correct: options.indexOf(l.bon) };
  });
  const ecrits = s.ecrits.map((e) => ({ mode: 'text' as const, accepted: tolerer(e.accepted) }));
  const etiquettes = [...s.listes, ...s.ecrits].map((t) => t.etiquette);
  const [premiere, seconde] = s.listes;
  return {
    prompt: 'Lis le texte comme au brevet. Complète les quatre réponses.',
    figure: document(s.titre, s.lignes),
    answer: {
      kind: 'cloze',
      parts: [...etiquettes.map((e, i) => `${i === 0 ? '' : '. '}${e} `), '.'],
      blanks: [...listes, ...ecrits],
    },
    hint: a.hint,
    steps: [
      a.methode,
      s.preuve,
      `Retiens : **${premiere.bon} ; ${seconde.bon}**.`,
      `Écris ensuite : **${s.ecrits.map((e) => at(e.accepted, 0)).join(' ; ')}**.`,
    ],
    targetSeconds: 180,
  };
}

interface Guide {
  readonly n1: Aide;
  readonly n2: Aide;
  readonly n3: Aide;
  readonly n4: Aide;
  readonly n5: Aide;
}

const draft =
  (banque: Banque3e, g: Guide) =>
  (rng: Rng, level: Level): QuestionDraft => {
    switch (level) {
      case 1:
        return qcm(rng, rng.pick(banque.n1), 2, { consigne: 'Lis le texte.', ...g.n1 });
      case 2:
        return qcm(rng, rng.pick(banque.n2), 3, { consigne: 'Lis avec attention.', ...g.n2 });
      case 3:
        return saisie(rng.pick(banque.n3), 'Réponds sans propositions.', g.n3.methode, g.n3.hint);
      case 4:
        return saisie(rng.pick(banque.n4), 'Lis tout avant de répondre.', g.n4.methode, g.n4.hint);
      default:
        return sujetBrevet(rng, rng.pick(banque.n5), g.n5);
    }
  };

export interface Notion3e {
  readonly id: string;
  readonly title: string;
  readonly memo: readonly Rich[];
  readonly programme: Fait;
  readonly faits: readonly Fait[];
  readonly sens: { readonly type: Sens['type']; readonly text: Rich; readonly fait: Fait };
  readonly banque: Banque3e;
  readonly guide: Guide;
}

const notion = (n: Notion3e): Skill => ({
  id: n.id,
  title: n.title,
  levels: 5,
  version: 1,
  sens: [{ type: n.sens.type, text: n.sens.text, source: n.sens.fait.source, citation: n.sens.fait.citation }],
  lesson: {
    memo: n.memo,
    source: `Programme de français du cycle 4, 3e — « ${n.programme.citation} »`,
    sources: [...new Set([n.programme, n.sens.fait, ...n.faits].map((f) => f.source).concat('francais-cycle4-2026'))],
  },
  generate: draft(n.banque, n.guide),
});

export const NOTIONS_LECTURE_3E: readonly Notion3e[] = [
  {
    id: 'f3-questions-comprehension',
    title: 'Répondre aux questions de compréhension',
    memo: [
      'Repère d’abord ce que demande la question : une information, une **reprise** ou la **visée** du texte.',
      'Une **reprise** désigne autrement un être déjà cité : « Zoé » devient « la jeune fille ».',
      'Au brevet, relis la ligne qui prouve ta réponse avant de l’écrire.',
    ],
    programme: FAITS_3E.visee,
    faits: [FAITS_3E.substituts, FAITS_3E.implicite],
    sens: {
      type: 'usage',
      text: 'En 3e, tu apprends à repérer la ou les visées de textes et de supports variés.',
      fait: FAITS_3E.visee,
    },
    banque: COMPREHENSION,
    guide: {
      n1: {
        methode: 'Cherche dans le texte les mots de la question.',
        hint: 'Relis la phrase qui parle de la même personne ou du même objet.',
      },
      n2: {
        methode: 'Compare chaque proposition avec le texte, mot à mot.',
        hint: 'Un seul détail faux suffit pour écarter une proposition.',
      },
      n3: {
        methode: 'Repère l’information demandée, puis recopie un mot du texte.',
        hint: 'La question dit la même chose avec d’autres mots.',
      },
      n4: {
        methode: 'Dresse la liste des personnes, puis relie chaque reprise à l’une d’elles.',
        hint: 'Remplace la reprise par chaque nom et garde celui qui a du sens.',
      },
      n5: {
        methode: 'Lis tout le texte, puis demande-toi ce qu’il veut produire chez le lecteur.',
        hint: 'Regarde les verbes adressés au lecteur et les mots qui reprennent un nom.',
      },
    },
  },
  {
    id: 'f3-interpretation',
    title: 'Interpréter et justifier',
    memo: [
      '**Interpréter**, c’est éclairer le sens d’un texte, y compris l’**implicite**, ce qu’il ne dit pas.',
      'Pars d’un **indice** : un geste, un mot, un détail du texte.',
      'Au brevet, justifie toujours ton idée en citant le texte entre guillemets.',
    ],
    programme: FAITS_3E.justifier,
    faits: [FAITS_3E.appuyer, FAITS_3E.implicite, FAITS_3E.defInterpreter, FAITS_3E.defImplicite, FAITS_3E.defIndice],
    sens: {
      type: 'usage',
      text: 'Au collège, tu apprends à justifier ton interprétation en t’appuyant précisément sur le texte.',
      fait: FAITS_3E.appuyer,
    },
    banque: INTERPRETATION,
    guide: {
      n1: {
        methode: 'Observe le geste et demande-toi ce qu’il montre.',
        hint: 'Imagine ce que ressent quelqu’un qui agit ainsi.',
      },
      n2: {
        methode: 'Garde seulement l’idée qu’un détail du texte peut prouver.',
        hint: 'Écarte les idées qui ajoutent des faits absents du texte.',
      },
      n3: {
        methode: 'Pars de l’idée donnée et cherche le mot qui la prouve.',
        hint: 'Relève un seul mot, de la nature demandée.',
      },
      n4: {
        methode: 'Compare les paroles avec les actes.',
        hint: 'Les actes en disent parfois plus que les paroles.',
      },
      n5: {
        methode: 'Formule ton idée, puis vérifie qu’une citation la prouve.',
        hint: 'Choisis la citation qui montre l’émotion, pas seulement le décor.',
      },
    },
  },
  {
    id: 'f3-procedes-ecriture',
    title: 'Les procédés d’écriture et leurs effets',
    memo: [
      'La **comparaison** rapproche avec un mot-outil ; la **métaphore** le fait sans ce mot.',
      'La **personnification** prête des traits humains ; l’**anaphore** répète un début de phrase ou de vers.',
      'Au brevet, nomme le **procédé** puis dis son effet sur le lecteur.',
    ],
    programme: FAITS_3E.procedes,
    faits: [
      FAITS_3E.outils,
      FAITS_3E.defComparaison,
      FAITS_3E.defMetaphore,
      FAITS_3E.defPersonnification,
      FAITS_3E.defAnaphore,
    ],
    sens: {
      type: 'usage',
      text: 'En 3e, tu apprends à repérer des choix de langue, de formes et de procédés au service du sens.',
      fait: FAITS_3E.procedes,
    },
    banque: PROCEDES,
    guide: {
      n1: {
        methode: 'Cherche un mot-outil, un geste humain ou un début répété.',
        hint: 'Regarde les verbes et le début des lignes.',
      },
      n2: {
        methode: 'Cherche d’abord un mot-outil : sans lui, ce n’est pas une comparaison.',
        hint: 'Vérifie ensuite si une chose agit comme une personne.',
      },
      n3: {
        methode: 'Demande-toi comment l’image est fabriquée.',
        hint: 'Mot-outil, image directe, geste humain ou répétition ?',
      },
      n4: {
        methode: 'Méfie-toi des apparences : vérifie le rôle de chaque mot.',
        hint: 'Le mot « comme » n’annonce pas toujours une image.',
      },
      n5: {
        methode: 'Nomme chaque procédé, puis demande-toi ce qu’il fait ressentir.',
        hint: 'Relie l’effet au sujet du texte.',
      },
    },
  },
  {
    id: 'f3-langue-sens',
    title: 'La langue au service du sens',
    memo: [
      'Le **conditionnel** (« il viendrait ») peut présenter un fait comme une éventualité ; le **point d’exclamation** marque une émotion.',
      'Un nom **péjoratif** juge défavorablement ; un **champ lexical** réunit des mots autour d’une idée.',
      'Au brevet, explique ce que le choix de langue apporte au sens.',
    ],
    programme: FAITS_3E.effets,
    faits: [
      FAITS_3E.procedes,
      FAITS_3E.defChamp,
      FAITS_3E.defConditionnel,
      FAITS_3E.defExclamation,
      FAITS_3E.defBicoque,
      FAITS_3E.defRafiot,
      FAITS_3E.defCanasson,
      FAITS_3E.defPaperasse,
      FAITS_3E.defGuimbarde,
      FAITS_3E.defGribouillis,
    ],
    sens: {
      type: 'usage',
      text: 'En 3e, tu apprends à percevoir les effets de sens de la langue littéraire.',
      fait: FAITS_3E.effets,
    },
    banque: LANGUE,
    guide: {
      n1: {
        methode: 'Observe le verbe, la ponctuation et les noms.',
        hint: 'Cherche le mot ou le signe qui sort de l’ordinaire.',
      },
      n2: {
        methode: 'Regroupe les mots ou les signes, puis nomme leur effet.',
        hint: 'Demande-toi ce que ressent le lecteur.',
      },
      n3: {
        methode: 'Passe les noms en revue et cherche celui qui critique.',
        hint: 'Remplace chaque nom par un mot neutre : lequel perd un jugement ?',
      },
      n4: {
        methode: 'Relève tous les verbes, puis observe leurs terminaisons.',
        hint: 'Ne confonds pas le conditionnel avec l’imparfait ou le futur.',
      },
      n5: {
        methode: 'Examine chaque ligne : les mots, puis la forme des verbes.',
        hint: 'Le conditionnel se reconnaît à sa terminaison en « -rait » ou « -raient ».',
      },
    },
  },
];

export const F3_LECTURE: readonly Skill[] = NOTIONS_LECTURE_3E.map(notion);
