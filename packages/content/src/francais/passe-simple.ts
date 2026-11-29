import { choice } from '../build.ts';
import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, Skill } from '../types.ts';
import { appariement, at, document, lowerFirst, pickN, textTraps } from './outils.ts';
import { PERSONNES, SUJETS, SUJETS_GROUPES, avecSujet, type Personne, type Sujet } from './present.donnees.ts';
import { conjugue, type VerbeTemps } from './temps.donnees.ts';
import {
  DEBUTS_RECIT,
  ER_CER,
  ER_GER,
  ER_REGULIERS,
  ER_VARIANTES,
  ETRE_AVOIR,
  FINS_PS,
  HUIT_IRREGULIERS,
  IR_DEUXIEME,
  SENS_PASSE_SIMPLE,
  VERBES_IMPARFAIT,
  VOYELLE_FAUTIVE,
  faitPasseSimple,
  imparfait,
  passeSimple,
  present,
  sourcesPasseSimple,
  type VerbePs,
} from './passe-simple.donnees.ts';

/**
 * Chapitre « Le passé simple » (CM2). Programme de français du cycle 3 (BO du 17 avril 2025),
 * cours moyen deuxième année : « Approfondir sa maîtrise de la conjugaison ».
 */
const programme = (id: string) =>
  `Programme de français du cycle 3 (BO du 17 avril 2025), CM2 — « ${faitPasseSimple(id).citation} »`;

const PRONOMS: Record<Personne, string> = {
  je: 'je',
  tu: 'tu',
  il: 'il ou elle',
  nous: 'nous',
  vous: 'vous',
  ils: 'ils ou elles',
};

// ───────────────────────── Modèles de terminaisons ─────────────────────────

/** Les quatre modèles de terminaisons du passé simple rencontrés dans le chapitre. */
export type Modele = 'a' | 'i' | 'u' | 'in';

export const FINALES: Record<Modele, Record<Personne, string>> = {
  a: { je: 'ai', tu: 'as', il: 'a', nous: 'âmes', vous: 'âtes', ils: 'èrent' },
  i: { je: 'is', tu: 'is', il: 'it', nous: 'îmes', vous: 'îtes', ils: 'irent' },
  u: { je: 'us', tu: 'us', il: 'ut', nous: 'ûmes', vous: 'ûtes', ils: 'urent' },
  in: { je: 'ins', tu: 'ins', il: 'int', nous: 'înmes', vous: 'întes', ils: 'inrent' },
};

export const modele = (v: VerbePs): Modele => {
  if (v === 'aller' || v.endsWith('er')) return 'a';
  if (v === 'venir') return 'in';
  if (['être', 'avoir', 'pouvoir', 'vouloir'].includes(v)) return 'u';
  return 'i';
};

const NOM_MODELE: Record<Modele, string> = {
  a: 'en -a (comme chanter)',
  i: 'en -i (comme finir)',
  u: 'en -u (comme il fut)',
  in: 'en -in (comme il vint)',
};

const regle = (v: VerbePs, p: Personne): string =>
  `Avec « ${PRONOMS[p]} », le passé simple du verbe « ${v} » finit par -${FINALES[modele(v)][p]}.`;

/** Le radical d'une forme du passé simple : ce qui reste quand on enlève la terminaison. */
const radical = (v: VerbePs, p: Personne): string => passeSimple(v, p).slice(0, -FINALES[modele(v)][p].length);

/** Pronom qui remplace un nom (les sujets déjà écrits avec un pronom n'en ont pas besoin). */
const PRONOM_DU_NOM: Readonly<Record<string, string>> = {
  'Mon voisin': 'il',
  'La fille': 'elle',
  'Les enfants': 'ils',
  'Mes copains': 'ils',
};
const pronomDe = (s: Sujet): string | undefined =>
  SUJETS_GROUPES.find((x) => x.texte === s.texte && x.texte.toLowerCase() !== x.pronom)?.pronom ??
  PRONOM_DU_NOM[s.texte];

/** Bulle « trouve le sujet » : un nom ou un groupe de noms se remplace par un pronom. */
const bulleSujet = (s: Sujet): Rich => {
  const trouve = `Trouve le sujet, « ${s.texte} ».`;
  const pronom = pronomDe(s);
  return pronom ? `${trouve} Pense à « ${pronom} ».` : trouve;
};

/** Avec un e après le g ou une cédille, le début écrit n'est pas appelé « radical ». */
const bulleForme = (v: VerbePs, p: Personne): Rich => {
  const fin = FINALES[modele(v)][p];
  return ER_GER.includes(v) || ER_CER.includes(v)
    ? `Pour « ${v} », écris « ${radical(v, p)} », puis ajoute « -${fin} ».`
    : `Ajoute « -${fin} » au radical « ${radical(v, p)} » du verbe « ${v} ».`;
};

const voyelle = /^[aàâeéèêiîoôuûh]/;
/** « Je … » devant une forme qui commence par une voyelle s'écrirait « J’ » : on évite le trou ambigu. */
const sansElision = (v: VerbePs) => (s: Sujet) => s.personne !== 'je' || !voyelle.test(passeSimple(v, 'je'));

