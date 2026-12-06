import type { Rng } from '../rng.ts';
import type { Level, QuestionDraft, Skill } from '../types.ts';
import { aEcrire, qcm, saisie, segment, texte } from './grammaire-5e-outils.ts';
import { aCompleter } from './texte-a-trous-4e.ts';
import { notion4e } from './grammaire-4e-outils.ts';
import { at, pickN } from './outils.ts';
import {
  ANTECEDENTS,
  ANTECEDENTS_DIFFICILES,
  DETERMINANTS,
  GROUPES,
  PARTICIPES_PRON,
  PERSONNE_PRONOM,
  PRONOMINALES,
  SUJETS,
  VERBES_ACCORD,
  VERBES_RELATIF,
  adjAu,
  detAu,
  faitsAccords4e,
  nomAu,
  participeAttendu,
  type NomDeterminant,
  type Rang,
  type Regle,
} from './accords-4e.donnees.ts';
import {
  FAMILLES,
  FAITS_PARTICIPE,
  HOMOPHONES,
  PHRASES_DOUBLES,
  PHRASES_VERBES,
  SENS_ACCORDS_DICTEE_4E,
  SENS_FAMILLE_4E,
  SENS_HOMOPHONES_4E,
  SENS_PARTICIPE_4E,
  faitOrthographe4e,
  faitsOrthographe4e,
  type FamilleHomophones,
  type Homophone,
  type PhraseHomophone,
  type PhraseVerbe,
} from './orthographe-4e.donnees.ts';

/**
 * Chapitre « Orthographe » (4e). Programme de français du cycle 4 (BO n° 10 de 2026), quatrième : « Écrire avec
 * justesse (orthographe) » et accords dans la phrase.
 */

// ───────────────────────── 1. Homophones grammaticaux ─────────────────────────

const complet = (ph: PhraseHomophone, mot: string) => `${ph.avant}${mot}${ph.apres}`;
const trou = (ph: PhraseHomophone) => `${ph.avant}…${ph.apres}`;
const mot = (f: FamilleHomophones, nom: string): Homophone => {
  const x = f.mots.find((m) => m.mot === nom);
  if (!x) throw new Error(`mot inconnu : ${nom}`);
  return x;
};
const pourquoiHomophone = (w: Homophone) =>
  `« ${w.mot} » est ${w.nature}. Pour l’écrire, ${w.test}. Dans cette phrase, ce n’est pas possible.`;
const testHomophone = (w: Homophone) => `Pour « ${w.mot} », ${w.test}.`;

/** Mot qui n'est jamais une conjonction : il ne peut compléter aucune phrase de la famille. */
const NON_CONJONCTIONS = ['mets', 'dont', 'hors', 'quart'];
const etranger = (rng: Rng, f: FamilleHomophones): Homophone =>
  rng.pick(HOMOPHONES.flatMap((x) => x.mots).filter((w) => NON_CONJONCTIONS.includes(w.mot) && !f.mots.includes(w)));

const listeMots = (familles: readonly FamilleHomophones[]) =>
  familles.flatMap((fam) => fam.mots.map((m) => m.mot)).join(' · ');

