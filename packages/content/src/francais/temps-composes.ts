import { choice } from '../build.ts';
import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, Skill } from '../types.ts';
import { appariement, at, avecOuSansPoint, document, lowerFirst, pickN, textTraps } from './outils.ts';
import { VOYELLE_FAUTIVE } from './passe-simple.donnees.ts';
import {
  PERSONNES,
  PIEGES_IRREGULIERS,
  SUJETS,
  SUJETS_GROUPES,
  avecSujet,
  forme,
  formes,
  type Personne,
  type Sujet,
  type Verbe,
} from './present.donnees.ts';
import {
  FINS,
  FUTURS_FAUTIFS,
  IRREGULIERS_CITES,
  PARTICIPES_FAUTIFS,
  REGULIERS,
  REGULIERS_IR,
  SUJETS_ACCORDES,
  auxiliaireDe,
  conjugue,
  neDevant,
  participe,
  participeAccorde,
  type Negation,
  type SujetAccorde,
  type VerbeTemps,
} from './temps.donnees.ts';
import {
  COMPOSES,
  FAIT_FAMILLE,
  FAMILLE_1,
  FINS_1,
  FORMES_A_RATTACHER,
  HUIT_3,
  SENS_TEMPS_COMPOSES,
  TEMPS_3,
  VERBES_1,
  VERBES_3,
  auxiliaireAu,
  composeAu,
  conjugue1,
  conjugue3,
  faitTempsComposes,
  sansJe,
  sourcesTempsComposes,
  type Compose,
  type Famille1,
  type Temps1,
  type Temps3,
  type Verbe1,
  type Verbe3,
} from './temps-composes.donnees.ts';

/**
 * Chapitre « Les temps composés » (CM2). Programme de français du cycle 3 (BO du 17 avril 2025),
 * cours moyen deuxième année : « Approfondir sa maîtrise de la conjugaison ».
 */
const programme = (id: string) =>
  `Programme de français du cycle 3 (BO du 17 avril 2025), CM2 — « ${faitTempsComposes(id).citation} »`;

const PRONOMS: Record<Personne, string> = {
  je: 'je',
  tu: 'tu',
  il: 'il ou elle',
  nous: 'nous',
  vous: 'vous',
  ils: 'ils ou elles',
};

type Piege = readonly [string, string];

/** Propositions fausses distinctes (aucune écriture juste, aucun doublon). */
function fausses(bon: string, list: readonly Piege[]) {
  const vues = new Set([bon]);
  return list.filter(([f]) => !vues.has(f) && vues.add(f)).map(([label, why]) => ({ label, why }));
}

const SANS_JE: readonly Sujet[] = sansJe(SUJETS);
const TOUS_SANS_JE: readonly Sujet[] = [...SANS_JE, ...SUJETS_GROUPES];

/** Verbes conjugués avec « être » : un sujet au genre connu, pour accorder le participe passé. */
const sujetPour = (rng: Rng, v: VerbeTemps, liste: readonly SujetAccorde[]): SujetAccorde =>
  auxiliaireDe(v) === 'être' ? rng.pick(SUJETS_ACCORDES) : rng.pick(liste);

const phrase = (s: Sujet, v: VerbeTemps, gv: string) => `${avecSujet(s.texte, gv)} ${FINS[v]}.`;

/** Pronom qui remplace un sujet écrit avec un nom (les groupes ont déjà le leur). */
const PRONOM_DU_NOM: Readonly<Record<string, string>> = {
  'Mon voisin': 'il',
  'La fille': 'elle',
  'Les enfants': 'ils',
  'Mes copains': 'ils',
  'Les garçons': 'ils',
  'Mes copines': 'elles',
};
const pronomDe = (s: Sujet): string | undefined =>
  SUJETS_GROUPES.find((x) => x.texte === s.texte && x.texte.toLowerCase() !== x.pronom)?.pronom ??
  PRONOM_DU_NOM[s.texte];

/** Bulle « trouve le sujet » : un nom ou un groupe de noms se remplace par un pronom. */
const bulleSujet = (s: Sujet): Rich => {
  const trouve = `Trouve le sujet « ${s.texte} ».`;
  const pronom = pronomDe(s);
  return pronom ? `${trouve} Pense à « ${pronom} ».` : trouve;
};

/** Un sujet en début de ligne d'un récit, après un complément de temps. */
const sujetsRecit = (rng: Rng, n: number): Sujet[] =>
  rng.shuffle([...pickN(rng, SUJETS_GROUPES, 2), ...pickN(rng, SANS_JE, n - 2)]);

/** Les explications des quatre lignes tiennent en deux bulles. */
const parDeux = (lignes: readonly string[]): Rich[] => [lignes.slice(0, 2).join(' '), lignes.slice(2).join(' ')];

/** Texte à trous : une ligne de document par trou, une seule écriture attendue. */
function texteATrous(
  prompt: string,
  titre: string,
  lignes: readonly { readonly texte: string; readonly attendu: string; readonly pourquoi: string }[],
  hint: string,
  methode: Rich,
): QuestionDraft {
  return {
    prompt,
    figure: document(
      titre,
      lignes.map((l) => l.texte),
    ),
    answer: {
      kind: 'cloze',
      parts: [...lignes.map((_, i) => `${i === 0 ? '' : '. '}Ligne ${i + 1} : `), '.'],
      blanks: lignes.map((l) => ({ mode: 'text' as const, accepted: [l.attendu] })),
    },
    hint,
    steps: [
      methode,
      ...parDeux(lignes.map((l, i) => `Ligne ${i + 1}, ${l.pourquoi}`)),
      `Relis tes réponses : **${lignes.map((l) => l.attendu).join(' ; ')}**.`,
    ],
  };
}

// ───────────────────────── Temps composés : explications et pièges ─────────────────────────

const AU_AU: Record<Compose, string> = { 'passé composé': 'au présent', 'plus-que-parfait': 'à l’imparfait' };
const autreCompose = (t: Compose): Compose => (t === 'passé composé' ? 'plus-que-parfait' : 'passé composé');

/** Ce qu'on écrit sur une ligne de récit, avec l'accord expliqué quand il y en a un. */
const ligneCompose = (t: Compose, v: VerbeTemps, s: SujetAccorde, attendu: string): string => {
  const accord = participeAccorde(v, s) === participe(v) ? '' : `, accorde avec « ${s.texte} »`;
  return `écris « ${attendu} » : « ${auxiliaireDe(v)} » ${AU_AU[t]}${accord}.`;
};

const bulleAuxiliaire = (t: Compose, v: VerbeTemps, p: Personne): Rich =>
  `Mets « ${auxiliaireDe(v)} » ${AU_AU[t]} : « ${auxiliaireAu(t, v, p)} ».`;