const phrase = (s: Sujet, v: VerbePs, verbe: string) => `${avecSujet(s.texte, verbe)} ${FINS_PS[v]}.`;

// ───────────────────────── Erreurs typiques ─────────────────────────

type Piege = readonly [string, string];

const SANS_ACCENT: Record<string, string> = { â: 'a', î: 'i', û: 'u' };

/**
 * Erreurs typiques d'une forme du passé simple : d'abord les plus tentantes (orthographe du radical, accent,
 * -iss-, mauvaise voyelle), puis les autres (présent, imparfait, infinitif, autre personne).
 */
function pieges(v: VerbePs, p: Personne): { forts: Piege[]; autres: Piege[] } {
  const bon = passeSimple(v, p);
  const forts: Piege[] = [];
  const autres: Piege[] = [];
  if (ER_GER.includes(v))
    forts.push(
      p === 'ils'
        ? [bon.replace('gè', 'geè'), 'Devant è, le g se prononce déjà « j » : pas de e.']
        : [bon.replace(/ge([aâ])/, 'g$1'), 'Devant a, garde un e après le g : le son reste « j ».'],
    );
  if (ER_CER.includes(v))
    forts.push(
      p === 'ils'
        ? [bon.replace('cè', 'çè'), 'Devant è, pas de cédille : le c se prononce déjà « s ».']
        : [bon.replace(/ç([aâ])/, 'c$1'), 'Devant a, le c prend une cédille : le son reste « s ».'],
    );
  if (p === 'nous' || p === 'vous')
    forts.push([
      bon.replace(/[âîû]/, (c) => SANS_ACCENT[c] ?? c),
      `Avec « ${p} », le passé simple prend un accent circonflexe : ${bon}.`,
    ]);
  if (IR_DEUXIEME.includes(v) && (p === 'nous' || p === 'vous' || p === 'ils'))
    forts.push([bon.replace(/(îmes|îtes|irent)$/, 'iss$1'), 'Au passé simple, pas de -iss- : le radical reste court.']);
  if (p === 'il' || p === 'ils') {
    const faux = VOYELLE_FAUTIVE[v][p === 'il' ? 0 : 1];
    forts.push([faux, `« ${v} » fait son passé simple ${NOM_MODELE[modele(v)]}. ${regle(v, p)}`]);
  }
  const pr = present(v, p);
  if (pr !== bon) autres.push([pr, `« ${pr} » est au présent : ça se passe maintenant. On demande le passé simple.`]);
  const imp = VERBES_IMPARFAIT.find((x) => x === v);
  if (imp) {
    const f = imparfait(imp, p);
    autres.push([f, `« ${f} » est à l’imparfait : sa marque de temps est -ai- ou -i-. On demande le passé simple.`]);
  } else if (p === 'je' && modele(v) === 'a') {
    autres.push([`${bon}s`, 'Avec « je », le passé simple finit par -ai, sans s. « -ais », c’est l’imparfait.']);
  }
  autres.push([v, 'C’est l’infinitif, le nom du verbe : il faut le conjuguer.']);
  for (const q of PERSONNES) {
    const f = passeSimple(v, q);
    if (f !== bon) autres.push([f, `« ${f} » ne va pas avec ce sujet. ${regle(v, p)}`]);
  }
  return { forts, autres };
}

/** Propositions fausses distinctes (aucune écriture juste, aucun doublon). */
function fausses(bon: string, list: readonly Piege[]) {
  const vues = new Set([bon]);
  return list.filter(([f]) => !vues.has(f) && vues.add(f)).map(([label, why]) => ({ label, why }));
}

/** Trois ou quatre bulles : le sujet, un conseil éventuel, la terminaison, puis la réponse. */
const etapesForme = (v: VerbePs, s: Sujet, bon: string, conseil: readonly Rich[] = []): Rich[] => [
  bulleSujet(s),
  ...conseil,
  bulleForme(v, s.personne),
  `Écris : **${phrase(s, v, bon)}**`,
];

/** QCM : compléter une phrase au passé simple (trois propositions fausses). */
function completer(rng: Rng, v: VerbePs, s: Sujet, hint: string) {
  const bon = passeSimple(v, s.personne);
  const { forts, autres } = pieges(v, s.personne);
  const { answer, traps } = choice(rng, bon, fausses(bon, [...forts, ...rng.shuffle(autres)]).slice(0, 3));
  return {
    prompt: `Complète au passé simple : « ${s.texte} … ${FINS_PS[v]}. » (${v})`,
    answer,
    traps,
    hint,
    steps: etapesForme(v, s, bon),
  } satisfies QuestionDraft;
}

/** Saisie : écrire le verbe au passé simple (seul ou avec son sujet). */
function ecrire(v: VerbePs, s: Sujet, hint: string, conseil: readonly Rich[] = []): QuestionDraft {
  const bon = passeSimple(v, s.personne);
  const accepted = [bon, avecSujet(s.texte, bon)];
  const { forts, autres } = pieges(v, s.personne);
  return {
    prompt: `Écris le verbe « ${v} » au passé simple : « ${s.texte} … ${FINS_PS[v]}. »`,
    answer: { kind: 'text', accepted },
    traps: textTraps(accepted, [...forts, ...autres]),
    hint,
    steps: etapesForme(v, s, bon, conseil),
  };
}

