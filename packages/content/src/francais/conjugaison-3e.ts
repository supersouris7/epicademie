import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Rich, Skill } from '../types.ts';
import {
  acceptees,
  ambigu,
  CADRES_TEMPS,
  DECLENCHEURS,
  DECLENCHEURS_PASSE,
  ecrituresTemps,
  faitsConjugaison3e,
  faitsVerbes,
  forme,
  formes,
  INDICES_PASSE,
  INDICES_PRESENT,
  libelle,
  libelleAvecPrep,
  IMPERATIF_SUR,
  phraseTemps,
  SENS_CONJUGAISON_3E,
  SUITES,
  sujetEcrit,
  SUJETS_ACCORD,
  TEMPS,
  TEMPS_IRREGULIERS,
  texteForme,
  VERBES,
  VERBES_IRREGULIERS,
  VOYELLE,
  type Genre,
  type SujetAccord,
  type TempsId,
  type Verbe,
} from './conjugaison-3e.donnees.ts';
import { notion3e } from './grammaire-3e-outils.ts';
import { aEcrire, completer, qcm, saisie, segment, texte } from './grammaire-5e-outils.ts';
import { at } from './outils.ts';
import { aCompleter } from './texte-a-trous-4e.ts';

/**
 * Chapitre « Conjugaison » (3e). Programme de français du cycle 4 (BO n° 10 de 2026), troisième : « Maitriser la
 * composition des formes verbales pour identifier un temps et le conjuguer ».
 */

const GENRES: readonly Genre[] = ['m', 'f'];
const PRONOMS = ['je', 'tu', 'il', 'nous', 'vous', 'ils'] as const;

interface Tirage {
  readonly v: Verbe;
  readonly t: TempsId;
  readonly p: number;
  readonly g: Genre;
}

/** Une forme au hasard, jamais écrite comme une forme d'un autre temps du même groupe. */
function tirer(rng: Rng, verbes: readonly Verbe[], temps: readonly TempsId[], sans: readonly Verbe[] = []): Tirage {
  for (let i = 0; i < 300; i++) {
    const v = rng.pick(verbes);
    const t = rng.pick(temps);
    if (sans.includes(v) || (t === 'imp-present' && !IMPERATIF_SUR.includes(v))) continue;
    const fs = formes(v, t);
    if (fs.length === 0) continue;
    const p = rng.pick(fs).p;
    if (ambigu(v, t, p)) continue;
    return { v, t, p, g: rng.pick(GENRES) };
  }
  throw new Error('aucune forme utilisable');
}

/** Personne au hasard ; jamais « je » devant une voyelle (le « j’ » donnerait un indice dans une phrase à trou). */
function personne(rng: Rng, v: Verbe, t: TempsId, min = 0): number {
  const p = rng.int(min, 5);
  return p === 0 && VOYELLE.test(texteForme(v, t, 0)) ? rng.int(1, 5) : p;
}

// ───────────────────────── 1. Identifier tous les temps ─────────────────────────

/** « au présent de l’indicatif », « à l’imparfait de l’indicatif »… */
const DE_TEMPS = (t: TempsId): string => libelleAvecPrep(t);

const PROCHES: Readonly<Record<TempsId, readonly TempsId[]>> = {
  'ind-present': ['ind-passe-compose', 'ind-futur', 'ind-imparfait'],
  'ind-passe-compose': ['ind-present', 'ind-pqp', 'ind-passe-simple'],
  'ind-imparfait': ['ind-passe-simple', 'cond-present', 'ind-present'],
  'ind-pqp': ['ind-passe-compose', 'ind-passe-anterieur', 'ind-imparfait'],
  'ind-passe-simple': ['ind-imparfait', 'ind-passe-anterieur', 'ind-passe-compose'],
  'ind-passe-anterieur': ['ind-pqp', 'ind-passe-simple', 'ind-futur-anterieur'],
  'ind-futur': ['cond-present', 'ind-futur-anterieur', 'ind-present'],
  'ind-futur-anterieur': ['ind-futur', 'ind-passe-anterieur', 'cond-passe'],
  'cond-present': ['ind-futur', 'ind-imparfait', 'cond-passe'],
  'cond-passe': ['cond-present', 'ind-futur-anterieur', 'ind-pqp'],
  'subj-present': ['ind-present', 'subj-passe', 'ind-futur'],
  'subj-passe': ['subj-present', 'ind-passe-compose', 'cond-passe'],
  'subj-imparfait': ['subj-present', 'ind-imparfait', 'ind-passe-simple'],
  'subj-pqp': ['subj-passe', 'ind-pqp', 'subj-imparfait'],
  'imp-present': ['ind-present', 'subj-present', 'ind-futur'],
};

