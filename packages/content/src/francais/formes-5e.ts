import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Sens, Skill } from '../types.ts';
import { at, document, pickN } from './outils.ts';
import { capitale, ecrit, gras, melangeDroite, qcm, saisie, type Piege } from './outils-5e.ts';
import { SUJETS_C, SUJETS_TIERS, type SujetC, type VerbeCompose } from './conjugaison-6e.donnees.ts';
import { passeSimple, type VerbePs } from './passe-simple.donnees.ts';
import { avecSujet, forme, type Personne, type Verbe } from './present.donnees.ts';
import { conjugue, type VerbeTemps } from './temps.donnees.ts';
import {
  FAUTES_PRESENT,
  FINS5,
  INDICATIF,
  IRREGULIERS5,
  PERSONNES_IMP5,
  RECITS_ANTERIEURS,
  RECITS_COMPOSES,
  RECITS_IMPARFAIT,
  RECITS_IRREGULIERS,
  RECITS_SIMPLES,
  REGULIERS_ER5,
  REGULIERS_IR5,
  SENS_FORMES,
  TOUS5,
  VERBES_AVOIR5,
  VERBES_ETRE5,
  compose5,
  faitFormes,
  forme5,
  formes5,
  participe5,
  sourcesFormes,
  type Recit5,
  type TempsCompose5,
  type TempsSimple5,
  type TrouC,
  type Verbe5,
  type VerbeEr5,
} from './formes-5e.donnees.ts';

/**
 * Chapitre « Formes verbales » (5e). Programme de français du cycle 4 (arrêté du 18 février 2026), cinquième :
 * composition des formes verbales, temps simples et composés, passé antérieur et futur antérieur, radicaux.
 */
const programme = (id: string) =>
  `Programme de français du cycle 4 (arrêté du 18 février 2026), 5e — « ${faitFormes(id).citation} »`;

const PERSONNES: readonly Personne[] = ['je', 'tu', 'il', 'nous', 'vous', 'ils'];
const LETTRES = ['A', 'B', 'C'];

/** « il chantait », « j’aimais » : la forme précédée de son pronom. */
const conjuguee = (p: Personne, f: string) => avecSujet(p, f);
/** Écritures d'une forme : seule, ou précédée de son pronom. */
const avecOuSansSujet = (sujet: string, f: readonly string[]) => [...f, ...f.map((x) => avecSujet(sujet, x))];
/** À l'impératif, le point d'exclamation est facultatif. */
const avecExclamation = (f: readonly string[]) => f.flatMap((x) => [x, `${x} !`, `${x}!`]);

// ───────────────────────── 1. Radical et terminaison ─────────────────────────

type TempsDecoupe = 'présent' | 'imparfait' | 'futur simple';
const TEMPS_DECOUPE: readonly TempsDecoupe[] = ['présent', 'imparfait', 'futur simple'];
const radicalDe = (v: VerbeEr5) => v.slice(0, -2);

export function decoupeEr(t: TempsDecoupe, v: VerbeEr5, p: Personne) {
  const f = forme5(t, v, p);
  const radical = radicalDe(v);
  return { forme: f, radical, terminaison: f.slice(radical.length) };
}
const marquesImparfait = (p: Personne) => ({
  temps: p === 'nous' || p === 'vous' ? 'i' : 'ai',
  personne: ({ je: 's', tu: 's', il: 't', nous: 'ons', vous: 'ez', ils: 'ent' } as const)[p],
});
const ecrituresRadical = (r: string) => [r, `${r}-`];
const ecrituresTerm = (t: string) => [t, `-${t}`];
const ecrituresMarque = (m: string) => [m, `-${m}`, `${m}-`, `-${m}-`];

const IMPARFAIT_L4: readonly Verbe5[] = [
  ...REGULIERS_ER5,
  ...REGULIERS_IR5,
  'être',
  'faire',
  'voir',
  'dire',
  'venir',
  'prendre',
];