function homophonesDraft(rng: Rng, level: Level): QuestionDraft {
  const f = rng.pick(HOMOPHONES);
  switch (level) {
    case 1: {
      const ph = rng.pick(f.phrases.filter((x) => !x.dur));
      const bon = mot(f, ph.mot);
      const voisins = f.mots.filter((m) => m.mot !== ph.mot);
      const faux = voisins.length >= 2 ? voisins : [...voisins, etranger(rng, f)];
      return qcm(
        rng,
        bon.mot,
        faux.map((w) => [w.mot, pourquoiHomophone(w)] as const),
        {
          prompt: `Choisis le mot qui complète la phrase : « ${trou(ph)} »`,
          hint: 'Remplace le mot par ce que tu sais : un mot proche ou une autre forme du verbe.',
          etapes: [
            'Lis la phrase en entier.',
            `Fais le test : ${testHomophone(bon)}`,
            'Écarte les mots qui ne passent pas ce test.',
          ],
        },
      );
    }
    case 2: {
      const quatre = pickN(rng, f.phrases, 4);
      const juste = rng.int(0, 3);
      const options = quatre.map((ph, i) => {
        if (i === juste) return { texte: complet(ph, ph.mot), why: '' };
        const autre = rng.pick(f.mots.filter((m) => m.mot !== ph.mot));
        return {
          texte: complet(ph, autre.mot),
          why: `Ici, il faut « ${ph.mot} » : pour l’écrire, ${mot(f, ph.mot).test}.`,
        };
      });
      const bonne = at(options, juste);
      return qcm(
        rng,
        bonne.texte,
        options.filter((_, i) => i !== juste).map((o) => [o.texte, o.why] as const),
        {
          prompt: 'Choisis la phrase correctement écrite.',
          hint: 'Dans chaque phrase, fais le test du mot qui a été choisi.',
          etapes: [
            'Lis chaque phrase et repère le mot choisi.',
            'Fais le test : remplace-le par le mot ou la forme qui convient.',
            'Garde la seule phrase où le test fonctionne.',
          ],
        },
      );
    }
    case 3: {
      const ph = rng.pick(f.phrases.filter((x) => !x.dur));
      const bon = mot(f, ph.mot);
      return saisie(
        [ph.mot],
        f.mots.filter((m) => m.mot !== ph.mot).map((w) => [w.mot, pourquoiHomophone(w)] as const),
        {
          prompt: `Écris le mot qui manque : « ${trou(ph)} »`,
          figure: texte([f.mots.map((m) => m.mot).join(' · ')], 'Mots qui se prononcent pareil'),
          hint: 'Fais le test de remplacement pour chaque mot de la liste.',
          etapes: [
            'Lis la phrase en entier.',
            `Fais le test : ${testHomophone(bon)}`,
            'Écris le mot dont le test fonctionne.',
          ],
        },
      );
    }
    case 4: {
      const familles = pickN(rng, HOMOPHONES, 3);
      const lignes = familles.map((fam) => rng.pick(fam.phrases));
      return aCompleter(
        lignes.map((ph) => segment(ph.avant, aEcrire('', ph.mot, ...ph.aussi).blank, ph.apres)),
        {
          ajout: `Mots à placer : ${listeMots(familles)}`,
          prompt: 'Lis les trois phrases. Écris le mot qui manque dans chacune.',
          hint: 'Ces mots se prononcent comme d’autres : fais le test de remplacement.',
          etapes: [
            'Lis la première phrase et cherche à quel mot elle fait penser.',
            'Fais le test de remplacement avec les mots qui se prononcent pareil.',
            'Fais de même pour les deux autres phrases.',
          ],
        },
      );
    }
    default: {
      const lignes = rng.shuffle(
        HOMOPHONES.map((fam) => {
          const durs = fam.phrases.filter((x) => x.dur);
          return rng.pick(durs.length > 0 ? durs : fam.phrases);
        }),
      );
      return aCompleter(
        lignes.map((ph) => segment(ph.avant, aEcrire('', ph.mot, ...ph.aussi).blank, ph.apres)),
        {
          ajout: `Mots à placer : ${listeMots(HOMOPHONES)}`,
          prompt: 'Lis ce petit texte. Écris le mot qui manque dans chaque phrase.',
          hint: 'Dans chaque phrase, un test de remplacement te donne la réponse.',
          etapes: [
            'Lis chaque phrase et repère le mot qui manque.',
            'Cherche les mots qui se prononcent pareil, puis fais le test pour chacun.',
            'Écris le mot dont le test fonctionne.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 2. Accords complexes en dictée ─────────────────────────

interface Ligne {
  readonly avant: string;
  readonly suite: string;
  readonly aide: string;
  readonly juste: string;
  readonly fausses: readonly (readonly [string, string])[];
  readonly etape: string;
}

type Genre = 'sujet' | 'relatif' | 'pronominal' | 'indefini';
const NOM_FORME = ['je', 'tu', 'il', 'nous', 'vous', 'ils'] as const;

const uniques = (juste: string, liste: readonly (readonly [string, string])[]) => [
  ...new Map(liste.filter(([f]) => f !== juste).map((x) => [x[0], x])).values(),
];

function ligneSujet(rng: Rng, difficile: boolean): Ligne {
  const s = rng.pick(SUJETS.filter((x) => x.long === difficile));
  const v = rng.pick(VERBES_ACCORD);
  const juste = at(v.present, PERSONNE_PRONOM[s.pronom]);
  return {
    avant: `${s.texte} `,
    suite: ` ${v.suite}.`,
    aide: `(${v.inf})`,
    juste,
    fausses: uniques(
      juste,
      [3, 4, 5, 2].map(
        (k) =>
          [
            at(v.present, k),
            `C’est la forme qui va avec « ${at(NOM_FORME, k)} ». Le sujet « ${s.texte} » se remplace par « ${s.pronom} ».`,
          ] as const,
      ),
    ),
    etape: `Remplace le sujet « ${s.texte} » par un seul pronom : « ${s.pronom} ».`,
  };
}

function ligneRelatif(rng: Rng, difficile: boolean): Ligne {
  const a = rng.pick(difficile ? ANTECEDENTS_DIFFICILES : ANTECEDENTS);
  const v = rng.pick(VERBES_RELATIF.filter((x) => !a.debut.split(' ').includes(at(x.present, a.personne))));
  const juste = at(v.present, a.personne);
  return {
    avant: `${a.debut} `,
    suite: ` ${v.suite}.`,
    aide: `(${v.inf})`,
    juste,
    fausses: uniques(
      juste,
      [2, 0, 1, 3, 4, 5].map(
        (k) =>
          [
            at(v.present, k),
            `« qui » reprend « ${a.mot} » : le verbe prend la personne de ce mot, pas celle de « ${at(NOM_FORME, k)} ».`,
          ] as const,
      ),
    ),
    etape: `Cherche le mot que « qui » remplace : « ${a.mot} ». Le verbe prend sa personne.`,
  };
}

const WHY_REGLE: Readonly<Record<Regle, string>> = {
  essentiel: 'Ce verbe n’existe qu’avec « se » : le participe suit le sujet.',
  passif: 'Ici, la chose subit l’action : le participe suit le sujet.',
  cod: '« se » est COD et précède le participe : celui-ci s’accorde avec le sujet.',
  'cod-apres': 'Le COD suit le verbe : le participe ne change pas.',
  coi: '« se » est COI (on dit « à quelqu’un ») : le participe ne change pas.',
};
const ETAPE_REGLE: Readonly<Record<Regle, string>> = {
  essentiel: 'Remarque que le verbe n’existe qu’avec « se » : le participe suit le sujet.',
  passif: 'Remarque que le sujet subit l’action : le participe suit le sujet.',
  cod: 'Demande-toi « qui ou quoi ? » : « se » est le COD placé avant, donc le participe s’accorde.',
  'cod-apres': 'Cherche le COD : il est placé après le verbe, donc le participe ne change pas.',
  coi: 'Demande-toi « à qui ? » : « se » est un COI, donc le participe ne change pas.',
};

function lignePronominale(rng: Rng, difficile: boolean): Ligne {
  const regles: readonly Regle[] = difficile ? ['cod', 'cod-apres', 'coi'] : ['essentiel', 'passif', 'cod'];
  const x = rng.pick(PRONOMINALES.filter((p) => regles.includes(p.regle)));
  const juste = participeAttendu(x);
  return {
    avant: `${x.debut} `,
    suite: x.suite,
    aide: `(${x.verbe})`,
    juste,
    fausses: uniques(
      juste,
      ([0, 1, 2, 3] as const).map((r: Rang) => [at(PARTICIPES_PRON[x.verbe], r), WHY_REGLE[x.regle]] as const),
    ),
    etape: ETAPE_REGLE[x.regle],
  };
}

const NOMS_DET = Object.keys(DETERMINANTS) as NomDeterminant[];
function ligneIndefini(rng: Rng): Ligne {
  const d = rng.pick(NOMS_DET);
  const g = rng.pick(GROUPES);
  const n = DETERMINANTS[d].nombre;
  const juste = adjAu(g, g.genre, n);
  const autre = n === 'sg' ? 'pl' : 'sg';
  const autreGenre = g.genre === 'm' ? 'f' : 'm';
  return {
    avant: `On remarque ${detAu(d, g.genre)} ${nomAu(g, n)} `,
    suite: '.',
    aide: `(${g.adj[0]})`,
    juste,
    fausses: uniques(juste, [
      [adjAu(g, g.genre, autre), 'L’adjectif prend le même nombre que le nom.'],
      [adjAu(g, autreGenre, n), 'L’adjectif prend le même genre que le nom.'],
      [adjAu(g, autreGenre, autre), 'Vérifie à la fois le genre et le nombre.'],
    ]),
    etape: `Repère « ${detAu(d, g.genre)} » : il donne le ${n === 'sg' ? 'singulier' : 'pluriel'} au groupe.`,
  };
}

const LIGNES: Readonly<Record<Genre, (rng: Rng, difficile: boolean) => Ligne>> = {
  sujet: ligneSujet,
  relatif: ligneRelatif,
  pronominal: lignePronominale,
  indefini: (rng) => ligneIndefini(rng),
};
const GENRES = Object.keys(LIGNES) as Genre[];

/** Une ligne du genre demandé ; `min` fausses propositions distinctes au moins (nouveau tirage sinon). */
function ligne(rng: Rng, genre: Genre, difficile: boolean, min = 0): Ligne {
  for (let essai = 0; essai < 40; essai++) {
    const l = LIGNES[genre](rng, difficile);
    if (l.fausses.length >= min) return l;
  }
  return LIGNES[genre](rng, difficile);
}

const phraseComplete = (l: Ligne, mot: string) => `${l.avant}${mot}${l.suite}`;

function qcmDictee(rng: Rng, nombre: number, prompt: string): QuestionDraft {
  const l = ligne(rng, rng.pick(GENRES), false, nombre - 1);
  return qcm(
    rng,
    phraseComplete(l, l.juste),
    pickN(rng, l.fausses, nombre - 1).map(([f, why]) => [phraseComplete(l, f), why] as const),
    {
      prompt,
      hint: 'Repère le mot qui s’accorde, puis cherche avec quoi il s’accorde.',
      etapes: [
        'Compare les phrases : un seul mot change.',
        l.etape,
        'Écris le mot à la forme qui va avec ce que tu as trouvé.',
      ],
    },
  );
}

function trousDictee(rng: Rng, genres: readonly Genre[], difficile: boolean, prompt: string): QuestionDraft {
  const lignes = genres.map((g) => ligne(rng, g, difficile));
  return aCompleter(
    lignes.map((l) => segment(l.avant, aEcrire('', l.juste).blank, ` ${l.aide}${l.suite}`)),
    {
      prompt,
      hint: 'Pour chaque phrase, repère avec quel mot s’accorde celui qu’il faut écrire.',
      etapes: [
        'Lis la première phrase et trouve ce qui commande l’accord.',
        'Écris le mot entre parenthèses à la forme qui convient.',
        'Fais de même pour chacune des autres phrases.',
      ],
    },
  );
}

function accordsDicteeDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1:
      return qcmDictee(rng, 3, 'Une dictée contient cette phrase. Choisis la phrase correctement écrite.');
    case 2:
      return qcmDictee(rng, 4, 'Dans cette dictée, une seule de ces phrases est correctement écrite. Laquelle ?');
    case 3:
      return trousDictee(
        rng,
        pickN(rng, GENRES, 2),
        false,
        'Lis ces deux phrases de dictée. Écris chaque mot entre parenthèses bien accordé.',
      );
    case 4:
      return trousDictee(
        rng,
        pickN(rng, GENRES, 3),
        true,
        'Lis ces trois phrases de dictée. Écris chaque mot entre parenthèses bien accordé.',
      );
    default:
      return trousDictee(
        rng,
        rng.shuffle(GENRES),
        true,
        'Lis ce passage de dictée. Écris chaque mot entre parenthèses bien accordé.',
      );
  }
}

// ───────────────────────── 3. Participe passé ou infinitif ─────────────────────────

const ecriture = (p: PhraseVerbe) => (p.forme === 'inf' ? p.inf : p.part);
const WHY_INF = 'Ici on peut dire « vendre » : c’est l’infinitif, qui se termine par -er.';
const WHY_PART = 'Ici « vendre » ne va pas : on peut dire « vendu », donc c’est le participe passé en -é.';
const WHY_INVARIABLE = 'Ici, rien ne s’ajoute à -é : le sujet est masculin singulier, ou le complément suit le verbe.';
const ETAPES_VERBE = (p: PhraseVerbe) => [
  'Remplace le verbe par « vendre » : la phrase reste-t-elle correcte ?',
  p.forme === 'inf'
    ? 'Constate qu’ici « vendre » va : écris l’infinitif en -er.'
    : 'Constate qu’ici « vendre » ne va pas, mais « vendu » va : écris le participe passé en -é.',
];

function participeDraft(rng: Rng, level: Level): QuestionDraft {
  const p = rng.pick(PHRASES_VERBES);
  const autreForme = p.forme === 'inf' ? p.part : p.inf;
  const whyAutre = p.forme === 'inf' ? WHY_INF : WHY_PART;
  switch (level) {
    case 1:
      return qcm(
        rng,
        ecriture(p),
        [
          [autreForme, whyAutre],
          [`${p.part}e`, p.forme === 'inf' ? WHY_INF : WHY_INVARIABLE],
        ],
        {
          prompt: `Choisis la bonne forme du verbe « ${p.inf} » : « ${p.avant}… ${p.apres} »`,
          hint: 'Remplace le verbe par « vendre », puis par « vendu ».',
          etapes: ETAPES_VERBE(p),
        },
      );
    case 2:
      return qcm(
        rng,
        ecriture(p),
        [
          [autreForme, whyAutre],
          [`${p.part}e`, p.forme === 'inf' ? WHY_INF : WHY_INVARIABLE],
          [`${p.part}s`, p.forme === 'inf' ? WHY_INF : WHY_INVARIABLE],
        ],
        {
          prompt: `Quelle est la bonne forme du verbe « ${p.inf} » dans la phrase : « ${p.avant}… ${p.apres} » ?`,
          hint: 'Remplace le verbe par « vendre », puis par « vendu ».',
          etapes: ETAPES_VERBE(p),
        },
      );
    case 3: {
      const radical = p.inf.slice(0, -2);
      const fin = p.forme === 'inf' ? 'er' : 'é';
      const autre = p.forme === 'inf' ? 'é' : 'er';
      return saisie([fin, `-${fin}`], [[autre, whyAutre]], {
        prompt: `Écris la terminaison qui manque (-er ou -é) : « ${p.avant}${radical}… ${p.apres} »`,
        hint: 'Remplace le verbe par « vendre » : si cela va, c’est l’infinitif.',
        etapes: ETAPES_VERBE(p),
      });
    }
    case 4: {
      const trois = pickN(
        rng,
        PHRASES_VERBES.filter((x, i, tous) => tous.findIndex((y) => y.inf === x.inf) === i),
        3,
      );
      const phrases = trois.map((v) => rng.pick(PHRASES_VERBES.filter((x) => x.inf === v.inf)));
      return aCompleter(
        phrases.map((x) => segment(x.avant, aEcrire('', ecriture(x)).blank, ` (${x.inf})${x.apres}`)),
        {
          prompt: 'Lis les trois phrases. Écris chaque verbe entre parenthèses à la bonne forme.',
          hint: 'Remplace chaque verbe par « vendre » : si cela va, écris -er.',
          etapes: [
            'Lis la première phrase et fais le test avec « vendre ».',
            'Écris l’infinitif en -er si le test va, sinon le participe en -é.',
            'Fais de même pour les deux autres phrases.',
          ],
        },
      );
    }
    default: {
      const [d1, d2] = pickN(rng, PHRASES_DOUBLES, 2) as [
        (typeof PHRASES_DOUBLES)[number],
        (typeof PHRASES_DOUBLES)[number],
      ];
      const simple = rng.pick(PHRASES_VERBES.filter((x) => x.inf !== d1.a[0] && x.inf !== d2.a[0]));
      const segs = [d1, d2].flatMap((d) => [
        segment(d.avant, aEcrire('', d.a[1]).blank, ` (${d.a[0]})${d.milieu}`),
        segment('', aEcrire('', d.b[1]).blank, ` (${d.b[0]})${d.apres}`),
      ]);
      return aCompleter(
        [...segs, segment(simple.avant, aEcrire('', ecriture(simple)).blank, ` (${simple.inf})${simple.apres}`)],
        {
          prompt: 'Lis ce passage. Écris chaque verbe entre parenthèses à la bonne forme.',
          hint: 'Dans une phrase à deux verbes, fais le test « vendre / vendu » pour chacun.',
          etapes: [
            'Repère le premier verbe et fais le test : « vendre » ou « vendu » ?',
            'Fais le même test pour le second verbe de la phrase.',
            'Écris la forme en -er ou en -é selon le test.',
          ],
        },
      );
    }
  }
}

// ───────────────────────── 4. Mots de même famille ─────────────────────────

const avecMuette = FAMILLES.filter((f) => f.muette && f.phrase);
const avecIntrus = FAMILLES.filter((f) => f.intrus);
const motsDe = (f: (typeof FAMILLES)[number]) => f.membres.map((x) => x.mot);

const etapesFamille = (membre: string, racine: string) => [
  `Cherche un mot de la même famille que « ${racine} », par exemple « ${membre} ».`,
  'Écoute la fin du mot de départ dans ce mot : une lettre se fait entendre.',
  'Écris cette lettre : elle est muette dans le mot de départ.',
];

function familleDraft(rng: Rng, level: Level): QuestionDraft {
  switch (level) {
    case 1: {
      const f = rng.pick(FAMILLES);
      const autres = pickN(
        rng,
        FAMILLES.filter((x) => x.racine !== f.racine),
        2,
      );
      return qcm(
        rng,
        rng.pick(motsDe(f)),
        autres.map((x) => {
          const m = rng.pick(motsDe(x));
          return [m, `« ${m} » est de la famille de « ${x.racine} », pas de « ${f.racine} ».`] as const;
        }),
        {
          prompt: `Choisis le mot de la même famille que « ${f.racine} ».`,
          hint: 'Cherche le mot qui contient le radical, c’est-à-dire le début commun.',
          etapes: [
            `Repère le radical de « ${f.racine} » : c’est son début commun avec la famille.`,
            'Cherche parmi les mots celui qui contient ce radical.',
            'Vérifie qu’il a un sens lié à « ' + f.racine + ' ».',
          ],
        },
      );
    }
    case 2: {
      const f = rng.pick(avecIntrus);
      const intrus = f.intrus;
      if (!intrus) throw new Error('intrus attendu');
      const autres = pickN(
        rng,
        FAMILLES.filter((x) => x.racine !== f.racine),
        2,
      );
      const bon = rng.pick(motsDe(f));
      return qcm(
        rng,
        bon,
        [
          [intrus.mot, `« ${intrus.mot} » ressemble à « ${f.racine} », mais il ${intrus.pourquoi}.`],
          ...autres.map((x) => {
            const m = rng.pick(motsDe(x));
            return [m, `« ${m} » est de la famille de « ${x.racine} ».`] as const;
          }),
        ],
        {
          prompt: `Choisis, parmi ces quatre mots, celui qui est de la même famille que « ${f.racine} ».`,
          hint: 'Un mot peut ressembler à « ' + f.racine + ' » sans être de sa famille : vérifie le sens.',
          etapes: [
            `Repère le radical de « ${f.racine} ».`,
            'Cherche les mots qui le contiennent, puis compare leur sens.',
            'Écarte celui qui a une autre origine, même s’il ressemble.',
          ],
        },
      );
    }
    case 3: {
      const f = rng.pick(avecMuette);
      const membre = at(motsDe(f), 0);
      const stem = f.racine.slice(0, -1);
      return saisie(
        [f.muette ?? ''],
        [
          ['s', 'La lettre « s » marque le pluriel : ici le mot est au singulier.'],
          ['e', 'Le mot ne finit pas par un « e » : regarde le mot de la même famille.'],
        ],
        {
          prompt: `Écris la lettre muette qui termine le mot « ${stem}… ». Pense au mot « ${membre} ».`,
          hint: 'Dans le mot de la même famille, cette lettre se fait entendre.',
          etapes: etapesFamille(membre, f.racine),
        },
      );
    }
    case 4: {
      const f = rng.pick(avecMuette);
      const ph = f.phrase;
      if (!ph) throw new Error('phrase attendue');
      return saisie(
        [f.muette ?? ''],
        [
          ['s', 'La lettre « s » marque le pluriel : ici le mot est au singulier.'],
          ['e', 'Le mot ne finit pas par un « e » : cherche un mot de la même famille.'],
        ],
        {
          prompt: `Écris la lettre muette qui manque à la fin du mot coupé : « ${ph.avant}…${ph.apres} »`,
          hint: 'Cherche un mot de la même famille où cette lettre se fait entendre.',
          etapes: etapesFamille(at(motsDe(f), 0), f.racine),
        },
      );
    }
    default: {
      const trois = pickN(rng, avecMuette, 3);
      return aCompleter(
        trois.map((f) => {
          const ph = f.phrase;
          if (!ph) throw new Error('phrase attendue');
          return segment(ph.avant, aEcrire('', f.muette ?? '').blank, ph.apres);
        }),
        {
          prompt: 'Lis ce texte. Écris la lettre muette qui manque à la fin de chaque mot coupé.',
          hint: 'Pour chaque mot coupé, cherche un mot de la même famille où la lettre s’entend.',
          etapes: [
            'Repère le premier mot coupé et cherche un mot de sa famille.',
            'Écoute la lettre qui se fait entendre dans ce mot.',
            'Fais de même pour les deux autres mots coupés.',
          ],
        },
      );
    }
  }
}

export const F4_ORTHOGRAPHE: readonly Skill[] = [
  notion4e({
    id: 'f4-homophones-grammaticaux',
    title: 'Les conjonctions et leurs homophones',
    memo: [
      'Des **homophones** se prononcent pareil mais s’écrivent autrement : « mais » relie deux idées, « mets » vient du verbe mettre.',
      'Pour choisir, fais un test : « pourtant » pour mais, « je mettais » pour mets, « par conséquent » pour donc, « de qui » pour dont.',
    ],
    faits: [
      ...faitsOrthographe4e('o4-prog-homophones'),
      ...HOMOPHONES.flatMap((f) => f.mots.map((w) => faitOrthographe4e(w.faitId))),
      ...faitsOrthographe4e('o4-car-latin'),
    ],
    sens: SENS_HOMOPHONES_4E,
    generate: homophonesDraft,
  }),
  notion4e({
    id: 'f4-accords-dictee',
    title: 'Les accords complexes en dictée',
    memo: [
      'En dictée, trouve ce qui commande l’accord avant d’écrire : « Toi et moi chantons ».',
      'Pour « qui », cherche le mot qu’il reprend. Pour un participe avec « se », cherche le **COD** : il décide de l’accord.',
    ],
    faits: [
      ...faitsAccords4e(
        'sujet-programme',
        'indefini-accord',
        'moi-coordonne',
        'vous-troisieme',
        'qui-personne',
        'pp-sujet',
        'pp-cod',
        'pp-invariable',
      ),
      ...faitsOrthographe4e('o4-dictee'),
    ],
    sens: SENS_ACCORDS_DICTEE_4E,
    generate: accordsDicteeDraft,
  }),
  notion4e({
    id: 'f4-participe-infinitif',
    title: 'Participe passé ou infinitif : -é ou -er',
    memo: [
      'Pour choisir entre -é et -er, remplace le verbe par « vendre » ou par « vendu ».',
      'Si « vendre » va, écris l’**infinitif** en -er. Si « vendu » va, écris le **participe passé** en -é.',
    ],
    faits: [
      ...faitsOrthographe4e('o4-prog-participes'),
      ...Object.values(FAITS_PARTICIPE).map((id) => faitOrthographe4e(id)),
      ...faitsOrthographe4e('o4-participe-latin'),
    ],
    sens: SENS_PARTICIPE_4E,
    generate: participeDraft,
  }),
  notion4e({
    id: 'f4-mots-meme-famille',
    title: 'Les mots de même famille',
    memo: [
      'Les mots d’une même **famille de mots** partagent un **radical** : « grand », « grandir », « agrandir ».',
      'Si un mot finit par une lettre muette, cherche un mot de sa famille où elle s’entend : grand → grandir.',
    ],
    faits: [
      ...faitsOrthographe4e('o4-prog-morphologie'),
      ...FAMILLES.flatMap((f) => [
        ...f.membres.map((x) => faitOrthographe4e(x.faitId)),
        ...(f.intrus ? [faitOrthographe4e(f.intrus.faitId)] : []),
      ]),
      ...faitsOrthographe4e('o4-atterrir-sens'),
    ],
    sens: SENS_FAMILLE_4E,
    generate: familleDraft,
  }),
];