const T_FACILES: readonly TempsId[] = ['ind-present', 'ind-imparfait', 'ind-futur', 'ind-passe-compose'];
const T_INDICATIF: readonly TempsId[] = [
  'ind-present',
  'ind-passe-compose',
  'ind-imparfait',
  'ind-pqp',
  'ind-passe-simple',
  'ind-passe-anterieur',
  'ind-futur',
  'ind-futur-anterieur',
  'cond-present',
  'cond-passe',
];
const T_TOUS: readonly TempsId[] = [
  ...T_INDICATIF,
  'subj-present',
  'subj-passe',
  'subj-imparfait',
  'subj-pqp',
  'imp-present',
];
const V_FACILES: readonly Verbe[] = ['chanter', 'finir', 'faire', 'dire', 'mettre', 'prendre', 'voir'];

const pourquoiTemps = (faux: TempsId, bon: TempsId, verbe: string): Rich =>
  `Pas « ${libelle(faux)} » : ${TEMPS[faux].marque}. Ici, « ${verbe} » est ${DE_TEMPS(bon)} : ${TEMPS[bon].marque}.`;

const etapesTemps = (t: TempsId): Rich[] => [
  'Repère le verbe entre guillemets : s’écrit-il en un mot ou en deux mots ?',
  `Cherche sa marque : ${TEMPS[t].marque}.`,
];

const HINT_TEMPS: Rich =
  'Regarde si le verbe est seul ou précédé d’un auxiliaire, puis lis sa terminaison et le mot qui le précède.';

function identifierDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const { v, t, p, g } = tirer(rng, V_FACILES, T_FACILES);
      const ph = phraseTemps(v, t, p, g);
      const autres = rng.shuffle(T_FACILES.filter((x) => x !== t)).slice(0, 2);
      return qcm(
        rng,
        libelle(t),
        autres.map((x) => [libelle(x), pourquoiTemps(x, t, ph.ecrit)] as const),
        {
          prompt: 'Choisis le temps du verbe entre guillemets.',
          figure: texte([ph.marquee], 'La phrase'),
          hint: HINT_TEMPS,
          etapes: etapesTemps(t),
        },
      );
    }
    case 2: {
      const { v, t, p, g } = tirer(rng, VERBES, T_INDICATIF);
      const ph = phraseTemps(v, t, p, g);
      return qcm(
        rng,
        libelle(t),
        PROCHES[t].map((x) => [libelle(x), pourquoiTemps(x, t, ph.ecrit)] as const),
        {
          prompt: 'Choisis le mode et le temps du verbe entre guillemets.',
          figure: texte([ph.marquee], 'La phrase'),
          hint: HINT_TEMPS,
          etapes: etapesTemps(t),
        },
      );
    }
    case 3:
    case 4: {
      const { v, t, p, g } = tirer(rng, VERBES, level === 3 ? T_INDICATIF : T_TOUS);
      const ph = phraseTemps(v, t, p, g);
      const pieges = PROCHES[t].map((x) => [ecrituresTemps(x)[0] ?? '', pourquoiTemps(x, t, ph.ecrit)] as const);
      const nom: readonly (readonly [string, Rich])[] =
        TEMPS[t].mode === 'indicatif'
          ? []
          : [[TEMPS[t].nom, `Le mode compte aussi : ici, le verbe est au mode ${TEMPS[t].mode}.`]];
      return saisie([...ecrituresTemps(t)], [...nom, ...pieges], {
        prompt:
          level === 3
            ? 'Écris le mode (indicatif ou conditionnel) et le temps du verbe entre guillemets.'
            : 'Écris le mode et le temps du verbe entre guillemets.',
        figure: texte([ph.marquee], 'La phrase'),
        hint: HINT_TEMPS,
        etapes: etapesTemps(t),
      });
    }
    default: {
      const lignes: Tirage[] = [];
      for (let i = 0; i < 40 && lignes.length < 3; i++) {
        const x = tirer(rng, VERBES, T_TOUS);
        if (lignes.every((l) => l.t !== x.t && l.v !== x.v && TEMPS[l.t].mode !== TEMPS[x.t].mode)) lignes.push(x);
      }
      while (lignes.length < 3) {
        const x = tirer(rng, VERBES, T_TOUS);
        if (lignes.every((l) => l.t !== x.t && l.v !== x.v)) lignes.push(x);
      }
      const phrases = lignes.map((l) => phraseTemps(l.v, l.t, l.p, l.g));
      return completer(
        lignes.map((l, i) => aEcrire(`Verbe ${i + 1} :`, ...ecrituresTemps(l.t))),
        {
          prompt: 'Lis le texte. Pour chaque verbe entre guillemets, écris son mode et son temps.',
          figure: texte(
            phrases.map((ph, i) => `${i + 1}. ${ph.marquee}`),
            'Le texte',
          ),
          hint: HINT_TEMPS,
          etapes: [
            'Repère le verbe entre guillemets de la ligne : un mot ou deux mots ?',
            'Cherche sa marque (-ai-, -r-, auxiliaire, « que »…) pour trouver le temps, puis le mode.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 2. Le subjonctif présent ─────────────────────────

const V_SP_FACILES: readonly Verbe[] = ['finir', 'faire', 'prendre', 'dire', 'mettre', 'chanter'];
const V_SP_MOYENS: readonly Verbe[] = [
  'faire',
  'prendre',
  'venir',
  'voir',
  'dire',
  'mettre',
  'tenir',
  'devoir',
  'aller',
];
const V_SP_REGULIERS: readonly Verbe[] = ['chanter', 'finir', 'partir', 'dire', 'mettre'];
const V_SP_IRREGULIERS: readonly Verbe[] = [
  'être',
  'avoir',
  'aller',
  'faire',
  'pouvoir',
  'savoir',
  'voir',
  'venir',
  'tenir',
  'devoir',
  'vouloir',
  'prendre',
];
const T_CONTRASTES: readonly TempsId[] = ['ind-present', 'ind-imparfait', 'ind-futur', 'cond-present'];

const DE: Readonly<Record<string, string>> = {
  'ind-present': 'au présent de l’indicatif',
  'ind-imparfait': 'à l’imparfait de l’indicatif',
  'ind-futur': 'au futur simple de l’indicatif',
  'cond-present': 'au présent du conditionnel',
  'ind-passe-compose': 'au passé composé de l’indicatif',
  'ind-pqp': 'au plus-que-parfait de l’indicatif',
  'subj-present': 'au présent du subjonctif',
  'subj-passe': 'au passé du subjonctif',
  'subj-pqp': 'au plus-que-parfait du subjonctif',
  'ind-passe-simple': 'au passé simple de l’indicatif',
};

const pronomEcrit = (p: number, que: boolean): string => {
  const base = at(PRONOMS, p);
  return que ? (p === 0 ? 'que je' : p === 2 ? 'qu’il' : p === 5 ? 'qu’ils' : `que ${base}`) : base;
};

/** Début de phrase au subjonctif présent : « Il faut que tu ». */
function amorceSubj(rng: Rng, p: number, v: Verbe, g: Genre): string {
  const d = rng.pick(DECLENCHEURS.filter((x) => !(x.je && p === 0)));
  return `${d.texte} ${sujetEcrit(p, texteForme(v, 'subj-present', p), g, true)}`;
}

/** Radical et terminaison de la forme du subjonctif présent (« fass- » + « e »), sauf pour être et avoir. */
const TERMINAISONS_SUBJ = ['e', 'es', 'e', 'ions', 'iez', 'ent'];
function radicalSubj(v: Verbe, p: number): { radical: string; fin: string } | null {
  const f = texteForme(v, 'subj-present', p);
  const fin = at(TERMINAISONS_SUBJ, p);
  return f.endsWith(fin) && f.length > fin.length ? { radical: f.slice(0, -fin.length), fin } : null;
}

const dans = (r: Readonly<Record<string, string>>, k: string): string => {
  const v = r[k];
  if (v === undefined) throw new RangeError(`clé inconnue : ${k}`);
  return v;
};

const pourquoiSubj = (x: TempsId): string => `est ${dans(DE, x)}`;

function piegesSubj(v: Verbe, p: number, tempsPieges: readonly TempsId[]): (readonly [string, Rich])[] {
  return tempsPieges.flatMap((x) => {
    const f = formes(v, x).find((y) => y.p === p);
    return f
      ? [
          [
            at(f.variantes, 0),
            `« ${at(f.variantes, 0)} » ${pourquoiSubj(x)} : ici, la phrase demande le subjonctif présent.`,
          ] as const,
        ]
      : [];
  });
}

const etapesCompleter = (v: Verbe, p: number): Rich[] => {
  const r = radicalSubj(v, p);
  return [
    'Repère le début de la phrase : il appelle le subjonctif après « que ».',
    r
      ? `Isole le radical du subjonctif de « ${v} » à cette personne : ${r.radical}-, puis ajoute -${r.fin}.`
      : `Rappelle-toi la forme de « ${v} » : être et avoir ont un subjonctif à part, à apprendre par cœur.`,
  ];
};

function subjonctifDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
    case 2: {
      const verbes = level === 1 ? V_SP_FACILES : V_SP_MOYENS;
      for (let i = 0; i < 300; i++) {
        const v = rng.pick(verbes);
        const p = rng.int(1, 5);
        const g = rng.pick(GENRES);
        const bon = texteForme(v, 'subj-present', p);
        const candidats = (
          level === 1 ? (['ind-futur', 'ind-imparfait', 'ind-present'] as const) : T_CONTRASTES
        ).filter((t) => !forme(v, t, p).variantes.includes(bon));
        const nombre = level === 1 ? 2 : 3;
        const faux = rng.shuffle(candidats).slice(0, nombre);
        if (faux.length < nombre || new Set(faux.map((t) => texteForme(v, t, p))).size < nombre) continue;
        const amorce = amorceSubj(rng, p, v, g);
        return qcm(
          rng,
          bon,
          faux.map(
            (t) =>
              [
                texteForme(v, t, p),
                `« ${texteForme(v, t, p)} » ${pourquoiSubj(t)} : ici, la phrase demande le subjonctif présent.`,
              ] as const,
          ),
          {
            prompt: `Choisis la forme de « ${v} » au subjonctif présent qui complète la phrase.`,
            figure: texte([`${amorce}… ${SUITES[v]}.`], 'La phrase'),
            hint: 'Le début de la phrase appelle le subjonctif : écarte les formes du futur et de l’imparfait.',
            etapes: etapesCompleter(v, p),
          },
        );
      }
      throw new Error('aucune question');
    }
    case 3:
    case 4: {
      const v = rng.pick(level === 3 ? V_SP_REGULIERS : V_SP_IRREGULIERS);
      const p = personne(rng, v, 'subj-present');
      const g = rng.pick(GENRES);
      const amorce = amorceSubj(rng, p, v, g);
      return saisie(acceptees(v, 'subj-present', p), piegesSubj(v, p, T_CONTRASTES), {
        prompt: `Écris « ${v} » au subjonctif présent pour compléter la phrase.`,
        figure: texte([`${amorce}… ${SUITES[v]}.`], 'La phrase'),
        hint:
          level === 3
            ? 'Pars de « ils » au présent : retire -ent pour trouver le radical, puis ajoute la terminaison du subjonctif.'
            : 'Ce verbe change de radical au subjonctif : retrouve-le, puis ajoute la terminaison de la personne.',
        etapes:
          level === 3
            ? [
                'Conjugue le verbe avec « ils » au présent et retire -ent : c’est le radical.',
                `Ajoute la terminaison du subjonctif qui correspond à la personne : -${at(TERMINAISONS_SUBJ, p)}.`,
              ]
            : etapesCompleter(v, p),
      });
    }
    default: {
      const verbes = rng.shuffle([...V_SP_REGULIERS, ...V_SP_IRREGULIERS.filter((x) => x !== 'vouloir')]).slice(0, 3);
      const declencheurs = rng.shuffle(DECLENCHEURS).slice(0, 3);
      const segments = verbes.map((v, i) => {
        const d = at(declencheurs, i);
        const p = personne(rng, v, 'subj-present', d.je ? 1 : 0);
        const g = rng.pick(GENRES);
        const avant = `${d.texte} ${sujetEcrit(p, texteForme(v, 'subj-present', p), g, true)}`;
        return segment(
          avant,
          { mode: 'text', accepted: acceptees(v, 'subj-present', p) },
          ` ${SUITES[v]}. (verbe : ${v})`,
        );
      });
      return aCompleter(segments, {
        prompt: 'Lis le texte. Écris chaque verbe entre parenthèses au subjonctif présent.',
        hint: 'Chaque début de phrase appelle le subjonctif. Pour chaque verbe, trouve le radical, puis ajoute la terminaison.',
        etapes: [
          'Repère le sujet de chaque verbe et le « que » qui le précède.',
          'Trouve le radical du subjonctif de chaque verbe, sans oublier les verbes à part comme être ou aller.',
        ],
      });
    }
  }
}

// ───────────────────────── 3. Le subjonctif passé ─────────────────────────

const V_SPA_REGULIERS: readonly Verbe[] = ['chanter', 'finir', 'faire', 'dire', 'prendre', 'mettre', 'voir'];
const V_SPA_AVOIR: readonly Verbe[] = [
  ...V_SPA_REGULIERS,
  'pouvoir',
  'savoir',
  'vouloir',
  'devoir',
  'tenir',
  'avoir',
  'être',
];
const V_AVEC_ETRE: readonly Verbe[] = ['aller', 'venir', 'partir'];

/** Début de phrase qui précède « que » ; « Je … » impose un autre sujet que « je ». */
const debutPasse = (rng: Rng, p: number): string =>
  rng.pick(DECLENCHEURS_PASSE.filter((d) => !(d.startsWith('Je') && p === 0)));

function piegesPasse(v: Verbe, p: number, temps: readonly TempsId[]): (readonly [string, Rich])[] {
  return temps.map((x) => {
    const f = texteForme(v, x, p);
    const why =
      x === 'subj-present'
        ? `« ${f} » est au subjonctif présent : l’action est déjà terminée, il faut le passé du subjonctif.`
        : `« ${f} » ${pourquoiSubj(x)} : le subjonctif passé s’écrit avec l’auxiliaire au subjonctif et le participe passé.`;
    return [f, why] as const;
  });
}

const etapesPasse = (v: Verbe, p: number): Rich[] => [
  'Repère l’auxiliaire du verbe : avoir ou être, mis au subjonctif présent.',
  `Ajoute le participe passé de « ${v} » : ${at(texteForme(v, 'subj-passe', p).split(' '), 1)}.`,
];

/** Participe passé accordé avec le sujet (verbe conjugué avec « être »). */
function accorde(reste: string, p: number, genre: Genre): string {
  const [aux = '', participe = ''] = reste.split(' ');
  const pluriel = p === 5;
  const base = pluriel ? participe.replace(/s$/, '') : participe;
  return `${aux} ${base}${genre === 'f' ? 'e' : ''}${pluriel ? 's' : ''}`;
}

function passeDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
    case 2: {
      const v = rng.pick(level === 1 ? V_SPA_REGULIERS : V_SPA_AVOIR);
      const p = rng.int(1, 5);
      const g = rng.pick(GENRES);
      const debut = debutPasse(rng, p);
      const temps: readonly TempsId[] =
        level === 1 ? ['ind-passe-compose', 'subj-present'] : ['ind-passe-compose', 'subj-present', 'ind-pqp'];
      const bon = texteForme(v, 'subj-passe', p);
      return qcm(
        rng,
        bon,
        piegesPasse(v, p, temps).filter(([f]) => f !== bon),
        {
          prompt: `Choisis la forme de « ${v} » au subjonctif passé qui complète la phrase.`,
          figure: texte([`${debut} ${sujetEcrit(p, bon, g, true)}… ${SUITES[v]}.`], 'La phrase'),
          hint: 'Le subjonctif passé a deux mots : l’auxiliaire avoir ou être, puis le participe passé.',
          etapes: etapesPasse(v, p),
        },
      );
    }
    case 3: {
      const v = rng.pick(V_SPA_REGULIERS);
      const p = rng.int(1, 5);
      const g = rng.pick(GENRES);
      const debut = debutPasse(rng, p);
      return saisie(
        acceptees(v, 'subj-passe', p),
        piegesPasse(v, p, ['ind-passe-compose', 'subj-present', 'ind-pqp']),
        {
          prompt: `Écris « ${v} » au subjonctif passé pour compléter la phrase.`,
          figure: texte(
            [`${debut} ${sujetEcrit(p, texteForme(v, 'subj-passe', p), g, true)}… ${SUITES[v]}.`],
            'La phrase',
          ),
          hint: 'Mets d’abord l’auxiliaire avoir au subjonctif présent, puis ajoute le participe passé.',
          etapes: [
            'Choisis l’auxiliaire : avoir (aie, aies, ait, ayons, ayez, aient).',
            `Cherche le participe passé de « ${v} », puis écris les deux mots.`,
          ],
        },
      );
    }
    case 4: {
      const v = rng.pick(V_AVEC_ETRE);
      const s: SujetAccord = rng.pick(SUJETS_ACCORD);
      const debut = debutPasse(rng, s.p);
      const reste = texteForme(v, 'subj-passe', s.p);
      const bon = accorde(reste, s.p, s.genre);
      const autre: Genre = s.genre === 'm' ? 'f' : 'm';
      const sujet = s.p === 2 ? 'singulier' : 'pluriel';
      const genreNom = s.genre === 'm' ? 'masculin' : 'féminin';
      return saisie(
        [...new Set([bon, bon.normalize('NFD').replace(/\p{M}/gu, '')])],
        [
          [
            accorde(reste, s.p, autre),
            `« ${s.texte} » est ${genreNom} ${sujet} : le participe passé s’accorde avec le sujet.`,
          ],
          [
            `${at(reste.split(' '), 0)} ${at(reste.split(' '), 1).replace(/s$/, '')}`,
            `Avec « être », le participe passé s’accorde en genre et en nombre avec « ${s.texte} ».`,
          ],
          [
            accorde(texteForme(v, 'ind-passe-compose', s.p), s.p, s.genre),
            'C’est le passé composé : au subjonctif, l’auxiliaire « être » se met au subjonctif présent.',
          ],
        ],
        {
          prompt: 'Écris le verbe entre parenthèses au subjonctif passé, avec le bon accord.',
          figure: texte([`${debut} que ${s.texte} … ${SUITES[v]}. (verbe : ${v})`], 'La phrase'),
          hint: 'Ce verbe se conjugue avec « être » : mets l’auxiliaire au subjonctif présent, puis accorde le participe passé.',
          etapes: [
            'Choisis l’auxiliaire être au subjonctif présent, à la personne de ton sujet (soit ou soient).',
            `Repère le genre et le nombre de « ${s.texte} » : le participe passé s’accorde avec lui.`,
          ],
        },
      );
    }
    default: {
      const verbes = rng.shuffle(V_SPA_REGULIERS).slice(0, 3);
      const types = rng.shuffle(
        rng.pick([
          ['passe', 'passe', 'present'],
          ['passe', 'present', 'present'],
        ] as const),
      );
      const debuts = rng.shuffle(DECLENCHEURS_PASSE).slice(0, 3);
      const segments = verbes.map((v, i) => {
        const type = at(types, i);
        const d = at(debuts, i);
        const p = personne(rng, v, 'subj-passe', d.startsWith('Je') ? 1 : 0);
        const g = rng.pick(GENRES);
        const t: TempsId = type === 'passe' ? 'subj-passe' : 'subj-present';
        const indice = rng.pick(type === 'passe' ? INDICES_PASSE : INDICES_PRESENT);
        return segment(
          `${d} ${sujetEcrit(p, texteForme(v, t, p), g, true)}`,
          { mode: 'text', accepted: acceptees(v, t, p) },
          ` ${SUITES[v]} ${indice}. (verbe : ${v})`,
        );
      });
      return aCompleter(segments, {
        prompt:
          'Lis le texte. Écris chaque verbe entre parenthèses au subjonctif, présent ou passé selon le sens de la phrase.',
        hint: 'Le mot de temps de chaque phrase dit si l’action est déjà terminée (subjonctif passé) ou en cours (subjonctif présent).',
        etapes: [
          'Lis le mot de temps de chaque phrase : l’action est-elle déjà terminée ou en cours ?',
          'Si elle est terminée, écris l’auxiliaire au subjonctif et le participe passé ; sinon, écris le subjonctif présent.',
        ],
      });
    }
  }
}

