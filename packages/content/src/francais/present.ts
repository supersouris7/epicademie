import { choice } from '../build.ts';
import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, Skill } from '../types.ts';
import { at, document, pickN, textTraps } from './outils.ts';
import {
  EMPLOIS_ER,
  EMPLOIS_IR,
  EMPLOIS_IRREGULIERS,
  IRREGULIERS,
  IR_AUTRES,
  PERSONNES,
  PHRASES_ETRE_AVOIR,
  PIEGES_IRREGULIERS,
  SENS_PRESENT,
  SUJETS,
  SUJETS_GROUPES,
  VARIATIONS,
  avecSujet,
  faitPresent,
  forme,
  formes,
  sourcesPresent,
  type Emploi,
  type Famille,
  type Personne,
  type PhraseEtreAvoir,
  type Sujet,
  type Variation,
  type Verbe,
} from './present.donnees.ts';

/**
 * Chapitre « Conjuguer au présent » (CM1). Programme de français du cycle 3 (BO du 17 avril 2025),
 * enseignement de la langue : « Approfondir sa maîtrise de la conjugaison ».
 */
const programme = (id: string) =>
  `Programme de français du cycle 3 (BO du 17 avril 2025), CM1 — « ${faitPresent(id).citation} »`;

const PRONOMS: Record<Personne, string> = {
  je: 'je',
  tu: 'tu',
  il: 'il ou elle',
  nous: 'nous',
  vous: 'vous',
  ils: 'ils ou elles',
};

/** Marques de personne au présent. */
const TERMINAISONS_ER: Record<Personne, string> = {
  je: 'e',
  tu: 'es',
  il: 'e',
  nous: 'ons',
  vous: 'ez',
  ils: 'ent',
};
const TERMINAISONS_IR: Record<Personne, string> = {
  je: 'is',
  tu: 'is',
  il: 'it',
  nous: 'issons',
  vous: 'issez',
  ils: 'issent',
};

const radical = (v: Verbe) => v.slice(0, -2);
const marqueEr = (p: Personne) => `Avec « ${PRONOMS[p]} », un verbe en -er prend **-${TERMINAISONS_ER[p]}**.`;
const marqueIr = (p: Personne) => `Avec « ${PRONOMS[p]} », un verbe comme finir prend **-${TERMINAISONS_IR[p]}**.`;

/** Début de phrase : « Je » devient « J’ » devant une voyelle. */
const debut = (s: Sujet, v: Verbe): string =>
  avecSujet(s.texte, forme(v, s.personne)).slice(0, -forme(v, s.personne).length);
const phraseDe = (s: Sujet, v: Verbe, fin: string) => `${debut(s, v)}${forme(v, s.personne)} ${fin}.`;
const aTrouer = (s: Sujet, v: Verbe, fin: string) => `${debut(s, v)}… ${fin}.`;

const groupeDe = (s: Sujet) => SUJETS_GROUPES.find((x) => x.texte === s.texte);

/** Première bulle : le sujet, remplacé par un pronom si c'est un groupe de noms. */
const bulleSujet = (s: Sujet): Rich => {
  const groupe = groupeDe(s);
  return groupe ? `Remplace « ${s.texte} » par « ${groupe.pronom} ».` : `Regarde le sujet : « ${s.texte} ».`;
};

/** Formes du même verbe aux autres personnes : erreurs tentantes, chacune expliquée. */
const autresFormes = (v: Verbe, p: Personne): [string, string][] =>
  PERSONNES.filter((q) => q !== p).map((q) => {
    const f = forme(v, q);
    const avec = PERSONNES.filter((x) => forme(v, x) === f).map((x) => `« ${PRONOMS[x]} »`);
    return [f, `« ${f} » va avec ${avec.join(', ')}. Regarde bien le sujet.`];
  });

/** Propositions fausses distinctes (aucune écriture juste, aucun doublon). */
function fausses(v: Verbe, p: Personne, list: readonly (readonly [string, string])[]) {
  const vues = new Set(formes(v, p));
  return list.filter(([f]) => !vues.has(f) && vues.add(f)).map(([label, why]) => ({ label, why }));
}

interface Ligne {
  readonly sujet: Sujet;
  readonly verbe: Verbe;
  readonly fin: string;
}

/** Rappel d'une seconde écriture juste (« paye »). « Je puis » est accepté mais pas enseigné au CM1. */
const aussiJuste = (v: Verbe, p: Personne): string => {
  const autre = v === 'pouvoir' ? undefined : formes(v, p)[1];
  return autre ? ` « ${autre} » est juste aussi.` : '';
};

/** QCM : la bonne forme parmi `n` propositions. */
function qcmForme(
  rng: Rng,
  { sujet: s, verbe: v, fin }: Ligne,
  n: 3 | 4,
  etapes: readonly Rich[],
  propres: readonly (readonly [string, string])[] = [],
): QuestionDraft {
  const bon = forme(v, s.personne);
  const choix = fausses(v, s.personne, [...propres, ...rng.shuffle(autresFormes(v, s.personne))]).slice(0, n - 1);
  const { answer, traps } = choice(rng, bon, choix);
  return {
    prompt: `Complète au présent avec le verbe « ${v} » : « ${aTrouer(s, v, fin)} »`,
    answer,
    traps,
    hint: 'Repère le sujet. Quelle forme va avec lui ?',
    steps: [bulleSujet(s), ...etapes, `Choisis : **${phraseDe(s, v, fin)}**${aussiJuste(v, s.personne)}`],
  };
}