function radicalDraft(rng: Rng, level: Level): QuestionDraft {
  const v = rng.pick(REGULIERS_ER5);
  switch (level) {
    case 1: {
      const d = decoupeEr(rng.pick(TEMPS_DECOUPE), v, rng.pick(PERSONNES));
      return qcm(
        rng,
        `Choisis le radical de « ${d.forme} » (verbe ${v}).`,
        [
          d.radical,
          [
            `${d.radical}${d.terminaison.charAt(0)}`,
            'Tu as pris une lettre de trop : elle fait partie de la fin qui change.',
          ],
          [d.terminaison, 'C’est la fin du verbe, celle qui change selon le temps et la personne.'],
        ],
        'Cherche la partie qui reste la même dans les formes du verbe.',
        [`Compare « ${d.forme} » avec l’infinitif « ${v} ».`, 'Garde le début commun, qui porte le sens du verbe.'],
      );
    }
    case 2: {
      let d = decoupeEr(rng.pick(TEMPS_DECOUPE), v, rng.pick(PERSONNES));
      while (d.terminaison.length < 2) d = decoupeEr(rng.pick(TEMPS_DECOUPE), v, rng.pick(PERSONNES));
      return qcm(
        rng,
        `Choisis la terminaison de « ${d.forme} » (verbe ${v}).`,
        [
          d.terminaison,
          [d.terminaison.slice(1), 'Il manque le début de la terminaison.'],
          [`${d.radical.slice(-1)}${d.terminaison}`, 'Tu as pris la dernière lettre du radical.'],
          [d.forme, 'C’est le verbe entier : le radical n’appartient pas à la terminaison.'],
        ],
        'Enlève d’abord le radical, puis regarde ce qui reste.',
        [`Repère le radical grâce à l’infinitif « ${v} ».`, 'Garde tout ce qui suit le radical.'],
      );
    }
    case 3: {
      const t = rng.pick(TEMPS_DECOUPE);
      const p = rng.pick(PERSONNES);
      const d = decoupeEr(t, v, p);
      return {
        prompt: `Découpe « ${conjuguee(p, d.forme)} » (verbe ${v}) : écris le radical, puis la terminaison.`,
        answer: {
          kind: 'cloze',
          parts: ['Radical : ', ' ; terminaison : ', '.'],
          blanks: [ecrit(ecrituresRadical(d.radical)), ecrit(ecrituresTerm(d.terminaison))],
        },
        traps: [],
        hint: 'Le radical porte le sens, la terminaison indique le temps et la personne.',
        steps: [
          `Compare la forme avec l’infinitif « ${v} ».`,
          'Sépare le début commun de la fin qui change.',
          `Retiens : ${gras([d.radical, d.terminaison])}.`,
        ],
      };
    }
    case 4: {
      const w = rng.pick(IMPARFAIT_L4);
      const p = rng.pick(PERSONNES);
      const f = forme5('imparfait', w, p);
      const m = marquesImparfait(p);
      return {
        prompt: `Observe « ${conjuguee(p, f)} », à l’imparfait. Écris la marque de temps, puis la marque de personne.`,
        answer: {
          kind: 'cloze',
          parts: ['Marque de temps : ', ' ; marque de personne : ', '.'],
          blanks: [ecrit(ecrituresMarque(m.temps)), ecrit(ecrituresMarque(m.personne))],
        },
        traps: [],
        hint: 'La terminaison contient deux marques : l’une pour le temps, l’autre pour la personne.',
        steps: [
          'Regarde la fin du verbe, après le radical.',
          'Sépare la marque de l’imparfait de la marque de la personne.',
          `Retiens : ${gras([m.temps, m.personne])}.`,
        ],
      };
    }
    default: {
      const r = rng.pick(RECITS_IMPARFAIT);
      const trous = rng.shuffle(r.trous);
      const infos = trous.map((t) => {
        const w = t.v as VerbeEr5;
        const f = forme5('imparfait', w, t.p);
        return { w, f, radical: radicalDe(w), ...marquesImparfait(t.p), t };
      });
      return {
        prompt: 'Lis le texte. Découpe chaque verbe suivi d’une lettre : radical, marque de temps, marque de personne.',
        figure: document(
          r.titre,
          infos.map((x, i) => `${x.t.avant} ${x.f} (${at(LETTRES, i)}) ${x.t.apres}`),
        ),
        answer: {
          kind: 'cloze',
          parts: ['(A) ', ' + ', ' + ', '. (B) ', ' + ', ' + ', '. (C) ', ' + ', ' + ', '.'],
          blanks: infos.flatMap((x) => [
            ecrit(ecrituresRadical(x.radical)),
            ecrit(ecrituresMarque(x.temps)),
            ecrit(ecrituresMarque(x.personne)),
          ]),
        },
        traps: [],
        hint: 'Traite un verbe à la fois : le début, puis les deux marques de la fin.',
        steps: [
          'Repère les trois verbes suivis d’une lettre.',
          'Trouve le radical grâce à l’infinitif de chaque verbe.',
          'Sépare ensuite la marque de temps de la marque de personne.',
          `Retiens : ${infos.map((x) => `**${x.radical} + ${x.temps} + ${x.personne}**`).join(' ; ')}.`,
        ],
      };
    }
  }
}

// ───────────────────────── 2. Temps simples ─────────────────────────