// ───────────────────────── 4. Les principaux verbes irréguliers ─────────────────────────

const QUAND: Readonly<Record<string, string>> = {
  'ind-present': 'au présent',
  'ind-imparfait': 'à l’imparfait',
  'ind-futur': 'au futur simple',
  'cond-present': 'au conditionnel présent',
  'ind-passe-simple': 'au passé simple',
  'subj-present': 'au subjonctif présent',
};
const DU: Readonly<Record<string, string>> = {
  'ind-present': 'du présent',
  'ind-imparfait': 'de l’imparfait',
  'ind-futur': 'du futur simple',
  'cond-present': 'du conditionnel présent',
  'ind-passe-simple': 'du passé simple',
  'subj-present': 'du subjonctif présent',
};
const V_IRR_FACILES: readonly Verbe[] = ['aller', 'faire', 'dire', 'venir', 'pouvoir', 'voir', 'prendre', 'savoir'];

const pronomTemps = (p: number, t: TempsId): string => (t === 'subj-present' ? pronomEcrit(p, true) : at(PRONOMS, p));

function irregulierDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const v = rng.pick(V_IRR_FACILES);
      const p = rng.pick([0, 1, 2, 5]);
      const bon = texteForme(v, 'ind-present', p);
      const autres = [0, 1, 2, 3, 4, 5].filter((q) => q !== p && texteForme(v, 'ind-present', q) !== bon);
      const faux = [...new Map(rng.shuffle(autres).map((q) => [texteForme(v, 'ind-present', q), q])).entries()].slice(
        0,
        2,
      );
      return qcm(
        rng,
        bon,
        faux.map(
          ([f, q]) =>
            [
              f,
              `« ${f} » est la forme de « ${at(PRONOMS, q)} » : le radical change d’une personne à l’autre.`,
            ] as const,
        ),
        {
          prompt: `Choisis la forme de « ${v} » au présent avec « ${at(PRONOMS, p)} ».`,
          hint: 'Regarde la personne demandée : le radical de ce verbe change selon la personne.',
          etapes: [
            `Repère la personne demandée : « ${at(PRONOMS, p)} ».`,
            'Écarte les formes qui appartiennent à une autre personne.',
          ],
        },
      );
    }
    case 2: {
      for (let i = 0; i < 300; i++) {
        const v = rng.pick(VERBES_IRREGULIERS);
        const p = rng.int(0, 5);
        const t = rng.pick(T_CONTRASTES);
        const bon = texteForme(v, t, p);
        const faux = T_CONTRASTES.filter((x) => x !== t).map((x) => [texteForme(v, x, p), x] as const);
        if (new Set([bon, ...faux.map(([f]) => f)]).size < 4) continue;
        return qcm(
          rng,
          bon,
          faux.map(([f, x]) => [f, `« ${f} » est la forme ${dans(DU, x)}, pas ${dans(DU, t)}.`] as const),
          {
            prompt: `Choisis la forme de « ${v} » ${QUAND[t]} avec « ${at(PRONOMS, p)} ».`,
            hint: 'Les quatre formes sont de la même personne : cherche celle qui a la marque du temps demandé.',
            etapes: [
              `Repère le temps demandé : ${QUAND[t]}.`,
              'Écarte les formes qui ont la marque d’un autre temps (-ai-, -r-, terminaison du présent).',
            ],
          },
        );
      }
      throw new Error('aucune question');
    }
    case 3:
    case 4: {
      const temps: readonly TempsId[] =
        level === 3
          ? ['ind-present', 'ind-imparfait']
          : ['ind-futur', 'cond-present', 'ind-passe-simple', 'subj-present'];
      const v = rng.pick(VERBES_IRREGULIERS);
      const t = rng.pick(temps);
      const p = personne(rng, v, t);
      const accepted = acceptees(v, t, p);
      const autresTemps = TEMPS_IRREGULIERS.filter((x) => x !== t);
      const pieges: (readonly [string, Rich])[] = [
        ...rng
          .shuffle(autresTemps)
          .slice(0, 3)
          .map(
            (x) =>
              [
                texteForme(v, x, p),
                `« ${texteForme(v, x, p)} » est la forme ${dans(DU, x)}, pas ${dans(DU, t)}.`,
              ] as const,
          ),
        ...[0, 1, 2, 3, 4, 5]
          .filter((q) => q !== p)
          .slice(0, 2)
          .map(
            (q) =>
              [
                texteForme(v, t, q),
                `« ${texteForme(v, t, q)} » est la forme de « ${pronomTemps(q, t)} » : le radical change d’une personne à l’autre.`,
              ] as const,
          ),
      ];
      return saisie(accepted, pieges, {
        prompt: `Conjugue « ${v} » ${QUAND[t]}, avec « ${pronomTemps(p, t)} ».`,
        hint: 'Retrouve le radical de ce verbe à ce temps et à cette personne, puis ajoute la terminaison.',
        etapes: [
          `Repère le temps (${QUAND[t]}) et la personne (« ${pronomTemps(p, t)} »).`,
          `Cherche le radical de « ${v} » à ce temps : il peut être différent de celui de l’infinitif.`,
        ],
      });
    }
    default: {
      const verbes = rng.shuffle(VERBES_IRREGULIERS).slice(0, 3);
      const temps = rng.shuffle(TEMPS_IRREGULIERS).slice(0, 3);
      const segments = verbes.map((v, i) => {
        const t = at(temps, i);
        const p = personne(rng, v, t);
        const g = rng.pick(GENRES);
        const cadre = dans(CADRES_TEMPS, t);
        const sujet = sujetEcrit(p, texteForme(v, t, p), g, t === 'subj-present');
        return segment(
          `${cadre} ${sujet}`,
          { mode: 'text', accepted: acceptees(v, t, p) },
          ` ${SUITES[v]}. (verbe : ${v}, ${dans(QUAND, t)})`,
        );
      });
      return aCompleter(segments, {
        prompt: 'Lis le texte. Écris chaque verbe entre parenthèses au temps demandé.',
        hint: 'Pour chaque verbe, repère le temps demandé et la personne du sujet, puis retrouve le radical.',
        etapes: [
          'Repère, pour chaque phrase, le sujet et le temps indiqué entre parenthèses.',
          'Retrouve le radical du verbe à ce temps, puis ajoute la terminaison de la personne.',
        ],
      });
    }
  }
}