/** Saisie : écrire la forme (le sujet suivi du verbe est accepté aussi). */
function saisieForme(
  { sujet: s, verbe: v, fin }: Ligne,
  etapes: readonly Rich[],
  pieges: readonly (readonly [string, string])[],
  consigne = `Écris au présent le verbe « ${v} » : « ${aTrouer(s, v, fin)} »`,
  sujet: Rich = bulleSujet(s),
): QuestionDraft {
  const bonnes = formes(v, s.personne);
  const accepted = [...bonnes, ...bonnes.map((f) => `${debut(s, v)}${f}`)];
  return {
    prompt: consigne,
    answer: { kind: 'text', accepted },
    traps: textTraps(accepted, [
      ...pieges,
      [v, 'C’est l’infinitif, le nom du verbe. Il faut le conjuguer.'],
      ...autresFormes(v, s.personne),
    ]),
    hint: 'Repère le sujet, puis rappelle-toi la forme qui va avec lui.',
    steps: [sujet, ...etapes, `Écris : **${phraseDe(s, v, fin)}**${aussiJuste(v, s.personne)}`],
  };
}

/** Association : un même verbe, trois sujets, trois formes différentes. */
function associer(
  rng: Rng,
  v: Verbe,
  personnes: readonly Personne[],
  etapes: (choisis: readonly Sujet[]) => readonly Rich[],
): QuestionDraft {
  const choisies: Personne[] = [];
  for (const p of rng.shuffle(personnes)) {
    if (choisies.length < 3 && !choisies.some((q) => forme(v, q) === forme(v, p))) choisies.push(p);
  }
  const choisis = choisies.map((p) => rng.pick(SUJETS.filter((s) => s.personne === p)));
  const bonnes = choisies.map((p) => forme(v, p));
  // Jamais présentées en face les unes des autres : décalage d'un ou deux rangs.
  const k = rng.int(1, 2);
  const droite = bonnes.map((_, i) => at(bonnes, (i + k) % 3));
  return {
    prompt: `Associe chaque sujet (${choisis.map((s) => s.texte).join(', ')}) à la bonne forme du verbe « ${v} » au présent.`,
    answer: {
      kind: 'match',
      left: choisis.map((s) => s.texte),
      right: droite,
      pairs: bonnes.map((f) => droite.indexOf(f)),
    },
    hint: 'Commence par le sujet que tu connais le mieux.',
    steps: [
      ...etapes(choisis),
      `Associe : **${choisis.map((s, i) => avecSujet(s.texte, at(bonnes, i))).join(', ')}**.`,
    ],
  };
}

/** Remplacements des groupes de noms d'un texte, en une bulle. */
const bulleSujets = (lignes: readonly Ligne[]): Rich => {
  const groupes = [...new Set(lignes.flatMap((l) => (groupeDe(l.sujet) ? [l.sujet] : [])))];
  if (groupes.length === 0) return 'Cherche le sujet sur chaque ligne.';
  const liste = groupes.map((s) => `« ${s.texte} » par « ${groupeDe(s)?.pronom} »`);
  return `Remplace ${liste.join(' ; ')}.`;
};

/** Texte à compléter : un verbe à conjuguer par ligne. `etapes` : les bulles de méthode. */
function texteATrous(lignes: readonly Ligne[], etapes: readonly Rich[], aussi = ''): QuestionDraft {
  const bonnes = lignes.map((l) => formes(l.verbe, l.sujet.personne));
  return {
    prompt: 'Lis le texte. Écris au présent le verbe entre parenthèses, ligne par ligne.',
    figure: document(
      'Texte à compléter',
      lignes.map((l) => `${l.sujet.texte} … (${l.verbe}) ${l.fin}.`),
    ),
    answer: {
      kind: 'cloze',
      parts: [...bonnes.map((_, i) => `${i === 0 ? '' : '. '}Ligne ${i + 1} : `), '.'],
      blanks: bonnes.map((accepted) => ({ mode: 'text' as const, accepted })),
    },
    hint: 'Sur chaque ligne, cherche d’abord le sujet. Remplace-le par un pronom si besoin.',
    steps: [bulleSujets(lignes), ...etapes, `Écris : **${bonnes.map((b) => at(b, 0)).join(', ')}**.${aussi}`],
  };
}

/** « ligne 1, « -ons » ; ligne 2, … » : ce qu'il faut écrire à chaque ligne. */
const parLigne = (valeurs: readonly string[]) => valeurs.map((x, i) => `ligne ${i + 1}, « ${x} »`).join(' ; ');

const sujetDe = (rng: Rng, personnes: readonly Personne[]): Sujet =>
  rng.pick(SUJETS.filter((s) => personnes.includes(s.personne)));