/** QCM à trois phrases très différentes : passé simple, présent ou futur. */
function quellePhrase(rng: Rng, v: VerbePs & VerbeTemps, s: Sujet, hint: string): QuestionDraft {
  const p = s.personne;
  const bon = phrase(s, v, passeSimple(v, p));
  const { answer, traps } = choice(rng, bon, [
    { label: phrase(s, v, present(v, p)), why: 'Cette phrase est au présent : ça se passe maintenant.' },
    { label: phrase(s, v, conjugue('futur', v, p)), why: 'Cette phrase est au futur : ça arrivera plus tard.' },
  ]);
  return {
    prompt: `Quelle phrase est au passé simple ? (verbe « ${v} »)`,
    answer,
    traps,
    hint,
    steps: [
      'Cherche un temps du passé écrit en un seul mot.',
      `Repère la terminaison « -${FINALES[modele(v)][p]} » du verbe « ${v} ».`,
      `Choisis cette phrase : **${bon}**`,
    ],
  };
}

/** QCM à trois formes : passé simple, imparfait ou futur du même verbe. */
function quelleForme(rng: Rng, v: VerbePs & VerbeTemps, s: Sujet, hint: string): QuestionDraft {
  const p = s.personne;
  const bon = passeSimple(v, p);
  const imp = imparfait(v, p);
  const fut = conjugue('futur', v, p);
  const { answer, traps } = choice(rng, bon, [
    {
      label: imp,
      why: `« ${imp} » est à l’imparfait, comme « ${avecSujet(p, imparfait('chanter', p))} ».`,
    },
    { label: fut, why: `« ${fut} » est au futur : ça arrivera plus tard.` },
  ]);
  return {
    prompt: `Quelle forme de « ${v} » est au passé simple ? « ${s.texte} … ${FINS_PS[v]}. »`,
    answer,
    traps,
    hint,
    steps: [
      `Écarte « ${imp} » (imparfait) et « ${fut} » (futur).`,
      bulleForme(v, p),
      `Choisis : **${phrase(s, v, bon)}**`,
    ],
  };
}

/** Les sujets d'un récit, ligne par ligne, chacun ramené à son pronom. */
const sujetsDesLignes = (personnes: readonly Personne[]): Rich =>
  `Trouve chaque sujet : ${personnes.map((p, i) => `ligne ${i + 1}, « ${PRONOMS[p]} »`).join(' ; ')}.`;

/** Texte à trous : un verbe à l'infinitif entre parenthèses par ligne. */
function recit(
  rng: Rng,
  titre: string,
  lignes: readonly { readonly s: Sujet; readonly v: VerbePs }[],
  hint: string,
  conseil: readonly Rich[] = [],
): QuestionDraft {
  const debuts = pickN(rng, DEBUTS_RECIT, lignes.length);
  const bonnes = lignes.map(({ s, v }) => passeSimple(v, s.personne));
  const formes = lignes.map(({ s, v }) => `${radical(v, s.personne)} + -${FINALES[modele(v)][s.personne]}`);
  return {
    prompt: 'Lis le récit. Écris au passé simple le verbe entre parenthèses, ligne par ligne.',
    figure: document(
      titre,
      lignes.map(({ s, v }, i) => `${at(debuts, i)} ${lowerFirst(s.texte)} (${v}) ${FINS_PS[v]}.`),
    ),
    answer: {
      kind: 'cloze',
      parts: [...lignes.map((_, i) => `${i === 0 ? '' : '. '}Ligne ${i + 1} : `), '.'],
      blanks: bonnes.map((b) => ({ mode: 'text' as const, accepted: [b] })),
    },
    hint,
    steps: [
      sujetsDesLignes(lignes.map(({ s }) => s.personne)),
      `Ajoute chaque terminaison : ${formes.join(' ; ')}.`,
      ...conseil,
      `Écris dans l’ordre : **${bonnes.join(', ')}**.`,
    ],
  };
}

/** Sujets du récit : jamais « je » (pas d'élision à deviner), deux groupes nominaux au moins. */
const SANS_JE: readonly Sujet[] = SUJETS.filter((s) => s.personne !== 'je');
const sujetsRecit = (rng: Rng, n: number): Sujet[] =>
  rng.shuffle([...pickN(rng, SUJETS_GROUPES, 2), ...pickN(rng, SANS_JE, n - 2)]);

const imparfaitOk = (v: VerbePs): v is VerbePs & VerbeTemps => VERBES_IMPARFAIT.some((x) => x === v);
const pluriel = (s: Sujet) => s.personne === 'nous' || s.personne === 'vous' || s.personne === 'ils';

// ───────────────────────── 1. Premier groupe ─────────────────────────

const INDICE_1 = 'Trouve le sujet. Quelle terminaison des verbes en -er va avec lui ?';

