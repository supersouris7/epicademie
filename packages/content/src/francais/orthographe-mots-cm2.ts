import { choice } from '../build.ts';
import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Rich, Skill, Trap } from '../types.ts';
import {
  CE_SE,
  LA_LA_LA,
  LEUR_LEURS,
  MOTS_MUETS,
  OU_OU,
  QUEL_QUELLE,
  SENS_ORTHOGRAPHE_CM2,
  faitOrthographeCm2,
  sourcesOrthographeCm2,
  type EmploiCm2,
  type MotMuet,
  type PhraseCm2,
  type Serie,
} from './orthographe-mots-cm2.donnees.ts';
import { A_A } from './orthographe-mots.donnees.ts';
import { remplir } from './orthographe-mots.ts';
import { at, avecOuSansAccents, document, pickN, textTraps } from './outils.ts';

/**
 * Chapitre « Orthographe des mots » (CM2). Programme de français du cycle 3 (BO du 17 avril 2025),
 * cours moyen deuxième année, vocabulaire : « Mémoriser l’orthographe des mots ».
 */
const programme = `Programme de français du cycle 3 (BO du 17 avril 2025), CM2 — « ${faitOrthographeCm2('om2-mots-frequents').citation} »`;

/** « a / à » (CM1), reprise au niveau 5 de la première notion. */
const A_A_CM2: Serie = {
  emplois: Object.fromEntries(A_A.emplois.map((e) => [e.mot, e])),
  indice: A_A.indice,
  methode: A_A.methode,
  simples: [],
  doubles: A_A.doubles.map((x) => ({ texte: x.texte, cles: x.mots })),
};

const emploi = (serie: Serie, cle: string): EmploiCm2 => {
  const e = serie.emplois[cle];
  if (!e) throw new Error(`emploi inconnu : ${cle}`);
  return e;
};
export const motsDe = (serie: Serie, phrase: PhraseCm2): string[] => phrase.cles.map((c) => emploi(serie, c).mot);
/** Les écritures différentes de la série. */
export const ecritures = (serie: Serie): string[] => [...new Set(Object.values(serie.emplois).map((e) => e.mot))];

const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** La phrase écrite en entier, avec sa majuscule. */
export const phraseComplete = (texte: string, mots: readonly string[]) => majuscule(remplir(texte, mots));

const liste = (mots: readonly string[]) => {
  const q = mots.map((m) => `« ${m} »`);
  return `${q.slice(0, -1).join(', ')} ou ${at(q, q.length - 1)}`;
};
const pourquoi = (e: EmploiCm2): Rich => `Ici il faut « ${e.mot} ». ${e.role} ${e.essai}`;

/** Le texte d'un emploi, avec l'aide propre au trou à la place de « {} ». */
const avecAide = (modele: string, phrase: PhraseCm2, i: number) => modele.replace('{}', phrase.aides?.[i] ?? '');

/** Une phrase à un trou : ce qu'on essaie, ce qu'on en retient, puis la réponse en gras. */
function unTrou(serie: Serie, phrase: PhraseCm2): string[] {
  const e = emploi(serie, at(phrase.cles, 0));
  const geste = e.substitut
    ? `Essaie « ${e.substitut} » dans le trou : « ${phraseComplete(phrase.texte, [e.substitut])} »`
    : e.geste;
  if (!geste) throw new Error(`geste absent : ${e.mot}`);
  return [
    avecAide(geste, phrase, 0),
    avecAide(e.conclusion, phrase, 0),
    `Complète : **${phraseComplete(phrase.texte, motsDe(serie, phrase))}**`,
  ];
}

/** Plusieurs trous : une bulle par trou, dans l'ordre. */
const bullesDesTrous = (serie: Serie, phrase: PhraseCm2) =>
  phrase.cles.map((c, i) => `Trou ${i + 1} : ${avecAide(emploi(serie, c).trou, phrase, i)}`);

/** Une écriture tirée à parts égales, puis une phrase qui l'attend. */
const phraseSimple = (rng: Rng, serie: Serie) => {
  const bon = rng.pick(ecritures(serie));
  const phrase = rng.pick(serie.simples.filter((x) => motsDe(serie, x)[0] === bon));
  const e = emploi(serie, at(phrase.cles, 0));
  return { phrase, e };
};

/** Les autres écritures, avec l'explication, puis l'intrus. */
const fausses = (serie: Serie, e: EmploiCm2) => [
  ...ecritures(serie)
    .filter((m) => m !== e.mot)
    .map((label) => ({ label, why: pourquoi(e) })),
  ...(serie.intrus ? [{ label: serie.intrus.mot, why: serie.intrus.why }] : []),
];

