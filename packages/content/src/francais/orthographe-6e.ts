import { choice } from '../build.ts';
import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, Skill } from '../types.ts';
import {
  CEST,
  MOTS_INVARIABLES_6E,
  NI,
  PEU,
  QUAND,
  SANS,
  faitOrthographe6e,
  sourcesOrthographe6e,
  type Emploi,
  type MotInvariable6e,
  type Serie,
} from './orthographe-6e.donnees.ts';
import { at, document, pickN, saisies, segments, textTrap, textTraps } from './outils.ts';

/**
 * Chapitre « Orthographe » (6e). Programme de français du cycle 3 (BO du 17 avril 2025), sixième : « Acquérir
 * l’orthographe grammaticale » et « Mémoriser l’orthographe des mots ».
 */
const programme = (id: string) =>
  `Programme de français du cycle 3 (BO du 17 avril 2025), 6e — « ${faitOrthographe6e(id).citation} »`;

const maj = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** La phrase avec son trou rempli (majuscule si le trou ouvre la phrase). */
export const completer = (phrase: string, mot: string): string =>
  phrase.startsWith('…') ? maj(phrase.replace('…', mot)) : phrase.replace('…', mot);

const liste = (mots: readonly string[]) => {
  const q = mots.map((m) => `« ${m} »`);
  return `${q.slice(0, -1).join(', ')} ou ${at(q, q.length - 1)}`;
};

// ───────────────────────── Homophones ─────────────────────────

interface Cas {
  readonly emploi: Emploi;
  readonly phrase: string;
}

const mots = (s: Serie) => s.emplois.map((e) => e.mot);
/** Les mots proposés au choix : la série, puis l'intrus éventuel (toujours trois). */
const proposes = (s: Serie) => [...mots(s), ...(s.intrus ? [s.intrus.mot] : [])];
const cas = (emploi: Emploi, phrases: readonly string[]): Cas[] => phrases.map((phrase) => ({ emploi, phrase }));
const simples = (s: Serie) => s.emplois.flatMap((e) => cas(e, e.simples));

/** Un mot tiré à parts égales, puis une de ses phrases. */
const tirer = (rng: Rng, s: Serie, phrases: (e: Emploi) => readonly string[]): Cas => {
  const emploi = rng.pick(s.emplois);
  return { emploi, phrase: rng.pick(phrases(emploi)) };
};

/** Mauvais mots proposés pour une phrase : le reste de la série, puis l'intrus éventuel. */
const fauxMots = (s: Serie, bon: Emploi): { label: string; why: Rich }[] => [
  ...s.emplois.filter((e) => e !== bon).map((e) => ({ label: e.mot, why: `${e.refus} ${bon.pourquoi}` })),
  ...(s.intrus ? [{ label: s.intrus.mot, why: s.intrus.why }] : []),
];

const explications = ({ emploi }: Cas): string[] => [emploi.essai, emploi.controle, `Écris **${emploi.mot}**.`];

/** Une bulle par mot attendu (avec les repères concernés), puis les réponses. */
function explicationsGroupees(lignes: readonly Cas[], nom: string, reperes: readonly string[]): string[] {
  const emplois = [...new Set(lignes.map((l) => l.emploi))];
  return [
    ...emplois.map((e) => {
      const ici = reperes.filter((_, i) => lignes[i]?.emploi === e);
      return `${nom}${ici.length > 1 ? 's' : ''} ${ici.join(' et ')} : ${e.essai}`;
    }),
    `Écris donc **${lignes.map((l) => l.emploi.mot).join(', ')}**.`,
  ];
}