// ───────────────────────── Notions ─────────────────────────

const tousVerbes = (...v: readonly Verbe[]) => faitsVerbes([...new Set(v)]);

export const F3_CONJUGAISON: readonly Skill[] = [
  notion3e({
    id: 'f3-identifier-temps',
    title: 'Identifier tous les temps',
    memo: [
      'Pour reconnaître un **temps verbal**, regarde la terminaison, la marque du temps (-ai-, -r-) et la présence d’un auxiliaire.',
      'Un **temps simple** s’écrit en un mot (il dansera) ; un **temps composé** associe un auxiliaire et un participe passé (il aura dansé).',
      'Le **mode** (indicatif, conditionnel, subjonctif, impératif) se repère au sens et aux mots voisins, comme « que ».',
    ],
    faits: [
      ...faitsConjugaison3e(
        'c3-identifier',
        'c3-2020-liste',
        'c6-marque-temps',
        'f4-formation',
        'f4-pa-modele',
        'f4-fa-modele',
        'f4-cp-modele',
      ),
      ...tousVerbes(...VERBES),
    ],
    sens: SENS_CONJUGAISON_3E.identifier,
    generate: identifierDraft,
  }),
  notion3e({
    id: 'f3-subjonctif-present',
    title: 'Le subjonctif présent',
    memo: [
      'Le **subjonctif présent** s’emploie après « que » pour un souhait, un ordre ou un doute : il faut que tu danses.',
      'Ses terminaisons sont -e, -es, -e, -ions, -iez, -ent, sauf pour être et avoir.',
      'Avec les verbes du 1er groupe, « que nous dansions » s’écrit comme l’imparfait.',
    ],
    faits: [
      ...faitsConjugaison3e('c3-subjonctif', 'c3-2020-liste', 'subj-modales', 'subj-liste'),
      ...tousVerbes(...V_SP_FACILES, ...V_SP_MOYENS, ...V_SP_REGULIERS, ...V_SP_IRREGULIERS),
    ],
    sens: SENS_CONJUGAISON_3E.subjonctif,
    generate: subjonctifDraft,
  }),
  notion3e({
    id: 'f3-subjonctif-passe',
    title: 'Le subjonctif passé',
    memo: [
      'Le **subjonctif passé** est un temps composé : l’auxiliaire avoir ou être au subjonctif présent, puis le participe passé.',
      'Il montre une action déjà terminée : il est possible que tu aies dansé.',
      'Avec être, le participe passé s’accorde avec le sujet : il est possible que mes amies soient arrivées.',
    ],
    faits: [
      ...faitsConjugaison3e('c3-subjonctif-passe', 'c3-2020-composes', 'aspect-accompli', 'c6-forme-composee'),
      ...tousVerbes(...V_SPA_AVOIR, ...V_AVEC_ETRE, ...V_SPA_REGULIERS),
    ],
    sens: SENS_CONJUGAISON_3E.subjonctifPasse,
    generate: passeDraft,
  }),
  notion3e({
    id: 'f3-verbes-irreguliers',
    title: 'Les principaux verbes irréguliers',
    memo: [
      'Un **verbe irrégulier** change de **radical** selon le temps et la personne : je cours, nous courons, je courrai.',
      'Apprends pour chaque verbe son radical au présent, à l’imparfait, au futur et au subjonctif.',
      'Être, avoir et aller ont plus de trois radicaux : retiens-les par cœur.',
    ],
    faits: [
      ...faitsConjugaison3e('c3-irreguliers', 'c3-2020-irreguliers', 'irr-radicaux', 'irr-trois'),
      ...tousVerbes(...VERBES_IRREGULIERS),
    ],
    sens: SENS_CONJUGAISON_3E.irreguliers,
    generate: irregulierDraft,
  }),
];