function serieDraft(serie: Serie, avant: Serie) {
  return (rng: Rng, level: Level): QuestionDraft => {
    const mots = ecritures(serie);
    switch (level) {
      case 1: {
        const { phrase, e } = phraseSimple(rng, serie);
        const { answer, traps } = choice(rng, e.mot, fausses(serie, e).slice(0, 2));
        return {
          prompt: `Choisis le mot qui complète : « ${phrase.texte} »`,
          answer,
          traps,
          hint: serie.indice,
          steps: unTrou(serie, phrase),
        };
      }
      case 2: {
        const [juste, ...autres] = pickN(rng, serie.simples, 4) as [PhraseCm2, ...PhraseCm2[]];
        const bon = phraseComplete(juste.texte, motsDe(serie, juste));
        const { answer, traps } = choice(
          rng,
          bon,
          autres.map((x) => {
            const e = emploi(serie, at(x.cles, 0));
            const faux = rng.pick(mots.filter((m) => m !== e.mot));
            return { label: phraseComplete(x.texte, [faux]), why: pourquoi(e) };
          }),
        );
        return {
          prompt: 'Choisis la seule phrase bien écrite.',
          answer,
          traps,
          hint: serie.indice,
          steps: [
            serie.methode,
            'Vérifie chaque phrase proposée. Écarte celles où le mot est mal choisi.',
            `Choisis : **${bon}**`,
          ],
        };
      }
      case 3: {
        const { phrase, e } = phraseSimple(rng, serie);
        const accepted = [e.mot];
        return {
          prompt: `Écris ${liste(mots)} : « ${phrase.texte} »`,
          answer: { kind: 'text', accepted },
          traps: textTraps(
            accepted,
            fausses(serie, e).map((x) => [x.label, x.why] as const),
          ),
          hint: serie.indice,
          steps: unTrou(serie, phrase),
        };
      }
      case 4: {
        const phrase = rng.pick(serie.doubles);
        return {
          prompt: `Complète chaque trou avec ${liste(mots)} : « ${phrase.texte} »`,
          answer: {
            kind: 'cloze',
            parts: phrase.texte.split('…'),
            blanks: motsDe(serie, phrase).map((m) => ({ mode: 'text' as const, accepted: [m] })),
          },
          hint: 'Fais l’essai pour chaque trou, un par un.',
          steps: [
            ...bullesDesTrous(serie, phrase),
            `Écris : **${phraseComplete(phrase.texte, motsDe(serie, phrase))}**`,
          ],
        };
      }
      default: {
        const lignes = rng.shuffle([
          ...pickN(rng, serie.doubles, 2).map((phrase) => ({ phrase, de: serie })),
          { phrase: rng.pick(avant.doubles), de: avant },
        ]);
        const attendus = lignes.map((l) => motsDe(l.de, l.phrase));
        const parts = attendus.flatMap((trous, i) =>
          trous.map((_, j) => (j > 0 ? ' puis ' : `${i > 0 ? '. ' : ''}Ligne ${i + 1} : `)),
        );
        return {
          prompt: `Lis le texte. Complète chaque trou avec ${liste([...new Set([...ecritures(avant), ...mots])])}.`,
          figure: document(
            'Carnet de mission',
            lignes.map((l) => l.phrase.texte),
          ),
          answer: {
            kind: 'cloze',
            parts: [...parts, '.'],
            blanks: attendus.flat().map((m) => ({ mode: 'text' as const, accepted: [m] })),
          },
          hint: 'Pour chaque trou, cherche d’abord les mots possibles. Puis fais l’essai.',
          steps: [avant.methode, serie.methode, `Écris dans l’ordre : **${attendus.flat().join(', ')}**.`],
        };
      }
    }
  };
}

// ───────────────────────── Lettres muettes finales ─────────────────────────

const COURANTS = MOTS_MUETS.filter((x) => x.niveau === 'courant');
const DIFFICILES = MOTS_MUETS.filter((x) => x.niveau === 'difficile');
/** Lettres muettes qu'on confond le plus à la fin d'un mot. */
const FINALES = ['t', 'd', 's', 'p'];

const debut = (x: MotMuet) => x.mot.slice(0, -1);
const fin = (x: MotMuet) => x.mot.slice(-1);
const trouee = (x: MotMuet) => x.phrase.replace('…', `${debut(x)}…`);
/** Entre deux voyelles, le « s » s’entend « z » (grisaille, reposer). */
const sonZ = (x: MotMuet) =>
  /^[aeiouy]s[aeiouy]/.test(x.parent.slice(x.mot.length - 2)) ? ' (il se prononce « z »)' : '';