const NOM_TEMPS: Record<TempsSimple5, string> = {
  présent: 'Présent',
  imparfait: 'Imparfait',
  'futur simple': 'Futur simple',
  'passé simple': 'Passé simple',
  'conditionnel présent': 'Conditionnel présent',
  'impératif présent': 'Impératif présent',
};
const REPERE_TEMPS: Record<TempsSimple5, string> = {
  présent: 'Au présent, la terminaison ne montre ni -ai- ni r de futur.',
  imparfait: 'L’imparfait se reconnaît à -ai- ou -i- avant la marque de personne.',
  'futur simple': 'Le futur simple montre un r avant -ai, -as, -a, -ons, -ez, -ont.',
  'passé simple': 'Le passé simple a des fins à part, comme -ai, -a, -âmes, -èrent, -is, -us.',
  'conditionnel présent': 'Le conditionnel réunit le r du futur et les fins de l’imparfait.',
  'impératif présent': 'L’impératif donne un ordre et s’écrit sans pronom sujet.',
};

const AU_TEMPS: Record<TempsSimple5, string> = {
  présent: 'au présent',
  imparfait: 'à l’imparfait',
  'futur simple': 'au futur simple',
  'passé simple': 'au passé simple',
  'conditionnel présent': 'au conditionnel présent',
  'impératif présent': 'à l’impératif présent',
};

/** Vrai si une seule des formes de l'indicatif s'écrit ainsi. */
const univoque = (t: TempsSimple5, v: Verbe5, p: Personne) =>
  INDICATIF.every((u) => u === t || !formes5(u, v, p).includes(forme5(t, v, p)));

function tirerForme(rng: Rng, temps: readonly TempsSimple5[]) {
  for (;;) {
    const t = rng.pick(temps);
    const v = rng.pick(TOUS5);
    const p = rng.pick(PERSONNES);
    if (univoque(t, v, p)) return { t, v, p, f: forme5(t, v, p) };
  }
}

/** Erreurs typiques : la forme d'un autre temps. */
const autresTemps = (t: TempsSimple5, v: Verbe5, p: Personne): Piege[] =>
  INDICATIF.filter((u) => u !== t).map((u) => [
    forme5(u, v, p),
    `C’est la forme du temps « ${NOM_TEMPS[u].toLowerCase()} », pas celle demandée.`,
  ]);

/** Parties d’un texte à trous : après chaque trou, le verbe et le temps demandés, puis la suite. */
function parties(trous: readonly { avant: string; v: string; t: string; apres: string }[]): string[] {
  const suites = trous.map((x, i) => {
    const suivant = trous[i + 1];
    return ` (${x.v}, ${x.t}) ${x.apres}${suivant ? ` ${suivant.avant} ` : ''}`;
  });
  return [`${at(trous, 0).avant} `, ...suites];
}

function recitSimple(recits: readonly Recit5[], rng: Rng): QuestionDraft {
  const r = rng.pick(recits);
  const reponses = r.trous.map((x) => formes5(x.t, x.v, x.p));
  return {
    prompt: `Complète le texte « ${r.titre} » : conjugue chaque verbe au temps indiqué.`,
    answer: {
      kind: 'cloze',
      parts: parties(r.trous),
      blanks: reponses.map((f) => ecrit(f)),
    },
    traps: [],
    hint: 'Pour chaque trou, repère le sujet, puis le temps demandé.',
    steps: [
      'Lis chaque phrase et trouve le sujet du verbe.',
      'Rappelle-toi la forme du radical pour le temps indiqué.',
      'Ajoute la terminaison qui convient à la personne.',
      `Écris : ${gras(reponses.map((f) => at(f, 0)))}.`,
    ],
  };
}

function simplesDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
    case 2: {
      const choix: readonly TempsSimple5[] =
        level === 1
          ? ['présent', 'imparfait', 'futur simple']
          : ['imparfait', 'futur simple', 'passé simple', 'conditionnel présent'];
      const x = tirerForme(rng, choix);
      return qcm(
        rng,
        `Choisis le temps de « ${conjuguee(x.p, x.f)} » (verbe ${x.v}).`,
        [NOM_TEMPS[x.t], ...choix.filter((t) => t !== x.t).map((t) => [NOM_TEMPS[t], REPERE_TEMPS[t]] as const)],
        'Observe la fin du verbe, juste après le radical.',
        [`Regarde la forme « ${x.f} ».`, `Cherche les marques de temps dans la terminaison. ${REPERE_TEMPS[x.t]}`],
      );
    }
    case 3: {
      const t = rng.pick(['présent', 'imparfait', 'futur simple'] as const);
      const v = rng.pick([...REGULIERS_ER5, ...REGULIERS_IR5]);
      const p = rng.pick(PERSONNES);
      return saisie(
        `Conjugue « ${v} » ${AU_TEMPS[t]} avec « ${p} ».`,
        avecOuSansSujet(p, formes5(t, v, p)),
        autresTemps(t, v, p),
        'Cherche le radical du verbe, puis la terminaison de ce temps.',
        [`Repère le radical de « ${v} ».`, `Ajoute la terminaison du temps demandé pour « ${p} ».`],
      );
    }
    case 4: {
      const t = rng.pick(['passé simple', 'conditionnel présent', 'impératif présent'] as const);
      const imperatif = t === 'impératif présent';
      const v = rng.pick(imperatif ? TOUS5.filter((x) => x !== 'pouvoir') : [...IRREGULIERS5, ...REGULIERS_ER5]);
      const p: Personne = imperatif ? rng.pick(PERSONNES_IMP5) : rng.pick(PERSONNES);
      const accepted = imperatif ? avecExclamation(formes5(t, v, p)) : avecOuSansSujet(p, formes5(t, v, p));
      return saisie(
        imperatif
          ? `Écris l’ordre : « ${v} » à l’impératif présent, personne de « ${p} ».`
          : `Conjugue « ${v} » ${AU_TEMPS[t]} avec « ${p} ».`,
        accepted,
        imperatif
          ? [
              ...(p === 'tu' && (REGULIERS_ER5 as readonly Verbe5[]).includes(v)
                ? [
                    [
                      forme5('présent', v, p),
                      'À l’impératif, un verbe en -er ne prend pas de « s » avec « tu ».',
                    ] as const,
                  ]
                : []),
              [`${p} ${forme5(t, v, p)}`, 'À l’impératif, on n’écrit pas le pronom sujet.'],
              [forme5('futur simple', v, p), 'C’est un futur : l’ordre se dit à l’impératif.'],
            ]
          : autresTemps(t, v, p),
        'Attention au radical : il peut changer d’un temps à l’autre.',
        [`Rappelle-toi le radical de « ${v} » pour ce temps.`, `Ajoute la terminaison qui convient à « ${p} ».`],
      );
    }
    default:
      return recitSimple(RECITS_SIMPLES, rng);
  }
}

// ───────────────────────── 3. Temps composés ─────────────────────────

const NOM_COMPOSE: Record<TempsCompose5, string> = {
  'passé composé': 'Passé composé',
  'plus-que-parfait': 'Plus-que-parfait',
  'passé antérieur': 'Passé antérieur',
  'futur antérieur': 'Futur antérieur',
};
const AUXILIAIRE_AU: Record<TempsCompose5, string> = {
  'passé composé': 'Au passé composé, l’auxiliaire est au présent.',
  'plus-que-parfait': 'Au plus-que-parfait, l’auxiliaire est à l’imparfait.',
  'passé antérieur': 'Au passé antérieur, l’auxiliaire est au passé simple.',
  'futur antérieur': 'Au futur antérieur, l’auxiliaire est au futur simple.',
};

const pronom = (s: SujetC) => s.texte.toLowerCase();
const sujetsPronoms = SUJETS_C.filter((s) => ['il', 'elle', 'nous', 'vous', 'ils', 'elles'].includes(pronom(s)));
const pronomsTiers = SUJETS_TIERS.filter((s) => ['il', 'elle', 'ils', 'elles'].includes(pronom(s)));
const finDe = (v: VerbeCompose) => FINS5[v] ?? '';
const phraseC = (s: SujetC, f: string, v: VerbeCompose) => `${capitale(pronom(s))} ${f} ${finDe(v)}.`;
const ecrituresC = (s: SujetC, f: string) => [f, `${pronom(s)} ${f}`];
const estEtre = (v: VerbeCompose) => VERBES_ETRE5.includes(v);

function recitComposeDraft(
  titre: string,
  trous: readonly TrouC[],
  hint: string,
  steps: readonly string[],
): QuestionDraft {
  const reponses = trous.map((x) => compose5(x.t, x.v, x.s));
  return {
    prompt: `Complète le texte « ${titre} » : conjugue chaque verbe au temps indiqué.`,
    answer: { kind: 'cloze', parts: parties(trous), blanks: reponses.map((f) => ecrit([f])) },
    traps: [],
    hint,
    steps: [...steps, `Écris : ${gras(reponses)}.`],
  };
}

const AIDE_COMPOSE = 'Choisis l’auxiliaire, conjugue-le au bon temps, puis ajoute le participe passé.';

function composesDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const s = rng.pick(sujetsPronoms);
      const choix = ['présent', 'passé composé', 'plus-que-parfait'] as const;
      const t = rng.pick(choix);
      // Au présent, on écarte les formes qui s’écrivent comme au passé simple (« il finit »).
      const v = rng.pick(
        VERBES_AVOIR5.filter(
          (x) => t !== 'présent' || forme(x as Verbe, s.personne) !== passeSimple(x as VerbePs, s.personne),
        ),
      );
      const f = t === 'présent' ? forme(v as Verbe, s.personne) : compose5(t, v, s);
      const nom = (x: (typeof choix)[number]) => (x === 'présent' ? 'Présent' : NOM_COMPOSE[x]);
      return {
        ...qcm(
          rng,
          `Choisis le temps du verbe « ${v} » dans la phrase.`,
          [
            nom(t),
            ...choix
              .filter((x) => x !== t)
              .map(
                (x) =>
                  [nom(x), x === 'présent' ? 'Au présent, le verbe tient en un seul mot.' : AUXILIAIRE_AU[x]] as const,
              ),
          ],
          'Compte les mots du verbe, puis regarde le temps du premier.',
          [
            'Cherche si le verbe a un auxiliaire, « avoir » ou « être ».',
            'Regarde à quel temps est conjugué le premier mot du verbe.',
          ],
        ),
        figure: document('La phrase', [phraseC(s, f, v)]),
      };
    }
    case 2: {
      const etre = rng.next() < 0.5;
      const v = rng.pick(etre ? VERBES_ETRE5 : VERBES_AVOIR5);
      const s = rng.pick(pronomsTiers);
      const t = rng.pick(['passé composé', 'plus-que-parfait'] as const);
      const autre = t === 'passé composé' ? 'plus-que-parfait' : 'passé composé';
      const bon = compose5(t, v, s);
      const aux = bon.split(' ')[0] ?? '';
      const inf: Piege = [`${aux} ${v}`, 'Après l’auxiliaire, on écrit le participe passé, pas l’infinitif.'];
      const trois: readonly Piege[] = etre
        ? [
            [
              `${compose5(t, 'chanter', s).split(' ')[0]} ${participe5(v)}`,
              `« ${v} » forme ses temps composés avec « être ».`,
            ],
            inf,
          ]
        : [[conjugue('imparfait', v as VerbeTemps, s.personne), 'C’est un temps simple : il faut un auxiliaire.'], inf];
      return qcm(
        rng,
        `Choisis « ${v} » au ${t} avec « ${pronom(s)} ».`,
        [bon, [compose5(autre, v, s), AUXILIAIRE_AU[autre]], ...trois],
        AIDE_COMPOSE,
        [`Demande-toi quel auxiliaire prend « ${v} ».`, `Rappelle-toi la règle. ${AUXILIAIRE_AU[t]}`],
      );
    }
    case 3: {
      const v = rng.pick(VERBES_AVOIR5);
      const s = rng.pick(sujetsPronoms);
      const t = rng.pick(['passé composé', 'plus-que-parfait'] as const);
      const autre = t === 'passé composé' ? 'plus-que-parfait' : 'passé composé';
      return saisie(
        `Conjugue « ${v} » au ${t} avec « ${pronom(s)} ».`,
        ecrituresC(s, compose5(t, v, s)),
        [[compose5(autre, v, s), AUXILIAIRE_AU[autre]]],
        AIDE_COMPOSE,
        [
          'Choisis l’auxiliaire « avoir ».',
          `Rappelle-toi la règle. ${AUXILIAIRE_AU[t]}`,
          `Ajoute le participe passé de « ${v} ».`,
        ],
      );
    }
    case 4: {
      const negation = rng.next() < 0.5;
      // Une seule difficulté ajoutée : la négation (avec « avoir ») ou l’accord (avec « être »).
      const v = rng.pick(negation ? VERBES_AVOIR5 : VERBES_ETRE5);
      const s = rng.pick(pronomsTiers);
      const t = rng.pick(['passé composé', 'plus-que-parfait'] as const);
      const positif = compose5(t, v, s);
      const [aux = '', participe = ''] = positif.split(' ');
      const f = negation ? `n’${aux} pas ${participe}` : positif;
      const accepted = negation ? [...ecrituresC(s, f), ...ecrituresC(s, f.replace('’', "'"))] : ecrituresC(s, f);
      const pieges: Piege[] = negation
        ? [
            [`${aux} pas ${participe}`, 'La négation a deux mots : « ne » se place devant l’auxiliaire.'],
            [`n’${aux} ${participe} pas`, 'Place « pas » juste après l’auxiliaire.'],
          ]
        : [[`${aux} ${participe5(v)}`, 'Avec « être », le participe passé s’accorde avec le sujet.']];
      return saisie(
        `Conjugue « ${v} » au ${t}${negation ? ' à la forme négative' : ''} avec « ${pronom(s)} ».`,
        accepted,
        pieges,
        estEtre(v)
          ? 'Pense à l’accord du participe avec « être ».'
          : 'Encadre l’auxiliaire avec les deux mots de la négation.',
        [
          `Choisis l’auxiliaire de « ${v} ».`,
          `Rappelle-toi la règle. ${AUXILIAIRE_AU[t]}`,
          negation ? 'Place « ne » et « pas » autour de l’auxiliaire.' : 'Fais l’accord du participe avec le sujet.',
        ],
      );
    }
    default: {
      const r = rng.pick(RECITS_COMPOSES);
      return recitComposeDraft(r.titre, r.trous, 'Pour chaque trou : auxiliaire, temps, puis participe accordé.', [
        'Lis chaque phrase et trouve son sujet.',
        'Choisis « avoir » ou « être » pour chaque verbe.',
        'Fais l’accord du participe quand l’auxiliaire est « être ».',
      ]);
    }
  }
}