const homophoneDraft =
  (serie: Serie) =>
  (rng: Rng, level: Level): QuestionDraft => {
    switch (level) {
      case 1: {
        const c = tirer(rng, serie, (e) => e.simples);
        const { answer, traps } = choice(rng, c.emploi.mot, fauxMots(serie, c.emploi));
        return {
          prompt: `Choisis le mot qui complète : « ${c.phrase} »`,
          answer,
          traps,
          hint: serie.indice,
          steps: explications(c),
        };
      }
      case 2: {
        const [juste, ...autres] = pickN(rng, simples(serie), 4) as [Cas, ...Cas[]];
        const bonne = completer(juste.phrase, juste.emploi.mot);
        const { answer, traps } = choice(
          rng,
          bonne,
          autres.map((c) => {
            const faux = rng.pick(serie.emplois.filter((e) => e !== c.emploi));
            return { label: completer(c.phrase, faux.mot), why: `${faux.refus} ${c.emploi.pourquoi}` };
          }),
        );
        return {
          prompt: 'Choisis la seule phrase bien écrite.',
          answer,
          traps,
          hint: serie.indice,
          steps: [juste.emploi.essai, juste.emploi.controle, `Choisis donc : **${bonne}**`],
        };
      }
      case 3: {
        const c = tirer(rng, serie, (e) => e.simples);
        const accepted = [c.emploi.mot];
        return {
          prompt: `Écris ${liste(proposes(serie))} : « ${c.phrase} »`,
          answer: { kind: 'text', accepted },
          traps: textTraps(
            accepted,
            fauxMots(serie, c.emploi).map((f) => [f.label, f.why] as const),
          ),
          hint: serie.indice,
          steps: explications(c),
        };
      }
      case 4: {
        const lignes = pickN(rng, serie.emplois, 2).map((emploi) => ({ emploi, phrase: rng.pick(emploi.difficiles) }));
        const [a, b] = lignes as [Cas, Cas];
        const [a1 = '', a2 = ''] = a.phrase.split('…');
        const [b1 = '', b2 = ''] = b.phrase.split('…');
        return {
          prompt: `Écris le mot qui manque. Il s’entend comme « ${serie.son} ». A. « ${a.phrase} » B. « ${b.phrase} »`,
          answer: {
            kind: 'cloze',
            parts: [`A. ${a1}`, `${a2} B. ${b1}`, b2],
            blanks: saisies(lignes.map((l) => l.emploi.mot)),
          },
          hint: serie.indice,
          steps: explicationsGroupees(lignes, 'Phrase', ['A', 'B']),
        };
      }
      default: {
        // Quatre lignes, chaque mot de la série au moins une fois, chacune avec un mauvais homophone.
        const parEmploi = serie.emplois.map((e) => cas(e, pickN(rng, [...e.simples, ...e.difficiles], 2)));
        const garantis = parEmploi.map((c) => at(c, 0));
        const reste = parEmploi.flatMap((c) => c.slice(1));
        const quatre = rng.shuffle([...garantis, ...pickN(rng, reste, 4 - garantis.length)]);
        const fautives = quatre.map((c) => ({
          ...c,
          faux: rng.pick(mots(serie).filter((m) => m !== c.emploi.mot)),
        }));
        const attendus = quatre.map((c) => c.emploi.mot);
        return {
          prompt: `Corrige l’erreur de chaque ligne. Écris le mot qui s’entend comme « ${serie.son} ».`,
          figure: document(
            'Brouillon à relire',
            fautives.map((c) => completer(c.phrase, c.faux)),
          ),
          answer: {
            kind: 'cloze',
            parts: segments(attendus.map((_, i) => `Ligne ${i + 1} : `)),
            blanks: saisies(attendus),
          },
          hint: serie.indice,
          steps: explicationsGroupees(quatre, 'Ligne', ['1', '2', '3', '4']),
        };
      }
    }
  };

// ───────────────────────── Mots invariables ─────────────────────────

const COURANTS = MOTS_INVARIABLES_6E.filter((x) => x.niveau === 'courant');
const DIFFICILES = MOTS_INVARIABLES_6E.filter((x) => x.niveau === 'difficile');

const AUTRES_MOTS: Readonly<Record<string, string>> = {
  pendent: '« pendent » vient du verbe « pendre ».',
  guerre: '« guerre » est un autre mot : un conflit.',
  'd’avantage': 'Ici, le mot s’écrit d’un seul bloc, sans apostrophe.',
};
const sansAccents = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '');

/** Ce qui cloche dans l'écriture choisie. */
function defaut(mot: string, faute: string): string {
  const connu = AUTRES_MOTS[faute];
  if (connu) return connu;
  if (sansAccents(mot) === sansAccents(faute)) return 'Un accent est faux ou oublié.';
  if (faute.startsWith(mot)) return 'Il y a une lettre en trop à la fin.';
  if (mot.startsWith(faute)) return 'Il manque la fin du mot, qu’on n’entend pas.';
  if (faute.startsWith(mot.slice(0, -1))) return 'La dernière lettre est fausse.';
  return 'Une partie du mot est mal écrite : compare lettre par lettre.';
}