/** Comment se forme le verbe : le sujet, l'auxiliaire au bon temps, puis le participe passé. */
const etapesCompose = (t: Compose, v: VerbeTemps, s: SujetAccorde): Rich[] => {
  const part = participeAccorde(v, s);
  return [
    bulleSujet(s),
    bulleAuxiliaire(t, v, s.personne),
    part === participe(v)
      ? `Ajoute le participe passé de « ${v} » : « ${part} ».`
      : `Ajoute « ${participe(v)} ». Avec « être », accorde-le : « ${part} ».`,
  ];
};

/** Erreurs typiques d'un verbe à un temps composé : d'abord les plus tentantes, puis les autres personnes. */
function piegesCompose(t: Compose, v: VerbeTemps, s: SujetAccorde): { forts: Piege[]; autres: Piege[] } {
  const p = s.personne;
  const aux = auxiliaireAu(t, v, p);
  const part = participeAccorde(v, s);
  const bon = `${aux} ${part}`;
  const autre = composeAu(autreCompose(t), v, s);
  const forts: Piege[] = [
    [
      autre,
      `« ${autre} » est au ${autreCompose(t)} : l’auxiliaire est ${AU_AU[autreCompose(t)]}. Au ${t}, il est ${AU_AU[t]}.`,
    ],
  ];
  if (auxiliaireDe(v) === 'être') {
    const avoir = auxiliaireAu(t, 'avoir', p);
    forts.push([`${avoir} ${participe(v)}`, `« ${v} » se conjugue avec l’auxiliaire « être » : ${bon}.`]);
    if (part !== participe(v))
      forts.push([`${aux} ${participe(v)}`, `Avec « être », le participe passé s’accorde avec le sujet : ${part}.`]);
  }
  if (v.endsWith('er'))
    forts.push([`${aux} ${v}`, `Après l’auxiliaire, on écrit le participe passé (${part}), pas l’infinitif.`]);
  const fautif = PARTICIPES_FAUTIFS[v]?.[0];
  if (fautif) forts.push([`${aux} ${fautif}`, `Le participe passé de « ${v} » est « ${participe(v)} ».`]);
  const autres: Piege[] = [];
  const simple = t === 'plus-que-parfait' ? conjugue('imparfait', v, p) : forme(v, p);
  autres.push([
    simple,
    t === 'plus-que-parfait'
      ? `« ${simple} » est à l’imparfait, en un seul mot. Le plus-que-parfait s’écrit en deux mots.`
      : `« ${simple} » est au présent, en un seul mot. Le passé composé s’écrit en deux mots.`,
  ]);
  for (const q of PERSONNES) {
    const auxQ = auxiliaireAu(t, v, q);
    if (auxQ !== aux)
      autres.push([
        `${auxQ} ${part}`,
        `« ${auxQ} » ne va pas avec ce sujet. Avec « ${PRONOMS[p]} », l’auxiliaire est « ${aux} ».`,
      ]);
  }
  return { forts, autres };
}

/** Écritures justes : le verbe seul, avec son sujet, ou la phrase entière (point facultatif). */
const ecritures = (s: Sujet, bon: string, fin: string): string[] => [
  bon,
  avecSujet(s.texte, bon),
  ...avecOuSansPoint(`${avecSujet(s.texte, bon)} ${fin}.`),
];

/** Saisie : écrire le verbe à un temps composé. */
function ecrireCompose(t: Compose, v: VerbeTemps, s: SujetAccorde, hint: string): QuestionDraft {
  const bon = composeAu(t, v, s);
  const accepted = ecritures(s, bon, FINS[v]);
  const { forts, autres } = piegesCompose(t, v, s);
  return {
    prompt: `Écris le verbe « ${v} » au ${t} : « ${s.texte} … ${FINS[v]}. »`,
    answer: { kind: 'text', accepted },
    traps: textTraps(accepted, [...forts, ...autres]),
    hint,
    steps: [...etapesCompose(t, v, s), `Écris : **${phrase(s, v, bon)}**`],
  };
}

// ───────────────────────── 1. Le plus-que-parfait ─────────────────────────

const INDICE_PQP = 'Mets d’abord « avoir » à l’imparfait avec ce sujet, puis ajoute le participe passé.';

const REGULIERS_AVOIR = REGULIERS.filter((v) => auxiliaireDe(v) === 'avoir');

function plusQueParfaitDraft(rng: Rng, level: Level): QuestionDraft {
  const t: Compose = 'plus-que-parfait';
  switch (level) {
    case 1: {
      const v = rng.pick(REGULIERS_AVOIR);
      const s = rng.pick(SUJETS);
      const p = s.personne;
      const bon = phrase(s, v, composeAu(t, v, s));
      const { answer, traps } = choice(rng, bon, [
        { label: phrase(s, v, forme(v, p)), why: 'Cette phrase est au présent : un seul mot, ça se passe maintenant.' },
        {
          label: phrase(s, v, conjugue('futur', v, p)),
          why: 'Cette phrase est au futur : un seul mot, ça arrivera plus tard.',
        },
      ]);
      return {
        prompt: `Choisis la phrase au plus-que-parfait (verbe « ${v} »).`,
        answer,
        traps,
        hint: 'Le plus-que-parfait s’écrit en deux mots : avais, avait, avions… puis le participe passé.',
        steps: [
          'Cherche le verbe écrit en deux mots.',
          `Vérifie le premier : « ${auxiliaireAu(t, v, p)} » est « avoir » à l’imparfait.`,
          `Choisis : **${bon}**`,
        ],
      };
    }
    case 2: {
      const v = rng.pick(REGULIERS_AVOIR);
      const s = rng.pick(SANS_JE);
      const bon = composeAu(t, v, s);
      const { forts, autres } = piegesCompose(t, v, s);
      const { answer, traps } = choice(rng, bon, fausses(bon, [...forts, ...rng.shuffle(autres)]).slice(0, 3));
      return {
        prompt: `Complète au plus-que-parfait : « ${s.texte} … ${FINS[v]}. » (${v})`,
        answer,
        traps,
        hint: INDICE_PQP,
        steps: [...etapesCompose(t, v, s), `Choisis : **${phrase(s, v, bon)}**`],
      };
    }
    case 3:
      return ecrireCompose(t, rng.pick(REGULIERS_AVOIR), rng.pick(SANS_JE), INDICE_PQP);
    case 4: {
      const v = rng.pick(IRREGULIERS_CITES);
      return ecrireCompose(
        t,
        v,
        sujetPour(rng, v, TOUS_SANS_JE),
        'Choisis être ou avoir. Puis trouve le participe passé du verbe.',
      );
    }
    default: {
      const verbes = rng.shuffle([
        ...pickN(rng, REGULIERS_AVOIR, 2),
        rng.pick(IRREGULIERS_CITES.filter((v) => auxiliaireDe(v) === 'avoir')),
        rng.pick(['aller', 'venir'] as const),
      ]);
      const sujets = sujetsRecit(rng, 4);
      const debuts = pickN(rng, ['La veille,', 'Le matin même,', 'Quelques jours plus tôt,', 'Juste avant,'], 4);
      return texteATrous(
        'Lis le récit. Écris au plus-que-parfait le verbe entre parenthèses, ligne par ligne.',
        'Avant le grand spectacle',
        verbes.map((v, i) => {
          const s = auxiliaireDe(v) === 'être' ? rng.pick(SUJETS_ACCORDES) : at(sujets, i);
          const attendu = composeAu(t, v, s);
          return {
            texte: `${at(debuts, i)} ${lowerFirst(s.texte)} (${v}) ${FINS[v]}.`,
            attendu,
            pourquoi: ligneCompose(t, v, s, attendu),
          };
        }),
        'Mets être ou avoir à l’imparfait. Ajoute le participe passé. Avec être, accorde-le.',
        'Mets l’auxiliaire à l’imparfait, puis ajoute le participe passé.',
      );
    }
  }
}

