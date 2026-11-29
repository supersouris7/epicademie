import { choice } from '../build.ts';
import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Rich, Skill, Trap } from '../types.ts';
import {
  A_A,
  CES_SES,
  ET_EST,
  MOTS_INVARIABLES,
  MOTS_VARIABLES,
  ON_ONT,
  SENS_ORTHOGRAPHE,
  SON_SONT,
  faitOrthographe,
  sourcesOrthographe,
  type Emploi,
  type MotInvariable,
  type Paire,
  type Phrase,
} from './orthographe-mots.donnees.ts';
import { at, document, pickN, textTrap } from './outils.ts';

/**
 * Chapitre « Orthographe des mots » (CM1). Programme de français du cycle 3 (BO du 17 avril 2025),
 * vocabulaire : « Mémoriser l’orthographe des mots » ; étude de la langue pour les natures de mots.
 */
const programme = (id: string) =>
  `Programme de français du cycle 3 (BO du 17 avril 2025), CM1 — « ${faitOrthographe(id).citation} »`;

/** La phrase avec ses trous remplis. */
export const remplir = (texte: string, mots: readonly string[]): string => {
  const parts = texte.split('…');
  return parts.map((part, i) => (i === 0 ? part : `${at(mots, i - 1)}${part}`)).join('');
};

const motsDe = (paire: Paire) => paire.emplois.map((e) => e.mot);
const emploiDe = (paire: Paire, mot: string): Emploi => {
  const e = paire.emplois.find((x) => x.mot === mot);
  if (!e) throw new Error(`mot inconnu : ${mot}`);
  return e;
};
const autreMot = (paire: Paire, mot: string) => at(motsDe(paire), mot === paire.emplois[0].mot ? 1 : 0);
const pourquoi = (paire: Paire, bon: string): Rich => {
  const e = emploiDe(paire, bon);
  return `Ici il faut « ${bon} ». ${e.role} ${e.essai}`;
};
const entreGuillemets = (mots: readonly string[]) => mots.map((m) => `« ${m} »`);
const liste = (mots: readonly string[]) => {
  const q = entreGuillemets(mots);
  return `${q.slice(0, -1).join(', ')} ou ${at(q, q.length - 1)}`;
};
/** Un mot des deux, tiré à parts égales, puis une phrase qui l'attend. */
const phraseSimple = (rng: Rng, paire: Paire): { phrase: Phrase; bon: string } => {
  const bon = rng.pick(motsDe(paire));
  const phrase = rng.pick(paire.simples.filter((x) => x.mots[0] === bon));
  return { phrase, bon };
};