function premierGroupeDraft(rng: Rng, level: Level): QuestionDraft {
  const regulier = () => rng.pick(ER_REGULIERS);
  switch (level) {
    case 1: {
      const v = rng.pick(ER_REGULIERS.filter(imparfaitOk));
      return quellePhrase(rng, v, rng.pick(SUJETS), 'Cherche un passé écrit en un seul mot.');
    }
    case 2: {
      const v = regulier();
      return completer(rng, v, rng.pick(SUJETS.filter(sansElision(v))), INDICE_1);
    }
    case 3: {
      const v = regulier();
      return ecrire(v, rng.pick(SUJETS.filter(sansElision(v))), INDICE_1);
    }
    case 4: {
      const v = rng.pick(ER_VARIANTES);
      const s = rng.pick([...SUJETS_GROUPES, ...SUJETS.filter(sansElision(v))]);
      const son = ER_GER.includes(v)
        ? 'Garde le son du g. Ajoute un e devant a ou â seulement.'
        : 'Garde le son du c. Ajoute une cédille devant a ou â seulement.';
      return ecrire(v, s, 'Dis le verbe à voix haute : le son du g ou du c reste le même.', [son]);
    }
    default: {
      const verbes = rng.shuffle([...pickN(rng, ER_REGULIERS, 2), ...pickN(rng, ER_VARIANTES, 2)]);
      const sujets = sujetsRecit(rng, 4);
      return recit(
        rng,
        'Journal de la colonie',
        verbes.map((v, i) => ({ v, s: at(sujets, i) })),
        'Sur chaque ligne, trouve le sujet, puis la terminaison. Attention au g et au c !',
        ['Vérifie que le g et le c gardent le même son.'],
      );
    }
  }
}

// ───────────────────────── 2. Deuxième groupe ─────────────────────────

const INDICE_2 = 'Trouve le sujet, puis sa terminaison. N’ajoute pas -iss-.';

function deuxiemeGroupeDraft(rng: Rng, level: Level): QuestionDraft {
  const plurielsPronoms = SUJETS.filter(pluriel);
  switch (level) {
    case 1: {
      const v = rng.pick(IR_DEUXIEME.filter(imparfaitOk));
      return quellePhrase(
        rng,
        v,
        rng.pick(plurielsPronoms),
        'Écarte la forme avec -iss- (présent). Écarte aussi celle qui parle de plus tard.',
      );
    }
    case 2: {
      const v = rng.pick(IR_DEUXIEME);
      return completer(rng, v, rng.pick(plurielsPronoms.filter(sansElision(v))), INDICE_2);
    }
    case 3: {
      const v = rng.pick(IR_DEUXIEME);
      return ecrire(v, rng.pick(SUJETS.filter(sansElision(v))), INDICE_2);
    }
    case 4: {
      const v = rng.pick(IR_DEUXIEME);
      return ecrire(
        v,
        rng.pick(SUJETS_GROUPES),
        'Remplace le sujet par un pronom. Avec nous et vous, pense à l’accent !',
      );
    }
    default: {
      const verbes = rng.shuffle([...pickN(rng, IR_DEUXIEME, 2), ...pickN(rng, ER_REGULIERS, 2)]);
      const sujets = sujetsRecit(rng, 4);
      return recit(
        rng,
        'La grande course',
        verbes.map((v, i) => ({ v, s: at(sujets, i) })),
        'Regarde d’abord l’infinitif : -er ou -ir ? Les terminaisons changent.',
      );
    }
  }
}

// ───────────────────────── 3. Être et avoir ─────────────────────────

const INDICE_3 = 'Pense aux terminaisons avec un u. Laquelle va avec ce sujet ?';

function etreAvoirDraft(rng: Rng, level: Level): QuestionDraft {
  const v = rng.pick(ETRE_AVOIR) as VerbePs & VerbeTemps;
  switch (level) {
    case 1:
      return quelleForme(
        rng,
        v,
        rng.pick(SANS_JE),
        'Écarte la forme de l’imparfait. Écarte aussi celle qui parle de plus tard.',
      );
    case 2:
      return completer(rng, v, rng.pick(SUJETS.filter(sansElision(v))), INDICE_3);
    case 3:
      return ecrire(v, rng.pick(SUJETS.filter(sansElision(v))), INDICE_3);
    case 4: {
      // « je » et « tu » ont la même forme : un seul des deux. Pas de « Je » devant « eus » (on écrit « J’eus »).
      const premier: Personne = v === 'avoir' ? 'tu' : rng.pick(['je', 'tu'] as const);
      const personnes: Personne[] = [premier, 'il', 'nous', 'vous', 'ils'];
      const sujets = personnes.map((p) => rng.pick([...SUJETS, ...SUJETS_GROUPES].filter((s) => s.personne === p)));
      const formes = personnes.map((p) => passeSimple(v, p));
      const { right, pairs } = appariement(rng, formes);
      return {
        prompt: `Associe chaque sujet (${sujets.map((s) => s.texte).join(', ')}) à sa forme de « ${v} » au passé simple.`,
        answer: { kind: 'match', left: sujets.map((s) => s.texte), right, pairs },
        hint: 'Commence par « nous » et « vous » : ils ont un accent circonflexe.',
        steps: [
          `Prends le radical « ${radical(v, 'il')} » du verbe « ${v} ». Remplace chaque groupe de noms par un pronom.`,
          `Ajoute la terminaison : ${personnes.map((p) => `${PRONOMS[p]}, -${FINALES.u[p]}`).join(' ; ')}.`,
          `Associe ainsi : **${sujets.map((s, i) => `${s.texte} ${at(formes, i)}`).join(' ; ')}**.`,
        ],
      };
    }
    default: {
      const sujets = sujetsRecit(rng, 4);
      const verbes = rng.shuffle<VerbePs>(['être', 'être', 'avoir', 'avoir']);
      return recit(
        rng,
        'Une nuit dans la tempête',
        verbes.map((x, i) => ({ v: x, s: at(sujets, i) })),
        'Être ou avoir ? Lis l’infinitif. Puis trouve le sujet.',
      );
    }
  }
}