const famille = (x: MotMuet) => `Dans « ${x.parent} », de la même famille, on entend le « ${fin(x)} »${sonZ(x)}.`;
const ecoute = (x: MotMuet) => `Écoute « ${x.parent} » : tu entends le « ${fin(x)} »${sonZ(x)}.`;
const etapes = (x: MotMuet, geste: 'Choisis' | 'Écris'): string[] => [
  `Pense à « ${x.parent} », un mot de la même famille.`,
  ecoute(x),
  `${geste} **${x.mot}** : garde le « ${fin(x)} », même muet.`,
];
/** L'accent n'est pas la notion travaillée : l'écriture sans lui est acceptée. */
const acceptes = (x: MotMuet) => avecOuSansAccents(x.mot);
/** Autres écritures : lettre oubliée, puis autres lettres finales. */
const fautes = (x: MotMuet): { label: string; why: Rich }[] => [
  { label: debut(x), why: `Il manque la lettre muette. ${famille(x)}` },
  ...FINALES.filter((l) => l !== fin(x)).map((l) => ({
    label: `${debut(x)}${l}`,
    why: `Ce n’est pas « ${l} » à la fin. ${famille(x)}`,
  })),
];
const piegesEcrits = (x: MotMuet): Trap[] =>
  textTraps(
    acceptes(x),
    fautes(x).map((f) => [f.label, f.why] as const),
  );

function muetDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const x = rng.pick(COURANTS);
      const toutes = fautes(x);
      const { answer, traps } = choice(rng, x.mot, [at(toutes, 0), rng.pick(toutes.slice(1))]);
      return {
        prompt: `Pense à « ${x.parent} ». Choisis le mot qui complète : « ${x.phrase} »`,
        answer,
        traps,
        hint: 'Dis tout haut le mot de la famille. Quel son entends-tu en plus ?',
        steps: etapes(x, 'Choisis'),
      };
    }
    case 2: {
      const x = rng.pick(COURANTS);
      const { answer, traps } = choice(rng, x.mot, pickN(rng, fautes(x), 3));
      return {
        prompt: `Choisis la bonne écriture pour compléter : « ${x.phrase} »`,
        answer,
        traps,
        hint: 'Cherche dans ta tête un mot de la même famille.',
        steps: etapes(x, 'Choisis'),
      };
    }
    case 3: {
      const x = rng.pick(COURANTS);
      return {
        prompt: `Écris le mot en entier : « ${trouee(x)} » Mot de la même famille : « ${x.parent} ».`,
        answer: { kind: 'text', accepted: acceptes(x) },
        traps: piegesEcrits(x),
        hint: 'Quelle lettre entends-tu en plus dans le mot de la famille ?',
        steps: etapes(x, 'Écris'),
      };
    }
    case 4: {
      const x = rng.pick(DIFFICILES);
      return {
        prompt: `Écris le mot en entier, sans aide : « ${trouee(x)} »`,
        answer: { kind: 'text', accepted: acceptes(x) },
        traps: piegesEcrits(x),
        hint: 'Trouve toi-même un mot de la même famille. Puis écoute le son en plus.',
        steps: etapes(x, 'Écris'),
      };
    }
    default: {
      const choisis = pickN(rng, DIFFICILES, 2);
      const phrase = rng.pick(QUEL_QUELLE.doubles.filter((p) => p.cles.length === 2));
      const attendus = [...choisis.map((x) => x.mot), ...motsDe(QUEL_QUELLE, phrase)];
      return {
        prompt: `Lis le texte. Lignes 1 et 2 : écris le mot en entier. Ligne 3 : complète avec ${liste(ecritures(QUEL_QUELLE))}.`,
        figure: document('Carnet de mission', [...choisis.map(trouee), phrase.texte]),
        answer: {
          kind: 'cloze',
          parts: ['Ligne 1 : ', '. Ligne 2 : ', '. Ligne 3 : ', ' puis ', '.'],
          blanks: attendus.map((m, i) => ({
            mode: 'text' as const,
            accepted: i < choisis.length ? avecOuSansAccents(m) : [m],
          })),
        },
        hint: 'Pense à un mot de la famille. Pour la ligne 3, essaie « qu’il ».',
        steps: [
          ...choisis.map((x, i) => `Ligne ${i + 1} : pense à « ${x.parent} ». Écoute le « ${fin(x)} »${sonZ(x)}.`),
          'Ligne 3 : essaie « qu’il » dans chaque trou. S’il sonne faux, choisis « quel » ou « quelle ».',
          `Écris dans l’ordre : **${attendus.join(', ')}**.`,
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
  readonly faits: readonly string[];
  readonly sens: NonNullable<Skill['sens']>[number];
  readonly generate: Skill['generate'];
}

const COMMUNS = ['om2-mots-frequents', 'om2-homonyme', 'om2-substitution'];

const skill = (n: Notion): Skill => ({
  id: n.id,
  title: n.title,
  levels: 5,
  version: 2,
  sens: [n.sens],
  lesson: {
    memo: n.memo,
    source: programme,
    sources: [...new Set([...sourcesOrthographeCm2(...n.faits), n.sens.source])],
  },
  generate: n.generate,
});

export const FCM2_ORTHOGRAPHE_MOTS: readonly Skill[] = [
  skill({
    id: 'fcm2-ou-ou',
    title: 'ou ou où',
    memo: [
      'Même son, deux écritures : ce sont des **homophones**.',
      '« ou » sert à choisir : essaie « ou bien ».',
      '« où » parle d’un **lieu** ou d’un **moment** : « la ville où je vis ».',
    ],
    sens: SENS_ORTHOGRAPHE_CM2.ouOu,
    faits: [...COMMUNS, 'om2-ou', 'om2-ou-lieu', 'om2-ou-moment', 'om2-a', 'om2-avoir'],
    generate: serieDraft(OU_OU, A_A_CM2),
  }),
  skill({
    id: 'fcm2-la-la-la',
    title: 'la, l’a ou là',
    memo: [
      '« la » est un **article défini** (« la table ») ou un **pronom** (« je la vois »).',
      '« l’a » contient le verbe avoir : essaie « l’avait ».',
      '« là » indique un lieu : essaie « ici », comme dans « assieds-toi là ».',
    ],
    sens: SENS_ORTHOGRAPHE_CM2.laLa,
    faits: [...COMMUNS, 'om2-la-article', 'om2-la-elision', 'om2-la-pronom', 'om2-la-lieu', 'om2-avoir'],
    generate: serieDraft(LA_LA_LA, OU_OU),
  }),
  skill({
    id: 'fcm2-ce-se',
    title: 'ce ou se',
    memo: [
      '« ce » est un **déterminant démonstratif** devant un nom : « ce livre ».',
      'Il va aussi devant « qui » ou « que » : « ce que je veux ».',
      '« se » est un **pronom réfléchi** : « il se coiffe », comme « je me coiffe ».',
    ],
    sens: SENS_ORTHOGRAPHE_CM2.ceSe,
    faits: [...COMMUNS, 'om2-ce', 'om2-ce-pronom', 'om2-se'],
    generate: serieDraft(CE_SE, LA_LA_LA),
  }),
  skill({
    id: 'fcm2-leur-leurs',
    title: 'leur ou leurs',
    memo: [
      'Devant un verbe, « leur » est un **pronom** : jamais de s !',
      'Devant un nom au **singulier**, écris « leur » : « leur sac ».',
      'Devant un nom au **pluriel**, écris « leurs » : « leurs sacs ».',
    ],
    sens: SENS_ORTHOGRAPHE_CM2.leur,
    faits: [...COMMUNS, 'om2-leur-pronom', 'om2-leur-place', 'om2-leur-singulier', 'om2-leur-pluriel'],
    generate: serieDraft(LEUR_LEURS, CE_SE),
  }),
  skill({
    id: 'fcm2-quel-quelle',
    title: 'quel, quelle ou qu’elle',
    memo: [
      '« quel » ou « quelle » va avec un nom : « quelle chaise ».',
      '« qu’elle », c’est « que » et « elle », avec une **apostrophe**.',
      'Si « qu’il » marche, écris « qu’elle » : « je sais qu’elle chante ».',
    ],
    sens: SENS_ORTHOGRAPHE_CM2.quel,
    faits: [...COMMUNS, 'om2-quel', 'om2-quelle', 'om2-que-elision', 'om2-elle'],
    generate: serieDraft(QUEL_QUELLE, LEUR_LEURS),
  }),
  skill({
    id: 'fcm2-lettres-muettes',
    title: 'Les lettres muettes à la fin des mots',
    memo: [
      'Une **lettre muette** s’écrit, mais on ne l’entend pas : « petit ».',
      'Cherche un **mot dérivé** : « petitesse » fait entendre le t.',
    ],
    sens: SENS_ORTHOGRAPHE_CM2.muettes,
    faits: ['om2-mots-frequents', 'om2-relations', 'om2-muet', 'om2-derivation', ...MOTS_MUETS.map((x) => x.fait)],
    generate: muetDraft,
  }),
];