// ───────────────────────── 4. Passé antérieur et futur antérieur ─────────────────────────

type Anterieur = 'passé antérieur' | 'futur antérieur';
const ANTERIEURS: readonly Anterieur[] = ['passé antérieur', 'futur antérieur'];
const autreAnterieur = (t: Anterieur): Anterieur => (t === 'passé antérieur' ? 'futur antérieur' : 'passé antérieur');
/** Verbes à auxiliaire avoir, puis aller et venir (formes simples relevées pour les distracteurs). */
const IMITABLES: readonly VerbeCompose[] = [...VERBES_AVOIR5, 'aller', 'venir'];

const modele = (t: Anterieur, v: VerbeCompose, s: SujetC) => `Modèle (${v}, ${t}) : ${pronom(s)} ${compose5(t, v, s)}.`;

function anterieursDraft(rng: Rng, level: Level): QuestionDraft {
  const t = rng.pick(ANTERIEURS);
  const autre = autreAnterieur(t);
  switch (level) {
    case 1: {
      const v = rng.pick(IMITABLES);
      const s = rng.pick(pronomsTiers);
      const choix = [...ANTERIEURS, 'plus-que-parfait'] as const;
      const u = rng.pick(choix);
      return {
        ...qcm(
          rng,
          `Choisis le temps du verbe « ${v} » dans la phrase.`,
          [NOM_COMPOSE[u], ...choix.filter((x) => x !== u).map((x) => [NOM_COMPOSE[x], AUXILIAIRE_AU[x]] as const)],
          'Observe le temps de l’auxiliaire.',
          ['Repère l’auxiliaire devant le participe passé.', 'Demande-toi à quel temps simple il est conjugué.'],
        ),
        figure: document('La phrase', [phraseC(s, compose5(u, v, s), v)]),
      };
    }
    case 2: {
      const v = rng.pick(IMITABLES.filter((x) => x !== 'chanter'));
      const s = rng.pick(pronomsTiers);
      return {
        ...qcm(
          rng,
          `Imite le modèle : choisis « ${v} » au ${t} avec « ${pronom(s)} ».`,
          [
            compose5(t, v, s),
            [compose5(autre, v, s), AUXILIAIRE_AU[autre]],
            [compose5('plus-que-parfait', v, s), AUXILIAIRE_AU['plus-que-parfait']],
            [conjugue('futur', v as VerbeTemps, s.personne), 'C’est un temps simple : il manque l’auxiliaire.'],
          ],
          'Garde le même temps pour l’auxiliaire que dans le modèle.',
          ['Observe l’auxiliaire du modèle et son temps.', `Cherche la forme avec le participe passé de « ${v} ».`],
        ),
        figure: document('Le modèle', [modele(t, 'chanter', at(pronomsTiers, 0))]),
      };
    }
    case 3: {
      const v = rng.pick(VERBES_AVOIR5.filter((x) => x !== 'chanter'));
      const s = rng.pick(sujetsPronoms);
      return {
        ...saisie(
          `Imite le modèle : conjugue « ${v} » au ${t} avec « ${pronom(s)} ».`,
          ecrituresC(s, compose5(t, v, s)),
          [[compose5(autre, v, s), AUXILIAIRE_AU[autre]]],
          'Reprends l’auxiliaire du modèle, puis change le participe passé.',
          ['Recopie l’auxiliaire du modèle.', `Trouve le participe passé de « ${v} ».`, 'Place-le après l’auxiliaire.'],
        ),
        figure: document('Le modèle', [modele(t, 'chanter', s)]),
      };
    }
    case 4: {
      const v = rng.pick(VERBES_ETRE5.filter((x) => x !== 'arriver'));
      const [a, s] = pickN(rng, pronomsTiers, 2) as [SujetC, SujetC];
      return {
        ...saisie(
          `Imite le modèle : conjugue « ${v} » au ${t} avec « ${pronom(s)} ».`,
          ecrituresC(s, compose5(t, v, s)),
          [
            [compose5(autre, v, s), AUXILIAIRE_AU[autre]],
            [`${compose5(t, v, s).split(' ')[0]} ${participe5(v)}e`, 'Vérifie le genre et le nombre du sujet.'],
          ],
          'Change la personne de l’auxiliaire et accorde le participe.',
          [
            'Observe l’auxiliaire « être » du modèle et son temps.',
            `Conjugue-le avec « ${pronom(s)} ».`,
            'Fais l’accord du participe avec ce sujet.',
          ],
        ),
        figure: document('Le modèle', [modele(t, 'arriver', a)]),
      };
    }
    default: {
      const r = rng.pick(RECITS_ANTERIEURS);
      return {
        ...recitComposeDraft(r.titre, r.trous, 'Repère le temps demandé, puis l’auxiliaire de chaque verbe.', [
          'Lis chaque phrase et trouve le sujet.',
          'Conjugue l’auxiliaire au temps simple qui correspond.',
          'Fais l’accord du participe quand l’auxiliaire est « être ».',
        ]),
        figure: document('Les modèles', [
          modele('passé antérieur', 'chanter', at(pronomsTiers, 0)),
          modele('futur antérieur', 'chanter', at(pronomsTiers, 0)),
        ]),
      };
    }
  }
}