function paireDraft(paire: Paire, avant: Paire | undefined) {
  return (rng: Rng, level: Level): QuestionDraft => {
    const [m1, m2] = motsDe(paire) as [string, string];
    switch (level) {
      case 1: {
        const { phrase, bon } = phraseSimple(rng, paire);
        const { answer, traps } = choice(rng, bon, [
          { label: autreMot(paire, bon), why: pourquoi(paire, bon) },
          { label: paire.intrus.mot, why: paire.intrus.why },
        ]);
        return {
          prompt: `Choisis le mot qui complète : « ${phrase.texte} »`,
          answer,
          traps,
          hint: paire.indice,
          steps: unTrou(paire, phrase),
        };
      }
      case 2: {
        const phrases = pickN(rng, paire.simples, 4);
        const [juste, ...fausses] = phrases as [Phrase, ...Phrase[]];
        const bon = remplir(juste.texte, juste.mots);
        const { answer, traps } = choice(
          rng,
          bon,
          fausses.map((x) => {
            const attendu = at(x.mots, 0);
            return { label: remplir(x.texte, [autreMot(paire, attendu)]), why: pourquoi(paire, attendu) };
          }),
        );
        return {
          prompt: 'Choisis la seule phrase bien écrite.',
          answer,
          traps,
          hint: paire.indice,
          steps: [
            paire.methode,
            'Fais cet essai sur chaque phrase proposée. Écarte celles qui ne le respectent pas.',
            `Choisis : **${bon}**`,
          ],
        };
      }
      case 3: {
        const { phrase, bon } = phraseSimple(rng, paire);
        const accepted = [bon];
        const traps: Trap[] = [
          textTrap(autreMot(paire, bon), pourquoi(paire, bon)),
          textTrap(paire.intrus.mot, paire.intrus.why),
        ];
        return {
          prompt: `Écris ${liste([m1, m2])} : « ${phrase.texte} »`,
          answer: { kind: 'text', accepted },
          traps,
          hint: paire.indice,
          steps: unTrou(paire, phrase),
        };
      }
      case 4: {
        const phrase = rng.pick(paire.doubles);
        const parts = phrase.texte.split('…');
        return {
          prompt: `Complète les deux trous avec ${liste([m1, m2])} : « ${phrase.texte} »`,
          answer: {
            kind: 'cloze',
            parts,
            blanks: phrase.mots.map((m) => ({ mode: 'text' as const, accepted: [m] })),
          },
          hint: 'Fais l’essai pour chaque trou, un par un.',
          steps: [
            ...phrase.mots.map((m, i) => `Trou ${i + 1} : ${emploiDe(paire, m).trou}`),
            `Écris : **${remplir(phrase.texte, phrase.mots)}**`,
          ],
        };
      }
      default: {
        const anciennes = avant ? pickN(rng, avant.doubles, 1).map((phrase) => ({ phrase, de: avant })) : [];
        const lignes = rng.shuffle([
          ...pickN(rng, paire.doubles, 3 - anciennes.length).map((phrase) => ({ phrase, de: paire })),
          ...anciennes,
        ]);
        const mots = [...(avant ? motsDe(avant) : []), m1, m2];
        const attendus = lignes.flatMap((l) => l.phrase.mots);
        return {
          prompt: `Lis le texte. Complète avec ${liste(mots)}.`,
          figure: document(
            'Carnet de bord',
            lignes.map((l) => l.phrase.texte),
          ),
          answer: {
            kind: 'cloze',
            parts: ['Ligne 1 : ', ' puis ', '. Ligne 2 : ', ' puis ', '. Ligne 3 : ', ' puis ', '.'],
            blanks: attendus.map((m) => ({ mode: 'text' as const, accepted: [m] })),
          },
          hint: 'Pour chaque trou, cherche d’abord les deux mots possibles. Puis fais l’essai.',
          steps: [
            ...(avant ? [avant.methode] : []),
            paire.methode,
            ...(avant ? [] : ['Relis chaque ligne avec tes mots. Vérifie les six trous un par un.']),
            `Écris : **${attendus.join(', ')}**.`,
          ],
        };
      }
    }
  };
}

/** Une phrase à un trou : ce qu'on essaie, ce qu'on en retient, puis la réponse en gras. */
function unTrou(paire: Paire, phrase: Phrase): string[] {
  const e = emploiDe(paire, at(phrase.mots, 0));
  const geste = e.substitut
    ? `Essaie « ${e.substitut} » dans le trou : « ${remplir(phrase.texte, [e.substitut])} »`
    : e.geste;
  if (!geste) throw new Error(`geste absent : ${e.mot}`);
  return [geste, e.conclusion, `Complète : **${remplir(phrase.texte, phrase.mots)}**`];
}

// ───────────────────────── Mots invariables ─────────────────────────

const COURANTS = MOTS_INVARIABLES.filter((x) => x.niveau === 'courant');
const DIFFICILES = MOTS_INVARIABLES.filter((x) => x.niveau === 'difficile');
/** Niveau 2 : les adverbes seuls (« entre » ou « sous » peuvent aussi être d'autres mots, qui changent). */
export const ADVERBES_SURS = ['toujours', 'souvent', 'jamais', 'alors', 'encore', 'assez'];

/** Fautes qui sont aussi de vrais mots : on dit lequel. */
const VRAIS_MOTS: Readonly<Record<string, string>> = {
  sens: '« sens » est un autre mot : le sens d’une phrase.',
  sou: '« sou » est un autre mot : une petite pièce de monnaie.',
  antre: '« antre » est un autre mot : la grotte d’une bête sauvage.',
};
const fauteWhy = (x: MotInvariable, faute: string): Rich =>
  `${VRAIS_MOTS[faute] ?? `Regarde ${x.repere}.`} Ici, on écrit « ${x.mot} ».`;