// ───────────────────────── 2. Passé composé ou plus-que-parfait ─────────────────────────

function transformer(rng: Rng, verbes: readonly VerbeTemps[], liste: readonly SujetAccorde[]): QuestionDraft {
  const v = rng.pick(verbes);
  const s = sujetPour(rng, v, liste);
  const t = rng.pick(COMPOSES);
  const depart = composeAu(autreCompose(t), v, s);
  const bon = composeAu(t, v, s);
  const accepted = ecritures(s, bon, FINS[v]);
  const { forts, autres } = piegesCompose(t, v, s);
  const part = participeAccorde(v, s);
  return {
    prompt: `Écris le verbe au ${t} : « ${phrase(s, v, depart)} » Complète : « ${s.texte} … ${FINS[v]}. »`,
    answer: { kind: 'text', accepted },
    traps: textTraps(accepted, [
      [depart, `C’est la phrase de départ, au ${autreCompose(t)}. Il faut changer le temps de l’auxiliaire.`],
      ...forts.slice(1),
      ...autres,
    ]),
    hint: `Garde le participe passé. Mets seulement l’auxiliaire ${AU_AU[t]}.`,
    steps: [
      bulleSujet(s),
      bulleAuxiliaire(t, v, s.personne),
      part === participe(v)
        ? `Garde le participe passé « ${part} ».`
        : `Garde « ${part} » : il reste accordé avec le sujet.`,
      `Écris : **${phrase(s, v, bon)}**`,
    ],
  };
}

const DEBUTS_COMPOSE: Record<Compose, readonly string[]> = {
  'passé composé': ['Ce matin,', 'Aujourd’hui,', 'Tout à l’heure,'],
  'plus-que-parfait': ['La veille,', 'Le jour d’avant,', 'Plus tôt,'],
};

function composeOuPqpDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const v = rng.pick(REGULIERS_AVOIR);
      const s = rng.pick(SANS_JE);
      const t = rng.pick(COMPOSES);
      const gv = composeAu(t, v, s);
      const aux = auxiliaireAu(t, v, s.personne);
      // Toujours le même ordre de propositions.
      const options = [...COMPOSES, 'imparfait'];
      return {
        prompt: `Lis : « ${phrase(s, v, gv)} » À quel temps est le verbe ?`,
        answer: { kind: 'choice', options, correct: options.indexOf(t) },
        traps: [
          {
            option: options.indexOf(autreCompose(t)),
            why: `L’auxiliaire « ${aux} » est ${AU_AU[t]} : c’est le ${t}, pas le ${autreCompose(t)}.`,
          },
          {
            option: 2,
            why: 'L’imparfait s’écrit en un seul mot. Ici, il y a un auxiliaire et un participe passé.',
          },
        ],
        hint: 'Regarde l’auxiliaire : est-il au présent ou à l’imparfait ?',
        steps: [
          `Cherche le premier mot du verbe : « ${aux} ».`,
          `Retiens : « ${aux} » est ${AU_AU[t]}. Cela donne le ${t}.`,
          `Choisis : le verbe est au **${t}**.`,
        ],
      };
    }
    case 2: {
      const v = rng.pick(REGULIERS_AVOIR);
      const t = rng.pick(COMPOSES);
      const [pBon, ...pAutres] = rng.shuffle(PERSONNES.filter((p) => p !== 'tu'));
      if (!pBon) throw new Error('aucune personne');
      const s = (p: Personne) =>
        at(
          SUJETS.filter((x) => x.personne === p),
          0,
        );
      const bon = avecSujet(s(pBon).texte, composeAu(t, v, s(pBon)));
      // Le même sujet à l'autre temps (j’ai chanté / j’avais chanté), puis deux autres personnes.
      const faux = [pBon, ...pAutres.slice(0, 2)].map((p) =>
        avecSujet(s(p).texte, composeAu(autreCompose(t), v, s(p))),
      );
      const { answer, traps } = choice(
        rng,
        bon,
        faux.map((label) => ({
          label,
          why: `Dans « ${label} », l’auxiliaire est ${AU_AU[autreCompose(t)]} : c’est le ${autreCompose(t)}.`,
        })),
      );
      return {
        prompt: `Choisis la seule forme au ${t}.`,
        answer,
        traps,
        hint: `Cherche l’auxiliaire ${AU_AU[t]}.`,
        steps: [
          'Regarde le premier mot de chaque forme.',
          `Garde « ${auxiliaireAu(t, v, pBon)} » : cet auxiliaire est ${AU_AU[t]}.`,
          `Choisis : **${bon}**.`,
        ],
      };
    }
    case 3:
      return transformer(rng, REGULIERS_AVOIR, SANS_JE);
    case 4:
      return transformer(rng, IRREGULIERS_CITES, TOUS_SANS_JE);
    default: {
      const temps = rng.shuffle<Compose>(['passé composé', 'passé composé', 'plus-que-parfait', 'plus-que-parfait']);
      const verbes = rng.shuffle([...pickN(rng, REGULIERS_AVOIR, 2), ...pickN(rng, IRREGULIERS_CITES, 2)]);
      const sujets = sujetsRecit(rng, 4);
      return texteATrous(
        'Lis le récit. Écris chaque verbe au temps demandé entre parenthèses, ligne par ligne.',
        'Le journal de la classe',
        verbes.map((v, i) => {
          const t = at(temps, i);
          const s = auxiliaireDe(v) === 'être' ? rng.pick(SUJETS_ACCORDES) : at(sujets, i);
          const attendu = composeAu(t, v, s);
          return {
            texte: `${rng.pick(DEBUTS_COMPOSE[t])} ${lowerFirst(s.texte)} (${v}, ${t}) ${FINS[v]}.`,
            attendu,
            pourquoi: ligneCompose(t, v, s, attendu),
          };
        }),
        'Passé composé : être ou avoir au présent. Plus-que-parfait : à l’imparfait.',
        'Choisis être ou avoir, au temps demandé. Ajoute le participe passé.',
      );
    }
  }
}