// ───────────────────────── 5. Verbes irréguliers à radical variable ─────────────────────────

const RADICAL_VARIE = 'Le radical de ce verbe change : récite la conjugaison avant de répondre.';
/** Au présent, trois verbes du troisième groupe de plus (relevés au primaire). */
const PRESENT_VARIABLES: readonly Verbe[] = [...IRREGULIERS5, 'partir', 'dormir', 'sortir'];

const autresPersonnes = (formeDe: (p: Personne) => string, p: Personne): Piege[] =>
  PERSONNES.filter((q) => q !== p).map((q) => [formeDe(q), `Cette forme va avec « ${q} », pas avec « ${p} ».`]);

function variableDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const [v, p, fautes] = rng.pick(FAUTES_PRESENT);
      return qcm(
        rng,
        `Choisis la forme correcte : « ${v} » au présent avec « ${p} ».`,
        [
          forme5('présent', v, p),
          ...fautes.map((x) => [x, `Cette forme n’existe pas : vérifie le radical et la fin de « ${v} ».`] as const),
        ],
        RADICAL_VARIE,
        [`Retrouve « ${v} » au présent, personne par personne.`, `Cherche la forme de la personne « ${p} ».`],
      );
    }
    case 2: {
      const t = rng.pick(['présent', 'futur simple', 'passé simple'] as const);
      const v = rng.pick(IRREGULIERS5);
      const sujets: readonly Personne[] = ['je', 'nous', 'ils'];
      const formes = sujets.map((p) => forme5(t, v, p));
      const droite = melangeDroite(rng, formes);
      return {
        prompt: `Associe chaque sujet à sa forme du verbe « ${v} » ${AU_TEMPS[t]}.`,
        answer: { kind: 'match', left: [...sujets], right: droite, pairs: formes.map((f) => droite.indexOf(f)) },
        traps: [],
        hint: 'Regarde la marque de personne à la fin de chaque forme.',
        steps: [
          'Lis la fin de chaque forme.',
          'Associe chaque terminaison à la personne qui lui convient.',
          `Retiens : ${sujets.map((p, i) => `**${p} → ${at(formes, i)}**`).join(' ; ')}.`,
        ],
      };
    }
    case 3: {
      const v = rng.pick(PRESENT_VARIABLES);
      const p = rng.pick(PERSONNES);
      const f = v === 'pouvoir' && p === 'je' ? ['peux', 'puis'] : [forme(v, p)];
      return saisie(
        `Conjugue « ${v} » au présent avec « ${p} ».`,
        avecOuSansSujet(p, f),
        autresPersonnes((q) => forme(v, q), p),
        RADICAL_VARIE,
        [`Trouve le radical de « ${v} » pour « ${p} ».`, 'Ajoute la marque de personne qui convient.'],
      );
    }
    case 4: {
      const t = rng.pick(['imparfait', 'futur simple', 'passé simple'] as const);
      const v = rng.pick(IRREGULIERS5);
      const p = rng.pick(PERSONNES);
      return saisie(
        `Conjugue « ${v} » ${AU_TEMPS[t]} avec « ${p} ».`,
        avecOuSansSujet(p, formes5(t, v, p)),
        autresTemps(t, v, p),
        'Rappelle-toi que le radical change aussi d’un temps à l’autre.',
        [`Retrouve le radical de « ${v} » à ce temps.`, `Ajoute la terminaison de « ${p} ».`],
      );
    }
    default:
      return recitSimple(RECITS_IRREGULIERS, rng);
  }
}