const fauteWhy = (x: MotInvariable6e, faute: string): Rich => `${defaut(x.mot, faute)} Ici, on écrit « ${x.mot} ».`;

const CLASSES: Record<MotInvariable6e['classe'], string> = {
  adverbe: 'un adverbe',
  préposition: 'une préposition',
  'conjonction de subordination': 'une conjonction de subordination',
};

const etapesMot = (x: MotInvariable6e): string[] => [
  'Rappelle-toi : un mot invariable ne change jamais.',
  `Repère sa classe : c’est ${CLASSES[x.classe]}.`,
  'Observe la fin du mot et les accents.',
  `Écris **${x.mot}**.`,
];

function invariableDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
    case 2: {
      const x = rng.pick(COURANTS);
      const fautes = level === 1 ? pickN(rng, x.fautes, 2) : x.fautes;
      const { answer, traps } = choice(
        rng,
        x.mot,
        fautes.map((label) => ({ label, why: fauteWhy(x, label) })),
      );
      return {
        prompt:
          level === 1
            ? `Choisis le mot bien écrit : « ${x.phrase} »`
            : `Compare les quatre écritures, puis choisis la bonne : « ${x.phrase} »`,
        answer,
        traps,
        hint: 'Pense aux lettres muettes et aux accents.',
        steps: etapesMot(x),
      };
    }
    case 3: {
      const x = rng.pick(COURANTS);
      return {
        prompt: `Écris en entier le mot commencé : « ${completer(x.phrase, `${x.debut}…`)} »`,
        answer: { kind: 'text', accepted: [x.mot] },
        traps: x.fautes.map((t) => textTrap(t, fauteWhy(x, t))),
        hint: 'Dis la phrase dans ta tête, puis pense à la fin du mot.',
        steps: etapesMot(x),
      };
    }
    case 4: {
      const x = rng.pick(DIFFICILES);
      const faute = rng.pick(x.fautes);
      return {
        prompt: `Corrige le mot mal écrit. Écris seulement ce mot : « ${completer(x.phrase, faute)} »`,
        answer: { kind: 'text', accepted: [x.mot] },
        traps: x.fautes.map((t) => textTrap(t, fauteWhy(x, t))),
        hint: 'Cherche le mot qui ne change jamais, puis vérifie lettres et accents.',
        steps: etapesMot(x),
      };
    }
    default: {
      const choisis = pickN(rng, DIFFICILES, 4);
      const attendus = choisis.map((x) => x.mot);
      return {
        prompt: 'Chaque ligne cache un mot invariable mal écrit. Écris ces mots correctement.',
        figure: document(
          'Carnet de lecture',
          choisis.map((x) => completer(x.phrase, rng.pick(x.fautes))),
        ),
        answer: {
          kind: 'cloze',
          parts: segments(attendus.map((_, i) => `Ligne ${i + 1} : `)),
          blanks: saisies(attendus),
        },
        hint: 'Sur chaque ligne, cherche un mot qui ne prend jamais de pluriel.',
        steps: [
          'Rappelle-toi : un mot invariable ne change jamais.',
          'Repère sur chaque ligne l’adverbe, la préposition ou la conjonction.',
          'Observe ses lettres muettes et ses accents.',
          `Écris **${attendus.join(', ')}**.`,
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
  readonly sens: Omit<Sens, 'source' | 'citation'> & { readonly fait: string };
  readonly generate: Skill['generate'];
}

const skill = (n: Notion): Skill => {
  const fait = faitOrthographe6e(n.sens.fait);
  return {
    id: n.id,
    title: n.title,
    levels: 5,
    version: 1,
    lesson: {
      memo: n.memo,
      source: programme(n.factId),
      sources: sourcesOrthographe6e(n.factId, ...n.faits, n.sens.fait),
    },
    sens: [{ type: n.sens.type, text: n.sens.text, source: fait.source, citation: fait.citation }],
    generate: n.generate,
  };
};

export const F6_ORTHOGRAPHE: readonly Skill[] = [
  skill({
    id: 'f6-cest-sest-sait',
    title: 'c’est, s’est ou sait',
    memo: [
      'Ces **homophones** se testent : « c’est fini » devient « cela est fini ».',
      '« Il s’est levé » contient un **pronom réfléchi** : essaie « je me suis levé ».',
      '« Elle sait » vient de savoir : essaie « elle savait ».',
    ],
    factId: 'o6-programme',
    faits: ['o6-substitution', 'o6-ce', 'o6-se', 'o6-se-elision', 'o6-savoir', 'o6-sait'],
    sens: {
      type: 'usage',
      text: 'L’orthographe te sert dans tes copies, tes dictées et tes prises de notes.',
      fait: 'o6-supports',
    },
    generate: homophoneDraft(CEST),
  }),
  skill({
    id: 'f6-quand-quant-quen',
    title: 'quand, quant ou qu’en',
    memo: [
      'Ces **homophones** se testent : « quand » parle d’un moment, comme « lorsque ».',
      '« Quant à moi » veut dire « en ce qui me concerne ».',
      '« Qu’en » réunit « que » et « en » : « qu’en dis-tu ? ».',
    ],
    factId: 'o6-programme',
    faits: ['o6-substitution', 'o6-quand', 'o6-quand-question', 'o6-quant', 'o6-que', 'o6-en'],
    sens: {
      type: 'histoire',
      text: '« Quand » vient du latin quando, qui avait le même sens.',
      fait: 'o6-quand-latin',
    },
    generate: homophoneDraft(QUAND),
  }),
  skill({
    id: 'f6-peu-peut',
    title: 'peu ou peut',
    memo: [
      'Ces **homophones** se testent : « il peut » devient « il pouvait ».',
      '« Peu » désigne une petite quantité : « un peu d’eau ».',
    ],
    factId: 'o6-programme',
    faits: ['o6-substitution', 'o6-peu', 'o6-pouvoir', 'o6-peut'],
    sens: {
      type: 'histoire',
      text: '« Peu » vient d’un mot latin qui voulait dire « peu nombreux ».',
      fait: 'o6-peu-latin',
    },
    generate: homophoneDraft(PEU),
  }),
  skill({
    id: 'f6-ni-ny',
    title: 'ni ou n’y',
    memo: [
      'Ces **homophones** se distinguent : « ni » relie deux éléments dans une négation.',
      '« N’y » réunit « ne » et « y » devant un verbe : « on n’y va pas ».',
    ],
    factId: 'o6-programme',
    faits: ['o6-substitution', 'o6-ni', 'o6-ne', 'o6-y'],
    sens: {
      type: 'histoire',
      text: '« Ni » vient du latin nec, qui voulait dire « et… ne… pas ».',
      fait: 'o6-ni-latin',
    },
    generate: homophoneDraft(NI),
  }),
  skill({
    id: 'f6-sans-sen',
    title: 'sans ou s’en',
    memo: [
      'Ces **homophones** se testent : « sans » marque un manque, « un ciel sans nuage ».',
      '« S’en » précède un verbe : « il s’en va » devient « je m’en vais ».',
    ],
    factId: 'o6-programme',
    faits: ['o6-substitution', 'o6-sans', 'o6-se-elision', 'o6-en'],
    sens: {
      type: 'histoire',
      text: 'Le « en » de « s’en » vient du latin inde, qui voulait dire « de là ».',
      fait: 'o6-en-latin',
    },
    generate: homophoneDraft(SANS),
  }),
  skill({
    id: 'f6-mots-invariables',
    title: 'Les mots invariables',
    memo: [
      'Un mot **invariable** ne prend ni pluriel ni féminin : apprends-le par cœur.',
      'Des **adverbes** (parfois, ailleurs) et des **prépositions** (parmi, selon) sont invariables.',
    ],
    factId: 'o6-mots',
    faits: ['o6-invariable', ...MOTS_INVARIABLES_6E.map((x) => x.fait)],
    sens: {
      type: 'savais-tu',
      text: '« Dorénavant » vient de « d’or en avant » : « or » voulait dire « maintenant ».',
      fait: 'o6-dorenavant-origine',
    },
    generate: invariableDraft,
  }),
];