// ───────────────────────── 3. Temps composés à la forme négative ─────────────────────────

const ADVERBES: readonly Negation[] = ['pas', 'jamais', 'plus'];

const negatifAu = (t: Compose, v: VerbeTemps, s: SujetAccorde, a: Negation): string => {
  const aux = auxiliaireAu(t, v, s.personne);
  return `${neDevant(aux)}${aux} ${a} ${participeAccorde(v, s)}`;
};

const etapesNeg = (t: Compose, v: VerbeTemps, s: SujetAccorde, a: Negation): Rich[] => {
  const aux = auxiliaireAu(t, v, s.personne);
  return [
    `Repère l’auxiliaire « ${aux} », ${AU_AU[t]}.`,
    neDevant(aux) === 'n’'
      ? `Écris « n’ » devant : « ${aux} » commence par une voyelle.`
      : `Écris « ne » devant : « ${aux} » commence par une consonne.`,
    `Place « ${a} » juste après « ${aux} ».`,
  ];
};

function piegesNeg(t: Compose, v: VerbeTemps, s: SujetAccorde, a: Negation): Piege[] {
  const aux = auxiliaireAu(t, v, s.personne);
  const part = participeAccorde(v, s);
  const ne = neDevant(aux);
  const list: Piege[] = [
    [`${ne}${aux} ${part} ${a}`, `« ${a} » se place avant le participe passé, juste après l’auxiliaire.`],
    [`${aux} ${a} ${part}`, 'À l’écrit, n’oublie pas « ne » ou « n’ ».'],
    [
      ne === 'n’' ? `ne ${aux} ${a} ${part}` : `n’${aux} ${a} ${part}`,
      ne === 'n’' ? 'Devant une voyelle, « ne » devient « n’ ».' : 'Devant une consonne, on écrit « ne » en entier.',
    ],
    [`${a} ${ne}${aux} ${part}`, `« ${a} » vient après l’auxiliaire, pas avant.`],
    [
      negatifAu(autreCompose(t), v, s, a),
      `La négation est bien placée, mais l’auxiliaire est ${AU_AU[autreCompose(t)]} : c’est le ${autreCompose(t)}.`,
    ],
  ];
  if (a !== 'pas') list.push([`${ne}${aux} pas ${part}`, `On demande « ne … ${a} », pas « ne … pas ».`]);
  return list;
}

const consigne = (a: Negation) => `Mets à la forme négative avec « ne … ${a} »`;

function ecrireNeg(t: Compose, v: VerbeTemps, s: SujetAccorde, a: Negation, hint: string): QuestionDraft {
  const bon = negatifAu(t, v, s, a);
  const accepted = ecritures(s, bon, FINS[v]);
  return {
    prompt: `${consigne(a)} : « ${phrase(s, v, composeAu(t, v, s))} » Complète : « ${s.texte} … ${FINS[v]}. »`,
    answer: { kind: 'text', accepted },
    traps: textTraps(accepted, [
      ...piegesNeg(t, v, s, a),
      [composeAu(t, v, s), 'La phrase est restée positive : il manque la négation.'],
    ]),
    hint,
    steps: [...etapesNeg(t, v, s, a), `Écris : **${phrase(s, v, bon)}**`],
  };
}

function negationDraft(rng: Rng, level: Level): QuestionDraft {
  const t = rng.pick(COMPOSES);
  switch (level) {
    case 1:
    case 2: {
      const v = level === 1 ? rng.pick(REGULIERS_AVOIR) : rng.pick([...REGULIERS_AVOIR, 'aller', 'venir'] as const);
      const s = sujetPour(rng, v, SANS_JE);
      const a = level === 1 ? 'pas' : rng.pick(ADVERBES);
      const bon = phrase(s, v, negatifAu(t, v, s, a));
      const pieges = piegesNeg(t, v, s, a);
      const choisis: Piege[] =
        level === 1
          ? [at(pieges, 0), [composeAu(t, v, s), 'La phrase est restée positive : il manque la négation.']]
          : pieges.slice(0, 3);
      const { answer, traps } = choice(
        rng,
        bon,
        choisis.map(([gv, why]) => ({ label: phrase(s, v, gv), why })),
      );
      return {
        prompt: `${consigne(a)} : « ${phrase(s, v, composeAu(t, v, s))} » Quelle phrase est juste ?`,
        answer,
        traps,
        hint: 'Trouve l’auxiliaire. Les deux mots de la négation l’entourent.',
        steps: [...etapesNeg(t, v, s, a), `Choisis : **${bon}**`],
      };
    }
    case 3:
      return ecrireNeg(
        t,
        rng.pick(REGULIERS_AVOIR),
        rng.pick(SANS_JE),
        'pas',
        'Écris tout le verbe : la négation entoure l’auxiliaire.',
      );
    case 4: {
      const v = rng.pick(IRREGULIERS_CITES);
      return ecrireNeg(
        t,
        v,
        sujetPour(rng, v, TOUS_SANS_JE),
        rng.pick(['jamais', 'plus'] as const),
        'Trouve l’auxiliaire, puis entoure-le. Attention : n’ devant une voyelle.',
      );
    }
    default: {
      const temps = rng.shuffle<Compose>(['passé composé', 'passé composé', 'plus-que-parfait', 'plus-que-parfait']);
      const adverbes = rng.shuffle([...ADVERBES, rng.pick(ADVERBES)]);
      const verbes = rng.shuffle([...pickN(rng, REGULIERS_AVOIR, 2), ...pickN(rng, IRREGULIERS_CITES, 2)]);
      const sujets = sujetsRecit(rng, 4);
      return texteATrous(
        'Lis le texte. Écris chaque verbe au temps demandé, à la forme négative demandée.',
        'Une journée sans chance',
        verbes.map((v, i) => {
          const tl = at(temps, i);
          const a = at(adverbes, i);
          const s = auxiliaireDe(v) === 'être' ? rng.pick(SUJETS_ACCORDES) : at(sujets, i);
          const attendu = negatifAu(tl, v, s, a);
          return {
            texte: `${s.texte} … (${v}, ${tl}, ne … ${a}) ${FINS[v]}.`,
            attendu,
            pourquoi: `entoure « ${auxiliaireAu(tl, v, s.personne)} » : « ${attendu} »${
              participeAccorde(v, s) === participe(v) ? '' : ', avec accord'
            }.`,
          };
        }),
        'Trouve d’abord l’auxiliaire au bon temps. Puis entoure-le avec la négation.',
        'Mets l’auxiliaire au temps demandé. Entoure-le avec les deux mots négatifs.',
      );
    }
  }
}

// ───────────────────────── 4. Marque de temps et marque de personne ─────────────────────────

type TempsMarque = 'imparfait' | 'futur';
type Cible = 'temps' | 'personne';