const piegesFautes = (x: MotInvariable): Trap[] => x.fautes.map((t) => textTrap(t, fauteWhy(x, t)));
const nature = (x: MotInvariable) => (x.classe === 'adverbe' ? 'un adverbe' : 'une préposition');
const etapesMot = (x: MotInvariable): string[] => [
  `Retiens : « ${x.mot} » est ${nature(x)}, un mot invariable.`,
  `Regarde ${x.repere}.`,
  `Écris : **${x.mot}**.`,
];

function invariableDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const x = rng.pick(COURANTS);
      const { answer, traps } = choice(
        rng,
        x.mot,
        x.fautes.map((label) => ({ label, why: fauteWhy(x, label) })),
      );
      return {
        prompt: `Choisis le mot bien écrit : « ${x.phrase} »`,
        answer,
        traps,
        hint: 'Regarde chaque lettre, surtout celles qu’on n’entend pas.',
        steps: etapesMot(x),
      };
    }
    case 2: {
      const x = rng.pick(COURANTS.filter((m) => ADVERBES_SURS.includes(m.mot)));
      const intrus = pickN(rng, MOTS_VARIABLES, 3);
      const [exemple, forme] = at(intrus, 0);
      const { answer, traps } = choice(
        rng,
        x.mot,
        intrus.map(([label, autre]) => ({ label, why: `« ${label} » change : on peut écrire « ${autre} ».` })),
      );
      return {
        prompt: 'Choisis le mot invariable.',
        answer,
        traps,
        hint: 'Essaie de mettre chaque mot au pluriel ou de le conjuguer.',
        steps: [
          'Essaie de changer chaque mot : mets-le au pluriel ou conjugue-le.',
          `Écarte les mots qui changent, comme « ${exemple} » dans « ${forme} ».`,
          `Choisis le mot qui ne change jamais : **${x.mot}**.`,
        ],
      };
    }
    case 3: {
      const x = rng.pick(COURANTS);
      return {
        prompt: `Écris en entier le mot coupé : « ${x.phrase.replace('…', `${x.debut}…`)} »`,
        answer: { kind: 'text', accepted: [x.mot] },
        traps: piegesFautes(x),
        hint: 'Dis la phrase dans ta tête. Pense à la fin du mot, parfois muette.',
        steps: etapesMot(x),
      };
    }
    case 4: {
      const x = rng.pick(DIFFICILES);
      const faute = rng.pick(x.fautes);
      return {
        prompt: `Trouve le mot mal écrit, puis écris-le sans faute : « ${x.phrase.replace('…', faute)} »`,
        answer: { kind: 'text', accepted: [x.mot] },
        traps: piegesFautes(x),
        hint: 'Cherche le mot qui ne change jamais. Puis vérifie ses lettres et ses accents.',
        steps: etapesMot(x),
      };
    }
    default: {
      const choisis = rng.shuffle([...pickN(rng, DIFFICILES, 2), rng.pick(COURANTS)]);
      return {
        prompt: 'Lis le texte. Chaque ligne cache un mot mal écrit. Écris ces mots correctement.',
        figure: document(
          'Mon journal',
          choisis.map((x) => x.phrase.replace('…', rng.pick(x.fautes))),
        ),
        answer: {
          kind: 'cloze',
          parts: ['Ligne 1 : ', '. Ligne 2 : ', '. Ligne 3 : ', '.'],
          blanks: choisis.map((x) => ({ mode: 'text' as const, accepted: [x.mot] })),
        },
        hint: 'Relis chaque ligne et cherche un mot invariable.',
        steps: [
          ...choisis.map((x, i) => `Ligne ${i + 1} : écris « ${x.mot} ». Regarde ${x.repere}.`),
          `Écris : **${choisis.map((x) => x.mot).join(', ')}**. Retiens que ces mots ne changent jamais.`,
        ],
      };
    }
  }
}

// ───────────────────────── Notions du chapitre ─────────────────────────

interface Notion {
  readonly id: string;
  readonly title: string;
  readonly memo: readonly string[];
  readonly factId: string;
  readonly faits: readonly string[];
  readonly sens: NonNullable<Skill['sens']>[number];
  readonly generate: Skill['generate'];
}

