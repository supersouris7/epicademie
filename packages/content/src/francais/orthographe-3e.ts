import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Skill } from '../types.ts';
import { notion3e } from './grammaire-3e-outils.ts';
import { aChoisir, completer, qcm, saisie, segment, texte } from './grammaire-5e-outils.ts';
import { aCompleter } from './texte-a-trous-4e.ts';
import {
  NOM_TYPE,
  PAIRES_HOMOPHONES,
  PHRASES_ACCORD,
  PHRASES_PARTICIPE,
  SENS_ACCORDS_PIEGES,
  SENS_DICTEE_3E,
  SENS_HOMOPHONES_3E,
  SENS_PARTICIPE_3E,
  conjuguer,
  faitsOrthographe3e,
  type CasAccord,
  type MotHomophone,
  type PhraseAccord,
  type PhraseParticipe,
  type TypeTrou,
} from './orthographe-3e.donnees.ts';
import { at, avecOuSansAccents, pickN } from './outils.ts';

/**
 * Chapitre « Orthographe (type brevet) » (3e). Programme de français du cycle 4 (BO n° 10 de 2026), troisième :
 * « Maitriser l’accord sujet-verbe dans des cas complexes », « Consolider les réflexes orthographiques pour
 * orthographier les homophones lexicaux », accord du participe passé et dictées régulières.
 */

const unique = (formes: readonly string[]): string[] => [...new Set(formes)];

// ───────────────────────── 1. Accords pièges ─────────────────────────

const accords = (...cas: CasAccord[]) => PHRASES_ACCORD.filter((p) => cas.includes(p.cas));
const ligneAccord = (p: PhraseAccord) => `${p.avant} … ${p.apres}`;
export const formeAccord = (p: PhraseAccord): string => conjuguer(p.inf, p.idx);

/** Formes fausses : celle du piège d'abord, puis les autres personnes, sans doublon ni la bonne forme. */
function faussesAccord(rng: Rng, p: PhraseAccord, n: number): string[] {
  const bon = formeAccord(p);
  const toutes = rng.shuffle([0, 1, 2, 3, 4, 5]).map((i) => conjuguer(p.inf, i));
  return unique([conjuguer(p.inf, p.piege), ...toutes])
    .filter((x) => x !== bon)
    .slice(0, n);
}

const pourquoiAccord = (p: PhraseAccord, forme: string): string =>
  forme !== conjuguer(p.inf, p.piege)
    ? `« ${forme} » ne s’accorde pas avec le sujet. ${p.pourquoi}`
    : p.cas === 'complément' || p.cas === 'incise'
      ? `Piège : « ${forme} » s’accorde avec le mot voisin du verbe, pas avec le sujet. ${p.pourquoi}`
      : `Piège : « ${forme} » est la forme qu’on écrit par habitude, mais elle ne convient pas ici. ${p.pourquoi}`;

const HINT_ACCORD = 'Cherche le sujet : demande « qui est-ce qui … ? » devant le verbe, puis accorde.';
const ETAPES_ACCORD = [
  'Cherche le sujet : demande « qui est-ce qui … ? » devant le verbe.',
  'Écarte le mot voisin du verbe qui n’est pas le sujet.',
] as const;

function accordsDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
    case 2: {
      const p = rng.pick(accords(level === 1 ? 'complément' : 'incise'));
      const n = level === 1 ? 2 : 3;
      return qcm(
        rng,
        formeAccord(p),
        faussesAccord(rng, p, n).map((x) => [x, pourquoiAccord(p, x)] as const),
        {
          prompt: `Lis la phrase. Choisis la forme bien accordée du verbe « ${p.inf} » au présent.`,
          figure: texte([ligneAccord(p)], 'La phrase'),
          hint: HINT_ACCORD,
          etapes: [...ETAPES_ACCORD, `Regarde ici. ${p.pourquoi}`],
        },
      );
    }
    case 3:
    case 4: {
      const p = rng.pick(level === 3 ? accords('complément', 'incise') : accords('qui', 'coordonné'));
      return saisie(
        [formeAccord(p)],
        faussesAccord(rng, p, 2).map((x) => [x, pourquoiAccord(p, x)] as const),
        {
          prompt: `Lis la phrase. Écris le verbe « ${p.inf} » au présent, accordé avec son sujet.`,
          figure: texte([ligneAccord(p)], 'La phrase'),
          hint:
            level === 3
              ? HINT_ACCORD
              : 'Cherche le mot que « qui » reprend, ou compte les personnes du sujet : elles décident de la forme.',
          etapes:
            level === 3
              ? [...ETAPES_ACCORD, `Regarde ici. ${p.pourquoi}`]
              : [
                  'Cherche le sujet : le mot que « qui » reprend, ou les personnes réunies.',
                  `Regarde ici. ${p.pourquoi}`,
                  'Trouve la personne (je, tu, il, nous, vous, ils), puis écris la terminaison.',
                ],
        },
      );
    }
    default: {
      const p1 = rng.pick(accords('complément', 'incise'));
      const p2 = rng.pick(accords('qui'));
      const p3 = rng.pick(accords('coordonné'));
      return aCompleter(
        rng
          .shuffle([p1, p2, p3])
          .map((p) => segment(`${p.avant} (${p.inf}) `, { mode: 'text', accepted: [formeAccord(p)] }, ` ${p.apres}`)),
        {
          prompt: 'Lis la dictée. Complète chaque trou avec le verbe entre parenthèses, au présent.',
          hint: 'Pour chaque phrase, cherche le sujet avant d’écrire la terminaison.',
          etapes: [
            'Cherche le sujet de chaque verbe : ce n’est pas toujours le mot voisin.',
            'Trouve la personne du sujet, puis écris la terminaison du présent.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 2. Homophones lexicaux ─────────────────────────

interface MotH extends MotHomophone {
  readonly jumeau: MotHomophone;
  readonly paire: number;
}

const MOTS_H: readonly MotH[] = PAIRES_HOMOPHONES.flatMap((paire, k) =>
  paire.map((m, i) => ({ ...m, jumeau: at(paire, 1 - i), paire: k })),
);
const ligneH = (m: MotHomophone) => `${m.avant}…${m.apres}`;
const sensH = (w: MotHomophone) => `« ${w.mot} » veut dire « ${w.definition} ».`;
const ecritH = (m: MotHomophone) => avecOuSansAccents(m.mot);
const autresH = (rng: Rng, m: MotH, n: number) =>
  pickN(
    rng,
    MOTS_H.filter((x) => x.paire !== m.paire),
    n,
  );

function homophonesDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const m = rng.pick(MOTS_H);
      const [autre] = autresH(rng, m, 1) as [MotH];
      return qcm(
        rng,
        m.mot,
        [m.jumeau, autre].map((w) => [w.mot, `${sensH(w)} Ce n’est pas le sens de la phrase.`] as const),
        {
          prompt: 'Lis la phrase. Choisis le mot qui complète le trou.',
          figure: texte([ligneH(m)], 'La phrase'),
          hint: 'Cherche le sens du mot qui manque, puis compare avec chaque proposition.',
          etapes: [
            'Lis la phrase en entier et cherche le sens du mot qui manque.',
            'Écarte les mots dont le sens ne va pas dans la phrase.',
          ],
        },
      );
    }
    case 2: {
      const m = rng.pick(MOTS_H);
      return qcm(
        rng,
        m.mot,
        [m.jumeau, ...autresH(rng, m, 2)].map((w) => [w.mot, sensH(w)] as const),
        {
          prompt: `Choisis le mot qui a ce sens : « ${m.definition} ».`,
          hint: 'Compare le sens demandé avec celui de chaque mot : un des mots a un jumeau qui se prononce pareil.',
          etapes: [
            'Lis le sens demandé, puis cherche-le dans la liste des mots.',
            'Écarte les mots dont le sens est différent.',
          ],
        },
      );
    }
    case 3: {
      const m = rng.pick(MOTS_H);
      return saisie(ecritH(m), [[m.jumeau.mot, `${sensH(m.jumeau)} Ce n’est pas le sens de la phrase.`]], {
        prompt: `Lis la phrase. Écris le mot qui manque : il se prononce comme « ${m.jumeau.mot} ».`,
        figure: texte([ligneH(m)], 'La phrase'),
        hint: `Cherche le sens du mot qui manque, puis compare-le avec le sens de « ${m.jumeau.mot} ».`,
        etapes: [
          'Lis la phrase en entier et cherche le sens du mot qui manque.',
          `Compare avec le sens de « ${m.jumeau.mot} » : ce mot se prononce pareil mais s’écrit autrement.`,
        ],
      });
    }
    case 4: {
      const [a, b] = rng.pick(PAIRES_HOMOPHONES);
      const mots = rng.shuffle([a, b]);
      return aCompleter(
        mots.map((m) => segment(m.avant, { mode: 'text', accepted: ecritH(m) }, m.apres)),
        {
          prompt:
            'Lis les deux phrases. Complète chaque trou avec le mot qui convient : les deux mots se prononcent de la même façon.',
          hint: 'Cherche le sens du mot qui manque dans chaque phrase : il n’est pas le même.',
          etapes: [
            'Lis chaque phrase en entier et cherche le sens du mot qui manque.',
            'Trouve les deux mots qui se prononcent pareil et place-les selon leur sens.',
          ],
        },
      );
    }
    default: {
      const mots = pickN(rng, PAIRES_HOMOPHONES, 3).map((paire) => rng.pick(paire));
      return aCompleter(
        mots.map((m) => segment(m.avant, { mode: 'text', accepted: ecritH(m) }, m.apres)),
        {
          prompt:
            'Lis la dictée. Complète chaque trou avec le mot qui convient : chaque mot a un homophone, fais attention au sens.',
          hint: 'Pour chaque phrase, cherche le sens du mot qui manque, puis pense à son homophone.',
          etapes: [
            'Lis chaque phrase en entier et cherche le sens du mot qui manque.',
            'Pense à l’homophone, puis choisis le mot qui a le bon sens.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 3. Participe passé ─────────────────────────

const participes = (...cas: PhraseParticipe['cas'][]) => PHRASES_PARTICIPE.filter((p) => cas.includes(p.cas));
const ligneP = (p: PhraseParticipe) => `${p.avant}…${p.apres}`;
export const formeParticipe = (p: PhraseParticipe): string => at(p.formes, p.bon);
const faussesP = (rng: Rng, p: PhraseParticipe, n: number) =>
  rng
    .shuffle(unique(p.formes))
    .filter((x) => x !== formeParticipe(p))
    .slice(0, n);
const pourquoiP = (p: PhraseParticipe, forme: string) => `Pas « ${forme} » : ${p.pourquoi}`;

function participeDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const p = rng.pick(participes('être'));
      return qcm(
        rng,
        formeParticipe(p),
        faussesP(rng, p, 2).map((x) => [x, pourquoiP(p, x)] as const),
        {
          prompt: `Lis la phrase. Choisis le participe passé du verbe « ${p.inf} » bien accordé.`,
          figure: texte([ligneP(p)], 'La phrase'),
          hint: 'Cherche le sujet : avec « être », le participe s’accorde avec lui.',
          etapes: [
            'Repère l’auxiliaire : c’est « être ».',
            'Cherche le sujet, puis accorde le participe avec lui.',
            `Regarde ici. ${p.pourquoi}`,
          ],
        },
      );
    }
    case 2: {
      const p = rng.pick(participes('avoir-après', 'avoir-avant'));
      return qcm(
        rng,
        formeParticipe(p),
        faussesP(rng, p, 3).map((x) => [x, pourquoiP(p, x)] as const),
        {
          prompt: `Lis la phrase. Choisis le participe passé du verbe « ${p.inf} » bien accordé.`,
          figure: texte([ligneP(p)], 'La phrase'),
          hint: 'Cherche le COD : est-il placé avant ou après le participe ?',
          etapes: [
            'Repère l’auxiliaire : c’est « avoir ». Cherche le COD.',
            'Regarde où se trouve le COD : s’il est avant, accorde ; s’il est après, ne change rien.',
            `Observe la phrase. ${p.pourquoi}`,
          ],
        },
      );
    }
    case 3:
    case 4: {
      const p = rng.pick(level === 3 ? participes('être', 'avoir-après', 'avoir-avant') : participes('pronominal'));
      return saisie(
        [formeParticipe(p)],
        faussesP(rng, p, 2).map((x) => [x, pourquoiP(p, x)] as const),
        {
          prompt: `Lis la phrase. Écris le participe passé du verbe « ${p.inf} », bien accordé.`,
          figure: texte([ligneP(p)], 'La phrase'),
          hint:
            level === 3
              ? 'Repère l’auxiliaire, puis cherche le sujet (avec être) ou le COD (avec avoir).'
              : 'Cherche si « se » est un COD ou un COI, puis regarde où est placé le COD.',
          etapes:
            level === 3
              ? [
                  'Repère l’auxiliaire : « être » ou « avoir ».',
                  'Cherche le sujet ou le COD qui commande l’accord.',
                  `Regarde ici. ${p.pourquoi}`,
                ]
              : [
                  'Cherche si « se » est un COD ou un COI.',
                  'Regarde où est placé le COD : avant, il commande l’accord.',
                  `Regarde ici. ${p.pourquoi}`,
                ],
        },
      );
    }
    default: {
      const p1 = rng.pick(participes(rng.int(0, 1) === 0 ? 'être' : 'avoir-avant'));
      const p2 = rng.pick(participes('avoir-après'));
      const p3 = rng.pick(participes('pronominal'));
      return aCompleter(
        rng
          .shuffle([p1, p2, p3])
          .map((p) => segment(`${p.avant}(${p.inf}) `, { mode: 'text', accepted: [formeParticipe(p)] }, p.apres)),
        {
          prompt: 'Lis la dictée. Complète chaque trou avec le participe passé du verbe entre parenthèses.',
          hint: 'Pour chaque phrase, repère l’auxiliaire, puis cherche le sujet ou le COD.',
          etapes: [
            'Repère l’auxiliaire de chaque phrase : « être », « avoir » ou un verbe pronominal.',
            'Cherche le sujet ou le COD qui commande l’accord, puis écris le participe.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 4. Dictée à choix de formes ─────────────────────────

interface TrouConstruit {
  readonly type: TypeTrou;
  readonly avant: string;
  readonly apres: string;
  readonly bon: string;
  /** Formes fausses, de la plus plausible à la moins plausible. */
  readonly fausses: readonly string[];
  readonly pourquoi: (forme: string) => string;
}

function trouHomophone(rng: Rng): TrouConstruit {
  const m = rng.pick(MOTS_H);
  const autres = autresH(rng, m, 2);
  const mots = [m.jumeau, ...autres];
  return {
    type: 'homophone',
    avant: m.avant,
    apres: m.apres,
    bon: m.mot,
    fausses: mots.map((w) => w.mot),
    pourquoi: (forme) => `${sensH(mots.find((w) => w.mot === forme) ?? m.jumeau)} Ce n’est pas le sens de la phrase.`,
  };
}

function trouParticipe(rng: Rng): TrouConstruit {
  const p = rng.pick(PHRASES_PARTICIPE);
  return {
    type: 'participe',
    avant: p.avant,
    apres: p.apres,
    bon: formeParticipe(p),
    fausses: faussesP(rng, p, 3),
    pourquoi: (forme) => pourquoiP(p, forme),
  };
}

function trouVerbe(rng: Rng): TrouConstruit {
  const p = rng.pick(PHRASES_ACCORD);
  return {
    type: 'verbe',
    avant: p.avant,
    apres: p.apres,
    bon: formeAccord(p),
    fausses: faussesAccord(rng, p, 3),
    pourquoi: (forme) => pourquoiAccord(p, forme),
  };
}

const TROU: Readonly<Record<TypeTrou, (rng: Rng) => TrouConstruit>> = {
  homophone: trouHomophone,
  participe: trouParticipe,
  verbe: trouVerbe,
};
const TYPES: readonly TypeTrou[] = ['homophone', 'participe', 'verbe'];

/** Trous de types donnés, de phrases toutes différentes. */
function trous(rng: Rng, types: readonly TypeTrou[]): TrouConstruit[] {
  const out: TrouConstruit[] = [];
  for (const t of types) {
    let trou = TROU[t](rng);
    for (let essai = 0; essai < 20 && out.some((x) => x.avant === trou.avant); essai++) trou = TROU[t](rng);
    out.push(trou);
  }
  return out;
}

const optionsDe = (rng: Rng, t: TrouConstruit, n: number) => rng.shuffle([t.bon, ...t.fausses.slice(0, n - 1)]);
const lignesDictee = (ts: readonly TrouConstruit[]) => ts.map((t, i) => `${i + 1}. ${t.avant}…${t.apres}`);

const PROMPT_DICTEE: Readonly<Record<2 | 3 | 4, string>> = {
  2: 'Lis les deux phrases. Pour chaque trou, choisis la forme correcte.',
  3: 'Lis les trois phrases. Pour chaque trou, choisis la forme correcte.',
  4: 'Lis les quatre phrases. Pour chaque trou, choisis la forme correcte parmi quatre propositions.',
};
const HINT_DICTEE = 'Pour chaque trou, cherche d’abord le sujet, le COD ou le sens de la phrase.';
const ETAPES_DICTEE = [
  'Lis chaque phrase en entier avant de choisir.',
  'Repère la règle de chaque trou : homophone, participe passé ou accord du verbe.',
] as const;

function dicteeDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const [t] = trous(rng, [rng.pick(TYPES)]) as [TrouConstruit];
      return qcm(
        rng,
        t.bon,
        t.fausses.slice(0, 2).map((x) => [x, t.pourquoi(x)] as const),
        {
          prompt: 'Lis la phrase. Choisis la forme correcte pour compléter le trou.',
          figure: texte(lignesDictee([t]), 'La phrase'),
          hint: HINT_DICTEE,
          etapes: [...ETAPES_DICTEE],
        },
      );
    }
    case 2:
    case 3:
    case 4: {
      const types =
        level === 2
          ? rng.shuffle(TYPES).slice(0, 2)
          : level === 3
            ? rng.shuffle(TYPES)
            : [...rng.shuffle(TYPES), rng.pick(TYPES)];
      const ts = trous(rng, types);
      const n = level === 4 ? 4 : 3;
      return completer(
        ts.map((t, i) => aChoisir(`Phrase ${i + 1} :`, optionsDe(rng, t, n), t.bon)),
        {
          prompt: PROMPT_DICTEE[level],
          figure: texte(lignesDictee(ts), 'Les phrases'),
          hint: HINT_DICTEE,
          etapes: [...ETAPES_DICTEE],
        },
      );
    }
    default: {
      const ts = trous(rng, [...rng.shuffle(TYPES), rng.pick(TYPES)]);
      // Le texte seul décide des trous : la règle demandée est toujours celle de la deuxième phrase.
      const k = 1;
      const cible = at(ts, k);
      return completer(
        [
          ...ts.map((t, i) => aChoisir(`Phrase ${i + 1} :`, optionsDe(rng, t, 4), t.bon)),
          aChoisir(
            `Règle de la phrase ${k + 1} :`,
            TYPES.map((x) => NOM_TYPE[x]),
            NOM_TYPE[cible.type],
          ),
        ],
        {
          prompt: 'Lis les quatre phrases. Pour chaque trou, choisis la forme correcte, puis la règle d’une phrase.',
          figure: texte(lignesDictee(ts), 'La dictée'),
          hint: HINT_DICTEE,
          etapes: [...ETAPES_DICTEE],
        },
      );
    }
  }
}

// ───────────────────────── Notions ─────────────────────────

export const F3_ORTHOGRAPHE: readonly Skill[] = [
  notion3e({
    id: 'f3-accords-pieges',
    title: 'Les accords pièges',
    memo: [
      'Le verbe s’accorde avec son **sujet**, pas avec le mot voisin : « Le cri des mouettes réveille ».',
      'Après « qui », le verbe prend la personne du mot que « qui » reprend : « C’est toi qui chantes ».',
      'Un sujet qui réunit « moi » et un autre mot demande « nous » : « Ma cousine et moi chantons ».',
    ],
    faits: [
      ...faitsOrthographe3e('o3-prog-sujet', 'verbe-2020', 'k5-gs', 'qui-personne', 'relatif-sujet'),
      ...faitsOrthographe3e('moi-coordonne', 'vous-troisieme', 'toi-avez', 'qui-histoire'),
    ],
    sens: SENS_ACCORDS_PIEGES,
    generate: accordsDraft,
  }),
  notion3e({
    id: 'f3-homophones',
    title: 'Les homophones lexicaux',
    memo: [
      'Des **homophones** se prononcent pareil, mais s’écrivent autrement et n’ont pas le même sens.',
      'Pour choisir, cherche le sens de la phrase, puis la définition de chaque mot.',
      'Exemple : « mère » est maman, « maire » est le chef de la commune.',
    ],
    faits: [
      ...faitsOrthographe3e('o3-prog-homophones', 'v4-hom-mere', 'v4-hom-maire'),
      ...PAIRES_HOMOPHONES.flatMap((paire) => paire.flatMap((m) => faitsOrthographe3e(m.faitId))),
    ],
    sens: SENS_HOMOPHONES_3E,
    generate: homophonesDraft,
  }),
  notion3e({
    id: 'f3-participe-passe',
    title: 'Le participe passé',
    memo: [
      'Avec « être », le **participe passé** s’accorde avec le sujet : « Elles sont parties ».',
      'Avec « avoir », il s’accorde avec le **COD** seulement si ce COD est placé avant : « Les clés que j’ai perdues ».',
      'Quand « se » est un complément, cherche le COD : « Elles se sont coiffées », « Elles se sont brossé les dents ».',
    ],
    faits: faitsOrthographe3e(
      'pp-relatif-programme',
      'pp-2020',
      'k5-pp-etre',
      'k5-pp-avoir',
      'k5-pp-apres',
      'k5-pp-place',
      'pp-sujet',
      'pp-cod',
      'pp-invariable',
      'pp-parler',
    ),
    sens: SENS_PARTICIPE_3E,
    generate: participeDraft,
  }),
  notion3e({
    id: 'f3-dictee-choix-formes',
    title: 'La dictée à choix de formes',
    memo: [
      'Dans une **dictée** à choix de formes, tu choisis la bonne orthographe parmi plusieurs formes.',
      'Pour chaque trou, trouve la règle : homophone, participe passé ou accord du verbe.',
      'Relis la phrase en entier avant de répondre : le sens, le sujet et le COD décident.',
    ],
    faits: faitsOrthographe3e(
      'o3-prog-dictee',
      'o3-prog-rituels',
      'o3-prog-homophones',
      'k5-pp-place',
      'verbe-2020',
      'qui-personne',
    ),
    sens: SENS_DICTEE_3E,
    generate: dicteeDraft,
  }),
];