const PERSONNE_IMPARFAIT: Record<Personne, string> = { je: 's', tu: 's', il: 't', nous: 'ons', vous: 'ez', ils: 'ent' };
const PERSONNE_FUTUR: Record<Personne, string> = { je: 'ai', tu: 'as', il: 'a', nous: 'ons', vous: 'ez', ils: 'ont' };

/** Verbes décomposés : ceux du CM1, sauf « manger » (le e après le g n'est ni radical ni marque). */
const VERBES_MARQUES: readonly VerbeTemps[] = [...REGULIERS, ...IRREGULIERS_CITES].filter((v) => v !== 'manger');
/** Au futur, seulement nous, vous, ils : les marques de personne s'y distinguent clairement de la marque -ai-. */
const PERSONNES_FUTUR: readonly Personne[] = ['nous', 'vous', 'ils'];
const REGULIERS_MARQUES: readonly VerbeTemps[] = REGULIERS.filter((v) => VERBES_MARQUES.includes(v));

export interface Decoupe {
  readonly forme: string;
  readonly radical: string;
  readonly temps: string;
  readonly personne: string;
}

/** Radical, marque de temps, marque de personne d'une forme de l'imparfait ou du futur. */
export const decoupe = (t: TempsMarque, v: VerbeTemps, p: Personne): Decoupe => {
  const f = conjugue(t, v, p);
  const temps = t === 'futur' ? 'r' : p === 'nous' || p === 'vous' ? 'i' : 'ai';
  const personne = t === 'futur' ? PERSONNE_FUTUR[p] : PERSONNE_IMPARFAIT[p];
  return { forme: f, radical: f.slice(0, f.length - temps.length - personne.length), temps, personne };
};

const avecTirets = (m: string) => [m, `-${m}-`, `-${m}`, `${m}-`];
const finale = (m: string) => [m, `-${m}`];

const SUJET_PRONOM = (p: Personne) =>
  at(
    SUJETS.filter((s) => s.personne === p),
    0,
  ).texte;

const tirerForme = (rng: Rng, verbes: readonly VerbeTemps[]) => {
  const t = rng.pick<TempsMarque>(['imparfait', 'futur']);
  const v = rng.pick(verbes);
  const p = rng.pick(t === 'futur' ? PERSONNES_FUTUR : PERSONNES);
  return { t, v, p, d: decoupe(t, v, p), texte: avecSujet(SUJET_PRONOM(p), conjugue(t, v, p)) };
};

/** Le temps, puis la marque de personne à la fin, puis la marque de temps juste avant. */
const etapesMarques = (t: TempsMarque, d: Decoupe, p: Personne): Rich[] => [
  `Repère le temps : « ${d.forme} » est ${t === 'futur' ? 'au futur' : 'à l’imparfait'}.`,
  `Coupe la fin « -${d.personne} » : elle va avec « ${PRONOMS[p]} ».`,
  `Regarde juste avant : trouve la marque de temps « -${d.temps}- ».`,
];

function marquesDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const { t, p, d, texte } = tirerForme(rng, REGULIERS_MARQUES);
      const autre = t === 'futur' ? '-ai-' : '-r-';
      const { answer, traps } = choice(rng, `-${d.temps}-`, [
        { label: `-${d.personne}`, why: `« -${d.personne} » est la marque de personne : elle change avec le sujet.` },
        {
          label: autre,
          why: `« ${autre} » est la marque ${t === 'futur' ? 'de l’imparfait' : 'du futur'}. Ici, le verbe est ${
            t === 'futur' ? 'au futur' : 'à l’imparfait'
          }.`,
        },
      ]);
      return {
        prompt: `Dans « ${texte} », quelle est la marque de temps ?`,
        answer,
        traps,
        hint: 'La marque de temps dit quand. Elle se place juste avant la marque de personne.',
        steps: [...etapesMarques(t, d, p), `Choisis la marque de temps : **-${d.temps}-**.`],
      };
    }
    case 2:
    case 3: {
      const { t, v, p, d, texte } = tirerForme(rng, level === 2 ? REGULIERS_MARQUES : VERBES_MARQUES);
      const cible = rng.pick<Cible>(['temps', 'personne']);
      const marque = cible === 'temps' ? `-${d.temps}-` : `-${d.personne}`;
      const pieges: Piege[] = [
        cible === 'temps'
          ? [`-${d.personne}`, `« -${d.personne} » est la marque de personne : elle change avec le sujet.`]
          : [`-${d.temps}-`, `« -${d.temps}- » est la marque de temps : elle dit quand.`],
        [
          `-${d.temps}${d.personne}`,
          `« -${d.temps}${d.personne} » est toute la terminaison : elle contient deux marques. Garde seulement la marque de ${cible}.`,
        ],
        t === 'futur'
          ? ['-ai-', '« -ai- » est la marque de l’imparfait. Ici, le verbe est au futur.']
          : [`${d.radical}-`, `« ${d.radical}- » est le radical de « ${v} » : il porte le sens du verbe.`],
      ];
      const etapes = (action: string): Rich[] => [
        ...etapesMarques(t, d, p),
        `${action} la marque de ${cible} : **${marque}**.`,
      ];
      if (level === 2) {
        const { answer, traps } = choice(
          rng,
          marque,
          pieges.map(([label, why]) => ({ label, why })),
        );
        return {
          prompt: `Dans « ${texte} », quelle est la marque de ${cible} ?`,
          answer,
          traps,
          hint: 'Sépare d’abord le radical. Puis coupe la terminaison en deux.',
          steps: etapes('Choisis'),
        };
      }
      const accepted = cible === 'temps' ? avecTirets(d.temps) : finale(d.personne);
      return {
        prompt: `Écris la marque de ${cible} du verbe dans « ${texte} ».`,
        answer: { kind: 'text', accepted },
        traps: textTraps(
          accepted,
          pieges.flatMap(([f, why]) => [[f.replace(/^-|-$/g, ''), why] as const]),
        ),
        hint:
          cible === 'temps'
            ? 'Demande-toi quand ça se passe. Cherche juste avant la marque de personne.'
            : 'Regarde tout à la fin du verbe : la marque de personne y est.',
        steps: etapes('Écris'),
      };
    }
    case 4: {
      const v = rng.pick([...IRREGULIERS_CITES, ...REGULIERS_IR]);
      const p = rng.pick(PERSONNES);
      const d = decoupe('imparfait', v, p);
      const texte = avecSujet(SUJET_PRONOM(p), d.forme);
      return {
        prompt: `Coupe « ${texte} » en trois : radical, marque de temps, marque de personne.`,
        answer: {
          kind: 'cloze',
          parts: ['Radical : ', ' ; marque de temps : ', ' ; marque de personne : ', '.'],
          blanks: [
            { mode: 'text', accepted: [d.radical, `${d.radical}-`] },
            { mode: 'text', accepted: avecTirets(d.temps) },
            { mode: 'text', accepted: finale(d.personne) },
          ],
        },
        hint: 'Commence par la fin : la marque de personne. Puis cherche la marque de l’imparfait.',
        steps: [
          `Coupe la fin « -${d.personne} » : c’est la marque de personne.`,
          `Coupe juste avant « -${d.temps}- » : c’est la marque de temps.`,
          `Garde le début, le radical. Écris : **${d.radical}-${d.temps}-${d.personne}**.`,
        ],
      };
    }
    default: {
      const temps: readonly TempsMarque[] = rng.shuffle<TempsMarque>(['imparfait', 'imparfait', 'futur', 'futur']);
      const verbes = pickN(rng, VERBES_MARQUES, 4);
      const DEBUTS: Record<TempsMarque, readonly string[]> = {
        imparfait: ['Autrefois,', 'L’an dernier,', 'Avant,'],
        futur: ['Demain,', 'Bientôt,', 'L’an prochain,'],
      };
      // Quatre sujets de personnes différentes ; le futur d'abord (nous, vous, ils seulement).
      const prises = new Set<Personne>();
      const sujets = new Map<number, Sujet>();
      for (const i of [0, 1, 2, 3].sort(
        (a, b) => Number(at(temps, b) === 'futur') - Number(at(temps, a) === 'futur'),
      )) {
        const s = rng.pick(
          TOUS_SANS_JE.filter(
            (x) => !prises.has(x.personne) && (at(temps, i) === 'imparfait' || PERSONNES_FUTUR.includes(x.personne)),
          ),
        );
        prises.add(s.personne);
        sujets.set(i, s);
      }
      const lignes = verbes.map((v, i) => {
        const t = at(temps, i);
        const s = sujets.get(i) ?? at(SANS_JE, 0);
        const d = decoupe(t, v, s.personne);
        return {
          d,
          texte: `${rng.pick(DEBUTS[t])} ${lowerFirst(s.texte)} ${d.forme} ${FINS[v]}.`,
          pourquoi: `coupe « ${d.forme} » : « -${d.temps}- » puis « -${d.personne} ».`,
        };
      });
      return {
        prompt: 'Lis le texte. Pour chaque ligne, écris la marque de temps puis la marque de personne du verbe.',
        figure: document(
          'Hier et demain',
          lignes.map((l) => l.texte),
        ),
        answer: {
          kind: 'cloze',
          parts: [...lignes.flatMap((_, i) => [`${i === 0 ? '' : '. '}Ligne ${i + 1} : temps `, ' ; personne ']), '.'],
          blanks: lignes.flatMap(({ d }) => [
            { mode: 'text' as const, accepted: avecTirets(d.temps) },
            { mode: 'text' as const, accepted: finale(d.personne) },
          ]),
        },
        hint: 'Trouve le verbe conjugué. Commence par la fin : la marque de personne.',
        steps: [
          'Cherche la marque de temps, juste avant la marque de personne.',
          ...parDeux(lignes.map((l, i) => `Ligne ${i + 1}, ${l.pourquoi}`)),
          `Relis tes réponses : **${lignes.map(({ d }) => `-${d.temps}- et -${d.personne}`).join(' ; ')}**.`,
        ],
      };
    }
  }
}

