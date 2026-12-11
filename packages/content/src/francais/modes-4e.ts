import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Skill } from '../types.ts';
import { aChoisir, aEcrire, completer, ecritures, qcm, relier, saisie, texte } from './grammaire-5e-outils.ts';
import { notion4e } from './grammaire-4e-outils.ts';
import { at, pickN } from './outils.ts';
import {
  ACCOMPLIS,
  BORNEES,
  CONDITIONNELS,
  CONTEXTES,
  ECRITURES_SUBJ,
  FUTURS,
  INDICATIFS,
  IRREGULIERS,
  LABEL_COND,
  MELANGES,
  NOM_TEMPS,
  NOMS_SUBJ,
  NON_BORNEES,
  PASSAGES_COND,
  SENS_MODES_4E,
  SUBJONCTIFS,
  avecPronom,
  faitsModes4e,
  formeDe,
  type Irregulier,
  type Melange,
  type PhraseCond,
  type PhraseSubj,
  type Temps,
  type ValeurCond,
  type ValeurSubj,
} from './modes-4e.donnees.ts';

/**
 * Chapitre « Modes et valeurs » (4e). Programme de français du cycle 4 (BO n° 10 de 2026), quatrième :
 * « Maitriser l’emploi des temps et des modes » et conjugaison des principaux verbes irréguliers.
 */

/** Les phrases d'une association, rangées : deux tirages différents ne montrent pas le même énoncé. */
const phrasesALire = (lignes: readonly { readonly phrase: string }[]) =>
  texte(
    lignes.map((l) => l.phrase).sort((x, y) => x.localeCompare(y, 'fr')),
    'Les phrases',
  );

/** Une phrase par valeur, avec des verbes tous différents (la correction les nomme). */
function unParValeur<V extends string, P extends { readonly valeur: V; readonly verbe: string }>(
  rng: Rng,
  valeurs: readonly V[],
  phrases: readonly P[],
): P[] {
  const out: P[] = [];
  for (const v of valeurs) {
    const libres = phrases.filter((p) => p.valeur === v && !out.some((o) => o.verbe === p.verbe));
    out.push(rng.pick(libres));
  }
  return out;
}

// ───────────────────────── 1. Valeurs du conditionnel ─────────────────────────

const VALEURS_COND = Object.keys(LABEL_COND) as ValeurCond[];
const WHY_COND: Readonly<Record<ValeurCond, string>> = {
  futur: 'Un futur vu depuis le passé suit un verbe au passé : « il disait que… ».',
  hypothese: 'Une conséquence d’hypothèse dépend souvent d’un « si » suivi de l’imparfait.',
  information: 'Une information non confirmée vient d’une autre personne : « selon… », « d’après… ».',
  politesse: 'Une demande polie sert à demander quelque chose sans brusquer.',
  imaginaire: 'Un monde imaginaire se construit dans un jeu ou un rêve.',
};
const REGARDE_COND: Readonly<Record<ValeurCond, string>> = {
  futur: 'Trouve le verbe au passé avant « que » : l’action annoncée vient après lui.',
  hypothese: 'Cherche la condition avec « si » : le verbe dit ce qui arriverait alors.',
  information: 'Cherche « selon » ou « d’après » : la personne qui parle n’a pas vérifié l’information.',
  politesse: 'Demande-toi si la personne demande quelque chose : ce verbe rend la demande plus douce.',
  imaginaire: 'Demande-toi si la phrase invente un jeu ou un rêve : rien n’est réel.',
};
const etapesCond = (c: PhraseCond) => [
  `Observe le verbe « ${c.verbe} » : il est au conditionnel.`,
  REGARDE_COND[c.valeur],
];
const piegesCond = (valeur: ValeurCond, faux: readonly ValeurCond[]) =>
  faux.filter((v) => v !== valeur).map((v) => [LABEL_COND[v], WHY_COND[v]] as const);

function conditionnelDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const typiques: ValeurCond[] = ['futur', 'hypothese', 'politesse'];
      const c = rng.pick(CONDITIONNELS.filter((x) => typiques.includes(x.valeur)));
      return qcm(rng, LABEL_COND[c.valeur], piegesCond(c.valeur, typiques), {
        prompt: `Choisis ce qu’exprime « ${c.verbe} » dans « ${c.phrase} »`,
        hint: 'Repère un « si », un verbe au passé ou une formule polie.',
        etapes: etapesCond(c),
      });
    }
    case 2: {
      const c = rng.pick(CONDITIONNELS);
      return qcm(
        rng,
        LABEL_COND[c.valeur],
        piegesCond(
          c.valeur,
          pickN(
            rng,
            VALEURS_COND.filter((v) => v !== c.valeur),
            3,
          ),
        ),
        {
          prompt: `Quelle est la valeur du conditionnel « ${c.verbe} » ? « ${c.phrase} »`,
          hint: 'Cherche l’indice : qui parle, à quel moment, et pourquoi ?',
          etapes: etapesCond(c),
        },
      );
    }
    case 3: {
      const p = rng.pick(PASSAGES_COND);
      const suite = p.fin === '.' ? '.' : ` ${p.fin}`;
      const phrase = `${p.debut} ${p.forme}${suite}`;
      return saisie(
        ecritures(p.forme),
        [
          [p.futur, 'Après un verbe au passé, le futur devient un conditionnel.'],
          [p.imparfait, 'L’imparfait ne montre pas que l’action vient après.'],
        ],
        {
          prompt: `Mets au passé la phrase de départ. Écris le verbe qui manque : « ${p.debut} …${suite} »`,
          figure: texte([`Au présent : ${p.present}`], 'La phrase de départ'),
          hint: 'Le premier verbe passe au passé : le futur change aussi de forme.',
          etapes: [
            `Repère le futur dans la phrase de départ : « ${p.futur} ».`,
            'Remplace-le par le conditionnel, car le récit est au passé.',
            `Vérifie la phrase entière : « ${phrase} »`,
          ],
        },
      );
    }
    case 4: {
      const lignes = unParValeur(rng, VALEURS_COND, CONDITIONNELS);
      return relier(
        rng,
        rng.shuffle(lignes).map((c) => ({ gauche: c.phrase, droite: LABEL_COND[c.valeur], cle: `« ${c.verbe} »` })),
        {
          prompt: 'Relie chaque phrase à la valeur de son conditionnel.',
          figure: phrasesALire(lignes),
          hint: 'Commence par les phrases avec « si » ou « selon ».',
          etapes: [
            'Repère d’abord les mots « si », « selon » et « d’après ».',
            'Cherche ensuite les verbes au passé suivis de « que ».',
            'Vérifie les dernières phrases : demande polie ou monde inventé ?',
          ],
        },
      );
    }
    default: {
      const conds = pickN(rng, CONDITIONNELS, 3);
      const f = rng.pick(FUTURS);
      const aucun = 'ce n’est pas un conditionnel';
      const lignes = rng.shuffle([
        ...conds.map((c) => ({ phrase: c.phrase, verbe: c.verbe, bon: LABEL_COND[c.valeur] })),
        { phrase: f.phrase, verbe: f.verbe, bon: aucun },
      ]);
      return completer(
        lignes.map((l, i) =>
          aChoisir(`Ligne ${i + 1}, « ${l.verbe} » :`, [...VALEURS_COND.map((v) => LABEL_COND[v]), aucun], l.bon),
        ),
        {
          prompt: 'Lis le texte. Choisis ce qu’exprime le verbe cité à chaque ligne.',
          figure: texte(lignes.map((l) => l.phrase)),
          hint: 'Attention : une ligne peut contenir un futur et non un conditionnel.',
          etapes: [
            'Compare les terminaisons : « je chanterai » est un futur, « je chanterais » un conditionnel.',
            'Repère les indices : « si », « selon », un verbe au passé.',
            'Demande-toi si les phrases restantes demandent ou imaginent.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 2. Aspect ─────────────────────────

const BORNE = 'aspect borné';
const NON_BORNE = 'aspect non borné';

type Cote = 'cours' | 'entier';
const ASPECT_DE: Readonly<Record<Cote, string>> = { cours: NON_BORNE, entier: BORNE };
const POURQUOI: Readonly<Record<Cote, string>> = {
  cours: 'Pour « non borné », prends l’imparfait, car il montre l’action en cours.',
  entier: 'Pour « borné », prends le passé simple, car il montre l’action en entier.',
};
/** La phrase avec un trou à la place d'un verbe, suivi de ce qui est demandé. */
const trouer = (m: Melange, cote: Cote, demande: string): string => m.phrase.replace(m[cote].forme, `… (${demande})`);
/** Orthographe de 1990 : « dîner » peut s’écrire « diner ». */
const avecRectifiee = (forme: string): string[] => [...new Set([forme, forme.replace('dîn', 'din')])];

function aspectDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const enCours = rng.next() < 0.5;
      const bonne = rng.pick(enCours ? NON_BORNEES : BORNEES);
      const faux = pickN(rng, enCours ? BORNEES : NON_BORNEES, 2);
      const why = enCours
        ? 'Ici, le passé simple montre l’action en entier, avec ses limites.'
        : 'Ici, l’imparfait montre l’action en cours, sans ses limites.';
      return qcm(
        rng,
        bonne.phrase,
        faux.map((a) => [a.phrase, why] as const),
        {
          prompt: enCours
            ? 'Choisis la phrase qui montre l’action en cours, sans début ni fin.'
            : 'Choisis la phrase qui montre l’action en entier, avec ses limites.',
          hint: 'Compare les temps des trois verbes.',
          etapes: [
            'Compare les verbes : imparfait ou passé simple ?',
            enCours
              ? 'Cherche l’imparfait : il montre l’action qui se déroule.'
              : 'Cherche le passé simple : il montre l’action complète.',
          ],
        },
      );
    }
    case 2: {
      const passeSimple = rng.next() < 0.5;
      const a = rng.pick(passeSimple ? BORNEES : NON_BORNEES);
      const bon = passeSimple ? `passé simple : ${BORNE}` : `imparfait : ${NON_BORNE}`;
      return qcm(
        rng,
        bon,
        [
          [`passé simple : ${NON_BORNE}`, 'Le passé simple inclut les limites de l’action.'],
          [`imparfait : ${BORNE}`, 'L’imparfait ne montre pas les limites de l’action.'],
          [passeSimple ? `imparfait : ${NON_BORNE}` : `passé simple : ${BORNE}`, 'Regarde la terminaison du verbe.'],
        ],
        {
          prompt: `Choisis l’analyse du verbe « ${a.verbe} » dans « ${a.phrase} »`,
          hint: 'Trouve d’abord le temps, puis la façon de montrer l’action.',
          etapes: [
            `Observe « ${a.verbe} » et nomme son temps.`,
            passeSimple
              ? 'Retiens que le passé simple voit l’action en entier.'
              : 'Retiens que l’imparfait montre l’action en cours.',
          ],
        },
      );
    }
    case 3: {
      const m = rng.pick(MELANGES);
      const cote: Cote = rng.next() < 0.5 ? 'cours' : 'entier';
      const v = m[cote];
      return saisie(
        ecritures(...avecRectifiee(v.forme)),
        [
          [
            v.autre,
            cote === 'cours'
              ? 'Le passé simple montre l’action en entier, pas en cours.'
              : 'L’imparfait montre l’action en cours, sans ses limites.',
          ],
          [v.infinitif, 'Conjugue le verbe : l’infinitif ne montre pas ce temps.'],
        ],
        {
          prompt: `Écris « ${v.infinitif} » à un temps simple du passé, à l’${ASPECT_DE[cote]}.`,
          figure: texte([trouer(m, cote, v.infinitif)]),
          hint: 'Demande-toi si l’action doit être montrée en entier ou en cours.',
          etapes: [POURQUOI[cote], `Conjugue « ${v.infinitif} » à ce temps, avec son sujet.`],
        },
      );
    }
    case 4: {
      const a = rng.pick(ACCOMPLIS);
      const sujet = a.sujet;
      return saisie(
        ecritures(a.compose, `${sujet.toLowerCase()} ${a.compose}`),
        [
          [a.verbeSimple, 'Ce temps simple ne montre pas que l’action est achevée.'],
          [a.autre, 'Cette forme composée change aussi l’époque de l’action.'],
        ],
        {
          prompt: `Écris le verbe « ${a.infinitif} » à l’aspect accompli : « ${sujet} …${a.suite ? `${a.suite}.` : ''} »`,
          figure: texte([a.simple], 'La phrase au temps simple'),
          hint: 'Garde la même époque et passe au temps composé qui correspond.',
          etapes: [
            `Nomme le temps de « ${a.verbeSimple} ».`,
            'Mets l’auxiliaire « avoir » à ce même temps.',
            `Ajoute le participe passé de « ${a.infinitif} ».`,
          ],
        },
      );
    }
    default: {
      const [m1, m2] = pickN(rng, MELANGES, 2) as [Melange, Melange];
      const a = rng.pick(ACCOMPLIS);
      const passe = (m: Melange, cote: Cote) => ({
        phrase: trouer(m, cote, `${m[cote].infinitif}, ${ASPECT_DE[cote]}`),
        infinitif: m[cote].infinitif,
        justes: avecRectifiee(m[cote].forme),
      });
      const lignes = rng.shuffle([
        passe(m1, 'cours'),
        passe(m2, 'entier'),
        {
          phrase: `${a.simple} Action achevée à la même époque : ${a.sujet.toLowerCase()} … (${a.infinitif}, aspect accompli)${a.suite}.`,
          infinitif: a.infinitif,
          justes: [a.compose, `${a.sujet.toLowerCase()} ${a.compose}`],
        },
      ]);
      return completer(
        lignes.map((l, i) => aEcrire(`Ligne ${i + 1}, « ${l.infinitif} » :`, ...l.justes)),
        {
          prompt:
            'Lis le texte. Écris chaque verbe à l’aspect demandé. Pour « borné » ou « non borné », emploie un temps simple du passé.',
          figure: texte(lignes.map((l) => l.phrase)),
          hint: 'Pour chaque ligne, demande-toi : action en entier, en cours ou achevée ?',
          etapes: [
            POURQUOI.entier,
            POURQUOI.cours,
            'Pour « accompli », prends le temps composé de la même époque, car l’action est achevée.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 3. Valeurs du subjonctif ─────────────────────────

const VALEURS_SUBJ = Object.keys(NOMS_SUBJ) as ValeurSubj[];
const WHY_SUBJ: Readonly<Record<ValeurSubj, string>> = {
  souhait: 'Un souhait dit ce que l’on espère voir arriver.',
  regret: 'Un regret montre que l’on est déçu d’un fait.',
  doute: 'Un doute montre que l’on n’est pas sûr.',
  ordre: 'Un ordre demande à quelqu’un d’agir.',
  anticipation: 'Une anticipation parle d’une action attendue, après « avant que ».',
};
const CHERCHE_SUBJ: Readonly<Record<ValeurSubj, string>> = {
  souhait: 'Demande-toi si la personne espère que cela arrive.',
  regret: 'Demande-toi si la personne est déçue de ce fait.',
  doute: 'Demande-toi si la personne est sûre de ce qu’elle dit.',
  ordre: 'Demande-toi si la personne veut faire agir quelqu’un.',
  anticipation: 'Repère « avant que » : une action est attendue ensuite.',
};
const etapesSubj = (s: PhraseSubj) => [`Repère le verbe au subjonctif : « ${s.verbe} ».`, CHERCHE_SUBJ[s.valeur]];
const piegesSubj = (valeur: ValeurSubj, faux: readonly ValeurSubj[]) =>
  faux.filter((v) => v !== valeur).map((v) => [NOMS_SUBJ[v], WHY_SUBJ[v]] as const);
const LIBRES = SUBJONCTIFS.filter((s) => !s.annoncee);

function subjonctifDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const typiques: ValeurSubj[] = ['souhait', 'regret', 'ordre'];
      const s = rng.pick(SUBJONCTIFS.filter((x) => typiques.includes(x.valeur)));
      return qcm(rng, NOMS_SUBJ[s.valeur], piegesSubj(s.valeur, typiques), {
        prompt: `Choisis ce qu’exprime le subjonctif dans « ${s.phrase} »`,
        hint: 'Imagine le ton de la personne qui parle.',
        etapes: etapesSubj(s),
      });
    }
    case 2: {
      const s = rng.pick(SUBJONCTIFS);
      const faux = pickN(
        rng,
        VALEURS_SUBJ.filter((v) => v !== s.valeur),
        3,
      );
      return qcm(rng, NOMS_SUBJ[s.valeur], piegesSubj(s.valeur, faux), {
        prompt: `Quelle est la valeur de « ${s.verbe} » ? « ${s.phrase} »`,
        hint: 'Cherche l’attitude de la personne qui parle.',
        etapes: etapesSubj(s),
      });
    }
    case 3: {
      const s = rng.pick(LIBRES);
      return saisie(
        ECRITURES_SUBJ[s.valeur],
        VALEURS_SUBJ.filter((v) => v !== s.valeur).map((v) => [v, WHY_SUBJ[v]] as const),
        {
          prompt: 'Écris la valeur du subjonctif dans cette phrase, en un mot.',
          figure: texte([s.phrase]),
          hint: 'Nomme ce que ressent ou veut la personne qui parle.',
          etapes: etapesSubj(s),
        },
      );
    }
    case 4: {
      const lignes = unParValeur(rng, VALEURS_SUBJ, LIBRES);
      return relier(
        rng,
        rng.shuffle(lignes).map((s) => ({ gauche: s.phrase, droite: NOMS_SUBJ[s.valeur], cle: `« ${s.verbe} »` })),
        {
          prompt: 'Relie chaque phrase à la valeur de son subjonctif.',
          figure: phrasesALire(lignes),
          hint: 'Chaque valeur sert une seule fois.',
          etapes: [
            'Repère d’abord « avant que » et les phrases qui commandent.',
            'Cherche ensuite les mots qui montrent une hésitation.',
            'Compare enfin la déception et l’espoir dans les deux dernières phrases.',
          ],
        },
      );
    }
    default: {
      const choisies = pickN(rng, VALEURS_SUBJ, 3).map((v) => rng.pick(LIBRES.filter((s) => s.valeur === v)));
      const ind = rng.pick(INDICATIFS);
      const aucun = 'aucun subjonctif : indicatif';
      const lignes = rng.shuffle([
        ...choisies.map((s) => ({ phrase: s.phrase, verbe: s.verbe, bon: NOMS_SUBJ[s.valeur] })),
        { phrase: ind.phrase, verbe: ind.verbe, bon: aucun },
      ]);
      return completer(
        lignes.map((l, i) =>
          aChoisir(`Ligne ${i + 1}, « ${l.verbe} » :`, [...VALEURS_SUBJ.map((v) => NOMS_SUBJ[v]), aucun], l.bon),
        ),
        {
          prompt: 'Lis le texte. Choisis la valeur du verbe cité, ou signale l’indicatif.',
          figure: texte(lignes.map((l) => l.phrase)),
          hint: 'Une ligne ne contient pas de subjonctif : compare les formes.',
          etapes: [
            'Vérifie chaque verbe : subjonctif ou indicatif ?',
            'Remplace le verbe par « faire » : « fasse » ou « fassions » signalent un subjonctif.',
            'Demande-toi l’attitude : espoir, déception, hésitation, commande ou attente.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 4. Verbes irréguliers ─────────────────────────

const COURANTS: readonly Irregulier[] = ['être', 'avoir', 'aller', 'faire'];
const SIMPLES: readonly Temps[] = ['present', 'imparfait', 'futur'];
const TOUS_LES_TEMPS = Object.keys(NOM_TEMPS) as Temps[];
const SUJETS = ['Je', 'Tu', 'Il', 'Elle', 'Nous', 'Vous', 'Ils', 'Elles'] as const;
const PERSONNE_DE: Readonly<Record<(typeof SUJETS)[number], number>> = {
  Je: 0,
  Tu: 1,
  Il: 2,
  Elle: 2,
  Nous: 3,
  Vous: 4,
  Ils: 5,
  Elles: 5,
};
const NOM_PERSONNE = [
  'la 1re personne du singulier',
  'la 2e personne du singulier',
  'la 3e personne du singulier',
  'la 1re personne du pluriel',
  'la 2e personne du pluriel',
  'la 3e personne du pluriel',
] as const;

interface Cible {
  readonly verbe: Irregulier;
  readonly temps: Temps;
  readonly sujet: (typeof SUJETS)[number];
  readonly forme: string;
}

const tirer = (
  rng: Rng,
  verbes: readonly Irregulier[],
  temps: readonly Temps[],
  sujets: readonly (typeof SUJETS)[number][] = SUJETS,
): Cible => {
  const verbe = rng.pick(verbes);
  const t = rng.pick(temps);
  const sujet = rng.pick(sujets);
  return { verbe, temps: t, sujet, forme: formeDe(verbe, t, PERSONNE_DE[sujet]) };
};

/** Erreurs typiques : la même personne à un autre temps, puis une autre personne au même temps. */
function fauxVerbe(c: Cible, temps: readonly Temps[] = TOUS_LES_TEMPS): (readonly [string, string])[] {
  const p = PERSONNE_DE[c.sujet];
  return [
    ...temps
      .filter((t) => t !== c.temps)
      .map((t) => [formeDe(c.verbe, t, p), `C’est la forme du temps : ${NOM_TEMPS[t]}.`] as const),
    ...[0, 1, 2, 3, 4, 5]
      .filter((i) => i !== p)
      .map((i) => {
        const f = formeDe(c.verbe, c.temps, i);
        const personnes = NOM_PERSONNE.filter((_, j) => formeDe(c.verbe, c.temps, j) === f);
        return [f, `C’est la forme de ${personnes.join(' et de ')}.`] as const;
      }),
  ].filter(([f]) => f !== c.forme);
}

/** Une forme, écrite avec ou sans son pronom. */
const ecrituresVerbe = (c: Cible): string[] => ecritures(c.forme, avecPronom(c.sujet.toLowerCase(), c.forme));

const etapesVerbe = (c: Cible) => [
  `Cherche la personne : « ${c.sujet} » désigne ${NOM_PERSONNE[PERSONNE_DE[c.sujet]]}.`,
  `Conjugue le verbe « ${c.verbe} » (${NOM_TEMPS[c.temps]}) jusqu’à cette personne.`,
];

function qcmVerbe(rng: Rng, c: Cible, nombre: number, temps: readonly Temps[], hint: string): QuestionDraft {
  const faux = [...new Map(fauxVerbe(c, temps).map((f) => [f[0], f])).values()];
  return qcm(rng, c.forme, pickN(rng, faux, nombre - 1), {
    prompt: `Choisis la forme de « ${c.verbe} » (${NOM_TEMPS[c.temps]}) : « ${c.sujet} … »`,
    hint,
    etapes: etapesVerbe(c),
  });
}

function saisieVerbe(c: Cible, temps: readonly Temps[], hint: string): QuestionDraft {
  return saisie(ecrituresVerbe(c), fauxVerbe(c, temps), {
    prompt: `Écris la forme de « ${c.verbe} » (${NOM_TEMPS[c.temps]}) : « ${c.sujet} … »`,
    hint,
    etapes: etapesVerbe(c),
  });
}

function irreguliersDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return qcmVerbe(rng, tirer(rng, COURANTS, ['present']), 3, ['present'], 'Récite le verbe à voix basse.');
    case 2:
      return qcmVerbe(
        rng,
        tirer(rng, ['venir', 'voir', 'pouvoir', 'vouloir', 'prendre', 'dire', 'tenir', 'mettre'], SIMPLES),
        4,
        SIMPLES,
        'Vérifie le temps, puis la terminaison de la personne.',
      );
    case 3:
      return saisieVerbe(
        tirer(rng, IRREGULIERS, SIMPLES),
        SIMPLES,
        'Cherche le radical du verbe à ce temps, puis ajoute la terminaison.',
      );
    case 4: {
      const passe = rng.next() < 0.5;
      const verbes: readonly Irregulier[] = [
        'savoir',
        'devoir',
        'recevoir',
        'courir',
        'mourir',
        'envoyer',
        'venir',
        'tenir',
        'voir',
        'être',
        'avoir',
        'faire',
      ];
      const c = passe
        ? tirer(rng, verbes, ['passeSimple'], ['Il', 'Elle', 'Ils', 'Elles'])
        : tirer(rng, verbes, ['conditionnel']);
      return saisieVerbe(c, TOUS_LES_TEMPS, 'Le radical change souvent : pense au verbe entier.');
    }
    default: {
      const lignes: (typeof CONTEXTES)[number][] = [];
      for (const c of rng.shuffle(CONTEXTES)) {
        if (lignes.length < 3 && !lignes.some((l) => l.temps === c.temps)) lignes.push(c);
      }
      return completer(
        lignes.map((l, i) => aEcrire(`Ligne ${i + 1}, « ${l.verbe} » :`, formeDe(l.verbe, l.temps, l.personne))),
        {
          prompt: 'Lis le texte. Écris le verbe de chaque ligne au temps indiqué.',
          figure: texte(lignes.map((l) => `${l.avant} … (${l.verbe}, ${NOM_TEMPS[l.temps]})${l.apres}`)),
          hint: 'Pour chaque ligne : sujet, temps, puis radical du verbe.',
          etapes: lignes.map(
            (l) => `Trouve la forme de « ${l.verbe} » (${NOM_TEMPS[l.temps]}) pour ${at(NOM_PERSONNE, l.personne)}.`,
          ),
        },
      );
    }
  }
}

export const F4_MODES: readonly Skill[] = [
  notion4e({
    id: 'f4-valeurs-conditionnel',
    title: 'Les valeurs du conditionnel',
    memo: [
      'Le **conditionnel** peut montrer un futur vu depuis le passé : « Je pensais qu’il neigerait. »',
      'Il peut aussi exprimer une **hypothèse**, une information incertaine, une demande polie ou un jeu.',
    ],
    faits: faitsModes4e(
      'cond-programme',
      'cond-indicatif',
      'cond-futur-passe',
      'cond-hypothese',
      'cond-eventualite',
      'cond-doute',
      'cond-temporelle',
      'cond-attenuation',
      'cond-latin',
    ),
    sens: SENS_MODES_4E.conditionnel,
    generate: conditionnelDraft,
  }),
  notion4e({
    id: 'f4-aspect',
    title: 'L’aspect : borné ou non, accompli ou non',
    memo: [
      'L’**aspect** est la façon de montrer une action. Le passé simple la montre en entier (**aspect borné**), l’imparfait en cours (**aspect non borné**).',
      'Un temps composé montre l’**aspect accompli** : « Il a plu. »',
    ],
    faits: faitsModes4e('aspect-programme', 'aspect-duree', 'aspect-borne', 'aspect-accompli', 'aspect-latin'),
    sens: SENS_MODES_4E.aspect,
    generate: aspectDraft,
  }),
  notion4e({
    id: 'f4-valeurs-subjonctif',
    title: 'Les valeurs du subjonctif',
    memo: [
      'Le **subjonctif** montre l’attitude de celui qui parle : **souhait**, regret, doute ou ordre.',
      'Après « avant que », il marque l’**anticipation** : « Sortons avant qu’il neige. »',
    ],
    faits: faitsModes4e(
      'subj-programme',
      'subj-modales',
      'subj-liste',
      'subj-anticipation',
      'subj-independante',
      'subj-latin',
    ),
    sens: SENS_MODES_4E.subjonctif,
    generate: subjonctifDraft,
  }),
  notion4e({
    id: 'f4-verbes-irreguliers',
    title: 'Conjuguer les principaux verbes irréguliers',
    memo: [
      'Un **verbe irrégulier** peut changer de **radical** : « nous allons », « ils vont », « j’irai ».',
      'Vérifie toujours le temps, la personne, puis la terminaison.',
    ],
    faits: faitsModes4e('irr-programme', 'irr-radicaux', 'irr-trois', ...IRREGULIERS.map((v) => `conj-${v}`)),
    sens: SENS_MODES_4E.irreguliers,
    generate: irreguliersDraft,
  }),
];