// ───────────────────────── Notions ─────────────────────────

interface Spec {
  id: string;
  title: string;
  memo: readonly [string, string, string];
  factId: string;
  faits: readonly string[];
  verbes: readonly string[];
  sens: Sens;
  generate: (rng: Rng, level: Level) => QuestionDraft;
}

const skill = (s: Spec): Skill => ({
  id: s.id,
  title: s.title,
  levels: 5,
  lesson: { memo: s.memo, source: programme(s.factId), sources: sourcesFormes([s.factId, ...s.faits], s.verbes) },
  sens: [s.sens],
  generate: s.generate,
});

export const F5_FORMES: readonly Skill[] = [
  skill({
    id: 'f5-radical-terminaison',
    title: 'Radical et terminaison',
    memo: [
      'Une forme verbale réunit un **radical**, qui porte le sens, et une **terminaison**.',
      'La terminaison contient une **marque de temps** et une **marque de personne**.',
      'Exemple : chant-ai-ent, à l’imparfait.',
    ],
    factId: 'v5-forme',
    faits: ['v5-radical', 'v5-desinence', 'v5-terminaison', 'v5-marques'],
    verbes: IMPARFAIT_L4,
    sens: SENS_FORMES.radical,
    generate: radicalDraft,
  }),
  skill({
    id: 'f5-temps-simples',
    title: 'Temps simples et impératif',
    memo: [
      'Un **temps simple** tient en un seul mot : « il chante », « il chantait », « il chantera ».',
      'Le **conditionnel présent** appartient à l’indicatif : « il chanterait ».',
      'L’**impératif** donne un ordre, sans pronom sujet : « Chantez ! ».',
    ],
    factId: 'v5-temps',
    faits: ['v5-imp-ordre', 'v5-imp-s', 'v5-cond'],
    verbes: TOUS5,
    sens: SENS_FORMES.simples,
    generate: simplesDraft,
  }),
  skill({
    id: 'f5-temps-composes',
    title: 'Passé composé et plus-que-parfait',
    memo: [
      'Un **temps composé** réunit un **auxiliaire** et un **participe passé**.',
      'Au **passé composé**, l’auxiliaire est au présent ; au **plus-que-parfait**, à l’imparfait.',
      'Avec « être », le participe s’accorde : « elles sont parties ».',
    ],
    factId: 'v5-temps',
    faits: ['v5-compose', 'v5-pc', 'v5-pqp'],
    verbes: [...VERBES_AVOIR5, ...VERBES_ETRE5, 'être', 'avoir'],
    sens: SENS_FORMES.composes,
    generate: composesDraft,
  }),
  skill({
    id: 'f5-passe-futur-anterieur',
    title: 'Passé antérieur et futur antérieur',
    memo: [
      'Au **passé antérieur**, l’auxiliaire est au passé simple : « il eut chanté ».',
      'Au **futur antérieur**, l’auxiliaire est au futur simple : « il aura chanté ».',
      'Conjugue en imitant un modèle, puis accorde le participe avec « être ».',
    ],
    factId: 'v5-anterieurs',
    faits: ['v5-pa', 'v5-fa', 'v5-pa-sens', 'v5-fa-sens', 'v5-compose'],
    verbes: [...IMITABLES, ...VERBES_ETRE5, 'être', 'avoir'],
    sens: SENS_FORMES.anterieurs,
    generate: anterieursDraft,
  }),
  skill({
    id: 'f5-radical-variable',
    title: 'Verbes à radical variable',
    memo: [
      'Certains verbes ont plusieurs formes de **radical** : « nous venons », « ils viennent ».',
      'Le radical change selon la personne et selon le temps : « je ferai », « je fis ».',
      'Apprends ces verbes personne par personne.',
    ],
    factId: 'v5-variation',
    faits: ['v5-deux-radicaux', 'v5-plus-radicaux', 'v5-ancien-parler'],
    verbes: PRESENT_VARIABLES,
    sens: SENS_FORMES.variation,
    generate: variableDraft,
  }),
];