// ───────────────────────── 5. Variations du radical ─────────────────────────

const AU_3: Record<Temps3, string> = {
  présent: 'au présent',
  imparfait: 'à l’imparfait',
  futur: 'au futur',
  'passé simple': 'au passé simple',
};

const REGLE_1: Record<Famille1, string> = {
  double: 'Écris la consonne deux fois devant un e muet : « j’appelle ».',
  accent: 'Écris « è » devant un e muet, comme dans « j’achète ».',
  yer: 'Remplace « y » par « i » devant un e muet : « je nettoie ».',
  cer: 'Ajoute une cédille au c devant a. Garde un simple c devant i.',
  ger: 'Garde un e après le g devant a. Enlève-le devant i.',
};

/** Ce que fait le radical d'un verbe du 1er groupe dans la forme demandée (ligne d'un récit). */
const geste1 = (f: Famille1, bon: string): string => {
  if (f === 'double') return 'double la consonne';
  if (f === 'accent') return 'mets un accent grave';
  if (f === 'yer') return 'change « y » en « i »';
  if (f === 'cer') return bon.includes('ç') ? 'mets une cédille devant a' : 'pas de cédille devant i';
  return bon.includes('gea') ? 'garde le e devant a' : 'pas de e devant i';
};

/** Un petit mot à dire devant le verbe pour entendre le temps. */
const MOT_DU_TEMPS: Record<Temps3, string> = {
  présent: 'maintenant',
  imparfait: 'autrefois',
  futur: 'demain',
  'passé simple': 'soudain',
};

const LE_3: Record<Temps3, string> = {
  présent: 'le présent',
  imparfait: 'l’imparfait',
  futur: 'le futur',
  'passé simple': 'le passé simple',
};

const temps1 = (v: Verbe1): Temps1 => (['cer', 'ger'].includes(FAMILLE_1[v]) ? 'imparfait' : 'futur');

/** Erreurs typiques d'un verbe du 1er groupe dont le radical varie. */
function pieges1(v: Verbe1, p: Personne): Piege[] {
  const t = temps1(v);
  const bon = conjugue1(t, v, p);
  const out: Piege[] = [];
  switch (FAMILLE_1[v]) {
    case 'double':
      out.push(
        [bon.replace(/(ll|tt)/, (m) => m.charAt(0)), 'Devant un e muet, la consonne se double : ll ou tt.'],
        [
          bon.replace(/e(ll|tt)/, (m) => `è${m.charAt(1)}`),
          'Pour appeler et jeter, on double la consonne. Pas d’accent.',
        ],
      );
      break;
    case 'accent':
      out.push([bon.replace('è', 'e'), 'Devant un e muet, le e du radical devient è.']);
      out.push(
        /è[lt]/.test(bon)
          ? [bon.replace(/è([lt])/, 'e$1$1'), `Pour « ${v} », on met un accent grave. On ne double pas la consonne.`]
          : [bon.replace('è', 'é'), 'L’accent est grave (è), pas aigu (é).'],
      );
      break;
    case 'yer':
      out.push([bon.replace('ie', 'ye'), 'Devant un e muet, le y devient i.']);
      break;
    case 'cer':
      out.push(
        bon.includes('ç')
          ? [bon.replace('ç', 'c'), 'Devant a, le c prend une cédille : le son reste « s ».']
          : [bon.replace(/c(i)/, 'ç$1'), 'Devant i, pas de cédille : le c se prononce déjà « s ».'],
      );
      break;
    case 'ger':
      out.push(
        bon.includes('gea')
          ? [bon.replace('gea', 'ga'), 'Devant a, garde un e après le g : le son reste « j ».']
          : [bon.replace(/g(i)/, 'ge$1'), 'Devant i, pas de e : le g se prononce déjà « j ».'],
      );
      break;
  }
  const pr = forme(v, p);
  if (pr !== bon) out.push([pr, `« ${pr} » est au présent. On demande ${t === 'futur' ? 'le futur' : 'l’imparfait'}.`]);
  for (const q of PERSONNES) {
    const f = conjugue1(t, v, q);
    if (f !== bon) out.push([f, `« ${f} » ne va pas avec ce sujet.`]);
  }
  return out;
}