// ───────────────────────── 4. Les huit verbes irréguliers ─────────────────────────

const INDICE_4 = 'Ce verbe change souvent de radical. Pense à la forme avec « il » : -a, -it, -ut ou -int ?';

function irreguliersDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const v = rng.pick(HUIT_IRREGULIERS) as VerbePs & VerbeTemps;
      const s = rng.pick(SANS_JE.filter((x) => x.personne === 'il' || x.personne === 'ils'));
      return quelleForme(rng, v, s, 'Le passé simple ne finit pas comme l’imparfait (-ais, -ait, -aient).');
    }
    case 2: {
      const verbes = pickN(rng, HUIT_IRREGULIERS, 3);
      const formes = verbes.map((v) => `il ${passeSimple(v, 'il')}`);
      const { right, pairs } = appariement(rng, formes);
      return {
        prompt: `Associe chaque verbe (${verbes.join(', ')}) à sa forme au passé simple avec « il ».`,
        answer: { kind: 'match', left: verbes, right, pairs },
        hint: 'Cherche le verbe dont tu es le plus sûr, puis élimine.',
        steps: [
          'Commence par le verbe que tu connais le mieux.',
          `Compare les terminaisons : ${verbes.map((v) => `${v}, -${FINALES[modele(v)].il}`).join(' ; ')}.`,
          `Associe ainsi : **${verbes.map((v, i) => `${v} → ${at(formes, i)}`).join(' ; ')}**.`,
        ],
      };
    }
    case 3: {
      const v = rng.pick(HUIT_IRREGULIERS);
      const s = rng.pick(SUJETS.filter((x) => !pluriel(x) || x.personne === 'ils').filter(sansElision(v)));
      return ecrire(v, s, INDICE_4);
    }
    case 4: {
      const v = rng.pick(HUIT_IRREGULIERS);
      const s = rng.pick([...SUJETS, ...SUJETS_GROUPES].filter((x) => x.personne === 'nous' || x.personne === 'vous'));
      return ecrire(v, s, 'Trouve le radical du passé simple, puis la terminaison. N’oublie pas l’accent !', [
        'Pense à l’accent circonflexe, obligatoire avec nous et vous.',
      ]);
    }
    default: {
      const verbes = rng.shuffle([...pickN(rng, HUIT_IRREGULIERS, 3), rng.pick(ETRE_AVOIR)]);
      const sujets = sujetsRecit(rng, 4);
      return recit(
        rng,
        'Le voyage du capitaine',
        verbes.map((v, i) => ({ v, s: at(sujets, i) })),
        'Ces verbes changent souvent de radical. Trouve chaque sujet, puis la terminaison.',
      );
    }
  }
}

// ───────────────────────── 5. Passé simple ou imparfait ─────────────────────────

type Temps = 'passé simple' | 'imparfait';
const TEMPS: readonly Temps[] = ['passé simple', 'imparfait'];
const AU: Record<Temps, string> = { 'passé simple': 'au passé simple', imparfait: 'à l’imparfait' };
const autre = (t: Temps): Temps => (t === 'imparfait' ? 'passé simple' : 'imparfait');

/** Verbes dont le passé simple ne se confond pas avec le présent à cette personne (« il finit », « il dit »). */
const clair = (v: VerbePs, p: Personne) => passeSimple(v, p) !== present(v, p);

const formeAu = (t: Temps, v: VerbePs & VerbeTemps, p: Personne) =>
  t === 'imparfait' ? imparfait(v, p) : passeSimple(v, p);

const FINS_IMPARFAIT = '-ais, -ais, -ait, -ions, -iez, -aient';
const FINALES_IMPARFAIT: Record<Personne, string> = {
  je: 'ais',
  tu: 'ais',
  il: 'ait',
  nous: 'ions',
  vous: 'iez',
  ils: 'aient',
};

const pourquoiTemps = (t: Temps, f: string) =>
  t === 'imparfait'
    ? `« ${f} » finit comme l’imparfait (${FINS_IMPARFAIT}) : c’est l’imparfait.`
    : `« ${f} » ne finit pas comme l’imparfait (${FINS_IMPARFAIT}) : entre les deux temps, c’est le passé simple.`;

/** « radical + terminaison » d'une forme, au temps demandé. */
const decoupe = (t: Temps, v: VerbePs & VerbeTemps, p: Personne) => {
  const fin = t === 'imparfait' ? FINALES_IMPARFAIT[p] : FINALES[modele(v)][p];
  return { fin, base: formeAu(t, v, p).slice(0, -fin.length) };
};