const skill = (n: Notion): Skill => ({
  id: n.id,
  title: n.title,
  levels: 5,
  version: 2,
  sens: [n.sens],
  lesson: {
    memo: n.memo,
    source: programme(n.factId),
    sources: [...new Set([...sourcesOrthographe(n.factId, 'mots-frequents', ...n.faits), n.sens.source])],
  },
  generate: n.generate,
});

export const FCM1_ORTHOGRAPHE_MOTS: readonly Skill[] = [
  skill({
    id: 'fcm1-a-a',
    title: 'a ou à',
    memo: [
      'Ces **homophones** se prononcent pareil, mais s’écrivent autrement.',
      '« a » est le **verbe** avoir : « elle a dix ans » → « elle avait dix ans ».',
      '« à » est une **préposition** : « avait » n’y va pas, comme dans « un sac à dos ».',
    ],
    sens: SENS_ORTHOGRAPHE.aA,
    factId: 'etre-avoir',
    faits: ['substitution', 'avoir', 'preposition-a', 'preposition'],
    generate: paireDraft(A_A, undefined),
  }),
  skill({
    id: 'fcm1-et-est',
    title: 'et ou est',
    memo: [
      'Ces deux **homophones** se prononcent pareil.',
      '« et » ajoute, c’est une **conjonction de coordination** : « un sac et une gourde ».',
      '« est » est le **verbe** être : « elle est là » → « elle était là ».',
    ],
    sens: SENS_ORTHOGRAPHE.etEst,
    factId: 'conjonctions',
    faits: ['substitution', 'etre-avoir', 'et', 'etre'],
    generate: paireDraft(ET_EST, A_A),
  }),
  skill({
    id: 'fcm1-son-sont',
    title: 'son ou sont',
    memo: [
      'Ces deux **homophones** se prononcent pareil.',
      '« son » est un **déterminant possessif** : « son stylo », comme « mon stylo ».',
      '« sont » est le **verbe** être au **pluriel** : « ils sont là » → « ils étaient là ».',
    ],
    sens: SENS_ORTHOGRAPHE.sonSont,
    factId: 'determinants',
    faits: ['substitution', 'etre-avoir', 'son', 'etre'],
    generate: paireDraft(SON_SONT, ET_EST),
  }),
  skill({
    id: 'fcm1-on-ont',
    title: 'on ou ont',
    memo: [
      'Ces deux **homophones** se prononcent pareil.',
      '« on » est un **pronom personnel** sujet : « on rit » → « il rit ».',
      '« ont » est le **verbe** avoir au **pluriel** : « ils ont chaud » → « ils avaient chaud ».',
    ],
    sens: SENS_ORTHOGRAPHE.onOnt,
    factId: 'pronoms',
    faits: ['substitution', 'etre-avoir', 'on', 'avoir'],
    generate: paireDraft(ON_ONT, SON_SONT),
  }),
  skill({
    id: 'fcm1-ces-ses',
    title: 'ces ou ses',
    memo: [
      '« ces » est un **déterminant démonstratif** : on montre, comme dans « ces roues-là ».',
      '« ses » est un **déterminant possessif** : c’est à quelqu’un, comme « ses propres clés ».',
      'Cherche « -là » pour montrer, ou « propres » pour dire « à soi ».',
    ],
    sens: SENS_ORTHOGRAPHE.cesSes,
    factId: 'determinants',
    faits: ['substitution', 'ce', 'son', 'ce-la', 'propre'],
    generate: paireDraft(CES_SES, ON_ONT),
  }),
  skill({
    id: 'fcm1-mots-invariables',
    title: 'Les mots invariables fréquents',
    memo: [
      'Un mot **invariable** ne change jamais : apprends son écriture une bonne fois !',
      'Les **adverbes** (ici, très) et les **prépositions** (comme « à ») sont invariables.',
    ],
    sens: SENS_ORTHOGRAPHE.invariables,
    factId: 'invariable',
    faits: [
      'adverbes',
      'adverbe',
      'preposition',
      'preposition-a',
      'ici',
      'tres',
      ...MOTS_INVARIABLES.map((x) => x.fait),
    ],
    generate: invariableDraft,
  }),
];