const FUTUR_P: Record<Personne, string> = PERSONNE_FUTUR;

/** Erreurs typiques d'un verbe du 3e groupe à un temps donné. */
function pieges3(v: Verbe3, t: Temps3, p: Personne): Piege[] {
  const bon = conjugue3(t, v, p);
  const out: Piege[] = [];
  if (t === 'présent')
    for (const [x, q, f] of PIEGES_IRREGULIERS)
      if (x === v && q === p) out.push([f, `Le radical de « ${v} » change au présent : ${bon}.`]);
  if (t === 'futur') {
    out.push([`${v.replace(/e$/, '')}${FUTUR_P[p]}`, `Au futur, « ${v} » change de radical : ${bon}.`]);
    const fautif = p === 'il' ? FUTURS_FAUTIFS[v] : undefined;
    if (fautif) out.push([fautif, `Au futur, « ${v} » change de radical : ${bon}.`]);
  }
  if (t === 'passé simple' && (p === 'il' || p === 'ils')) {
    const f = VOYELLE_FAUTIVE[v][p === 'il' ? 0 : 1];
    out.push([f, `Au passé simple, « ${v} » a un radical à part : ${bon}.`]);
  }
  for (const autre of TEMPS_3) {
    const f = conjugue3(autre, v, p);
    if (autre !== t && f !== bon) out.push([f, `« ${f} » est ${AU_3[autre]}. On demande ${LE_3[t]}.`]);
  }
  for (const q of PERSONNES) {
    const f = conjugue3(t, v, q);
    if (f !== bon) out.push([f, `« ${f} » ne va pas avec ce sujet.`]);
  }
  return out;
}

/** Une ligne du récit du niveau 5 : un verbe du 1er groupe ou du 3e groupe, au temps demandé. */
type LigneRadical =
  | { readonly groupe: 1; readonly v: Verbe1; readonly t: Temps1 }
  | { readonly groupe: 3; readonly v: Verbe3; readonly t: Temps3 };

const voyelle = /^[aàâeéèêiîoôuûh]/;
const sansElision = (forme1: string) => (s: Sujet) => s.personne !== 'je' || !voyelle.test(forme1);

function radicalDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const x = rng.pick(FORMES_A_RATTACHER);
      const f = avecSujet(SUJET_PRONOM(x.p), conjugue3(x.t, x.v, x.p));
      const { answer, traps } = choice(
        rng,
        x.v,
        x.faux.map((faux) => ({
          label: faux,
          why: `« ${faux} » ne se conjugue pas ainsi. « ${f} » vient de « ${x.v} » : son radical change.`,
        })),
      );
      return {
        prompt: `Choisis l’infinitif du verbe dans « ${f} ».`,
        answer,
        traps,
        hint: 'Conjugue dans ta tête chaque verbe proposé : lequel peut donner cette forme ?',
        steps: [
          `Lis « ${f} » : ce verbe est ${AU_3[x.t]}.`,
          `Conjugue chaque verbe proposé ${AU_3[x.t]}, avec le même sujet.`,
          `Choisis l’infinitif **${x.v}** : lui seul donne « ${f} ».`,
        ],
      };
    }
    case 2: {
      const v = rng.pick(VERBES_3);
      const p = rng.pick(PERSONNES.filter((q) => q !== 'tu'));
      // Trois temps aux formes toutes différentes (« il dit » est au présent comme au passé simple).
      const triples = TEMPS_3.map((sans) => TEMPS_3.filter((t) => t !== sans)).filter(
        (tr) => new Set(tr.map((t) => conjugue3(t, v, p))).size === 3,
      );
      const lignes = rng.shuffle(rng.pick(triples));
      const gauche = lignes.map((t) => avecSujet(SUJET_PRONOM(p), conjugue3(t, v, p)));
      const { right, pairs } = appariement(rng, lignes);
      return {
        prompt: `Associe chaque forme du verbe « ${v} » (${gauche.join(', ')}) à son temps.`,
        answer: { kind: 'match', left: gauche, right, pairs },
        hint: 'Essaie un petit mot devant chaque forme : maintenant, autrefois, demain ou soudain.',
        steps: [
          ...lignes.map((t, i) => `Place « ${MOT_DU_TEMPS[t]} » devant « ${at(gauche, i)} » : c’est ${LE_3[t]}.`),
          `Relie : **${lignes.map((t, i) => `${at(gauche, i)} → ${t}`).join(' ; ')}**.`,
        ],
      };
    }
    case 3: {
      const v = rng.pick(VERBES_1);
      const t = temps1(v);
      const s = rng.pick(SUJETS.filter(sansElision(conjugue1(t, v, 'je'))));
      const bon = conjugue1(t, v, s.personne);
      const accepted = ecritures(s, bon, FINS_1[v]);
      return {
        prompt: `Écris le verbe « ${v} » ${t === 'futur' ? 'au futur' : 'à l’imparfait'} : « ${s.texte} … ${FINS_1[v]}. »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, pieges1(v, s.personne)),
        hint: 'Dis le verbe à voix haute : le son doit rester juste. Que devient le radical ?',
        steps: [bulleSujet(s), REGLE_1[FAMILLE_1[v]], `Écris : **${avecSujet(s.texte, bon)} ${FINS_1[v]}.**`],
      };
    }
    case 4: {
      const v = rng.pick(HUIT_3);
      const t = rng.pick(TEMPS_3);
      const s = rng.pick([...SUJETS, ...SUJETS_GROUPES].filter(sansElision(conjugue3(t, v, 'je'))));
      const bon = conjugue3(t, v, s.personne);
      // Au présent, toutes les formes justes (« je peux » ou « je puis »).
      const justes = t === 'présent' ? formes(v, s.personne) : [bon];
      const accepted = justes.flatMap((f) => ecritures(s, f, FINS[v]));
      return {
        prompt: `Écris le verbe « ${v} » ${AU_3[t]} : « ${s.texte} … ${FINS[v]}. »`,
        answer: { kind: 'text', accepted },
        traps: textTraps(accepted, pieges3(v, t, s.personne)),
        hint: 'Attention au radical de ce verbe. Pense à sa forme avec « il » à ce temps.',
        steps: [
          bulleSujet(s),
          `Pense à « ${MOT_DU_TEMPS[t]} », puis dis le verbe « ${v} » avec le sujet.`,
          `Compare : « il ${conjugue3(t, v, 'il')} » et « nous ${conjugue3(t, v, 'nous')} » ${AU_3[t]}.`,
          `Écris : **${avecSujet(s.texte, bon)} ${FINS[v]}.**`,
        ],
      };
    }
    default: {
      const DEBUTS: Record<Temps3, string> = {
        présent: 'Aujourd’hui,',
        imparfait: 'Autrefois,',
        futur: 'Demain,',
        'passé simple': 'Ce jour-là,',
      };
      const sujets = sujetsRecit(rng, 4);
      const lignes = rng.shuffle<LigneRadical>([
        ...pickN(rng, VERBES_1, 2).map((v): LigneRadical => ({ groupe: 1, v, t: temps1(v) })),
        ...pickN(rng, HUIT_3, 2).map((v): LigneRadical => ({ groupe: 3, v, t: rng.pick(TEMPS_3) })),
      ]);
      return texteATrous(
        'Lis le récit. Écris chaque verbe au temps demandé entre parenthèses, ligne par ligne.',
        'Les aventures du club',
        lignes.map((l, i) => {
          const s = at(sujets, i);
          const p = s.personne;
          const attendu = l.groupe === 1 ? conjugue1(l.t, l.v, p) : conjugue3(l.t, l.v, p);
          const fin = l.groupe === 1 ? FINS_1[l.v] : FINS[l.v];
          return {
            texte: `${DEBUTS[l.t]} ${lowerFirst(s.texte)} (${l.v}, ${l.t}) ${fin}.`,
            attendu,
            pourquoi:
              l.groupe === 1
                ? `écris « ${attendu} » : ${geste1(FAMILLE_1[l.v], attendu)}.`
                : `écris « ${attendu} » : « ${l.v} » ${AU_3[l.t]}.`,
          };
        }),
        'Trouve le sujet, puis le radical du verbe à ce temps. Il peut changer !',
        'Trouve le sujet et le temps. Écoute bien le radical du verbe.',
      );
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
  readonly generate: Skill['generate'];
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
    source: programme(n.factId),
    sources: sourcesTempsComposes([n.factId, ...n.faits], n.verbes),
  },
  generate: n.generate,
});

const pqp = (verbes: readonly VerbeTemps[]) => verbes.map((v) => `plus-que-parfait-${v}`);

export const FCM2_TEMPS_COMPOSES: readonly Skill[] = [
  skill({
    id: 'fcm2-plus-que-parfait',
    title: 'Le plus-que-parfait',
    memo: [
      'Le **plus-que-parfait** est un **temps composé**, en deux mots.',
      'Mets l’**auxiliaire** à l’imparfait, puis le **participe passé** : j’avais chanté.',
      'Avec être, accorde le participe passé : elles étaient venues.',
    ],
    sens: SENS_TEMPS_COMPOSES.plusQueParfait,
    factId: 'tc-a-memoriser',
    faits: [
      'tc-accompli',
      'tc-composition',
      'tc-liste',
      'tc-forme',
      'tc-pqp-chante',
      'tc-pqp-parle',
      ...pqp([...REGULIERS, ...IRREGULIERS_CITES]),
    ],
    verbes: [...REGULIERS, ...IRREGULIERS_CITES],
    generate: plusQueParfaitDraft,
  }),
  skill({
    id: 'fcm2-passe-compose-ou-plus-que-parfait',
    title: 'Passé composé ou plus-que-parfait ?',
    memo: [
      'Regarde l’**auxiliaire** : il dit le temps.',
      'Au présent, c’est le **passé composé** : j’ai chanté.',
      'À l’imparfait, c’est le **plus-que-parfait** : j’avais chanté.',
    ],
    sens: SENS_TEMPS_COMPOSES.composeOuPqp,
    factId: 'tc-composition',
    faits: [
      'tc-latin-passe',
      'tc-pc-chante',
      'tc-pqp-chante',
      'tc-pc-parle',
      'tc-pqp-parle',
      'tc-liste',
      ...pqp([...REGULIERS, ...IRREGULIERS_CITES]),
    ],
    verbes: [...REGULIERS, ...IRREGULIERS_CITES],
    generate: composeOuPqpDraft,
  }),
  skill({
    id: 'fcm2-temps-composes-negatifs',
    title: 'Les temps composés à la forme négative',
    memo: [
      'À la **forme négative**, entoure l’**auxiliaire** : il n’avait pas chanté.',
      'Place l’**adverbe de négation** juste après lui : elle n’est jamais venue.',
      'Devant une voyelle, écris « n’ » : tu n’as pas fini.',
    ],
    sens: SENS_TEMPS_COMPOSES.negation,
    factId: 'tc-negation',
    faits: ['tc-vrai-faux', 'tc-ne-auxiliaire', 'tc-ne-elision', 'tc-jamais', 'tc-forme-negative', 'tc-composition'],
    verbes: [...REGULIERS, ...IRREGULIERS_CITES],
    generate: negationDraft,
  }),
  skill({
    id: 'fcm2-marques-temps-personne',
    title: 'Marque de temps et marque de personne',
    memo: [
      'Après le **radical**, la **terminaison** cache deux marques : chant-ai-ent.',
      'La **marque de temps** dit quand : -ai- ou -i- (imparfait), -r- (futur).',
      'La **marque de personne** va avec le sujet : -s, -t, -ons, -ez, -ent, -ont.',
    ],
    sens: SENS_TEMPS_COMPOSES.marques,
    factId: 'tc-marques',
    faits: [
      'tc-imparfait-oi',
      'tc-marques-cm1',
      'tc-desinence',
      'tc-marque-temps',
      'tc-marque-personne',
      'tc-radicaux-terminaisons',
    ],
    verbes: [...REGULIERS, ...IRREGULIERS_CITES],
    generate: marquesDraft,
  }),
  skill({
    id: 'fcm2-variations-radical',
    title: 'Les variations du radical',
    memo: [
      'Le **radical** porte le sens du verbe, mais il peut changer.',
      '**Premier groupe** : écoute « j’appelle », « j’achète », « je nettoie », « nous nageons ».',
      '**Troisième groupe** : compare « je lis » et « nous lisons ».',
    ],
    sens: SENS_TEMPS_COMPOSES.radical,
    factId: 'tc-radical',
    faits: [
      'tc-parler-radicaux',
      'tc-variations-cm1',
      'tc-deux-radicaux',
      'tc-plusieurs-radicaux',
      'tc-groupe-1',
      'tc-je-puis',
      ...Object.values(FAIT_FAMILLE),
      'tc-jeter',
      ...VERBES_1.flatMap((v) => [`imparfait-1-${v}`, `futur-1-${v}`]),
    ],
    verbes: [...VERBES_1, ...VERBES_3],
    generate: radicalDraft,
  }),
];