const REGULIERS_5 = [...ER_REGULIERS, ...IR_DEUXIEME].filter(imparfaitOk);
const DIFFICILES_5 = [...ETRE_AVOIR, ...HUIT_IRREGULIERS].filter(imparfaitOk);

function transformer(rng: Rng, verbes: readonly (VerbePs & VerbeTemps)[], sujets: readonly Sujet[]): QuestionDraft {
  const v = rng.pick(verbes);
  const s = rng.pick(sujets.filter((x) => clair(v, x.personne)));
  const p = s.personne;
  const t = rng.pick(TEMPS);
  const depart = formeAu(autre(t), v, p);
  const bon = formeAu(t, v, p);
  const accepted = [bon, avecSujet(s.texte, bon)];
  const voisines = PERSONNES.filter((q) => formeAu(t, v, q) !== bon).map((q): Piege => [
    formeAu(t, v, q),
    `« ${formeAu(t, v, q)} » est bien ${AU[t]}, mais ne va pas avec ce sujet.`,
  ]);
  return {
    prompt: `Écris le verbe « ${v} » ${AU[t]} : « ${phrase(s, v, depart)} »`,
    answer: { kind: 'text', accepted },
    traps: textTraps(accepted, [
      [depart, `C’est la phrase de départ, ${AU[autre(t)]}. Il faut changer de temps.`],
      [
        present(v, p),
        `« ${present(v, p)} » est au présent. On demande ${t === 'imparfait' ? 'l’imparfait' : 'le passé simple'}.`,
      ],
      ...voisines,
    ]),
    hint:
      t === 'imparfait'
        ? `Les terminaisons de l’imparfait : ${FINS_IMPARFAIT}. Choisis la tienne.`
        : 'Pense à la forme avec « il » au passé simple : -a, -it, -ut ou -int ?',
    steps: [
      `Lis le temps demandé : ${t}. ${
        pronomDe(s) ? `Pour « ${s.texte} », pense à « ${pronomDe(s)} ».` : `Trouve le sujet, « ${s.texte} ».`
      }`,
      `Ajoute « -${decoupe(t, v, p).fin} » au radical « ${decoupe(t, v, p).base} » du verbe « ${v} ».`,
      `Écris : **${phrase(s, v, bon)}**`,
    ],
  };
}

/** Une ligne de récit du niveau 5 : le verbe à l'infinitif et le temps demandé sont donnés entre parenthèses. */
export interface LigneRecit {
  readonly avant: string;
  readonly p: Personne;
  readonly v: VerbePs & VerbeTemps;
  readonly t: Temps;
  readonly apres: string;
}

/** Petits récits suivis (phrases écrites pour l'exercice) : l'imparfait pose le décor, le passé simple raconte. */
export const RECITS_5: readonly { readonly titre: string; readonly lignes: readonly LigneRecit[] }[] = [
  {
    titre: 'Le trésor du vieux moulin',
    lignes: [
      { avant: 'Au bord de la rivière, il y', p: 'il', v: 'avoir', t: 'imparfait', apres: 'un vieux moulin.' },
      { avant: 'Les enfants du village', p: 'ils', v: 'aimer', t: 'imparfait', apres: 'jouer près du moulin.' },
      { avant: 'Un matin, Léa', p: 'il', v: 'voir', t: 'passé simple', apres: 'une lumière sous la roue.' },
      { avant: 'Les amis de Léa', p: 'ils', v: 'venir', t: 'passé simple', apres: 'aussitôt.' },
      {
        avant: 'Ensemble, les enfants',
        p: 'ils',
        v: 'trouver',
        t: 'passé simple',
        apres: 'un coffre plein de pièces.',
      },
      { avant: 'Le soir, les habitants', p: 'ils', v: 'applaudir', t: 'passé simple', apres: 'les enfants.' },
    ],
  },
  {
    titre: 'La nuit de l’orage',
    lignes: [
      { avant: 'Ce soir-là, il', p: 'il', v: 'faire', t: 'imparfait', apres: 'très froid.' },
      { avant: 'Dans la cabane, deux amis', p: 'ils', v: 'dessiner', t: 'imparfait', apres: 'près du feu.' },
      { avant: 'Tom et Inès', p: 'ils', v: 'être', t: 'imparfait', apres: 'bien au chaud.' },
      { avant: 'Soudain, un chat trempé', p: 'il', v: 'sauter', t: 'passé simple', apres: 'par la fenêtre.' },
      { avant: 'Tom', p: 'il', v: 'prendre', t: 'passé simple', apres: 'une couverture.' },
      { avant: 'Les enfants', p: 'ils', v: 'remplir', t: 'passé simple', apres: 'un bol de lait pour un petit chat.' },
    ],
  },
  {
    titre: 'La fête du village',
    lignes: [
      { avant: 'Ce samedi-là, la place', p: 'il', v: 'être', t: 'imparfait', apres: 'pleine de monde.' },
      { avant: 'Des musiciens', p: 'ils', v: 'jouer', t: 'imparfait', apres: 'sous les arbres.' },
      { avant: 'Nous', p: 'nous', v: 'vouloir', t: 'imparfait', apres: 'voir le magicien.' },
      { avant: 'Tout à coup, le magicien', p: 'il', v: 'faire', t: 'passé simple', apres: 'disparaître un lapin.' },
      { avant: 'Nous', p: 'nous', v: 'applaudir', t: 'passé simple', apres: 'très fort.' },
      { avant: 'Puis nous', p: 'nous', v: 'aller', t: 'passé simple', apres: 'manger une crêpe.' },
    ],
  },
];