/** Terminaisons qu'on n'entend pas au présent des verbes en -er. */
const MUETTES: readonly Personne[] = ['je', 'tu', 'il', 'ils'];

/** Sujets sans « je » (pas d'élision à écrire), avec ou sans groupes de noms. */
const SANS_JE = SUJETS.filter((s) => s.personne !== 'je');
const lignesDe = (rng: Rng, emplois: readonly Emploi[], n: number): Ligne[] => {
  const sujets = rng.shuffle([...pickN(rng, SUJETS_GROUPES, 2), ...pickN(rng, SANS_JE, n - 2)]);
  return pickN(rng, emplois, n).map(([verbe, fin], i) => ({ sujet: at(sujets, i), verbe, fin }));
};

// ───────────────────────── 1. Radical et terminaison ─────────────────────────

const VERBES_ER = EMPLOIS_ER.map(([v]) => v);

const ecrireMorceau = (t: string) => [t, `-${t}`];

/** « Enlève -er » : la première bulle qui fait apparaître le radical. */
const enleverEr = (v: Verbe): Rich => `Enlève « -er » à « ${v} » : il reste « ${radical(v)}- ».`;

function radicalDraft(rng: Rng, level: Level): QuestionDraft {
  const v = rng.pick(VERBES_ER);
  const r = radical(v);
  switch (level) {
    case 1: {
      const p = rng.pick(['tu', 'nous', 'vous', 'ils'] as const);
      const t = TERMINAISONS_ER[p];
      const dit = `${p} ${forme(v, p)}`;
      const cherche = rng.pick(['radical', 'terminaison'] as const);
      const bon = cherche === 'radical' ? `${r}-` : `-${t}`;
      const { answer, traps } = choice(rng, bon, [
        cherche === 'radical'
          ? { label: `-${t}`, why: 'Ça, c’est la terminaison : la fin qui change.' }
          : { label: `${r}-`, why: 'Ça, c’est le radical : le début qui porte le sens.' },
        { label: p, why: `« ${p} » est le sujet. Il ne fait pas partie du verbe.` },
      ]);
      return {
        prompt: `Choisis ${cherche === 'radical' ? 'le radical' : 'la terminaison'} du verbe dans « ${dit} ».`,
        answer,
        traps,
        hint: 'Compare avec l’infinitif. Quelle partie reste, quelle partie change ?',
        steps: [
          `Compare « ${v} » et « ${dit} ».`,
          cherche === 'radical'
            ? 'Cherche le début qui reste : il porte le sens. C’est le radical.'
            : 'Cherche la fin qui change avec le sujet. C’est la terminaison.',
          `Choisis : **${bon}**.`,
        ],
      };
    }
    case 2: {
      const p = rng.pick(['tu', 'nous', 'vous', 'ils'] as const);
      const f = forme(v, p);
      const coupe = (i: number) => `${f.slice(0, i)} + ${f.slice(i)}`;
      const bon = coupe(r.length);
      const { answer, traps } = choice(rng, bon, [
        {
          label: coupe(r.length + 1),
          why: `Le radical s’arrête plus tôt. Avec « ${PRONOMS[p]} », la terminaison entière est « -${TERMINAISONS_ER[p]} ».`,
        },
        { label: coupe(r.length - 1), why: `Il manque une lettre au radical : l’infinitif est « ${v} ».` },
        { label: `${f} + rien`, why: 'Un verbe conjugué a un radical et une terminaison.' },
      ]);
      return {
        prompt: `Choisis où couper « ${p} ${f} » : radical + terminaison.`,
        answer,
        traps,
        hint: 'Enlève -er à l’infinitif : tu vois le radical.',
        steps: [enleverEr(v), `Regarde la fin de « ${f} » après « ${r}- ».`, `Choisis : **${bon}**.`],
      };
    }
    case 3: {
      const p = rng.pick(['tu', 'il', 'nous', 'vous', 'ils'] as const);
      const t = TERMINAISONS_ER[p];
      const dit = `${p} ${forme(v, p)}`;
      const accepted = ecrireMorceau(t);
      return {
        prompt: `Écris la terminaison du verbe dans « ${dit} » (verbe « ${v} »).`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          [r, 'Ça, c’est le radical. On cherche la fin qui change.'],
          [forme(v, p), 'C’est le verbe entier. Écris seulement la fin.'],
          [`${r.slice(-1)}${t}`, 'Tu as pris une lettre du radical en trop.'],
          // Terminaison d'une seule lettre : il n'y a rien à raccourcir.
          ...(t.length > 1 ? [[t.slice(1), 'Il manque une lettre à la terminaison.'] as const] : []),
        ]),
        hint: 'Retire le radical : ce qui reste est la terminaison.',
        steps: [enleverEr(v), `Cache « ${r}- » dans « ${forme(v, p)} » et regarde la fin.`, `Écris : **-${t}**.`],
      };
    }
    case 4: {
      const autres = pickN(rng, ['tu', 'il', 'vous', 'ils'] as const, 2);
      const dits = rng.shuffle(['nous' as const, ...autres]).map((p) => `« ${p} ${forme(v, p)} »`);
      const accepted = ecrireMorceau(r).concat(`${r}-`);
      return {
        prompt: `Écris le radical commun à ${dits.join(', ')}.`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, [
          [v, 'C’est l’infinitif. Le radical n’a pas la fin -er.'],
          [`${r}e`, `Le e n’est pas dans toutes les formes : regarde « nous ${forme(v, 'nous')} ».`],
          ['ons', 'C’est une terminaison : elle change d’une forme à l’autre.'],
          [r.slice(0, -1), 'Il manque une lettre : prends tout le début commun.'],
        ]),
        hint: 'Écris les formes l’une sous l’autre. Quel début est toujours le même ?',
        steps: [
          'Écris les trois formes l’une sous l’autre.',
          'Cherche le début toujours pareil : c’est le radical.',
          `Écris : **${r}-**.`,
        ],
      };
    }
    default: {
      const sujets = pickN(rng, [...SUJETS_GROUPES, ...SANS_JE], 3);
      const lignes = pickN(rng, EMPLOIS_ER, 3).map(([verbe, fin], i) => ({ sujet: at(sujets, i), verbe, fin }));
      const morceaux = lignes.flatMap((l) => [radical(l.verbe), TERMINAISONS_ER[l.sujet.personne]]);
      return {
        prompt: 'Lis le texte. Pour le verbe de chaque ligne, écris le radical, puis la terminaison.',
        figure: document(
          'Verbes à découper',
          lignes.map((l) => phraseDe(l.sujet, l.verbe, l.fin)),
        ),
        answer: {
          kind: 'cloze',
          parts: [
            ...morceaux.map((_, i) =>
              i % 2 === 0 ? `${i === 0 ? '' : '. '}Ligne ${i / 2 + 1}, radical : ` : ', terminaison : ',
            ),
            '.',
          ],
          blanks: morceaux.map((m, i) => ({
            mode: 'text' as const,
            accepted: i % 2 === 0 ? [m, `${m}-`] : ecrireMorceau(m),
          })),
        },
        hint: 'Trouve d’abord le verbe, puis son infinitif.',
        steps: [
          `Retrouve chaque infinitif : ${lignes.map((l) => `« ${l.verbe} »`).join(', ')}.`,
          'Enlève « -er » : tu vois le radical.',
          'Regarde la fin du verbe dans le texte : c’est la terminaison.',
          `Écris : **${lignes.map((l) => `${radical(l.verbe)} + ${TERMINAISONS_ER[l.sujet.personne]}`).join(', ')}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 2. Présent du 1er groupe ─────────────────────────

const etapesEr = (s: Sujet, v: Verbe): Rich[] => [
  enleverEr(v),
  `Ajoute « -${TERMINAISONS_ER[s.personne]} » : c’est la fin avec « ${PRONOMS[s.personne]} ».`,
];

/** Bulle d'association : la fin à chercher pour chaque sujet. */
const finsDe = (sujets: readonly Sujet[], terminaisons: Record<Personne, string>): Rich =>
  `Relie chaque sujet à sa fin : ${sujets.map((s) => `« ${s.texte} », « -${terminaisons[s.personne]} »`).join(' ; ')}.`;

/** Les terminaisons attendues ligne par ligne. */
const finsParLigne = (lignes: readonly Ligne[], terminaisons: Record<Personne, string>): Rich =>
  `Ajoute la bonne fin : ${parLigne(lignes.map((l) => `-${terminaisons[l.sujet.personne]}`))}.`;

const piegesEr = (v: Verbe, p: Personne): [string, string][] => {
  const r = radical(v);
  const why = marqueEr(p);
  return [r, `${r}s`, `${r}ent`].map((f) => [f, why]);
};

function presentErDraft(rng: Rng, level: Level): QuestionDraft {
  const [v, fin] = rng.pick(EMPLOIS_ER);
  switch (level) {
    case 1: {
      const s = rng.pick(SUJETS);
      return qcmForme(rng, { sujet: s, verbe: v, fin }, 3, etapesEr(s, v));
    }
    case 2:
      return associer(rng, v, ['tu', 'il', 'nous', 'vous', 'ils'], (choisis) => [
        enleverEr(v),
        finsDe(choisis, TERMINAISONS_ER),
      ]);
    case 3: {
      const s = rng.pick(SUJETS.filter((x) => x.personne !== 'je'));
      return saisieForme({ sujet: s, verbe: v, fin }, etapesEr(s, v), piegesEr(v, s.personne));
    }
    case 4: {
      // Pièges : sujet à remplacer, ou terminaison qu'on n'entend pas.
      const s = rng.int(0, 1) === 0 ? rng.pick(SUJETS_GROUPES) : sujetDe(rng, MUETTES);
      return saisieForme({ sujet: s, verbe: v, fin }, etapesEr(s, v), piegesEr(v, s.personne));
    }
    default: {
      const lignes = lignesDe(rng, EMPLOIS_ER, 4);
      return texteATrous(lignes, [
        'Enlève « -er » à chaque verbe : tu gardes le radical.',
        finsParLigne(lignes, TERMINAISONS_ER),
      ]);
    }
  }
}

// ───────────────────────── 3. Présent du 2e groupe ─────────────────────────

const gardeIr = (v: Verbe): Rich => `Enlève « -ir » à « ${v} » : garde « ${radical(v)}- ».`;
const etapesIr = (s: Sujet, v: Verbe): Rich[] => [
  gardeIr(v),
  `Ajoute « -${TERMINAISONS_IR[s.personne]} » : c’est la fin avec « ${PRONOMS[s.personne]} ».`,
];

const piegesIr = (v: Verbe, p: Personne): [string, string][] => {
  const r = radical(v);
  const why = marqueIr(p);
  return [`${r}${TERMINAISONS_ER[p]}`, `${r}i${TERMINAISONS_ER[p]}`, `${r}ie`, `${r}is`, `${r}it`].map((f) => [f, why]);
};

const optionsDe = (a: QuestionDraft['answer']): readonly Rich[] => (a.kind === 'choice' ? a.options : []);

function presentIrDraft(rng: Rng, level: Level): QuestionDraft {
  const [v, fin] = rng.pick(EMPLOIS_IR);
  switch (level) {
    case 1: {
      const s = rng.pick(SUJETS);
      return qcmForme(rng, { sujet: s, verbe: v, fin }, 3, etapesIr(s, v));
    }
    case 2: {
      const pasDeuxieme = pickN(rng, IR_AUTRES, 2);
      const er = rng.pick(VERBES_ER);
      const { answer, traps } = choice(rng, v, [
        ...pasDeuxieme.map((x) => ({
          label: x,
          why: `On dit « nous ${forme(x, 'nous')} » : pas de « -iss- ». C’est un verbe du 3e groupe.`,
        })),
        { label: er, why: `« ${er} » finit par -er : c’est le 1er groupe.` },
      ]);
      return {
        prompt: `Choisis le verbe du 2e groupe : ${optionsDe(answer)
          .map((x) => `« ${x} »`)
          .join(', ')}.`,
        answer,
        traps,
        hint: 'Essaie chaque verbe avec « nous ». Entends-tu « -issons » ?',
        steps: [
          'Écarte le verbe en -er : il est du 1er groupe.',
          'Essaie les autres avec « nous » et écoute bien.',
          `Repère « -iss- » dans « nous ${forme(v, 'nous')} ».`,
          `Choisis : **${v}**.`,
        ],
      };
    }
    case 3: {
      const s = rng.pick(SUJETS.filter((x) => 'tu il nous vous'.split(' ').includes(x.personne)));
      return saisieForme({ sujet: s, verbe: v, fin }, etapesIr(s, v), piegesIr(v, s.personne));
    }
    case 4: {
      const s = rng.pick([...SUJETS_GROUPES, ...SUJETS.filter((x) => x.personne === 'ils' || x.personne === 'je')]);
      return saisieForme({ sujet: s, verbe: v, fin }, etapesIr(s, v), piegesIr(v, s.personne));
    }
    default: {
      const lignes = lignesDe(rng, EMPLOIS_IR, 4);
      return texteATrous(lignes, [
        'Enlève « -ir » à chaque verbe : tu gardes le début.',
        finsParLigne(lignes, TERMINAISONS_IR),
      ]);
    }
  }
}

// ───────────────────────── 4. Être et avoir ─────────────────────────

const TABLE = (v: Verbe): Rich => `Relis « ${v} » : ${PERSONNES.map((p) => avecSujet(p, forme(v, p))).join(', ')}.`;
const AUTRE = { être: 'avoir', avoir: 'être' } as const;
/** Bulle d'association : le verbe à retrouver pour les sujets choisis. */
const chercher = (sujets: readonly Sujet[]): Rich =>
  `Cherche dans cette liste la forme pour ${sujets.map((s) => `« ${s.texte} »`).join(', ')}.`;
/** Les formes à retenir, ligne par ligne (verbes appris par cœur). */
const formesParLigne = (lignes: readonly Ligne[]): Rich =>
  `Retiens chaque forme : ${parLigne(lignes.map((l) => `${l.sujet.personne} ${forme(l.verbe, l.sujet.personne)}`))}.`;
const enLigne = (x: PhraseEtreAvoir): Ligne => ({ sujet: x.sujet, verbe: x.verbe, fin: x.fin });

function etreAvoirDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const x = rng.pick(PHRASES_ETRE_AVOIR);
      return qcmForme(rng, enLigne(x), 3, [TABLE(x.verbe)]);
    }
    case 2: {
      const v = rng.pick(['être', 'avoir'] as const);
      return associer(rng, v, ['tu', 'il', 'nous', 'vous', 'ils'], (choisis) => [TABLE(v), chercher(choisis)]);
    }
    case 3: {
      const x = rng.pick(PHRASES_ETRE_AVOIR.filter((y) => y.sujet.personne !== 'je'));
      return saisieForme(enLigne(x), [TABLE(x.verbe)], []);
    }
    case 4: {
      const x = rng.pick(PHRASES_ETRE_AVOIR);
      const autre = AUTRE[x.verbe];
      return saisieForme(
        enLigne(x),
        [`Essaie « être » et « avoir » : seul « ${x.verbe} » donne une phrase correcte.`, TABLE(x.verbe)],
        [[forme(autre, x.sujet.personne), `C’est le verbe « ${autre} ». La phrase demande « ${x.verbe} ».`]],
        `Être ou avoir ? Écris le bon verbe au présent : « ${x.sujet.texte} … ${x.fin}. »`,
      );
    }
    default: {
      const de = (v: Verbe) =>
        pickN(
          rng,
          PHRASES_ETRE_AVOIR.filter((x) => x.verbe === v && x.sujet.personne !== 'je'),
          2,
        );
      const lignes = rng.shuffle([...de('être'), ...de('avoir')]).map(enLigne);
      const q = texteATrous(lignes, [
        'Lis le verbe entre parenthèses : « être » ou « avoir ».',
        formesParLigne(lignes),
      ]);
      return { ...q, prompt: 'Lis le texte. Écris au présent « être » ou « avoir » comme indiqué à chaque ligne.' };
    }
  }
}

// ───────────────────────── 5. Verbes irréguliers fréquents ─────────────────────────

/** Une fin de phrase par verbe : un texte ne répète jamais un verbe. */
const unParVerbe = (rng: Rng): Emploi[] =>
  IRREGULIERS.map((v) => rng.pick(EMPLOIS_IRREGULIERS.filter(([x]) => x === v)));

function irreguliersDraft(rng: Rng, level: Level): QuestionDraft {
  const [v, fin] = rng.pick(EMPLOIS_IRREGULIERS);
  switch (level) {
    case 1: {
      const s = rng.pick(SUJETS);
      return qcmForme(rng, { sujet: s, verbe: v, fin }, 3, [TABLE(v)]);
    }
    case 2: {
      const choisi = rng.pick(IRREGULIERS);
      return associer(rng, choisi, PERSONNES, (choisis) => [TABLE(choisi), chercher(choisis)]);
    }
    case 3: {
      const s = rng.pick(SUJETS.filter((x) => 'tu il nous'.split(' ').includes(x.personne)));
      return saisieForme({ sujet: s, verbe: v, fin }, [TABLE(v)], []);
    }
    case 4: {
      const [piege, p, faux] = rng.pick(PIEGES_IRREGULIERS);
      const suite = rng.pick(EMPLOIS_IRREGULIERS.filter(([x]) => x === piege))[1];
      const s = rng.pick(SUJETS.filter((x) => x.personne === p));
      return saisieForme(
        { sujet: s, verbe: piege, fin: suite },
        [`Méfie-toi : « ${piege} » est irrégulier. Retrouve sa forme par cœur.`, TABLE(piege)],
        [[faux, `« ${faux} » n’existe pas : « ${piege} » est irrégulier.`]],
        `Attention, piège ! Écris « ${piege} » au présent : « ${aTrouer(s, piege, suite)} »`,
      );
    }
    default: {
      const lignes = lignesDe(rng, unParVerbe(rng), 4);
      return texteATrous(lignes, [
        'Pense à chaque verbe irrégulier : tu l’as appris par cœur.',
        formesParLigne(lignes),
      ]);
    }
  }
}

// ───────────────────────── 6. Verbes en -cer, -ger, -yer, -eler, -eter ─────────────────────────

const REGLES_FAMILLES: Record<Famille, string> = {
  cer: 'Mets une cédille (ç) devant le o de « -ons » : le c garde le son « s ».',
  ger: 'Garde un e après le g devant « -ons » : le g garde le son « j ».',
  yer: 'Remplace le y par un i devant une terminaison muette : -e, -es, -ent.',
  double: 'Écris deux fois la consonne l ou t devant une terminaison muette.',
  accent: 'Mets un è (accent grave) dans le radical devant une terminaison muette.',
};

/** Personnes où la variation se voit. */
const personnesQuiChangent = (f: Famille): readonly Personne[] => (f === 'cer' || f === 'ger' ? ['nous'] : MUETTES);
const change = (x: Variation, p: Personne) => personnesQuiChangent(x.famille).includes(p);
const inchange = (p: Personne) => `Garde le radical de l’infinitif : avec « ${PRONOMS[p]} », il ne change pas.`;

const payeAussi = (x: Variation, p: Personne): boolean => x.verbe === 'payer' && change(x, p);

/** Ce qu'il faut observer sur la terminaison avant de décider. */
const observer = (x: Variation, p: Personne): Rich => {
  const t = TERMINAISONS_ER[p];
  if (x.famille === 'cer' || x.famille === 'ger') {
    return change(x, p)
      ? `Regarde la terminaison « -${t} » : elle commence par un o.`
      : `Regarde la terminaison « -${t} » : elle ne commence pas par un o.`;
  }
  return change(x, p)
    ? `Repère la terminaison « -${t} » : elle est muette, on ne l’entend pas.`
    : `Repère la terminaison « -${t} » : on l’entend.`;
};

const etapesVariation = (x: Variation, p: Personne): Rich[] => [
  observer(x, p),
  change(x, p) ? REGLES_FAMILLES[x.famille] : inchange(p),
];

/** Ce qu'on écrit de nouveau dans le radical, en très court. */
const GESTES: Record<Famille, string> = {
  cer: '« ç »',
  ger: 'un e après le g',
  yer: 'un i',
  double: 'une consonne double',
  accent: 'un è',
};

const enumerer = (x: readonly string[], lien: 'et' | 'ou'): string =>
  x.length < 2 ? x.join('') : `${x.slice(0, -1).join(', ')} ${lien} ${x.at(-1)}`;

interface LigneVariation extends Ligne {
  readonly variation: Variation;
}

/** Bulles d'un texte : une par cause de changement (le son devant o, la terminaison muette). */
function reglesTexte(lignes: readonly LigneVariation[]): Rich[] {
  const changees = lignes.flatMap((l, i) =>
    change(l.variation, l.sujet.personne) ? [{ n: String(i + 1), x: l.variation }] : [],
  );
  const bulle = (familles: readonly Famille[], cause: string): string[] => {
    const ici = changees.filter((c) => familles.includes(c.x.famille));
    if (ici.length === 0) return [];
    const numeros = enumerer(
      ici.map((c) => c.n),
      'et',
    );
    const gestes = enumerer([...new Set(ici.map((c) => GESTES[c.x.famille]))], 'ou');
    return [`${ici.length > 1 ? 'Lignes' : 'Ligne'} ${numeros}, ${cause} : utilise ${gestes}.`];
  };
  const bulles = [...bulle(['cer', 'ger'], 'devant le o'), ...bulle(['yer', 'double', 'accent'], 'terminaison muette')];
  // Le cas contraire complète la dernière règle.
  if (changees.length < lignes.length) bulles.push(`${bulles.pop()} Ailleurs, garde le radical.`);
  return bulles;
}

/** Erreurs typiques : le radical de l'infinitif gardé à tort, ou la variation mise là où elle n'a rien à faire. */
function piegesVariation(x: Variation, p: Personne): [string, string][] {
  const t = TERMINAISONS_ER[p];
  const why = change(x, p) ? REGLES_FAMILLES[x.famille] : inchange(p);
  const garde = `${radical(x.verbe)}${t}`;
  const deplace =
    x.famille === 'cer'
      ? `${radical(x.verbe).slice(0, -1)}ç${t}`
      : x.famille === 'ger'
        ? `${radical(x.verbe)}e${t}`
        : `${forme(x.verbe, 'ils').slice(0, -3)}${t}`;
  return [
    [garde, why],
    [deplace, why],
  ];
}

/** L'indice ne parle du o qu'aux verbes en -cer et -ger. */
const indiceVariation = (f: Famille): string =>
  f === 'cer' || f === 'ger'
    ? 'Regarde la terminaison : commence-t-elle par un o ?'
    : 'Dis le verbe à voix basse : entends-tu sa terminaison ?';

function variationsDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
    case 2: {
      const x = rng.pick(VARIATIONS);
      const s = sujetDe(rng, level === 1 ? personnesQuiChangent(x.famille) : PERSONNES);
      const q = qcmForme(
        rng,
        { sujet: s, verbe: x.verbe, fin: x.fin },
        level === 1 ? 3 : 4,
        etapesVariation(x, s.personne),
        piegesVariation(x, s.personne),
      );
      const prompt =
        level === 1 ? `Quelle écriture est juste ? Verbe « ${x.verbe} » : « ${aTrouer(s, x.verbe, x.fin)} »` : q.prompt;
      return { ...q, prompt, hint: indiceVariation(x.famille) };
    }
    case 3:
    case 4: {
      const familles: readonly Famille[] = level === 3 ? ['cer', 'ger', 'yer'] : ['double', 'accent'];
      const x = rng.pick(VARIATIONS.filter((y) => familles.includes(y.famille)));
      const s = sujetDe(rng, level === 3 ? personnesQuiChangent(x.famille) : PERSONNES);
      const q = saisieForme(
        { sujet: s, verbe: x.verbe, fin: x.fin },
        etapesVariation(x, s.personne),
        piegesVariation(x, s.personne),
        level === 4
          ? `Attention au radical ! Écris « ${x.verbe} » au présent : « ${aTrouer(s, x.verbe, x.fin)} »`
          : undefined,
      );
      return { ...q, hint: indiceVariation(x.famille) };
    }
    default: {
      const familles = pickN(rng, ['cer', 'ger', 'yer', 'double', 'accent'] as const, 4);
      // Deux groupes de noms au plus : la bulle qui les remplace reste courte.
      const sujets = [...pickN(rng, SUJETS_GROUPES, 2), ...SANS_JE];
      // Trois lignes où la variation se voit ; la quatrième, au sujet libre, peut être un piège sans variation.
      const tirees = familles.map((f, i) => {
        const x = rng.pick(VARIATIONS.filter((y) => y.famille === f));
        const sujet = rng.pick(i < 3 ? sujets.filter((s) => personnesQuiChangent(f).includes(s.personne)) : sujets);
        return { sujet, verbe: x.verbe, fin: x.fin, variation: x };
      });
      const lignes = rng.shuffle(tirees);
      const paye = lignes.some((l) => payeAussi(l.variation, l.sujet.personne));
      return texteATrous(lignes, reglesTexte(lignes), paye ? ' « paie » ou « paye » sont justes.' : '');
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
  readonly verbes: readonly Verbe[];
  readonly sens: Sens;
  /** 2 quand les énoncés ou les réponses ont changé depuis la première publication. */
  readonly version: 1 | 2;
  readonly generate: Skill['generate'];
}

const skill = (n: Notion): Skill => ({
  id: n.id,
  title: n.title,
  levels: 5,
  version: n.version,
  lesson: {
    memo: n.memo,
    source: programme(n.factId),
    sources: [...new Set([...sourcesPresent([n.factId, ...n.faits], n.verbes), n.sens.source])],
  },
  sens: [n.sens],
  generate: n.generate,
});

const verbesDe = (emplois: readonly Emploi[]) => emplois.map(([v]) => v);

export const FCM1_PRESENT: readonly Skill[] = [
  skill({
    id: 'fcm1-radical-terminaison',
    title: 'Le radical et la terminaison',
    memo: [
      'Un verbe conjugué a deux morceaux : le **radical** et la **terminaison**.',
      'Dans « nous chantons », « chant » garde le sens. « ons » change avec le sujet : tu chantes, vous chantez.',
    ],
    factId: 'radicaux-terminaisons',
    faits: ['radical', 'terminaison', 'marques-personne', 'groupe-1'],
    verbes: VERBES_ER,
    sens: SENS_PRESENT.radical,
    version: 2,
    generate: radicalDraft,
  }),
  skill({
    id: 'fcm1-present-er',
    title: 'Le présent du 1er groupe',
    memo: [
      'Un verbe en -er (sauf aller) est du **premier groupe**.',
      'Au **présent** : je chante, tu chantes, il chante, nous chantons, vous chantez, ils chantent.',
    ],
    factId: 'marques-personne',
    faits: ['groupe-1', 'aller', 'a-memoriser'],
    verbes: VERBES_ER,
    sens: SENS_PRESENT.premierGroupe,
    version: 1,
    generate: presentErDraft,
  }),
  skill({
    id: 'fcm1-present-ir',
    title: 'Le présent du 2e groupe',
    memo: [
      'Finir est du **deuxième groupe** : on dit « nous finissons ». Partir, non : « nous partons ».',
      'Au **présent** : je finis, tu finis, il finit, nous finissons, vous finissez, ils finissent.',
    ],
    factId: 'a-memoriser',
    faits: ['groupe-2', 'partir', 'marques-personne'],
    verbes: [...verbesDe(EMPLOIS_IR), ...IR_AUTRES, ...VERBES_ER],
    sens: SENS_PRESENT.deuxiemeGroupe,
    version: 2,
    generate: presentIrDraft,
  }),
  skill({
    id: 'fcm1-etre-avoir',
    title: 'Être et avoir au présent',
    memo: [
      'Être : je suis, tu es, il est, nous sommes, vous êtes, ils sont.',
      'Avoir : j’ai, tu as, il a, nous avons, vous avez, ils ont. À apprendre par cœur au **présent** !',
    ],
    factId: 'a-memoriser',
    faits: ['etre-avoir', 'plusieurs-radicaux', 'header-etre', 'header-avoir'],
    verbes: ['être', 'avoir'],
    sens: SENS_PRESENT.etreAvoir,
    version: 2,
    generate: etreAvoirDraft,
  }),
  skill({
    id: 'fcm1-present-irreguliers',
    title: 'Faire, aller, dire, venir, pouvoir, voir, vouloir, prendre',
    memo: [
      'Ces verbes très utiles sont **irréguliers** : je vais, nous allons ; je peux, nous pouvons.',
      'Pièges à retenir : vous faites, vous dites, ils font, ils vont, ils prennent.',
    ],
    factId: 'a-memoriser',
    faits: ['aller', 'plusieurs-radicaux', 'header-faire', 'header-aller', 'je-puis'],
    verbes: IRREGULIERS,
    sens: SENS_PRESENT.irreguliers,
    version: 2,
    generate: irreguliersDraft,
  }),
  skill({
    id: 'fcm1-present-variations',
    title: 'Les verbes en -cer, -ger, -yer, -eler, -eter',
    memo: [
      'Nous avançons (avec une **cédille**), nous mangeons (avec un e) : le son ne change pas.',
      'Devant une **terminaison muette** : j’essuie, j’appelle, je jette, j’achète, je lève, je répète.',
    ],
    factId: 'variations-radical',
    faits: ['cedille', 'g-doux', ...new Set(VARIATIONS.map((x) => x.fait))],
    verbes: VARIATIONS.map((x) => x.verbe),
    sens: SENS_PRESENT.variations,
    version: 2,
    generate: variationsDraft,
  }),
];