export const formeLigne = (l: LigneRecit): string => formeAu(l.t, l.v, l.p);

const estRegulier = (l: LigneRecit) => REGULIERS_5.includes(l.v);

/** Les choix de 4 lignes (dans l'ordre du récit) : les deux temps, un verbe régulier et un irrégulier au moins. */
const choixLignes = (lignes: readonly LigneRecit[]): LigneRecit[][] => {
  const choix: LigneRecit[][] = [];
  for (let sans1 = 0; sans1 < lignes.length; sans1++)
    for (let sans2 = sans1 + 1; sans2 < lignes.length; sans2++) {
      const garde = lignes.filter((_, i) => i !== sans1 && i !== sans2);
      const temps = new Set(garde.map((l) => l.t));
      if (temps.size === 2 && garde.some(estRegulier) && !garde.every(estRegulier)) choix.push(garde);
    }
  return choix;
};

function passeSimpleImparfaitDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const v = rng.pick(ER_REGULIERS.filter(imparfaitOk));
      const s = rng.pick(SANS_JE);
      const t = rng.pick(TEMPS);
      const f = formeAu(t, v, s.personne);
      const fut = conjugue('futur', v, s.personne);
      // Toujours le même ordre de propositions : passé simple, imparfait, futur.
      const options = [...TEMPS, 'futur'];
      const correct = options.indexOf(t);
      return {
        prompt: `« ${phrase(s, v, f)} » À quel temps est le verbe ?`,
        answer: { kind: 'choice', options, correct },
        traps: [
          { option: options.indexOf(autre(t)), why: pourquoiTemps(t, f) },
          { option: 2, why: `Au futur, on écrirait « ${fut} ». Ici, ça s’est passé avant.` },
        ],
        hint: 'Regarde la fin du verbe : finit-elle comme l’imparfait ?',
        steps: [
          `Regarde la fin du verbe « ${f} ».`,
          t === 'imparfait'
            ? `Repère « -${FINALES_IMPARFAIT[s.personne]} », une terminaison de l’imparfait.`
            : `Compare avec ${FINS_IMPARFAIT}. Remarque qu’elle est différente.`,
          'Écarte le futur : l’action n’est pas pour plus tard.',
          `Choisis : **${t}**.`,
        ],
      };
    }
    case 2: {
      const v = rng.pick(REGULIERS_5);
      const t = rng.pick(TEMPS);
      const personnes = rng.shuffle(PERSONNES.filter((p) => clair(v, p)));
      const [pBon, ...pAutres] = personnes;
      if (!pBon) throw new Error(`aucune personne pour ${v}`);
      const s = (p: Personne) =>
        at(
          SUJETS.filter((x) => x.personne === p),
          0,
        );
      const bon = avecSujet(s(pBon).texte, formeAu(t, v, pBon));
      // Le passé simple et l'imparfait à la même personne (je chantai / je chantais), puis deux autres personnes.
      const faux = [pBon, ...pAutres.slice(0, 2)].map((p) => avecSujet(s(p).texte, formeAu(autre(t), v, p)));
      const { answer, traps } = choice(
        rng,
        bon,
        faux.map((label) => ({ label, why: pourquoiTemps(autre(t), label) })),
      );
      return {
        prompt: `Une seule de ces formes est ${AU[t]}. Laquelle ?`,
        answer,
        traps,
        hint: 'Compare les fins des verbes : une seule lettre peut tout changer.',
        steps: [
          'Compare la fin de chaque forme.',
          t === 'imparfait'
            ? `Cherche une terminaison de l’imparfait : ${FINS_IMPARFAIT}.`
            : `Écarte les terminaisons de l’imparfait : ${FINS_IMPARFAIT}.`,
          `Choisis la forme ${AU[t]} : **${bon}**.`,
        ],
      };
    }
    case 3:
      return transformer(rng, REGULIERS_5, SUJETS);
    case 4:
      return transformer(rng, DIFFICILES_5, [...SUJETS, ...SUJETS_GROUPES]);
    default: {
      const recit5 = rng.pick(RECITS_5);
      const lignes = rng.pick(choixLignes(recit5.lignes));
      const bonnes = lignes.map(formeLigne);
      return {
        prompt: 'Lis le récit. Écris chaque verbe au temps demandé entre parenthèses, ligne par ligne.',
        figure: document(
          recit5.titre,
          lignes.map((l) => `${l.avant} (${l.v}, ${l.t}) ${l.apres}`),
        ),
        answer: {
          kind: 'cloze',
          parts: [...lignes.map((_, i) => `${i === 0 ? '' : '. '}Ligne ${i + 1} : `), '.'],
          blanks: bonnes.map((b) => ({ mode: 'text' as const, accepted: [b] })),
        },
        hint: 'Imparfait : -ais, -ait, -ions, -iez, -aient. Passé simple : une autre terminaison.',
        steps: [
          sujetsDesLignes(lignes.map((l) => l.p)),
          `Lis le temps demandé, puis ajoute la terminaison : ${lignes
            .map((l) => `${decoupe(l.t, l.v, l.p).base} + -${decoupe(l.t, l.v, l.p).fin}`)
            .join(' ; ')}.`,
          `Écris dans l’ordre : **${bonnes.join(', ')}**.`,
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
  readonly verbes: readonly VerbePs[];
  readonly generate: Skill['generate'];
  readonly sens: Sens;
  /** Augmente seulement quand un énoncé ou une réponse change. */
  readonly version?: number;
}

const skill = (n: Notion): Skill => ({
  id: n.id,
  title: n.title,
  levels: 5,
  version: n.version ?? 1,
  sens: [n.sens],
  lesson: {
    memo: n.memo,
    source: programme(n.factId),
    sources: sourcesPasseSimple([n.factId, ...n.faits, ...n.verbes.map((v) => `passe-simple-${v}`)], n.verbes),
  },
  generate: n.generate,
});

export const FCM2_PASSE_SIMPLE: readonly Skill[] = [
  skill({
    id: 'fcm2-passe-simple-1er-groupe',
    title: 'Le passé simple du 1er groupe',
    memo: [
      'Le **passé simple** raconte au passé en un seul mot, souvent dans les **récits**.',
      'Verbes en -er : après « chant », ajoute -ai, -as, -a, -âmes, -âtes ou -èrent.',
      'Devant a ou â, garde le son : écris « ge » ou « ç ».',
    ],
    sens: SENS_PASSE_SIMPLE.premierGroupe,
    factId: 'ps-a-memoriser',
    faits: ['ps-temps-simples', 'ps-chantai', 'ps-groupe-1', 'ps-recit', 'ps-cedille', 'ps-g-doux', 'ps-marques'],
    verbes: [...ER_REGULIERS, ...ER_VARIANTES],
    generate: premierGroupeDraft,
  }),
  skill({
    id: 'fcm2-passe-simple-2e-groupe',
    title: 'Le passé simple du 2e groupe',
    memo: [
      'Au **passé simple**, les verbes comme finir prennent : -is, -is, -it, -îmes, -îtes, -irent.',
      'N’ajoute pas -iss- : on le trouve au présent et à l’imparfait.',
      'Avec je, tu, il, la forme ressemble au **présent** : lis bien le récit.',
    ],
    sens: SENS_PASSE_SIMPLE.deuxiemeGroupe,
    factId: 'ps-a-memoriser',
    faits: ['ps-groupe-2', 'ps-parlai-sortis', 'ps-groupe-1'],
    verbes: [...IR_DEUXIEME, ...ER_REGULIERS],
    generate: deuxiemeGroupeDraft,
  }),
  skill({
    id: 'fcm2-passe-simple-etre-avoir',
    title: 'Être et avoir au passé simple',
    memo: [
      'Au passé simple, le radical d’être est « f », celui d’avoir « e ».',
      'Ajoute à ce radical : -us, -us, -ut, -ûmes, -ûtes ou -urent.',
      'Avec nous et vous, pose un **accent circonflexe** sur le u.',
    ],
    sens: SENS_PASSE_SIMPLE.etreAvoir,
    factId: 'ps-a-memoriser',
    faits: ['ps-plusieurs-radicaux', 'ps-temps-simples'],
    verbes: ETRE_AVOIR,
    generate: etreAvoirDraft,
  }),
  skill({
    id: 'fcm2-passe-simple-irreguliers',
    title: 'Les 8 verbes irréguliers au passé simple',
    memo: [
      'Apprends huit **verbes irréguliers** : faire, aller, dire, venir, pouvoir, voir, vouloir, prendre.',
      'Avec « il » : -a pour aller, -int pour venir, -ut pour pouvoir et vouloir.',
      'Les autres prennent -it ; garde la même voyelle, sauf pour aller.',
    ],
    sens: SENS_PASSE_SIMPLE.irreguliers,
    factId: 'ps-a-memoriser',
    faits: ['ps-aller', 'ps-plusieurs-radicaux'],
    verbes: [...HUIT_IRREGULIERS, ...ETRE_AVOIR],
    generate: irreguliersDraft,
  }),
  skill({
    id: 'fcm2-passe-simple-ou-imparfait',
    title: 'Passé simple ou imparfait ?',
    memo: [
      'Les terminaisons -ais, -ais, -ait, -ions, -iez, -aient montrent l’**imparfait**.',
      'Entre ces deux temps, une autre terminaison montre le **passé simple**.',
      'Compare : je chantai est au passé simple, je chantais à l’imparfait.',
    ],
    sens: SENS_PASSE_SIMPLE.ouImparfait,
    version: 2,
    factId: 'ps-marques',
    faits: ['ps-indicatif-passe', 'ps-chantai', 'ps-imparfait-chantais', 'ps-marque-ai', 'ps-radicaux', 'ps-recit'],
    verbes: [...ER_REGULIERS, ...IR_DEUXIEME, ...ETRE_AVOIR, ...HUIT_IRREGULIERS].filter(imparfaitOk),
    generate: passeSimpleImparfaitDraft,
  }),
];
